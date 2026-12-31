import { env } from 'cloudflare:workers';
import { auth } from '@clerk/tanstack-react-start/server';
import { notFound } from '@tanstack/react-router';
import { createServerFn } from '@tanstack/react-start';
import { MAX_THEME_BYTES } from 'drizzle/schema';
import { nanoid } from 'nanoid';
import { z } from 'zod';
import { db } from '~/db/index.server';
import type { ThemeFamilyContent } from '~/themeFamily';
import { deleteTheme, publishTheme } from '~/utils/themeMutations.server';
import { themeValidator } from '~/utils/themeValidator';
import { getUserPrefs } from '~/utils/userPrefs.server';
import { findTheme, getLastSynced, listThemes, listUserThemes } from './themes.server';

// KV throws on keys over 512 bytes.
const MAX_ID_LENGTH = 100;
const SHARE_TTL_SECONDS = 60 * 60 * 24 * 7;

export const getHomeThemes = createServerFn({ method: 'GET' }).handler(async () => {
  const [themes, lastSynced] = await Promise.all([listThemes(), getLastSynced()]);
  return { themes, lastSynced };
});

export const getUserThemes = createServerFn({ method: 'GET' }).handler(async () => {
  const { userId } = await auth();
  return userId ? listUserThemes(userId) : [];
});

export const getThemePage = createServerFn({ method: 'GET' })
  .validator(z.string())
  .handler(async ({ data: themeId }) => {
    if (themeId.length > MAX_ID_LENGTH) throw notFound();
    const { userId } = await auth();
    const userPrefs = await getUserPrefs(userId);

    if (themeId === 'new' || themeId === 'edit') {
      return { themeId: null, theme: null, editable: true, userPrefs };
    }

    const record = await findTheme(themeId);
    // Older syncs saved VS Code themes too, which have nothing to preview.
    if (record && !Array.isArray(record.theme.themes)) throw notFound();
    if (record) {
      return { themeId, theme: record.theme, editable: !!userId && record.userId === userId, userPrefs };
    }

    const shared = await env.zed_shares.get<ThemeFamilyContent>(themeId, 'json');
    if (!shared) throw notFound();
    return { themeId: null, theme: shared, editable: false, userPrefs };
  });

export const saveTheme = createServerFn({ method: 'POST' })
  .validator(z.object({ id: z.string().optional(), theme: z.string() }))
  .handler(async ({ data }) => {
    const { userId } = await auth();
    if (!userId) return { status: 'unauthorized' as const };

    return publishTheme(db, { actorId: userId, targetId: data.id, family: JSON.parse(data.theme) });
  });

export const removeTheme = createServerFn({ method: 'POST' })
  .validator(z.string())
  .handler(async ({ data: targetId }) => {
    const { userId } = await auth();
    return userId ? deleteTheme(db, { actorId: userId, targetId }) : { status: 'forbidden' as const };
  });

export const shareTheme = createServerFn({ method: 'POST' })
  .validator(z.string())
  .handler(async ({ data }) => {
    if (Buffer.byteLength(data) > MAX_THEME_BYTES) return { status: 'invalid' as const };
    const family: unknown = JSON.parse(data);
    if (!themeValidator(family)) return { status: 'invalid' as const };

    const shareId = nanoid();
    await env.zed_shares.put(shareId, JSON.stringify(family), { expirationTtl: SHARE_TTL_SECONDS });
    return { status: 'shared' as const, path: `/themes/${shareId}` };
  });
