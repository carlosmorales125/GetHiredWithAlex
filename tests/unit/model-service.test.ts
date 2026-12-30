import { beforeEach, describe, expect, it } from 'vitest';
import type { LocalServer } from '@shared/local-server';
import type { ModelInfo } from '@shared/models';
import type { LocalServerKey } from '@shared/worker-protocol';
import { DEFAULT_SETTINGS, type Settings } from '@shared/settings';
import { PREFERRED_FREE_MODELS } from '../../src/main/harness/model-defaults';
import type { LocalModelList } from '../../src/main/services/local-models';
import type { ModelList } from '../../src/main/services/model-catalog';
import { ModelService } from '../../src/main/services/model-service';

const free = PREFERRED_FREE_MODELS[0]!;
const info = (id: string, changes: Partial<ModelInfo> = {}): ModelInfo => ({
  provider: 'openrouter',
  id,
  name: id,
  contextLength: 200_000,
  tools: true,
  structured: 'schema',
  price: { input: 0, output: 0, highestInput: 0, highestOutput: 0 },
  sizeBytes: null,
  tooBig: false,
  runs: 'elsewhere',
  ...changes,
});
const localInfo = (id: string, changes: Partial<ModelInfo> = {}) =>
  info(id, { provider: 'local', price: null, sizeBytes: 2e9, runs: 'this_computer', ...changes });

let settings: Settings;
let cloud: ModelList;
let local: LocalModelList;
let connected: boolean;
let key: LocalServerKey | null;
let service: ModelService;
let keysUsed: (string | null)[];
let listed: number;

beforeEach(() => {
  settings = { ...DEFAULT_SETTINGS };
  const price = { input: 1e-6, output: 1e-6, highestInput: 1e-6, highestOutput: 1e-6 };
  cloud = { state: 'current', models: [info(free), info('a/paid', { price })] };
  local = { state: 'running', models: [localInfo('llama3.2:latest')] };
  connected = true;
  key = null;
  keysUsed = [];
  listed = 0;
  service = new ModelService({
    openRouterUrl: 'https://openrouter.ai',
    settings: {
      get: () => settings,
      update: (patch) => (settings = { ...settings, ...patch }),
    },
    isConnected: () => connected,
    catalog: {
      list: () => {
        listed += 1;
        return Promise.resolve(cloud);
      },
    },
    local: {
      list: (_server, used) => {
        keysUsed.push(used);
        return Promise.resolve(local);
      },
      detect: () => Promise.resolve([]),
    },
    secrets: {
      get localServerKey() {
        return key;
      },
      setLocalServerKey: (value) => {
        key = value;
        return Promise.resolve();
      },
    },
    onSecretsChange: () => {},
  });
});

const chosen = async () => {
  const { tasks } = await service.overview();
  return Object.fromEntries(
    Object.entries(tasks).map(([task, { ref }]) => [task, ref && `${ref.provider} ${ref.model}`]),
  );
};

describe('the model for each task', () => {
  it('for requests to Alex stays the same when the model for resumes changes', async () => {
    const before = (await service.overview()).tasks.voice;
    expect(before).toEqual({ ref: { provider: 'openrouter', model: free }, automatic: true });
    settings.model_resume = { provider: 'openrouter', model: 'a/paid' };
    expect((await service.overview()).tasks.voice).toEqual(before);
    expect((await service.targets()).voice).toMatchObject({ model: free });
    settings.model_voice = { provider: 'openrouter', model: 'a/paid' };
    settings.model_resume = null;
    const { resume, voice } = (await service.overview()).tasks;
    expect(voice).toEqual({ ref: settings.model_voice, automatic: false });
    expect(resume.automatic).toBe(true);
    // A model on a provider that is off isn't used.
    settings.model_voice = { provider: 'local', model: 'gone' };
    expect((await service.overview()).tasks.voice).toEqual(before);
  });
  it('for requests to Alex is the one for resumes when no other can do it', async () => {
    cloud = { ...cloud, models: cloud.models.filter(({ id }) => id === 'a/paid') };
    settings.model_resume = { provider: 'openrouter', model: 'a/paid' };
    expect((await service.overview()).tasks.voice.ref).toEqual(settings.model_resume);
  });
  it('is a free OpenRouter model at first', async () => {
    const ref = `openrouter ${free}`;
    expect(await chosen()).toEqual({ resume: ref, cover_letter: ref, apply: ref, voice: ref });
  });
  it('is nothing before any provider is set up', async () => {
    connected = false;
    expect(await chosen()).toEqual({ resume: null, cover_letter: null, apply: null, voice: null });
    expect(await service.targets()).toEqual({});
    // Someone who uses local models only never contacts OpenRouter.
    expect(listed).toBe(0);
  });
  it('is local with only a local server', async () => {
    connected = false;
    settings.use_local = true;
    const ref = 'local llama3.2:latest';
    expect(await chosen()).toEqual({ resume: ref, cover_letter: ref, apply: ref, voice: ref });
    expect((await service.overview()).allLocal).toBe(true);
  });
  it('is local for writing and OpenRouter for applying with both', async () => {
    settings.use_local = true;
    expect(await chosen()).toEqual({
      resume: 'local llama3.2:latest',
      cover_letter: 'local llama3.2:latest',
      apply: `openrouter ${free}`,
      voice: 'local llama3.2:latest',
    });
    expect((await service.overview()).allLocal).toBe(false);
    // Applying doesn't count when the user turned the browser agent off.
    settings.browser_agent = 'off';
    expect((await service.overview()).allLocal).toBe(true);
  });
  it('is the one the user picked, also while the list is unavailable', async () => {
    settings.model_resume = { provider: 'openrouter', model: 'a/paid' };
    cloud = { state: 'unavailable', models: [] };
    const { tasks } = await service.overview();
    expect(tasks.resume).toEqual({ ref: settings.model_resume, automatic: false });
    expect((await service.targets()).resume).toMatchObject({ model: 'a/paid', free: false });
  });
  it('falls back when the provider of the picked model is turned off', async () => {
    settings.model_resume = { provider: 'local', model: 'llama3.2:latest' };
    expect((await service.overview()).tasks.resume).toMatchObject({
      ref: { provider: 'openrouter' },
      automatic: true,
    });
  });
  it.each(['elsewhere', 'unknown'] as const)(
    'never calls a picked model private when it runs %s',
    async (runs) => {
      settings.use_local = true;
      settings.browser_agent = 'off';
      settings.model_resume = { provider: 'local', model: 'picked' };
      local.models = [localInfo('llama3.2:latest'), localInfo('picked', { runs })];
      expect((await service.overview()).allLocal).toBe(false);
      // Nothing is known about a model that isn't in the list.
      local.models = [localInfo('llama3.2:latest')];
      expect((await service.overview()).allLocal).toBe(false);
    },
  );
});

