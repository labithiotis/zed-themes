import { expect, test } from '@playwright/test';

test.use({ colorScheme: 'light' });
test('toggles dark mode', async ({ page }) => {
  await page.goto('/');

  await expect(page.locator('html')).not.toHaveAttribute('class', 'dark');
  await page.locator('[aria-label="Toggle theme"]').click();
  await expect(page.locator('html')).toHaveAttribute('class', 'dark');
});

test('navigates to preview theme', async ({ page }) => {
  await page.goto('/');

  const firstTheme = page.getByTestId('theme').first();
  const themeId = await firstTheme.getAttribute('data-theme-id');

  await firstTheme.click();

  await page.waitForURL(`**/themes/${themeId}**`);

  expect(new URL(page.url()).pathname).toEqual(`/themes/${themeId}`);
});
