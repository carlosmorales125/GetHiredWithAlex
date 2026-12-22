import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '@/app';
import { startI18n } from '@/i18n';
import { AnnouncerProvider } from '@/lib/announcer';
import { defaultFeedDeps, feedAudio, type FeedInput } from '@/features/voice/feed-audio';
import { liveAudioTracks } from '@/features/voice/microphone';
import { AppearanceProvider, applyAppearance } from '@/lib/appearance';
import './styles/index.css';

const { initialAppearance } = window.api;
applyAppearance(initialAppearance);
// End-to-end tests check that the microphone is closed whenever Voice mode is off, and feed
// audio through the microphone's own path where the system gives them none.
if (window.api.testHooks) {
  Object.assign(window, {
    __alexAudioTracks: liveAudioTracks,
    __alexFeedAudio: (input: FeedInput) =>
      feedAudio(
        input,
        defaultFeedDeps((samples) => window.api.voice.sendFrames(samples)),
      ),
  });
}

const queryClient = new QueryClient({
  defaultOptions: {
    // Data comes from this computer: no retries, and it works offline.
    queries: { retry: false, networkMode: 'always', staleTime: Infinity },
    mutations: { networkMode: 'always' },
  },
});

void startI18n(initialAppearance.language).then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <AnnouncerProvider>
          <AppearanceProvider>
            <App />
          </AppearanceProvider>
        </AnnouncerProvider>
      </QueryClientProvider>
    </StrictMode>,
  );
});
