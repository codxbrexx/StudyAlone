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

const ALL_ROUTES = [
  { path: '/', name: 'Landing Page' },
  { path: '/login', name: 'Login Page' },
  { path: '/register', name: 'Register Page' },
  { path: '/plans', name: 'Pricing Plans' },
  { path: '/privacy-policy', name: 'Privacy Policy' },
  { path: '/terms-of-service', name: 'Terms of Service' },
  { path: '/cookie-settings', name: 'Cookie Settings' },
  { path: '/widget', name: 'Focus Widget (Mobile)' },
  { path: '/dashboard', name: 'Focus Canvas (Dashboard)' },
  { path: '/tasks', name: 'Tasks (Kanban)' },
  { path: '/rooms', name: 'Focus Rooms Lobby' },
  { path: '/leaderboard', name: 'Leaderboard Rankings' },
  { path: '/analytics', name: 'Analytics & Heatmap' },
  { path: '/calendar', name: 'Calendar' },
  { path: '/study', name: 'AI Study Assistant' },
  { path: '/notes', name: 'Notes Workspace' },
  { path: '/journal', name: 'Learning Journal' },
  { path: '/progression', name: 'Progression Shelf' },
  { path: '/profile', name: 'User Profile' },
  { path: '/profile/edit', name: 'Edit Profile' },
  { path: '/hubs', name: 'Campus Study Hubs' },
  { path: '/admin', name: 'Admin Dashboard' },
];

