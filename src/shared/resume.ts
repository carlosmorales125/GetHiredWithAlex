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
] as const;
export type DocumentProblem = (typeof DOCUMENT_PROBLEMS)[number];

export const MAX_FILE_BYTES = 20_000_000;
/** About 25 pages. Anything longer isn't a resume, and no model could take it in at once. */
export const MAX_TEXT_LENGTH = 60_000;
