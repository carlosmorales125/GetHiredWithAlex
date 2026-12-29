import { useCallback, useEffect, useRef, useState } from 'react';
import { ScreenContextProvider } from '@/features/voice/screen-context';
import { useTranslation } from 'react-i18next';
import { ApplicationNews } from '@/components/applications/news';
import { JobNews } from '@/components/jobs/news';
import { ResumeNews } from '@/components/resumes/news';
import { AlexPanel, AskAlexButton } from '@/features/voice/alex-panel';
import { onPanelRequest } from '@/features/voice/panel-requests';
import { VoiceModeButton } from '@/features/voice/voice-mode-button';
import { ListeningBar } from '@/features/voice/listening-bar';
import { listenForReviewRequests } from '@/features/voice/review-requests';
import { useVoiceMode } from '@/features/voice/use-voice-mode';
import { useMicrophone } from '@/features/voice/use-microphone';
import { useSpokenReplies } from '@/features/voice/use-spoken-replies';
import { OfflineNote } from '@/components/offline-note';
import { RestartNotice } from '@/components/restart-notice';
import { ScreenBoundary } from '@/components/screen-boundary';
import { PrivacyNotice } from '@/components/legal/privacy-notice';
import { TermsGate } from '@/components/legal/terms-gate';
import { SupportBanner, SupportLink } from '@/components/support/support';
import {
  useApplicationUpdates,
  useJobUpdates,
  useModelUpdates,
  useOpenRouterUpdates,
  useLetterUpdates,
  usePersonalUpdates,
  useAnswerUpdates,
  useResumeUpdates,
  useQueueUpdates,
  useUpdateUpdates,
  useRunUpdates,
  useWorkerStatusUpdates,
  useLegalStatus,
} from '@/lib/queries';
import { useAppearance } from '@/lib/appearance';
import { useScrollKeys } from '@/lib/scrolling';
import { NavigateContext, type Place, type ScreenName } from '@/lib/navigation';
import { cn } from '@/lib/utils';
import { About } from '@/routes/about';
import { Details } from '@/routes/details';
import { History } from '@/routes/history';
import { Home } from '@/routes/home';
import { Jobs } from '@/routes/jobs';
import { Onboarding } from '@/routes/onboarding';
import { Resumes } from '@/routes/resumes';
import { Settings } from '@/routes/settings';
import { UpdateBanner } from '@/components/settings/update-settings';

const SCREENS = {
  home: Home,
  jobs: Jobs,
  history: History,
  resumes: Resumes,
  details: Details,
  settings: Settings,
  about: About,
};

