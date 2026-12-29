import { CircleCheck } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { EmailForm } from '@/components/email/email-form';
import { ONBOARDING_STEPS, type OnboardingStep } from '@shared/settings';
import { AddFiles } from '@/components/add-files';
import { CountrySelect } from '@/components/country-select';
import { PastLetters } from '@/components/letters/past-letters';
import { CountryNote } from '@/components/personal/country-note';
import { FromResume } from '@/components/personal/from-resume';
import { ResumeEditor } from '@/components/resumes/editor';
import { ResumeLibrary } from '@/components/resumes/library';
import { ProviderNotice } from '@/components/provider-notice';
import { Screen } from '@/components/screen';
import { InterfaceLanguage } from '@/components/settings/appearance-settings';
import { ProblemText } from '@/components/settings/fields';
import { LocalSettings } from '@/components/settings/local-settings';
import { OpenRouterSettings } from '@/components/settings/openrouter-settings';
import { Button } from '@/components/ui/button';
import { availableLanguages } from '@/i18n';
import { NavigateContext } from '@/lib/navigation';
import { useModels, useResumes, useSaveSettings } from '@/lib/queries';
import { scrollToTop } from '@/lib/scrolling';

function Welcome() {
  const { t } = useTranslation('onboarding');
  return (
    <>
      <p className="mt-3 text-lg">{t('welcome.lead')}</p>
      {availableLanguages.length > 1 && <InterfaceLanguage />}
      <ul className="mt-5 list-disc space-y-2 ps-6">
        <li>{t('welcome.free')}</li>
        <li>{t('welcome.private')}</li>
        <li>{t('welcome.truthful')}</li>
      </ul>
      <p className="mt-5">{t('welcome.next')}</p>
    </>
  );
}

function ChooseAi() {
  const { t } = useTranslation('onboarding');
  return (
    <>
      <p className="mt-3">{t('ai.lead')}</p>
      <OpenRouterSettings />
      <LocalSettings />
      <ProviderNotice level={3} />
    </>
  );
}

function AddResumes() {
  const { t } = useTranslation('onboarding');
  return (
    <>
      <p className="mt-3">{t('resumes.lead')}</p>
      <ResumeLibrary item="h3" />
    </>
  );
}

function useProgress() {
  const overview = useModels().data;
  const resumes = useResumes().data;
  if (!overview || !resumes) return null;
  return { model: overview.tasks.resume.ref !== null, resumes: resumes.length };
}

function Done({ children }: { children: ReactNode }) {
  return (
    <p className="mt-3 flex items-start gap-2">
      <CircleCheck aria-hidden className="mt-1 size-4 shrink-0 text-success" />
      <span>{children}</span>
    </p>
  );
}

function Ready() {
  const { t } = useTranslation('onboarding');
  const progress = useProgress();
  if (!progress) return null;
  return (
    <>
      {progress.model ? (
        <Done>{t('ready.model')}</Done>
      ) : (
        <div className="mt-3">
          <ProblemText>{t('ready.noModel')}</ProblemText>
        </div>
      )}
      {progress.resumes > 0 ? (
        <Done>{t('ready.resumes', { count: progress.resumes })}</Done>
      ) : (
        <div className="mt-3">
          <ProblemText>{t('ready.noResume')}</ProblemText>
        </div>
      )}
      {progress.resumes > 0 && <p className="mt-5">{t('ready.next')}</p>}
    </>
  );
}

function AddLetters() {
  const { t } = useTranslation('onboarding');
  return (
    <>
      <p className="mt-3">{t('letters.lead')}</p>
      <AddFiles kind="letters" />
      <PastLetters />
    </>
  );
}

function AddDetails() {
  const { t } = useTranslation('onboarding');
  return (
    <>
      <p className="mt-3">{t('details.lead')}</p>
      <CountrySelect />
      <CountryNote />
      <FromResume />
    </>
  );
}

function ShareEmail({ onSkip }: { onSkip: () => void }) {
  const { t } = useTranslation('onboarding');
  return (
    <>
      <p className="mt-3">{t('email.lead')}</p>
      <p className="mt-2">{t('email.skipHint')}</p>
      <EmailForm onSkip={onSkip} />
    </>
  );
}

const STEPS = {
  welcome: Welcome,
  ai: ChooseAi,
  resumes: AddResumes,
  letters: AddLetters,
  details: AddDetails,
  email: ShareEmail,
  ready: Ready,
};

/** The first start. Where the user is gets saved, so closing Alex halfway loses nothing. */
export function Onboarding({ step, onDone }: { step: OnboardingStep; onDone: () => void }) {
  const { t } = useTranslation('onboarding');
  const save = useSaveSettings();
  const progress = useProgress();
  const heading = useRef<HTMLHeadingElement>(null);
  const shown = useRef(step);
  const [resume, setResume] = useState<string | null>(null);
  const index = ONBOARDING_STEPS.indexOf(step);

  useEffect(() => {
    if (shown.current === step) return;
    shown.current = step;
    scrollToTop();
    heading.current?.focus({ preventScroll: true });
  }, [step]);

  const wasEditing = useRef(false);
  useEffect(() => {
    // The button that led back here is gone.
    if (wasEditing.current && resume === null) heading.current?.focus();
    wasEditing.current = resume !== null;
  }, [resume]);

  const go = (onboarding: OnboardingStep) => save.mutate({ onboarding });
  const finish = () => {
    // First, because this screen can be gone before the save reports back.
    onDone();
    save.mutate({ onboarding: 'done' });
  };
  const next = ONBOARDING_STEPS[index + 1];
  const previous = ONBOARDING_STEPS[index - 1];
  const Content = STEPS[step];
  const missing = step === 'ready' && progress && (!progress.model || progress.resumes === 0);

  return (
    <NavigateContext
      value={(place) => {
        // The parts shown here link to screens that don't exist yet during setup.
        setResume(place.resume ?? null);
        if (place.screen === 'settings') go('ai');
      }}
    >
      {resume ? (
        <ResumeEditor id={resume} takeFocus />
      ) : (
        <Screen name={t('title')} heading={t('title')} takeFocus={false}>
          <p className="mt-2 text-muted-foreground">
            {t('step', { number: index + 1, total: ONBOARDING_STEPS.length })}
          </p>
          <div data-step={step}>
            <h2 ref={heading} tabIndex={-1} className="mt-6 text-2xl font-bold outline-none">
              {missing ? t('ready.titleMissing') : t(`${step}.title`)}
            </h2>
            <Content
              onSkip={() => {
                // Skipping sends nothing; it is only remembered.
                void window.api.email.skip();
                go('ready');
              }}
            />
          </div>
          <div className="mt-10 flex flex-wrap gap-3 border-t border-border pt-6">
            {previous && (
              <Button variant="outline" onClick={() => go(previous)}>
                {t('back')}
              </Button>
            )}
            <Button onClick={() => (next ? go(next) : finish())}>
              {next ? t('continue') : t('finish')}
            </Button>
            {next && (
              <Button variant="link" className="ms-auto" onClick={finish}>
                {t('skip')}
              </Button>
            )}
          </div>
          {save.isError && (
            <div className="mt-3" role="alert">
              <ProblemText>{t('saveError')}</ProblemText>
            </div>
          )}
        </Screen>
      )}
    </NavigateContext>
  );
}
