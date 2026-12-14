import { z } from 'zod';

/** How well this computer can protect a saved key. `weak` happens on Linux without a keyring. */
export const protectionSchema = z.enum(['strong', 'weak', 'none']);
export type Protection = z.infer<typeof protectionSchema>;

/** What the key's account allows. Amounts are in US dollars. Always live, never constants. */
export const accountSchema = z.object({
  /** True until the account buys credits. */
  freeTier: z.boolean(),
  usage: z.number(),
  /** What this key may still spend, or null when it has no limit of its own. */
  limitRemaining: z.number().nullable(),
  expiresAt: z.string().nullable(),
  /** Requests to free models per UTC day. */
  freeRequests: z.object({ limit: z.number(), remaining: z.number() }).nullable(),
});
export type OpenRouterAccount = z.infer<typeof accountSchema>;

/** Safe to show: only the last characters of the key ever leave the main process. */
export const openRouterStatusSchema = z.strictObject({
  connected: z.boolean(),
  keyEnding: z.string().max(4).nullable(),
  /** False when the key is forgotten as soon as Alex closes. */
  saved: z.boolean(),
  protection: protectionSchema,
  /** Null until the key has been checked. */
  account: accountSchema.nullable(),
});
export type OpenRouterStatus = z.infer<typeof openRouterStatusSchema>;

export const openRouterProblemSchema = z.enum([
  'bad_key',
  /** OpenRouter could not be reached. */
  'offline',
  /** OpenRouter answered with an error. */
  'service',
  'denied',
  'timeout',
  'cancelled',
  /** The system browser could not be opened. */
  'browser',
]);
export type OpenRouterProblem = z.infer<typeof openRouterProblemSchema>;

export const openRouterResultSchema = z.discriminatedUnion('ok', [
  z.strictObject({ ok: z.literal(true), status: openRouterStatusSchema }),
  z.strictObject({ ok: z.literal(false), reason: openRouterProblemSchema }),
]);
export type OpenRouterResult = z.infer<typeof openRouterResultSchema>;

const remember = z.boolean();
export const connectInputSchema = z.strictObject({ remember });
export const saveKeyInputSchema = z.strictObject({ key: z.string().max(500), remember });
