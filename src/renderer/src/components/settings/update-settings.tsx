import { useMutation, useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { UpdateStatus } from '@shared/updates';
import { ExternalLink } from '@/components/external-link';
import { Section, Toggle } from '@/components/settings/fields';
import { Button } from '@/components/ui/button';
import { useAnnounce } from '@/lib/announcer';
import { useAppearance } from '@/lib/appearance';
import { useSaveSettings } from '@/lib/queries';

export function useUpdates() {
  return useQuery({ queryKey: ['updates:status'], queryFn: () => window.api.updates.status() });
}

/** Restarts into the downloaded version. */
function RestartButton() {
  const { t } = useTranslation('settings');
  const restart = useMutation({ mutationFn: () => window.api.updates.install() });
  return (
    <Button className="mt-3" onClick={() => restart.mutate()} disabled={restart.isPending}>
      {t('updates.restart')}
    </Button>
  );
}

/** What the update check found, in words. */
function StatusText({ status }: { status: UpdateStatus }) {
  const { t } = useTranslation('settings');
  switch (status.state) {
    case 'not_installed':
      return <p>{t('updates.notInstalled', { current: status.current })}</p>;
    case 'idle':
      return <p>{t('updates.idle', { current: status.current })}</p>;
    case 'checking':
      return <p>{t('updates.checking')}</p>;
    case 'latest':
      return <p>{t('updates.latest', { current: status.current, checkedAt: status.checkedAt })}</p>;
    case 'failed':
      return <p>{t('updates.failed', { checkedAt: status.checkedAt })}</p>;
    case 'available':
      return status.install ? (
        <p>{t('updates.found', { version: status.version })}</p>
      ) : (
        <>
          <p>{t('updates.download', { version: status.version, current: status.current })}</p>
          <p className="mt-2">
            <ExternalLink to="releases">{t('updates.downloadPage')}</ExternalLink>
          </p>
        </>
      );
    case 'downloading':
      return (
        <>
          <p>{t('updates.downloading', { version: status.version })}</p>
          <progress
            value={status.fraction}
            aria-label={t('updates.progress', { version: status.version })}
            className="mt-2 w-48 max-w-full accent-primary"
          />
        </>
      );
    case 'ready':
      return (
        <>
          <p>{t('updates.ready', { version: status.version })}</p>
          <RestartButton />
        </>
      );
  }
}

export function UpdateSettings() {
  const { t } = useTranslation('settings');
  const { settings } = useAppearance();
  const save = useSaveSettings();
  const status = useUpdates().data;
  const check = useMutation({ mutationFn: () => window.api.updates.check() });
  // The button stays while Alex checks, so keyboard focus stays on it.
  const busy = !status || ['checking', 'downloading', 'ready', 'available'].includes(status.state);
  return (
    <Section id="updates" title={t('updates.title')}>
      <p className="mt-3">{t('updates.description')}</p>
      <Toggle
        label={t('updates.automatic')}
        checked={settings.update_check}
        onChange={(update_check) => save.mutateAsync({ update_check })}
      />
      <div role="status" className="mt-4">
        {status && <StatusText status={status} />}
      </div>
      {status?.state !== 'not_installed' && (
        <Button
          variant="outline"
          className="mt-3"
          aria-disabled={busy}
          onClick={() => {
            if (!busy) check.mutate();
          }}
        >
          {t('updates.check')}
        </Button>
      )}
    </Section>
  );
}

/**
 * Says on every screen that a new version is ready or out, until the user closes the note. Alex
 * also installs a downloaded version when it quits.
 */
export function UpdateBanner() {
  const { t } = useTranslation('settings');
  const status = useUpdates().data;
  const announce = useAnnounce();
  const [closed, setClosed] = useState<string | null>(null);
  const shown =
    status?.state === 'ready' || (status?.state === 'available' && !status.install) ? status : null;
  const title = shown ? t('updates.bannerTitle', { version: shown.version }) : null;
  // The note arrives on its own, on whatever screen the user is.
  useEffect(() => {
    if (title) announce(title);
  }, [title, announce]);
  if (!shown || closed === shown.version) return null;
  return (
    <section
      aria-labelledby="update-banner"
      className="rounded-lg border border-border bg-card p-4"
    >
      <h2 id="update-banner" className="text-lg font-bold">
        {title}
      </h2>
      <StatusText status={shown} />
      <Button
        variant="outline"
        className="mt-3 ms-3"
        onClick={() => {
          setClosed(shown.version);
          // The button goes with the note.
          document.getElementById('content')?.focus();
        }}
      >
        {t('updates.later')}
      </Button>
    </section>
  );
}
