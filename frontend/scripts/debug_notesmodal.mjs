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
  const t = msg.text();
  if (t.includes('[DEBUG]') || t.includes('same key')) {
    console.log(msg.type().toUpperCase(), ':', t);
  }
});
await page.goto('http://localhost:5173/dashboard', { waitUntil: 'networkidle', timeout: 15000 }).catch(e => console.log('goto err', e.message));
await page.waitForTimeout(1000);
const btn = page.locator('button[aria-label*="Note"], button[title*="Note"]').first();
if (await btn.isVisible({ timeout: 1000 }).catch(() => false)) {
  await btn.click({ force: true });
  await page.waitForTimeout(1000);
}
await browser.close();
