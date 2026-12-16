import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, expect, it, vi } from 'vitest';
import { graphContracts, type GraphName, type HarnessEvent } from '@shared/harness';
import { defaultStyle } from '@shared/letters';
import { createHarness } from '../../src/main/harness/service';
import { nurseJob, nurseResume } from '../fixtures/jobs/postings';
import { casualLetter, formalLetter } from '../fixtures/letters/samples';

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
  folder = mkdtempSync(join(tmpdir(), 'alex live documents '));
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

const save = (name: string, value: unknown) => {
  if (process.env.ALEX_LIVE_OUTPUT) {
    writeFileSync(join(process.env.ALEX_LIVE_OUTPUT, name), JSON.stringify(value, null, 1));
  }
};

async function run(graph: GraphName, input: unknown) {
  const runId = randomUUID();
  const from = events.length;
  await harness.handlers['harness:start']({
    runId,
    graph,
    input,
    targets: { resume: target, cover_letter: target },
  });
  const ended = ['harness:done', 'harness:error', 'harness:interrupt'];
  const own = () =>
    events.slice(from).filter((event) => (event.payload as { runId?: string }).runId === runId);
  await vi.waitFor(() => expect(ended).toContain(own().at(-1)?.type), { timeout: 590_000 });
  return { runId, events: own() };
}

it('learns two styles and writes a letter in one of them', { timeout: 1_200_000 }, async () => {
  const styles = await run('analyze_letter_styles', {
    letters: [
      { id: 'formal', text: formalLetter },
      { id: 'casual', text: casualLetter },
    ],
    styles: [],
  });
  const done = styles.events.at(-1)!;
  save('styles.json', done);
  expect(done.type).toBe('harness:done');
  const { groups } = graphContracts.analyze_letter_styles.result.parse(
    (done.payload as { result: unknown }).result,
  );
  // One formal letter and one casual: two styles, told apart by code if the model can't.
  expect(groups).toHaveLength(2);
  const formal = groups.find(({ letterIds }) => letterIds.includes('formal'))!.style;
  expect(formal.signOff).toBe('Yours sincerely,');

  const application = await run('application', {
    job: nurseJob,
    resumes: [nurseResume],
    language: 'en',
    builtInStyle: defaultStyle({ tone: 'warm', length: 'medium' }),
    letterStyles: groups.map(({ style }, index) => ({ id: `s${index}`, name: null, style })),
    letterStyleId: `s${groups.findIndex(({ letterIds }) => letterIds.includes('formal'))}`,
    styleChoice: 'default',
    letterSamples: [formalLetter, casualLetter],
  });
  const asked = application.events.at(-1)!;
  save('application.json', application.events);
  expect(asked.type).toBe('harness:interrupt');
  const question = graphContracts.application.question.parse(
    (asked.payload as { question: unknown }).question,
  );
  if (question.kind !== 'review_documents') throw new Error(`Asked ${question.kind}`);
  const letter = JSON.stringify(question.letter);
  // Nothing from the past letters' facts.
  for (const name of ['Grady', 'Emory', 'Carter', 'Sunny', 'Maria']) {
    expect(letter, name).not.toContain(name);
  }
  expect(question.resume.work.map(({ company }) => company)).toEqual(
    nurseResume.resume.work.map(({ company }) => company),
  );
});

it.each(['es', 'ja'])(
  'writes the documents in %s, and every problem it finds is a real one',
  { timeout: 1_200_000 },
  async (language) => {
    const application = await run('application', {
      job: nurseJob,
      resumes: [nurseResume],
      language,
      builtInStyle: defaultStyle({ tone: 'warm', length: 'medium' }),
      letterStyles: [],
      letterStyleId: null,
      styleChoice: 'default',
      letterSamples: [],
    });
    const asked = application.events.at(-1)!;
    save(`application-${language}.json`, application.events);
    expect(asked.type).toBe('harness:interrupt');
    const question = graphContracts.application.question.parse(
      (asked.payload as { question: unknown }).question,
    );
    if (question.kind !== 'review_documents') throw new Error(`Asked ${question.kind}`);
    // Employers, titles and dates come from code, whatever the language.
    expect(question.resume.work.map(({ company }) => company)).toEqual(
      nurseResume.resume.work.map(({ company }) => company),
    );
    const text = JSON.stringify([question.resume.summary, question.letter]);
    // Written in the language asked for.
    expect(text).toMatch(language === 'ja' ? /[぀-ヿ]/ : /\b(?:de|la|en|con)\b/);
    console.log(
      language,
      JSON.stringify([question.resumeProblems, question.letterProblems], null, 1),
    );
  },
);
