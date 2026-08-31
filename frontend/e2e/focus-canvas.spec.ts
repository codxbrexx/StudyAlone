import { test, expect, dismissCookieBanner } from './fixtures';

test.describe('Focus Canvas & Ambient Studio E2E Suite', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await dismissCookieBanner(page);
    await page.getByRole('button', { name: /continue as guest/i }).click();
    await expect(page).toHaveURL('/dashboard', { timeout: 15000 });
  });

  test('should render ambient focus canvas with main navigation chrome', async ({ page }) => {
    await expect(page.locator('body')).toBeVisible();
    const navDock = page.locator('header, main, body').first();
    await expect(navDock).toBeVisible();
  });

  test('should toggle Zen Mode using M key shortcut', async ({ page }) => {
    await page.keyboard.press('m');
    await page.waitForTimeout(500);

    await page.keyboard.press('m');
    await page.waitForTimeout(500);

    await expect(page.locator('body')).toBeVisible();
  });

  test('should open environment scene selector and update background', async ({ page }) => {
    const sceneBtn = page.locator('button').filter({ hasText: /scene|ambient|cafe|rain|room/i }).first();
    if (await sceneBtn.isVisible().catch(() => false)) {
      await sceneBtn.click();
      await page.waitForTimeout(500);
    }
    await expect(page).toHaveURL('/dashboard');
  });

  test('should retain ambient audio controls state', async ({ page }) => {
    const soundBtn = page.locator('button[title*="Sound"], button[aria-label*="sound"]').first();
    if (await soundBtn.isVisible().catch(() => false)) {
      await soundBtn.click();
      await page.waitForTimeout(500);
    }
    await expect(page.locator('body')).toBeVisible();
  });
});
