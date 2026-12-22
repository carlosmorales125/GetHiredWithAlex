import { RpcError } from '@shared/rpc';
import type { VoiceModeState, VoiceOffReason } from '@shared/voice-ipc';

type Listener = (state: VoiceModeState) => void;

/**
 * Whether Alex turns Voice mode on as it starts: only with the user's own "Start Alex with Voice
 * mode on", once the first-time notice was read, and only while the first setup is done and the
 * current User Agreement accepted (`setUp`), so a new agreement is asked again before listening.
 */
export const startsOn = (
  settings: { voice_start_on: boolean; voice_notice_seen: boolean },
  setUp: boolean,
): boolean => settings.voice_start_on && settings.voice_notice_seen && setUp;

/**
 * Whether Voice mode is on. In memory only, so it is off at every start (rule V-6).
 * `set` is the only way on, and it takes only the user.
 */
export class VoiceModeService {
  private state: VoiceModeState = { on: false, since: null, offReason: null };
  private readonly listeners = new Set<Listener>();

  constructor(private readonly now: () => number = Date.now) {}

  get(): VoiceModeState {
    return this.state;
  }

  set(on: boolean, by: 'user'): VoiceModeState {
    // The type allows only the user; this keeps a cast or bad data from turning it on.
    if (by !== 'user') return this.state;
    if (on) {
      if (!this.state.on) this.change({ on: true, since: this.now(), offReason: null });
    } else {
      this.turnOff('user');
    }
    return this.state;
  }

  turnOff(reason: VoiceOffReason): VoiceModeState {
    if (this.state.on) this.change({ on: false, since: null, offReason: reason });
    return this.state;
  }

  onChange(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private change(next: VoiceModeState): void {
    this.state = next;
    for (const listener of [...this.listeners]) listener(next);
  }
}

/** `voice:set`: only the main window's own button. */
export function voiceSetHandler<Event>(
  voice: Pick<VoiceModeService, 'set'>,
  isMainWindow: (event: Event) => boolean,
) {
  return ({ on }: { on: boolean }, event: Event): VoiceModeState => {
    if (!isMainWindow(event)) throw new RpcError('forbidden');
    return voice.set(on, 'user');
  };
}
