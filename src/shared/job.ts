import { z } from 'zod';
import { queueBatchSchema } from './queue';

const text = z.string().max(5_000).default('');
const list = z.array(text).max(100).default([]);

/** What a job posting asks for. Everything is in the posting's own words and language. */
export const jobSchema = z.object({
  company: text,
  title: text,
  location: text,
  employmentType: text,
  responsibilities: list,
  requirementsMust: list,
  requirementsNice: list,
  keywords: list,
  /** Questions that the posting itself asks applicants to answer. */
  questions: list,
  /** The language of the posting, such as "en" or "pt-BR". */
  language: z.string().max(20).default(''),
});
export type Job = z.infer<typeof jobSchema>;

export const MAX_JOB_TEXT = 60_000;
/** Less than this isn't a posting, whatever the page says. */
export const MIN_JOB_TEXT = 200;

/** Why a page couldn't be used. */
export const pageProblemSchema = z.enum([
  'unreachable',
  'not_found',
  /** The site wants a sign-in or a check that a person is there. */
  'blocked',
  /** Nothing on the page reads like a posting. */
  'empty',
]);
export type PageProblem = z.infer<typeof pageProblemSchema>;

/** What a page says about the job in a form made for machines. Empty when it doesn't. */
export const pageFactsSchema = z.object({
  company: z.string(),
  title: z.string(),
  location: z.string(),
  employmentType: z.string(),
});
export const pageSchema = pageFactsSchema.extend({ text: z.string() });
export type Page = z.infer<typeof pageSchema>;

/** The web address in what someone typed, or null. */
export function cleanJobUrl(typed: string): string | null {
  const trimmed = typed.trim();
  // "example.com:8080" has a port, not a scheme.
  const hasScheme = /^[a-z][a-z\d+.-]*:(?!\d)/i.test(trimmed);
  const url = URL.parse(hasScheme ? trimmed : `https://${trimmed}`);
  if (!url || !/^https?:$/.test(url.protocol) || url.username || url.password) return null;
  return url.hostname.includes('.') || url.hostname === 'localhost' ? url.href : null;
}

const TRACKING =
  /^(?:utm_.*|gh_src|lever-source.*|ref|referrer|source|src|fbclid|gclid|trk|trackingid|refid)$/i;

/** The same for two addresses of the same job. */
export function jobKey(address: string): string {
  const url = new URL(address);
  for (const name of [...url.searchParams.keys()]) {
    if (TRACKING.test(name)) url.searchParams.delete(name);
  }
  url.searchParams.sort();
  const host = url.host.replace(/^www\./, '');
  return `${host}${url.pathname.replace(/\/+$/, '')}${url.search}`;
}

export const emptyJob = (): Job => jobSchema.parse({});
/** Text that the user pasted. Nothing else is known about it. */
export const pastedPage = (text: string): Page => ({
  company: '',
  title: '',
  location: '',
  employmentType: '',
  text,
});

export const jobIdSchema = z.uuid();
/** How many links can be added at once. Alex is for careful applications, not for mass mailings. */
export const MAX_LINKS = 25;

/** A job in the list. */
export const jobSummarySchema = z.object({
  id: jobIdSchema,
  /** Null when the posting was pasted. */
  url: z.string().nullable(),
  title: z.string(),
  company: z.string(),
  location: z.string(),
  ready: z.boolean(),
  /** Why the page couldn't be read. The user can paste the text instead. */
  problem: pageProblemSchema.nullable(),
  /** An earlier job that looks like the same one. */
  sameAs: jobIdSchema.nullable(),
  runId: z.uuid().nullable(),
  /** How far Alex takes it on its own. */
  batch: queueBatchSchema,
  /** The user said to go on although it looks like another job. */
  duplicateOk: z.boolean(),
});
export type JobSummary = z.infer<typeof jobSummarySchema>;

export const jobDetailsSchema = jobSummarySchema.extend({
  text: z.string(),
  /** Null until it has been read by Alex or filled in by hand. */
  job: jobSchema.nullable(),
});
export type JobDetails = z.infer<typeof jobDetailsSchema>;

export const linksResultSchema = z.object({
  added: z.number(),
  /** Links to jobs that are in the list already. They were not added. */
  known: z.array(z.string()),
  invalid: z.array(z.string()),
  /** Links left out because the queue is full. */
  full: z.array(z.string()).default([]),
});
export type LinksResult = z.infer<typeof linksResultSchema>;
export const jobTextSchema = z.string().trim().min(1).max(MAX_JOB_TEXT);
