import { useMutation } from '@tanstack/react-query';
import { useReportContext } from '@/features/voice/screen-context';
import { ChevronLeft } from 'lucide-react';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { applicationQuestionSchema, type ApplicationSummary } from '@shared/application';
import { createFormatters } from '@shared/format';
import type { RunView } from '@shared/harness';
import { FitCheck, FitList, useResumeNames } from '@/components/applications/fit';
import { Apply } from '@/components/applications/apply';
import { Files } from '@/components/applications/files';
import { ReviewDocuments } from '@/components/applications/review';
import { Tracking } from '@/components/applications/tracking';
import { ChooseStyle } from '@/components/letters/choose-style';
import { ApplicationStatus, stateOf } from '@/components/applications/status';
import { ConfirmButton } from '@/components/confirm-dialog';
import { Screen } from '@/components/screen';
import { ProblemText } from '@/components/settings/fields';
import { Button } from '@/components/ui/button';
import { useAppearance } from '@/lib/appearance';
import { jobName } from '@/lib/job-name';
import { useNavigate } from '@/lib/navigation';
import { isolate } from '@/lib/words';
import { useApplications, useJobs, useRuns } from '@/lib/queries';

/** The documents are approved and written as files. */
const READY = new Set([
  'documents_ready',
  'applying',
  'submitted',
  'interviewing',
  'offer',
  'rejected',
]);
/** Applying is offered until the user says how it went on. */
const APPLY = new Set(['documents_ready', 'applying', 'submitted']);

const STEPS = [
  'assess_fit',
  'judge_fit',
  'fit_check',
  'select_resumes',
  'tailor_resume',
  'check_resume_truth',
  'pick_letter_style',
  'suggest_letter_style',
  'choose_letter_style',
  'write_cover_letter',
  'check_letter_truth',
  'review_documents',
] as const;

/** What the run is doing now, from the step it finished last. */
function Step({ run }: { run: RunView }) {
  const { t } = useTranslation('applications');
  const step = STEPS.find((known) => known === run.step) ?? 'start';
  return <p className="text-muted-foreground">{t(`step.${step}`)}</p>;
}

function Spent({ spent }: { spent: RunView['spent'] }) {
  const { t } = useTranslation('applications');
  const { language } = useAppearance();
  const { requests: count, cost } = spent;
  if (count === 0) return <p>{t('spent.none')}</p>;
  if (cost === null) return <p>{t('spent.unknown', { count })}</p>;
  if (cost === 0) return <p>{t('spent.free', { count })}</p>;
  return (
    <p>{t('spent.cost', { count, cost: createFormatters(language).currency(cost, 'USD') })}</p>
  );
}

function Progress({
  application,
  run,
}: {
  application: ApplicationSummary;
  run: RunView | undefined;
}) {
  const { t } = useTranslation('applications');
  const id = useId();
  const act = useMutation({ mutationFn: (action: () => Promise<unknown>) => action() });
  const state = stateOf(application, run);
  return (
    <section aria-labelledby={id} className="mt-6">
      <h2 id={id} className="sr-only">
        {t('status.title')}
      </h2>
      <div className="space-y-1">
        <ApplicationStatus application={application} run={run} />
        {run?.status === 'running' && <Step run={run} />}
        {run && <Spent spent={run.spent} />}
      </div>
      <div className="mt-3 flex flex-wrap gap-3">
        {run?.status === 'running' && (
          <Button
            variant="outline"
            onClick={() => act.mutate(() => window.api.harness.cancel(run.id))}
          >
            {t('stop')}
          </Button>
        )}
        {(state === 'stopped' || state === 'failed') && run && (
          <Button onClick={() => act.mutate(() => window.api.harness.resume(run.id))}>
            {t('continue')}
          </Button>
        )}
        {state === 'not_a_match' && (
          <Button
            variant="outline"
            onClick={() => act.mutate(() => window.api.applications.prepare(application.jobId))}
          >
            {t('fitCheck.reassess')}
          </Button>
        )}
      </div>
      {act.isError && (
        <div className="mt-3" role="alert">
          <ProblemText>{t('error')}</ProblemText>
        </div>
      )}
    </section>
  );
}

