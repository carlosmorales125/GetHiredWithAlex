import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAnnounce } from '@/lib/announcer';

/** Says so while the computer is offline, and lets the queue go on once it is back. */
export function OfflineNote() {
  const { t } = useTranslation('common');
  const announce = useAnnounce();
  const [online, setOnline] = useState(() => navigator.onLine);
  useEffect(() => {
    const goneOffline = () => {
      setOnline(false);
      announce(t('offline.title'));
    };
    const backOnline = () => {
      setOnline(true);
      announce(t('offline.back'));
      void window.api.queue.online();
    };
    window.addEventListener('offline', goneOffline);
    window.addEventListener('online', backOnline);
    return () => {
      window.removeEventListener('offline', goneOffline);
      window.removeEventListener('online', backOnline);
    };
  }, [announce, t]);
  if (online) return null;
  return (
    <section aria-labelledby="offline-note" className="rounded-lg border border-border bg-card p-4">
      <h2 id="offline-note" className="text-lg font-bold">
        {t('offline.title')}
      </h2>
      <p className="mt-1">{t('offline.text')}</p>
    </section>
  );
}
