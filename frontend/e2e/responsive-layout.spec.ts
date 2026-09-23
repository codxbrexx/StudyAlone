import { test, expect, dismissCookieBanner } from './fixtures';

test.describe('Responsive Layout Adaptivity (Mobile, Tablet & Desktop)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login', { waitUntil: 'domcontentloaded' });
    await dismissCookieBanner(page);
    await page.getByRole('button', { name: /continue as guest/i }).click();
    await expect(page).toHaveURL('/dashboard', { timeout: 15000 });
  });

  test('should render properly on Mobile viewport (375x667)', async ({ page }) => {
    // Set viewport to mobile phone size
    await page.setViewportSize({ width: 375, height: 667 });
    await page.waitForTimeout(500);

    // Body should be visible without horizontal scroll overflow
    await expect(page.locator('body')).toBeVisible();

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 10);
  });

  test('should render properly on Tablet viewport (768x1024)', async ({ page }) => {
    // Set viewport to tablet size
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.waitForTimeout(500);

    await expect(page.locator('body')).toBeVisible();
  });

  test('should render properly on Ultra-wide Desktop viewport (1920x1080)', async ({ page }) => {
    // Set viewport to 1080p desktop size
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.waitForTimeout(500);

    await expect(page.locator('body')).toBeVisible();
  });
});
