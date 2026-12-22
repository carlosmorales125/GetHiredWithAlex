import type { VoiceModeService } from './voice-mode';

/** Something that tells of events by name, as Electron's `powerMonitor` and `app` do. */
interface Emitter {
  on(event: string, listener: () => void): unknown;
  off(event: string, listener: () => void): unknown;
}

export interface AutoOffOptions {
  voiceMode: Pick<VoiceModeService, 'get' | 'turnOff' | 'onChange'>;
  /** Electron's `powerMonitor`: `suspend`, `lock-screen` and `shutdown` (macOS and Linux). */
  powerMonitor: Emitter;
  /** Electron's `app`: `before-quit`. */
  app: Emitter;
  now: () => number;
  setTimer: (ms: number, run: () => void) => () => void;
  /** `voice_idle_timeout_min`: minutes of silence before Voice mode goes off; null never. */
  idleMinutes: () => number | null;
}

/**
 * Turns Voice mode off when the computer sleeps, locks or shuts down, when Alex quits, and after the chosen
 * minutes without speech. It only ever turns Voice mode off (rule V-6): it has no way to turn it
 * on, and nothing here turns it on again after sleep, unlocking or a restart.
 */
export function createAutoOff(options: AutoOffOptions) {
  const { voiceMode, powerMonitor, app, now, setTimer, idleMinutes } = options;
  let lastSpeech = 0;
  let cancel: (() => void) | null = null;

  const stopTimer = () => {
    cancel?.();
    cancel = null;
  };
  /** Starts the count of silence again from the last speech, with the current setting. */
  const schedule = () => {
    stopTimer();
    const minutes = idleMinutes();
    if (!voiceMode.get().on || minutes === null) return;
    const left = lastSpeech + minutes * 60_000 - now();
    if (left <= 0) {
      voiceMode.turnOff('idle');
      return;
    }
    cancel = setTimer(left, () => {
      cancel = null;
      voiceMode.turnOff('idle');
    });
  };

  const sleep = () => voiceMode.turnOff('sleep');
  const lock = () => voiceMode.turnOff('lock');
  const quit = () => voiceMode.turnOff('quit');
  powerMonitor.on('suspend', sleep);
  powerMonitor.on('shutdown', quit);
  powerMonitor.on('lock-screen', lock);
  app.on('before-quit', quit);
  const stopFollowing = voiceMode.onChange((state) => {
    if (state.on) {
      lastSpeech = now();
      schedule();
    } else stopTimer();
  });

  return {
    /** The worker heard speech start (`voice:activity`): the count of silence starts again. */
    activity({ speaking }: { speaking: boolean }): void {
      if (!speaking || !voiceMode.get().on) return;
      lastSpeech = now();
      schedule();
    },
    /** The idle minutes may have changed. */
    settingsChanged(): void {
      schedule();
    },
    dispose(): void {
      stopTimer();
      stopFollowing();
      powerMonitor.off('suspend', sleep);
      powerMonitor.off('lock-screen', lock);
      powerMonitor.off('shutdown', quit);
      app.off('before-quit', quit);
    },
  };
}
