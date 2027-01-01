import { expect, test } from '@playwright/test';
import { getTestTheme, open, startDraft } from './helpers';

test.use({ colorScheme: 'light' });
test('toggles dark mode', async ({ page }) => {
  await page.goto('/');

  await expect(page.locator('html')).not.toHaveAttribute('class', 'dark');
  await page.locator('[aria-label="Toggle theme"]').click();
  await expect(page.locator('html')).toHaveAttribute('class', 'dark');
});

test('navigates to preview theme', async ({ page }) => {
  const themeId = getTestTheme().id;
  await page.goto('/');

  await page.locator(`[data-theme-id="${themeId}"]`).click();

  await page.waitForURL(`**/themes/${themeId}**`);

  expect(new URL(page.url()).pathname).toEqual(`/themes/${themeId}`);
});

test('returns home from a theme without showing an error', async ({ page }) => {
  await open(page, `/themes/${getTestTheme().id}`);

  // The URL changes before the data for the home page has arrived. Make that gap long enough to notice.
  await page.route('**/_serverFn/**', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    await route.continue();
  });
  // The error page would only show for a moment, so watch every change instead of checking once.
  await page.evaluate(() => {
    new MutationObserver(() => {
      if (document.body.textContent?.includes('Oops!')) document.documentElement.dataset.sawError = 'true';
    }).observe(document.body, { childList: true, subtree: true });
  });
  await page.getByRole('link', { name: 'Zed Themes' }).click();

  await expect(page.getByTestId('theme').first()).toBeVisible();
  await expect(page.locator('html')).not.toHaveAttribute('data-saw-error');
});

test('keeps a draft apart from the themes that are viewed', async ({ page }) => {
  const themePath = `/themes/${getTestTheme().id}`;
  const familyName = page.getByPlaceholder('Theme family name');

  await startDraft(page);
  await familyName.fill('My draft');

  // Opening a theme leaves the draft alone.
  await open(page, themePath);
  await expect(page.locator('#editor')).toBeVisible();
  await open(page, '/themes/edit');
  await expect(familyName).toHaveValue('My draft');

  // Editing a copy does not change the original.
  await open(page, themePath);
  await expect(page.locator('#editor')).toBeVisible();
  const name = await page.locator('label').first().innerText();
  await page.getByRole('button', { name: 'Edit this theme' }).click();
  await familyName.fill('My copy');
  await page.goBack();
  await expect(page.locator('label').first()).toHaveText(name);
});
