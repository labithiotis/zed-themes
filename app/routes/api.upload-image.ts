import { createFileRoute } from '@tanstack/react-router';
import { uploadHandler } from '~/api/uploads.server';

export const Route = createFileRoute('/api/upload-image')({
  server: {
    handlers: {
      GET: ({ request }) => uploadHandler(request),
      POST: ({ request }) => uploadHandler(request),
    },
  },
});
