import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'drizzle-kit';

function getLocalD1DB() {
  try {
    const basePath = path.resolve('.wrangler');
    const dbFile = fs
      .readdirSync(basePath, { encoding: 'utf-8', recursive: true })
      .find((f) => /D1DatabaseObject\/[0-9a-f]+\.sqlite$/.test(f));
    if (!dbFile) {
      throw new Error(`.sqlite file not found in ${basePath}`);
    }
    return path.resolve(basePath, dbFile);
  } catch (err) {
    console.log(`Error ${err instanceof Error ? err.message : err}`);
  }
}

export default defineConfig({
  dialect: 'sqlite',
  schema: './drizzle/schema.ts',
  out: './drizzle',
  dbCredentials: { url: getLocalD1DB() ?? '' },
});
