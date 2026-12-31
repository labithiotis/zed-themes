import { createHash } from 'node:crypto';
import type { DBTheme } from 'drizzle/schema';
import { syncStats, themes } from 'drizzle/schema';
import { eq } from 'drizzle-orm';
import type { DrizzleD1Database } from 'drizzle-orm/d1';
import { fetchRepoThemes, type RepoTheme } from './github';
import type { Extension } from './zedExtensions';

// D1 rejects rows over 2 MB.
const MAX_THEME_BYTES = 1_900_000;

function toTheme(extension: Extension, { stars, family }: RepoTheme): DBTheme {
  const publishedAt = new Date(extension.published_at);

  return {
    id: extension.id,
    name: extension.name.replace(/\btheme\b/i, '').trim(),
    author: extension.authors.map((author) => (author.split('<')[0] ?? '').trim()).join(', '),
    updatedDate: Number.isNaN(publishedAt.getTime()) ? new Date() : publishedAt,
    // Hashes the content, because authors change files without releasing a new version.
    versionHash: createHash('md5').update(JSON.stringify(family)).digest('hex'),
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
  const failed: string[] = [];
  for (const extension of extensions) {
    const repoTheme = repoThemes.get(extension.repository);
    if (!repoTheme) continue;

    const theme = toTheme(extension, repoTheme);
    if (Buffer.byteLength(JSON.stringify(theme.theme)) > MAX_THEME_BYTES) {
      console.warn(JSON.stringify({ message: 'Theme is too large to store', id: extension.id }));
      continue;
    }

    try {
      const saved = await db
        .insert(themes)
        .values(theme)
        .onConflictDoUpdate({ target: themes.id, set: theme, setWhere: eq(themes.bundled, true) })
        .returning({ id: themes.id });
      synced += saved.length;
    } catch (error) {
      // Drizzle's own message repeats the whole theme file, the reason is in its cause.
      const cause = error instanceof Error ? (error.cause ?? error) : error;
      failed.push(`${extension.id}: ${String(cause).slice(0, 300)}`);
    }
  }

  // Thrown after the loop, so one failure does not hold back the rest. Saving a theme twice is harmless on retry.
  if (failed.length) throw new Error(`Could not save ${failed.join(', ')}`);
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
