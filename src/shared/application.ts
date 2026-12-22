import { z } from 'zod';
import { countryCodeSchema } from './countries/schema';
import { documentPathSchema } from './document-path';
import { FILL_SOURCES } from './fill-sources';
import { LANGUAGE_CODES } from './languages';
import { jobSchema } from './job';
import { letterStyleSchema, MAX_LETTERS } from './letters';
import { knownValueSchema } from './personal';
import { MAX_TEXT_LENGTH, resumeIdSchema, resumeSectionsSchema } from './resume';

export const applicationIdSchema = z.uuid();

/** More would only make the fit check long. People keep a few base resumes, not dozens. */
export const MAX_RESUMES_PER_APPLICATION = 10;

/**
 * A base resume as an application run gets it. Contact details aren't in it: they stay on this
 * computer and are only added to the finished documents.
 */
export const resumeForRunSchema = z.object({
  id: resumeIdSchema,
  name: z.string().max(100),
  resume: resumeSectionsSchema.extend({
    label: z.string().max(5_000).default(''),
    summary: z.string().max(5_000).default(''),
  }),
});
export type ResumeForRun = z.infer<typeof resumeForRunSchema>;

/** The files written from approved documents. */
export const FILE_KINDS = ['resume', 'letter', 'rirekisho'] as const;
export type FileKind = (typeof FILE_KINDS)[number];

/** A resume written for one job. Contact details are added when the files are made. */
export const tailoredResumeSchema = resumeForRunSchema.shape.resume;
export type TailoredResume = z.infer<typeof tailoredResumeSchema>;

/** The parts of a resume that Alex rewrites. Everything else is copied. */
export const REWRITTEN_SECTIONS = ['summary', 'work', 'projects', 'skills'] as const;
export type RewrittenSection = (typeof REWRITTEN_SECTIONS)[number];

/** A cover letter. The signature is added on this computer, from the user's own details. */
export const letterSchema = z.object({
  greeting: z.string().max(300),
  paragraphs: z.array(z.string().max(3_000)).min(1).max(8),
  closing: z.string().max(200),
});
export type Letter = z.infer<typeof letterSchema>;

/** Something a written document says that its sources don't back up. */
export const claimSchema = z.object({
  /**
   * `entry` is a part of the resume that doesn't exist. `title` is a person's name in a letter.
   * `language`: written in another language than the one asked for (`text` is its code).
   * `company`: a sentence about the company that its posting doesn't back up.
   */
  kind: z.enum([
    'number',
    'name',
    'skill',
    'placeholder',
    'entry',
    'title',
    'copied',
    'language',
    'company',
  ]),
  text: z.string(),
});
export type ClaimProblem = z.infer<typeof claimSchema>;

/** How well a resume fits a job. `unknown` when the posting states no requirements. */
export const FIT_LEVELS = ['strong', 'partial', 'weak', 'mismatch', 'unknown'] as const;
export type FitLevel = (typeof FIT_LEVELS)[number];

/** One requirement of the posting, checked against one resume. */
export const requirementCheckSchema = z.object({
  /** In the posting's own words. */
  requirement: z.string(),
  /** A must-have, not a nice-to-have. */
  must: z.boolean(),
  /** Can't be learned on the job, such as a license, a degree or a certification. */
  hard: z.boolean(),
  met: z.enum(['yes', 'partly', 'no']),
  /** Words from the resume that show it. Empty when nothing does. */
  evidence: z.string(),
});
export type RequirementCheck = z.infer<typeof requirementCheckSchema>;

export const resumeFitSchema = z.object({
  resumeId: resumeIdSchema,
  fit: z.enum(FIT_LEVELS),
  /** From 0 to 100. Null when there was nothing to compare. */
  score: z.number().min(0).max(100).nullable(),
  requirements: z.array(requirementCheckSchema),
  /** Things in the resume that could help with what is missing. */
  transferable: z.array(z.string()),
});
export type ResumeFit = z.infer<typeof resumeFitSchema>;

