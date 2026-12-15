import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, expect, it, vi } from 'vitest';
import { graphContracts, type HarnessEvent } from '@shared/harness';
import { draftInput } from '../../src/main/personal/draft';
import { createHarness } from '../../src/main/harness/service';
import { fullProfile, item } from '../fixtures/forms/common-fields';
import { nurseResume } from '../fixtures/jobs/postings';

/** Needs Ollama running. Set ALEX_LIVE_MODEL to use another installed model. */
const model = process.env.ALEX_LIVE_MODEL ?? 'qwen3:4b';
const target = {
  provider: 'ollama' as const,
  baseUrl: 'http://localhost:11434',
  model,
  structured: 'schema' as const,
  contextLength: 16_384,
  free: true,
};

let folder: string;
let events: HarnessEvent[];
let harness: ReturnType<typeof createHarness>;
beforeAll(() => {
  folder = mkdtempSync(join(tmpdir(), 'alex live draft '));
  events = [];
  harness = createHarness({
    readPage: () => Promise.reject(new Error('No page')),
    checkpointsFile: join(folder, 'checkpoints.db'),
    secrets: () => null,
    fetch: (url, init) => fetch(url, init),
    emit: (event) => events.push(event),
  });
});
afterAll(() => {
  harness.close();
  rmSync(folder, { recursive: true, force: true });
});

const questions = [
  'Tell us about a time you led a team through a hard shift.',
  'Why are you interested in this role?',
  'Describe a mistake you made at work and what you learned.',
];

it.each(questions)(
  'drafts an answer to "%s" from the facts only',
  { timeout: 600_000 },
  async (text) => {
    const question = item('answer', { question: text, answer: '' });
    const supervised = item('job', {
      company: 'Peachtree Valley Medical Center',
      title: 'Charge Nurse',
      start: '2019-03',
      current: true,
      responsibilities:
        'Led a team of 9 nurses on the night shift in a 40-bed emergency department.',
      supervisorName: 'Linda Park',
      supervisorContact: 'linda.park@example.com',
    });
    const input = draftInput(question, [...fullProfile, question, supervised], nurseResume, 'en');
    const runId = randomUUID();
    const from = events.length;
    await harness.handlers['harness:start']({
      runId,
      graph: 'draft_answer',
      input,
      targets: { cover_letter: target },
    });
    const own = () =>
      events.slice(from).filter((event) => (event.payload as { runId?: string }).runId === runId);
    await vi.waitFor(
      () => expect(['harness:done', 'harness:error']).toContain(own().at(-1)?.type),
      { timeout: 590_000 },
    );
    const done = own().at(-1)!;
    expect(done.type).toBe('harness:done');
    const result = graphContracts.draft_answer.result.parse(
      (done.payload as { result: unknown }).result,
    );
    if (process.env.ALEX_LIVE_OUTPUT) {
      writeFileSync(
        join(process.env.ALEX_LIVE_OUTPUT, `draft-${questions.indexOf(text)}.json`),
        JSON.stringify(result, null, 1),
      );
    }
    console.log(text, '\n', result.answer, '\n', result.problems);
    expect(result.answer.length).toBeGreaterThan(40);
    for (const hidden of ['maya.okafor@example.com', 'linda.park@example.com', '150000']) {
      expect(result.answer).not.toContain(hidden);
    }
    expect(result.answer).not.toMatch(/\{\{/);
  },
);
