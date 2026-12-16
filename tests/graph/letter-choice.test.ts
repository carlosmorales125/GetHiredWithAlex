import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { ResumeForRun } from '@shared/application';
import { graphContracts, type HarnessEvent } from '@shared/harness';
import type { Task } from '@shared/models';
import { openCheckpoints, type Checkpoints } from '../../src/main/harness/checkpointer';
import { Runner } from '../../src/main/harness/runner';
import { nurseJob, nurseResume } from '../fixtures/jobs/postings';
import { formalLetter } from '../fixtures/letters/samples';
import { defaultStyle, type LetterStyle } from '@shared/letters';
import { fakeModel } from './fake-model';

let folder: string;
let checkpoints: Checkpoints;
let events: HarnessEvent[];
let runId: string;
beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'alex styles '));
  checkpoints = openCheckpoints(join(folder, 'checkpoints.db'));
  events = [];
  runId = randomUUID();
});
afterEach(() => {
  checkpoints.close();
  rmSync(folder, { recursive: true, force: true });
});

const fits = {
  requirements: [
    { number: 1, met: 'yes', evidence: 'Registered Nurse', hard: true },
    { number: 2, met: 'yes', evidence: 'Charge Nurse, Emergency Department', hard: false },
    { number: 3, met: 'yes', evidence: 'Advanced Cardiovascular Life Support (ACLS)', hard: false },
  ],
  transferable: [],
};
const tailoring = (summary = 'Emergency charge nurse who leads night teams.') => ({
  label: 'Charge Nurse, Emergency Department',
  summary,
  work: [
    { id: 'w1', highlights: ['Led 9 nurses on night shifts in a 42-bed emergency department.'] },
  ],
  projects: [],
  skills: [],
  changes: ['Put emergency work first.'],
  gaps: ['Three years of emergency nursing'],
});
const letter = (middle = 'At Peachtree Valley Medical Center I lead a team of 9 nurses.') => ({
  greeting: 'Dear Hiring Manager,',
  paragraphs: ['I am applying to lead your night team in the emergency department.', middle],
  closing: 'Sincerely,',
});

function setup(script: unknown[]) {
  const { model, requests } = fakeModel(script);
  const tasks: Task[] = [];
  const runner = new Runner({
    checkpoints,
    modelFor: (task) => {
      tasks.push(task);
      return model;
    },
    readPage: () => Promise.reject(new Error('No page should be opened')),
    emit: (event) => events.push(event),
    retryDelayMs: 1,
  });
  const start = (styles: Partial<StyleInput> = {}, resumes: ResumeForRun[] = [nurseResume]) =>
    runner.start({
      runId,
      graph: 'application',
      input: { job: nurseJob, resumes, language: 'en', ...STYLES, ...styles },
    });
  const answer = (given: unknown) => runner.answer({ runId, graph: 'application', answer: given });
  const prompts = () => requests.map(({ prompt }) => prompt.version);
  return { runner, requests, tasks, start, answer, prompts };
}

const last = () => events.at(-1)!;
const review = () => {
  expect(last()).toMatchObject({ type: 'harness:interrupt' });
  const question = graphContracts.application.question.parse(
    (last().payload as { question: unknown }).question,
  );
  if (question.kind !== 'review_documents') throw new Error(`Asked ${question.kind}`);
  return question;
};

type StyleInput = {
  builtInStyle: LetterStyle;
  letterStyles: { id: string; name: string | null; style: LetterStyle }[];
  letterStyleId: string | null;
  styleChoice: 'default' | 'suggest' | 'ask';
  letterSamples: string[];
};
const formal: LetterStyle = {
  ...defaultStyle({ tone: 'formal', length: 'medium' }),
  greeting: 'Dear [name],',
  signOff: 'Yours sincerely,',
};
const lively: LetterStyle = {
  ...defaultStyle({ tone: 'lively', length: 'short' }),
  signOff: 'Cheers,',
};
/** As the model sees it, without the stand-in for a name. */
const formalSent = { ...formal, greeting: 'Dear Hiring Manager,' };
const FORMAL = 'a0000000-0000-4000-8000-00000000000f';
const LIVELY = 'a0000000-0000-4000-8000-00000000000a';
const STYLES: StyleInput = {
  builtInStyle: defaultStyle({ tone: 'warm', length: 'medium' }),
  letterStyles: [
    { id: FORMAL, name: 'Hospitals', style: formal },
    { id: LIVELY, name: null, style: lively },
  ],
  letterStyleId: FORMAL,
  styleChoice: 'default',
  letterSamples: [formalLetter],
};
const asked = () => {
  expect(last()).toMatchObject({ type: 'harness:interrupt' });
  return graphContracts.application.question.parse(
    (last().payload as { question: unknown }).question,
  );
};
const styleSent = (requests: { prompt: { version: string }; input: unknown }[]) =>
  (
    requests.find(({ prompt }) => prompt.version.startsWith('write-letter'))!.input as {
      style: LetterStyle;
    }
  ).style;

