import { useMutation } from '@tanstack/react-query';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { useEffect, useId, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import type { JobSummary } from '@shared/job';
import type { QueueItem, QueueView } from '@shared/queue';
import { ConfirmButton } from '@/components/confirm-dialog';
import { ExternalLink } from '@/components/external-link';
import { useNoticeText } from '@/components/provider-notice';
import { ProblemText } from '@/components/settings/fields';
import { Button } from '@/components/ui/button';
import { useAnnounce } from '@/lib/announcer';
import { jobName } from '@/lib/job-name';
import { useNavigate } from '@/lib/navigation';
import { useProviderNotice } from '@/lib/provider-notice';
import { useJobs, useQueue } from '@/lib/queries';

/** What a job that waits its turn says about itself. */
const stateOf = ({ state }: QueueItem) =>
  state === 'stopped' || state === 'answered' ? state : 'queued';

/** The tasks that preparing documents uses. */
const WRITING = ['resume', 'cover_letter'] as const;

/** Says once when more jobs need the user than before. */
function useNeedsYouNews(count: number) {
  const { t } = useTranslation('jobs');
  const announce = useAnnounce();
  const before = useRef<number | null>(null);
  useEffect(() => {
    if (before.current !== null && count > before.current) {
      announce(t('queue.needsYouNews', { count }));
    }
    before.current = count;
  }, [announce, count, t]);
}

function StatusLine({ view, running }: { view: QueueView; running: string | null }) {
  const { t } = useTranslation('jobs');
  const pause = useMutation({ mutationFn: () => window.api.queue.pause() });
  const resume = useMutation({ mutationFn: () => window.api.queue.resume() });
  let text: string;
  if (view.paused) text = t('queue.paused');
  else if (view.limit?.until != null) {
    text = t('queue.waitUntil', {
      until: new Date(view.limit.until),
      reason: t(`queue.reason.${view.limit.reason}`),
    });
  } else if (view.limit) {
    text = t('queue.waitForYou', { reason: t(`queue.reason.${view.limit.reason}`) });
  } else if (running !== null) text = t('queue.working', { name: running });
  else if (view.items.some(({ state }) => state !== 'needs_you')) text = t('queue.starting');
  else text = t('queue.idle');
  const stopped = view.paused || view.limit !== null;
  return (
    <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-3">
      <p>{text}</p>
      {stopped ? (
        <Button variant="outline" disabled={resume.isPending} onClick={() => resume.mutate()}>
          {t('queue.resume')}
        </Button>
      ) : (
        <Button variant="outline" disabled={pause.isPending} onClick={() => pause.mutate()}>
          {t('queue.pause')}
        </Button>
      )}
    </div>
  );
}

/** Reads the notice about AI providers, after which Alex prepares the documents. */
function NoticeButton({ about }: { about: string }) {
  const { t } = useTranslation(['jobs', 'common']);
  const notice = useProviderNotice(WRITING);
  const text = useNoticeText();
  if (notice?.kind !== 'notice') return null;
  return (
    <ConfirmButton
      about={about}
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
      onConfirm={() => notice.acknowledge(true)}
    >
      {t('queue.readNotice')}
    </ConfirmButton>
  );
}

function NeedsYou({ item, job }: { item: QueueItem; job: JobSummary | undefined }) {
  const { t } = useTranslation('jobs');
  const navigate = useNavigate();
  const id = useId();
  const allow = useMutation({ mutationFn: () => window.api.jobs.allowDuplicate(item.jobId) });
  const takeOut = useMutation({ mutationFn: () => window.api.queue.remove(item.jobId) });
  const open = () =>
    navigate(
      item.waitingFor === 'no_resume'
        ? { screen: 'resumes' }
        : item.applicationId
          ? { screen: 'jobs', application: item.applicationId }
          : { screen: 'jobs', job: item.jobId },
    );
  const name = (job && jobName(job)) ?? t('list.untitled');
  return (
    <li className="border-t border-border py-4">
      <h3 id={`${id}-name`} className="font-bold break-words">
        <bdi>{name}</bdi>
      </h3>
      {job?.company && (
        <p className="break-words">
          <bdi>{job.company}</bdi>
        </p>
      )}
      <p>{t(`queue.waiting.${item.waitingFor ?? 'problem'}`)}</p>
      <div className="mt-2 flex flex-wrap gap-3">
        {item.waitingFor === 'notice' ? (
          <NoticeButton about={`${id}-name`} />
        ) : item.waitingFor === 'duplicate' ? (
          <>
            <Button
              id={`${id}-allow`}
              aria-labelledby={`${id}-allow ${id}-name`}
              onClick={() => allow.mutate()}
            >
              {t('queue.allow')}
            </Button>
            <Button
              id={`${id}-out`}
              variant="outline"
              aria-labelledby={`${id}-out ${id}-name`}
              onClick={() => takeOut.mutate()}
            >
              {t('queue.takeOut')}
            </Button>
          </>
        ) : (
          <Button id={`${id}-open`} aria-labelledby={`${id}-open ${id}-name`} onClick={open}>
            {t('queue.open')}
          </Button>
        )}
      </div>
    </li>
  );
}

function UpNext(props: {
  item: QueueItem;
  job: JobSummary | undefined;
  first: boolean;
  last: boolean;
}) {
  const { item, job } = props;
  const { t } = useTranslation('jobs');
  const announce = useAnnounce();
  const name = (job && jobName(job)) ?? t('list.untitled');
  const base = `queue-${item.jobId}`;
  const move = useMutation({
    mutationFn: (direction: 'up' | 'down') =>
      window.api.queue.move({ jobId: item.jobId, direction }),
    onSuccess: (_, direction) => {
      announce(t(direction === 'up' ? 'queue.movedUp' : 'queue.movedDown', { name }));
      // The item moved, and the focus stays on the button that moved it, or the other one at an end.
      requestAnimationFrame(() => {
        const button =
          document.getElementById(`${base}-${direction}`) ??
          document.getElementById(`${base}-${direction === 'up' ? 'down' : 'up'}`);
        button?.focus();
      });
    },
  });
  const takeOut = useMutation({
    mutationFn: () => window.api.queue.remove(item.jobId),
    onSuccess: () => announce(t('queue.takenOut', { name })),
  });
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border py-3">
      <div className="min-w-0 flex-1">
        <p id={`${base}-name`} className="font-semibold break-words">
          <bdi>{name}</bdi>
        </p>
        {job?.company && (
          <p className="break-words">
            <bdi>{job.company}</bdi>
          </p>
        )}
        <p className="text-muted-foreground">{t(`queue.state.${stateOf(item)}`)}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {!props.first && (
          <Button
            id={`${base}-up`}
            variant="outline"
            aria-labelledby={`${base}-up ${base}-name`}
            onClick={() => move.mutate('up')}
          >
            <ArrowUp aria-hidden className="size-4" />
            {t('queue.up')}
          </Button>
        )}
        {!props.last && (
          <Button
            id={`${base}-down`}
            variant="outline"
            aria-labelledby={`${base}-down ${base}-name`}
            onClick={() => move.mutate('down')}
          >
            <ArrowDown aria-hidden className="size-4" />
            {t('queue.down')}
          </Button>
        )}
        <Button
          id={`${base}-out`}
          variant="outline"
          aria-labelledby={`${base}-out ${base}-name`}
          onClick={() => {
            // This item goes away; the focus goes to the list's heading, or the queue's when the
            // list goes too.
            document
              .getElementById(props.first && props.last ? 'queue-title' : 'queue-next')
              ?.focus();
            takeOut.mutate();
          }}
        >
          {t('queue.takeOut')}
        </Button>
      </div>
    </li>
  );
}

