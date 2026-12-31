import { drizzle } from 'drizzle-orm/d1';
import { getPlatformProxy } from 'wrangler';
import { type DBTheme, syncStats, themes } from '../drizzle/schema.ts';
import seedThemes from './dbSeedThemes.json' with { type: 'json' };

const { env, dispose } = await getPlatformProxy<Env>();
const db = drizzle(env.db);

for (const seed of seedThemes) {
  const theme = { ...seed, updatedDate: new Date(seed.updatedDate), userId: null } as unknown as DBTheme;
  await db.insert(themes).values(theme).onConflictDoUpdate({ target: themes.id, set: theme });
}

await db.insert(syncStats).values({
  syncedAt: Date.now(),
  themesCount: seedThemes.length,
  extensionsCount: seedThemes.length,
  durationMs: 0,
  status: 'success',
});

console.log(`Seeded ${seedThemes.length} themes`);
await dispose();
