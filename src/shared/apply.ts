import { z } from 'zod';
import { resumeForRunSchema } from './application';
import { FILL_SOURCES } from './fill-sources';
import { LANGUAGE_CODES } from './languages';
import { countryCodeSchema } from './countries/schema';
import { personalItemSchema, savedAnswerSchema } from './personal';

/** How the user wants to apply: Alex asks, Alex fills the form, or the user does it. */
export const APPLY_MODES = ['ask', 'agent', 'myself'] as const;

/** How the browser agent fills: by itself, or one asked step at a time with the user. */
export const FILL_PACES = ['auto', 'together'] as const;
export type FillPace = (typeof FILL_PACES)[number];

/** The limits of one run of the browser agent. */
export const agentLimitsSchema = z.strictObject({
  maxSteps: z.number().int().min(1).max(500),
  maxMinutes: z.number().min(1).max(240),
  /** In US dollars. 0: no limit. */
  maxCost: z.number().min(0).max(100),
});
export type AgentLimits = z.infer<typeof agentLimitsSchema>;
export const DEFAULT_AGENT_LIMITS: AgentLimits = { maxSteps: 80, maxMinutes: 20, maxCost: 0.5 };

/** What the browser agent needs, from this application and Your details only (rule 4h). */
export const fillSetupSchema = z.strictObject({
  company: z.string().nullable(),
  language: z.enum(LANGUAGE_CODES),
  /** The country the job is in. Missing in runs saved before: read as null. */
  jobCountry: countryCodeSchema.nullable().optional(),
  /** The application's exported files. */
  files: z.strictObject({ resume: z.string().nullable(), cover_letter: z.string().nullable() }),
  items: z.array(personalItemSchema).max(500),
  answers: z.array(savedAnswerSchema).max(1_000),
  /** For drafts of open questions. */
  resume: resumeForRunSchema.nullable(),
  limits: agentLimitsSchema,
  /**
   * `auto`: Alex fills the whole form by itself. `together`: Alex fills only what the user asks,
   * one step at a time, and goes to the next step only when told. Missing in runs saved before:
   * read as `auto`.
   */
  pace: z.enum(FILL_PACES).default('auto'),
});
/** What callers give: `pace` may be left out. */
export type FillSetup = z.input<typeof fillSetupSchema>;

export const applyInputSchema = z.strictObject({
  /** The job's page. Null for a job pasted as text. */
  url: z.url().nullable(),
  /** `ask` asks first. `myself` when the browser agent is turned off. */
  mode: z.enum(APPLY_MODES),
  /** Null when the browser agent can't fill this application. */
  fill: fillSetupSchema.nullable().default(null),
});
export type ApplyInput = z.input<typeof applyInputSchema>;

export { FILL_SOURCES } from './fill-sources';
export const fillEntrySchema = z.object({
  label: z.string(),
  value: z.string(),
  source: z.enum(FILL_SOURCES).nullable(),
  /** `ai`: the AI said which of Your details the field asks for, when code couldn't tell. */
  via: z.literal('ai').optional(),
  /** `blocked`: the guard refused it. `failed`: the page didn't take it. */
  status: z.enum(['filled', 'skipped', 'blocked', 'failed']),
});
export type FillEntry = z.infer<typeof fillEntrySchema>;

export const fieldQuestionSchema = z.object({
  label: z.string(),
  type: z.string(),
  options: z.array(z.string()).optional(),
});

export const TAKEOVER_REASONS = [
  'sign_in',
  'captcha',
  'unknown_button',
  'domain',
  'stuck',
  'browser_failed',
] as const;
export type TakeoverReason = (typeof TAKEOVER_REASONS)[number];

export const REVIEW_REASONS = ['final', 'finished', 'budget', 'stopped'] as const;

/**
 * The browser agent's questions while it fills a form: after each, the run reads the page and
 * what the user told it again. The form is still the one on screen while one waits.
 */
export const FILL_QUESTION_KINDS: ReadonlySet<string> = new Set([
  'ask_person',
  'review_drafts',
  'takeover',
  'budget',
  'paused',
  'await_directive',
]);

