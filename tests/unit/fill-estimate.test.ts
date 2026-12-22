import { describe, expect, it } from 'vitest';
import { fillEstimate, modelInfoOf, shownCost, USUAL_FORM_PAGES } from '@shared/fill-estimate';
import { estimateCost, type ModelInfo, type ModelOverview } from '@shared/models';

const model = (changes: Partial<ModelInfo> = {}): ModelInfo => ({
  provider: 'openrouter',
  id: 'a/b',
  name: 'B',
  contextLength: 200_000,
  tools: true,
  structured: 'schema',
  price: { input: 1e-6, output: 2e-6, highestInput: 2e-6, highestOutput: 4e-6 },
  sizeBytes: null,
  tooBig: false,
  runs: 'elsewhere',
  ...changes,
});
const local = model({ provider: 'local', id: 'qwen3:4b', price: null, runs: 'this_computer' });

describe('fillEstimate', () => {
  it('costs less together than by itself, for the same number of pages', () => {
    for (let pages = 1; pages <= 10; pages++) {
      const auto = fillEstimate({ apply: model() }, 'auto', { pages })!;
      const together = fillEstimate({ apply: model() }, 'together', { pages })!;
      expect(together, `${pages} pages`).toBeLessThan(auto);
      expect(together).toBeGreaterThan(0);
    }
  });

  it('by itself, counts the per-page share of the usual application, as before', () => {
    const usual = fillEstimate({ apply: model() }, 'auto')!;
    expect(usual).toBeCloseTo(estimateCost(model(), 'apply')!.usual);
    const twice = fillEstimate({ apply: model() }, 'auto', { pages: USUAL_FORM_PAGES * 2 })!;
    expect(twice).toBeCloseTo(usual * 2);
  });

  it('together, counts only placing fields on each page and the drafts asked for', () => {
    const none = fillEstimate({ apply: model() }, 'together', { pages: 3 })!;
    const one = fillEstimate({ apply: model() }, 'together', { pages: 1 })!;
    expect(none).toBeCloseTo(one * 3);
    // A draft is written by the cover letter's model.
    const writer = model({
      id: 'w/x',
      price: { input: 1e-5, output: 1e-5, highestInput: 1e-5, highestOutput: 1e-5 },
    });
    const drafted = fillEstimate({ apply: model(), draft: writer }, 'together', {
      pages: 3,
      drafts: 2,
    })!;
    expect(drafted).toBeGreaterThan(none);
    const withoutWriter = fillEstimate({ apply: model(), draft: null }, 'together', {
      pages: 3,
      drafts: 2,
    })!;
    expect(drafted).toBeGreaterThan(withoutWriter);
  });

  it('is free with local models and with free OpenRouter ones', () => {
    for (const pace of ['auto', 'together'] as const) {
      expect(fillEstimate({ apply: local }, pace)).toBe(0);
      const free = model({
        price: { input: 0, output: 0, highestInput: 0, highestOutput: 0 },
      });
      expect(fillEstimate({ apply: free, draft: local }, pace, { drafts: 3 })).toBe(0);
    }
  });

  it('knows nothing without a model', () => {
    expect(fillEstimate({ apply: null }, 'together')).toBeNull();
  });
});

describe('modelInfoOf', () => {
  const overview = {
    openRouter: { models: [model()] },
    local: { models: [local] },
  } as unknown as ModelOverview;
  it('finds the chosen model in its own provider’s list', () => {
    expect(modelInfoOf(overview, { provider: 'openrouter', model: 'a/b' })?.id).toBe('a/b');
    expect(modelInfoOf(overview, { provider: 'local', model: 'qwen3:4b' })?.provider).toBe('local');
    expect(modelInfoOf(overview, { provider: 'local', model: 'a/b' })).toBeNull();
    expect(modelInfoOf(overview, null)).toBeNull();
    expect(modelInfoOf(undefined, { provider: 'openrouter', model: 'a/b' })).toBeNull();
  });
});

describe('shownCost', () => {
  it('is free only for nothing, and never shows a few hundredths of a cent as $0.00', () => {
    expect(shownCost(null)).toBeNull();
    expect(shownCost(0)).toEqual({ kind: 'free' });
    expect(shownCost(0.00004)).toEqual({ kind: 'under', cost: 0.01 });
    expect(shownCost(0.0099)).toEqual({ kind: 'under', cost: 0.01 });
    expect(shownCost(0.01)).toEqual({ kind: 'about', cost: 0.01 });
    expect(shownCost(0.42)).toEqual({ kind: 'about', cost: 0.42 });
  });
});
