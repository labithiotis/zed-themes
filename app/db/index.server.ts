import { env } from 'cloudflare:workers';
import * as schema from 'drizzle/schema';
import { drizzle } from 'drizzle-orm/d1';

export const db = drizzle(env.db, { schema });
