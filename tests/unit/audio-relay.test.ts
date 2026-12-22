import { describe, expect, it, vi } from 'vitest';
import { createAudioRelay } from '../../src/main/voice/audio-relay';
import { VoiceModeService } from '../../src/main/voice/voice-mode';

function setup(shown = true) {
  const main = { id: 1 };
  const voice = new VoiceModeService();
  const emit = vi.fn();
  const onMicStatus = vi.fn();
  const relay = createAudioRelay({
    isMainWindow: (sender) => sender === main,
    voice,
    voiceUiShown: () => shown,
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
});
