import { WorkflowEntrypoint, type WorkflowEvent, type WorkflowStep } from 'cloudflare:workers';
import * as Sentry from '@sentry/cloudflare';
import { drizzle } from 'drizzle-orm/d1';
import { sentryOptions } from '~/utils/sentry';
import { recordSync, syncExtensions } from './syncThemes';
import { listThemeExtensions } from './zedExtensions';

const BATCH_SIZE = 25;

class ThemeSync extends WorkflowEntrypoint<Env> {
  async run(event: Readonly<WorkflowEvent<unknown>>, step: WorkflowStep) {
    const db = drizzle(this.env.db);
    const extensions = await step.do('list extensions', listThemeExtensions);
    const failures: string[] = [];
    let themesCount = 0;

    for (let start = 0; start < extensions.length; start += BATCH_SIZE) {
      const batch = extensions.slice(start, start + BATCH_SIZE);
      const name = `sync extensions ${start + 1}-${start + batch.length}`;
      try {
        themesCount += await step.do(name, () => syncExtensions(db, this.env.GITHUB_TOKEN, batch));
      } catch (error) {
        failures.push(`${name}: ${error instanceof Error ? error.message : error}`);
      }
    }

    const result = { startedAt: event.timestamp, themesCount, extensionsCount: extensions.length, failures };
    await step.do('record sync', () => recordSync(db, result));

    if (failures.length) throw new Error(`${failures.length} batches failed. ${failures[0]}`);
    return { themesCount, extensionsCount: extensions.length };
  }
}

export const ThemeSyncWorkflow = Sentry.instrumentWorkflowWithSentry(() => sentryOptions, ThemeSync);
