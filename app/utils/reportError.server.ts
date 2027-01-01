import { DrizzleQueryError } from 'drizzle-orm';
import { ENV } from 'varlock/env';

/** Logs an error, and sends it to PostHog in production. */
export async function reportServerError(thrown: unknown) {
  // Drizzle puts the values of a query in its message, such as user ids and unpublished themes.
  const isQuery = thrown instanceof DrizzleQueryError;
  const error = isQuery ? thrown.cause : thrown;
  const properties = isQuery ? { query: thrown.query } : {};
  console.error(error, properties);
  if (ENV.ENV !== 'production' || !ENV.POSTHOG_KEY) return;

  try {
    // Only loaded when needed, because it is large and most Workers never report an error.
    const { PostHog } = await import('posthog-node');
    const posthog = new PostHog(ENV.POSTHOG_KEY, { host: 'https://eu.i.posthog.com' });
    await posthog.captureExceptionImmediate(error, { properties });
  } catch (reportingError) {
    console.error('Could not report an error to PostHog', reportingError);
  }
}
