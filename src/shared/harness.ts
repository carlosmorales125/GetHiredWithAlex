import { z } from 'zod';
import {
  applicationInputSchema,
  applicationQuestionSchema,
  claimSchema,
  letterSchema,
  resumeFitSchema,
  resumeForRunSchema,
  runAnswerSchema,
  tailoredResumeSchema,
} from './application';
import {
  applyAnswerSchema,
  applyInputSchema,
  applyQuestionSchema,
  applyResultSchema,
} from './apply';
import { jobSchema, pageProblemSchema, pageSchema } from './job';
import { LANGUAGE_CODES, PSEUDO_RTL } from './languages';
import { letterStyleSchema, MAX_LETTERS } from './letters';
import { commandContextSchema, formContextSchema } from './command-context';
import { commandResultSchema, commandSchema } from './commands';
import { documentKindSchema, documentPartSchema, editOutcomeSchema } from './document-edits';
import { taskSchema } from './models';
import { knownValueSchema } from './personal';
import { replySchema } from './replies';
import { MAX_TEXT_LENGTH, resumeSchema } from './resume';

/** The longest request the command graph reads. The rest is cut off. */
export const MAX_REQUEST_LENGTH = 1_000;

/** Why a run stopped. The interface has a text for each. */
export const runErrorSchema = z.enum([
  'no_model',
  'bad_key',
  'no_credits',
  'rate_limited',
  'daily_limit',
  /** The user's OpenRouter privacy settings rule out every company that runs this model. */
  'data_policy',
  'prompt_too_long',
  'model_missing',
  'offline',
  /** The server on the user's computer doesn't answer. */
  'local_offline',
  /** The provider won't take this request, so sending it again can't help. */
  'refused',
  'service',
  'timeout',
  /** The model's answers couldn't be used, even after asking again. */
  'bad_answer',
  'unknown',
]);
export type RunError = z.infer<typeof runErrorSchema>;

/** Where and how to reach the model for a task. Main works this out from the settings. */
export const modelTargetSchema = z.strictObject({
  provider: z.enum(['openrouter', 'ollama', 'openai_compatible']),
  baseUrl: z.url(),
  model: z.string(),
  structured: z.enum(['schema', 'json', 'none']),
  /** Tokens the model can hold. For Ollama, what to ask for. */
  contextLength: z.number().nullable(),
  free: z.boolean(),
});
export type ModelTarget = z.infer<typeof modelTargetSchema>;

export const targetsSchema = z.partialRecord(taskSchema, modelTargetSchema);
export type Targets = z.infer<typeof targetsSchema>;

/** Counts and cost of one model request. Never any text. */
export const usageSchema = z.object({
  task: taskSchema,
  provider: z.enum(['openrouter', 'local']),
  model: z.string(),
  promptVersion: z.string(),
  inputTokens: z.number().nullable(),
  outputTokens: z.number().nullable(),
  cost: z.number().nullable(),
});
export type Usage = z.infer<typeof usageSchema>;

