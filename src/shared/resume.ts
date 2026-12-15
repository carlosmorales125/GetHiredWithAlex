import { z } from 'zod';

const text = z.string().max(5_000).default('');
const list = z.array(text).max(200).default([]);

/** Everything in a resume except who it is about. Dates stay as the person wrote them. */
export const resumeSectionsSchema = z.object({
  work: z
    .array(
      z.object({
        company: text,
        position: text,
        location: text,
        start: text,
        end: text,
        highlights: list,
      }),
    )
    .max(100)
    .default([]),
  education: z
    .array(
      z.object({
        institution: text,
        degree: text,
        field: text,
        start: text,
        end: text,
        details: list,
      }),
    )
    .max(100)
    .default([]),
  skills: z
    .array(z.object({ name: text, keywords: list }))
    .max(100)
    .default([]),
  projects: z
    .array(z.object({ name: text, url: text, start: text, end: text, highlights: list }))
    .max(100)
    .default([]),
  certifications: z
    .array(z.object({ name: text, issuer: text, date: text }))
    .max(100)
    .default([]),
  awards: z
    .array(z.object({ title: text, issuer: text, date: text }))
    .max(100)
    .default([]),
  languages: z
    .array(z.object({ language: text, level: text }))
    .max(100)
    .default([]),
  /** Sections without a place above, such as volunteering or publications. */
  other: z
    .array(z.object({ title: text, items: list }))
    .max(100)
    .default([]),
});

export const resumeSchema = resumeSectionsSchema.extend({
  basics: z.object({
    name: text,
    label: text,
    email: text,
    phone: text,
    location: text,
    links: list,
    summary: text,
  }),
});
export type Resume = z.infer<typeof resumeSchema>;

export const SECTIONS = [
  'work',
  'education',
  'skills',
  'projects',
  'certifications',
  'awards',
  'languages',
  'other',
] as const satisfies readonly (keyof Resume)[];
export type SectionName = (typeof SECTIONS)[number];

export const emptyResume = (): Resume => resumeSchema.parse({ basics: {} });

/** Why a file can't be read. */
export const DOCUMENT_PROBLEMS = [
  'unsupported',
  'too_big',
  'locked',
  'damaged',
  /** Nothing but pictures, such as a scan. */
  'no_text',
  'too_long',
  /** Alex keeps up to 30 past cover letters. */
  'too_many',
] as const;
export type DocumentProblem = (typeof DOCUMENT_PROBLEMS)[number];

export const MAX_FILE_BYTES = 20_000_000;
/** About 25 pages. Anything longer isn't a resume, and no model could take it in at once. */
export const MAX_TEXT_LENGTH = 60_000;

export const resumeIdSchema = z.uuid();
export const resumeNameSchema = z.string().trim().min(1).max(100);

export const resumeSummarySchema = z.object({
  id: resumeIdSchema,
  name: z.string(),
  sourceName: z.string(),
  isDefault: z.boolean(),
  /** False until its text has been turned into parts. */
  ready: z.boolean(),
  /** How many things the user should compare with the original. */
  checks: z.number(),
  /** The run that is reading it, or that stopped. Null when it is finished or waiting. */
  runId: z.string().nullable(),
  updatedAt: z.number(),
});
export type ResumeSummary = z.infer<typeof resumeSummarySchema>;

export const resumeDetailsSchema = resumeSummarySchema.extend({
  text: z.string(),
  resume: resumeSchema.nullable(),
  /** What Alex wrote that isn't in the text, and lines of the text that Alex left out. */
  unsupported: z.array(z.string()),
  missing: z.array(z.string()),
});
export type ResumeDetails = z.infer<typeof resumeDetailsSchema>;

export const documentProblemSchema = z.enum(DOCUMENT_PROBLEMS);
export const importResultSchema = z.discriminatedUnion('ok', [
  z.object({ ok: z.literal(true), id: resumeIdSchema }),
  z.object({ ok: z.literal(false), problem: documentProblemSchema }),
]);
export type ImportResult = z.infer<typeof importResultSchema>;
