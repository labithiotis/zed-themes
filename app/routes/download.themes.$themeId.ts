import { createFileRoute } from '@tanstack/react-router';
import { findTheme } from '~/api/themes.server';

export const Route = createFileRoute('/download/themes/$themeId')({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const record = await findTheme(params.themeId);
        if (!record) return new Response('Not Found', { status: 404 });

        const filename = encodeURIComponent(`${record.theme.name}.json`);
        return new Response(JSON.stringify(record.theme, null, 2), {
          headers: {
            'content-type': 'application/json',
            'content-disposition': `attachment; filename*=UTF-8''${filename}`,
          },
        });
      },
    },
  },
});
