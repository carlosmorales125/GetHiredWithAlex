import { describe, expect, it, vi } from 'vitest';
import type { VoiceModel, VoiceModelId } from '@shared/voice-models';
import type { ModelState } from '../../src/worker/voice/engines';
import {
  MAX_SPOKEN,
  Speaker,
  cutForSpeech,
  ttsPlan,
  type CloudTts,
  type Tts,
  type TtsEngines,
} from '../../src/worker/voice/tts';

const all = (...ids: VoiceModelId[]) => new Set<VoiceModelId>(ids);

describe('ttsPlan', () => {
  it.each([
    [
      'local, English',
      { engine: 'local', language: 'en', installed: all('tts-piper-en'), openrouterModel: null },
      { engine: 'local', model: 'tts-piper-en', speaker: 0 },
    ],
    [
      'local, Japanese (no voice may ship)',
      { engine: 'local', language: 'ja', installed: all('tts-piper-en'), openrouterModel: null },
      { engine: 'system' },
    ],
    [
      'local, French voice not downloaded',
      { engine: 'local', language: 'fr', installed: all('tts-piper-en'), openrouterModel: null },
      { engine: 'system' },
    ],
    [
      'system',
      { engine: 'system', language: 'en', installed: all('tts-piper-en'), openrouterModel: null },
      { engine: 'system' },
    ],
    [
      'OpenRouter without a model, French',
      {
        engine: 'openrouter',
        language: 'fr',
        installed: all('tts-piper-fr'),
        openrouterModel: null,
      },
      { engine: 'local', model: 'tts-piper-fr', speaker: 0 },
    ],
    [
      'OpenRouter without a model, Japanese',
      { engine: 'openrouter', language: 'ja', installed: all(), openrouterModel: null },
      { engine: 'system' },
    ],
    [
      'OpenRouter with a model',
      {
        engine: 'openrouter',
        language: 'ja',
        installed: all(),
        openrouterModel: 'x/tts',
        openrouterVoice: 'v1',
      },
      { engine: 'openrouter', model: 'x/tts', voice: 'v1' },
    ],
    [
      'system, where the computer has no voice',
      {
        engine: 'system',
        language: 'te',
        installed: all(),
        openrouterModel: null,
        systemVoice: false,
      },
      { engine: 'text' },
    ],
  ] as const)('%s', (_name, input, plan) => {
    expect(ttsPlan(input)).toEqual(plan);
  });
});

describe('cutForSpeech', () => {
  it('keeps short text whole', () => {
    expect(cutForSpeech('  Voice mode is on.  ', 'en')).toBe('Voice mode is on.');
  });

  it('cuts long text at a sentence end within the limit', () => {
    const sentence = 'Alex found three jobs that match your resume today. ';
    const text = sentence.repeat(40);
    const cut = cutForSpeech(text, 'en');
    expect(cut.length).toBeLessThanOrEqual(MAX_SPOKEN);
    expect(cut.endsWith('today.')).toBe(true);
    expect(cut.length).toBeGreaterThan(MAX_SPOKEN - sentence.length);
  });

  it('cuts Japanese at 。', () => {
    const text = '求人を三件見つけました。'.repeat(120);
    const cut = cutForSpeech(text, 'ja');
    expect(cut.length).toBeLessThanOrEqual(MAX_SPOKEN);
    expect(cut.endsWith('。')).toBe(true);
  });

  it('cuts one endless sentence between words', () => {
    const cut = cutForSpeech('word '.repeat(400), 'en');
    expect(cut.length).toBeLessThanOrEqual(MAX_SPOKEN);
    expect(cut.endsWith('word')).toBe(true);
  });
});

function setUp(state: Partial<Record<VoiceModelId, ModelState>> = {}) {
  const generate = vi.fn<Tts['generate']>((text) =>
    Promise.resolve({ samples: new Float32Array(text.length * 10).fill(0.1), sampleRate: 22_050 }),
  );
  const checkModel = vi.fn((model: VoiceModel) => Promise.resolve(state[model.id] ?? 'ok'));
  const createTts = vi.fn<TtsEngines['createTts']>(() => Promise.resolve({ generate }));
  const cloud = {
    speak: vi.fn<CloudTts['speak']>(() =>
      Promise.resolve({ samples: new Float32Array(240), sampleRate: 24_000, costUsd: null }),
    ),
  };
  const speaker = new Speaker({ engines: { checkModel, createTts }, cloud });
  const speak = (input: Partial<Parameters<Speaker['speak']>[0]> = {}) =>
    speaker.speak({
      id: 'speech-1',
      text: 'Voice mode is on.',
      language: 'en',
      plan: { engine: 'local', model: 'tts-piper-en', speaker: 0 },
      rate: 1,
      modelsDir: '/models',
      bundledDir: '/bundled',
      ...input,
    });
  return { speaker, speak, generate, checkModel, createTts, cloud };
}

