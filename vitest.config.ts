import { defineConfig } from 'vitest/config';

// Kept apart from vite.config.ts because the Cloudflare plugin only supports running the Worker itself.
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: { include: ['app/**/*.spec.ts'] },
});
