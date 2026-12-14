import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { LocalModels } from '../../src/main/services/local-models';
import { startModelServer, type ModelServer } from '../fixtures/local-server';

let stub: ModelServer;
let tested: Map<string, { structured: 'schema' | 'json' | 'none'; tools: boolean }>;
let local: LocalModels;

beforeEach(async () => {
  stub = await startModelServer();
  tested = new Map();
  local = new LocalModels({
    fetch: (url, init) => fetch(url, init),
    totalMemory: 16e9,
    tested: (server, model) => tested.get(`${server} ${model}`) ?? null,
    defaults: { ollama: stub.url, lmstudio: 'http://127.0.0.1:1' },
  });
});
afterEach(() => stub.close());

describe('Ollama', () => {
  it('lists writing models with what each can do', async () => {
    const list = await local.list({ kind: 'ollama', address: stub.url }, null);
    expect(list).toMatchObject({
      state: 'running',
      models: [
        {
          provider: 'local',
          id: 'llama3.2:latest',
          contextLength: 131_072,
          tools: true,
          structured: 'schema',
          price: null,
          tooBig: false,
          runs: 'this_computer',
        },
        { id: 'huge:latest', tooBig: true },
      ],
    });
  });

  it('tells cloud models from local ones', async () => {
    stub.state.installed = ['llama3.2:latest', 'gpt-oss:120b-cloud', 'renamed:latest'];
    const { models } = await local.list({ kind: 'ollama', address: stub.url }, null);
    expect(models.map(({ runs }) => runs)).toEqual(['this_computer', 'elsewhere', 'elsewhere']);
  });

  it('makes no promise about a server on another computer', async () => {
    const elsewhere = new LocalModels({
      fetch: (url, init) => fetch(url.replace('http://192.168.1.4:11434', stub.url), init),
      totalMemory: 16e9,
      tested: () => null,
    });
    const server = { kind: 'ollama', address: 'http://192.168.1.4:11434' } as const;
    const { models } = await elsewhere.list(server, null);
    expect(models.map(({ runs }) => runs)).toEqual(['unknown', 'unknown']);
  });

  it('downloads a model and reports progress', async () => {
    const progress: (number | null)[] = [];
    const result = await local.download({ kind: 'ollama', address: stub.url }, 'small:latest', {
      key: null,
      onProgress: (fraction) => progress.push(fraction),
      signal: new AbortController().signal,
    });
    expect(result).toBe('done');
    expect(progress).toContain(0.4);
    const { models } = await local.list({ kind: 'ollama', address: stub.url }, null);
    expect(models.map(({ id }) => id)).toContain('small:latest');
  });

  it('sends the key for a download too', async () => {
    stub.state.requiredKey = 'secret';
    const server = { kind: 'ollama', address: stub.url } as const;
    const options = { key: 'secret', onProgress: () => {}, signal: new AbortController().signal };
    expect(await local.download(server, 'small:latest', options)).toBe('done');
  });

  it('uses a test for what the server does not say', async () => {
    stub.state.installed = ['undescribed:latest'];
    const server = { kind: 'ollama', address: stub.url } as const;
    expect((await local.list(server, null)).models).toMatchObject([{ tools: null }]);
    tested.set(`${stub.url} undescribed:latest`, { structured: 'json', tools: true });
    expect((await local.list(server, null)).models).toMatchObject([
      { tools: true, structured: 'json' },
    ]);
  });

  it('reports a failed download, and stops when cancelled', async () => {
    const server = { kind: 'ollama', address: stub.url } as const;
    const onProgress = () => {};
    const { signal } = new AbortController();
    expect(await local.download(server, 'missing', { key: null, onProgress, signal })).toBe(
      'failed',
    );

    stub.state.hang = true;
    const stop = new AbortController();
    const waiting = local.download(server, 'small:latest', {
      key: null,
      onProgress: (fraction) => fraction !== null && stop.abort(),
      signal: stop.signal,
    });
    expect(await waiting).toBe('cancelled');
  });
});

describe('LM Studio', () => {
  it('uses the context of the loaded copy, with or without /v1 in the address', async () => {
    stub.state.speaks.ollama = false;
    for (const address of [stub.url, `${stub.url}/v1`]) {
      const { models } = await local.list({ kind: 'lmstudio', address }, null);
      expect(models).toMatchObject([
        {
          id: 'google/gemma-4-26b-a4b',
          name: 'Gemma 4 26B A4B',
          contextLength: 4096,
          tools: true,
          structured: 'schema',
          tooBig: true,
        },
      ]);
    }
  });
});

describe('other servers', () => {
  const server = () => ({ kind: 'custom', address: `${stub.url}/v1` }) as const;

  it('marks models as untested until they have been tested', async () => {
    expect((await local.list(server(), null)).models).toMatchObject([
      { id: 'my-model', tools: null, structured: null, contextLength: null, runs: 'unknown' },
    ]);
    tested.set(`${stub.url}/v1 my-model`, { structured: 'json', tools: false });
    expect((await local.list(server(), null)).models).toMatchObject([
      { id: 'my-model', tools: false, structured: 'json' },
    ]);
  });

  it('sends the key when there is one, and says when it is refused', async () => {
    stub.state.requiredKey = 'secret';
    expect((await local.list(server(), null)).state).toBe('needs_key');
    expect((await local.list(server(), 'secret')).state).toBe('running');
  });
});

it('says when no server answers', async () => {
  const list = await local.list({ kind: 'ollama', address: 'http://127.0.0.1:1' }, null);
  expect(list).toEqual({ state: 'not_running', models: [] });
});

it('says when something else answers at the address', async () => {
  stub.state.speaks = { ollama: false, lmstudio: false, openai: false };
  const list = await local.list({ kind: 'ollama', address: stub.url }, null);
  expect(list).toEqual({ state: 'not_recognized', models: [] });
});

it('finds servers on their usual addresses', async () => {
  expect(await local.detect()).toEqual([{ kind: 'ollama', address: stub.url }]);
});
