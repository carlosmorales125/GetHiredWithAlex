import { ChevronLeft } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { Job, JobDetails } from '@shared/job';
import { EditingForm, Field, Points, SourceText } from '@/components/editing';
import { Screen } from '@/components/screen';
import { ProblemText } from '@/components/settings/fields';
import { Button } from '@/components/ui/button';
import { jobName } from '@/lib/job-name';
import { useNavigate } from '@/lib/navigation';
import { useJob } from '@/lib/queries';

const FACTS = ['title', 'company', 'location', 'employmentType'] as const;
const LISTS = ['requirementsMust', 'requirementsNice', 'responsibilities', 'questions'] as const;

const withoutEmptyLines = (job: Job): Job => {
  const clean = (lines: string[]) => lines.filter((line) => line.trim());
  const lists = [...LISTS, 'keywords' as const].map((key) => [key, clean(job[key])]);
  return { ...job, ...(Object.fromEntries(lists) as Partial<Job>) };
};

function Part({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="mt-10">
      <h2 id={id} className="border-b border-border pb-2 text-2xl font-bold">
        {title}
      </h2>
      {children}
    </section>
  );
}

function Form({ details, start }: { details: JobDetails; start: Job }) {
  const { t, i18n } = useTranslation('jobs');
  const [job, setJob] = useState(start);
  const change = (patch: Partial<Job>) => setJob({ ...job, ...patch });
  const language =
    job.language && new Intl.DisplayNames(i18n.language, { type: 'language' }).of(job.language);
  return (
    <EditingForm
      value={job}
      onSave={(value) => window.api.jobs.save({ id: details.id, job: withoutEmptyLines(value) })}
    >
      {language && <p className="mt-2">{t('editor.language', { language })}</p>}
      {details.text && <SourceText title={t('editor.original')} text={details.text} />}
      <Part id="job-about" title={t('editor.about')}>
        <div className="mt-4 grid gap-x-5 gap-y-3 @xl:grid-cols-2">
          {FACTS.map((key) => (
            <Field
              key={key}
              label={t(`field.${key}`)}
              value={job[key]}
              onChange={(value) => change({ [key]: value })}
            />
          ))}
        </div>
      </Part>
      <Part id="job-asks" title={t('editor.asks')}>
        {LISTS.map((key) => (
          <Points
            key={key}
            list={key}
            label={t(`points.${key}.label`)}
            itemLabel={(number) => t(`points.${key}.item`, { number })}
            addLabel={t(`points.${key}.add`)}
            max={100}
            items={job[key]}
            onChange={(items) => change({ [key]: items })}
          />
        ))}
        <div className="mt-6">
          <Field
            label={t('field.keywords')}
            multiline
            value={job.keywords.join('\n')}
            onChange={(value) => change({ keywords: value.split('\n') })}
          />
        </div>
      </Part>
    </EditingForm>
  );
}

export function JobEditor({ id, takeFocus }: { id: string; takeFocus: boolean }) {
  const { t } = useTranslation(['jobs', 'common']);
  const navigate = useNavigate();
  const { data: details, isError } = useJob(id);
  if (details === undefined && !isError) return null;
  const name = (details && jobName(details)) ?? t('list.untitled');
  return (
    <div>
      <Button variant="link" className="mb-3" onClick={() => navigate({ screen: 'jobs' })}>
        <ChevronLeft aria-hidden className="size-4 rtl:rotate-180" />
        {t('editor.back')}
      </Button>
      <Screen name={name} heading={<bdi>{name}</bdi>} takeFocus={takeFocus}>
        {details?.job ? (
          <Form details={details} start={details.job} />
        ) : (
          <div className="mt-4">
            <ProblemText>{isError ? t('common:loadError') : t('editor.gone')}</ProblemText>
          </div>
        )}
      </Screen>
    </div>
  );
}
