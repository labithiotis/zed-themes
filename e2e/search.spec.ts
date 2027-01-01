import { expect, test } from '@playwright/test';
import { getTestTheme, open } from './helpers';

test('can search for themes', async ({ page }) => {
  await open(page, '/');

  // More themes than the search below leaves over
  await expect(page.getByTestId('theme').nth(3)).toBeVisible();

  const term = getTestTheme()
    .name.split('')
    .map((s, i) => (i % 2 === 0 ? s.toUpperCase() : s))
    .join('');

  // Test searching for a theme with mixed case
  await page.getByTestId('search-input').click();
  await page.getByTestId('search-input').fill(term);

  await expect(page.getByTestId('theme')).toHaveCount(1);
  await expect(page).toHaveURL((url) => url.searchParams.get('search') === term);

  // Test clearing search
  await page.getByTestId('search-input').click();
  await page.getByTestId('search-input').fill('');

  await expect(page.getByTestId('theme').nth(3)).toBeVisible();
  await expect(page).toHaveURL((url) => !url.searchParams.has('search'));
});

test('search with no results displays appropriate message', async ({ page }) => {
  await open(page, '/');

  await page.getByTestId('search-input').click();
  await page.getByTestId('search-input').fill('xyznonexistent');

  await expect(page.getByTestId('theme')).toHaveCount(0);
  await expect(page.getByTestId('no-results-message')).toBeVisible();
});
