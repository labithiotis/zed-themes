import { clerkMiddleware } from '@clerk/tanstack-react-start/server';
import { createCsrfMiddleware, createMiddleware, createStart } from '@tanstack/react-start';

// Workers Cache stores these responses and serves them to everyone, so they must never depend on the visitor.
const SHARED_PATHS = new Set(['/', '/sitemap.xml', '/themes/preview.svg']);

const authenticate = clerkMiddleware().options.server;

const authenticateVisitorPages = createMiddleware().server((ctx) =>
  SHARED_PATHS.has(ctx.pathname) || !authenticate ? ctx.next() : authenticate(ctx),
);

const csrf = createCsrfMiddleware({
  // UploadThing's own callback comes from its servers and is verified by signature.
  filter: ({ handlerType, request }) =>
    handlerType === 'serverFn' || (request.method === 'POST' && !request.headers.has('uploadthing-hook')),
});

export const startInstance = createStart(() => ({ requestMiddleware: [csrf, authenticateVisitorPages] }));
