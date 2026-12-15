import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { graphContracts, type HarnessEvent } from '@shared/harness';
import { openCheckpoints, type Checkpoints } from '../../src/main/harness/checkpointer';
import { Runner } from '../../src/main/harness/runner';
import { fakeModel } from './fake-model';

let folder: string;
let checkpoints: Checkpoints;
let events: HarnessEvent[];
let runId: string;
beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'alex apply '));
  checkpoints = openCheckpoints(join(folder, 'checkpoints.db'));
  events = [];
  runId = randomUUID();
});
afterEach(() => {
  checkpoints.close();
  rmSync(folder, { recursive: true, force: true });
});

const URL = 'https://boards.greenhouse.io/acme/jobs/1';

function setup(openJob: (url: string) => Promise<void> = () => Promise.resolve()) {
  const { model, requests } = fakeModel([]);
  const opened: string[] = [];
  const runner = new Runner({
    checkpoints,
    modelFor: () => model,
    readPage: () => Promise.reject(new Error('No page should be read')),
    openJob: (url) => {
      opened.push(url);
      return openJob(url);
    },
    emit: (event) => events.push(event),
    retryDelayMs: 1,
  });
  const start = (input: unknown) => runner.start({ runId, graph: 'apply', input });
  const answer = (value: unknown) => runner.answer({ runId, graph: 'apply', answer: value });
  return { runner, requests, opened, start, answer };
}

const last = () => events.at(-1)!;
const question = () => {
  const event = last();
  if (event.type !== 'harness:interrupt') throw new Error(`No question: ${JSON.stringify(event)}`);
  return graphContracts.apply.question.parse(event.payload.question);
};
const result = () => {
  const event = last();
  if (event.type !== 'harness:done') throw new Error(`Not done: ${JSON.stringify(event)}`);
  return graphContracts.apply.result.parse(event.payload.result);
};

describe('the apply graph, by hand', () => {
  it('asks how to apply, opens the job, and waits until the user says it was sent', async () => {
    const { start, answer, opened, requests } = setup();
    await start({ url: URL, mode: 'ask' });
    expect(question()).toEqual({ kind: 'choose_apply_mode', agent: false });
    expect(opened).toEqual([]);
    await answer({ action: 'myself' });
    expect(opened).toEqual([URL]);
    expect(question()).toEqual({ kind: 'await_manual_outcome', url: URL });
    await answer({ action: 'submitted' });
    expect(result()).toEqual({ mode: 'myself', outcome: 'submitted', fills: [] });
    expect(requests).toEqual([]);
  });

  it('goes straight to applying by hand when the agent is off', async () => {
    const { start, answer, opened } = setup();
    await start({ url: URL, mode: 'myself' });
    expect(opened).toEqual([URL]);
    expect(question().kind).toBe('await_manual_outcome');
    await answer({ action: 'not_now' });
    expect(result()).toEqual({ mode: 'myself', outcome: 'not_now', fills: [] });
  });

  it('works for a job pasted as text, without a link to open', async () => {
    const { start, opened } = setup();
    await start({ url: null, mode: 'myself' });
    expect(opened).toEqual([]);
    expect(question()).toEqual({ kind: 'await_manual_outcome', url: null });
  });

  it('never counts an application as sent without the user saying so', async () => {
    const { start, answer } = setup();
    await start({ url: URL, mode: 'ask' });
    // An answer that belongs to another question changes nothing.
    await answer({ action: 'submitted' });
    expect(question().kind).toBe('choose_apply_mode');
    await answer({ action: 'myself' });
    await answer({ action: 'myself' });
    expect(question().kind).toBe('await_manual_outcome');
  });

  it('opens the job again after a crash while opening it, and asks nothing twice', async () => {
    const first = setup(() => Promise.reject(new Error('crash')));
    await first.start({ url: URL, mode: 'myself' });
    expect(last()).toMatchObject({ type: 'harness:error' });
    const second = setup();
    await second.runner.resume({ runId, graph: 'apply' });
    expect(second.opened).toEqual([URL]);
    expect(question().kind).toBe('await_manual_outcome');
  });
});
