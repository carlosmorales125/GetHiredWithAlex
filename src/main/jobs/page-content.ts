import { z } from 'zod';
import { MAX_JOB_TEXT, MIN_JOB_TEXT, type Page, type PageProblem } from '@shared/job';
import { decodeEntities, htmlToText, tidyText } from './html-text';

/** What the script in the page sends back. */
export const rawPageSchema = z.object({
  title: z.string(),
  /** Data for search engines, as JSON-LD. */
  data: z.array(z.string()),
  /** The main part of the page as HTML, or nothing when there isn't a clear one. */
  article: z.string(),
  body: z.string(),
});
export type PageResult = { ok: true; page: Page } | { ok: false; problem: PageProblem };

const text = z
  .unknown()
  .transform((value) => (typeof value === 'string' ? decodeEntities(value).trim() : ''));
const address = z.object({
  addressLocality: text,
  addressRegion: text,
  addressCountry: z
    .union([z.string(), z.object({ name: text }).transform(({ name }) => name)])
    .catch(''),
});
const one = <T extends z.ZodType>(schema: T) =>
  z.preprocess((value) => (Array.isArray(value) ? (value as unknown[])[0] : value), schema);
const postingSchema = z.object({
  title: text,
  description: z.string(),
  hiringOrganization: one(
    z.union([text.refine(Boolean), z.object({ name: text }).transform(({ name }) => name)]),
  ).catch(''),
  jobLocation: one(z.object({ address })).nullable().catch(null),
  employmentType: z.preprocess((value) => [value].flat(), z.array(z.string())).catch([]),
});

function* objectsIn(value: unknown): Generator<Record<string, unknown>> {
  if (Array.isArray(value)) for (const item of value) yield* objectsIn(item);
  else if (value && typeof value === 'object') {
    yield value as Record<string, unknown>;
    if ('@graph' in value) yield* objectsIn(value['@graph']);
  }
}

/** Search engines ask sites to describe their jobs this way, so most large ones do. */
function postingIn(data: string[]): Page | null {
  for (const json of data) {
    let value: unknown;
    try {
      value = JSON.parse(json);
    } catch {
      continue;
    }
    for (const object of objectsIn(value)) {
      if (![object['@type']].flat().includes('JobPosting')) continue;
      const posting = postingSchema.safeParse(object).data;
      if (!posting) continue;
      const { addressLocality, addressRegion, addressCountry } = posting.jobLocation?.address ?? {};
      return {
        title: posting.title,
        company: posting.hiringOrganization,
        location: [addressLocality, addressRegion, addressCountry].filter(Boolean).join(', '),
        employmentType: posting.employmentType.join(', '),
        text: htmlToText(
          // Some sites escape the HTML once more.
          /<\w/.test(posting.description)
            ? posting.description
            : decodeEntities(posting.description),
        ),
      };
    }
  }
  return null;
}

const BLOCKED =
  /captcha|just a moment|attention required|access denied|verify (?:that )?you(?: a|')re (?:a )?human|are you a robot|enable javascript and cookies|unusual traffic/i;

/** Decides which part of a page is the job, or why none is. */
export function judgePage(raw: z.infer<typeof rawPageSchema> & { status: number }): PageResult {
  const posting = postingIn(raw.data);
  const usable = (value: string) => value.length >= MIN_JOB_TEXT;
  if (posting && usable(posting.text)) {
    return { ok: true, page: { ...posting, text: posting.text.slice(0, MAX_JOB_TEXT) } };
  }
  const { status } = raw;
  if (status === 404 || status === 410) return { ok: false, problem: 'not_found' };
  if (status >= 500) return { ok: false, problem: 'unreachable' };
  if (status >= 400) return { ok: false, problem: 'blocked' };
  const article = htmlToText(raw.article);
  const body = tidyText(raw.body);
  if (body.length < 1_500 && BLOCKED.test(`${raw.title} ${body}`)) {
    return { ok: false, problem: 'blocked' };
  }
  const best = usable(article) && article.length >= body.length * 0.3 ? article : body;
  if (!usable(best)) return { ok: false, problem: 'empty' };
  const facts = posting ?? { title: '', company: '', location: '', employmentType: '' };
  return { ok: true, page: { ...facts, text: best.slice(0, MAX_JOB_TEXT) } };
}
