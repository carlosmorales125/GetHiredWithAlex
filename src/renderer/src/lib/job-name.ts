import type { JobSummary } from '@shared/job';

/** What to call a job in the list: its title, or else where it is from. Null for pasted text. */
export function jobName({ title, url }: Pick<JobSummary, 'title' | 'url'>): string | null {
  if (title) return title;
  return url && new URL(url).hostname.replace(/^www\./, '');
}
