import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { LetterSettings } from '@/components/letters/letter-settings';
import { ProviderNotice } from '@/components/provider-notice';
import { Button } from '@/components/ui/button';
import { NavigateContext, useNavigate, type Place } from '@/lib/navigation';
import { scrollToTop } from '@/lib/scrolling';
import { cn } from '@/lib/utils';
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

type SectionId = (typeof SECTIONS)[number];
const isSection = (page: string | undefined): page is SectionId =>
  (SECTIONS as readonly string[]).includes(page ?? '');

/**
 * One section at a time, chosen in a list of tabs: beside it where there is room, above it
 * otherwise. The others stay in the page, hidden, so what goes on in them (a model downloading,
 * something half typed) isn't lost by looking elsewhere.
 */
export function Settings({ takeFocus, page }: { takeFocus: boolean; page?: string | undefined }) {
  const { t } = useTranslation('settings');
  const { t: tVoice } = useTranslation('voice');
  const leave = useNavigate();
  const [open, setOpen] = useState<SectionId>(isSection(page) ? page : 'providers');
  const tabs = useRef<HTMLDivElement>(null);

  const show = (section: SectionId) => {
    setOpen(section);
    scrollToTop();
  };
  // Links in a section to Settings itself, such as "Set up a model", open the section they mean.
  const navigate = (place: Place) => {
    if (place.screen !== 'settings') return leave(place);
    const section = isSection(place.page) ? place.page : 'providers';
    tabs.current
      ?.querySelector<HTMLElement>(`[data-tab=${section}]`)
      ?.focus({ preventScroll: true });
    show(section);
  };
  const move = (event: KeyboardEvent) => {
    const at = SECTIONS.indexOf(open);
    const forward = document.documentElement.dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
    const back = forward === 'ArrowRight' ? 'ArrowLeft' : 'ArrowRight';
    const steps: Record<string, number> = {
      ArrowDown: at + 1,
      [forward]: at + 1,
      ArrowUp: at - 1,
      [back]: at - 1,
      Home: 0,
      End: -1,
    };
    const step = steps[event.key];
    if (step === undefined || event.ctrlKey || event.metaKey || event.altKey) return;
    event.preventDefault();
    navigate({ screen: 'settings', page: SECTIONS.at(step % SECTIONS.length)! });
  };

  const sections: Record<SectionId, ReactNode> = {
    providers: (
      <Section id="providers" title={t('providers.title')}>
        <p className="mt-3">{t('providers.description')}</p>
        <OpenRouterSettings />
        <LocalSettings />
      </Section>
    ),
    models: <ModelSettings />,
    details: (
      <Section id="details" title={t('details.title')}>
        <p className="mt-3">{t('details.description')}</p>
        <ProviderNotice level={3} showPrivate={false} />
        <Button variant="outline" className="mt-4" onClick={() => navigate({ screen: 'details' })}>
          {t('details.open')}
        </Button>
      </Section>
    ),
    resumes: (
      <Section id="resumes" title={t('resumes.title')}>
        <p className="mt-3">{t('resumes.description')}</p>
        <ResumeLibrary item="h3" />
      </Section>
    ),
    letters: <LetterSettings />,
    queue: <QueueSettings />,
    agent: <AgentSettings />,
    voice: <VoiceSettings />,
    appearance: <AppearanceSettings />,
    language: <LanguageSettings />,
    documents: <DocumentSettings />,
    updates: <UpdateSettings />,
    email: <EmailSettings />,
    data: <DataSettings />,
  };

  return (
    <Screen name={t('title')} heading={t('title')} takeFocus={takeFocus}>
      <div className="mt-6 grid items-start gap-x-10 gap-y-8 @3xl:grid-cols-[13rem_minmax(0,1fr)]">
        <div
          ref={tabs}
          role="tablist"
          aria-label={t('title')}
          className="flex flex-wrap gap-1 @3xl:sticky @3xl:top-0 @3xl:flex-col @3xl:flex-nowrap @3xl:gap-0"
        >
          {SECTIONS.map((id) => (
            <button
              key={id}
              type="button"
              role="tab"
              id={`tab-${id}`}
              data-tab={id}
              aria-selected={id === open}
              aria-controls={`panel-${id}`}
              tabIndex={id === open ? 0 : -1}
              onClick={() => show(id)}
              onKeyDown={move}
              className={cn(
                'min-h-8 cursor-pointer rounded-md border-s-4 px-3 py-1 text-start font-semibold',
                id === open
                  ? 'border-primary bg-background text-foreground'
                  : 'border-transparent text-primary underline-offset-4 hover:underline',
              )}
            >
              {id === 'voice' ? tVoice('settings.title') : t(`${id}.title`)}
            </button>
          ))}
        </div>
        <NavigateContext value={navigate}>
          <div className="min-w-0">
            {SECTIONS.map((id) => (
              <div
                key={id}
                role="tabpanel"
                id={`panel-${id}`}
                aria-labelledby={`tab-${id}`}
                hidden={id !== open}
                className="@container *:mt-0"
              >
                {sections[id]}
              </div>
            ))}
          </div>
        </NavigateContext>
      </div>
    </Screen>
  );
}