export const applyQuestionSchema = z.discriminatedUnion('kind', [
  /** "Fill it for me" or "I'll apply myself". */
  z.object({ kind: z.literal('choose_apply_mode'), agent: z.boolean() }),
  /** The job is open in the user's browser. Can stay open for days. */
  z.object({ kind: z.literal('await_manual_outcome'), url: z.url().nullable() }),
  /** Neither Chrome nor Edge is installed: may Alex download Chromium? */
  z.object({ kind: z.literal('download_browser') }),
  /** A field Alex has no answer for. */
  z.object({
    kind: z.literal('ask_person'),
    field: fieldQuestionSchema,
    reason: z.enum(['missing', 'unknown', 'no_option', 'blocked', 'did_not_stick']),
    /** False for demographic answers, pay and work permits, kept only in Your details. */
    canSave: z.boolean(),
  }),
  /** Answers Alex wrote for open questions, typed only after the user reviewed them. */
  z.object({
    kind: z.literal('review_drafts'),
    drafts: z.array(
      z.object({ label: z.string(), text: z.string(), problems: z.array(z.string()) }),
    ),
  }),
  /** Something only the user can do in the browser, such as signing in. */
  z.object({
    kind: z.literal('takeover'),
    reason: z.enum(TAKEOVER_REASONS),
    url: z.string().nullable(),
  }),
  /** The user asked Alex to pause. Continue goes on from the same page; Stop ends at the review. */
  z.object({ kind: z.literal('paused') }),
  /**
   * Filling together: Alex waits for the user to say what to fill next. `remaining`: labels of the
   * fields on this page still empty, not those the person fills in themselves. Never a value.
   */
  z.object({ kind: z.literal('await_directive'), remaining: z.array(z.string()) }),
  /** 80% of the cost limit is spent. */
  z.object({ kind: z.literal('budget'), spent: z.number(), limit: z.number() }),
  /** Alex stopped before sending. The user checks everything and submits in the browser. */
  z.object({
    kind: z.literal('review_before_submit'),
    reason: z.enum(REVIEW_REASONS),
    fills: z.array(fillEntrySchema),
    /** Labels of the fields the person fills in themselves, such as ID numbers. */
    yourself: z.array(z.string()).default([]),
  }),
]);
export type ApplyQuestion = z.infer<typeof applyQuestionSchema>;

export const applyAnswerSchema = z.discriminatedUnion('action', [
  z.strictObject({ action: z.literal('myself') }),
  /** "Fill it for me" (`auto`, also when left out), or "Let's fill it together" (`together`). */
  z.strictObject({ action: z.literal('agent'), pace: z.enum(FILL_PACES).optional() }),
  z.strictObject({ action: z.literal('download') }),
  z.strictObject({ action: z.literal('submitted') }),
  z.strictObject({ action: z.literal('not_now') }),
  z.strictObject({ action: z.literal('continue') }),
  z.strictObject({ action: z.literal('stop') }),
  z.strictObject({ action: z.literal('skip') }),
  z.strictObject({
    action: z.literal('answer'),
    value: z.string().max(10_000),
    /** Where main keeps it for next time, if anywhere. The graph uses it for this application. */
    save: z.enum(['details', 'answers']).nullable(),
    /** Main took out something Alex never keeps (`value` is then empty): the run asks again. */
    refused: z.literal(true).optional(),
  }),
  /**
   * Filling together: go on with what the user said to do next. The directives themselves go to
   * the run's mailbox first (`ApplyService.together`), never in an answer, which is saved with
   * the run (rule 4g).
   */
  z.strictObject({ action: z.literal('direct') }),
  z.strictObject({
    action: z.literal('drafts'),
    answers: z.array(
      z.strictObject({ label: z.string(), text: z.string().max(10_000).nullable() }),
    ),
  }),
]);
export type ApplyAnswer = z.infer<typeof applyAnswerSchema>;

export const APPLY_OUTCOMES = ['submitted', 'not_now'] as const;
export type ApplyOutcome = (typeof APPLY_OUTCOMES)[number];

export const applyResultSchema = z.object({
  mode: z.enum(['agent', 'myself']),
  outcome: z.enum(APPLY_OUTCOMES),
  fills: z.array(fillEntrySchema).default([]),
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
