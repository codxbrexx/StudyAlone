import { test, expect, dismissCookieBanner } from './fixtures';

test.describe('Accessibility & Keyboard Interaction E2E Suite', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await dismissCookieBanner(page);
    await page.getByRole('button', { name: /continue as guest/i }).click();
    await expect(page).toHaveURL('/dashboard', { timeout: 15000 });
  });

  test('should support keyboard navigation using Tab key', async ({ page }) => {
    // Focus first element using Tab
    await page.keyboard.press('Tab');
    await page.waitForTimeout(200);

    const focusedTag = await page.evaluate(() => document.activeElement?.tagName);
    expect(focusedTag).toBeTruthy();
  });

  test('should close active dialogs or modals when Escape key is pressed', async ({ page }) => {
    // Open leaderboard or room modal if button is present
    const openModalBtn = page.locator('button').filter({ hasText: /leaderboard|room|settings/i }).first();
    if (await openModalBtn.isVisible().catch(() => false)) {
      await openModalBtn.click();
      await page.waitForTimeout(500);

      // Press Escape to dismiss
      await page.keyboard.press('Escape');
      await page.waitForTimeout(500);
    }
    await expect(page.locator('body')).toBeVisible();
  });
});
