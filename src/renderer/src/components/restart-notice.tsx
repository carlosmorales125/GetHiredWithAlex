import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { useAnnounce } from '@/lib/announcer';
import { useWorkerStatus } from '@/lib/queries';

/** Says so when background work crashed and is running again. */
export function RestartNotice() {
  const { t } = useTranslation();
  const announce = useAnnounce();
  const status = useWorkerStatus().data;
  // Restarts from before this window opened are old news.
  const [seen, setSeen] = useState<number | null>(null);
  if (status && seen === null) setSeen(status.restarts);

  const restarts = status?.restarts ?? 0;
  const visible = status?.state === 'running' && seen !== null && restarts > seen;
  const announced = useRef(0);

  useEffect(() => {
    // Changing the language also runs this, and must not repeat the message.
    if (!visible || announced.current === restarts) return;
    announced.current = restarts;
    announce(t('restarted.message'));
  }, [visible, restarts, announce, t]);

  if (!visible) return null;
  return (
    <div
      data-testid="restart-notice"
      className="flex max-w-3xl flex-wrap items-center justify-between gap-x-6 gap-y-3 border border-transparent bg-highlight px-6 py-3 text-highlight-foreground"
    >
      <p>{t('restarted.message')}</p>
      <Button
        variant="highlight"
        onClick={() => {
          // This button is about to disappear; keep the keyboard user's place.
          document.getElementById('content')?.focus();
          setSeen(restarts);
        }}
      >
        {t('restarted.dismiss')}
      </Button>
    </div>
  );
}
