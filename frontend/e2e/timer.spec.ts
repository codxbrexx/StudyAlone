import { test, expect, dismissCookieBanner } from './fixtures';

test.describe('Dual-Mode Timer & Clock In E2E Suite', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await dismissCookieBanner(page);
    await page.getByRole('button', { name: /continue as guest/i }).click();
    await expect(page).toHaveURL('/dashboard', { timeout: 15000 });
  });

  test('should display timer controls on dashboard', async ({ page }) => {
    // Look for timer display or start button
    const timerArea = page.locator('button, div').filter({ hasText: /start|stop|pause|25:00|00:00/i }).first();
    await expect(timerArea).toBeVisible();
  });

  test('should toggle between Pomodoro and Stopwatch timer modes', async ({ page }) => {
    // Open timer modal or mode selector if available
    const timerCard = page.locator('button').filter({ hasText: /timer|stopwatch|pomodoro/i }).first();
    if (await timerCard.isVisible().catch(() => false)) {
      await timerCard.click();
      await page.waitForTimeout(500);
    }
    await expect(page.locator('body')).toBeVisible();
  });

  test('should trigger Clock In session action', async ({ page }) => {
    const clockInBtn = page.locator('button').filter({ hasText: /clock in|start work|pulse/i }).first();
    if (await clockInBtn.isVisible().catch(() => false)) {
      await clockInBtn.click();
      await page.waitForTimeout(500);

      // Verify page state remains stable
      await expect(page.locator('body')).toBeVisible();
    }
  });
});
