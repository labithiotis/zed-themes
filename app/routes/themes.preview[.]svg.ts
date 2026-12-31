import { createFileRoute } from '@tanstack/react-router';
import { findTheme } from '~/api/themes.server';
import { renderThemePreview } from '~/utils/themePreview';

export const Route = createFileRoute('/themes/preview.svg')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');
        if (!id) return new Response('Missing theme id', { status: 400 });

        const variants = (await findTheme(id))?.theme.themes ?? [];
        const theme = variants.find(({ name }) => name === searchParams.get('name')) ?? variants[0];
        if (!theme) return new Response('Unable to find a theme', { status: 404 });

        return new Response(renderThemePreview(theme), {
          headers: {
            'content-type': 'image/svg+xml',
            'content-security-policy': "default-src 'none'",
            'cache-control': 'public, max-age=604800, stale-while-revalidate=604800',
          },
        });
      },
    },
  },
});
