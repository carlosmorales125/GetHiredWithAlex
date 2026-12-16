import { useTranslation } from 'react-i18next';
import { Screen } from '@/components/screen';
import { ExternalLink } from '@/components/external-link';
import { LegalText } from '@/components/legal/legal-text';
import { Licenses } from '@/components/legal/licenses';
import { ReportTranslation } from '@/components/report-translation';
import { SupportButtons } from '@/components/support/support';
import { Button } from '@/components/ui/button';
import { useNavigate } from '@/lib/navigation';
import { useAppInfo } from '@/lib/queries';

const PAGES = ['terms', 'privacy', 'licenses'] as const;
type Page = (typeof PAGES)[number];
const isPage = (page: string | undefined): page is Page =>
  (PAGES as readonly (string | undefined)[]).includes(page);

export function About({ takeFocus, page }: { takeFocus: boolean; page?: string | undefined }) {
  const { t } = useTranslation(['about', 'common', 'legal']);
  const navigate = useNavigate();
  const info = useAppInfo().data;

  if (isPage(page)) {
    const back = (
      <Button variant="outline" onClick={() => navigate({ screen: 'about' })}>
        {t('legal:back')}
      </Button>
    );
    return (
      <Screen name={t(`legal:${page}`)} heading={t(`legal:${page}`)} takeFocus>
        <div className="mt-4">{back}</div>
        {page === 'licenses' ? <Licenses /> : <LegalText name={page} />}
        <div className="mt-8">{back}</div>
      </Screen>
    );
  }

  return (
    <Screen name={t('common:nav.about')} heading={t('title')} takeFocus={takeFocus}>
      <p className="mt-4 text-lg">{t('description')}</p>
      {info && <p className="mt-2">{t('version', { version: info.version })}</p>}
      <p className="mt-6">{t('publisher')}</p>
      <p className="mt-2">
        <ExternalLink to="quanhex">{t('publisherLink')}</ExternalLink>
      </p>
      <p className="mt-2">
        <ReportTranslation />
      </p>
      <SupportButtons />
      <h2 className="mt-10 text-xl font-bold">{t('legalTitle')}</h2>
      <p className="mt-2">{t('license')}</p>
      <ul data-legal-links className="mt-3 flex flex-col gap-1">
        {PAGES.map((name) => (
          <li key={name}>
            <Button
              variant="link"
              className="px-0"
              onClick={() => navigate({ screen: 'about', page: name })}
            >
              {t(`legal:${name}`)}
            </Button>
          </li>
        ))}
      </ul>
      <h2 className="mt-10 text-xl font-bold">{t('fontsTitle')}</h2>
      <p className="mt-2">{t('fonts')}</p>
    </Screen>
  );
}
