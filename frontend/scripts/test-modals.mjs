import { chromium } from 'playwright';
import fs from 'fs';

const BASE_URL = 'http://localhost:5173';

const MODAL_BUTTONS = [
  'Focus Scene Picker',
  'White Noises',
  'Focus Tasks',
  'Notes Workspace',
  'Learning Journal',
  'AI Study Synthesizer',
  'Leaderboard Rankings',
  'Activities Summary',
  'Focus Rooms',
];

const VIEWPORTS = [
  { name: 'Desktop (1440x900)', width: 1440, height: 900 },
  { name: 'Mobile Standard (375x667)', width: 375, height: 667 },
  { name: 'Mobile Compact (320x568)', width: 320, height: 568 },
];

async function testModals() {
  console.log('🚀 Running FocusCanvas Modal Deep Audit with Guest Session...');
  const browser = await chromium.launch({ headless: true });
  const results = [];

  for (const vp of VIEWPORTS) {
    console.log(`\n===========================================`);
    console.log(`🖥️ Testing Viewport: ${vp.name}`);
    console.log(`===========================================`);

    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
    });

    const page = await context.newPage();

    // Login as guest
    await page.goto(`${BASE_URL}/login`);
    const rejectBtn = page.getByRole('button', { name: /reject non-essential/i });
    if (await rejectBtn.isVisible({ timeout: 1500 }).catch(() => false)) {
      await rejectBtn.click();
    }

    const guestBtn = page.getByRole('button', { name: /continue as guest/i });
    await guestBtn.click();
    await page.waitForURL('**/dashboard', { timeout: 10000 });
    await page.waitForTimeout(1000);

    for (const label of MODAL_BUTTONS) {
      try {
        const btn = page.locator(`button[aria-label="${label}"]`).first();
        const isVis = await btn.isVisible({ timeout: 2000 }).catch(() => false);
        if (!isVis) {
          console.log(`  ⚠️ Button "${label}" not visible on ${vp.name}`);
          results.push({ viewport: vp.name, label, found: false, error: 'Button not visible' });
          continue;
        }

        await btn.click({ force: true });
        await page.waitForTimeout(600);

        // Find open modal
        const modalMetrics = await page.evaluate((btnLabel) => {
          // Look for modal card inside fixed overlay
          const overlays = Array.from(document.querySelectorAll('div.fixed.inset-0.z-50, div.fixed.inset-0'));
          let targetModal = null;

          for (const overlay of overlays) {
            const card = overlay.querySelector('div.relative, .StudyAlone-modal, [class*="rounded-2xl"], [class*="rounded-3xl"]');
            if (card && card.clientHeight > 80 && card.clientWidth > 150) {
              targetModal = card;
              break;
            }
          }

          if (!targetModal) return { found: false, label: btnLabel };

          const rect = targetModal.getBoundingClientRect();
          const winW = window.innerWidth;
          const winH = window.innerHeight;

          // Check scrollable inner elements
          const scrollableChildren = [];
          for (const el of targetModal.querySelectorAll('*')) {
            const style = window.getComputedStyle(el);
            if ((style.overflowY === 'auto' || style.overflowY === 'scroll') && el.scrollHeight > el.clientHeight) {
              scrollableChildren.push({
                selector: el.tagName.toLowerCase() + (el.className ? '.' + el.className.split(' ').slice(0, 2).join('.') : ''),
                scrollHeight: el.scrollHeight,
                clientHeight: el.clientHeight,
                scrollbarWidth: style.scrollbarWidth,
              });
            }
          }

          // Check if close button exists and is accessible
          const closeBtn = targetModal.querySelector('button[aria-label*="Close"], button:has(svg.lucide-x)');
          let closeBtnPos = null;
          if (closeBtn) {
            const cRect = closeBtn.getBoundingClientRect();
            closeBtnPos = {
              top: Math.round(cRect.top),
              right: Math.round(cRect.right),
              visible: cRect.top >= 0 && cRect.right <= winW && cRect.bottom <= winH,
            };
          }

          return {
            found: true,
            label: btnLabel,
            width: Math.round(rect.width),
            height: Math.round(rect.height),
            top: Math.round(rect.top),
            bottom: Math.round(rect.bottom),
            isWidthExceeded: rect.width > winW,
            isHeightExceeded: rect.height > winH,
            isTopCutoff: rect.top < 0,
            isBottomCutoff: rect.bottom > winH,
            hasCloseBtn: !!closeBtn,
            closeBtnPos,
            scrollableChildren,
          };
        }, label);

        results.push({ viewport: vp.name, ...modalMetrics });

        if (modalMetrics.found) {
          console.log(`  Modal [${label}]: ${modalMetrics.width}x${modalMetrics.height}px (screen: ${vp.width}x${vp.height}px) | W-overflow: ${modalMetrics.isWidthExceeded} | H-overflow: ${modalMetrics.isHeightExceeded} | CloseBtn OK: ${modalMetrics.closeBtnPos?.visible ?? false}`);
        } else {
          console.log(`  ⚠️ Modal for "${label}" did not open or could not be located in DOM`);
        }

        // Close modal
        await page.keyboard.press('Escape');
        await page.waitForTimeout(300);
      } catch (err) {
        console.log(`  Error testing ${label}:`, err.message);
      }
    }

    await page.close();
    await context.close();
  }

  await browser.close();
  fs.writeFileSync('modal-audit-results.json', JSON.stringify(results, null, 2));
  console.log('\n✅ Modal audit completed! Results written to modal-audit-results.json');
}

testModals().catch((err) => {
  console.error(err);
  process.exit(1);
});