/** What an application run asks the user. */
/** A style learned from past letters, as an application gets it. */
export const namedLetterStyleSchema = z.object({
  id: z.string(),
  name: z.string().nullable(),
  style: letterStyleSchema,
});
/** A style the user has, or null for the built-in one. */
const letterStyleRefSchema = z.string().max(100).nullable();

export const applicationQuestionSchema = z.discriminatedUnion('kind', [
  /** None of the resumes meets what the job requires. */
  z.object({ kind: z.literal('fit_check'), fits: z.array(resumeFitSchema) }),
  /** The documents are written. Nothing is saved as a file before the user approves them. */
  z.object({
    kind: z.literal('review_documents'),
    /** Counts the times Alex wrote them, so each version is kept once. */
    round: z.number(),
    resumeId: resumeIdSchema,
    /** The language the documents are written in. */
    language: z.string(),
    resume: tailoredResumeSchema,
    letter: letterSchema,
    changes: z.array(z.string()),
    gaps: z.array(z.string()),
    /** What the checks couldn't confirm after Alex tried again. Shown, never hidden. */
    resumeProblems: z.array(claimSchema),
    letterProblems: z.array(claimSchema),
    /** The style the letter is written in. Null for the built-in style. */
    letterStyleId: z.string().nullable().default(null),
    /** Why Alex suggested this style, when it did. */
    styleReason: z.string().nullable().default(null),
  }),
  /** The user wants to pick the style of each letter. */
  z.object({
    kind: z.literal('choose_letter_style'),
    styles: z.array(namedLetterStyleSchema),
    /** The default style. */
    suggested: z.string().nullable(),
  }),
]);
export type ApplicationQuestion = z.infer<typeof applicationQuestionSchema>;

/** What the user can answer, as the interface sends it. */
export const applicationAnswerSchema = z.discriminatedUnion('action', [
  /** Go on with this resume all the same. */
  z.strictObject({ action: z.literal('continue'), resumeId: resumeIdSchema }),
  /** Look again with the resumes there are now, such as one the user has just added. */
  z.strictObject({ action: z.literal('reassess') }),
  /** Not a match: stop here. */
  z.strictObject({ action: z.literal('decline') }),
  /** The documents are right. They may hold the user's own edits, which count as true. */
  z.strictObject({
    action: z.literal('approve'),
    resume: tailoredResumeSchema,
    letter: letterSchema,
  }),
  /** Write one of them again, or one part of the resume, with the user's wish. */
  z.strictObject({
    action: z.literal('rewrite'),
    part: z.enum(['resume', 'letter']),
    section: z.enum(REWRITTEN_SECTIONS).optional(),
    wish: z.string().trim().max(1_000),
    /** The documents as the user left them. Their edits count as true. */
    resume: tailoredResumeSchema.optional(),
    letter: letterSchema.optional(),
  }),
  /**
   * Write both again from another of the resumes, or in another language. A new style alone
   * writes only the letter again, keeping the resume as the user left it.
   */
  z.strictObject({
    action: z.literal('switch'),
    resumeId: resumeIdSchema.optional(),
    language: z.enum(LANGUAGE_CODES).optional(),
    /** Null for the built-in style. */
    styleId: letterStyleRefSchema.optional(),
    resume: tailoredResumeSchema.optional(),
  }),
  /** The style to write the letter in, when Alex asks. */
  z.strictObject({ action: z.literal('style'), styleId: letterStyleRefSchema }),
]);
export type ApplicationAnswer = z.infer<typeof applicationAnswerSchema>;

