import { z } from 'zod';
import { LETTER_LENGTHS, LETTER_TONES } from './letters';
import { PHONE_LABELS } from './personal';
import { screenNameSchema } from './screen-context';
import { FONT_SCALE } from './settings';

/**
 * The closed list of what a typed or spoken request can ask Alex to do. A model may only return
 * one of these, each with its own strict arguments; anything else fails validation.
 *
 * There is no command to send in an application, and there never will be: a request to do that
 * becomes `refuse` with the reason `submit`. Nor is there one to delete data, change a key, a
 * password, a budget or a guard setting. Those stay clicks in the interface. An equal-opportunity
 * question on a form is filled only by `fill_field` or `change_answer` with the person's own
 * words, exactly one of its own choices (the guard checks); Alex never picks or suggests one.
 * `where_is_submit` only brings the button into view.
 */

const text = (max: number) => z.string().trim().min(1).max(max);
const documentSchema = z.enum(['resume', 'letter']);
/** A section as the review names it ("summary", "experience"). */
const sectionSchema = text(60);
/**
 * The kinds of form field a request can name: a box to type in, a list ("dropdown"), a group of
 * round buttons, a check box, an upload or a date.
 */
export const FIELD_REF_KINDS = ['text', 'select', 'radio', 'checkbox', 'file', 'date'] as const;
/**
 * A field as the person calls it, resolved later by code against the page's own fields
 * (`resolveField`): words of its label ("salary"), its place on the page ("question 3" is 3; "the
 * second dropdown" is 2 with the kind `select`), its kind, or any of these together.
 */
export const fieldRefSchema = z
  .strictObject({
    label: text(200).optional(),
    ordinal: z.int().min(1).max(200).optional(),
    kind: z.enum(FIELD_REF_KINDS).optional(),
  })
  .refine((ref) => ref.label !== undefined || ref.ordinal !== undefined || ref.kind !== undefined, {
    message: 'A field reference names a label, a place or a kind',
  });
export type FieldRef = z.infer<typeof fieldRefSchema>;
const fieldSchema = fieldRefSchema;
/** The place of an item in its section, counted from 1. */
const positionSchema = z.int().min(1).max(200);

const none = z.strictObject({});

/** The settings a request may change: nothing that costs money or guards anything. */
export const VOICE_SETTINGS = ['voice_speed', 'voice_replies', 'theme', 'font_size'] as const;
export const settingChangeSchema = z.discriminatedUnion('setting', [
  z.strictObject({ setting: z.literal('voice_speed'), value: z.number().min(0.5).max(2) }),
  z.strictObject({ setting: z.literal('voice_replies'), value: z.boolean() }),
  z.strictObject({ setting: z.literal('theme'), value: z.enum(['system', 'light', 'dark']) }),
  z.strictObject({
    setting: z.literal('font_size'),
    value: z.int().min(FONT_SCALE.min).max(FONT_SCALE.max),
  }),
]);

