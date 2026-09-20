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
await page.goto('http://localhost:5173/dashboard', { waitUntil: 'networkidle', timeout: 15000 }).catch(e => console.log('goto err', e.message));
await page.waitForTimeout(1000);
const btn = page.locator('button[aria-label*="Note"], button[title*="Note"]').first();
if (await btn.isVisible({ timeout: 1000 }).catch(() => false)) {
  await btn.click({ force: true });
  await page.waitForTimeout(1000);
  const html = await page.evaluate(() => {
    const modal = document.querySelector('.fixed.inset-0.z-50');
    return modal ? modal.outerHTML : 'NOT FOUND';
  });
  (await import('fs')).default.writeFileSync('/tmp/notesmodal_dom.html', html);
  console.log('length', html.length);
  // count how many "Select a note" fallback texts appear
  const count = (html.match(/Select a note/g) || []).length;
  console.log('fallback text count:', count);
  const backdropCount = (html.match(/bg-transparent/g) || []).length;
  console.log('bg-transparent count:', backdropCount);
}
await browser.close();
