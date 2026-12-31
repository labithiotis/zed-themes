import { env } from 'cloudflare:workers';
import { auth } from '@clerk/tanstack-react-start/server';
import { notFound } from '@tanstack/react-router';
import { createServerFn } from '@tanstack/react-start';
import { setResponseHeader } from '@tanstack/react-start/server';
import { nanoid } from 'nanoid';
import { z } from 'zod';
import { db } from '~/db/index.server';
import type { ThemeFamilyContent } from '~/themeFamily';
import { deleteTheme, publishTheme } from '~/utils/themeMutations.server';
import { themeValidator } from '~/utils/themeValidator';
import { getUserPrefs } from '~/utils/userPrefs.server';
import { findTheme, getLastSynced, listThemes, listUserThemes } from './themes.server';

const SHARE_TTL_SECONDS = 60 * 60 * 24 * 7;

export const getHomeThemes = createServerFn({ method: 'GET' }).handler(async () => {
  const [themes, lastSynced] = await Promise.all([listThemes(), getLastSynced()]);

  // During SSR these also become the headers of the home page. Browsers revalidate so that a cached page never points
  // at assets from an old deployment; the edge serves its copy and refreshes it in the background.
  setResponseHeader('Cache-Control', 'public, max-age=0, must-revalidate');
  setResponseHeader('Cloudflare-CDN-Cache-Control', 'public, max-age=300, stale-while-revalidate=86400');

  return { themes, lastSynced };
});

export const getUserThemes = createServerFn({ method: 'GET' }).handler(async () => {
  const { userId } = await auth();
  return userId ? listUserThemes(userId) : [];
});

export const getThemePage = createServerFn({ method: 'GET' })
  .validator(z.string())
  .handler(async ({ data: themeId }) => {
    const { userId } = await auth();
    const userPrefs = await getUserPrefs(userId);

    if (themeId === 'new' || themeId === 'edit') {
      return { themeId: null, theme: null, editable: true, userPrefs };
    }

    const record = await findTheme(themeId);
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
    const family: unknown = JSON.parse(data);
    if (!themeValidator(family)) return { status: 'invalid' as const };

    const shareId = nanoid();
    await env.zed_shares.put(shareId, JSON.stringify(family), { expirationTtl: SHARE_TTL_SECONDS });
    return { status: 'shared' as const, path: `/themes/${shareId}` };
  });

export const getClerkPublishableKey = createServerFn({ method: 'GET' }).handler(() => env.CLERK_PUBLISHABLE_KEY);
