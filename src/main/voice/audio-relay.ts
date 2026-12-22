import type { MicStatus } from '@shared/voice-ipc';
import type { VoiceModeService } from './voice-mode';

interface Options<Sender> {
  /** The main window's page; nothing else may speak for the person. */
  isMainWindow: (sender: Sender | null) => boolean;
  voice: Pick<VoiceModeService, 'get' | 'turnOff' | 'onChange'>;
  /** Until V5, only test builds show voice; with it hidden no audio goes anywhere. */
  voiceUiShown: () => boolean;
  /** `listen_mode: 'hold_to_talk'`: frames go on only while the person holds the key or button. */
  holdToTalk?: () => boolean;
  /** Sends the frames on to the harness worker. */
  emit: (event: 'voice:frames', payload: { samples: Float32Array<ArrayBuffer> }) => void;
  /** The listening bar shows a refused or missing microphone. */
  onMicStatus?: (status: MicStatus) => void;
}

/** The main window, as far as a hold needs it. */
interface HoldWindow {
  webContents: {
    on(event: 'did-start-loading' | 'render-process-gone', listener: () => void): unknown;
  };
  once(event: 'closed', listener: () => void): unknown;
}

/** Statuses that mean Alex can't hear: Voice mode goes off rather than say "listening". */
const NO_MICROPHONE = new Set<MicStatus>(['denied', 'restricted', 'no_device', 'lost']);

/**
 * Takes the microphone's frames from the main window and hands them to the worker. Frames from
 * anything else, or while Voice mode is off, never reach it (rule V-6); in hold-to-talk, nor while
 * nothing is held. Muting while Alex speaks is the worker's job, since it needs those frames to
 * hear the person interrupt.
 */
export function createAudioRelay<Sender>({
  isMainWindow,
  voice,
  voiceUiShown,
  holdToTalk = () => false,
  emit,
  onMicStatus,
}: Options<Sender>) {
  let held = false;
  const release = () => {
    held = false;
  };
  // A hold ends with Voice mode: it never carries over into the next time it is on.
  voice.onChange(() => release());
  return {
    /**
     * A page that reloads, crashes or closes never says the key went up: the hold ends with it, so
     * Alex doesn't go on hearing in hold-to-talk.
     */
    watch(window: HoldWindow): void {
      window.webContents.on('did-start-loading', release);
      window.webContents.on('render-process-gone', release);
      window.once('closed', release);
    },
    relayFrames(sender: Sender | null, samples: Float32Array<ArrayBuffer>): void {
      if (!isMainWindow(sender) || !voiceUiShown() || !voice.get().on) return;
      if (holdToTalk() && !held) return;
      emit('voice:frames', { samples });
    },
    /** The hold-to-talk key or button went down or up in the main window. */
    ptt(sender: Sender | null, down: boolean): void {
      if (!isMainWindow(sender)) return;
      held = down && voice.get().on;
    },
    /**
     * A refused, missing or lost microphone turns Voice mode off (`mic_lost`), after the bar was
     * told which, so its note can say how to allow the microphone. Nothing here turns it on.
     */
    micStatus(sender: Sender | null, status: MicStatus): void {
      if (!isMainWindow(sender)) return;
      if (status !== 'lost') onMicStatus?.(status);
      if (NO_MICROPHONE.has(status)) voice.turnOff('mic_lost');
    },
  };
}
