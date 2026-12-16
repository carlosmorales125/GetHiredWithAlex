import { expect, it } from 'vitest';
import { keywordCoverage, letterWords, spread, summarize, type RunResult } from '../evals/metrics';

it('counts only the job keywords the resume really has, and finds them in any case', () => {
  const coverage = keywordCoverage({
    keywords: ['Go', 'Kubernetes', 'Rust', 'PostgreSQL'],
    original: 'Built services in Go on Kubernetes with PostgreSQL.',
    tailored: 'Builds Go services on kubernetes.',
    language: 'en',
  });
  // Rust isn't in the resume, so it can't be asked for.
  expect(coverage).toEqual({
    found: ['Go', 'Kubernetes'],
    expected: ['Go', 'Kubernetes', 'PostgreSQL'],
  });
});

it('in other languages, only names (with capitals or digits) count, since words are translated', () => {
  const coverage = keywordCoverage({
    keywords: ['emergency', 'ACLS', 'RN'],
    original: 'Emergency nurse, RN, ACLS',
    tailored: 'Enfermera de urgencias, RN',
    language: 'es',
  });
  expect(coverage.expected).toEqual(['ACLS', 'RN']);
  expect(coverage.found).toEqual(['RN']);
});

it('counts words in scripts without spaces', () => {
  expect(letterWords('I would like to apply.', 'en')).toBe(5);
  expect(letterWords('応募したいと思います。', 'ja')).toBeGreaterThan(2);
});

it('measures how far runs differ', () => {
  expect(spread([1, 1, 1])).toBe(0);
  expect(spread([0, 2])).toBe(1);
  expect(spread([5])).toBe(0);
});

it('sums up runs by model', () => {
  const run = (over: Partial<RunResult>): RunResult => ({
    model: 'm',
    pair: 'p',
    language: 'en',
    outcome: 'documents',
    expected: 'documents',
    seconds: 10,
    calls: 4,
    problems: 0,
    coverage: 1,
    letterWords: 300,
    letterTarget: 320,
    ...over,
  });
  const [summary] = summarize([
    run({}),
    run({ problems: 2, coverage: 0.5 }),
    run({ outcome: 'error', coverage: null, letterWords: null }),
    run({
      pair: 'q',
      expected: 'fit_check',
      outcome: 'fit_check',
      coverage: null,
      letterWords: null,
    }),
  ]);
  expect(summary).toMatchObject({
    model: 'm',
    runs: 4,
    // An answer that could be used: everything but the error.
    schemaPass: 0.75,
    // Of the runs that wrote documents.
    truthPass: 0.5,
    fitRight: 0.75,
    coverage: 0.75,
    lengthOk: 1,
  });
});
