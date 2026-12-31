import { clerkMiddleware } from '@clerk/tanstack-react-start/server';
import { createCsrfMiddleware, createMiddleware, createStart } from '@tanstack/react-start';

const authenticate = clerkMiddleware().options.server;

// The home page is stored in a shared edge cache, so its HTML must never contain a visitor's session.
const authenticateExceptHome = createMiddleware().server((ctx) =>
  ctx.pathname === '/' || !authenticate ? ctx.next() : authenticate(ctx),
);

export const startInstance = createStart(() => ({
  requestMiddleware: [
    createCsrfMiddleware({ filter: ({ handlerType }) => handlerType === 'serverFn' }),
    authenticateExceptHome,
  ],
}));
