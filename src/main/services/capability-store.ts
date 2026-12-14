import { and, eq } from 'drizzle-orm';
import { graphContracts } from '@shared/harness';
import type { AlexDatabase } from '../db';
import { modelCapabilities as table } from '../db/schema';
import type { TestedCapabilities } from './local-models';

/** Remembers what tests found out about models on servers that don't describe theirs. */
export function createCapabilityStore(database: AlexDatabase | null) {
  const schema = graphContracts.probe.result;
  return {
    read(server: string, model: string): TestedCapabilities | null {
      const row = database?.db
        .select()
        .from(table)
        .where(and(eq(table.server, server), eq(table.model, model)))
        .get();
      return schema.safeParse(row).data ?? null;
    },
    /** False when the result isn't one, because the test didn't finish. */
    save(server: string, model: string, result: unknown): boolean {
      const found = schema.safeParse(result);
      if (!found.success) return false;
      const values = { ...found.data, checkedAt: Date.now() };
      database?.db
        .insert(table)
        .values({ server, model, ...values })
        .onConflictDoUpdate({ target: [table.server, table.model], set: values })
        .run();
      return true;
    },
  };
}