export function App() {
  const { t } = useTranslation();
  const [place, setPlace] = useState<Place & { navigated: boolean }>({
    screen: 'home',
    navigated: false,
  });
  useWorkerStatusUpdates();
  useOpenRouterUpdates();
  useModelUpdates();
  useRunUpdates();
  useQueueUpdates();
  useUpdateUpdates();
  useResumeUpdates();
  useLetterUpdates();
  usePersonalUpdates();
  useAnswerUpdates();
  useJobUpdates();
  useApplicationUpdates();
  // Open exactly while Voice mode is on.
  useMicrophone();
  useScrollKeys();
  // Alex's spoken replies.
  useSpokenReplies();

  const navigate = useCallback((next: Place) => setPlace({ ...next, navigated: true }), []);
  const voiceOn = useVoiceMode().on;
  const [asking, setAsking] = useState(false);
  const askButton = useRef<HTMLButtonElement>(null);
  const closePanel = useCallback(() => {
    setAsking(false);
    askButton.current?.focus();
  }, []);
  // What a request asks of the review: save the typing now, or show what changed.
  useEffect(() => listenForReviewRequests(), []);
  // Filling a form together: the panel opens beside it, to tell Alex what to fill.
  useEffect(() => onPanelRequest(() => setAsking(true)), []);
  // A click on a notification, or a request to Alex.
  useEffect(
    () =>
      window.api.queue.onOpen(({ screen, application }) =>
        navigate(application ? { screen, application } : { screen }),
      ),
    [navigate],
  );

  const {
    onboarding,
    legal_accepted: accepted,
    privacy_seen: privacySeen,
  } = useAppearance().settings;
  const legal = useLegalStatus().data;
  // Nothing of Alex until the current User Agreement is accepted.
  const needsTerms = !legal || accepted?.version !== legal.terms;
  const inSetup = needsTerms || onboarding !== 'done';
  // After the User Agreement, focus goes to the screen that took its place, as after navigating.
  // Only a User Agreement that was on screen counts, not the moment its versions load.
  const showsTerms = Boolean(legal) && needsTerms;
  const wasGate = useRef(showsTerms);
  useEffect(() => {
    if (wasGate.current && !showsTerms) {
      document.querySelector<HTMLElement>('main h1')?.focus();
    }
    wasGate.current = showsTerms;
  }, [showsTerms]);

  const Current = SCREENS[place.screen];
  const links: [ScreenName, string][] = [
    ['home', t('nav.home')],
    ['jobs', t('nav.jobs')],
    ['history', t('nav.history')],
    ['resumes', t('nav.resumes')],
    ['details', t('nav.details')],
    ['settings', t('nav.settings')],
    ['about', t('nav.about')],
  ];

  return (
    <>
      <a
        href="#content"
        className="sr-only rounded-md bg-card px-4 py-2 font-semibold text-primary focus:not-sr-only focus:absolute focus:start-4 focus:top-3 focus:z-10"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById('content')?.focus();
        }}
      >
        {t('skipToContent')}
      </a>
      {/* The top bar and the support link frame the screen, and only what is between them scrolls. At
          large text in a small window (see `framed`) they would leave no room, so all of it does. */}
      <div className="frame h-dvh">
        <div
          data-scroller="all"
          className="relative flex h-full flex-col overflow-y-auto framed:overflow-hidden"
        >
          <header
            data-frame
            className="flex shrink-0 flex-wrap items-baseline gap-x-10 gap-y-2 border-b border-border px-6 py-4 sm:px-10"
          >
            <span className="text-2xl font-extrabold">{t('appName')}</span>
            {!inSetup && (
              <nav aria-label={t('nav.label')}>
                <ul className="flex flex-wrap gap-x-3 gap-y-2">
                  {links.map(([screen, label]) => (
                    <li key={screen}>
                      <button
                        type="button"
                        aria-current={place.screen === screen ? 'page' : undefined}
                        onClick={() => navigate({ screen })}
                        className={cn(
                          'min-h-8 cursor-pointer px-2 font-semibold',
                          place.screen === screen
                            ? 'highlighter'
                            : 'text-foreground underline-offset-4 hover:underline',
                        )}
                      >
                        {label}
                      </button>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
            {/* At the logical end of the bar. Shown while on, wherever the person is (rule V-7). */}
            {(!inSetup || voiceOn) && (
              <div className="ms-auto flex flex-wrap items-center gap-3 self-center">
                {!inSetup && (
                  <AskAlexButton
                    ref={askButton}
                    open={asking}
                    onToggle={() => setAsking((open) => !open)}
                  />
                )}
                <VoiceModeButton />
              </div>
            )}
          </header>
          {/* Under the top bar on every screen while Voice mode is on. */}
          <div data-frame className="relative shrink-0 px-6 sm:px-10">
            <ListeningBar panelOpen={!inSetup && asking} />
          </div>
          {/* The screen and the Alex panel read the same screen context. */}
          <ScreenContextProvider screen={place.screen} active={!inSetup}>
            <div
              data-scroller="content"
              className="relative shrink-0 grow px-6 pt-6 sm:px-10 framed:min-h-0 framed:shrink framed:basis-0 framed:overflow-y-auto framed:[container-type:size]"
            >
              <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
                <main
                  id="content"
                  tabIndex={-1}
                  className="flex min-w-0 flex-1 flex-col gap-4 pb-10 outline-none"
                >
                  <OfflineNote />
                  {!inSetup && legal && privacySeen !== legal.privacy && (
                    <NavigateContext value={navigate}>
                      <PrivacyNotice />
                    </NavigateContext>
                  )}
                  {!inSetup && <SupportBanner />}
                  <UpdateBanner />
                  <ResumeNews />
                  <JobNews />
                  <ApplicationNews />
                  <RestartNotice />
                  {/* A new place starts with a fresh boundary, so a broken screen doesn't follow the user. */}
                  <ScreenBoundary
                    key={`${needsTerms ? 'terms' : inSetup ? 'setup' : place.screen} ${place.resume ?? place.job ?? place.application ?? place.page ?? ''}`}
                    onHome={() => navigate({ screen: 'home' })}
                  >
                    {needsTerms ? (
                      legal && (
                        <TermsGate
                          version={legal.terms}
                          summary={legal.termsSummary}
                          again={accepted !== null}
                        />
                      )
                    ) : onboarding !== 'done' ? (
                      <Onboarding
                        step={onboarding}
                        onDone={() => navigate({ screen: 'resumes' })}
                      />
                    ) : (
                      <NavigateContext value={navigate}>
                        <Current
                          page={place.page}
                          takeFocus={place.navigated}
                          resume={place.resume}
                          job={place.job}
                          application={place.application}
                        />
                      </NavigateContext>
                    )}
                  </ScreenBoundary>
                </main>
                {!inSetup && asking && <AlexPanel onClose={closePanel} />}
              </div>
            </div>
          </ScreenContextProvider>
          {!inSetup && (
            <footer data-frame className="shrink-0 border-t border-border px-6 py-3 sm:px-10">
              <SupportLink />
            </footer>
          )}
        </div>
      </div>
    </>
  );
}
