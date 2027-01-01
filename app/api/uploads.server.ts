import { waitUntil } from 'cloudflare:workers';
import { auth } from '@clerk/tanstack-react-start/server';
import { createRouteHandler, createUploadthing, type FileRouter, UploadThingError, UTApi } from 'uploadthing/server';
import { ENV } from 'varlock/env';
import { z } from 'zod';
import { clearUserPrefs, getUserPrefs, setUserPrefs } from '~/utils/userPrefs.server';

const config = { token: ENV.UPLOADTHING_TOKEN, logLevel: 'Error' } as const;
const createUpload = createUploadthing();

const uploadRouter = {
  imageUploader: createUpload({ image: { maxFileSize: '4MB', minFileCount: 1, maxFileCount: 1 } })
    .input(z.strictObject({ imageKey: z.enum(['bgPreviewImageDark', 'bgPreviewImageLight']) }))
    .middleware(async ({ input }) => {
      const { userId } = await auth();
      if (!userId) throw new UploadThingError('Unauthorized');
      return { userId, imageKey: input.imageKey };
    })
    .onUploadComplete(async ({ metadata: { userId, imageKey }, file }) => {
      const previous = (await getUserPrefs(userId))?.[imageKey];
      await setUserPrefs(userId, { [imageKey]: { key: file.key, url: file.ufsUrl } });
      if (previous) await new UTApi(config).deleteFiles(previous.key);
    }),
} satisfies FileRouter;

export type UploadRouter = typeof uploadRouter;

export const uploadHandler = createRouteHandler({
  router: uploadRouter,
  // In development UploadThing registers the upload after responding, which the Worker would cut off without this.
  config: { ...config, handleDaemonPromise: waitUntil },
});

export async function clearBackgrounds(userId: string) {
  const prefs = (await getUserPrefs(userId)) ?? {};
  const keys = Object.values(prefs).map(({ key }) => key);
  if (keys.length) await new UTApi(config).deleteFiles(keys);
  await clearUserPrefs(userId);
}
