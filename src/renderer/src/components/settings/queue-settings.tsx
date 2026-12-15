import { useTranslation } from 'react-i18next';
import { QUEUE_MAX } from '@shared/queue';
import { Choice, NumberField, Section, Toggle } from '@/components/settings/fields';
import { useAppearance } from '@/lib/appearance';
import { useAppInfo, useSaveSettings } from '@/lib/queries';

export function QueueSettings() {
  const { t } = useTranslation('settings');
  const { settings } = useAppearance();
  const save = useSaveSettings();
  const info = useAppInfo();
  return (
    <Section id="queue" title={t('queue.title')}>
      <p className="mt-3">{t('queue.description')}</p>
      <div className="mt-4 max-w-md">
        <NumberField
          label={t('queue.max')}
          value={settings.queue_max}
          min={1}
          max={QUEUE_MAX}
          step={1}
          onChange={(queue_max) => save.mutate({ queue_max })}
        />
      </div>
      <Choice
        legend={t('queue.onStart')}
        value={settings.queue_on_start}
        options={(['resume', 'ask'] as const).map((mode) => [mode, t(`queue.${mode}`)])}
        onChange={(queue_on_start) => save.mutateAsync({ queue_on_start })}
      />
      {info.data?.tray && (
        <>
          <Toggle
            label={t('queue.tray')}
            checked={settings.tray}
            onChange={(tray) => save.mutateAsync({ tray })}
          />
          <p className="mt-1">{t('queue.trayHint')}</p>
        </>
      )}
    </Section>
  );
}
