import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import type { RunView } from '@shared/harness';
import type { ResumeSummary } from '@shared/resume';
import { useAnnounce } from '@/lib/announcer';
import { useResumes, useRuns } from '@/lib/queries';

const stateOf = (resume: ResumeSummary, runs: RunView[]) => {
  if (resume.ready) return 'ready';
  const run = runs.find(({ id }) => id === resume.runId);
  return run?.status === 'failed' ? 'failed' : 'open';
};

/** Tells screen readers when Alex has finished a resume, on whatever screen they are. */
export function ResumeNews() {
  const { t } = useTranslation('resumes');
  const announce = useAnnounce();
  const resumes = useResumes().data;
  const runs = useRuns().data;
  const known = useRef(new Map<string, string>());

  useEffect(() => {
    if (!resumes || !runs) return;
    for (const resume of resumes) {
      const state = stateOf(resume, runs);
      const before = known.current.get(resume.id);
      known.current.set(resume.id, state);
      if (before === 'open' && state !== 'open') {
        announce(t(`news.${state}`, { name: resume.name }));
      }
    }
  }, [resumes, runs, announce, t]);
  return null;
}
