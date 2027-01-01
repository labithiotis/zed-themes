import { expect } from '@playwright/test';
import { download, open, openToken, startDraft, test } from './helpers';

// Reports are public in CI, and a trace would include the signed-in session.
test.use({ trace: process.env.CI ? 'off' : 'on' });

test('publishes, updates and deletes a theme', async ({ accountPage: page }) => {
  const name = `Published ${crypto.randomUUID().slice(0, 8)}`;
  const card = page.getByTestId('theme').filter({ hasText: name });
  const publish = async () => {
    await page.getByRole('button', { name: 'Publish' }).click();
    await expect(page.getByText('Theme has been published.', { exact: false }).first()).toBeVisible();
  };

  await startDraft(page);
  await page.getByPlaceholder('Theme family name').fill(name);
  await page.getByPlaceholder('Theme name').fill('Night');
  await (await openToken(page, 'Editor', 'editor.background')).fill('#112233');
  await publish();
  await page.waitForURL(/\/themes\/[\w-]{21}$/);

  await page.goto(`/?search=${encodeURIComponent(name)}`);
  await expect(card).toContainText('By Test Author');
  const file = await download(page, () => card.getByRole('link', { name: /^Download/ }).click());
  expect(file.json).toMatchObject({ name, themes: [{ name: 'Night', style: { 'editor.background': '#112233' } }] });
  expect(file.json).not.toHaveProperty('id');

  await open(page, '/users/themes');
  await page.getByRole('row', { name }).getByRole('link', { name: 'Edit theme' }).click();
  await (await openToken(page, 'Editor', 'editor.background')).fill('#445566');
  await publish();
  await page.reload();
  await expect(await openToken(page, 'Editor', 'editor.background')).toHaveValue('#445566');

  await open(page, '/users/themes');
  await page.getByRole('row', { name }).getByRole('button', { name: 'Delete' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('button', { name: 'Delete' })).toBeDisabled();
  await dialog.getByPlaceholder('Enter theme name to delete').fill(name);
  await dialog.getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByText('You have no themes yet')).toBeVisible();

  await page.goto(`/?search=${encodeURIComponent(name)}`);
  await expect(page.getByTestId('no-results-message')).toBeVisible();
});
