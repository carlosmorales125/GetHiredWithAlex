import { useEffect } from 'react';
import { useAppearance } from '@/lib/appearance';
import workletUrl from './capture.worklet.ts?worker&url';
import { feeding } from './feed-audio';
import {
  defaultMicrophoneDeps,
  deviceGone,
  micProblem,
  openMicrophone,
  type Microphone,
} from './microphone';
import { useVoiceUiShown } from './voice-mode-button';
import { useVoiceMode } from './use-voice-mode';

/** The microphone's level, for the listening bar (Task 7). */
type LevelListener = (level: number) => void;
const levelListeners = new Set<LevelListener>();
export function onMicLevel(listener: LevelListener): () => void {
  levelListeners.add(listener);
  return () => void levelListeners.delete(listener);
}

/**
 * Keeps the microphone open exactly while Voice mode is on and the voice interface shows, and
 * closed otherwise (rule V-6). Frames go to main, which drops them unless Voice mode is on.
 */
export function useMicrophone(): void {
  const { on } = useVoiceMode();
  const shown = useVoiceUiShown();
  const deviceId = useAppearance().settings.mic_device_id;

  useEffect(() => {
    if (!on || !shown) return;
    let stopped = false;
    let mic: Microphone | null = null;
    const report = (status: Parameters<typeof window.api.voice.micStatus>[0]) => {
      if (!stopped) void window.api.voice.micStatus(status).catch(() => {});
    };
    const open = (device: string | null) =>
      openMicrophone(
        {
          deviceId: device,
          onFrames: (samples) => {
            // A test feeding audio stands in for the microphone until it ends.
            if (window.api.testHooks && feeding()) return;
            window.api.voice.sendFrames(samples);
          },
          onLevel: (level) => levelListeners.forEach((listener) => listener(level)),
          onLost: () => report('lost'),
        },
        defaultMicrophoneDeps(workletUrl),
      );

    void (async () => {
      // Main refused or is restarting: not the person's setting, so nothing to tell them.
      const access = await window.api.voice.micAccess().catch(() => null);
      if (stopped || !access) return;
      if (!access.ok) return report(access.problem);
      try {
        mic = await open(deviceId);
      } catch (error) {
        // The device from Settings is gone: the system's default, once.
        if (deviceId === null || !deviceGone(error) || stopped) {
          return report(micProblem(error));
        }
        try {
          mic = await open(null);
        } catch (again) {
          return report(micProblem(again));
        }
      }
      if (stopped) return mic.close();
      report('open');
    })();

    return () => {
      stopped = true;
      mic?.close();
    };
  }, [on, shown, deviceId]);
}
