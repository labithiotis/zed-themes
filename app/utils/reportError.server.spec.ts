import { DrizzleQueryError } from 'drizzle-orm';
import { expect, it, vi } from 'vitest';
import { reportServerError } from './reportError.server';

const capture = vi.hoisted(() => vi.fn());
vi.mock('varlock/env', () => ({ ENV: { ENV: 'production', POSTHOG_KEY: 'key' } }));
vi.mock('posthog-node', () => ({
  PostHog: class {
    captureExceptionImmediate = capture;
  },
}));

it('leaves the values of a failed query out of the report', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {});
  const cause = new Error('D1_ERROR: too big');
  await reportServerError(new DrizzleQueryError('insert into "themes" values (?)', ['user_1', 'secret theme'], cause));

  const properties = { query: 'insert into "themes" values (?)' };
  expect(capture).toHaveBeenCalledExactlyOnceWith(cause, { properties });
  expect(log).toHaveBeenCalledExactlyOnceWith(cause, properties);
});
