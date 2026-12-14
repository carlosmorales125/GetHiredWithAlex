import { describe, expect, it } from 'vitest';
import type { ModelInfo } from '@shared/models';
import { chooseModel, PREFERRED_FREE_MODELS } from '../../src/main/harness/model-defaults';

const free = (id: string, changes: Partial<ModelInfo> = {}): ModelInfo => ({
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
const local = (id: string, sizeBytes: number, changes: Partial<ModelInfo> = {}) =>
  free(id, { provider: 'local', price: null, sizeBytes, runs: 'this_computer', ...changes });
const paid = free('a/paid', {
  price: { input: 1, output: 1, highestInput: 1, highestOutput: 1 },
});
const router = free('openrouter/free');
const preferred = PREFERRED_FREE_MODELS[0]!;

describe('chooseModel', () => {
  it('prefers the listed free models, then the largest context', () => {
    const big = free('x/big:free', { contextLength: 900_000 });
    const small = free('x/small:free');
    expect(chooseModel('resume', [small, big, router, free(preferred), paid])).toBe(preferred);
    expect(chooseModel('resume', [small, big, router, paid])).toBe('x/big:free');
  });
  it('uses the free router only when nothing else fits, and never a paid model', () => {
    expect(chooseModel('apply', [router, free('x/weak:free', { tools: false }), paid])).toBe(
      'openrouter/free',
    );
    expect(chooseModel('resume', [paid])).toBeNull();
  });
  it('picks the largest local model that fits this computer', () => {
    const models = [local('s', 2e9), local('m', 6e9), local('xl', 24e9, { tooBig: true })];
    expect(chooseModel('resume', models)).toBe('m');
  });
  it('accepts a tested local model whose server does not tell its context', () => {
    expect(chooseModel('resume', [local('s', 0, { contextLength: null })])).toBe('s');
  });
  it('never picks a model that sends the text to the internet through a local server', () => {
    expect(chooseModel('resume', [local('big:cloud', 9e9, { runs: 'elsewhere' })])).toBeNull();
  });
  it('never picks an untested local model', () => {
    expect(chooseModel('apply', [local('s', 2e9, { tools: null })])).toBeNull();
  });
});
