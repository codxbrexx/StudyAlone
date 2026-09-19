import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

const BASE_URL = 'http://localhost:5173';

const VIEWPORTS = [
  { name: 'Desktop (1440x900)', width: 1440, height: 900 },
  { name: 'Tablet (768x1024)', width: 768, height: 1024 },
  { name: 'Mobile Standard (375x667)', width: 375, height: 667 },
  { name: 'Mobile Compact (320x568)', width: 320, height: 568 },
];

const ROUTES = [
  { path: '/', name: 'Landing Page', auth: false },
  { path: '/login', name: 'Login Page', auth: false },
  { path: '/register', name: 'Register Page', auth: false },
  { path: '/plans', name: 'Pricing Plans', auth: false },
  { path: '/privacy-policy', name: 'Privacy Policy', auth: false },
  { path: '/terms-of-service', name: 'Terms of Service', auth: false },
  { path: '/cookie-settings', name: 'Cookie Settings', auth: false },
  { path: '/dashboard', name: 'Focus Canvas (Dashboard)', auth: true },
  { path: '/tasks', name: 'Kanban Tasks', auth: true },
  { path: '/rooms', name: 'Focus Rooms Lobby', auth: true },
  { path: '/rooms/test-room-1', name: 'Focus Room Shell', auth: true },
  { path: '/leaderboard', name: 'Leaderboard', auth: true },
  { path: '/analytics', name: 'Analytics', auth: true },
  { path: '/calendar', name: 'Calendar', auth: true },
  { path: '/study', name: 'Study AI Assistant', auth: true },
  { path: '/notes', name: 'Notes Workspace', auth: true },
  { path: '/journal', name: 'Learning Journal', auth: true },
  { path: '/progression', name: 'Progression & Badges', auth: true },
  { path: '/profile', name: 'Profile Page', auth: true },
  { path: '/profile/edit', name: 'Edit Profile Page', auth: true },
  { path: '/widget', name: 'Mobile Focus Widget', auth: false },
  { path: '/hubs', name: 'Campus Study Hubs', auth: true },
  { path: '/admin', name: 'Admin Shell', auth: true },
];

