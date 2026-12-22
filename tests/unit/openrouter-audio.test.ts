import { describe, expect, it, vi } from 'vitest';
import type { Usage } from '@shared/harness';
import type { Secrets } from '@shared/worker-protocol';
import { fetchOnlyFrom, type Fetch } from '../../src/main/harness/models';
import {
  AudioError,
  createOpenRouterAudio,
  fromPcm16,
  toWav,
} from '../../src/main/harness/voice/openrouter-audio';

const KEY = 'sk-or-v1-secret-key-0123456789';
const API = 'https://openrouter.ai/api/v1';

function setUp(reply: () => Promise<Response> | Response) {
  const fetch = vi.fn<Fetch>(() => Promise.resolve(reply()));
  const usage: Usage[] = [];
  const secrets: Secrets = { openRouterKey: KEY, localServerKey: null, databaseKey: null };
  const keys = { secrets: secrets as Secrets | null };
  const audio = createOpenRouterAudio({
    apiBase: API,
    fetch,
    secrets: () => keys.secrets,
    onUsage: (entry) => usage.push(entry),
  });
  return { audio, fetch, usage, keys };
}

const second = (seconds: number) => new Float32Array(seconds * 16_000).fill(0.25);
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
const signal = () => new AbortController().signal;

/** The parts of a multipart body, by name. */
function parts(body: Uint8Array, contentType: string): Map<string, Uint8Array> {
  const boundary = /boundary=(.+)$/.exec(contentType)![1]!;
  const text = Buffer.from(body).toString('latin1');
  const found = new Map<string, Uint8Array>();
  for (const part of text.split(`--${boundary}`)) {
    const name = /name="([^"]+)"/.exec(part)?.[1];
    if (!name) continue;
    const start = part.indexOf('\r\n\r\n') + 4;
    const end = part.lastIndexOf('\r\n');
    found.set(name, Buffer.from(part.slice(start, end), 'latin1'));
  }
  return found;
}

describe('transcribe', () => {
  it('posts a WAV as multipart to the transcriptions endpoint, with the key', async () => {
    const { audio, fetch, usage } = setUp(() =>
      json({ text: ' pause the queue ', usage: { seconds: 1, cost: 0.0004 } }),
    );
    const result = await audio.transcribe({
      samples: second(1),
      sampleRate: 16_000,
      model: 'openai/whisper-1',
      language: 'en',
      signal: signal(),
    });
    expect(result).toEqual({ text: 'pause the queue', costUsd: 0.0004 });
    const [url, init] = fetch.mock.calls[0]!;
    expect(url).toBe('https://openrouter.ai/api/v1/audio/transcriptions');
    expect(init.method).toBe('POST');
    // Through fetchOnlyFrom: no redirects, Alex's own user agent.
    expect(init.redirect).toBe('error');
    const headers = new Headers(init.headers);
    expect(headers.get('authorization')).toBe(`Bearer ${KEY}`);
    expect(headers.get('user-agent')).toBe('Alex');
    const body = parts(init.body as Uint8Array, headers.get('content-type')!);
    expect(Buffer.from(body.get('file')!.subarray(0, 4)).toString('latin1')).toBe('RIFF');
    expect(Buffer.from(body.get('file')!.subarray(8, 12)).toString('latin1')).toBe('WAVE');
    expect(Buffer.from(body.get('model')!).toString()).toBe('openai/whisper-1');
    expect(Buffer.from(body.get('language')!).toString()).toBe('en');
    expect(usage).toEqual([
      {
        task: 'voice',
        provider: 'openrouter',
        model: 'openai/whisper-1',
        promptVersion: 'audio-transcription',
        inputTokens: null,
        outputTokens: null,
        cost: 0.0004,
      },
    ]);
  });

  it('has a null cost when OpenRouter gives none', async () => {
    const { audio } = setUp(() => json({ text: 'hello' }));
    const result = await audio.transcribe({
      samples: second(1),
      sampleRate: 16_000,
      model: 'openai/whisper-1',
      language: 'en',
      signal: signal(),
    });
    expect(result.costUsd).toBeNull();
  });

  it('refuses more than 60 seconds of audio without a request', async () => {
    const { audio, fetch, usage } = setUp(() => json({ text: 'x' }));
    await expect(
      audio.transcribe({
        samples: second(61),
        sampleRate: 16_000,
        model: 'openai/whisper-1',
        language: 'en',
        signal: signal(),
      }),
    ).rejects.toEqual(new AudioError('too_long'));
    expect(fetch).not.toHaveBeenCalled();
    expect(usage).toEqual([]);
  });

  it('sends nothing without a key', async () => {
    const { audio, fetch, keys } = setUp(() => json({ text: 'x' }));
    keys.secrets = null;
    await expect(
      audio.transcribe({
        samples: second(1),
        sampleRate: 16_000,
        model: 'm',
        language: 'en',
        signal: signal(),
      }),
    ).rejects.toEqual(new AudioError('no_key'));
    expect(fetch).not.toHaveBeenCalled();
  });

  it('never puts the key in an error message', async () => {
    for (const reply of [
      () => json({ error: { message: `Invalid key ${KEY}` } }, 401),
      () => json({ error: { message: `Bad ${KEY}` } }, 500),
      () => json({ nothing: KEY }),
      (): Response => {
        throw new Error(`Network down for ${KEY}`);
      },
    ]) {
      const { audio } = setUp(reply);
      const error = await audio
        .transcribe({
          samples: second(1),
          sampleRate: 16_000,
          model: 'm',
          language: 'en',
          signal: signal(),
        })
        .then(
          () => null,
          (thrown: unknown) => thrown as Error,
        );
      expect(error).toBeInstanceOf(AudioError);
      expect(error!.message).not.toContain(KEY);
      expect(String(error)).not.toContain(KEY);
      expect(JSON.stringify(error)).not.toContain(KEY);
    }
  });
});