async function runDeepAudit() {
  console.log('🚀 Running Comprehensive Route-by-Route & Modal UI Deep Audit...');
  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  });

  const fullReport = {
    generatedAt: new Date().toISOString(),
    routesChecked: [],
    overflowBugs: [],
    modalAudits: [],
    scrollbarDetails: [],
    consoleErrors: [],
    brokenImages: [],
    textClippings: [],
  };

  for (const vp of VIEWPORTS) {
    console.log(`\n==============================================`);
    console.log(`📱 AUDITING VIEWPORT: ${vp.name}`);
    console.log(`==============================================`);

    for (const r of ALL_ROUTES) {
      const context = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
      });

      // Pre-seed authentication & cookies into context
      await context.addInitScript(() => {
        localStorage.setItem('isAuthenticated', 'true');
        localStorage.setItem('isGuest', 'true');
        localStorage.setItem('guest_id', 'audit-tester');
        localStorage.setItem(
          'local_user_data',
          JSON.stringify({
            _id: 'audit-tester',
            name: 'Alex Audit',
            email: 'audit@studyalone.app',
            role: 'admin',
            isGuest: true,
            points: 1500,
            badges: ['badge-1', 'badge-2', 'badge-3'],
            subscription: { plan: 'pro', status: 'active' },
          })
        );
        localStorage.setItem(
          'cookie-consent',
          JSON.stringify({
            essential: true,
            analytics: false,
            marketing: false,
            timestamp: new Date().toISOString(),
          })
        );
      });

      const page = await context.newPage();

      // Listen to console
      page.on('console', (msg) => {
        if (msg.type() === 'error') {
          fullReport.consoleErrors.push({
            viewport: vp.name,
            route: r.path,
            text: msg.text(),
          });
        }
      });

      try {
        const res = await page.goto(`${BASE_URL}${r.path}`, {
          waitUntil: 'domcontentloaded',
          timeout: 12000,
        });

        await page.waitForTimeout(1000); // Settle layout animations

        // 1. Check for Window Horizontal Scroll Overflow
        const overflow = await page.evaluate(() => {
          const doc = document.documentElement;
          const body = document.body;
          const winW = window.innerWidth;
          const scrollW = Math.max(doc.scrollWidth, body.scrollWidth);
          const clientW = doc.clientWidth;
          const hasScrollbar = scrollW > clientW + 2;

          let offending = [];
          if (hasScrollbar) {
            for (const el of document.querySelectorAll('*')) {
              const rect = el.getBoundingClientRect();
              if (rect.right > winW + 4 && rect.width > 0 && rect.height > 0) {
                const tag = el.tagName.toLowerCase();
                const cls = typeof el.className === 'string' ? el.className.split(' ').slice(0, 3).join('.') : '';
                offending.push({
                  selector: `${tag}${el.id ? '#' + el.id : ''}${cls ? '.' + cls : ''}`,
                  width: Math.round(rect.width),
                  right: Math.round(rect.right),
                  excess: Math.round(rect.right - winW),
                });
                if (offending.length >= 6) break;
              }
            }
          }

          return {
            hasScrollbar,
            winW,
            clientW,
            scrollW,
            excess: scrollW - clientW,
            offending,
          };
        });

        if (overflow.hasScrollbar) {
          console.log(`  ❌ OVERFLOW DETECTED on ${r.path} (${vp.name}): +${overflow.excess}px excess width`);
          fullReport.overflowBugs.push({
            route: r.path,
            routeName: r.name,
            viewport: vp.name,
            ...overflow,
          });
        } else {
          console.log(`  ✅ ${r.path} clean layout`);
        }

        // 2. Broken image check
        const brokenImgs = await page.evaluate(() => {
          return Array.from(document.querySelectorAll('img'))
            .filter((i) => i.naturalWidth === 0 && i.src && !i.src.startsWith('data:'))
            .map((i) => ({ src: i.src, alt: i.alt }));
        });
        if (brokenImgs.length > 0) {
          fullReport.brokenImages.push({
            route: r.path,
            viewport: vp.name,
            count: brokenImgs.length,
            images: brokenImgs,
          });
        }

        // 3. Scrollbar styling audit
        const scrollAreas = await page.evaluate(() => {
          const scrollables = [];
          for (const el of document.querySelectorAll('*')) {
            const style = window.getComputedStyle(el);
            const isScrollY = (style.overflowY === 'auto' || style.overflowY === 'scroll') && el.scrollHeight > el.clientHeight;
            const isScrollX = (style.overflowX === 'auto' || style.overflowX === 'scroll') && el.scrollWidth > el.clientWidth;

            if (isScrollY || isScrollX) {
              const tag = el.tagName.toLowerCase();
              const cls = typeof el.className === 'string' ? el.className.split(' ').slice(0, 3).join('.') : '';
              const hasCustomScrollbar = el.classList.contains('custom-scrollbar') || el.classList.contains('scrollbar-none') || el.classList.contains('no-scrollbar') || el.classList.contains('scrollbar-hide');
              scrollables.push({
                selector: `${tag}${cls ? '.' + cls : ''}`,
                isScrollY,
                isScrollX,
                scrollHeight: el.scrollHeight,
                clientHeight: el.clientHeight,
                scrollWidth: el.scrollWidth,
                clientWidth: el.clientWidth,
                hasCustomScrollbar,
                styleOverflowX: style.overflowX,
                styleOverflowY: style.overflowY,
              });
            }
          }
          return scrollables.slice(0, 8);
        });

        if (scrollAreas.length > 0) {
          fullReport.scrollbarDetails.push({
            route: r.path,
            viewport: vp.name,
            scrollAreas,
          });
        }

        // 4. Special Focus Canvas Modal audit on /dashboard
        if (r.path === '/dashboard') {
          console.log(`  🔍 Auditing Modals on FocusCanvas (${vp.name})...`);

          const modalsToTest = [
            { id: 'timer', label: 'Pomodoro Settings', trigger: 'button[aria-label*="Timer"], button:has-text("25:00")' },
            { id: 'scenes', label: 'Scene Picker', trigger: 'button[aria-label*="Scene"], button[title*="Scene"]' },
            { id: 'white-noise', label: 'Ambient Noises', trigger: 'button[aria-label*="Sound"], button[aria-label*="Noise"], button[title*="Audio"]' },
            { id: 'tasks', label: 'Tasks Dock Modal', trigger: 'button[aria-label*="Task"], button[title*="Task"]' },
            { id: 'calendar', label: 'Calendar Modal', trigger: 'button[aria-label*="Calendar"], button[title*="Calendar"]' },
            { id: 'notes', label: 'Notes Quick Modal', trigger: 'button[aria-label*="Note"], button[title*="Note"]' },
            { id: 'journal', label: 'Journal Modal', trigger: 'button[aria-label*="Journal"], button[title*="Journal"]' },
            { id: 'ai-study', label: 'AI Study Modal', trigger: 'button[aria-label*="Study"], button[title*="Study"]' },
            { id: 'settings', label: 'Settings Modal', trigger: 'button[aria-label*="Setting"], button[title*="Setting"]' },
            { id: 'friends', label: 'Friends Modal', trigger: 'button[aria-label*="Friend"], button[title*="Friend"]' },
            { id: 'leaderboard', label: 'Leaderboard Modal', trigger: 'button[aria-label*="Leaderboard"], button[title*="Leaderboard"]' },
          ];

          for (const m of modalsToTest) {
            try {
              const btn = page.locator(m.trigger).first();
              if (await btn.isVisible({ timeout: 1000 }).catch(() => false)) {
                await btn.click({ force: true });
                await page.waitForTimeout(400);

                const modalInfo = await page.evaluate((modalLabel) => {
                  const modalEl = document.querySelector('[role="dialog"], .StudyAlone-modal, div.fixed.inset-0.z-50 > div.relative, div[class*="rounded-2xl"], div[class*="rounded-3xl"]');
                  if (!modalEl) return null;

                  const rect = modalEl.getBoundingClientRect();
                  const winH = window.innerHeight;
                  const winW = window.innerWidth;
                  const isWidthOverflowing = rect.width > winW;
                  const isHeightOverflowing = rect.height > winH;
                  const isScrollable = modalEl.scrollHeight > modalEl.clientHeight;

                  // Find close button
                  const closeBtn = modalEl.querySelector('button[aria-label*="Close"], button svg.lucide-x');
                  const closeBtnRect = closeBtn ? closeBtn.getBoundingClientRect() : null;
                  const isCloseBtnOffscreen = closeBtnRect ? (closeBtnRect.top < 0 || closeBtnRect.right > winW || closeBtnRect.bottom > winH) : false;

                  return {
                    modalLabel,
                    width: Math.round(rect.width),
                    height: Math.round(rect.height),
                    winW,
                    winH,
                    isWidthOverflowing,
                    isHeightOverflowing,
                    isScrollable,
                    isCloseBtnOffscreen,
                    hasCloseBtn: !!closeBtn,
                  };
                }, m.label);

                if (modalInfo) {
                  fullReport.modalAudits.push({
                    viewport: vp.name,
                    ...modalInfo,
                  });

                  if (modalInfo.isWidthOverflowing || modalInfo.isHeightOverflowing || modalInfo.isCloseBtnOffscreen) {
                    console.log(`    ⚠️ Modal Issue [${m.label}] on ${vp.name}: W=${modalInfo.width}px (max ${vp.width}), H=${modalInfo.height}px (max ${vp.height}), CloseBtnOffscreen=${modalInfo.isCloseBtnOffscreen}`);
                  }
                }

                // Press Escape to dismiss
                await page.keyboard.press('Escape');
                await page.waitForTimeout(200);
              }
            } catch (err) {
              // Ignore trigger lookup failure
            }
          }
        }
      } catch (err) {
        console.log(`  ⚠️ Route error on ${r.path}: ${err.message}`);
      } finally {
        await page.close();
        await context.close();
      }
    }
  }

  await browser.close();

  const outPath = path.resolve('deep-audit-report.json');
  fs.writeFileSync(outPath, JSON.stringify(fullReport, null, 2));
  console.log(`\n🎉 Deep UI Audit completed! Report saved to ${outPath}`);
  console.log(`Total Overflow Bugs: ${fullReport.overflowBugs.length}`);
  console.log(`Total Modal Audits: ${fullReport.modalAudits.length}`);
  console.log(`Total Broken Image Clusters: ${fullReport.brokenImages.length}`);
  console.log(`Total Console Errors: ${fullReport.consoleErrors.length}`);
}

runDeepAudit().catch((err) => {
  console.error('Audit failed:', err);
  process.exit(1);
});
