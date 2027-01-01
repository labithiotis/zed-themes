import { syncStats, themes } from 'drizzle/schema';
import { asc, eq, desc as orderDesc, sql } from 'drizzle-orm';
import { db } from '~/db/index.server';
import type { ThemeSummary, ThemeVariant } from '~/types';
import { isValidColor } from '~/utils/color';

// Full theme files add up to tens of megabytes, so SQLite extracts the few fields the list needs.
const variants = sql`(
  SELECT json_group_array(json_object(
    'name', value ->> '$.name',
    'appearance', value ->> '$.appearance',
    -- Long enough for any color, and for the check below to notice longer text.
    'background', substr(value ->> '$.style.background', 1, 10)
  ))
  -- One unreadable theme would otherwise fail the query, and the home page with it.
  FROM json_each(CASE WHEN json_valid(${themes.theme}) THEN ${themes.theme} ELSE '{}' END, '$.themes')
  WHERE type = 'object' AND value ->> '$.name' IS NOT NULL
)`.mapWith((json: string) =>
  JSON.parse(json).map(
    (variant: ThemeVariant): ThemeVariant => ({
      ...variant,
      // The background ends up in a style attribute, where any other text could add CSS of its own.
      background: isValidColor(variant.background) ? variant.background : null,
    }),
  ),
);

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
  const stats = await db.query.syncStats.findFirst({
    where: eq(syncStats.status, 'success'),
    orderBy: orderDesc(syncStats.syncedAt),
  });
  return stats?.syncedAt ?? null;
}

export async function findTheme(themeId: string) {
  const record = await db.query.themes.findFirst({
    columns: { userId: true, theme: true },
    where: eq(themes.id, themeId),
  });
  if (!record) return;

  // The id in the stored file is ours, and does not belong in the files people download.
  const { id, ...theme } = record.theme;
  return { userId: record.userId, theme };
}
