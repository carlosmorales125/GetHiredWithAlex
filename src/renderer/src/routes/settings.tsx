import { useTranslation } from 'react-i18next';
import { LetterSettings } from '@/components/letters/letter-settings';
import { ProviderNotice } from '@/components/provider-notice';
import { Button } from '@/components/ui/button';
import { useNavigate } from '@/lib/navigation';
import { Screen } from '@/components/screen';
import { ResumeLibrary } from '@/components/resumes/library';
import { AgentSettings } from '@/components/settings/agent-settings';
import { AppearanceSettings, LanguageSettings } from '@/components/settings/appearance-settings';
import { DocumentSettings } from '@/components/settings/document-settings';
import { Section } from '@/components/settings/fields';
import { LocalSettings } from '@/components/settings/local-settings';
import { ModelSettings } from '@/components/settings/model-settings';
import { OpenRouterSettings } from '@/components/settings/openrouter-settings';
import { QueueSettings } from '@/components/settings/queue-settings';
import { DataSettings } from '@/components/settings/data-settings';
import { UpdateSettings } from '@/components/settings/update-settings';
import { EmailSettings } from '@/components/settings/email-settings';
import { useVoiceUiShown } from '@/features/voice/voice-mode-button';
import { VoiceSettings } from '@/features/voice/voice-settings';

const SECTIONS = [
  'providers',
  'models',
  'details',
  'resumes',
  'letters',
  'queue',
  'agent',
  'voice',
  'appearance',
  'language',
  'documents',
  'updates',
  'email',
  'data',
] as const;

export function Settings({ takeFocus }: { takeFocus: boolean }) {
  const { t } = useTranslation('settings');
  const { t: tVoice } = useTranslation('voice');
  const navigate = useNavigate();
  // Voice shows only with the voice interface (`voice:uiShown`), until V5.
  const voiceShown = useVoiceUiShown();
  const sections = SECTIONS.filter((id) => id !== 'voice' || voiceShown);
  return (
    <Screen name={t('title')} heading={t('title')} takeFocus={takeFocus}>
      <nav aria-label={t('contents')} className="mt-4">
        <ul className="flex flex-wrap gap-x-5 gap-y-1">
          {sections.map((id) => (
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
                {id === 'voice' ? tVoice('settings.title') : t(`${id}.title`)}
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
      <Section id="details" title={t('details.title')}>
        <p className="mt-3">{t('details.description')}</p>
        <ProviderNotice level={3} showPrivate={false} />
        <Button variant="outline" className="mt-4" onClick={() => navigate({ screen: 'details' })}>
          {t('details.open')}
        </Button>
      </Section>
      <Section id="resumes" title={t('resumes.title')}>
        <p className="mt-3">{t('resumes.description')}</p>
        <ResumeLibrary item="h3" />
      </Section>
      <LetterSettings />
      <QueueSettings />
      <AgentSettings />
      <VoiceSettings />
      <AppearanceSettings />
      <LanguageSettings />
      <DocumentSettings />
      <UpdateSettings />
      <EmailSettings />
      <DataSettings />
    </Screen>
  );
}
