import { expect, test } from '@playwright/test';
import { getTestTheme } from './helpers';

test('renders theme previews', async ({ page }) => {
  await page.goto('/');

  const preview = page
    .locator(`[data-theme-id="${getTestTheme().id}"]`)
    .getByRole('img', { name: / preview$/ })
    .first();
  await expect(preview).toBeVisible();
  await expect.poll(() => preview.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
});

test('moves between the variants of a theme', async ({ page }) => {
  await page.goto('/');

  const theme = page
    .getByTestId('theme')
    .filter({ has: page.getByRole('button', { name: 'Next slide' }) })
    .first();
  const second = theme.getByRole('link', { name: /^Preview/ }).nth(1);
  await expect(second).not.toBeInViewport();

  await theme.getByRole('button', { name: 'Next slide' }).click();
  await expect(second).toBeInViewport({ ratio: 0.9 });
  await expect(theme.getByRole('button', { name: 'Previous slide' })).toBeEnabled();
});

test('only pages without visitor data can be cached', async ({ request }) => {
  const home = await request.get('/');
  expect(home.headers()['cloudflare-cdn-cache-control']).toContain('public');
  expect(await home.text()).not.toContain('__clerk_ssr_state');

  for (const path of ['/', '/sitemap.xml', '/themes/preview.svg?id=unknown']) {
    expect(Object.keys((await request.get(path)).headers()).join(), path).not.toContain('clerk');
  }

  for (const path of ['/SITEMAP.XML', '/sitemap.xml/', '/users/themes', '/themes/edit', '/themes/unknown-theme']) {
    const response = await request.get(path);
    expect(response.headers()['cache-control'], path).toBe('private, no-store');
  }
});
