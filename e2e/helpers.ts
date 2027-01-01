import { readFile } from 'node:fs/promises';
import { clerk, clerkSetup } from '@clerk/testing/playwright';
import { test as base, expect, type Page } from '@playwright/test';
import seedThemes from '../dev/dbSeedThemes.json' with { type: 'json' };

export function getTestTheme() {
  const firstTheme = seedThemes[0];
  if (!firstTheme) {
    throw new Error('No test theme found');
  }
  return firstTheme;
}

/** Loads a page and waits until React has taken over, because anything clicked or typed before that is lost. */
export async function open(page: Page, path: string) {
  await page.goto(path);
  await page.waitForFunction(() => {
    const link = document.querySelector('a[rel="home"]');
    return link && Object.keys(link).some((key) => key.startsWith('__reactProps'));
  });
}

export async function startDraft(page: Page) {
  await open(page, '/themes/new');
  await page.waitForURL('**/themes/edit');
}

/** Opens a section of the sidebar and returns the input for one of its tokens. */
export async function openToken(page: Page, section: string, token: string) {
  // The preview appears once the theme is loaded into the editor.
  await expect(page.locator('#editor')).toBeVisible();
  const group = page.getByRole('group', { name: token, exact: true });
  if (!(await group.isVisible())) await page.locator('summary').getByText(section, { exact: true }).click();
  return group.getByPlaceholder('unset');
}

/** Clicks something that starts a download, and returns the file. */
export async function download(page: Page, click: () => Promise<void>) {
  const [file] = await Promise.all([page.waitForEvent('download'), click()]);
  return { name: file.suggestedFilename(), json: JSON.parse(await readFile(await file.path(), 'utf8')) };
}

async function callClerk(path: string, method: string, body?: object) {
  const response = await fetch(`https://api.clerk.com/v1${path}`, {
    method,
    headers: { authorization: `Bearer ${process.env.CLERK_SECRET_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`Clerk returned ${response.status}: ${await response.text()}`);
  return (await response.json()) as { id: string };
}

/** A page that is signed in as a new user, who is deleted after the test. */
export const test = base.extend<{ accountPage: Page }>({
  accountPage: async ({ page }, use) => {
    // Loaded here, because the web server has to load the environment by itself.
    await import('varlock/auto-load');
    // Refuses the keys of a production instance, so this has to come before the user is created.
    await clerkSetup({ dotenv: false });
    const emailAddress = `e2e-${crypto.randomUUID()}+clerk_test@example.com`;
    const user = await callClerk('/users', 'POST', {
      email_address: [emailAddress],
      first_name: 'Test',
      last_name: 'Author',
      skip_password_requirement: true,
    });
    try {
      await page.goto('/');
      await clerk.signIn({ page, emailAddress });
      await use(page);
    } finally {
      await callClerk(`/users/${user.id}`, 'DELETE');
    }
  },
});
