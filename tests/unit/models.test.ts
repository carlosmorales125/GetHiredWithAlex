import { describe, expect, it } from 'vitest';
import { estimateCost, problemsFor, type ModelInfo } from '@shared/models';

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
    for (const task of ['resume', 'cover_letter', 'apply'] as const) {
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
