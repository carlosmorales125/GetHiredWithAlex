import { describe, expect, it, vi } from 'vitest';
import {
  play,
  safeSamples,
  speakSystem,
  type PlaybackDeps,
  onDevice,
  VOICES_WAIT_MS,
} from '../../src/renderer/src/features/voice/playback';

function fakes() {
  const copied: Float32Array[] = [];
  const source = {
    buffer: null as unknown,
    onended: null as (() => void) | null,
    connect: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
  };
  const context = {
    destination: {},
    createBuffer: vi.fn((_channels: number, length: number, sampleRate: number) => ({
      length,
      sampleRate,
      copyToChannel: (samples: Float32Array) => copied.push(samples),
    })),
    createBufferSource: vi.fn(() => source),
    close: vi.fn(() => Promise.resolve()),
  };
  const utterances: Record<string, unknown>[] = [];
  const synth = { speak: vi.fn(), cancel: vi.fn() };
  const deps = {
    createContext: () => context,
    synth,
    utterance: (text: string) => {
      const utterance: Record<string, unknown> = { text };
      utterances.push(utterance);
      return utterance;
    },
  } as unknown as PlaybackDeps;
  return { deps, source, context, copied, synth, utterances };
}

describe('playback', () => {
  it('keeps samples within what 16-bit output plays', () => {
    expect([...safeSamples(Float32Array.from([0.5, 2, -3, Number.NaN, Infinity]))]).toEqual([
      0.5, 1, -1, 0, 0,
    ]);
  });

  it('plays samples at their rate, and says once when they ended', () => {
    const { deps, source, context, copied } = fakes();
    const onEnd = vi.fn();
    play(Float32Array.from([0.1, 1.5]), 22_050, onEnd, deps);
    expect(context.createBuffer).toHaveBeenCalledWith(1, 2, 22_050);
    expect([...copied[0]!]).toEqual([Math.fround(0.1), 1]);
    expect(source.start).toHaveBeenCalled();
    source.onended?.();
    source.onended?.();
    expect(onEnd).toHaveBeenCalledTimes(1);
    expect(context.close).toHaveBeenCalled();
  });

  it('stops playing at once', () => {
    const { deps, source } = fakes();
    const onEnd = vi.fn();
    const playing = play(new Float32Array(10), 16_000, onEnd, deps);
    playing.stop();
    playing.stop();
    expect(source.stop).toHaveBeenCalledTimes(1);
    expect(onEnd).toHaveBeenCalledTimes(1);
  });

  it('ends at once for a rate no buffer takes', async () => {
    const { deps, context } = fakes();
    const onEnd = vi.fn();
    play(new Float32Array(10), 10, onEnd, deps);
    await Promise.resolve();
    expect(onEnd).toHaveBeenCalledTimes(1);
    expect(context.createBuffer).not.toHaveBeenCalled();
  });

  it("speaks with the system's voice in the language and at the rate given", () => {
    const { deps, synth, utterances } = fakes();
    const onEnd = vi.fn();
    const voices = [
      { voiceURI: 'pt-1', lang: 'pt-BR', localService: true },
    ] as SpeechSynthesisVoice[];
    const withVoices = { ...deps, synth: { ...synth, getVoices: () => voices } };
    const speaking = speakSystem('Done.', 'pt-BR', 1.25, onEnd, withVoices);
    expect(synth.speak).toHaveBeenCalledTimes(1);
    expect(utterances[0]).toMatchObject({ text: 'Done.', lang: 'pt-BR', rate: 1.25 });
    speaking.stop();
    expect(synth.cancel).toHaveBeenCalled();
    expect(onEnd).toHaveBeenCalledTimes(1);
  });

  it('speaks with the system voice chosen in Settings for the language, else its first voice', () => {
    const { deps, synth, utterances } = fakes();
    const voices = [
      { voiceURI: 'fr-1', lang: 'fr-FR', localService: true },
      { voiceURI: 'en-1', lang: 'en-US', localService: true },
      { voiceURI: 'en-2', lang: 'en_GB', localService: true },
    ] as SpeechSynthesisVoice[];
    const withVoices = { ...deps, synth: { ...synth, getVoices: () => voices } };
    speakSystem('Done.', 'en-US', 1, vi.fn(), withVoices, 'en-2');
    expect(utterances[0]!.voice).toBe(voices[2]);
    // "Voice 1": the language's first voice, as Settings lists it.
    speakSystem('Done.', 'en-US', 1, vi.fn(), withVoices, null);
    expect(utterances[1]!.voice).toBe(voices[1]);
    speakSystem('Done.', 'en-US', 1, vi.fn(), withVoices, 'gone');
    expect(utterances[2]!.voice).toBe(voices[1]);
    // A voice chosen for another language is never used for this one.
    speakSystem('Done.', 'en-US', 1, vi.fn(), withVoices, 'fr-1');
    expect(utterances[3]!.voice).toBe(voices[1]);
    // No voice for the language: nothing is spoken, never the system's default voice.
    speakSystem('Fertig.', 'de-DE', 1, vi.fn(), withVoices, 'fr-1');
    expect(utterances).toHaveLength(4);
    expect(synth.speak).toHaveBeenCalledTimes(4);
  });

  it('waits for the voice list when it is empty, then speaks with an on-device voice', async () => {
    const { deps, synth, utterances } = fakes();
    let voices: SpeechSynthesisVoice[] = [];
    let changed: (() => void) | null = null;
    const timers: (() => void)[] = [];
    const withVoices = {
      ...deps,
      synth: {
        ...synth,
        getVoices: () => voices,
        addEventListener: (_: string, listener: () => void) => (changed = listener),
        removeEventListener: vi.fn(),
      } as unknown as PlaybackDeps['synth'],
      wait: (_ms: number, run: () => void) => {
        timers.push(run);
        return () => timers.splice(timers.indexOf(run), 1);
      },
    };
    const onEnd = vi.fn();
    speakSystem('Done.', 'en-US', 1, onEnd, withVoices);
    expect(synth.speak).not.toHaveBeenCalled();
    voices = [{ voiceURI: 'en-1', lang: 'en-US', localService: true } as SpeechSynthesisVoice];
    changed!();
    expect(synth.speak).toHaveBeenCalledTimes(1);
    expect(utterances[0]!.voice).toBe(voices[0]);
    // The timer was cancelled: it can't end the reply that is being spoken.
    expect(timers).toHaveLength(0);
    await Promise.resolve();
    expect(onEnd).not.toHaveBeenCalled();
  });

  it('stays text only when no voice is listed in time', async () => {
    const { deps, synth } = fakes();
    const timers: { ms: number; run: () => void }[] = [];
    const withVoices = {
      ...deps,
      synth: { ...synth, getVoices: () => [] as SpeechSynthesisVoice[] },
      wait: (ms: number, run: () => void) => {
        timers.push({ ms, run });
        return () => {};
      },
    };
    const onEnd = vi.fn();
    speakSystem('Done.', 'en-US', 1, onEnd, withVoices);
    expect(timers.map(({ ms }) => ms)).toEqual([VOICES_WAIT_MS]);
    expect(VOICES_WAIT_MS).toBe(1_500);
    timers[0]!.run();
    await Promise.resolve();
    expect(synth.speak).not.toHaveBeenCalled();
    expect(onEnd).toHaveBeenCalledTimes(1);
  });

  it('never speaks with a voice the system runs online', async () => {
    const { deps, synth, utterances } = fakes();
    const voices = [
      { voiceURI: 'en-online', lang: 'en-US', localService: false },
      { voiceURI: 'en-local', lang: 'en-US', localService: true },
      { voiceURI: 'de-online', lang: 'de-DE', localService: false },
    ] as SpeechSynthesisVoice[];
    const withVoices = { ...deps, synth: { ...synth, getVoices: () => voices } };
    // Chosen or first: only an on-device voice.
    speakSystem('Done.', 'en-US', 1, vi.fn(), withVoices, 'en-online');
    expect(utterances[0]!.voice).toBe(voices[1]);
    // Only online voices for the language: nothing is spoken (the reply is shown as text).
    const onEnd = vi.fn();
    speakSystem('Fertig.', 'de-DE', 1, onEnd, withVoices, null);
    await Promise.resolve();
    expect(utterances).toHaveLength(1);
    expect(onEnd).toHaveBeenCalledTimes(1);
    expect(onDevice(voices).map(({ voiceURI }) => voiceURI)).toEqual(['en-local']);
  });

  it('ends at once without a system voice', async () => {
    const { deps } = fakes();
    const onEnd = vi.fn();
    speakSystem('Done.', 'en', 1, onEnd, { ...deps, synth: null });
    await Promise.resolve();
    expect(onEnd).toHaveBeenCalledTimes(1);
  });
});
