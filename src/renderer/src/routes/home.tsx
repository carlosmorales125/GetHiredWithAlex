import { useMutation } from '@tanstack/react-query';
import { CircleCheck, LoaderCircle, TriangleAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { WorkerStatus } from '@shared/worker-protocol';
import { Screen } from '@/components/screen';
import { ConfirmButton } from '@/components/confirm-dialog';
import { Button } from '@/components/ui/button';
import { useAnnounce } from '@/lib/announcer';
import { useAppInfo, useWorkerStatus } from '@/lib/queries';

type Tone = 'ok' | 'waiting' | 'problem';

const TONES = {
  ok: { icon: CircleCheck, color: 'text-success' },
  waiting: { icon: LoaderCircle, color: 'text-muted-foreground' },
  problem: { icon: TriangleAlert, color: 'text-destructive' },
} as const;

const WORKER_TONE: Record<WorkerStatus['state'], Tone> = {
  running: 'ok',
  starting: 'waiting',
  restarting: 'waiting',
  stopped: 'problem',
};

function StatusText({ tone, children }: { tone: Tone; children: ReactNode }) {
  const { icon: Icon, color } = TONES[tone];
  return (
    <span className="flex items-start gap-2">
      <Icon aria-hidden className={`mt-1 size-4 shrink-0 ${color}`} />
      <span>{children}</span>
    </span>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-x-6 border-t border-border py-3 @md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
      <dt className="text-muted-foreground">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

export function Home({ takeFocus }: { takeFocus: boolean }) {
  const { t } = useTranslation(['home', 'common']);
  const announce = useAnnounce();
  const info = useAppInfo();
  const worker = useWorkerStatus();

  const ping = useMutation({
    mutationFn: () => window.api.app.ping(),
    onSuccess: ({ roundTripMs }) => announce(t('ping.success', { ms: roundTripMs })),
    onError: () => announce(t('ping.failure')),
  });

  const workerText = {
    running: t('status.workerRunning'),
    starting: t('status.workerStarting'),
    restarting: t('status.workerRestarting'),
    stopped: t('status.workerStopped'),
  };
  const problem = info.isError || (info.data !== undefined && info.data.database !== 'ok');

  return (
    <Screen
      name={t('common:nav.home')}
      heading={problem ? t('titleProblem') : t('title')}
      takeFocus={takeFocus}
    >
      <p className="mt-4 text-lg">{t('lead')}</p>

      <section aria-label={t('status.label')} className="mt-8">
        {info.isError || worker.isError ? (
          <StatusText tone="problem">{t('common:loadError')}</StatusText>
        ) : (
          <dl className="border-b border-border">
            <Row label={t('status.version')}>
              <bdi data-testid="version">{info.data?.version}</bdi>
            </Row>
            <Row label={t('status.database')}>
              {info.data && (
                <StatusText tone={info.data.database === 'ok' ? 'ok' : 'problem'}>
                  {info.data.database === 'locked'
                    ? t('status.databaseLocked')
                    : info.data.database === 'error'
                      ? t('status.databaseError')
                      : info.data.encrypted
                        ? t('status.databaseOk')
                        : t('status.databasePlain')}
                </StatusText>
              )}
            </Row>
            <Row label={t('status.worker')}>
              {worker.data && (
                <StatusText tone={WORKER_TONE[worker.data.state]}>
                  {workerText[worker.data.state]}
                </StatusText>
              )}
            </Row>
          </dl>
        )}
        {info.data && info.data.database !== 'ok' && (
          <div className="mt-6">
            <ConfirmButton
              tone="danger"
              title={t('startOver.title')}
              message={t('startOver.text')}
              confirmLabel={t('startOver.confirm')}
              cancelLabel={t('startOver.cancel')}
              onConfirm={() => void window.api.data.startOver()}
            >
              {t('startOver.button')}
            </ConfirmButton>
          </div>
        )}
      </section>

      <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
        <Button onClick={() => ping.mutate()}>{t('ping.button')}</Button>
        {/* Screen readers hear this through the announcer. */}
        {ping.isSuccess && <p>{t('ping.success', { ms: ping.data.roundTripMs })}</p>}
        {ping.isError && <p>{t('ping.failure')}</p>}
      </div>
    </Screen>
  );
}
