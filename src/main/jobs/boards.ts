import { z } from 'zod';
import type { Page } from '@shared/job';
import { decodeEntities, htmlToText } from './html-text';

/**
 * Four common systems offer their public postings as data. That is quicker and more exact than
 * reading the page. The address always belongs to the same system as the page.
 */
interface Board {
  url: string;
  /** Null when the answer isn't what was expected. The page is read instead. */
  read: (json: unknown) => Page | null;
}

const text = z
  .string()
  .nullish()
  .transform((value) => value ?? '');
const named = z.object({ name: text }).nullish();

const greenhouse = z
  .object({ title: z.string(), company_name: text, location: named, content: z.string() })
  .transform((job) => ({
    title: job.title,
    company: job.company_name,
    location: job.location?.name ?? '',
    employmentType: '',
    text: htmlToText(decodeEntities(job.content)),
  }));
const lever = z
  .object({
    text: z.string(),
    categories: z.object({ location: text, commitment: text }),
    description: text,
    lists: z.array(z.object({ text, content: text })).default([]),
    additional: text,
  })
  .transform((job) => ({
    title: job.text,
    company: '',
    location: job.categories.location,
    employmentType: job.categories.commitment,
    text: htmlToText(
      [
        job.description,
        ...job.lists.map((part) => `<p>${part.text}</p><ul>${part.content}</ul>`),
        `<div>${job.additional}</div>`,
      ].join(''),
    ),
  }));
const ashby = (id: string) =>
  z
    .object({
      jobs: z.array(
        z.object({
          id: z.string(),
          title: z.string(),
          location: text,
          employmentType: text,
          descriptionHtml: text,
        }),
      ),
    })
    .transform(({ jobs }, context) => {
      const job = jobs.find((other) => other.id === id);
      if (!job) {
        context.addIssue('This job is not in the list');
        return z.NEVER;
      }
      const { title, location, employmentType } = job;
      return {
        title,
        company: '',
        location,
        employmentType,
        text: htmlToText(job.descriptionHtml),
      };
    });
const workday = z
  .object({
    jobPostingInfo: z.object({
      title: z.string(),
      location: text,
      timeType: text,
      jobDescription: z.string(),
    }),
    hiringOrganization: named,
  })
  .transform(({ jobPostingInfo: job, hiringOrganization }) => ({
    title: job.title,
    company: hiringOrganization?.name ?? '',
    location: job.location,
    employmentType: job.timeType,
    text: htmlToText(job.jobDescription),
  }));

const using = (url: string, schema: z.ZodType<Page>): Board => ({
  url,
  read: (json) => schema.safeParse(json).data ?? null,
});

export function boardFor(address: string): Board | null {
  const { hostname, pathname } = new URL(address);
  if (/^(?:job-)?boards(?:\.eu)?\.greenhouse\.io$/.test(hostname)) {
    const [, board, id] = /^\/([\w-]+)\/jobs\/(\d+)/.exec(pathname) ?? [];
    if (!id) return null;
    return using(`https://boards-api.greenhouse.io/v1/boards/${board}/jobs/${id}`, greenhouse);
  }
  const leverHost = /^jobs\.((?:eu\.)?lever\.co)$/.exec(hostname)?.[1];
  if (leverHost) {
    const [, company, id] = /^\/([^/]+)\/([\da-f-]{36})/.exec(pathname) ?? [];
    return id ? using(`https://api.${leverHost}/v0/postings/${company}/${id}`, lever) : null;
  }
  if (hostname === 'jobs.ashbyhq.com') {
    const [, company, id] = /^\/([^/]+)\/([\da-f-]{36})/.exec(pathname) ?? [];
    const list = `https://api.ashbyhq.com/posting-api/job-board/${company}`;
    return id ? using(list, ashby(id)) : null;
  }
  const tenant = /^([\w-]+)\.wd\d+\.myworkdayjobs\.com$/.exec(hostname)?.[1];
  if (tenant) {
    const [, site, path] = /^(?:\/[a-z]{2}-[A-Z]{2})?\/([^/]+)(\/job\/.+)$/.exec(pathname) ?? [];
    return path ? using(`https://${hostname}/wday/cxs/${tenant}/${site}${path}`, workday) : null;
  }
  return null;
}
