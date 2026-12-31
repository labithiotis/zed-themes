import { auth } from '@clerk/tanstack-react-start/server';
import { createServerFn } from '@tanstack/react-start';
import { clearBackgrounds } from './uploads.server';

export const resetBackgrounds = createServerFn({ method: 'POST' }).handler(async () => {
  const { userId } = await auth();
  if (userId) await clearBackgrounds(userId);
});
