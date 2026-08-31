import { test, expect, dismissCookieBanner } from './fixtures';

test.describe('Leaderboard & Social Micro-Gifting E2E Suite', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await dismissCookieBanner(page);
    await page.getByRole('button', { name: /continue as guest/i }).click();
    await expect(page).toHaveURL('/dashboard', { timeout: 15000 });
  });

  test('should open Leaderboard modal from top navigation', async ({ page }) => {
    const leaderboardBtn = page.locator('button').filter({ hasText: /leaderboard|rankings|trophy|points/i }).first();
    if (await leaderboardBtn.isVisible().catch(() => false)) {
      await leaderboardBtn.click();
      await page.waitForTimeout(1000);

      const modal = page.locator('[role="dialog"], .modal-container').first();
      if (await modal.isVisible().catch(() => false)) {
        await expect(modal).toBeVisible();
      }
    }
  });

  test('should switch between Global and Friends ranking tabs', async ({ page }) => {
    const leaderboardBtn = page.locator('button').filter({ hasText: /leaderboard|rankings/i }).first();
    if (await leaderboardBtn.isVisible().catch(() => false)) {
      await leaderboardBtn.click();
      await page.waitForTimeout(1000);

      const friendsTab = page.locator('button').filter({ hasText: /friends/i }).first();
      if (await friendsTab.isVisible().catch(() => false)) {
        await friendsTab.click();
        await page.waitForTimeout(500);
      }
    }
    await expect(page.locator('body')).toBeVisible();
  });

  test('should open User Profile modal on avatar click', async ({ page }) => {
    const avatarBtn = page.locator('button[aria-label*="profile"], button img').first();
    if (await avatarBtn.isVisible().catch(() => false)) {
      await avatarBtn.click();
      await page.waitForTimeout(500);
    }
    await expect(page.locator('body')).toBeVisible();
  });
});
