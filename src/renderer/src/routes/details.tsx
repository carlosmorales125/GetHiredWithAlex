import { useTranslation } from 'react-i18next';
import { PERSONAL_CATEGORY_NAMES, type PersonalCategory } from '@shared/personal';
import { CategoryPage } from '@/components/personal/category';
import { SavedAnswers } from '@/components/personal/answers';
import { CountryNote } from '@/components/personal/country-note';
import { FromResume } from '@/components/personal/from-resume';
import { ProviderNotice } from '@/components/provider-notice';
import { Screen } from '@/components/screen';
import { ProblemText } from '@/components/settings/fields';
import { useNavigate } from '@/lib/navigation';
import { useAppInfo } from '@/lib/queries';

/** The categories, then the answer bank. */
type Page = PersonalCategory | 'bank';
const PAGES: readonly Page[] = [...PERSONAL_CATEGORY_NAMES, 'bank'];
const isPage = (page: string | undefined): page is Page =>
  (PAGES as readonly string[]).includes(page ?? '');

/** Your details: the facts job applications ask for, one page per category. */
export function Details(props: { takeFocus: boolean; page?: string | undefined }) {
  const { t } = useTranslation('personal');
  const navigate = useNavigate();
  const info = useAppInfo().data;
  const page: Page = isPage(props.page) ? props.page : 'contact';
  return (
    <Screen name={t('title')} heading={t('title')} takeFocus={props.takeFocus && !props.page}>
      <p className="mt-4">{t('lead')}</p>
      {info && info.database === 'ok' && !info.encrypted && (
        <div className="mt-4">
          <ProblemText>{t('notEncrypted')}</ProblemText>
        </div>
      )}
      <CountryNote />
      <ProviderNotice level={2} />
      <details className="mt-6">
        <summary className="min-h-6 w-fit cursor-pointer font-semibold text-primary underline-offset-4 hover:underline">
          {t('import.title')}
        </summary>
        <p className="mt-3">{t('import.lead')}</p>
        <FromResume />
      </details>
      <nav aria-label={t('pages')} className="mt-6">
        <ul className="flex flex-wrap gap-x-5 gap-y-1">
          {PAGES.map((category) => (
            <li key={category}>
              <button
                type="button"
                aria-current={category === page ? 'page' : undefined}
                onClick={() => navigate({ screen: 'details', page: category })}
                className="inline-flex min-h-6 cursor-pointer items-center font-semibold text-primary underline-offset-4 hover:underline aria-[current=page]:text-foreground aria-[current=page]:underline"
              >
                {category === 'bank' ? t('bank.page') : t(`category.${category}.title`)}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <PageFocus focus={props.takeFocus && Boolean(props.page)} />
      {page === 'bank' ? <SavedAnswers /> : <CategoryPage category={page} />}
    </Screen>
  );
}

/** After choosing a page, the focus goes to its heading so screen readers announce it. */
function PageFocus({ focus }: { focus: boolean }) {
  if (focus) queueMicrotask(() => document.getElementById('details-page')?.focus());
  return null;
}
