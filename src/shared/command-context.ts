import { z } from 'zod';
import { applicationQuestionSchema } from './application';
import { applyQuestionSchema } from './apply';
import type { PendingInterrupt } from './interrupts';
import { FORM_LANGUAGE_CODES } from './languages';
import { screenNameSchema } from './screen-context';

const optionSchema = z.strictObject({
  id: z.string().max(100),
  label: z.string().max(200),
  needsValue: z.enum(['text', 'resume', 'style']).optional(),
  choices: z
    .array(z.strictObject({ id: z.string().max(100), name: z.string().max(200).nullable() }))
    .max(50)
    .optional(),
});

const pendingSchema = z.strictObject({
  applicationId: z.uuid(),
  graph: z.enum(['application', 'apply']),
  kind: z.string().max(100),
  key: z.string().max(100),
  options: z.array(optionSchema).max(20),
  sensitive: z.boolean().optional(),
  question: z.union([applicationQuestionSchema, applyQuestionSchema]),
});

/** How a form field takes its answer, as the page shows it. */
export const CONTEXT_FIELD_KINDS = [
  'text',
  'email',
  'tel',
  'url',
  'number',
  'date',
  'textarea',
  'select',
  'radio',
  'checkbox',
  'file',
  'password',
] as const;
export type ContextFieldKind = (typeof CONTEXT_FIELD_KINDS)[number];

/**
 * One field of the form the browser agent fills, as the last read of the page showed it: its
 * label, kind and choices, never its value. What code makes of it comes along, so the guard needs
 * nothing else.
 */
export const contextFieldSchema = z.strictObject({
  /** The field's place in the page's snapshot (`ref`). */
  id: z.string().min(1).max(100),
  label: z.string().max(500),
  kind: z.enum(CONTEXT_FIELD_KINDS),
  required: z.boolean(),
  /** The labels of a list's or radio group's choices. */
  options: z.array(z.string().max(500)).max(200),
  filled: z.boolean(),
  /** What the field asks for, when code knows (a `FieldKey` such as `phone` or `salary`). */
  key: z.string().max(40).nullable(),
  /**
   * An equal-opportunity or other sensitive question: filled by request only with the exact words
   * of one of its own choices, never from anything else.
   */
  sensitive: z.boolean(),
  /** An ID number, which Alex never fills. */
  idNumber: z.boolean(),
  /** Asks the pay the person earns now or earned last, never the pay they want. */
  payNow: z.boolean(),
});
export type ContextField = z.infer<typeof contextFieldSchema>;

/**
 * What "my contact info" fills: the person's name, email, phone and address, as the fill code's
 * keys (`FieldKey`) name them. Never links, work history or anything sensitive.
 */
export const CONTACT_FIELD_KEYS: ReadonlySet<string> = new Set([
  'firstName',
  'lastName',
  'middleName',
  'fullName',
  'firstNameReading',
  'lastNameReading',
  'fullNameReading',
  'preferredName',
  'email',
  'phone',
  'street',
  'streetNumber',
  'building',
  'unit',
  'registeredAddress',
  'city',
  'area',
  'region',
  'postalCode',
  'country',
]);

/** The most fields a form's context carries. */
export const MAX_CONTEXT_FIELDS = 300;

/** The form an application's browser agent is filling now, as its last page read showed it. */
export const formContextSchema = z.strictObject({
  applicationId: z.uuid(),
  /** The form's language, as the fill reads its labels. */
  language: z.enum(FORM_LANGUAGE_CODES),
  fields: z.array(contextFieldSchema).max(MAX_CONTEXT_FIELDS),
  /**
   * The run waits at the review before sending: the page is still open, to scroll and find
   * Submit on, and nothing is filled any more.
   */
  atReview: z.literal(true).optional(),
});
export type FormContext = z.infer<typeof formContextSchema>;

/**
 * What a request may refer to, built in main from the screen context, the interrupt API and the
 * queue, and read by the command graph in the worker. Ids and names only.
 */
export const commandContextSchema = z.strictObject({
  screen: screenNameSchema,
  applicationId: z.uuid().nullable(),
  pending: pendingSchema.nullable(),
  document: z.enum(['resume', 'letter']).nullable(),
  section: z.string().max(60).nullable(),
  queuePaused: z.boolean(),
  /** The open application has a tailored resume and letter (written, under review or approved). */
  hasDocuments: z.boolean().default(false),
  /** The applications a request may open: ids and job names only. */
  applications: z
    .array(
      z.strictObject({ id: z.uuid(), company: z.string().max(200), title: z.string().max(200) }),
    )
    .max(25)
    .default([]),
  /**
   * The form being filled now: the open application's, or, while another is open (or none), the
   * only one being filled.
   */
  form: formContextSchema.nullable().default(null),
  /** With no `form`: the applications whose forms are being filled, when there are several. */
  openForms: z.array(z.uuid()).max(25).default([]),
});
export type CommandContext = Omit<
  z.output<typeof commandContextSchema>,
  'pending' | 'form' | 'openForms'
> & {
  pending: PendingInterrupt | null;
  /** Missing reads as null: no form is being filled. */
  form?: FormContext | null;
  /** Missing reads as none. */
  openForms?: string[];
};

/**
 * The company of the form a browser command goes to, when that form is another application's than
 * the open one (or none is open), so the reply can name it; null when it is the open one's, or the
 * company isn't known.
 */
export function formCompanyOf(context: CommandContext): string | null {
  const form = context.form ?? null;
  if (!form || form.applicationId === context.applicationId) return null;
  const company = context.applications.find(({ id }) => id === form.applicationId)?.company;
  return company?.trim() ? company : null;
}
