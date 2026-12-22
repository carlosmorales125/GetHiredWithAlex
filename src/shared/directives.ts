import { z } from 'zod';

/** Where a `scroll` directive scrolls: a way, or to the form's Submit control. */
export const SCROLL_TARGETS = ['up', 'down', 'top', 'bottom', 'submit'] as const;
export type ScrollTarget = (typeof SCROLL_TARGETS)[number];

/** What every directive carries: its own id, and what the user said, redacted, for the fill log. */
const base = { id: z.string().min(1).max(100), said: z.string().max(2_000) };
/**
 * Where a value came from when it isn't the person's own words: `personal`, a saved detail code
 * picked from Your details ("use my work phone", "fill in my contact info"). The fill log says so.
 */
const from = z.enum(['personal']).optional();

/**
 * Something the user tells Alex while it fills a form, such as "use 555 0100 for the phone" or
 * "skip optional questions". A directive only changes what the fill plan knows: it never clicks,
 * types or chooses by itself. Code plans the page from it, and the guards check every action.
 */
export const directiveSchema = z.discriminatedUnion('kind', [
  /** A value for the field with this label, as the user gave it (source `user`), or `from`. */
  z.strictObject({
    ...base,
    kind: z.literal('value'),
    label: z.string().min(1).max(500),
    value: z.string().max(10_000),
    from,
  }),
  /** Leave the field with this label empty. */
  z.strictObject({ ...base, kind: z.literal('skip'), label: z.string().min(1).max(500) }),
  /**
   * Upload the application's own file to the field with this label again, as after a change to
   * the document (the form still holds the old file). Never a file the user names: only the
   * application's own, and through the guards like any upload. For this page only.
   */
  z.strictObject({ ...base, kind: z.literal('upload'), label: z.string().min(1).max(500) }),
  /** Leave out every field the page doesn't mark required, for the rest of the run. */
  z.strictObject({ ...base, kind: z.literal('skip_optional') }),
  /** Stop at the next step and wait for Continue or Stop. */
  z.strictObject({ ...base, kind: z.literal('pause') }),
  /**
   * Go on to the form's next step, as the automatic pace would, and still through the guards: a
   * button that sends the application leads to the review, never a click. For this page only:
   * never held for a later one.
   */
  z.strictObject({ ...base, kind: z.literal('next_page') }),
  /**
   * Scroll the page a way, or bring the form's Submit control into view (`submit`). Only Alex's
   * fixed scroll scripts run: nothing is clicked, focused or pressed. For this page only.
   */
  z.strictObject({ ...base, kind: z.literal('scroll'), to: z.enum(SCROLL_TARGETS) }),
]);
export type Directive = z.infer<typeof directiveSchema>;

/**
 * A directive for a field on a later page, as a run keeps it until then: without what the user
 * said, which is never saved with the run, and only after the run checked its value is nothing
 * Alex never keeps (rule 4g).
 */
export const heldDirectiveSchema = z.discriminatedUnion('kind', [
  z.strictObject({
    id: base.id,
    kind: z.literal('value'),
    label: z.string().min(1).max(500),
    value: z.string().max(10_000),
    from,
  }),
  z.strictObject({ id: base.id, kind: z.literal('skip'), label: z.string().min(1).max(500) }),
]);
export type HeldDirective = z.infer<typeof heldDirectiveSchema>;

/** The most directives one run holds at a time; more wait for the user to repeat them. */
export const MAX_DIRECTIVES = 50;
