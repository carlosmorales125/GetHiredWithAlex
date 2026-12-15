import { useTranslation } from 'react-i18next';
import { LetterSettings } from '@/components/letters/letter-settings';
import { Screen } from '@/components/screen';
import { ResumeLibrary } from '@/components/resumes/library';
import { AgentSettings } from '@/components/settings/agent-settings';
import { AppearanceSettings, LanguageSettings } from '@/components/settings/appearance-settings';
import { DocumentSettings } from '@/components/settings/document-settings';
import { Section } from '@/components/settings/fields';
import { LocalSettings } from '@/components/settings/local-settings';
import { ModelSettings } from '@/components/settings/model-settings';
import { OpenRouterSettings } from '@/components/settings/openrouter-settings';

const SECTIONS = [
  'providers',
  'models',
  'resumes',
  'letters',
  'agent',
  'appearance',
  'language',
  'documents',
] as const;

export function Settings({ takeFocus }: { takeFocus: boolean }) {
  const { t } = useTranslation('settings');
  return (
    <Screen name={t('title')} heading={t('title')} takeFocus={takeFocus}>
      <nav aria-label={t('contents')} className="mt-4">
        <ul className="flex flex-wrap gap-x-5 gap-y-1">
          {SECTIONS.map((id) => (
            <li key={id}>
              <a
                href={`#${id}`}
                className="inline-flex min-h-6 items-center font-semibold text-primary underline underline-offset-4 hover:decoration-2"
                onClick={(event) => {
                  event.preventDefault();
                  const heading = document.getElementById(id);
                  heading?.scrollIntoView();
                  heading?.focus({ preventScroll: true });
                }}
              >
                {t(`${id}.title`)}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <Section id="providers" title={t('providers.title')}>
        <p className="mt-3">{t('providers.description')}</p>
        <OpenRouterSettings />
        <LocalSettings />
      </Section>
      <ModelSettings />
      <Section id="resumes" title={t('resumes.title')}>
        <p className="mt-3">{t('resumes.description')}</p>
        <ResumeLibrary item="h3" />
      </Section>
      <LetterSettings />
      <AgentSettings />
      <AppearanceSettings />
      <LanguageSettings />
      <DocumentSettings />
    </Screen>
  );
}
