import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { VoiceModel, VoiceModelId } from '@shared/voice-models';
import type { ModelState, Stt, VadEngine, VoiceEngines } from '../../src/worker/voice/engines';
import { VoiceService, type CloudStt, type VoiceEmit } from '../../src/worker/voice/voice-service';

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

function setUp(state: Partial<Record<VoiceModelId, ModelState>> = {}, cloud?: CloudStt) {
  const stt = { text: 'pause the queue' };
  const transcribe = vi.fn<Stt['transcribe']>(() => Promise.resolve(stt.text));
  const checkModel = vi.fn((model: VoiceModel) => Promise.resolve(state[model.id] ?? 'ok'));
  const createVad = vi.fn<VoiceEngines['createVad']>(() => new FakeVad());
  const createLocalStt = vi.fn<VoiceEngines['createLocalStt']>(() =>
    Promise.resolve({ transcribe }),
  );
  const engines: VoiceEngines = { checkModel, createVad, createLocalStt };
  const events: Parameters<VoiceEmit>[] = [];
  const clock = { now: 1_000_000 };
  const service = new VoiceService({
    engines,
    emit: (...event) => events.push(event),
    now: () => clock.now,
    ...(cloud ? { cloud } : {}),
  });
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
    clock,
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

  it('takes no request while muted: only a short word, marked as said during speech', async () => {
    const { service, start, say, stt, transcripts, events } = setUp();
    await start();
    service.mute({ muted: true });
    // Longer than 1.5 s: never heard while Alex speaks.
    say(2);
    await service.idle();
    expect(transcripts()).toEqual([]);
    stt.text = 'stop';
    say(1);
    await service.idle();
    expect(transcripts()).toEqual([
      { text: 'stop', engine: 'local', costUsd: null, duringSpeech: true },
    ]);
    // Alex's own voice is no activity of the person's.
    expect(events.filter(([type]) => type === 'voice:activity')).toEqual([]);
  });

  it('drops a short word said during speech that comes back after Alex stopped', async () => {
    const { service, start, say, transcribe, transcripts } = setUp();
    await start();
    service.mute({ muted: true });
    let finish: (text: string) => void = () => {};
    transcribe.mockImplementationOnce(() => new Promise((resolve) => (finish = resolve)));
    say(1);
    await vi.waitFor(() => expect(transcribe).toHaveBeenCalled());
    service.mute({ muted: false });
    finish('stop');
    await service.idle();
    expect(transcripts()).toEqual([]);
  });

  it('starts each session unmuted', async () => {
    const { service, start, say, transcripts } = setUp();
    await start();
    service.mute({ muted: true });
    service.stop();
    await start();
    say();
    await service.idle();
    expect(transcripts()).toEqual([{ text: 'pause the queue', engine: 'local', costUsd: null }]);
  });

  it('hears requests again after the unmute, not what was half heard while muted', async () => {
    const { service, start, speech, silence, say, transcripts } = setUp();
    await start();
    service.mute({ muted: true });
    service.frames({ samples: speech(0.5) });
    service.mute({ muted: false });
    service.frames({ samples: silence() });
    await service.idle();
    expect(transcripts()).toEqual([]);
    say();
    await service.idle();
    expect(transcripts()).toEqual([{ text: 'pause the queue', engine: 'local', costUsd: null }]);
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

  it('drops a transcript that finished after the mic was muted for Alex to speak', async () => {
    const { service, start, say, transcribe, transcripts } = setUp();
    await start();
    let finish: (text: string) => void = () => {};
    transcribe.mockImplementationOnce(() => new Promise((resolve) => (finish = resolve)));
    say();
    await vi.waitFor(() => expect(transcribe).toHaveBeenCalled());
    service.mute({ muted: true });
    finish('pause the queue');
    await service.idle();
    expect(transcripts()).toEqual([]);
  });

  it("takes Alex's words for an echo only within 3 s after Alex stopped speaking", async () => {
    const { service, clock, start, say, stt, transcripts } = setUp();
    await start();
    stt.text = 'pause the queue';
    service.mute({ muted: true });
    service.heard({ text: 'Shall I pause the queue?' });
    clock.now += 4_000;
    service.mute({ muted: false });
    clock.now += 2_000;
    say();
    await service.idle();
    expect(transcripts()).toEqual([]);
    clock.now += 10_000;
    say();
    await service.idle();
    expect(transcripts()).toEqual([{ text: 'pause the queue', engine: 'local', costUsd: null }]);
  });

  it('times the echo window from the sentence when the mic was never muted', async () => {
    const { service, clock, start, say, stt, transcripts } = setUp();
    await start();
    stt.text = 'pause the queue';
    service.heard({ text: 'Shall I pause the queue?' });
    clock.now += 10_000;
    say();
    await service.idle();
    expect(transcripts()).toHaveLength(1);
  });

  it('forgets what Alex said when Voice mode goes off', async () => {
    const { service, start, say, stt, transcripts } = setUp();
    await start();
    service.heard({ text: 'Shall I pause the queue?' });
    service.stop();
    await start();
    stt.text = 'pause the queue';
    say();
    await service.idle();
    expect(transcripts()).toHaveLength(1);
  });

  it('goes on after a segment that failed, and cuts a transcript too long to send', async () => {
    const { service, start, say, stt, transcribe, transcripts, events } = setUp();
    await start();
    transcribe.mockRejectedValueOnce(new Error('decode failed'));
    say();
    stt.text = 'a'.repeat(2_500);
    say();
    await service.idle();
    expect(events).toContainEqual(['voice:engineError', { problem: 'engine_failed' }]);
    expect(transcripts()).toEqual([{ text: 'a'.repeat(2_000), engine: 'local', costUsd: null }]);
  });

  it('says why it is not ready', async () => {
    const { service, start, createLocalStt } = setUp();
    expect(await start({ stt: { engine: 'openrouter', model: 'x/y' } })).toEqual({
      ready: false,
      missing: [],
      problem: 'cloud_not_ready',
    });
    let load: (stt: Stt) => void = () => {};
    createLocalStt.mockImplementationOnce(() => new Promise((resolve) => (load = resolve)));
    const starting = start();
    await vi.waitFor(() => expect(createLocalStt).toHaveBeenCalled());
    service.stop();
    load({ transcribe: () => Promise.resolve('') });
    expect(await starting).toEqual({ ready: false, missing: [], problem: 'stopped' });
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
    expect(await start()).toEqual({ ready: false, missing: [], problem: 'engine_failed' });
    expect(events).toContainEqual(['voice:engineError', { problem: 'engine_failed' }]);
  });
});

describe('VoiceService with OpenRouter speech to text', () => {
  const cloudStt = (reply: () => Promise<{ text: string; costUsd: number | null }>) => {
    const available = vi.fn(() => true);
    const transcribe = vi.fn<CloudStt['transcribe']>(reply);
    return { available, transcribe };
  };

  it('is not ready without a key', async () => {
    const cloud = cloudStt(() => Promise.resolve({ text: 'pause the queue', costUsd: 0.0004 }));
    cloud.available.mockReturnValue(false);
    const { start } = setUp({}, cloud);
    expect(await start({ stt: { engine: 'openrouter', model: 'openai/whisper-1' } })).toEqual({
      ready: false,
      missing: [],
      problem: 'cloud_not_ready',
    });
  });

  it('sends each segment to OpenRouter instead of the local engine', async () => {
    const cloud = cloudStt(() => Promise.resolve({ text: 'pause the queue', costUsd: 0.0004 }));
    const { service, start, say, transcripts, createLocalStt, checkModel } = setUp(
      { 'stt-whisper-small': 'missing' },
      cloud,
    );
    expect(
      await start({ language: 'fr', stt: { engine: 'openrouter', model: 'openai/whisper-1' } }),
    ).toEqual({ ready: true, missing: [] });
    say(2);
    await service.idle();
    expect(createLocalStt).not.toHaveBeenCalled();
    expect(checkModel).not.toHaveBeenCalledWith(
      expect.objectContaining({ id: 'stt-whisper-small' }),
      expect.anything(),
    );
    expect(cloud.transcribe).toHaveBeenCalledTimes(1);
    const [input] = cloud.transcribe.mock.calls[0]!;
    expect(input).toMatchObject({ sampleRate: 16_000, model: 'openai/whisper-1', language: 'fr' });
    expect(input.samples.length).toBe(2 * 16_000);
    expect(transcripts()).toEqual([
      { text: 'pause the queue', engine: 'openrouter', costUsd: 0.0004 },
    ]);
  });

  it('reports a failure and never sends the audio again', async () => {
    const cloud = cloudStt(() => Promise.reject(new Error('503')));
    const { service, start, say, transcripts, events, createLocalStt } = setUp({}, cloud);
    await start({ stt: { engine: 'openrouter', model: 'openai/whisper-1' } });
    say();
    await service.idle();
    expect(cloud.transcribe).toHaveBeenCalledTimes(1);
    expect(createLocalStt).not.toHaveBeenCalled();
    expect(events).toContainEqual(['voice:engineError', { problem: 'engine_failed' }]);
    expect(transcripts()).toEqual([]);
  });

  it('cancels a request still going when Voice mode stops', async () => {
    let signal: AbortSignal | null = null;
    const cloud = cloudStt(() => new Promise(() => {}));
    cloud.transcribe.mockImplementation((input) => {
      signal = input.signal;
      return new Promise(() => {});
    });
    const { service, start, say } = setUp({}, cloud);
    await start({ stt: { engine: 'openrouter', model: 'openai/whisper-1' } });
    say();
    await vi.waitFor(() => expect(signal).not.toBeNull());
    expect(signal!.aborted).toBe(false);
    service.stop();
    expect(signal!.aborted).toBe(true);
  });
});
