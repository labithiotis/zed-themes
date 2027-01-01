import { ENV } from 'varlock/env';

let reporter: Promise<{ captureException: (error: unknown) => void }> | undefined;

async function loadReporter(key: string) {
  const [{ default: posthog }] = await Promise.all([
    import('posthog-js'),
    import('posthog-js/dist/exception-autocapture'),
  ]);
  posthog.init(key, {
    api_host: 'https://eu.i.posthog.com',
    capture_exceptions: true,
    // PostHog is only used for errors: no analytics, and nothing stored in the browser.
    advanced_disable_flags: true,
    autocapture: false,
    capture_pageview: false,
    disable_external_dependency_loading: true,
    disable_session_recording: true,
    persistence: 'memory',
  });
  return posthog;
}

/** Loads PostHog in its own chunk, so that it never holds up the page. */
export function startErrorReporting() {
  if (ENV.ENV === 'production' && ENV.POSTHOG_KEY) reporter = loadReporter(ENV.POSTHOG_KEY);
}

export async function reportError(error: unknown) {
  try {
    (await reporter)?.captureException(error);
  } catch {
    // An ad blocker can stop PostHog from loading.
  }
}
