import { syncStats, themes } from 'drizzle/schema';
import { asc, eq, desc as orderDesc, sql } from 'drizzle-orm';
import { db } from '~/db/index.server';
import type { ThemeSummary, ThemeVariant } from '~/types';

// Full theme files add up to tens of megabytes, so SQLite extracts the few fields the list needs.
const variants = sql`(
  SELECT json_group_array(json_object(
    'name', value ->> '$.name',
    'appearance', value ->> '$.appearance',
    'background', value ->> '$.style.background'
  ))
  FROM json_each(${themes.theme}, '$.themes')
)`.mapWith((json: string): ThemeVariant[] => JSON.parse(json));

const summaryColumns = {
  id: themes.id,
  name: themes.name,
  author: themes.author,
  updatedDate: themes.updatedDate,
  versionHash: themes.versionHash,
  bundled: themes.bundled,
  repoUrl: themes.repoUrl,
  repoStars: themes.repoStars,
  installCount: themes.installCount,
  variants,
};

export async function listThemes(): Promise<ThemeSummary[]> {
  const summaries = await db.select(summaryColumns).from(themes).orderBy(asc(themes.id));
  // Older syncs saved VS Code themes too, which have nothing to preview.
  return summaries.filter((summary) => summary.variants.length > 0);
}

export function listUserThemes(userId: string): Promise<ThemeSummary[]> {
  return db.select(summaryColumns).from(themes).where(eq(themes.userId, userId)).orderBy(asc(themes.name));
}

export async function getLastSynced() {
  const stats = await db.query.syncStats.findFirst({ orderBy: orderDesc(syncStats.syncedAt) });
  return stats?.syncedAt ?? null;
}

export function findTheme(id: string) {
  return db.query.themes.findFirst({ columns: { id: true, userId: true, theme: true }, where: eq(themes.id, id) });
}
