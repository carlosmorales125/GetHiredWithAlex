import { describe, expect, it, vi } from 'vitest';
import { createAudioRelay } from '../../src/main/voice/audio-relay';
import { VoiceModeService } from '../../src/main/voice/voice-mode';

function setup(shown = true, mode: 'hands_free' | 'hold_to_talk' = 'hands_free') {
  const main = { id: 1 };
  const voice = new VoiceModeService();
  const emit = vi.fn();
  const onMicStatus = vi.fn();
  const relay = createAudioRelay({
    isMainWindow: (sender) => sender === main,
    voice,
    voiceUiShown: () => shown,
    holdToTalk: () => mode === 'hold_to_talk',
    emit,
    onMicStatus,
  });
  return { main, voice, emit, relay, onMicStatus };
}

const frames = () => new Float32Array(1_600).fill(0.1);

describe('relayFrames', () => {
  it('drops frames while Voice mode is off', () => {
    const { main, emit, relay } = setup();
    relay.relayFrames(main, frames());
    expect(emit).not.toHaveBeenCalled();
  });

  it('drops frames while the voice interface is hidden, even with Voice mode on', () => {
    const { main, voice, emit, relay } = setup(false);
    voice.set(true, 'user');
    relay.relayFrames(main, frames());
    expect(emit).not.toHaveBeenCalled();
  });

  it('drops frames from any other page', () => {
    const { voice, emit, relay } = setup();
    voice.set(true, 'user');
    relay.relayFrames({ id: 2 }, frames());
    relay.relayFrames(null, frames());
    expect(emit).not.toHaveBeenCalled();
  });

  it("forwards the main window's frames while on, also while Alex speaks", () => {
    const { main, voice, emit, relay } = setup();
    voice.set(true, 'user');
    const samples = frames();
    relay.relayFrames(main, samples);
    expect(emit).toHaveBeenCalledWith('voice:frames', { samples });
    voice.set(false, 'user');
    relay.relayFrames(main, frames());
    expect(emit).toHaveBeenCalledTimes(1);
  });
});

describe('hold to talk', () => {
  it('relays frames only while the key or button is held', () => {
    const { main, voice, emit, relay } = setup(true, 'hold_to_talk');
    voice.set(true, 'user');
    relay.relayFrames(main, frames());
    expect(emit).not.toHaveBeenCalled();
    relay.ptt(main, true);
    relay.relayFrames(main, frames());
    expect(emit).toHaveBeenCalledTimes(1);
    relay.ptt(main, false);
    relay.relayFrames(main, frames());
    expect(emit).toHaveBeenCalledTimes(1);
  });

  it('takes the hold only from the main window, and forgets it when Voice mode goes off', () => {
    const { main, voice, emit, relay } = setup(true, 'hold_to_talk');
    voice.set(true, 'user');
    relay.ptt({ id: 2 }, true);
    relay.relayFrames(main, frames());
    expect(emit).not.toHaveBeenCalled();
    relay.ptt(main, true);
    voice.set(false, 'user');
    voice.set(true, 'user');
    relay.relayFrames(main, frames());
    expect(emit).not.toHaveBeenCalled();
  });

  it('a hold never relays while Voice mode is off', () => {
    const { main, emit, relay } = setup(true, 'hold_to_talk');
    relay.ptt(main, true);
    relay.relayFrames(main, frames());
    expect(emit).not.toHaveBeenCalled();
  });
});

describe('micStatus', () => {
  it('turns Voice mode off when the microphone is lost', () => {
    const { main, voice, relay } = setup();
    voice.set(true, 'user');
    relay.micStatus(main, 'open');
    expect(voice.get().on).toBe(true);
    relay.micStatus(main, 'lost');
    expect(voice.get()).toMatchObject({ on: false, offReason: 'mic_lost' });
  });

  it('never turns Voice mode on, and ignores other pages', () => {
    const { main, voice, relay } = setup();
    relay.micStatus(main, 'open');
    expect(voice.get().on).toBe(false);
    voice.set(true, 'user');
    relay.micStatus({ id: 2 }, 'lost');
    expect(voice.get().on).toBe(true);
  });

  it("passes the main window's other statuses on for the listening bar", () => {
    const { main, relay, onMicStatus } = setup();
    relay.micStatus(main, 'denied');
    relay.micStatus({ id: 2 }, 'no_device');
    relay.micStatus(main, 'lost');
    expect(onMicStatus.mock.calls).toEqual([['denied']]);
  });

  it('turns Voice mode off for a refused or missing microphone, after telling the bar', () => {
    for (const status of ['denied', 'restricted', 'no_device'] as const) {
      const { main, voice, relay, onMicStatus } = setup();
      voice.set(true, 'user');
      onMicStatus.mockImplementation(() => expect(voice.get().on).toBe(true));
      relay.micStatus(main, status);
      expect(onMicStatus).toHaveBeenCalledWith(status);
      expect(voice.get()).toMatchObject({ on: false, offReason: 'mic_lost' });
    }
  });
});

describe('a hold and the window', () => {
  function fakeWindow() {
    const page: Record<string, () => void> = {};
    const window: Record<string, () => void> = {};
    return {
      target: {
        webContents: {
          on: (event: string, listener: () => void) => (page[event] = listener),
        },
        once: (event: string, listener: () => void) => (window[event] = listener),
      },
      emitPage: (event: string) => page[event]?.(),
      emitWindow: (event: string) => window[event]?.(),
    };
  }

  for (const [what, end] of [
    ['reloads', (w: ReturnType<typeof fakeWindow>) => w.emitPage('did-start-loading')],
    ['crashes', (w: ReturnType<typeof fakeWindow>) => w.emitPage('render-process-gone')],
    ['closes', (w: ReturnType<typeof fakeWindow>) => w.emitWindow('closed')],
  ] as const) {
    it(`ends a hold when the main window's page ${what}`, () => {
      const { main, voice, emit, relay } = setup(true, 'hold_to_talk');
      const window = fakeWindow();
      relay.watch(window.target);
      voice.set(true, 'user');
      relay.ptt(main, true);
      relay.relayFrames(main, frames());
      expect(emit).toHaveBeenCalledTimes(1);
      end(window);
      relay.relayFrames(main, frames());
      expect(emit).toHaveBeenCalledTimes(1);
    });
  }
});
