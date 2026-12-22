import { RpcError } from '@shared/rpc';
import type { VoiceModeState, VoiceOffReason } from '@shared/voice-ipc';

type Listener = (state: VoiceModeState) => void;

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

/**
 * `voice:set`: only the main window's own button, and only while the voice interface shows, since
 * with it hidden nothing would show that Voice mode is on (rule V-7).
 */
export function voiceSetHandler<Event>(
  voice: Pick<VoiceModeService, 'set'>,
  isMainWindow: (event: Event) => boolean,
  shown: boolean,
) {
  return ({ on }: { on: boolean }, event: Event): VoiceModeState => {
    if (!isMainWindow(event) || !shown) throw new RpcError('forbidden');
    return voice.set(on, 'user');
  };
}
