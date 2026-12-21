import { randomUUID } from 'node:crypto';
import { desc, isNull, eq, sql } from 'drizzle-orm';
import { z } from 'zod';
import {
  commandResultSchema,
  commandSchema,
  type Command,
  type CommandResult,
} from '@shared/commands';
import type { AlexDatabase } from '../db';
import { commandLog } from '../db/schema';

/**
 * What the log is given. There is no field for the raw text: the caller must redact it first, and
 * a stray `transcript` is refused.
 */
const entrySchema = z.strictObject({
  applicationId: z.string().nullable(),
  threadId: z.string().min(1),
  inputKind: z.enum(['voice', 'typed']),
  transcriptRedacted: z.string().max(4000),
  command: commandSchema,
  result: commandResultSchema,
  documentVersionId: z.string().nullable().default(null),
  sttEngine: z.string().nullable().default(null),
  costUsd: z.number().min(0).nullable().default(null),
});
export type CommandLogEntry = z.input<typeof entrySchema>;

export interface LoggedCommand {
  id: string;
  applicationId: string | null;
  threadId: string;
  inputKind: 'voice' | 'typed';
  transcriptRedacted: string;
  command: Command;
  result: CommandResult;
  documentVersionId: string | null;
  sttEngine: string | null;
  costUsd: number | null;
  createdAt: number;
}

/** The requests made to Alex and how each ended, newest first. */
export class CommandLogService {
  constructor(private readonly options: { database: AlexDatabase; now?: () => number }) {}

  add(given: CommandLogEntry): string {
    const entry = entrySchema.parse(given);
    const id = randomUUID();
    this.options.database.db
      .insert(commandLog)
      .values({
        id,
        applicationId: entry.applicationId,
        threadId: entry.threadId,
        inputKind: entry.inputKind,
        transcriptRedacted: entry.transcriptRedacted,
        commandJson: JSON.stringify(entry.command),
        result: entry.result,
        documentVersionId: entry.documentVersionId,
        sttEngine: entry.sttEngine,
        costUsd: entry.costUsd,
        createdAt: (this.options.now ?? Date.now)(),
      })
      .run();
    return id;
  }

  /** `null` lists the requests made outside any application. */
  forApplication(applicationId: string | null, limit: number): LoggedCommand[] {
    return this.options.database.db
      .select()
      .from(commandLog)
      .where(
        applicationId === null
          ? isNull(commandLog.applicationId)
          : eq(commandLog.applicationId, applicationId),
      )
      .orderBy(desc(commandLog.createdAt), desc(sql`rowid`))
      .limit(Math.max(0, Math.floor(limit)))
      .all()
      .map((row) => ({
        id: row.id,
        applicationId: row.applicationId,
        threadId: row.threadId,
        inputKind: row.inputKind === 'voice' ? 'voice' : 'typed',
        transcriptRedacted: row.transcriptRedacted,
        command: commandSchema.parse(JSON.parse(row.commandJson)) as Command,
        result: commandResultSchema.parse(row.result),
        documentVersionId: row.documentVersionId,
        sttEngine: row.sttEngine,
        costUsd: row.costUsd,
        createdAt: row.createdAt,
      }));
  }
}
