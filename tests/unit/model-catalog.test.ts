import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ModelCatalog, parseModels } from '../../src/main/services/model-catalog';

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