/** The queue: what needs the user, what Alex works on, and what comes next. */
export function Queue() {
  const { t } = useTranslation(['jobs', 'common']);
  const { data: view, isError } = useQueue();
  const jobs = useJobs().data ?? [];
  const jobOf = (id: string) => jobs.find((job) => job.id === id);
  const navigate = useNavigate();
  const needsYou = (view?.items ?? [])
    .filter(({ state }) => state === 'needs_you')
    .sort((one, other) => one.since - other.since);
  const working = view?.items.find(({ state }) => state === 'running');
  const upNext = (view?.items ?? []).filter(
    ({ state }) => state !== 'needs_you' && state !== 'running',
  );
  // Problems are told by the job list already, in their own words.
  useNeedsYouNews(
    needsYou.filter(({ waitingFor }) => waitingFor !== 'read_problem' && waitingFor !== 'problem')
      .length,
  );
  if (isError) return <ProblemText>{t('common:loadError')}</ProblemText>;
  if (!view) return null;
  const workingJob = working && jobOf(working.jobId);
  const running = working ? ((workingJob && jobName(workingJob)) ?? t('list.untitled')) : null;
  return (
    <section aria-labelledby="queue-title" className="mt-10">
      <h2 id="queue-title" tabIndex={-1} className="text-2xl font-bold outline-none">
        {t('queue.title')}
      </h2>
      <StatusLine view={view} running={running} />
      {needsYou.length > 0 && (
        <>
          <h3 className="mt-6 text-xl font-bold">
            {t('queue.needsYou', { count: needsYou.length })}
          </h3>
          <ul className="mt-2 border-b border-border">
            {needsYou.map((item) => (
              <NeedsYou key={item.jobId} item={item} job={jobOf(item.jobId)} />
            ))}
          </ul>
        </>
      )}
      {upNext.length > 0 && (
        <>
          <h3 id="queue-next" tabIndex={-1} className="mt-6 text-xl font-bold outline-none">
            {t('queue.upNext')}
          </h3>
          <ol className="mt-2 border-b border-border">
            {upNext.map((item, index) => (
              <UpNext
                key={item.jobId}
                item={item}
                job={jobOf(item.jobId)}
                first={index === 0}
                last={index === upNext.length - 1}
              />
            ))}
          </ol>
        </>
      )}
      <p className="mt-4">
        {t('queue.finished')}{' '}
        <Button
          variant="link"
          className="h-auto min-h-6 p-0"
          onClick={() => navigate({ screen: 'history' })}
        >
          {t('queue.openHistory')}
        </Button>
      </p>
    </section>
  );
}
