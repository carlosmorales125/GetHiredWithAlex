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

/** An element of the page, as Playwright MCP's snapshot names it: never a selector. */
export const elementRefSchema = z.string().regex(/^(?:f\d+)?e\d+$/);

/**
 * One thing the browser agent does on the page. Alex's own code turns it into browser calls, after
 * the guard checked it: the model never names a tool, a file or a selector.
 */
export const agentActionSchema = z.discriminatedUnion('kind', [
  /** Text into a text field. */
  z.strictObject({ kind: z.literal('fill'), ref: elementRefSchema, value: z.string().max(10_000) }),
  /** A choice of a list or of radio buttons, or `checked` / `unchecked` for a check box. */
  z.strictObject({ kind: z.literal('choose'), ref: elementRefSchema, option: z.string().max(500) }),
  /** One of the application's own exported files. */
  z.strictObject({
    kind: z.literal('upload'),
    ref: elementRefSchema,
    file: z.enum(['resume', 'cover_letter']),
  }),
  /** A button or link. */
  z.strictObject({ kind: z.literal('click'), ref: elementRefSchema }),
  z.strictObject({ kind: z.literal('navigate'), url: z.url() }),
  z.strictObject({ kind: z.literal('wait'), seconds: z.number().min(0).max(60) }),
]);
export type AgentAction = z.infer<typeof agentActionSchema>;