describe('targets', () => {
  it('describes OpenRouter', async () => {
    expect((await service.targets()).apply).toEqual({
      provider: 'openrouter',
      baseUrl: 'https://openrouter.ai/api/v1',
      model: free,
      structured: 'schema',
      contextLength: 200_000,
      free: true,
    });
  });
  it('asks Ollama for the context in the settings, up to what the model can hold', async () => {
    settings = { ...settings, use_local: true, use_openrouter: false };
    settings.local_context = { resume: 65_536, cover_letter: 16_384, apply: 32_768 };
    local.models = [localInfo('llama3.2:latest', { contextLength: 40_000 })];
    expect(await service.targets()).toMatchObject({
      resume: { provider: 'ollama', baseUrl: 'http://localhost:11434', contextLength: 40_000 },
      cover_letter: { contextLength: 16_384 },
    });
  });
  it.each<[LocalServer, string]>([
    [{ kind: 'lmstudio', address: 'http://localhost:1234' }, 'http://localhost:1234/v1'],
    [{ kind: 'lmstudio', address: 'http://localhost:1234/v1' }, 'http://localhost:1234/v1'],
    [{ kind: 'custom', address: 'http://localhost:8080/v1' }, 'http://localhost:8080/v1'],
  ])('uses the OpenAI address of %j', async (local_server, baseUrl) => {
    settings = { ...settings, use_local: true, use_openrouter: false, local_server };
    expect((await service.targets()).resume).toMatchObject({
      provider: 'openai_compatible',
      baseUrl,
    });
  });
});

describe('setLocalServer', () => {
  it('saves a checked address and turns local models on', async () => {
    expect(await service.setLocalServer({ kind: 'custom', address: 'localhost:9/v1/' })).toBe('ok');
    expect(settings).toMatchObject({
      use_local: true,
      local_server: { kind: 'custom', address: 'http://localhost:9/v1' },
    });
  });
  it('refuses an unsafe address and changes nothing', async () => {
    const before = settings;
    const server = { kind: 'custom', address: 'http://ai.example.com' } as const;
    expect(await service.setLocalServer(server)).toBe('needs_https');
    expect(settings).toBe(before);
  });
  it('never sends a key to a different server than the one it was entered for', async () => {
    await service.setLocalServer({ kind: 'custom', address: 'http://localhost:9/v1', key: 'k' });
    const bound = { address: 'http://localhost:9/v1', key: 'k' };
    expect(key).toEqual(bound);
    await service.setLocalServer({ kind: 'custom', address: 'http://localhost:9/v1' });
    expect(key).toEqual(bound);
    await service.setLocalServer({ kind: 'custom', address: 'https://other.example.com/v1' });
    expect(key).toBeNull();
  });
  it('does not use a key whose address is not the current one', async () => {
    settings.use_local = true;
    key = { address: 'http://localhost:9/v1', key: 'k' };
    await service.overview();
    expect(keysUsed).toEqual([null]);
  });
});
