import { useMutation } from '@tanstack/react-query';
import { CircleCheck, Hourglass } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ApplicationSummary } from '@shared/application';
import type { RunView } from '@shared/harness';
import { MAX_JOB_TEXT, type JobSummary } from '@shared/job';
import { ApplicationStatus } from '@/components/applications/status';
import { ConfirmButton } from '@/components/confirm-dialog';
import { fieldClass, ProblemText } from '@/components/settings/fields';
import { ExternalLink } from '@/components/external-link';
import { useNoticeText } from '@/components/provider-notice';
import { Button } from '@/components/ui/button';
import { useProviderNotice } from '@/lib/provider-notice';
import { useAnnounce } from '@/lib/announcer';
import { fillingInByHand } from '@/components/jobs/news';
import { jobName } from '@/lib/job-name';
import { useNavigate } from '@/lib/navigation';
import { useApplications, useJobs, useRuns } from '@/lib/queries';

function Status({ job, run }: { job: JobSummary; run: RunView | undefined }) {
  const { t } = useTranslation(['jobs', 'settings']);
  if (job.problem) return <ProblemText>{t(`problem.${job.problem}`)}</ProblemText>;
  if (run?.status === 'failed' || run?.status === 'stopped') {
    return (
      <ProblemText>
        {run.error ? t(`settings:runError.${run.error}`) : t('list.stopped')}
      </ProblemText>
    );
  }
  const Icon = job.ready ? CircleCheck : Hourglass;
  const reading = run ? t('list.reading') : t('list.waiting');
  return (
    <p className="flex items-start gap-2">
      <Icon
        aria-hidden
        className={`mt-1 size-4 shrink-0 ${job.ready ? 'text-success' : 'text-muted-foreground'}`}
      />
      <span>{job.ready ? t('list.ready') : reading}</span>
    </p>
  );
}

function Item(props: {
  job: JobSummary;
  run: RunView | undefined;
  application: ApplicationSummary | undefined;
  applicationRun: RunView | undefined;
  onDeleted: () => void;
}) {
  const { job, run, application } = props;
  const { t } = useTranslation(['jobs', 'common', 'applications']);
  const { jobs: api, harness, applications } = window.api;
  const navigate = useNavigate();
  const announce = useAnnounce();
  const id = useId();
  const [text, setText] = useState('');
  const name = jobName(job) ?? t('list.untitled');
  const running = run?.status === 'running';
  const stuck = job.problem !== null || run?.status === 'failed' || run?.status === 'stopped';

  const act = useMutation({ mutationFn: (action: () => Promise<unknown>) => action() });
  const prepare = useMutation({
    mutationFn: () => applications.prepare(job.id),
    onSuccess: (result) => {
      if (result.ok) navigate({ screen: 'jobs', application: result.id });
    },
  });
  const openApplication = (id: string) => navigate({ screen: 'jobs', application: id });
  /** For buttons that disappear once they have worked, and would take the focus with them. */
  const actAndLeave = (action: () => Promise<unknown>) => {
    document.getElementById(`${id}-name`)?.focus({ preventScroll: true });
    act.mutate(action);
  };
  const button = (
    key: 'view' | 'open' | 'stop' | 'again' | 'byHand',
    onClick: () => void,
    variant: 'default' | 'outline' = 'outline',
  ) => (
    <Button
      id={`${id}-${key}`}
      aria-labelledby={`${id}-${key} ${id}-name`}
      variant={variant}
      onClick={onClick}
    >
      {t(`list.${key}`)}
      {key === 'open' && <span className="sr-only">{t('common:opensInBrowser')}</span>}
    </Button>
  );
  const edit = () => navigate({ screen: 'jobs', job: job.id });

  return (
    <li data-job={job.id} className="max-w-none border-t border-border py-5">
      <h2 tabIndex={-1} id={`${id}-name`} className="text-xl font-bold break-words outline-none">
        <bdi>{name}</bdi>
      </h2>
      {(job.company || job.location) && (
        <p className="break-words">
          <bdi>
            {job.company && job.location
              ? t('list.at', { company: job.company, location: job.location })
              : job.company || job.location}
          </bdi>
        </p>
      )}
      {job.url && (
        <p className="break-all text-muted-foreground">
          <bdi>{job.url}</bdi>
        </p>
      )}
      <div className="mt-1 space-y-1">
        <Status job={job} run={run} />
        {job.sameAs && <ProblemText>{t('list.same')}</ProblemText>}
        {application && <ApplicationStatus application={application} run={props.applicationRun} />}
      </div>
      <div className="mt-3 flex flex-wrap gap-3">
        {job.ready &&
          (application ? (
            <Button
              id={`${id}-application`}
              aria-labelledby={`${id}-application ${id}-name`}
              onClick={() => openApplication(application.id)}
            >
              {t('applications:open')}
            </Button>
          ) : (
            <PrepareButton
              id={`${id}-prepare`}
              about={`${id}-name`}
              disabled={prepare.isPending}
              onPrepare={() => prepare.mutate()}
            />
          ))}
        {job.ready && button('view', edit)}
        {running && button('stop', () => actAndLeave(() => harness.cancel(run.id)))}
        {job.problem && (
          <ConfirmButton
            about={`${id}-name`}
            tone="normal"
            variant="default"
            title={t('paste.title')}
            message={t('paste.message')}
            confirmLabel={t('paste.save')}
            cancelLabel={t('paste.cancel')}
            onOpen={() => setText('')}
            onConfirm={() => text.trim() && actAndLeave(() => api.giveText({ id: job.id, text }))}
            fields={
              <div className="mt-4">
                <label htmlFor={`${id}-text`} className="font-semibold">
                  {t('paste.label')}
                </label>
                <textarea
                  id={`${id}-text`}
                  required
                  dir="auto"
                  rows={8}
                  maxLength={MAX_JOB_TEXT}
                  value={text}
                  onChange={(event) => {
                    setText(event.target.value);
                    event.target.setCustomValidity(
                      event.target.value.trim() ? '' : t('add.blankText'),
                    );
                  }}
                  className={`mt-1 ${fieldClass}`}
                />
              </div>
            }
          >
            {t('list.paste')}
          </ConfirmButton>
        )}
        {job.url && button('open', () => act.mutate(() => api.openPage(job.id)))}
        {stuck && button('again', () => actAndLeave(() => api.readAgain(job.id)))}
        {!job.ready &&
          !running &&
          button('byHand', () => {
            fillingInByHand(job.id);
            act.mutate(() => api.fillInByHand(job.id), { onSuccess: edit });
          })}
        <ConfirmButton
          about={`${id}-name`}
          title={t('delete.title', { name })}
          message={t('delete.message')}
          confirmLabel={t('delete.confirm')}
          cancelLabel={t('delete.cancel')}
          onConfirm={() =>
            act.mutate(async () => {
              await api.remove(job.id);
              // Here, because this item is gone before the mutation reports its success.
              props.onDeleted();
              announce(t('news.deleted', { name }));
            })
          }
        >
          {t('list.delete')}
        </ConfirmButton>
      </div>
      {prepare.data?.ok === false && (
        <div className="mt-3" role="alert">
          <ProblemText>{t(`applications:problem.${prepare.data.problem}`)}</ProblemText>
        </div>
      )}
      {(act.isError || prepare.isError) && (
        <div className="mt-3" role="alert">
          <ProblemText>{t('list.error')}</ProblemText>
        </div>
      )}
    </li>
  );
}

