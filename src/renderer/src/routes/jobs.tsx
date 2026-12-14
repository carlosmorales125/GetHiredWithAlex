import { useTranslation } from 'react-i18next';
import { AddJobs } from '@/components/jobs/add-jobs';
import { JobEditor } from '@/components/jobs/editor';
import { JobList } from '@/components/jobs/job-list';
import { Screen } from '@/components/screen';

export function Jobs({ takeFocus, job }: { takeFocus: boolean; job?: string | undefined }) {
  const { t } = useTranslation('jobs');
  if (job) return <JobEditor id={job} takeFocus={takeFocus} />;
  return (
    <Screen name={t('title')} heading={t('title')} takeFocus={takeFocus}>
      <p className="mt-4 text-lg">{t('lead')}</p>
      <AddJobs />
      <JobList />
    </Screen>
  );
}
