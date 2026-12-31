import posthog from '@posthog/rollup-plugin';
import tailwindcss from '@tailwindcss/vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import { varlockCloudflareVitePlugin } from '@varlock/cloudflare-integration';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import svgr from 'vite-plugin-svgr';

const { POSTHOG_PERSONAL_API_KEY, POSTHOG_PROJECT_ID } = process.env;

export default defineConfig({
  resolve: { tsconfigPaths: true },
  server: {
    port: 3000,
    // Lets other devices on the network open the dev server by IP address.
    host: true,
  },
  environments: { ssr: { build: { sourcemap: true } } },
  plugins: [
    varlockCloudflareVitePlugin({ viteEnvironment: { name: 'ssr' } }),
    tanstackStart({ srcDirectory: 'app' }),
    react(),
    tailwindcss(),
    svgr({ svgrOptions: { icon: true } }),
    // Uploads the browser's source maps, then deletes them so that they are never public.
    POSTHOG_PERSONAL_API_KEY && POSTHOG_PROJECT_ID
      ? {
          ...posthog({
            personalApiKey: POSTHOG_PERSONAL_API_KEY,
            projectId: POSTHOG_PROJECT_ID,
            host: 'https://eu.posthog.com',
            sourcemaps: { releaseName: 'zed-themes', failOnError: false },
          }),
          applyToEnvironment: ({ name }) => name === 'client',
        }
      : undefined,
  ],
});
