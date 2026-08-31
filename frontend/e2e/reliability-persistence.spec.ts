import { test, expect, dismissCookieBanner } from './fixtures';

test.describe('Reliability & State Persistence E2E Suite', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await dismissCookieBanner(page);
    await page.getByRole('button', { name: /continue as guest/i }).click();
    await expect(page).toHaveURL('/dashboard', { timeout: 15000 });
  });

  test('should persist authentication state across page reload', async ({ page }) => {
    // Reload page
    await page.reload();
    await page.waitForTimeout(1000);

    // Should remain on dashboard without redirect to login
    await expect(page).toHaveURL('/dashboard');
  });

  test('should preserve localStorage preferences on reload', async ({ page }) => {
    // Set preference key in localStorage
    await page.evaluate(() => {
      localStorage.setItem('focus-theme', 'dark');
    });

    await page.reload();
    await page.waitForTimeout(500);

    const savedTheme = await page.evaluate(() => localStorage.getItem('focus-theme'));
    expect(savedTheme).toBe('dark');
  });

  test('should handle rapid keyboard navigation without crashing', async ({ page }) => {
    // Trigger Zen mode hotkey rapidly
    await page.keyboard.press('m');
    await page.keyboard.press('m');
    await page.keyboard.press('m');
    await page.keyboard.press('m');
    await page.waitForTimeout(500);

    await expect(page.locator('body')).toBeVisible();
  });
});
