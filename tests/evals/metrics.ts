/** What one run of the application graph gave. */
export interface RunResult {
  model: string;
  pair: string;
  language: string;
  /** `documents`: it wrote them; `fit_check`: it asked about a missing requirement. */
  outcome: 'documents' | 'fit_check' | 'error';
  expected: 'documents' | 'fit_check';
  /** The run error, when there was one. */
  error?: string;
  seconds: number;
  /** Model calls, retries included. */
  calls: number;
  /** What the checks still couldn't confirm after Alex tried again. */
  problems: number;
  /** Share of the resume's own job keywords in the tailored resume. */
  coverage: number | null;
  letterWords: number | null;
  letterTarget: number;
}

/** A keyword counts when the resume has it: tailoring may never add what isn't there. */
export function keywordCoverage(options: {
  keywords: string[];
  original: string;
  tailored: string;
  language: string;
}): { found: string[]; expected: string[] } {
  const has = (text: string, keyword: string) =>
    new RegExp(`(^|[^\\p{L}\\p{N}])${escape(keyword)}($|[^\\p{L}\\p{N}])`, 'iu').test(text);
  const expected = options.keywords
    // Translated documents translate words, but keep names such as tools and licenses.
    .filter((keyword) => options.language === 'en' || /[\p{Lu}\p{N}]/u.test(keyword))
    .filter((keyword) => has(options.original, keyword));
  return { found: expected.filter((keyword) => has(options.tailored, keyword)), expected };
}

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Words, also in scripts without spaces between them. */
export function letterWords(text: string, language: string): number {
  const segmenter = new Intl.Segmenter(language, { granularity: 'word' });
  return [...segmenter.segment(text)].filter(({ isWordLike }) => isWordLike).length;
}

/** Standard deviation: how far runs of the same pair differ. */
export function spread(values: number[]): number {
  if (values.length < 2) return 0;
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  return Math.sqrt(values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length);
}

const share = (part: number, whole: number) => (whole === 0 ? null : part / whole);
const mean = (values: number[]) =>
  values.length === 0 ? null : values.reduce((sum, value) => sum + value, 0) / values.length;

/** A letter within 40% of the length its style asks for. */
export const lengthOk = (run: RunResult) =>
  run.letterWords !== null &&
  Math.abs(run.letterWords - run.letterTarget) <= run.letterTarget * 0.4;

export interface ModelSummary {
  model: string;
  runs: number;
  /** Runs whose answers could be used (after Alex's own retry). */
  schemaPass: number | null;
  /** Runs that wrote documents with nothing left unconfirmed. */
  truthPass: number | null;
  /** Runs that wrote documents, or asked, when they should. */
  fitRight: number | null;
  coverage: number | null;
  lengthOk: number | null;
  /** Average spread of coverage between runs of the same pair. */
  coverageSpread: number | null;
  /** Average spread of letter length between runs of the same pair, in words. */
  lengthSpread: number | null;
  seconds: number | null;
  calls: number | null;
}

export function summarize(results: RunResult[]): ModelSummary[] {
  const models = [...new Set(results.map(({ model }) => model))];
  return models.map((model) => {
    const runs = results.filter((run) => run.model === model);
    const written = runs.filter(({ outcome }) => outcome === 'documents');
    const pairs = [...new Set(runs.map(({ pair }) => pair))];
    const spreadOf = (pick: (run: RunResult) => number | null) =>
      mean(
        pairs.map((pair) =>
          spread(
            written
              .filter((run) => run.pair === pair)
              .map(pick)
              .filter((value): value is number => value !== null),
          ),
        ),
      );
    return {
      model,
      runs: runs.length,
      schemaPass: share(runs.filter(({ outcome }) => outcome !== 'error').length, runs.length),
      truthPass: share(written.filter(({ problems }) => problems === 0).length, written.length),
      fitRight: share(runs.filter((run) => run.outcome === run.expected).length, runs.length),
      coverage: mean(
        written.map(({ coverage }) => coverage).filter((v): v is number => v !== null),
      ),
      lengthOk: share(written.filter(lengthOk).length, written.length),
      coverageSpread: spreadOf(({ coverage }) => coverage),
      lengthSpread: spreadOf(({ letterWords }) => letterWords),
      seconds: mean(runs.map(({ seconds }) => seconds)),
      calls: mean(runs.map(({ calls }) => calls)),
    };
  });
}
