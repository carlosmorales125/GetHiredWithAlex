import { z } from 'zod';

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
  const url = URL.parse(/^[a-z][a-z\d+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed}`);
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
