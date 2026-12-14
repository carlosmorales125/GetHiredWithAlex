import { useTranslation } from 'react-i18next';
import { Screen } from '@/components/screen';
import { Button } from '@/components/ui/button';

export function About({ takeFocus }: { takeFocus: boolean }) {
  const { t } = useTranslation(['about', 'common']);
  return (
    <Screen name={t('common:nav.about')} heading={t('title')} takeFocus={takeFocus}>
      <p className="mt-4 text-lg">{t('description')}</p>
      <p className="mt-6">{t('publisher')}</p>
      <p className="mt-2">
        <Button variant="link" asChild>
          <a
            href="https://www.quanhex.com"
            onClick={(event) => {
              event.preventDefault();
              void window.api.app.openLink('quanhex');
            }}
          >
            {t('publisherLink')} <span className="sr-only">{t('opensInBrowser')}</span>
          </a>
        </Button>
      </p>
      <h2 className="mt-10 text-xl font-bold">{t('fontsTitle')}</h2>
      <p className="mt-2">{t('fonts')}</p>
    </Screen>
  );
}
