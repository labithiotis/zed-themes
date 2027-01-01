import { expect, it, vi } from 'vitest';
import { getUserPrefs, setUserPrefs } from '~/utils/userPrefs.server';
import { clearBackgrounds } from './uploads.server';

const { deleteFiles, kv } = vi.hoisted(() => ({ deleteFiles: vi.fn(), kv: new Map<string, string>() }));

vi.mock('cloudflare:workers', () => ({
  waitUntil: vi.fn(),
  env: {
    zed_data: {
      get: async (key: string) => JSON.parse(kv.get(key) ?? 'null'),
      put: async (key: string, value: string) => kv.set(key, value),
      delete: async (key: string) => kv.delete(key),
    },
  },
}));
vi.mock('varlock/env', () => ({ ENV: {} }));
vi.mock('@clerk/tanstack-react-start/server', () => ({ auth: vi.fn() }));
vi.mock('uploadthing/server', async (importOriginal) => ({
  ...(await importOriginal<typeof import('uploadthing/server')>()),
  UTApi: class {
    deleteFiles = deleteFiles;
  },
}));

it('stops using the backgrounds before their files are deleted, even when that fails', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {});
  await setUserPrefs('user', { bgPreviewImageDark: { key: 'dark', url: 'https://files.test/dark' } });
  const prefsDuringDelete = vi.fn();
  deleteFiles.mockImplementation(async () => {
    prefsDuringDelete(await getUserPrefs('user'));
    return { success: false, deletedCount: 0 };
  });

  await clearBackgrounds('user');

  expect(deleteFiles).toHaveBeenCalledExactlyOnceWith(['dark']);
  expect(prefsDuringDelete).toHaveBeenCalledExactlyOnceWith(null);
  expect(log).toHaveBeenCalledExactlyOnceWith(new Error('UploadThing did not delete the files'), {});
});