/** What each graph takes, asks and gives back. */
export const graphContracts = {
  /** One application for a job. It reads the posting, or starts from a job that is known. */
  application: {
    input: z.union([
      z.strictObject({
        url: z.url().nullable(),
        /** The posting, if it is known already. Otherwise the address is opened. */
        page: pageSchema.nullable(),
      }),
      applicationInputSchema,
    ]),
    question: applicationQuestionSchema,
    answer: runAnswerSchema,
    result: z.object({
      /** When reading, one of these two is null. */
      job: jobSchema.nullable(),
      problem: pageProblemSchema.nullable(),
      fits: z.array(resumeFitSchema).default([]),
      /** The base resume chosen to start from. */
      resumeId: z.string().nullable().default(null),
      /** The user decided the job isn't a match. */
      declined: z.boolean().default(false),
      /** The approved documents. */
      tailored: tailoredResumeSchema.nullable().default(null),
      letter: letterSchema.nullable().default(null),
      /** The language the documents ended up in. */
      language: z.string().optional(),
      /** The style the letter was written in. Null for the built-in style. */
      letterStyleId: z.string().nullable().default(null),
    }),
  },
  /** The smallest graph, for harness tests: writes one sentence, then asks whether to keep it. */
  hello: {
    input: z.strictObject({ job: z.string().trim().min(1).max(200), language: z.string() }),
    question: z.object({ sentence: z.string() }),
    answer: z.strictObject({ keep: z.boolean() }),
    result: z.object({ sentence: z.string() }),
  },
  /** Finds out what a model can do, for servers that don't say. */
  probe: {
    input: z.strictObject({}),
    question: z.never(),
    answer: z.never(),
    result: z.object({ structured: z.enum(['schema', 'json', 'none']), tools: z.boolean() }),
  },
  /** Turns the text of a resume into its parts. */
  import_resume: {
    input: z.strictObject({ text: z.string().min(1).max(MAX_TEXT_LENGTH) }),
    question: z.never(),
    answer: z.never(),
    result: z.object({
      resume: resumeSchema,
      /** What the model wrote that isn't in the text, for the user to check. */
      unsupported: z.array(z.string()),
      /** Lines of the text that the model left out. */
      missing: z.array(z.string()),
    }),
  },
  /** Applying for a job whose documents are ready, by hand or with the browser agent. */
  apply: {
    input: applyInputSchema,
    question: applyQuestionSchema,
    answer: applyAnswerSchema,
    result: applyResultSchema,
  },
  /** Writes the user's answer to an open question, from their resume and Your details. */
  draft_answer: {
    input: z.strictObject({
      question: z.string().trim().min(1).max(1_000),
      company: z.string().max(300).nullable().default(null),
      language: z.string().min(2).max(20),
      /** Without contact details: they stay on this computer. */
      resume: resumeForRunSchema.nullable(),
      /** Facts from Your details, one per line, without contact details or demographic answers. */
      details: z.array(z.string().max(5_000)).max(300),
      /** Values from Your details that no model may see. */
      known: z.array(knownValueSchema).max(500).default([]),
    }),
    question: z.never(),
    answer: z.never(),
    result: z.object({
      answer: z.string(),
      /** What the answer claims that the facts don't show, for the user to check. */
      problems: z.array(claimSchema),
    }),
  },
  /** Learns how the user writes cover letters, from letters they wrote before. */
  analyze_letter_styles: {
    input: z.strictObject({
      letters: z
        .array(z.strictObject({ id: z.string(), text: z.string().min(1).max(MAX_TEXT_LENGTH) }))
        .min(1)
        .max(MAX_LETTERS),
      /** The styles the user has, which new letters may belong to. */
      styles: z
        .array(
          z.strictObject({
            id: z.string(),
            style: letterStyleSchema,
            letterIds: z.array(z.string()),
          }),
        )
        .max(MAX_LETTERS),
    }),
    question: z.never(),
    answer: z.never(),
    result: z.object({
      /** Styles that are new (no id) or that new letters joined. */
      groups: z.array(
        z.object({
          styleId: z.string().nullable(),
          style: letterStyleSchema,
          letterIds: z.array(z.string()),
        }),
      ),
    }),
  },
  /**
   * One typed or spoken request, turned into one command from the closed catalog. Runs in its own lane, so
   * it can run while an application does. `text` and `known` stay in the worker's memory and are
   * never saved with the run; the graph keeps only the redacted text.
   */
  command: {
    input: z.strictObject({
      text: z
        .string()
        .max(20_000)
        .transform((text) => text.trim().slice(0, MAX_REQUEST_LENGTH).trim())
        .pipe(z.string().min(1)),
      /** Typed in the Alex panel, or spoken (transcribed in the worker; no audio comes here). */
      inputKind: z.enum(['typed', 'voice']),
      /** What transcribed a spoken request; never kept with the run. */
      sttEngine: z.enum(['local', 'openrouter']).nullable().default(null),
      /** The app's language, for the phrases Alex knows without a model. */
      language: z.enum([...LANGUAGE_CODES, PSEUDO_RTL]),
      /**
       * The language chosen as "Language you speak" (Settings → Voice), when it isn't the app's:
       * its phrases are read first, as Alex listens in it.
       */
      spokenLanguage: z.enum(LANGUAGE_CODES).nullable().default(null),
      applicationId: z.uuid().nullable(),
      context: commandContextSchema,
      /** Values from Your details that no model may see. */
      known: z.array(knownValueSchema).max(500).default([]),
    }),
    /** The command read back, so main binds the yes to it (placeholders only, never a value). */
    question: z.strictObject({
      kind: z.literal('confirm_command'),
      command: commandSchema,
      readBack: replySchema,
    }),
    answer: z.strictObject({ confirm: z.boolean() }),
    result: z.object({
      reply: replySchema,
      result: commandResultSchema,
      command: commandSchema.nullable().optional(),
      documentVersionId: z.string().nullable().optional(),
    }),
  },
  /**
   * A person's request to change a tailored document in their own words ("make the summary
   * shorter"): a model plans edits, main checks and keeps them. Runs in the applications' lane
   * (rule 4k), in a run of its own.
   */
  edit_document: {
    input: z.strictObject({
      applicationId: z.uuid(),
      kind: documentKindSchema,
      /** The part the request names or the review has focused, if any. */
      section: documentPartSchema.nullable(),
      /** What the person said, redacted: values from Your details are placeholders. */
      instruction: z
        .string()
        .trim()
        .min(1)
        .max(MAX_REQUEST_LENGTH * 4),
      /** The app's language, the request's. */
      language: z.string().min(2).max(20),
      /** The command run that asked. */
      commandRunId: z.uuid(),
    }),
    question: z.never(),
    answer: z.never(),
    result: z.object({ result: editOutcomeSchema.nullable().default(null) }),
  },
};
export type GraphName = keyof typeof graphContracts;
export const graphNameSchema = z.enum([
  'application',
  'hello',
  'probe',
  'import_resume',
  'analyze_letter_styles',
  'draft_answer',
  'apply',
  'command',
  'edit_document',
]);

