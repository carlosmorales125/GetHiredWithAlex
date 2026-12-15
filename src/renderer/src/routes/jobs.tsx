import { useTranslation } from 'react-i18next';
import { ApplicationView } from '@/components/applications/application-view';
import { AddJobs } from '@/components/jobs/add-jobs';
import { JobEditor } from '@/components/jobs/editor';
import { JobList } from '@/components/jobs/job-list';
import { Queue } from '@/components/jobs/queue';
import { Screen } from '@/components/screen';

export function Jobs(props: {
  takeFocus: boolean;
  job?: string | undefined;
  application?: string | undefined;
}) {
  const { takeFocus, job, application } = props;
  const { t } = useTranslation('jobs');
  if (application) return <ApplicationView id={application} takeFocus={takeFocus} />;
  if (job) return <JobEditor id={job} takeFocus={takeFocus} />;
  return (
    <Screen name={t('title')} heading={t('title')} takeFocus={takeFocus}>
      <p className="mt-4 text-lg">{t('lead')}</p>
      <AddJobs />
      <Queue />
      <JobList />
    </Screen>
  );
}
