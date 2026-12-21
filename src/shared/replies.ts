import { z } from 'zod';
import { commandResultSchema, type Command } from './commands';

/** What Alex says back, composed by code. `key` is an i18n key in the `voice` namespace. */
export const replySchema = z.strictObject({
  key: z.string().max(100),
  params: z.record(z.string(), z.union([z.string(), z.number()])),
});
export type Reply = { key: string; params: Record<string, string | number> };

export type GuardResult =
  | { kind: 'run'; command: Command }
  | { kind: 'confirm'; command: Command; readBack: Reply }
  | { kind: 'reply'; reply: Reply; result: 'refused' | 'clarified' | 'not_yet' };

/**
 * How main carried out a command for the command graph. `result` is the command log's own list,
 * so what is logged is what happened. Without a reply the graph says the usual words for the result.
 */
export const execResultSchema = z.strictObject({
  result: commandResultSchema,
  reply: replySchema.optional(),
  /** The document version a command saved, for undo. */
  documentVersionId: z.string().max(100).nullable().optional(),
});
export type ExecResult = z.infer<typeof execResultSchema>;