async function runAudit() {
  console.log('🚀 Launching Playwright UI & Scrollbar Comprehensive Audit...');
  const browser = await chromium.launch({ headless: true });
  const report = {
    timestamp: new Date().toISOString(),
    viewportsTested: VIEWPORTS.map((v) => v.name),
    routesTested: ROUTES.map((r) => r.path),
    findings: [],
    consoleErrors: [],
    consoleWarnings: [],
    overflowErrors: [],
    scrollbarIssues: [],
    modalIssues: [],
    networkErrors: [],
  };

  // Helper to log findings
  function addFinding(category, severity, page, viewport, description, details = {}) {
    report.findings.push({
      category,
      severity,
      page,
      viewport,
      description,
      details,
    });
    console.log(`[${severity}] [${category}] [${viewport}] ${page}: ${description}`);
  }

  for (const vp of VIEWPORTS) {
    console.log(`\n========================================`);
    console.log(`🖥️  Testing Viewport: ${vp.name}`);
    console.log(`========================================`);

    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      userAgent:
        vp.width < 600
          ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1'
          : undefined,
    });

    const page = await context.newPage();

    // Listen to console errors & warnings
    page.on('console', (msg) => {
      const text = msg.text();
      const type = msg.type();
      if (type === 'error') {
        report.consoleErrors.push({ viewport: vp.name, url: page.url(), message: text });
      } else if (type === 'warning' && !text.includes('Download the React DevTools')) {
        report.consoleWarnings.push({ viewport: vp.name, url: page.url(), message: text });
      }
    });

    // Listen to page crashes / unhandled errors
    page.on('pageerror', (err) => {
      addFinding('Runtime Error', 'CRITICAL', page.url(), vp.name, `Unhandled Page Error: ${err.message}`, {
        stack: err.stack,
      });
    });

    // Listen to network failures
    page.on('requestfailed', (req) => {
      const url = req.url();
      if (!url.includes('google-analytics') && !url.includes('doubleclick') && !url.includes('favicon')) {
        report.networkErrors.push({
          viewport: vp.name,
          url,
          failure: req.failure()?.errorText || 'Unknown failure',
        });
      }
    });

    // Pre-accept cookies
    await page.goto(`${BASE_URL}/privacy-policy`);
    await page.evaluate(() => {
      localStorage.setItem(
        'cookie-consent',
        JSON.stringify({ essential: true, analytics: false, marketing: false, timestamp: new Date().toISOString() })
      );
    });

    // Log in as guest for authenticated routes
    await page.goto(`${BASE_URL}/login`);
    const guestBtn = page.getByRole('button', { name: /continue as guest/i });
    if (await guestBtn.isVisible().catch(() => false)) {
      await guestBtn.click();
      await page.waitForURL('**/dashboard', { timeout: 10000 }).catch(() => {});
    }

    // Traverse all routes
    for (const route of ROUTES) {
      const targetUrl = `${BASE_URL}${route.path}`;
      try {
        await page.goto(targetUrl, { waitUntil: 'load', timeout: 15000 });
        await page.waitForTimeout(800); // Allow react hydration and animations to settle

        // Check 1: Horizontal scroll overflow on document root / body
        const overflowMetrics = await page.evaluate(() => {
          const docEl = document.documentElement;
          const body = document.body;
          const clientWidth = docEl.clientWidth;
          const scrollWidth = Math.max(docEl.scrollWidth, body.scrollWidth);
          const innerWidth = window.innerWidth;
          const hasHorizontalScrollbar = scrollWidth > clientWidth + 2;

          // Find specific offending elements that breach viewport width
          const overflowingElements = [];
          const allEls = document.querySelectorAll('*');
          for (const el of allEls) {
            const rect = el.getBoundingClientRect();
            if (rect.right > innerWidth + 5 && rect.width > 0 && rect.height > 0) {
              const tag = el.tagName.toLowerCase();
              const cls = typeof el.className === 'string' ? el.className.split(' ').slice(0, 3).join('.') : '';
              const id = el.id ? `#${el.id}` : '';
              overflowingElements.push({
                selector: `${tag}${id}${cls ? '.' + cls : ''}`,
                width: Math.round(rect.width),
                right: Math.round(rect.right),
                excess: Math.round(rect.right - innerWidth),
              });
              if (overflowingElements.length >= 5) break;
            }
          }

          return {
            clientWidth,
            scrollWidth,
            innerWidth,
            hasHorizontalScrollbar,
            overflowAmount: scrollWidth - clientWidth,
            overflowingElements,
          };
        });

        if (overflowMetrics.hasHorizontalScrollbar) {
          addFinding(
            'Horizontal Scrollbar / Overflow',
            'HIGH',
            route.path,
            vp.name,
            `Unintended horizontal scrollbar detected! Window width: ${overflowMetrics.innerWidth}px, Content scrollWidth: ${overflowMetrics.scrollWidth}px (Excess: +${overflowMetrics.overflowAmount}px)`,
            overflowMetrics
          );
          report.overflowErrors.push({
            route: route.path,
            viewport: vp.name,
            ...overflowMetrics,
          });
        }

        // Check 2: Scrollbar CSS Inspection & Traversal
        const scrollbarInspection = await page.evaluate(() => {
          const results = [];
          const scrollables = [];
          const allEls = document.querySelectorAll('*');

          for (const el of allEls) {
            const style = window.getComputedStyle(el);
            const hasVerticalScroll = (style.overflowY === 'auto' || style.overflowY === 'scroll') && el.scrollHeight > el.clientHeight;
            const hasHorizontalScroll = (style.overflowX === 'auto' || style.overflowX === 'scroll') && el.scrollWidth > el.clientWidth;

            if (hasVerticalScroll || hasHorizontalScroll) {
              const tag = el.tagName.toLowerCase();
              const cls = typeof el.className === 'string' ? el.className.split(' ').slice(0, 3).join('.') : '';
              const id = el.id ? `#${el.id}` : '';
              const hasCustomScrollbarClass = el.classList.contains('custom-scrollbar') || el.classList.contains('scrollbar-none') || el.classList.contains('no-scrollbar');

              scrollables.push({
                selector: `${tag}${id}${cls ? '.' + cls : ''}`,
                hasVerticalScroll,
                hasHorizontalScroll,
                scrollHeight: el.scrollHeight,
                clientHeight: el.clientHeight,
                scrollWidth: el.scrollWidth,
                clientWidth: el.clientWidth,
                hasCustomScrollbarClass,
                scrollbarWidth: style.scrollbarWidth,
              });
            }
          }

          return scrollables.slice(0, 10);
        });

        if (scrollbarInspection.length > 0) {
          report.scrollbarIssues.push({
            route: route.path,
            viewport: vp.name,
            scrollables: scrollbarInspection,
          });
        }

        // Check 3: Truncated text or clipped text
        const textClipping = await page.evaluate(() => {
          const clipped = [];
          const headers = document.querySelectorAll('h1, h2, h3, h4, button, .truncate');
          for (const h of headers) {
            if (h.scrollWidth > h.clientWidth && h.clientWidth > 0) {
              clipped.push({
                text: h.textContent?.trim().slice(0, 40),
                scrollWidth: h.scrollWidth,
                clientWidth: h.clientWidth,
                tag: h.tagName.toLowerCase(),
              });
              if (clipped.length >= 3) break;
            }
          }
          return clipped;
        });

        if (textClipping.length > 0) {
          addFinding(
            'Text Truncation / Ellipsis Clipping',
            'LOW',
            route.path,
            vp.name,
            `Text elements truncated by container bounds: ${textClipping.map((t) => `"${t.text}" (${t.clientWidth}px/${t.scrollWidth}px)`).join(', ')}`,
            { clipped: textClipping }
          );
        }

        // Check 4: Broken Images / Missing Assets
        const brokenImages = await page.evaluate(() => {
          const imgs = Array.from(document.querySelectorAll('img'));
          return imgs
            .filter((img) => img.naturalWidth === 0 && img.src && !img.src.startsWith('data:'))
            .map((img) => ({ src: img.src, alt: img.alt }));
        });

        if (brokenImages.length > 0) {
          addFinding(
            'Asset Failure',
            'MEDIUM',
            route.path,
            vp.name,
            `${brokenImages.length} image(s) failed to render or have 0 naturalWidth`,
            { brokenImages }
          );
        }

        // Special: Focus Canvas Modal & Dialog Traversal on Dashboard
        if (route.path === '/dashboard') {
          console.log(`  🔍 Testing FocusCanvas Modals & Dock Traversal on ${vp.name}...`);

          // List of modal triggers in bottom dock or top utility bar
          const modalTriggers = [
            { name: 'Timer Settings Modal', selector: 'button[aria-label*="Timer"], button:has-text("Pomodoro"), button:has-text("25:00")' },
            { name: 'Scene Picker Modal', selector: 'button[aria-label*="Scene"], button:has-text("Scene"), button[title*="Scene"]' },
            { name: 'White Noises Modal', selector: 'button[aria-label*="Sound"], button[aria-label*="Noise"], button[title*="Audio"]' },
            { name: 'Tasks Modal', selector: 'button[aria-label*="Task"], button:has-text("Tasks"), button[title*="Task"]' },
            { name: 'Leaderboard Modal', selector: 'button[aria-label*="Leaderboard"], button[aria-label*="Rank"], button:has-text("Rank")' },
            { name: 'Settings Modal', selector: 'button[aria-label*="Setting"], button[title*="Setting"]' },
          ];

          for (const m of modalTriggers) {
            try {
              const trigger = page.locator(m.selector).first();
              if (await trigger.isVisible({ timeout: 1500 }).catch(() => false)) {
                await trigger.click({ force: true });
                await page.waitForTimeout(500);

                // Check modal visibility & dimensions
                const modalState = await page.evaluate(() => {
                  const modal = document.querySelector('[role="dialog"], .StudyAlone-modal, [class*="fixed inset-0"] > div');
                  if (!modal) return { visible: false };

                  const rect = modal.getBoundingClientRect();
                  const winH = window.innerHeight;
                  const winW = window.innerWidth;
                  const isExceedingHeight = rect.height > winH;
                  const isExceedingWidth = rect.width > winW;
                  const hasScroll = modal.scrollHeight > modal.clientHeight;

                  // Check if close button is visible
                  const closeBtn = modal.querySelector('button[aria-label*="Close"], button:has(svg)');
                  const closeBtnVisible = closeBtn ? closeBtn.getBoundingClientRect().top >= 0 : false;

                  return {
                    visible: true,
                    rect: { top: rect.top, bottom: rect.bottom, width: rect.width, height: rect.height },
                    isExceedingHeight,
                    isExceedingWidth,
                    hasScroll,
                    closeBtnVisible,
                  };
                });

                if (modalState.visible) {
                  if (modalState.isExceedingHeight) {
                    addFinding(
                      'Modal Sizing / Viewport Overflow',
                      'MEDIUM',
                      '/dashboard',
                      vp.name,
                      `${m.name} height (${Math.round(modalState.rect.height)}px) exceeds viewport height (${vp.height}px)`
                    );
                  }
                  if (modalState.isExceedingWidth) {
                    addFinding(
                      'Modal Sizing / Viewport Overflow',
                      'HIGH',
                      '/dashboard',
                      vp.name,
                      `${m.name} width (${Math.round(modalState.rect.width)}px) exceeds viewport width (${vp.width}px)`
                    );
                  }

                  // Dismiss modal using Escape
                  await page.keyboard.press('Escape');
                  await page.waitForTimeout(300);
                }
              }
            } catch (err) {
              console.log(`    ⚠️ Could not test modal ${m.name}: ${err.message}`);
            }
          }
        }
      } catch (err) {
        addFinding('Navigation Failure', 'HIGH', route.path, vp.name, `Failed to load route: ${err.message}`);
      }
    }

    await context.close();
  }

  await browser.close();

  // Save report to JSON file
  const reportPath = path.resolve('audit-results.json');
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
  console.log(`\n✅ Playwright UI Audit complete! Raw findings written to ${reportPath}`);
  console.log(`Total Findings: ${report.findings.length}`);
  console.log(`Console Errors: ${report.consoleErrors.length}`);
  console.log(`Console Warnings: ${report.consoleWarnings.length}`);
  console.log(`Overflow Errors: ${report.overflowErrors.length}`);
}

runAudit().catch((err) => {
  console.error('Fatal audit runner failure:', err);
  process.exit(1);
});
