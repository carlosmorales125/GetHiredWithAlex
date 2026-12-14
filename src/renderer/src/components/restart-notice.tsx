import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { useAnnounce } from '@/lib/announcer';
import { useWorkerStatus } from '@/lib/queries';

/** Says so when background work crashed and is running again. */
export function RestartNotice() {
  const { t } = useTranslation();
  const announce = useAnnounce();
  const status = useWorkerStatus().data;
  const [dismissed, setDismissed] = useState(0);

  const restarts = status?.restarts ?? 0;
  const visible = status?.state === 'running' && restarts > dismissed;

  useEffect(() => {
    if (visible) announce(t('restarted.message'));
  }, [visible, restarts, announce, t]);

  if (!visible) return null;
  return (
    <div
      data-testid="restart-notice"
      className="flex max-w-3xl flex-wrap items-center justify-between gap-x-6 gap-y-3 border border-transparent bg-highlight px-6 py-3 text-highlight-foreground"
    >
      <p>{t('restarted.message')}</p>
      <Button variant="highlight" onClick={() => setDismissed(restarts)}>
        {t('restarted.dismiss')}
      </Button>
    </div>
  );
}
