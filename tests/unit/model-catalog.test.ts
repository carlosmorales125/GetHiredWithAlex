import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ModelCatalog,
  parseModels,
  parseSpeechModels,
} from '../../src/main/services/model-catalog';

const recorded = readFileSync(
  join(import.meta.dirname, '../fixtures/openrouter-models.json'),
  'utf8',
);
const models = parseModels(JSON.parse(recorded));
const find = (id: string) => models.find((model) => model.id === id);

describe('parseModels, with a recorded reply', () => {
  it('reads capabilities and prices', () => {
    expect(find('z-ai/glm-5.3:free')).toMatchObject({
      provider: 'openrouter',
      tools: true,
      structured: 'schema',
      price: { input: 0, output: 0 },
    });
    expect(find('google/gemma-4-31b-it:free')).toMatchObject({ structured: 'json' });
    expect(find('nvidia/nemotron-3.5-lightning:free')).toMatchObject({ structured: 'none' });
  });
  it('keeps the highest price of a model whose price changes during the day', () => {
    expect(find('deepseek/deepseek-v4.1-flash-1214')!.price).toEqual({
      input: 0.00000015,
      output: 0.0000006,
      highestInput: 0.0000003,
      highestOutput: 0.0000012,
    });
  });
  it('leaves out models that make audio and routers without a fixed price', () => {
    expect(find('google/lyria-3-pro-preview')).toBeUndefined();
    expect(find('openrouter/auto')).toBeUndefined();
  });
  it('skips entries it cannot read', () => {
    expect(parseModels({ data: [{ id: 'odd' }, null] })).toEqual([]);
  });
});

describe('ModelCatalog', () => {
  const setup = () => {
    const state = { now: 0, calls: 0, fail: false };
    const catalog = new ModelCatalog({
      baseUrl: 'https://openrouter.test',
      now: () => state.now,
      fetch: () => {
        state.calls += 1;
        return state.fail
          ? Promise.reject(new Error('offline'))
          : Promise.resolve(new Response(recorded));
      },
    });
    return { state, catalog };
  };

  it('asks once an hour at most', async () => {
    const { state, catalog } = setup();
    await Promise.all([catalog.list(), catalog.list()]);
    state.now = 59 * 60_000;
    await catalog.list();
    expect(state.calls).toBe(1);
    state.now = 61 * 60_000;
    await catalog.list();
    expect(state.calls).toBe(2);
  });
  it('keeps the last list when offline, and says it is old', async () => {
    const { state, catalog } = setup();
    await catalog.list();
    Object.assign(state, { now: 2 * 60 * 60_000, fail: true });
    const { state: freshness, models: list } = await catalog.list();
    expect(freshness).toBe('old');
    expect(list.length).toBeGreaterThan(0);
  });
  it('says so when there is no list at all, and tries again next time', async () => {
    const { state, catalog } = setup();
    state.fail = true;
    expect(await catalog.list()).toEqual({ state: 'unavailable', models: [] });
    state.fail = false;
    expect((await catalog.list()).state).toBe('current');
  });
});

const speechReply = readFileSync(
  join(import.meta.dirname, '../fixtures/openrouter-speech-models.json'),
  'utf8',
);

