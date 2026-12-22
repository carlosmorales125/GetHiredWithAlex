import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { VoiceModel, VoiceModelId } from '@shared/voice-models';
import type { ModelState, Stt, VadEngine, VoiceEngines } from '../../src/worker/voice/engines';
import { VoiceService, type VoiceEmit } from '../../src/worker/voice/voice-service';

const RATE = 16_000;

/** Speech is any frame that isn't silent; a silent frame after speech ends a segment. */
class FakeVad implements VadEngine {
  private current: number[] = [];
  private done: Float32Array[] = [];
  accept(samples: Float32Array): void {
    if (samples.some((sample) => sample !== 0)) {
      this.current.push(...samples);
    } else if (this.current.length > 0) {
      this.done.push(Float32Array.from(this.current));
      this.current = [];
    }
  }
  segments(): Float32Array[] {
    const done = this.done;
    this.done = [];
    return done;
  }
  speaking(): boolean {
    return this.current.length > 0;
  }
  reset(): void {
    this.current = [];
    this.done = [];
  }
}

function setUp(state: Partial<Record<VoiceModelId, ModelState>> = {}) {
  const stt = { text: 'pause the queue' };
  const transcribe = vi.fn<Stt['transcribe']>(() => Promise.resolve(stt.text));
  const checkModel = vi.fn((model: VoiceModel) => Promise.resolve(state[model.id] ?? 'ok'));
  const createVad = vi.fn<VoiceEngines['createVad']>(() => Promise.resolve(new FakeVad()));
  const createLocalStt = vi.fn<VoiceEngines['createLocalStt']>(() =>
    Promise.resolve({ transcribe }),
  );
  const engines: VoiceEngines = { checkModel, createVad, createLocalStt };
  const events: Parameters<VoiceEmit>[] = [];
  const service = new VoiceService({ engines, emit: (...event) => events.push(event) });
  const start = (input: Partial<Parameters<VoiceService['start']>[0]> = {}) =>
    service.start({
      language: 'en',
      stt: { engine: 'local' },
      requireName: false,
      modelsDir: '/models',
      bundledDir: '/bundled',
      ...input,
    });
  const speech = (seconds: number) => new Float32Array(seconds * RATE).fill(0.1);
  const silence = () => new Float32Array(512);
  /** Sends one spoken segment, in frames as the microphone does. */
  const say = (seconds = 1) => {
    const samples = speech(seconds);
    for (let at = 0; at < samples.length; at += 1_600) {
      service.frames({ samples: samples.subarray(at, at + 1_600) });
    }
    service.frames({ samples: silence() });
  };
  const transcripts = () =>
    events.filter(([type]) => type === 'voice:transcript').map(([, payload]) => payload);
  return {
    service,
    checkModel,
    createVad,
    createLocalStt,
    events,
    transcribe,
    stt,
    start,
    say,
    speech,
    silence,
    transcripts,
  };
}

