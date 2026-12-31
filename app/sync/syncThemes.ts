import type { DBTheme } from 'drizzle/schema';
import { syncStats, themes } from 'drizzle/schema';
import type { DrizzleD1Database } from 'drizzle-orm/d1';
import { fetchRepoThemes, type RepoTheme } from './github';
import type { Extension } from './zedExtensions';

function toTheme(extension: Extension, { stars, family }: RepoTheme): DBTheme {
  return {
    id: extension.id,
    name: extension.name.replace(/\btheme\b/i, '').trim(),
    author: extension.authors.map((author) => author.replaceAll(/<[^>]+>/g, '').trim()).join(', '),
    updatedDate: new Date(extension.published_at),
    versionHash: extension.version,
    bundled: true,
    repoUrl: extension.repository,
    repoStars: stars,
    userId: null,
    theme: { ...family, id: extension.id },
    installCount: extension.download_count,
  };
}

/** Returns how many themes were saved. Extensions without a readable theme file are skipped. */
export async function syncExtensions(db: DrizzleD1Database, token: string, extensions: Extension[]) {
  const repoThemes = await fetchRepoThemes(
    token,
    extensions.map(({ repository }) => repository),
  );

  let synced = 0;
  for (const extension of extensions) {
    const repoTheme = repoThemes.get(extension.repository);
    if (!repoTheme) continue;

    try {
      const theme = toTheme(extension, repoTheme);
      await db.insert(themes).values(theme).onConflictDoUpdate({ target: themes.id, set: theme });
      synced++;
    } catch (error) {
      // One bad theme, such as a file over D1's 2 MB row limit, must not block the others.
      console.error(JSON.stringify({ message: 'Theme could not be saved', id: extension.id, error: String(error) }));
    }
  }
  return synced;
}

type SyncResult = { startedAt: Date; themesCount: number; extensionsCount: number; failures: string[] };

export async function recordSync(db: DrizzleD1Database, result: SyncResult) {
  const syncedAt = Date.now();
  await db.insert(syncStats).values({
    syncedAt,
    themesCount: result.themesCount,
    extensionsCount: result.extensionsCount,
    durationMs: syncedAt - result.startedAt.getTime(),
    status: result.failures.length ? 'failed' : 'success',
    errorMessage: result.failures.join('\n') || null,
  });
}
