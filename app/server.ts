import * as Sentry from '@sentry/cloudflare';
import handler from '@tanstack/react-start/server-entry';
import { sentryOptions } from './utils/sentry';

export { ThemeSyncWorkflow } from './sync/themeSyncWorkflow';

export default Sentry.withSentry(() => ({ ...sentryOptions, tracesSampleRate: 0.5 }), {
  async fetch(request) {
    const response = await handler.fetch(request);
    if (response.headers.has('cache-control')) return response;

    // Workers Cache sits in front of this Worker and may store any response that has no Cache-Control.
    const headers = new Headers(response.headers);
    headers.set('cache-control', 'private, no-store');
    return new Response(response.body, { headers, status: response.status, statusText: response.statusText });
  },
} satisfies ExportedHandler<Env>);
