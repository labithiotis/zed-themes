import { cloudflare } from '@cloudflare/vite-plugin';
import { sentryVitePlugin } from '@sentry/vite-plugin';
import tailwindcss from '@tailwindcss/vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import svgr from 'vite-plugin-svgr';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  server: { port: 3000 },
  build: { sourcemap: 'hidden' },
  plugins: [
    cloudflare({ viteEnvironment: { name: 'ssr' } }),
    tanstackStart({ srcDirectory: 'app' }),
    react(),
    tailwindcss(),
    svgr({ svgrOptions: { icon: true } }),
    process.env.SENTRY_AUTH_TOKEN
      ? sentryVitePlugin({
          org: 'zed-themes',
          project: 'zed-themes',
          telemetry: false,
          sourcemaps: { filesToDeleteAfterUpload: ['./dist/client/**/*.map'] },
        })
      : undefined,
  ],
});