describe('Speaker', () => {
  it('speaks with Piper, at the rate asked', async () => {
    const { speak, generate, createTts } = setUp();
    const spoken = await speak({ rate: 1.25 });
    expect(spoken).toMatchObject({ sampleRate: 22_050, costUsd: null });
    expect(generate).toHaveBeenCalledWith('Voice mode is on.', 0, 1.25);
    // The voice and the shared espeak-ng data, from the app's own resources.
    expect(createTts).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'tts-piper-en' }),
      expect.stringContaining('bundled'),
      expect.stringContaining('espeak-ng-data'),
    );
  });

  it('sends Piper no more than 1 000 characters, cut at a sentence end', async () => {
    const { speak, generate } = setUp();
    await speak({ text: 'This is one sentence of a long reply. '.repeat(60) });
    const [text] = generate.mock.calls[0]!;
    expect(text.length).toBeLessThanOrEqual(1_000);
    expect(text.endsWith('reply.')).toBe(true);
  });

  it('loads each voice once', async () => {
    const { speak, createTts } = setUp();
    await speak();
    await speak();
    expect(createTts).toHaveBeenCalledTimes(1);
  });

  it("hands over to the system's voice when the voice isn't there", async () => {
    const { speak, generate } = setUp({ 'tts-piper-en': 'missing' });
    expect(await speak()).toEqual({ engine: 'system', text: 'Voice mode is on.' });
    expect(generate).not.toHaveBeenCalled();
  });

  it("hands over to the system's voice when Piper fails", async () => {
    const { speak, generate } = setUp();
    generate.mockRejectedValueOnce(new Error('broken'));
    expect(await speak()).toEqual({ engine: 'system', text: 'Voice mode is on.' });
  });

  it('passes system and text plans back', async () => {
    const { speak, generate } = setUp();
    expect(await speak({ plan: { engine: 'system' } })).toEqual({
      engine: 'system',
      text: 'Voice mode is on.',
    });
    expect(await speak({ plan: { engine: 'text' } })).toEqual({
      engine: 'text',
      text: 'Voice mode is on.',
    });
    expect(generate).not.toHaveBeenCalled();
  });

  it("gives the system's voice only the text cut to 1 000 characters", async () => {
    const { speak } = setUp();
    const spoken = await speak({
      plan: { engine: 'system' },
      text: 'This is one sentence of a long reply. '.repeat(60),
    });
    expect('text' in spoken && spoken.text.length).toBeLessThanOrEqual(1_000);
    expect('text' in spoken && spoken.text.endsWith('reply.')).toBe(true);
  });

  it('stops an OpenRouter request when cancelled, and speaks nothing else instead', async () => {
    const { speaker, speak, cloud, generate } = setUp();
    let signal: AbortSignal | undefined;
    cloud.speak.mockImplementationOnce(
      (input) =>
        new Promise((_, fail) => {
          signal = input.signal;
          input.signal.addEventListener('abort', () => fail(new Error('aborted')));
        }),
    );
    const plan = { engine: 'openrouter', model: 'x/tts', voice: null } as const;
    const spoken = speak({ plan });
    await vi.waitFor(() => expect(signal).toBeDefined());
    speaker.cancel('speech-1');
    expect(signal!.aborted).toBe(true);
    expect(await spoken).toEqual({ engine: 'text', text: 'Voice mode is on.' });
    expect(generate).not.toHaveBeenCalled();
    // Cancelling what isn't going does nothing.
    speaker.cancel('speech-2');
  });

  it('speaks with OpenRouter, and with Piper if that fails', async () => {
    const { speak, cloud, generate } = setUp();
    const plan = { engine: 'openrouter', model: 'x/tts', voice: null } as const;
    expect(await speak({ plan })).toMatchObject({ sampleRate: 24_000 });
    expect(cloud.speak).toHaveBeenCalledWith(
      expect.objectContaining({ text: 'Voice mode is on.', model: 'x/tts', voice: null, speed: 1 }),
    );
    cloud.speak.mockRejectedValueOnce(new Error('503'));
    expect(await speak({ plan })).toMatchObject({ sampleRate: 22_050 });
    expect(generate).toHaveBeenCalledTimes(1);
  });
});
