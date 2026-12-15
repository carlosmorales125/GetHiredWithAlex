import { z } from 'zod';
import { jobSchema } from './job';
import { resumeIdSchema, resumeSectionsSchema } from './resume';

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
export const applicationQuestionSchema = z.discriminatedUnion('kind', [
  /** None of the resumes meets what the job requires. */
  z.object({ kind: z.literal('fit_check'), fits: z.array(resumeFitSchema) }),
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
]);
export type RunAnswer = z.infer<typeof runAnswerSchema>;

/** What starts an application, once its job is known. */
export const applicationInputSchema = z.strictObject({
  job: jobSchema,
  resumes: z.array(resumeForRunSchema).min(1).max(MAX_RESUMES_PER_APPLICATION),
  /** The language to write in, such as "en" or "pt-BR". */
  language: z.string().min(2).max(20),
});
export type ApplicationInput = z.infer<typeof applicationInputSchema>;

export const APPLICATION_STATUSES = [
  /** Waiting until Alex is free. */
  'waiting',
  /** Its run is going, waiting for an answer, or stopped. The run says which. */
  'working',
  /** The user decided not to go on. */
  'not_a_match',
  /** The resume to start from is chosen. */
  'ready',
] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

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
  updatedAt: z.number(),
});
export type ApplicationSummary = z.infer<typeof applicationSummarySchema>;

/** Why an application can't start. */
export const prepareResultSchema = z.discriminatedUnion('ok', [
  z.object({ ok: z.literal(true), id: applicationIdSchema }),
  z.object({ ok: z.literal(false), problem: z.enum(['job_not_ready', 'no_resume']) }),
]);
export type PrepareResult = z.infer<typeof prepareResultSchema>;
