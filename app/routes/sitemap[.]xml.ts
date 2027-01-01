import { createFileRoute } from '@tanstack/react-router';
import { listThemes } from '~/api/themes.server';
import { escapeXml } from '~/utils/themePreview';

// Not taken from the request: the cached response is shared by every hostname of the Worker.
const SITE_URL = 'https://zed-themes.com';

export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: async () => {
        const urls = (await listThemes()).map(
          ({ id, updatedDate }) =>
            `<url><loc>${SITE_URL}/themes/${escapeXml(encodeURIComponent(id))}</loc><lastmod>${updatedDate.toISOString()}</lastmod></url>`,
        );

        return new Response(
          `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
<url><loc>${SITE_URL}/</loc></url>
${urls.join('\n')}
</urlset>`,
          { headers: { 'content-type': 'application/xml', 'cache-control': 'public, max-age=3600' } },
        );
      },
    },
  },
});