/** The same, as the run gets it. Main adds the resumes. */
export const runAnswerSchema = z.discriminatedUnion('action', [
  z.strictObject({ action: z.literal('continue'), resumeId: resumeIdSchema }),
  z.strictObject({
    action: z.literal('reassess'),
    resumes: z.array(resumeForRunSchema).min(1).max(MAX_RESUMES_PER_APPLICATION),
  }),
  z.strictObject({ action: z.literal('decline') }),
  /** The documents are right. They may hold the user's own edits, which count as true. */
  z.strictObject({
    action: z.literal('approve'),
    resume: tailoredResumeSchema,
    letter: letterSchema,
  }),
  /** Write one of them again, or one part of the resume, with the user's wish. */
  z.strictObject({
    action: z.literal('rewrite'),
    part: z.enum(['resume', 'letter']),
    section: z.enum(REWRITTEN_SECTIONS).optional(),
    wish: z.string().trim().max(1_000),
    /** The documents as the user left them. Their edits count as true. */
    resume: tailoredResumeSchema.optional(),
    letter: letterSchema.optional(),
  }),
  /**
   * Write both again from another of the resumes, or in another language. A new style alone
   * writes only the letter again, keeping the resume as the user left it.
   */
  z.strictObject({
    action: z.literal('switch'),
    resumeId: resumeIdSchema.optional(),
    language: z.enum(LANGUAGE_CODES).optional(),
    /** Null for the built-in style. */
    styleId: letterStyleRefSchema.optional(),
    resume: tailoredResumeSchema.optional(),
  }),
  /** The style to write the letter in, when Alex asks. */
  z.strictObject({ action: z.literal('style'), styleId: letterStyleRefSchema }),
]);
export type RunAnswer = z.infer<typeof runAnswerSchema>;

/** What starts an application, once its job is known. */
export const applicationInputSchema = z.strictObject({
  job: jobSchema,
  resumes: z.array(resumeForRunSchema).min(1).max(MAX_RESUMES_PER_APPLICATION),
  /** The language to write in, such as "en" or "pt-BR". */
  language: z.string().min(2).max(20),
  /** Documents written before, to change: the run starts at the review. */
  resumeId: resumeIdSchema.optional(),
  tailored: tailoredResumeSchema.optional(),
  letter: letterSchema.optional(),
  /** Goes on counting the reviews of earlier runs. */
  round: z.number().int().min(0).optional(),
  /** The style used without past letters, from Settings. */
  builtInStyle: letterStyleSchema.optional(),
  /** The styles learned from the user's past letters. */
  letterStyles: z.array(namedLetterStyleSchema).max(MAX_LETTERS).optional(),
  /** The default style. Null for the built-in one. */
  letterStyleId: z.string().nullable().optional(),
  styleChoice: z.enum(['default', 'suggest', 'ask']).optional(),
  /** The past letters, for the check that nothing is copied. Never sent to a model. */
  letterSamples: z.array(z.string().max(MAX_TEXT_LENGTH)).max(MAX_LETTERS).optional(),
  /** Values from Your details that no model may see. They are hidden before each request. */
  known: z.array(knownValueSchema).max(500).optional(),
});
export type ApplicationInput = z.infer<typeof applicationInputSchema>;

export const APPLICATION_STATUSES = [
  /** Waiting until Alex is free. */
  'waiting',
  /** Its run is going, waiting for an answer, or stopped. The run says which. */
  'working',
  /** The user decided not to go on. */
  'not_a_match',
  /** The documents are written and approved. */
  'documents_ready',
  /** Its apply run is going, waiting for an answer, or stopped. */
  'applying',
  /** The user said they sent it. */
  'submitted',
  /** The user said how it went on after sending it. */
  'interviewing',
  'offer',
  'rejected',
] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

/**
 * Statuses whose documents the user approved: their files may be written again. Not while
 * applying: the browser agent may be uploading them.
 */
export const APPROVED_STATUSES: ReadonlySet<ApplicationStatus> = new Set([
  'documents_ready',
  'submitted',
  'interviewing',
  'offer',
  'rejected',
]);

/** Statuses the user can choose, when Alex isn't working on the application. */
export const USER_STATUSES = [
  'submitted',
  'interviewing',
  'offer',
  'rejected',
  'not_a_match',
] as const satisfies readonly ApplicationStatus[];
export const userStatusSchema = z.enum(USER_STATUSES);
export type UserStatus = z.infer<typeof userStatusSchema>;

export const NOTES_MAX = 10_000;

/** What Alex did with something the user told it while it filled, for the fill log. */
export const VOICE_FILL_ACTIONS = [
  'value',
  'skip',
  'skip_optional',
  'upload',
  'pause',
  'take_over',
  'resume',
  'next_page',
  /** The run ended before it could use it. */
  'dropped',
] as const;
export type VoiceFillAction = (typeof VOICE_FILL_ACTIONS)[number];