/** Every command with its arguments. The order is the catalog's. */
const catalog = {
  // App and queue
  open_screen: { area: 'app', ready: true, args: z.strictObject({ screen: screenNameSchema }) },
  open_application: {
    area: 'app',
    ready: true,
    args: z.strictObject({
      applicationId: z.uuid().optional(),
      company: text(200).optional(),
    }),
  },
  list_needs_you: { area: 'app', ready: true, args: none },
  read_status: { area: 'app', ready: true, args: none },
  pause_queue: { area: 'app', ready: true, args: none },
  resume_queue: { area: 'app', ready: true, args: none },
  add_job_from_clipboard: { area: 'app', ready: true, args: none },
  set_setting: { area: 'app', ready: true, args: settingChangeSchema },
  // Answering Alex
  answer_pending: {
    area: 'answer',
    ready: true,
    args: z.strictObject({ optionId: text(100), value: text(2000).optional() }),
  },
  provide_value: { area: 'answer', ready: true, args: z.strictObject({ value: text(2000) }) },
  // Documents
  edit_document: {
    area: 'documents',
    ready: true,
    args: z.strictObject({
      document: documentSchema.optional(),
      section: sectionSchema.optional(),
      instruction: text(1000),
    }),
  },
  regenerate_section: {
    area: 'documents',
    ready: true,
    args: z.strictObject({
      document: documentSchema.optional(),
      section: sectionSchema.optional(),
      wish: text(1000).optional(),
    }),
  },
  change_tone: {
    area: 'documents',
    ready: true,
    args: z.strictObject({ tone: z.enum(LETTER_TONES) }),
  },
  change_length: {
    area: 'documents',
    ready: true,
    args: z.strictObject({ length: z.enum(LETTER_LENGTHS) }),
  },
  move_item: {
    area: 'documents',
    ready: true,
    args: z.strictObject({
      document: documentSchema.optional(),
      section: sectionSchema,
      from: positionSchema,
      to: positionSchema,
    }),
  },
  remove_item: {
    area: 'documents',
    ready: true,
    args: z.strictObject({
      document: documentSchema.optional(),
      section: sectionSchema,
      item: positionSchema,
    }),
  },
  read_aloud: {
    area: 'documents',
    ready: true,
    args: z.strictObject({
      document: documentSchema.optional(),
      section: sectionSchema.optional(),
      /** An entry of the section, or a paragraph of the letter ("the second paragraph"). */
      item: positionSchema.optional(),
    }),
  },
  undo: { area: 'documents', ready: true, args: none },
  redo: { area: 'documents', ready: true, args: none },
  show_changes: { area: 'documents', ready: true, args: none },
  switch_letter_style: {
    area: 'documents',
    ready: true,
    args: z.strictObject({ style: text(100) }),
  },
  approve_documents: { area: 'documents', ready: true, args: none },
  // Stops a change Alex is still making ("make the summary shorter", then "stop").
  cancel_edit: { area: 'documents', ready: true, args: none },
  export_documents: { area: 'documents', ready: true, args: none },
  // Browser co-pilot
  fill_field: {
    area: 'browser',
    ready: true,
    args: z.strictObject({
      field: fieldSchema,
      value: text(2000).optional(),
      source: z.enum(['personal_data', 'answer_bank']).optional(),
      /** "Use my work phone": which of the person's saved phone numbers, by its label. */
      phone: z.enum(PHONE_LABELS).optional(),
    }),
  },
  change_answer: {
    area: 'browser',
    ready: true,
    args: z.strictObject({ field: fieldSchema, value: text(2000) }),
  },
  // "Fill in my contact info": the page's empty name, email, phone and address fields, each from
  // Your details as the fill code finds it, never from a model or the request.
  fill_contact: { area: 'browser', ready: true, args: none },
  skip_field: { area: 'browser', ready: true, args: z.strictObject({ field: fieldSchema }) },
  explain_field: { area: 'browser', ready: true, args: z.strictObject({ field: fieldSchema }) },
  // "Skip the optional questions": every field the page doesn't mark required, for the rest of the run.
  skip_optional: { area: 'browser', ready: true, args: none },
  list_remaining: { area: 'browser', ready: true, args: none },
  scroll: {
    area: 'browser',
    ready: true,
    args: z.strictObject({ direction: z.enum(['up', 'down', 'top', 'bottom']) }),
  },
  next_page: { area: 'browser', ready: true, args: none },
  pause_agent: { area: 'browser', ready: true, args: none },
  resume_agent: { area: 'browser', ready: true, args: none },
  take_over: { area: 'browser', ready: true, args: none },
  // Brings the button into view. It never clicks it.
  where_is_submit: { area: 'browser', ready: true, args: none },
  // Personal data
  save_to_personal_data: {
    area: 'personal',
    ready: false,
    args: z.strictObject({ label: text(100), value: text(2000) }),
  },
  save_to_answer_bank: {
    area: 'personal',
    ready: false,
    args: z.strictObject({ question: text(500), answer: text(2000) }),
  },
  // Conversation
  clarify: {
    area: 'conversation',
    ready: true,
    args: z.strictObject({
      missing: z.enum(['document', 'section', 'field', 'value', 'option', 'other']),
    }),
  },
  help: {
    area: 'conversation',
    ready: true,
    args: z.strictObject({ topic: text(100).optional() }),
  },
  stop_listening: { area: 'conversation', ready: true, args: none },
  ignore: { area: 'conversation', ready: true, args: none },
  // Anything not allowed. Every request to send in an application lands here with 'submit'.
  refuse: {
    area: 'conversation',
    ready: true,
    args: z.strictObject({ reason: z.enum(['submit', 'not_allowed', 'unknown']) }),
  },
} as const;

export type CommandName = keyof typeof catalog;
export const COMMAND_NAMES = Object.keys(catalog) as CommandName[];

export type CommandArea = 'app' | 'answer' | 'documents' | 'browser' | 'personal' | 'conversation';

export const COMMAND_AREAS = Object.fromEntries(
  COMMAND_NAMES.map((name) => [name, catalog[name].area]),
) as Record<CommandName, CommandArea>;

/** What Alex understands so far. The rest answers "not yet". */
export const AVAILABLE_COMMANDS: ReadonlySet<CommandName> = new Set(
  COMMAND_NAMES.filter((name) => catalog[name].ready),
);

type Entry<N extends CommandName> = z.ZodObject<{
  name: z.ZodLiteral<N>;
  args: (typeof catalog)[N]['args'];
}>;

const entries = COMMAND_NAMES.map((name) =>
  z.strictObject({ name: z.literal(name), args: catalog[name].args }),
) as unknown as [Entry<CommandName>, ...Entry<CommandName>[]];

export const commandSchema = z.discriminatedUnion('name', entries);
/** Each command with exactly its own arguments, so `name` narrows `args`. */
export type Command = {
  [N in CommandName]: { name: N; args: z.infer<(typeof catalog)[N]['args']> };
}[CommandName];

/** How a command ended, as the log keeps it. */
export const COMMAND_RESULTS = [
  'done',
  'refused',
  'clarified',
  'cancelled',
  'failed',
  'not_yet',
] as const;
export const commandResultSchema = z.enum(COMMAND_RESULTS);
export type CommandResult = z.infer<typeof commandResultSchema>;