export function JobList() {
  const { t } = useTranslation(['jobs', 'common']);
  const { data: jobs, isError } = useJobs();
  const runs = useRuns().data ?? [];
  const applications = useApplications().data ?? [];
  const list = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={list}
      role="group"
      tabIndex={-1}
      aria-label={t('list.title')}
      className="mt-8 outline-none"
    >
      {isError && <ProblemText>{t('common:loadError')}</ProblemText>}
      {jobs?.length === 0 && <p>{t('list.empty')}</p>}
      {jobs && jobs.length > 0 && (
        <ul className="border-b border-border">
          {jobs.map((job) => (
            <Item
              key={job.id}
              job={job}
              run={runs.find(({ id }) => id === job.runId)}
              application={applications.find(({ jobId }) => jobId === job.id)}
              applicationRun={runs.find(
                ({ id }) => id === applications.find(({ jobId }) => jobId === job.id)?.runId,
              )}
              onDeleted={() => list.current?.focus()}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

/** Asks first when writing uses a provider outside this computer that the user hasn't read about. */
function PrepareButton(props: {
  id: string;
  about: string;
  disabled: boolean;
  onPrepare: () => void;
}) {
  const { t } = useTranslation(['applications', 'common']);
  const notice = useProviderNotice(WRITING);
  const text = useNoticeText();
  if (notice?.kind === 'notice' && !notice.acknowledged) {
    return (
      <ConfirmButton
        about={props.about}
        tone="normal"
        variant="default"
        title={t('common:providerNotice.beforeTitle')}
        message={text(notice.providers)}
        confirmLabel={t('common:providerNotice.prepare')}
        cancelLabel={t('common:providerNotice.notNow')}
        fields={
          notice.providers.includes('openrouter') ? (
            <p className="mt-3">
              <ExternalLink to="openRouterPrivacy">
                {t('common:providerNotice.openRouterPrivacy')}
              </ExternalLink>
            </p>
          ) : undefined
        }
        onConfirm={() => {
          notice.acknowledge(true);
          props.onPrepare();
        }}
      >
        {t('prepare')}
      </ConfirmButton>
    );
  }
  return (
    <Button
      id={props.id}
      aria-labelledby={`${props.id} ${props.about}`}
      disabled={props.disabled}
      onClick={props.onPrepare}
    >
      {t('prepare')}
    </Button>
  );
}

/** The tasks that preparing documents uses. */
const WRITING = ['resume', 'cover_letter'] as const;
