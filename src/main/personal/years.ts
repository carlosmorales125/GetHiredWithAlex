import type { PersonalData } from '@shared/personal';

/** "2021-03" or "2021" as a count of months, so spans can be added up. */
export const monthOf = (month: string) => {
  const found = /^(\d{4})(?:-(\d{2}))?$/.exec(month);
  return found ? Number(found[1]) * 12 + Number(found[2] ?? 1) - 1 : NaN;
};

/** How the years are counted, for the user to check. */
export const YEARS_RULE = 'years_from_jobs';

/**
 * Years of experience: the months between the start and end of each job, with overlapping jobs
 * counted once, in whole years. The user's own number wins when there is one.
 */
export function yearsFromJobs(
  jobs: readonly PersonalData<'job'>[],
  override: number | null,
  now = new Date(),
): number {
  if (override !== null) return override;
  const today = now.getFullYear() * 12 + now.getMonth();
  const spans = jobs
    .map((job) => [monthOf(job.start), job.current ? today : monthOf(job.end)])
    .filter(([start, end]) => Number.isFinite(start) && Number.isFinite(end) && end! > start!)
    .sort((a, b) => a[0]! - b[0]!);
  let months = 0;
  let until = -Infinity;
  for (const [start, end] of spans) {
    const from = Math.max(start!, until);
    if (end! > from) months += end! - from;
    until = Math.max(until, end!);
  }
  return Math.floor(months / 12);
}
