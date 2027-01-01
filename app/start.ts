import { waitUntil } from 'cloudflare:workers';
import { clerkMiddleware } from '@clerk/tanstack-react-start/server';
import { isNotFound, isRedirect } from '@tanstack/react-router';
import { createCsrfMiddleware, createMiddleware, createStart } from '@tanstack/react-start';
import { reportServerError } from './utils/reportError.server';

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

// Redirects, missing pages and Clerk's handshake are thrown too, but are not errors.
const isControlFlow = (error: unknown) => error instanceof Response || isRedirect(error) || isNotFound(error);

const reportRequestErrors = createMiddleware().server(async ({ next }) => {
  try {
    return await next();
  } catch (error) {
    if (!isControlFlow(error)) waitUntil(reportServerError(error));
    throw error;
  }
});

// Start turns an error in a server function into a response, so request middleware never sees it.
const reportFunctionErrors = createMiddleware({ type: 'function' }).server(async ({ next }) => {
  try {
    return await next();
  } catch (error) {
    if (isControlFlow(error)) throw error;
    waitUntil(reportServerError(error));
    // The browser shows and reports this message, so it must not contain a query and its values.
    throw import.meta.env.DEV ? error : new Error('The server could not complete the request.');
  }
});

export const startInstance = createStart(() => ({
  requestMiddleware: [reportRequestErrors, csrf, authenticateVisitorPages],
  functionMiddleware: [reportFunctionErrors],
}));
