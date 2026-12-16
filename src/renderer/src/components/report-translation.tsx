import { useTranslation } from 'react-i18next';
import { LANGUAGES } from '@shared/languages';
import { Button } from '@/components/ui/button';
import { useAppearance } from '@/lib/appearance';
import { useAppInfo } from '@/lib/queries';

/** Opens the user's email app with a report about a translation, in the user's language. */
export function ReportTranslation() {
  const { t } = useTranslation();
  const { language } = useAppearance();
  const info = useAppInfo();
  const name = LANGUAGES.find(({ code }) => code === language)?.name ?? language;
  return (
    <Button variant="link" asChild>
      <a
        href="#report-translation"
        onClick={(event) => {
          event.preventDefault();
          void window.api.app.reportTranslation({
            subject: t('reportTranslation.subject', { language: name }),
            body: t('reportTranslation.body', {
              language: name,
              code: language,
              version: info.data?.version ?? '',
            }),
          });
        }}
      >
        <span>
          {t('reportTranslation.link')}{' '}
          <span className="sr-only">{t('reportTranslation.opensMail')}</span>
        </span>
      </a>
    </Button>
  );
}
