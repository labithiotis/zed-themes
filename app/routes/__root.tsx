import { ClerkProvider } from '@clerk/tanstack-react-start';
import { createRootRoute, HeadContent, Outlet, ScriptOnce, Scripts } from '@tanstack/react-router';
import { type ReactNode, useEffect } from 'react';
import { getClerkPublishableKey } from '~/api/themes.functions';
import { Toaster } from '~/components/ui/toaster';
import { TooltipProvider } from '~/components/ui/tooltip';
import { colorSchemeScript, followSystemColorScheme } from '~/providers/colorScheme';
import stylesheet from '../tailwind.css?url';

export const Route = createRootRoute({
  loader: () => getClerkPublishableKey(),
  staleTime: Number.POSITIVE_INFINITY,
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { title: 'Zed themes' },
      { name: 'viewport', content: 'width=device-width,initial-scale=1' },
      { name: 'description', content: 'Preview & edit zed themes in your browser' },
      { name: 'theme-color', content: '#1e93ff' },
      { property: 'og:title', content: 'Zed themes' },
    ],
    links: [
      { rel: 'stylesheet', href: stylesheet },
      { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
      { rel: 'manifest', href: '/manifest.json' },
    ],
    scripts: [
      {
        defer: true,
        src: 'https://static.cloudflareinsights.com/beacon.min.js',
        'data-cf-beacon': '{"token": "5346b56c8fb54653a3a63c2a4ffc1668"}',
      },
    ],
  }),
  component: Root,
  shellComponent: Document,
});

function Document({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body className="bg-stone-300 dark:bg-stone-900">
        <ScriptOnce>{colorSchemeScript}</ScriptOnce>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function Root() {
  const publishableKey = Route.useLoaderData();
  useEffect(followSystemColorScheme, []);

  return (
    <ClerkProvider publishableKey={publishableKey}>
      <TooltipProvider>
        <Outlet />
      </TooltipProvider>
      <Toaster />
    </ClerkProvider>
  );
}