/** What one field of the last fill was: never its value. */
export const fieldLogEntrySchema = z.object({
  label: z.string(),
  source: z.enum(FILL_SOURCES).nullable(),
  status: z.enum(['filled', 'skipped', 'blocked', 'failed']),
});
/**
 * Something the user told Alex while it filled: the request as the panel showed it (redacted, its
 * values as placeholders), the field it was for, and what Alex did. Never a value.
 */
export const voiceLogEntrySchema = z.object({
  heard: z.string().max(2_000),
  label: z.string().max(500).nullable(),
  did: z.enum(VOICE_FILL_ACTIONS),
});
export type VoiceLogEntry = z.infer<typeof voiceLogEntrySchema>;
export const fillLogEntrySchema = z.union([fieldLogEntrySchema, voiceLogEntrySchema]);
export type FillLogEntry = z.infer<typeof fillLogEntrySchema>;

/** US dollars Alex knows were spent; local models and providers that don't say add nothing. */
export const applicationCostSchema = z.object({
  reading: z.number(),
  documents: z.number(),
  agent: z.number(),
});
export type ApplicationCost = z.infer<typeof applicationCostSchema>;

export const applicationSummarySchema = z.object({
  id: applicationIdSchema,
  jobId: z.uuid(),
  status: z.enum(APPLICATION_STATUSES),
  /** The base resume it starts from, once chosen. */
  resumeId: resumeIdSchema.nullable(),
  fits: z.array(resumeFitSchema),
  language: z.string(),
  /** Its run has the same id. Null when it has none. */
  runId: applicationIdSchema.nullable(),
  /** An answer that waits until Alex is free. */
  answered: z.boolean(),
  /** The files written from the approved documents. Their folder stays in main. */
  files: z.array(
    z.object({
      /** `rirekisho`: the Japanese resume form, only for a job in Japan. */
      kind: z.enum(FILE_KINDS),
      format: z.enum(['pdf', 'docx']),
      name: z.string(),
    }),
  ),
  /** Writing the files failed, and can be tried again. */
  exportFailed: z.boolean(),
  /**
   * The browser agent went on with the files from before the last change to the documents:
   * writing the new ones took longer than a minute. Until this run ends. In memory only.
   */
  oldFiles: z.boolean(),
  /** When the user said they sent it. */
  submittedAt: z.number().nullable(),
  notes: z.string(),
  /** The last time Alex filled the form. */
  fillLog: z.array(fillLogEntrySchema),
  cost: applicationCostSchema,
  /** The job's country, worked out in main. Null when Alex can't tell. */
  jobCountry: countryCodeSchema.nullable(),
  createdAt: z.number(),
  updatedAt: z.number(),
});
export type ApplicationSummary = z.infer<typeof applicationSummarySchema>;

/** Why an application can't start. */
export const prepareResultSchema = z.discriminatedUnion('ok', [
  z.object({ ok: z.literal(true), id: applicationIdSchema }),
  z.object({ ok: z.literal(false), problem: z.enum(['job_not_ready', 'no_resume']) }),
]);
export type PrepareResult = z.infer<typeof prepareResultSchema>;

/** One version of a document. */
export const documentVersionSchema = z
  .discriminatedUnion('kind', [
    z.object({ kind: z.literal('resume'), content: tailoredResumeSchema }),
    z.object({ kind: z.literal('letter'), content: letterSchema }),
  ])
  .and(
    z.object({
      id: z.uuid(),
      version: z.number(),
      author: z.enum(['alex', 'you']),
      problems: z.array(claimSchema),
      /** Why the edit service made it; null for versions of the user and of Alex's review. */
      cause: z.string().nullable(),
      /** Where the edit put what the person said in their own words (a request's facts). */
      stated: z.array(documentPathSchema).default([]),
      /** For versions the edit service wrote: the version the edit was made on. */
      basedOn: z.number().nullable().default(null),
      createdAt: z.number(),
    }),
  );
export type DocumentVersion = z.infer<typeof documentVersionSchema>;
