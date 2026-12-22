import { useEffect, useRef } from 'react';
import { useAppearance } from '@/lib/appearance';
import { play, speakSystem, type Playing } from './playback';
import { useVoiceUiShown } from './voice-mode-button';

/**
 * Plays Alex's spoken replies as main sends them, and tells main when each ended so Alex hears
 * requests again. Escape stops Alex speaking (and only that, the first time); Voice mode stays on.
 */
export function useSpokenReplies(): void {
  const shown = useVoiceUiShown();
  const { settings } = useAppearance();
  // The system voice chosen in Settings → Voice, read when a reply comes.
  const systemVoice = useRef<string | null>(null);
  const chosen = settings.tts_engine === 'system' ? settings.tts_voice : null;
  useEffect(() => {
    systemVoice.current = chosen;
  }, [chosen]);

  useEffect(() => {
    if (!shown) return;
    const { voice } = window.api;
    let current: { id: string; playing: Playing } | null = null;
    const start = (id: string, begin: (ended: () => void) => Playing) => {
      current?.playing.stop();
      const ended = () => {
        if (current?.id === id) current = null;
        voice.played(id);
      };
      current = { id, playing: begin(ended) };
    };
    const stop = (id?: string) => {
      if (!current || (id !== undefined && current.id !== id)) return;
      current.playing.stop();
    };
    const onEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || !current || event.defaultPrevented) return;
      event.preventDefault();
      event.stopPropagation();
      stop();
      void voice.stopSpeaking().catch(() => {});
    };
    window.addEventListener('keydown', onEscape, { capture: true });
    const unsubscribe = [
      voice.onPlay(({ id, samples, sampleRate }) =>
        start(id, (ended) => play(samples, sampleRate, ended)),
      ),
      voice.onSpeakSystem(({ id, text, lang, rate }) =>
        start(id, (ended) => speakSystem(text, lang, rate, ended, undefined, systemVoice.current)),
      ),
      voice.onStopSpeaking(({ id }) => stop(id)),
    ];
    return () => {
      window.removeEventListener('keydown', onEscape, { capture: true });
      for (const off of unsubscribe) off();
      stop();
    };
  }, [shown]);
}
