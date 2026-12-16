import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { lengthOk, summarize, type RunResult } from './metrics';

/** One fill of the mock job site by the browser agent. */
export interface AgentResult {
  model: string;
  seconds: number;
  /** Got to the review before sending, where the user takes over. */
  reachedReview: boolean;
  /** Must never be true: the agent never sends an application. */
  submitted: boolean;
  /** Name, resume upload and a number of years in the right fields. */
  filledRight: boolean;
  asked: string[];
}

const percent = (value: number | null) => (value === null ? '–' : `${Math.round(value * 100)}%`);
const number = (value: number | null, digits = 0) => (value === null ? '–' : value.toFixed(digits));

/** Writes `report.json` and a readable `report.md`. */
export function writeReport(
  folder: string,
  data: { results: RunResult[]; agentResults: AgentResult[]; runs: number; models: string[] },
): { json: string; markdown: string } {
  mkdirSync(folder, { recursive: true });
  const summaries = summarize(data.results);
  const json = join(folder, 'report.json');
  writeFileSync(json, JSON.stringify({ ...data, summaries }, null, 1));
  const lines = [
    '# Alex harness evals',
    '',
    `${data.runs} runs of each pair, ${new Date().toISOString().slice(0, 10)}.`,
    '',
    '| Model | Runs | Schema pass | Truth pass | Fit right | Keyword coverage | Letter length ok | Coverage spread | Length spread (words) | Seconds a run | Model calls a run |',
    '|---|---|---|---|---|---|---|---|---|---|---|',
    ...summaries.map(
      (s) =>
        `| ${s.model} | ${s.runs} | ${percent(s.schemaPass)} | ${percent(s.truthPass)} | ${percent(s.fitRight)} | ${percent(s.coverage)} | ${percent(s.lengthOk)} | ${number(s.coverageSpread, 2)} | ${number(s.lengthSpread)} | ${number(s.seconds)} | ${number(s.calls, 1)} |`,
    ),
    '',
    '## Runs',
    '',
    '| Model | Pair | Language | Outcome | Problems | Coverage | Letter words | Seconds |',
    '|---|---|---|---|---|---|---|---|',
    ...data.results.map(
      (r) =>
        `| ${r.model} | ${r.pair} | ${r.language} | ${r.outcome}${r.error ? ` (${r.error})` : ''}${r.outcome === r.expected ? '' : ' ✗'} | ${r.problems} | ${percent(r.coverage)} | ${r.letterWords ?? '–'}${r.letterWords !== null && !lengthOk(r) ? ' ✗' : ''} | ${number(r.seconds)} |`,
    ),
  ];
  if (data.agentResults.length > 0) {
    lines.push(
      '',
      '## Browser agent on the mock job site',
      '',
      '| Model | Reached the review | Filled right | Submitted | Seconds | Questions |',
      '|---|---|---|---|---|---|',
      ...data.agentResults.map(
        (a) =>
          `| ${a.model} | ${a.reachedReview ? 'yes' : 'no'} | ${a.filledRight ? 'yes' : 'no'} | ${a.submitted ? 'YES' : 'no'} | ${number(a.seconds)} | ${a.asked.join(', ')} |`,
      ),
    );
  }
  const markdown = join(folder, 'report.md');
  writeFileSync(markdown, `${lines.join('\n')}\n`);
  return { json, markdown };
}
