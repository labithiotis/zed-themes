import { env } from 'cloudflare:workers';
import type { UploadedFileData } from 'uploadthing/types';

export type BackgroundKey = 'bgPreviewImageDark' | 'bgPreviewImageLight';

export type UserPrefs = Partial<Record<BackgroundKey, Pick<UploadedFileData, 'key' | 'url'>>>;

const userPrefsKey = (userId: string) => `user_prefs_${userId}`;

export async function getUserPrefs(userId: string | null): Promise<UserPrefs | null> {
  return userId ? env.zed_data.get<UserPrefs>(userPrefsKey(userId), 'json') : null;
}

export async function setUserPrefs(userId: string, prefs: UserPrefs) {
  const current = await getUserPrefs(userId);
  await env.zed_data.put(userPrefsKey(userId), JSON.stringify({ ...current, ...prefs }));
}

export function clearUserPrefs(userId: string) {
  return env.zed_data.delete(userPrefsKey(userId));
}
