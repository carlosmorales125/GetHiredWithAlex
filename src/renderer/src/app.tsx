import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { RestartNotice } from '@/components/restart-notice';
import {
  useModelUpdates,
  useOpenRouterUpdates,
  useRunUpdates,
  useWorkerStatusUpdates,
} from '@/lib/queries';
import { cn } from '@/lib/utils';
import { About } from '@/routes/about';
import { Home } from '@/routes/home';
import { Settings } from '@/routes/settings';

const SCREENS = { home: Home, settings: Settings, about: About };
type ScreenName = keyof typeof SCREENS;

export function App() {
  const { t } = useTranslation();
  const [place, setPlace] = useState<{ screen: ScreenName; navigated: boolean }>({
    screen: 'home',
    navigated: false,
  });
  useWorkerStatusUpdates();
  useOpenRouterUpdates();
  useModelUpdates();
  useRunUpdates();

  const Current = SCREENS[place.screen];
  const links: [ScreenName, string][] = [
    ['home', t('nav.home')],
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
          <nav aria-label={t('nav.label')}>
            <ul className="flex flex-wrap gap-x-3">
              {links.map(([screen, label]) => (
                <li key={screen}>
                  <button
                    type="button"
                    aria-current={place.screen === screen ? 'page' : undefined}
                    onClick={() => setPlace({ screen, navigated: true })}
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
        </header>
        <main id="content" tabIndex={-1} className="flex flex-col gap-4 pb-10 outline-none">
          <RestartNotice />
          <Current key={place.screen} takeFocus={place.navigated} />
        </main>
      </div>
    </>
  );
}