function Body({ application, run }: { application: ApplicationSummary; run: RunView | undefined }) {
  const { t } = useTranslation('applications');
  const navigate = useNavigate();
  const nameOf = useResumeNames();
  const question = applicationQuestionSchema.safeParse(run?.question);
  const asked = run?.status === 'question' && question.success && !application.answered;
  const fitQuestion = asked && question.data.kind === 'fit_check' ? question.data : null;
  const review = asked && question.data.kind === 'review_documents' ? question.data : null;
  const styleQuestion =
    asked && question.data.kind === 'choose_letter_style' ? question.data : null;
  const asking = fitQuestion !== null;
  const { fits, resumeId } = application;
  useReportContext({ applicationId: application.id });
  return (
    <>
      <Progress application={application} run={run} />
      {fitQuestion && <FitCheck id={application.id} fits={fitQuestion.fits} />}
      {styleQuestion && <ChooseStyle id={application.id} question={styleQuestion} />}
      {review && (
        <ReviewDocuments
          id={application.id}
          review={review}
          resumeIds={application.fits.map((fit) => fit.resumeId)}
          language={review.language}
          jobCountry={application.jobCountry}
        />
      )}
      {READY.has(application.status) && <Files application={application} />}
      {APPLY.has(application.status) && <Apply application={application} run={run} />}
      {!asked && <Tracking application={application} />}
      {!asking && fits.length > 0 && (
        <section aria-labelledby="fit-title" className="mt-8 border-t border-border pt-6">
          <h2 id="fit-title" className="text-2xl font-bold">
            {t('fit.title')}
          </h2>
          {resumeId && (
            <p className="mt-2">{t('fit.chosen', { resume: isolate(nameOf(resumeId)) })}</p>
          )}
          <FitList fits={fits} />
        </section>
      )}
      <p className="mt-8 text-muted-foreground">{t('fit.about')}</p>
      <div className="mt-6 border-t border-border pt-6">
        <ConfirmButton
          title={t('remove.title')}
          message={t('remove.message')}
          confirmLabel={t('remove.confirm')}
          cancelLabel={t('remove.cancel')}
          onConfirm={() => {
            // First, because this screen is gone once the application is.
            navigate({ screen: 'jobs' });
            void window.api.applications.remove(application.id);
          }}
        >
          {t('remove.button')}
        </ConfirmButton>
      </div>
    </>
  );
}

/** One application: how far Alex is, what it costs, and what Alex needs from the user. */
export function ApplicationView({ id, takeFocus }: { id: string; takeFocus: boolean }) {
  const { t } = useTranslation(['applications', 'jobs', 'common']);
  const navigate = useNavigate();
  const applications = useApplications();
  const jobs = useJobs();
  const runs = useRuns().data ?? [];
  if (!applications.data || !jobs.data) return null;
  const application = applications.data.find((other) => other.id === id);
  const job = application && jobs.data.find((other) => other.id === application.jobId);
  const name = (job && jobName(job)) ?? t('jobs:list.untitled');
  const run = runs.find(({ id: runId }) => runId === application?.runId);
  return (
    <div>
      <Button variant="link" className="mb-3" onClick={() => navigate({ screen: 'jobs' })}>
        <ChevronLeft aria-hidden className="size-4 rtl:rotate-180" />
        {t('back')}
      </Button>
      <Screen name={t('title', { job: name })} heading={<bdi>{name}</bdi>} takeFocus={takeFocus}>
        {job?.company && (
          <p className="mt-1 text-lg">
            <bdi>{job.company}</bdi>
          </p>
        )}
        {application ? (
          <Body application={application} run={run} />
        ) : (
          <div className="mt-4">
            <ProblemText>{t('gone')}</ProblemText>
          </div>
        )}
      </Screen>
    </div>
  );
}
