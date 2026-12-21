import { z } from 'zod';

/** What every directive carries: its own id, and what the user said, redacted, for the fill log. */
const base = { id: z.string().min(1).max(100), said: z.string().max(2_000) };

/**
 * Something the user tells Alex while it fills a form, such as "use 555 0100 for the phone" or
 * "skip optional questions". A directive only changes what the fill plan knows: it never clicks,
 * types or chooses by itself. Code plans the page from it, and the guards check every action.
 */
export const directiveSchema = z.discriminatedUnion('kind', [
  /** A value for the field with this label, as the user gave it (source `user`). */
  z.strictObject({
    ...base,
    kind: z.literal('value'),
    label: z.string().min(1).max(500),
    value: z.string().max(10_000),
  }),
  /** Leave the field with this label empty. */
  z.strictObject({ ...base, kind: z.literal('skip'), label: z.string().min(1).max(500) }),
  /** Leave out every field the page doesn't mark required, for the rest of the run. */
  z.strictObject({ ...base, kind: z.literal('skip_optional') }),
  /** Stop at the next step and wait for Continue or Stop. */
  z.strictObject({ ...base, kind: z.literal('pause') }),
]);
export type Directive = z.infer<typeof directiveSchema>;

/** The most directives one run holds at a time; more wait for the user to repeat them. */
export const MAX_DIRECTIVES = 50;
