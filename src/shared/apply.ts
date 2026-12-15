import { z } from 'zod';

/** How the user wants to apply: Alex asks, Alex fills the form, or the user does it. */
export const APPLY_MODES = ['ask', 'agent', 'myself'] as const;

export const applyInputSchema = z.strictObject({
  /** The job's page. Null for a job pasted as text. */
  url: z.url().nullable(),
  /** `ask` asks first. `myself` when the browser agent is turned off. */
  mode: z.enum(APPLY_MODES),
});
export type ApplyInput = z.infer<typeof applyInputSchema>;

export const applyQuestionSchema = z.discriminatedUnion('kind', [
  /** "Fill it for me" or "I'll apply myself". */
  z.object({ kind: z.literal('choose_apply_mode'), agent: z.boolean() }),
  /** The job is open in the user's browser. Can stay open for days. */
  z.object({ kind: z.literal('await_manual_outcome'), url: z.url().nullable() }),
]);
export type ApplyQuestion = z.infer<typeof applyQuestionSchema>;

export const applyAnswerSchema = z.discriminatedUnion('action', [
  z.strictObject({ action: z.literal('myself') }),
  z.strictObject({ action: z.literal('agent') }),
  z.strictObject({ action: z.literal('submitted') }),
  z.strictObject({ action: z.literal('not_now') }),
]);
export type ApplyAnswer = z.infer<typeof applyAnswerSchema>;

export const APPLY_OUTCOMES = ['submitted', 'not_now'] as const;
export type ApplyOutcome = (typeof APPLY_OUTCOMES)[number];

export const applyResultSchema = z.object({
  mode: z.enum(['agent', 'myself']),
  outcome: z.enum(APPLY_OUTCOMES),
});
