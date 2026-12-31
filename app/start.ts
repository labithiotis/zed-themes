import { clerkMiddleware } from '@clerk/tanstack-react-start/server';
import { createCsrfMiddleware, createMiddleware, createStart } from '@tanstack/react-start';

// Workers Cache stores these responses and serves them to everyone, so they must never depend on the visitor.
const SHARED_PATHS = new Set(['/', '/sitemap.xml', '/themes/preview.svg']);

const authenticate = clerkMiddleware().options.server;

const authenticateVisitorPages = createMiddleware().server(async (ctx) => {
  if (SHARED_PATHS.has(ctx.pathname) || !authenticate) return ctx.next();

  const result = await authenticate(ctx);
  const { headers } = result instanceof Response ? result : result.response;
  // Also covers other spellings of a shared path, such as a trailing slash: once Clerk has run, nothing is cached.
  headers.set('cache-control', 'private, no-store');
  headers.delete('cloudflare-cdn-cache-control');
  return result;
});

const csrf = createCsrfMiddleware({
  // UploadThing's own callback comes from its servers and is verified by signature.
  filter: ({ handlerType, request, pathname }) =>
    handlerType === 'serverFn' ||
    (request.method === 'POST' && !(pathname === '/api/upload-image' && request.headers.has('uploadthing-hook'))),
});

export const startInstance = createStart(() => ({ requestMiddleware: [csrf, authenticateVisitorPages] }));