export const runIdSchema = z.uuid();

/**
 * One of the application's files the browser agent uploaded: to the field with this label, on
 * the form's page with this number (from 1; 0 when unknown), and whether that is the page open now.
 */
export const formUploadSchema = z.object({
  file: z.enum(['resume', 'cover_letter']),
  label: z.string().max(500),
  page: z.number().int().min(0),
  here: z.boolean(),
});
export type FormUpload = z.infer<typeof formUploadSchema>;

/** Sent by the worker while it works on a run. */
export const harnessEvents = {
  'harness:progress': z.object({
    runId: runIdSchema,
    finishedNode: z.string(),
    /** The job posting, when it was just read. Saved before any model has seen it. */
    page: pageSchema.optional(),
    /**
     * The form the browser agent just read, for requests about it: labels, kinds, choices and
     * whether each field is filled, never a value. Null: the page read isn't the job's form (a
     * sign-in page on another site), so no fields are known.
     */
    form: formContextSchema.omit({ applicationId: true }).nullable().optional(),
    /**
     * The ids of the directives a `take_directives` step took from the mailbox, once it was saved:
     * what the user said reached the run. Ids only, never what was said.
     */
    taken: z.array(z.string().max(100)).max(500).optional(),
    /**
     * After a `scroll_page` step: whether it showed what the person asked; false when the page
     * changed since Alex read it, or the browser is a new one.
     */
    scrolled: z.boolean().optional(),
    /** With a form: each of the application's files Alex uploaded in this run, and where. */
    uploads: z.array(formUploadSchema).max(20).optional(),
  }),
  'harness:interrupt': z.object({ runId: runIdSchema, question: z.unknown() }),
  'harness:done': z.object({ runId: runIdSchema, result: z.unknown() }),
  'harness:error': z.object({ runId: runIdSchema, error: runErrorSchema }),
  /** The run stopped because the user asked. It can be continued. */
  'harness:cancelled': z.object({ runId: runIdSchema }),
  'harness:usage': usageSchema.extend({ runId: runIdSchema }),
};
export type HarnessEvent = {
  [E in keyof typeof harnessEvents]: { type: E; payload: z.infer<(typeof harnessEvents)[E]> };
}[keyof typeof harnessEvents];

/** A run as the interface sees it. */
export const runViewSchema = z.object({
  id: runIdSchema,
  graph: graphNameSchema,
  /** `stopped` means it was cancelled or cut off. It and `failed` can be continued. */
  status: z.enum(['running', 'question', 'stopped', 'failed', 'done']),
  error: runErrorSchema.nullable(),
  /** Follows the graph's contract. */
  question: z.unknown(),
  result: z.unknown(),
  /** The last step that finished, such as `assess_fit`. */
  step: z.string().nullable(),
  /** Model requests so far. `cost` is in US dollars, and null when a provider didn't say. */
  spent: z.object({ requests: z.number(), cost: z.number().nullable() }),
});
export type RunView = z.infer<typeof runViewSchema>;
