import { useTranslation } from 'react-i18next';
import { Screen } from '@/components/screen';
import { ExternalLink } from '@/components/external-link';
import { ReportTranslation } from '@/components/report-translation';

export function About({ takeFocus }: { takeFocus: boolean }) {
  const { t } = useTranslation(['about', 'common']);
  return (
    <Screen name={t('common:nav.about')} heading={t('title')} takeFocus={takeFocus}>
      <p className="mt-4 text-lg">{t('description')}</p>
      <p className="mt-6">{t('publisher')}</p>
      <p className="mt-2">
        <ExternalLink to="quanhex">{t('publisherLink')}</ExternalLink>
      </p>
      <p className="mt-2">
        <ReportTranslation />
      </p>
      <h2 className="mt-10 text-xl font-bold">{t('fontsTitle')}</h2>
      <p className="mt-2">{t('fonts')}</p>
    </Screen>
  );
}
