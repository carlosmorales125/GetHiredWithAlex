import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import type { RunView } from '@shared/harness';
import type { JobSummary } from '@shared/job';
import { useAnnounce } from '@/lib/announcer';
import { jobName } from '@/lib/job-name';
import { useJobs, useRuns } from '@/lib/queries';

const stateOf = (job: JobSummary, runs: RunView[]) => {
  if (job.ready) return 'ready';
  if (job.problem) return 'failed';
  return runs.find(({ id }) => id === job.runId)?.status === 'failed' ? 'failed' : 'open';
};

/** Jobs the user chose to fill in. Finishing them isn't news to anyone. */
const filledByHand = new Set<string>();
export const fillingInByHand = (id: string) => filledByHand.add(id);

/** Tells screen readers when Alex has finished a job, on whatever screen they are. */
export function JobNews() {
  const { t } = useTranslation('jobs');
  const announce = useAnnounce();
  const jobs = useJobs().data;
  const runs = useRuns().data;
  const known = useRef(new Map<string, string>());

  useEffect(() => {
    if (!jobs || !runs) return;
    for (const job of jobs) {
      const state = stateOf(job, runs);
      const before = known.current.get(job.id);
      known.current.set(job.id, state);
      const done = state === 'ready' || state === 'failed';
      if (before === 'open' && done && !filledByHand.delete(job.id)) {
        announce(t(`news.${state}`, { name: jobName(job) ?? t('list.untitled') }));
      }
    }
  }, [jobs, runs, announce, t]);
  return null;
}
