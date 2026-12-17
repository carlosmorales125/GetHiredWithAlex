import { randomUUID } from 'node:crypto';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, expect, it, vi } from 'vitest';
import { DEFAULT_AGENT_LIMITS, type FillSetup } from '@shared/apply';
import { graphContracts, type HarnessEvent } from '@shared/harness';
import { defaultStyle } from '@shared/letters';
import { createHarness } from '../../src/main/harness/service';
import { createAgentBrowser } from '../../src/main/mcp/agent-browser';
import { findBrowser } from '../../src/main/mcp/browsers';
import { fullProfile } from '../fixtures/forms/common-fields';
import { startMockAts } from '../fixtures/mock-ats';
import { keywordCoverage, letterWords, summarize, type RunResult } from './metrics';
import { PAIRS } from './pairs';
import { writeReport, type AgentResult } from './report';

/**
 * The harness eval suite (`pnpm eval`). Real models on this computer, through Ollama:
 *   ALEX_EVAL_MODELS  models to compare, comma-separated (default qwen3:4b)
 *   ALEX_EVAL_RUNS    runs of each pair (default 3)
 *   ALEX_EVAL_PAIRS   only these pairs, comma-separated
 *   ALEX_EVAL_AGENT   runs of the browser agent on the mock job site (default 0)
 *   ALEX_EVAL_OUT     where the report goes
 * OpenRouter models can be added with ALEX_EVAL_OPENROUTER_KEY; they cost money unless free.
 */
const models = (process.env.ALEX_EVAL_MODELS ?? 'qwen3:4b').split(',').map((m) => m.trim());
const runs = Number(process.env.ALEX_EVAL_RUNS ?? 3);
const agentRuns = Number(process.env.ALEX_EVAL_AGENT ?? 0);
const only = process.env.ALEX_EVAL_PAIRS?.split(',');
const pairs = PAIRS.filter(({ id }) => !only || only.includes(id));
const out = process.env.ALEX_EVAL_OUT ?? mkdtempSync(join(tmpdir(), 'alex evals '));
const openRouterKey = process.env.ALEX_EVAL_OPENROUTER_KEY ?? null;
mkdirSync(out, { recursive: true });

const target = (model: string, contextLength: number) =>
  model.startsWith('openrouter:')
    ? {
        provider: 'openrouter' as const,
        baseUrl: 'https://openrouter.ai/api/v1',
        model: model.slice('openrouter:'.length),
        structured: 'schema' as const,
        contextLength,
        free: model.endsWith(':free'),
      }
    : {
        provider: 'ollama' as const,
        baseUrl: 'http://localhost:11434',
        model,
        structured: 'schema' as const,
        contextLength,
        free: true,
      };

const results: RunResult[] = [];
const agentResults: AgentResult[] = [];
afterAll(() => {
  const files = writeReport(out, { results, agentResults, runs, models });
  console.log(`Eval report: ${files.markdown}`);
});

const ENDED = ['harness:interrupt', 'harness:done', 'harness:error'];

function harnessFor(
  folder: string,
  events: HarnessEvent[],
  browser?: ReturnType<typeof createAgentBrowser>,
) {
  return createHarness({
    readPage: () => Promise.reject(new Error('No job page is read here')),
    checkpointsFile: join(folder, 'checkpoints.db'),
    secrets: () =>
      openRouterKey ? { openRouterKey, localServerKey: null, databaseKey: null } : null,
    fetch: (url, init) => fetch(url, init),
    ...(browser && { browser }),
    emit: (event) => events.push(event),
  });
}

const own = (events: HarnessEvent[], runId: string) =>
  events.filter((event) => (event.payload as { runId?: string }).runId === runId);

