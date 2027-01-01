import { waitUntil } from 'cloudflare:workers';
import { auth } from '@clerk/tanstack-react-start/server';
import { createRouteHandler, createUploadthing, type FileRouter, UploadThingError, UTApi } from 'uploadthing/server';
import { ENV } from 'varlock/env';
import { z } from 'zod';
import { reportServerError } from '~/utils/reportError.server';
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
      // The same file, if UploadThing confirms an upload twice.
      if (previous && previous.key !== file.key) await deleteUnusedFiles([previous.key]);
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
  await clearUserPrefs(userId);
  await deleteUnusedFiles(Object.values(prefs).map(({ key }) => key));
}

/** Call after the preferences stop using the files, so one that cannot be deleted is left over instead of missing. */
async function deleteUnusedFiles(keys: string[]) {
  if (!keys.length) return;
  let reason = 'it refused';
  try {
    const { success } = await new UTApi(config).deleteFiles(keys);
    if (success) return;
  } catch (error) {
    // Only the message, because the error also holds the request, with our API key in its headers.
    reason = error instanceof Error ? error.message : 'unknown error';
  }
  waitUntil(reportServerError(new Error(`UploadThing did not delete ${keys.join(', ')}: ${reason}`)));
}
