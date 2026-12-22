import { describe, expect, it, vi } from 'vitest';
import {
  play,
  safeSamples,
  speakSystem,
  type PlaybackDeps,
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
    const speaking = speakSystem('Done.', 'pt-BR', 1.25, onEnd, deps);
    expect(synth.speak).toHaveBeenCalledTimes(1);
    expect(utterances[0]).toMatchObject({ text: 'Done.', lang: 'pt-BR', rate: 1.25 });
    speaking.stop();
    expect(synth.cancel).toHaveBeenCalled();
    expect(onEnd).toHaveBeenCalledTimes(1);
  });

  it('speaks with the system voice chosen in Settings for the language, else its first voice', () => {
    const { deps, synth, utterances } = fakes();
    const voices = [
      { voiceURI: 'fr-1', lang: 'fr-FR' },
      { voiceURI: 'en-1', lang: 'en-US' },
      { voiceURI: 'en-2', lang: 'en_GB' },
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
    // No voice for the language: the system's default.
    speakSystem('Fertig.', 'de-DE', 1, vi.fn(), withVoices, 'fr-1');
    expect(utterances[4]!.voice).toBeUndefined();
  });

  it('ends at once without a system voice', async () => {
    const { deps } = fakes();
    const onEnd = vi.fn();
    speakSystem('Done.', 'en', 1, onEnd, { ...deps, synth: null });
    await Promise.resolve();
    expect(onEnd).toHaveBeenCalledTimes(1);
  });
});