describe('parseSpeechModels, with a recorded reply', () => {
  const { stt, tts } = parseSpeechModels(JSON.parse(speechReply));
  const hear = (id: string) => stt.find((model) => model.id === id);
  const speak = (id: string) => tts.find((model) => model.id === id);

  it('reads models that hear and models that speak apart', () => {
    expect(stt.map(({ id }) => id).sort()).toEqual([
      'deepgram/nova-3',
      'fish-audio/transcribe-2-pro:free',
      'qwen/qwen-audio-3.1-asr-flash',
      'qwen/qwen3-asr-0.6b',
    ]);
    expect(tts).toHaveLength(5);
    expect(tts.every(({ kind }) => kind === 'tts')).toBe(true);
  });
  it('prices hearing per minute of audio from the per-second price', () => {
    expect(hear('deepgram/nova-3')!.price).toEqual({
      unit: 'minute',
      usd: expect.closeTo(0.0043, 6) as number,
    });
    expect(hear('fish-audio/transcribe-2-pro:free')!.price).toEqual({ unit: 'minute', usd: 0 });
  });
  it('keeps per-token prices as they are, per million tokens', () => {
    expect(hear('qwen/qwen-audio-3.1-asr-flash')!.price).toEqual({
      unit: 'mtokens',
      input: expect.closeTo(0.15, 9) as number,
      output: expect.closeTo(0.47, 9) as number,
    });
    expect(speak('google/gemini-2.5-flash-tts')!.price.unit).toBe('mtokens');
  });
  it('prices speaking per 1,000 characters, or per minute of audio made', () => {
    expect(speak('elevenlabs/eleven-v3')!.price).toEqual({
      unit: 'kchars',
      usd: expect.closeTo(0.08, 9) as number,
    });
    expect(speak('bytedance-seed/seed-audio-1-5')!.price).toEqual({
      unit: 'minute',
      usd: expect.closeTo(0.15, 9) as number,
    });
  });
  it('keeps the voices a model lists, and none when it lists none', () => {
    expect(speak('elevenlabs/eleven-v3')!.voices.length).toBeGreaterThan(0);
    expect(speak('fish-audio/s3-pro:free')!.voices).toEqual([]);
  });
  it('leaves out text models, routers and entries it cannot read', () => {
    const text = { ...(JSON.parse(recorded) as { data: object[] }).data[0], id: 'text/model' };
    const router = {
      id: 'x/router',
      name: 'Router',
      architecture: { output_modalities: ['speech'] },
      pricing: { prompt: '-1', completion: '-1' },
    };
    expect(parseSpeechModels({ data: [text, router, null, { id: 'odd' }] })).toEqual({
      stt: [],
      tts: [],
    });
  });
});

describe('ModelCatalog.speechModels', () => {
  const setup = () => {
    const state = { now: 0, urls: [] as string[], fail: false };
    const catalog = new ModelCatalog({
      baseUrl: 'https://openrouter.test',
      now: () => state.now,
      fetch: (url) => {
        state.urls.push(url);
        return state.fail
          ? Promise.reject(new Error('offline'))
          : Promise.resolve(new Response(speechReply));
      },
    });
    return { state, catalog };
  };

  it('asks for hearing and speaking models in one request, once an hour at most', async () => {
    const { state, catalog } = setup();
    const list = await catalog.speechModels();
    expect(list.state).toBe('current');
    expect(list.stt.length).toBeGreaterThan(0);
    expect(state.urls).toEqual([
      'https://openrouter.test/api/v1/models?output_modalities=transcription%2Cspeech',
    ]);
    state.now = 30 * 60_000;
    await catalog.speechModels();
    expect(state.urls).toHaveLength(1);
  });
  it('keeps the last list when offline, and says when there is none', async () => {
    const { state, catalog } = setup();
    state.fail = true;
    expect(await catalog.speechModels()).toEqual({ state: 'unavailable', stt: [], tts: [] });
    state.fail = false;
    await catalog.speechModels();
    Object.assign(state, { now: 2 * 60 * 60_000, fail: true });
    expect((await catalog.speechModels()).state).toBe('old');
  });
  it('gives a model’s voices from the last list read, and nothing before one', async () => {
    const { catalog } = setup();
    expect(catalog.speechVoices('stepfun/stepaudio-3-tts')).toBeUndefined();
    const list = await catalog.speechModels();
    const stepfun = list.tts.find((model) => model.id === 'stepfun/stepaudio-3-tts')!;
    expect(stepfun.voices.length).toBeGreaterThan(0);
    expect(catalog.speechVoices('stepfun/stepaudio-3-tts')).toEqual(stepfun.voices);
    expect(catalog.speechVoices('example/not-listed')).toBeUndefined();
  });
});