describe('fetchOnlyFrom', () => {
  it('refuses a call to any other host', async () => {
    const fetch = vi.fn<Fetch>(() => Promise.resolve(new Response('')));
    const only = fetchOnlyFrom(API, fetch, signal());
    await expect(only('https://example.com/api/v1/audio/transcriptions')).rejects.toThrow(
      'Refused to contact another server',
    );
    await expect(only('https://openrouter.ai/other')).rejects.toThrow();
    expect(fetch).not.toHaveBeenCalled();
  });
});

describe('speak', () => {
  it('asks for 24 kHz PCM and turns it into samples', async () => {
    const pcm = new Int16Array([0, 16_384, -32_768, 32_767]);
    const { audio, fetch, usage } = setUp(
      () => new Response(new Uint8Array(pcm.buffer), { headers: { 'content-type': 'audio/pcm' } }),
    );
    const spoken = await audio.speak({
      text: 'Voice mode is on.',
      model: 'x/tts',
      voice: 'v1',
      speed: 1,
      signal: signal(),
    });
    expect(spoken.sampleRate).toBe(24_000);
    expect(spoken.costUsd).toBeNull();
    expect([...spoken.samples]).toEqual([0, 0.5, -1, 32_767 / 32_768]);
    const [url, init] = fetch.mock.calls[0]!;
    expect(url).toBe('https://openrouter.ai/api/v1/audio/speech');
    expect(new Headers(init.headers).get('authorization')).toBe(`Bearer ${KEY}`);
    expect(JSON.parse(init.body as string)).toEqual({
      model: 'x/tts',
      input: 'Voice mode is on.',
      voice: 'v1',
      response_format: 'pcm',
    });
    expect(usage).toEqual([expect.objectContaining({ task: 'voice', model: 'x/tts' })]);
  });

  it('leaves the voice out when none is chosen, and sends a speed only when not 1', async () => {
    const { audio, fetch } = setUp(
      () => new Response(new Uint8Array(4), { headers: { 'content-type': 'audio/pcm' } }),
    );
    await audio.speak({ text: 'Hi.', model: 'x/tts', voice: null, speed: 1.2, signal: signal() });
    expect(JSON.parse(fetch.mock.calls[0]![1].body as string)).toEqual({
      model: 'x/tts',
      input: 'Hi.',
      response_format: 'pcm',
      speed: 1.2,
    });
  });

  it('reads the rate when the reply names one', async () => {
    const { audio } = setUp(
      () =>
        new Response(new Uint8Array(4), {
          headers: { 'content-type': 'audio/pcm; rate=44100' },
        }),
    );
    const spoken = await audio.speak({
      text: 'Hi.',
      model: 'x/tts',
      voice: null,
      speed: 1,
      signal: signal(),
    });
    expect(spoken.sampleRate).toBe(44_100);
  });

  it('fails on a reply that is not audio', async () => {
    const { audio } = setUp(() => json({ url: 'https://example.com/a.pcm' }));
    await expect(
      audio.speak({ text: 'Hi.', model: 'x/tts', voice: null, speed: 1, signal: signal() }),
    ).rejects.toEqual(new AudioError('failed'));
  });
});

describe('WAV and PCM', () => {
  it('writes a 16-bit mono WAV header', () => {
    const wav = toWav(new Float32Array([0, 1, -1]), 16_000);
    const view = new DataView(wav.buffer, wav.byteOffset, wav.byteLength);
    expect(wav.byteLength).toBe(44 + 6);
    expect(view.getUint32(4, true)).toBe(36 + 6);
    expect(view.getUint16(22, true)).toBe(1);
    expect(view.getUint32(24, true)).toBe(16_000);
    expect(view.getUint16(34, true)).toBe(16);
    expect(view.getInt16(46, true)).toBe(32_767);
    expect(view.getInt16(48, true)).toBe(-32_768);
  });

  it('reads 16-bit little-endian PCM, dropping a stray byte', () => {
    expect([...fromPcm16(new Uint8Array([0x00, 0x40, 0x01]))]).toEqual([0.5]);
  });
});
