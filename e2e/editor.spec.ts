import { expect, type Page, test } from '@playwright/test';
import { download, open, openToken, startDraft } from './helpers';

/** Browsers differ in when they allow reading the clipboard, so this keeps what the page writes to it. */
async function recordClipboard(page: Page) {
  await page.addInitScript(() => {
    navigator.clipboard.writeText = async (text) => {
      document.documentElement.dataset.copied = text;
    };
  });
  return async () => {
    await expect(page.locator('html')).toHaveAttribute('data-copied', /./);
    return (await page.locator('html').getAttribute('data-copied')) ?? '';
  };
}

test('creates, edits and downloads a theme without an account', async ({ page }) => {
  await startDraft(page);
  await expect(page.getByRole('button', { name: 'Publish' })).toBeDisabled();

  await page.getByPlaceholder('Theme family name').fill('My family');
  await page.getByPlaceholder('Theme name').fill('My theme');
  await page.getByRole('combobox', { name: 'Appearance' }).click();
  await page.getByRole('option', { name: 'dark' }).click();
  await page.getByRole('combobox', { name: 'Background' }).click();
  await page.getByRole('option', { name: 'blurred' }).click();

  await (await openToken(page, 'Editor', 'editor.background')).fill('#112233');
  await expect(page.locator('#editor')).toHaveCSS('--style-editor-background', '#112233');

  await (await openToken(page, 'Syntax', 'keyword')).fill('#445566');
  await page.getByLabel('keyword font style').selectOption('italic');
  await page.getByLabel('keyword font weight').selectOption('700');

  await page.getByRole('button', { name: 'Add player' }).click();
  await (await openToken(page, 'Players', 'cursor')).fill('#778899');

  await page.getByRole('button', { name: 'Add theme' }).click();
  await page.getByPlaceholder('Theme name').fill('Second theme');

  // The draft is kept in the browser.
  await page.reload();
  await expect(page.getByPlaceholder('Theme family name')).toHaveValue('My family');

  const file = await download(page, () => page.getByRole('button', { name: 'Download' }).click());
  expect(file.name).toBe('My family.json');
  expect(file.json).toMatchObject({
    name: 'My family',
    themes: [
      {
        name: 'My theme',
        appearance: 'dark',
        style: {
          'background.appearance': 'blurred',
          'editor.background': '#112233',
          syntax: { keyword: { color: '#445566', font_style: 'italic', font_weight: 700 } },
          players: [{ cursor: '#778899' }],
        },
      },
      { name: 'Second theme' },
    ],
  });
});

test('shares a draft with someone else', async ({ page, browser }) => {
  const copied = await recordClipboard(page);
  await startDraft(page);
  await page.getByPlaceholder('Theme family name').fill('Shared family');
  await page.getByRole('button', { name: 'Share', exact: true }).click();
  const link = await copied();
  expect(link).toMatch(/\/themes\/[\w-]{21}$/);

  const visitor = await (await browser.newContext()).newPage();
  await open(visitor, link);
  await expect(visitor.getByText('Shared family')).toBeVisible();
  await expect(visitor.getByRole('button', { name: 'Edit this theme' })).toBeVisible();
  await visitor.context().close();
});

test('uploads a theme file', async ({ page }) => {
  await open(page, '/');
  const upload = async (name: string, content: string) => {
    await page.getByRole('button', { name: 'more-options' }).click();
    await page.getByLabel('Theme file').setInputFiles({ name, mimeType: '', buffer: Buffer.from(content) });
  };

  const alert = page.waitForEvent('dialog').then(async (dialog) => {
    await dialog.accept();
    return dialog.message();
  });
  await upload('broken.json', '{ "name": "Broken", "author": "Me" }');
  expect(await alert).toContain("must have required property 'themes'");
  await page.keyboard.press('Escape');

  await upload(
    'theme.jsonc',
    `{
      // Zed allows comments in theme files.
      "name": "Uploaded family", "author": "Me",
      "themes": [{ "name": "Uploaded theme", "appearance": "light", "style": { "text": "#123456" } }],
    }`,
  );
  await page.waitForURL('**/themes/edit');
  await expect(page.getByPlaceholder('Theme family name')).toHaveValue('Uploaded family');
  await expect(await openToken(page, 'Text', 'text')).toHaveValue('#123456');
});
