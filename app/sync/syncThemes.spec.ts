import { themes } from 'drizzle/schema';
import { type DrizzleD1Database, drizzle } from 'drizzle-orm/d1';
import { migrate } from 'drizzle-orm/d1/migrator';
import { afterAll, afterEach, beforeAll, expect, it, vi } from 'vitest';
import { getPlatformProxy, type PlatformProxy } from 'wrangler';
import { syncExtensions } from './syncThemes';
import type { Extension } from './zedExtensions';

let proxy: PlatformProxy<Env>;
let db: DrizzleD1Database;

beforeAll(async () => {
  proxy = await getPlatformProxy<Env>({ persist: false });
  db = drizzle(proxy.env.db);
  await migrate(db, { migrationsFolder: 'drizzle' });
});

afterEach(async () => {
  vi.unstubAllGlobals();
  await db.delete(themes);
});

afterAll(() => proxy.dispose());

const extension = (id: string): Extension => ({
  id,
  name: `${id} Theme`,
  version: '1.2.3',
  authors: ["Pat O'Neil <pat@example.com>", 'Sam'],
  repository: `https://github.com/zed/${id}.git`,
  published_at: '2026-01-02T03:04:05Z',
  download_count: 7,
});

const listing = (...names: string[]) => ({
  stargazerCount: 3,
  object: { entries: names.map((name) => ({ name, type: 'blob' })) },
});

function stubGitHub(...responses: object[]) {
  const fetchMock = vi.fn();
  for (const data of responses) fetchMock.mockResolvedValueOnce(Response.json({ data }));
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

it('saves the first JSON file of each repository, including JSON with comments', async () => {
  const fetchMock = stubGitHub(
    { r0: listing('readme.md', 'main.json', 'other.json') },
    { r0: { object: { text: '{ "name": "Main", "themes": [{ "name": "Dark" }], /* note */ }', isTruncated: false } } },
  );

  expect(await syncExtensions(db, 'token', [extension('solar')])).toBe(1);
  expect(fetchMock.mock.calls[1]?.[1].body).toContain('HEAD:themes/main.json');
  expect(await db.select().from(themes)).toMatchObject([
    {
      id: 'solar',
      name: 'solar',
      author: "Pat O'Neil, Sam",
      updatedDate: new Date('2026-01-02T03:04:05Z'),
      bundled: true,
      repoStars: 3,
      installCount: 7,
      theme: { name: 'Main' },
    },
  ]);
});

it('downloads files that are too large for GraphQL', async () => {
  const fetchMock = stubGitHub(
    { r0: listing('big one.json') },
    { r0: { object: { text: '{ "the', isTruncated: true } } },
  );
  fetchMock.mockResolvedValueOnce(new Response('{ "themes": [{ "name": "Dark" }] }'));

  expect(await syncExtensions(db, 'token', [extension('solar')])).toBe(1);
  expect(fetchMock).toHaveBeenLastCalledWith('https://raw.githubusercontent.com/zed/solar/HEAD/themes/big%20one.json');
});

it('skips repositories that are missing, have no themes or have an unreadable file', async () => {
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  stubGitHub(
    { r0: null, r1: { stargazerCount: 1, object: null }, r2: listing('broken.json'), r3: listing('good.json') },
    { r0: { object: { text: '{ nope' } }, r1: { object: { text: '{ "themes": [{ "name": "Dark" }] }' } } },
  );

  const extensions = ['gone', 'empty', 'broken', 'good'].map(extension);
  expect(await syncExtensions(db, 'token', extensions)).toBe(1);
  expect(await db.select({ id: themes.id }).from(themes)).toEqual([{ id: 'good' }]);
});

it('ignores deleted repositories but fails the batch on temporary GitHub errors, so the Workflow retries it', async () => {
  const respond = (type: string) => {
    const body = { data: { r0: null }, errors: [{ type, message: `${type} error` }] };
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json(body)));
    return syncExtensions(db, 'token', [extension('solar')]);
  };

  expect(await respond('NOT_FOUND')).toBe(0);
  await expect(respond('RATE_LIMITED')).rejects.toThrow('RATE_LIMITED error');
});

it('saves the other themes and reports a short reason when one cannot be saved', async () => {
  await proxy.env.db.exec(
    "CREATE TRIGGER fail BEFORE INSERT ON themes WHEN NEW.id = 'bad' BEGIN SELECT RAISE(ABORT, 'disk is full'); END",
  );
  const file = { object: { text: `{ "themes": [{ "name": "${'x'.repeat(5000)}" }] }` } };
  stubGitHub({ r0: listing('a.json'), r1: listing('a.json') }, { r0: file, r1: file });

  const error = await syncExtensions(db, 'token', [extension('bad'), extension('good')]).catch((e: Error) => e);
  await proxy.env.db.exec('DROP TRIGGER fail');

  expect(String(error)).toContain('disk is full');
  expect(String(error).length).toBeLessThan(500);
  expect(await db.select({ id: themes.id }).from(themes)).toEqual([{ id: 'good' }]);
});

it('never overwrites a theme published by a user', async () => {
  const mine = { id: 'solar', name: 'Mine', author: 'Me', versionHash: '1', userId: 'user', bundled: false };
  const theme = { id: 'solar', name: 'Mine', author: 'Me', themes: [] };
  await db.insert(themes).values({ ...mine, updatedDate: new Date(0), theme });
  stubGitHub({ r0: listing('a.json') }, { r0: { object: { text: '{ "themes": [{ "name": "Dark" }] }' } } });

  expect(await syncExtensions(db, 'token', [extension('solar')])).toBe(0);
  expect(await db.select().from(themes)).toMatchObject([mine]);
});
