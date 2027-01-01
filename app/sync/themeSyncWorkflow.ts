import { WorkflowEntrypoint, type WorkflowEvent, type WorkflowStep } from 'cloudflare:workers';
import { drizzle } from 'drizzle-orm/d1';
import { ENV } from 'varlock/env';
import { reportServerError } from '~/utils/reportError.server';
import { recordSync, syncExtensions } from './syncThemes';
import { listThemeExtensions } from './zedExtensions';

const BATCH_SIZE = 25;

export class ThemeSyncWorkflow extends WorkflowEntrypoint<Env> {
  async run(event: Readonly<WorkflowEvent<unknown>>, step: WorkflowStep) {
    try {
      return await this.sync(event, step);
    } catch (error) {
      await step.do('report error', () => reportServerError(error));
      throw error;
    }
  }

  private async sync(event: Readonly<WorkflowEvent<unknown>>, step: WorkflowStep) {
    const token = ENV.GITHUB_TOKEN;
    if (!token) throw new Error('GITHUB_TOKEN is not set');

    const db = drizzle(this.env.db);
    const extensions = await step.do('list extensions', listThemeExtensions);
    const failures: string[] = [];
    let themesCount = 0;

    for (let start = 0; start < extensions.length; start += BATCH_SIZE) {
      const batch = extensions.slice(start, start + BATCH_SIZE);
      const name = `sync extensions ${start + 1}-${start + batch.length}`;
      try {
        themesCount += await step.do(name, () => syncExtensions(db, token, batch));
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
