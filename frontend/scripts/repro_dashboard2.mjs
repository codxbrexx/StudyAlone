import { chromium } from 'playwright';

const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
await context.addInitScript(() => {
  localStorage.setItem('isAuthenticated', 'true');
  localStorage.setItem('isGuest', 'true');
  localStorage.setItem('guest_id', 'audit-tester');
  localStorage.setItem('local_user_data', JSON.stringify({
    _id: 'audit-tester', name: 'Alex Audit', email: 'audit@studyalone.app',
    role: 'admin', isGuest: true, points: 1500, badges: ['badge-1'],
    subscription: { plan: 'pro', status: 'active' },
  }));
  localStorage.setItem('cookie-consent', JSON.stringify({ essential: true, analytics: false, marketing: false }));
});
const page = await context.newPage();
page.on('console', (msg) => {
  if (msg.type() === 'error' || msg.type() === 'warning') {
    console.log(`CONSOLE ${msg.type().toUpperCase()}:`, msg.text().replace(/\n/g,' ').slice(0, 250));
  }
});
await page.goto('http://localhost:5173/dashboard', { waitUntil: 'networkidle', timeout: 15000 }).catch(e => console.log('goto err', e.message));
await page.waitForTimeout(1500);

const triggers = [
  'button[aria-label*="Timer"], button:has-text("25:00")',
  'button[aria-label*="Scene"], button[title*="Scene"]',
  'button[aria-label*="Sound"], button[aria-label*="Noise"], button[title*="Audio"]',
  'button[aria-label*="Task"], button[title*="Task"]',
  'button[aria-label*="Calendar"], button[title*="Calendar"]',
  'button[aria-label*="Note"], button[title*="Note"]',
  'button[aria-label*="Journal"], button[title*="Journal"]',
  'button[aria-label*="Study"], button[title*="Study"]',
  'button[aria-label*="Setting"], button[title*="Setting"]',
  'button[aria-label*="Friend"], button[title*="Friend"]',
  'button[aria-label*="Leaderboard"], button[title*="Leaderboard"]',
];
for (const sel of triggers) {
  try {
    const btn = page.locator(sel).first();
    if (await btn.isVisible({ timeout: 1000 }).catch(() => false)) {
      console.log('--- clicking', sel);
      await btn.click({ force: true });
      await page.waitForTimeout(400);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
    }
  } catch (e) { console.log('err', e.message); }
}
await browser.close();
