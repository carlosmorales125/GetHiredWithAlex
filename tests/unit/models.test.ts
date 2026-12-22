import { describe, expect, it } from 'vitest';
import {
  cheaperForApply,
  estimateCost,
  freeVoiceRequests,
  problemsFor,
  type ModelInfo,
} from '@shared/models';

const model = (changes: Partial<ModelInfo> = {}): ModelInfo => ({
  provider: 'openrouter',
  id: 'a/b',
  name: 'B',
  contextLength: 200_000,
  tools: true,
  structured: 'schema',
  price: { input: 1e-6, output: 2e-6, highestInput: 1e-6, highestOutput: 2e-6 },
  sizeBytes: null,
  tooBig: false,
  runs: 'elsewhere',
  ...changes,
});

describe('problemsFor', () => {
  it('finds nothing wrong with a capable model', () => {
    for (const task of ['resume', 'cover_letter', 'apply', 'voice'] as const) {
      expect(problemsFor(model(), task)).toEqual([]);
    }
  });
  it('needs tools for applying only', () => {
    expect(problemsFor(model({ tools: false }), 'apply')).toEqual(['no_tools']);
    expect(problemsFor(model({ tools: false }), 'resume')).toEqual([]);
  });
  it('flags a context that is too small for the task', () => {
    expect(problemsFor(model({ contextLength: 4096 }), 'resume')).toEqual(['small_context']);
    expect(problemsFor(model({ contextLength: 16_384 }), 'resume')).toEqual([]);
    expect(problemsFor(model({ contextLength: 16_384 }), 'apply')).toEqual(['small_context']);
  });
  it('warns about what is unknown and what does not fit in memory', () => {
    expect(problemsFor(model({ tools: null }), 'apply')).toEqual(['untested']);
    expect(problemsFor(model({ contextLength: null }), 'resume')).toEqual(['unknown_context']);
    expect(problemsFor(model({ structured: null }), 'resume')).toEqual(['untested']);
    expect(problemsFor(model({ tooBig: true }), 'resume')).toEqual(['too_big']);
  });
});

it('warns when a model on the local server really runs on the internet', () => {
  const cloud = model({ provider: 'local', price: null, runs: 'elsewhere' });
  expect(problemsFor(cloud, 'resume')).toEqual(['sends_out']);
  expect(problemsFor({ ...cloud, runs: 'this_computer' }, 'resume')).toEqual([]);
  expect(problemsFor(model(), 'resume')).toEqual([]);
});

describe('estimateCost', () => {
  it('multiplies live prices by the typical size of the task', () => {
    const cost = estimateCost(model(), 'resume')!;
    expect(cost.usual).toBeGreaterThan(0);
    expect(cost.highest).toBe(cost.usual);
    expect(estimateCost(model(), 'apply')!.usual).toBeGreaterThan(cost.usual);
  });
  it('shows the highest price when prices change during the day', () => {
    const price = { input: 1e-6, output: 2e-6, highestInput: 2e-6, highestOutput: 4e-6 };
    const cost = estimateCost(model({ price }), 'resume')!;
    expect(cost.highest).toBeCloseTo(cost.usual * 2);
  });
  it('knows no price for a local model', () => {
    expect(estimateCost(model({ provider: 'local', price: null }), 'resume')).toBeNull();
  });
});

describe('cheaperForApply', () => {
  const priced = (id: string, perToken: number, tools: boolean | null = true): ModelInfo => ({
    ...model({ id, name: id }),
    tools,
    price: { input: perToken, output: perToken, highestInput: perToken, highestOutput: perToken },
  });
  const models = [
    priced('pricey', 0.00001),
    priced('middle', 0.000005),
    priced('cheap', 0.000001),
    priced('cheaper', 0.0000005),
    priced('cheapest', 0.0000001),
    priced('no-tools', 0.0000001, false),
    priced('free', 0),
  ];

  it('offers up to three models that can fill forms for less, cheapest first', () => {
    const offered = cheaperForApply(models, { provider: 'openrouter', model: 'pricey' });
    expect(offered.map(({ model }) => model.id)).toEqual(['free', 'cheapest', 'cheaper']);
    expect(offered[1]!.cost).toBeCloseTo(0.0000001 * (400_000 + 10_000));
  });

  it('offers nothing for a free model, a local one, or none', () => {
    expect(cheaperForApply(models, { provider: 'openrouter', model: 'free' })).toEqual([]);
    expect(cheaperForApply(models, { provider: 'local', model: 'qwen3:4b' })).toEqual([]);
    expect(cheaperForApply(models, null)).toEqual([]);
  });
});

describe('freeVoiceRequests', () => {
  const free = model({
    id: 'a/b:free',
    price: { input: 0, output: 0, highestInput: 0, highestOutput: 0 },
  });
  const overview = (ref: { provider: 'openrouter' | 'local'; model: string } | null) => ({
    openRouter: { models: [free, model()] },
    local: { models: [model({ provider: 'local', id: 'qwen3:4b', price: null })] },
    tasks: { voice: { ref } },
  });
  const left = { limit: 50, remaining: 12 };

  it('counts requests left today only for a free OpenRouter model', () => {
    expect(freeVoiceRequests(overview({ provider: 'openrouter', model: 'a/b:free' }), left)).toBe(
      12,
    );
    expect(freeVoiceRequests(overview({ provider: 'openrouter', model: 'a/b' }), left)).toBe(null);
    expect(freeVoiceRequests(overview({ provider: 'local', model: 'qwen3:4b' }), left)).toBe(null);
    expect(freeVoiceRequests(overview(null), left)).toBe(null);
    expect(freeVoiceRequests(overview({ provider: 'openrouter', model: 'a/b:free' }), null)).toBe(
      null,
    );
  });
});
