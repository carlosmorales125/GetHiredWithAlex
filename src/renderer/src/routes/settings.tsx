import { useTranslation } from 'react-i18next';
import { Screen } from '@/components/screen';
import { OpenRouterSettings } from '@/components/settings/openrouter-settings';

export function Settings({ takeFocus }: { takeFocus: boolean }) {
  const { t } = useTranslation('settings');
  return (
    <Screen name={t('title')} heading={t('title')} takeFocus={takeFocus}>
      <OpenRouterSettings />
    </Screen>
  );
}
