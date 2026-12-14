import { useTranslation } from 'react-i18next';
import { Choice, Section } from '@/components/settings/fields';
import { useAppearance } from '@/lib/appearance';
import { useSaveSettings } from '@/lib/queries';

export function AgentSettings() {
  const { t } = useTranslation('settings');
  const { settings } = useAppearance();
  const save = useSaveSettings();
  return (
    <Section id="agent" title={t('agent.title')}>
      <p className="mt-3">{t('agent.description')}</p>
      <Choice
        legend={t('agent.label')}
        value={settings.browser_agent}
        options={(['ask', 'always', 'off'] as const).map((mode) => [mode, t(`agent.${mode}`)])}
        onChange={(browser_agent) => save.mutateAsync({ browser_agent })}
      />
    </Section>
  );
}