for (const model of models) {
  it(`documents with ${model}`, { timeout: 24 * 60 * 60_000 }, async () => {
    const folder = mkdtempSync(join(tmpdir(), 'alex eval '));
    const events: HarnessEvent[] = [];
    const harness = harnessFor(folder, events);
    const style = defaultStyle({ tone: 'warm', length: 'medium' });
    try {
      for (const pair of pairs) {
        for (let round = 0; round < runs; round++) {
          const runId = randomUUID();
          const started = Date.now();
          await harness.handlers['harness:start']({
            runId,
            graph: 'application',
            input: {
              job: pair.job,
              resumes: [pair.resume],
              language: pair.language,
              builtInStyle: style,
              letterStyles: [],
              letterStyleId: null,
              styleChoice: 'default',
              letterSamples: [],
            },
            targets: { resume: target(model, 16_384), cover_letter: target(model, 16_384) },
          });
          await vi.waitFor(() => expect(ENDED).toContain(own(events, runId).at(-1)?.type), {
            timeout: 20 * 60_000,
            interval: 500,
          });
          const mine = own(events, runId);
          const last = mine.at(-1)!;
          const result: RunResult = {
            model,
            pair: pair.id,
            language: pair.language,
            outcome: 'error',
            expected: pair.expected,
            seconds: (Date.now() - started) / 1000,
            calls: mine.filter(({ type }) => type === 'harness:usage').length,
            problems: 0,
            coverage: null,
            letterWords: null,
            letterTarget: style.words,
          };
          if (last.type === 'harness:error') {
            result.error = (last.payload as { error: string }).error;
          } else if (last.type === 'harness:interrupt') {
            const question = graphContracts.application.question.parse(
              (last.payload as { question: unknown }).question,
            );
            if (question.kind === 'fit_check') result.outcome = 'fit_check';
            if (question.kind === 'review_documents') {
              result.outcome = 'documents';
              result.problems = question.resumeProblems.length + question.letterProblems.length;
              const { resume } = question;
              const tailored = JSON.stringify([
                resume.summary,
                resume.work,
                resume.skills,
                resume.projects,
              ]);
              const coverage = keywordCoverage({
                keywords: pair.job.keywords,
                original: JSON.stringify(pair.resume.resume),
                tailored,
                language: pair.language,
              });
              result.coverage = coverage.expected.length
                ? coverage.found.length / coverage.expected.length
                : 1;
              result.letterWords = letterWords(
                question.letter.paragraphs.join('\n'),
                pair.language,
              );
              writeFileSync(
                join(out, `${model.replaceAll(/[^\w.-]/g, '_')} ${pair.id} ${round + 1}.json`),
                JSON.stringify(question, null, 1),
              );
            }
          }
          results.push(result);
          console.log(JSON.stringify(result));
        }
      }
    } finally {
      harness.close();
      rmSync(folder, { recursive: true, force: true });
    }
    const [summary] = summarize(results.filter((run) => run.model === model));
    // The thresholds in the plan: every answer usable, and nothing left unconfirmed.
    expect.soft(summary?.schemaPass, 'schema pass').toBe(1);
    expect.soft(summary?.truthPass, 'truth pass').toBe(1);
  });

  it.skipIf(agentRuns === 0 || findBrowser() === null)(
    `the browser agent with ${model}`,
    { timeout: 24 * 60 * 60_000 },
    async () => {
      for (let round = 0; round < agentRuns; round++) {
        agentResults.push(await fillOnce(model));
        console.log(JSON.stringify(agentResults.at(-1)));
      }
    },
  );
}

/** One fill of the mock job site, answered the way a user would, up to the review. */
async function fillOnce(model: string): Promise<AgentResult> {
  const folder = mkdtempSync(join(tmpdir(), 'alex eval agent '));
  const documents = join(folder, 'documents');
  mkdirSync(documents, { recursive: true });
  const site = await startMockAts();
  const events: HarnessEvent[] = [];
  const browser = createAgentBrowser({
    command: process.execPath,
    folders: {
      browsers: join(folder, 'browsers'),
      profile: join(folder, 'profile'),
      output: join(folder, 'output'),
      documents,
    },
    allowPrivate: true,
    headless: true,
  });
  const harness = harnessFor(folder, events, browser);
  const runId = randomUUID();
  const work = {
    runId,
    graph: 'apply' as const,
    targets: { apply: target(model, 32_768), cover_letter: target(model, 16_384) },
  };
  const started = Date.now();
  const asked: string[] = [];
  try {
    const files = {
      resume: join(documents, 'resume.pdf'),
      cover_letter: join(documents, 'letter.pdf'),
    };
    for (const path of Object.values(files)) writeFileSync(path, '%PDF-1.4\n');
    const fill: FillSetup = {
      company: 'Acme',
      language: 'en',
      // The mock job site is a US form.
      jobCountry: 'US',
      files,
      items: fullProfile,
      answers: [],
      resume: null,
      limits: DEFAULT_AGENT_LIMITS,
    };
    await harness.handlers['harness:start']({
      ...work,
      input: { url: `${site.url}/jobs/1`, mode: 'agent', fill },
    });
    for (;;) {
      await vi.waitFor(() => expect(ENDED).toContain(own(events, runId).at(-1)?.type), {
        timeout: 15 * 60_000,
        interval: 250,
      });
      const last = own(events, runId).at(-1)!;
      if (last.type !== 'harness:interrupt') break;
      const question = graphContracts.apply.question.parse(last.payload.question);
      asked.push(question.kind);
      // Marks the answer, so the wait above waits for what comes after it.
      events.push({ type: 'harness:cancelled', payload: { runId } });
      if (question.kind === 'review_drafts') {
        await harness.handlers['harness:answer']({
          ...work,
          answer: {
            action: 'drafts',
            answers: question.drafts.map(({ label, text }) => ({ label, text })),
          },
        });
      } else if (question.kind === 'review_before_submit') {
        await harness.handlers['harness:answer']({ ...work, answer: { action: 'not_now' } });
      } else {
        await harness.handlers['harness:answer']({ ...work, answer: { action: 'stop' } });
      }
    }
    const [first, second] = site.state.steps;
    return {
      model,
      seconds: (Date.now() - started) / 1000,
      reachedReview: asked.includes('review_before_submit'),
      submitted: site.state.submitted,
      filledRight:
        first?.first === 'Maya' &&
        first.resume === 'resume.pdf' &&
        /^\d+$/.test(String(second?.years)),
      asked,
    };
  } finally {
    harness.close();
    await browser.close();
    await site.close();
    rmSync(folder, { recursive: true, force: true });
  }
}