describe('the style of the letter', () => {
  it('is the default style, without asking', async () => {
    const { start, prompts, requests } = setup([fits, tailoring(), letter()]);
    await start();
    expect(prompts()).toEqual(['assess-fit.v1', 'tailor-resume.v2', 'write-letter.v4']);
    expect(styleSent(requests)).toEqual(formalSent);
    expect(review()).toMatchObject({ letterStyleId: FORMAL, styleReason: null });
  });

  it('never shows the model a stand-in for a name', async () => {
    const { start, requests } = setup([fits, tailoring(), letter()]);
    await start();
    expect(styleSent(requests)).toEqual({ ...formal, greeting: 'Dear Hiring Manager,' });
  });

  it('leaves such a greeting to the model in other languages', async () => {
    const { runner, requests } = setup([fits, tailoring(), letter()]);
    await runner.start({
      runId,
      graph: 'application',
      input: { job: nurseJob, resumes: [nurseResume], language: 'es', ...STYLES },
    });
    expect(styleSent(requests).greeting).toBe('');
  });

  it('is the built-in one, from Settings, without past letters', async () => {
    const { start, requests } = setup([fits, tailoring(), letter()]);
    await start({ letterStyles: [], letterStyleId: null, letterSamples: [] });
    expect(styleSent(requests)).toEqual(STYLES.builtInStyle);
    expect(review()).toMatchObject({ letterStyleId: null });
  });

  it('is suggested by Alex for the job, with a reason', async () => {
    const suggestion = { styleId: LIVELY, reason: 'A small, friendly clinic.' };
    const { start, prompts, requests } = setup([fits, tailoring(), suggestion, letter()]);
    await start({ styleChoice: 'suggest' });
    expect(prompts()).toContain('suggest-letter-style.v1');
    expect(styleSent(requests)).toEqual(lively);
    expect(review()).toMatchObject({ letterStyleId: LIVELY, styleReason: suggestion.reason });
    // The suggestion sees how each style reads, and the job, but no past letter.
    const input = JSON.stringify(
      requests.find(({ prompt }) => prompt.version === 'suggest-letter-style.v1')!.input,
    );
    expect(input).not.toContain('Maria');
  });

  it('keeps the default when the suggestion names no style the user has', async () => {
    const { start, requests } = setup([
      fits,
      tailoring(),
      { styleId: 'made-up', reason: '' },
      letter(),
    ]);
    await start({ styleChoice: 'suggest' });
    expect(styleSent(requests)).toEqual(formalSent);
    expect(review()).toMatchObject({ letterStyleId: FORMAL, styleReason: null });
  });

  it('is asked each time when the user wants that', async () => {
    const { start, answer, requests } = setup([fits, tailoring(), letter()]);
    await start({ styleChoice: 'ask' });
    expect(asked()).toEqual({
      kind: 'choose_letter_style',
      styles: [
        { id: FORMAL, name: 'Hospitals', style: formal },
        { id: LIVELY, name: null, style: lively },
      ],
      suggested: FORMAL,
    });
    await answer({ action: 'style', styleId: LIVELY });
    expect(styleSent(requests)).toEqual(lively);
  });

  it("isn't asked with a single style", async () => {
    const { start } = setup([fits, tailoring(), letter()]);
    await start({ styleChoice: 'ask', letterStyles: [STYLES.letterStyles[0]!] });
    expect(review()).toMatchObject({ letterStyleId: FORMAL });
  });

  it('can be switched at the review, which writes only the letter again', async () => {
    const { start, answer, prompts, requests } = setup([
      fits,
      tailoring(),
      letter(),
      letter('Short.'),
    ]);
    await start();
    const edited = { ...review().resume, summary: 'My own words.' };
    await answer({ action: 'switch', styleId: LIVELY, resume: edited });
    expect(prompts().slice(3)).toEqual(['write-letter.v4']);
    expect(styleSent(requests.slice(3))).toEqual(lively);
    expect(review()).toMatchObject({ letterStyleId: LIVELY, resume: edited });
  });

  it('flags a passage copied from a past letter', async () => {
    const copied = letter(
      'Over six years at Peachtree Valley Medical Center I have cared for patients in a busy emergency department.',
    );
    const { start } = setup([fits, tailoring(), copied, copied, copied]);
    await start();
    expect(review().letterProblems).toContainEqual({
      kind: 'copied',
      text: 'I have cared for patients in a busy emergency department',
    });
  });
});

describe('after a crash', () => {
  it('goes on at the question about the style without asking a model again', async () => {
    const first = setup([fits, tailoring()]);
    await first.start({ styleChoice: 'ask' });
    expect(asked()).toMatchObject({ kind: 'choose_letter_style' });
    const second = setup([letter()]);
    await second.runner.resume({ runId, graph: 'application' });
    expect(asked()).toMatchObject({ kind: 'choose_letter_style' });
    await second.answer({ action: 'style', styleId: FORMAL });
    expect(second.prompts()).toEqual(['write-letter.v4']);
  });
});
