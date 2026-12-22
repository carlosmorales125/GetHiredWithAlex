import type { MicStatus } from '@shared/voice-ipc';
import type { VoiceModeService } from './voice-mode';

interface Options<Sender> {
  /** The main window's page; nothing else may speak for the person. */
  isMainWindow: (sender: Sender | null) => boolean;
  voice: Pick<VoiceModeService, 'get' | 'turnOff'>;
  /** Until V5, only test builds show voice; with it hidden no audio goes anywhere. */
  voiceUiShown: () => boolean;
  /** Sends the frames on to the harness worker. */
  emit: (event: 'voice:frames', payload: { samples: Float32Array<ArrayBuffer> }) => void;
  /** The listening bar shows a refused or missing microphone. */
  onMicStatus?: (status: MicStatus) => void;
}

/**
 * Takes the microphone's frames from the main window and hands them to the worker. Frames from
 * anything else, or while Voice mode is off, never reach it (rule V-6). Muting while Alex speaks is
 * the worker's job, since it needs those frames to hear the person interrupt.
 */
export function createAudioRelay<Sender>({
  isMainWindow,
  voice,
  voiceUiShown,
  emit,
  onMicStatus,
}: Options<Sender>) {
  return {
    relayFrames(sender: Sender | null, samples: Float32Array<ArrayBuffer>): void {
      if (!isMainWindow(sender) || !voiceUiShown() || !voice.get().on) return;
      emit('voice:frames', { samples });
    },
    /** A lost microphone turns Voice mode off; nothing here ever turns it on. */
    micStatus(sender: Sender | null, status: MicStatus): void {
      if (!isMainWindow(sender)) return;
      if (status === 'lost') voice.turnOff('mic_lost');
      else onMicStatus?.(status);
    },
  };
}
