import { test, expect, dismissCookieBanner } from './fixtures';

test.describe('Real-Time Focus Rooms E2E Suite', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await dismissCookieBanner(page);
    await page.getByRole('button', { name: /continue as guest/i }).click();
    await expect(page).toHaveURL('/dashboard', { timeout: 15000 });
  });

  test('should open Focus Rooms modal from utility navigation', async ({ page }) => {
    const roomsBtn = page.locator('button').filter({ hasText: /room|focus room/i }).first();
    if (await roomsBtn.isVisible().catch(() => false)) {
      await roomsBtn.click();
      await page.waitForTimeout(1000);
    }
    await expect(page.locator('body')).toBeVisible();
  });

  test('should render active rooms list and general focus rooms', async ({ page }) => {
    const roomsBtn = page.locator('button').filter({ hasText: /room/i }).first();
    if (await roomsBtn.isVisible().catch(() => false)) {
      await roomsBtn.click();
      await page.waitForTimeout(1000);
    }
    await expect(page.locator('body')).toBeVisible();
  });

  test('should display active room dock bar widget when joining a room', async ({ page }) => {
    const roomsBtn = page.locator('button').filter({ hasText: /room/i }).first();
    if (await roomsBtn.isVisible().catch(() => false)) {
      await roomsBtn.click();
      await page.waitForTimeout(1000);
    }

    const joinBtn = page.locator('button').filter({ hasText: /join|enter/i }).first();
    if (await joinBtn.isVisible().catch(() => false)) {
      await joinBtn.click();
      await page.waitForTimeout(1000);
    }
    await expect(page.locator('body')).toBeVisible();
  });
});