describe('VoiceService', () => {
  it('loads no engine before Voice mode starts', () => {
    const { createVad, createLocalStt } = setUp();
    expect(createVad).not.toHaveBeenCalled();
    expect(createLocalStt).not.toHaveBeenCalled();
  });

  it('turns one spoken segment into one transcript', async () => {
    const { service, start, say, transcripts, events } = setUp();
    expect(await start()).toEqual({ ready: true, missing: [] });
    say();
    await service.idle();
    expect(transcripts()).toEqual([{ text: 'pause the queue', engine: 'local', costUsd: null }]);
    expect(events.filter(([type]) => type === 'voice:activity').map(([, p]) => p)).toEqual([
      { speaking: true },
      { speaking: false },
    ]);
  });

  it('loads the engines once and keeps them after a stop', async () => {
    const { service, createVad, createLocalStt, start } = setUp();
    await start();
    service.stop();
    await start();
    expect(createVad).toHaveBeenCalledTimes(1);
    expect(createLocalStt).toHaveBeenCalledTimes(1);
  });

  it('looks for Moonshine in English and Whisper in the other languages', async () => {
    const { createLocalStt, start } = setUp();
    await start({ language: 'ja' });
    expect(createLocalStt).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'stt-whisper-small' }),
      expect.any(String),
      'ja',
    );
  });

  it('hears nothing while muted', async () => {
    const { service, start, say, transcripts } = setUp();
    await start();
    service.mute({ muted: true });
    say();
    service.mute({ muted: false });
    await service.idle();
    expect(transcripts()).toEqual([]);
  });

  it('drops a segment that was half heard when the mic was muted', async () => {
    const { service, start, speech, silence, transcripts } = setUp();
    await start();
    service.frames({ samples: speech(0.5) });
    service.mute({ muted: true });
    service.mute({ muted: false });
    service.frames({ samples: speech(0.1) });
    service.frames({ samples: silence() });
    await service.idle();
    expect(transcripts()).toEqual([]);
  });

  it('with the name required, hears only what starts with "Alex"', async () => {
    const { service, start, say, stt, transcripts } = setUp();
    await start({ requireName: true });
    say();
    await service.idle();
    expect(transcripts()).toEqual([]);
    stt.text = 'Alex pause the queue';
    say();
    await service.idle();
    expect(transcripts()).toEqual([{ text: 'pause the queue', engine: 'local', costUsd: null }]);
  });

  it('drops what Alex itself just said', async () => {
    const { service, start, say, stt, transcripts } = setUp();
    await start();
    service.heard({ text: 'Voice mode is on. Alex is listening.' });
    stt.text = 'voice mode is on, Alex is listening';
    say();
    await service.idle();
    expect(transcripts()).toEqual([]);
  });

  it('drops a segment whose end arrives after Voice mode went off', async () => {
    const { service, start, speech, silence, transcripts, transcribe } = setUp();
    await start();
    service.frames({ samples: speech(1) });
    service.stop();
    service.frames({ samples: silence() });
    await service.idle();
    expect(transcripts()).toEqual([]);
    expect(transcribe).not.toHaveBeenCalled();
  });

  it('drops a transcript that comes back after Voice mode went off', async () => {
    const { service, start, say, transcribe, transcripts } = setUp();
    await start();
    let finish: (text: string) => void = () => {};
    transcribe.mockImplementationOnce(() => new Promise((resolve) => (finish = resolve)));
    say();
    service.stop();
    finish('pause the queue');
    await service.idle();
    expect(transcripts()).toEqual([]);
  });

  it('drops segments shorter than 0.3 s and longer than 30 s', async () => {
    const { service, start, say, transcribe } = setUp();
    await start();
    say(0.2);
    say(31);
    await service.idle();
    expect(transcribe).not.toHaveBeenCalled();
  });

  it('drops frames that come before Voice mode starts', async () => {
    const { service, say, transcribe } = setUp();
    say();
    await service.idle();
    expect(transcribe).not.toHaveBeenCalled();
  });

  it('says which models are missing and hears nothing', async () => {
    const { service, start, say, createLocalStt, transcripts } = setUp({
      'stt-moonshine-en': 'missing',
    });
    expect(await start()).toEqual({ ready: false, missing: ['stt-moonshine-en'] });
    say();
    await service.idle();
    expect(transcripts()).toEqual([]);
    expect(createLocalStt).not.toHaveBeenCalled();
  });

  it('never loads a model whose files have the wrong size', async () => {
    const { start, events, createVad } = setUp({ 'vad-silero': 'damaged' });
    expect(await start()).toEqual({ ready: false, missing: ['vad-silero'] });
    expect(events).toContainEqual(['voice:engineError', { problem: 'model_damaged' }]);
    expect(createVad).not.toHaveBeenCalled();
  });

  it('looks for a downloaded model in the models folder first, then among the bundled ones', async () => {
    const { checkModel, start } = setUp();
    await start({ language: 'de' });
    expect(checkModel).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'stt-whisper-small' }),
      join('/models', 'stt-whisper-small'),
    );
    expect(checkModel).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'vad-silero' }),
      join('/bundled', 'vad-silero'),
    );
  });

  it('says so when an engine fails to load', async () => {
    const { start, events, createLocalStt } = setUp();
    createLocalStt.mockRejectedValueOnce(new Error('broken'));
    expect(await start()).toEqual({ ready: false, missing: [] });
    expect(events).toContainEqual(['voice:engineError', { problem: 'engine_failed' }]);
  });
});
