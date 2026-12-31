import { createHash } from 'node:crypto';
import * as schema from 'drizzle/schema';
import { MAX_THEME_BYTES } from 'drizzle/schema';
import { and, eq, isNull, ne, or } from 'drizzle-orm';
import type { DrizzleD1Database } from 'drizzle-orm/d1';
import { nanoid } from 'nanoid';
import type { ThemeFamilyContent } from '~/themeFamily';
import { getThemeErrors, type ThemeError, themeValidator } from '~/utils/themeValidator';

type DB = DrizzleD1Database<typeof schema>;

export type PublishFamily = Pick<ThemeFamilyContent, 'name' | 'author' | 'themes'>;

export type PublishResult =
  | { status: 'saved'; id: string }
  | { status: 'invalid'; errors: ThemeError[] }
  | { status: 'nameConflict' }
  | { status: 'forbidden' }
  | { status: 'notFound' };

export type DeleteResult = { status: 'deleted' } | { status: 'forbidden' } | { status: 'notFound' };

// A theme may only be mutated by the user who owns it; bundled themes are never user-owned.
function ownedBy(actorId: string, targetId: string) {
  return and(eq(schema.themes.id, targetId), eq(schema.themes.userId, actorId), eq(schema.themes.bundled, false));
}

async function missingOrForbidden(db: DB, targetId: string): Promise<{ status: 'forbidden' | 'notFound' }> {
  const existing = await db.query.themes.findFirst({ columns: { id: true }, where: eq(schema.themes.id, targetId) });
  return { status: existing ? 'forbidden' : 'notFound' };
}

// SQLite cannot read JSON that is nested over 1000 levels deep. Real themes need fewer than ten.
const MAX_DEPTH = 20;

// These end up in the list on the home page, which one account could otherwise make too large to load.
const MAX_VARIANTS = 100;
const MAX_NAME_LENGTH = 200;

const isDeeperThan = (value: unknown, limit: number): boolean =>
  typeof value === 'object' &&
  value !== null &&
  (limit === 0 || Object.values(value).some((child) => isDeeperThan(child, limit - 1)));

function findErrors(family: PublishFamily): ThemeError[] {
  if (!themeValidator(family)) return getThemeErrors();
  if (isDeeperThan(family, MAX_DEPTH)) return [{ path: '/', message: 'is nested too deeply' }];
  if (Buffer.byteLength(JSON.stringify(family)) > MAX_THEME_BYTES) return [{ path: '/', message: 'is too large' }];

  if (!family.themes.length || family.themes.length > MAX_VARIANTS) {
    return [{ path: '/themes', message: `must have between 1 and ${MAX_VARIANTS} themes` }];
  }
  const names = [
    { path: '/name', name: family.name },
    { path: '/author', name: family.author },
    ...family.themes.map(({ name }, index) => ({ path: `/themes/${index}/name`, name })),
  ];
  return names
    .filter(({ name }) => !name.trim() || name.length > MAX_NAME_LENGTH)
    .map(({ path }) => ({ path, message: `must have between 1 and ${MAX_NAME_LENGTH} characters` }));
}

export async function publishTheme(
  db: DB,
  { actorId, targetId, family }: { actorId: string; targetId?: string; family: PublishFamily },
): Promise<PublishResult> {
  const errors = findErrors(family);
  if (errors.length) return { status: 'invalid', errors };

  const nameTaken = await db.query.themes.findFirst({
    columns: { id: true },
    where: and(
      eq(schema.themes.name, family.name),
      or(isNull(schema.themes.userId), ne(schema.themes.userId, actorId), eq(schema.themes.bundled, true)),
    ),
  });

  if (nameTaken) {
    return { status: 'nameConflict' };
  }

  const content = {
    name: family.name,
    author: family.author,
    updatedDate: new Date(),
    versionHash: createHash('md5').update(JSON.stringify(family)).digest('hex'),
  };

  if (targetId) {
    const updated = await db
      .update(schema.themes)
      .set({ ...content, theme: { ...family, id: targetId } })
      .where(ownedBy(actorId, targetId))
      .returning({ id: schema.themes.id });

    return updated.length ? { status: 'saved', id: targetId } : missingOrForbidden(db, targetId);
  }

  const id = nanoid();
  await db.insert(schema.themes).values({
    ...content,
    id,
    userId: actorId,
    bundled: false,
    repoUrl: null,
    repoStars: null,
    installCount: 0,
    theme: { ...family, id },
  });

  return { status: 'saved', id };
}

export async function deleteTheme(
  db: DB,
  { actorId, targetId }: { actorId: string; targetId: string },
): Promise<DeleteResult> {
  const deleted = await db.delete(schema.themes).where(ownedBy(actorId, targetId)).returning({ id: schema.themes.id });

  return deleted.length ? { status: 'deleted' } : missingOrForbidden(db, targetId);
}
