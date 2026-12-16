import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ApplicationNews } from '@/components/applications/news';
import { JobNews } from '@/components/jobs/news';
import { ResumeNews } from '@/components/resumes/news';
import { OfflineNote } from '@/components/offline-note';
import { RestartNotice } from '@/components/restart-notice';
import { ScreenBoundary } from '@/components/screen-boundary';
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
} from '@/lib/queries';
import { useAppearance } from '@/lib/appearance';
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

  const navigate = useCallback((next: Place) => setPlace({ ...next, navigated: true }), []);
  // A click on a notification.
  useEffect(() => window.api.queue.onOpen(({ screen }) => navigate({ screen })), [navigate]);

  const { onboarding } = useAppearance().settings;
  const inSetup = onboarding !== 'done';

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
      <div className="mx-auto flex min-h-dvh max-w-6xl flex-col px-6 sm:px-10">
        <header className="flex flex-wrap items-baseline gap-x-10 gap-y-2 py-6">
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
        </header>
        <main id="content" tabIndex={-1} className="flex flex-col gap-4 pb-10 outline-none">
          <OfflineNote />
          <UpdateBanner />
          <ResumeNews />
          <JobNews />
          <ApplicationNews />
          <RestartNotice />
          {/* A new place starts with a fresh boundary, so a broken screen doesn't follow the user. */}
          <ScreenBoundary
            key={`${inSetup ? 'setup' : place.screen} ${place.resume ?? place.job ?? place.application ?? place.page ?? ''}`}
            onHome={() => navigate({ screen: 'home' })}
          >
            {inSetup ? (
              <Onboarding step={onboarding} onDone={() => navigate({ screen: 'resumes' })} />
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
      </div>
    </>
  );
}
