import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { stateOf } from '@/components/applications/status';
import { useAnnounce } from '@/lib/announcer';
import { jobName } from '@/lib/job-name';
import { useApplications, useJobs, useRuns } from '@/lib/queries';

const NEWS = {
  question: 'question',
  documents_ready: 'documents_ready',
  failed: 'failed',
} as const;

/** Tells screen readers when an application needs the user or is done, on whatever screen. */
export function ApplicationNews() {
  const { t } = useTranslation(['applications', 'jobs']);
  const announce = useAnnounce();
  const applications = useApplications().data;
  const jobs = useJobs().data;
  const runs = useRuns().data;
  const known = useRef(new Map<string, string>());

  useEffect(() => {
    if (!applications || !jobs || !runs) return;
    for (const application of applications) {
      const state = stateOf(
        application,
        runs.find(({ id }) => id === application.runId),
      );
      const before = known.current.get(application.id);
      known.current.set(application.id, state);
      const news = NEWS[state as keyof typeof NEWS];
      if (before === undefined || before === state || !news) continue;
      const job = jobs.find(({ id }) => id === application.jobId);
      const name = (job && jobName(job)) ?? t('jobs:list.untitled');
      announce(t(`news.${news}`, { job: name }));
    }
  }, [applications, jobs, runs, announce, t]);
  return null;
}
