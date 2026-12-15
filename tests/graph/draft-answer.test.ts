import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { graphContracts, type HarnessEvent } from '@shared/harness';
import type { Task } from '@shared/models';
import { openCheckpoints, type Checkpoints } from '../../src/main/harness/checkpointer';
import { HarnessError } from '../../src/main/harness/errors';
import { Runner } from '../../src/main/harness/runner';
import { nurseResume } from '../fixtures/jobs/postings';
import { fakeModel } from './fake-model';

let folder: string;
let checkpoints: Checkpoints;
let events: HarnessEvent[];
let runId: string;
beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'alex draft '));
  checkpoints = openCheckpoints(join(folder, 'checkpoints.db'));
  events = [];
  runId = randomUUID();
});
afterEach(() => {
  checkpoints.close();
  rmSync(folder, { recursive: true, force: true });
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
  return { runner, requests, tasks };
}

const input = {
  question: 'Tell us about a time you led a team through a hard shift.',
  company: 'Grady Health',
  language: 'en',
  resume: nurseResume,
  details: ['Skill: triage, 8 years', 'Reported to Linda Park at Peachtree Valley Medical Center'],
  known: [
    { key: 'job.1.supervisor', value: 'Linda Park' },
    { key: 'email.primary', value: 'maya.okafor@example.com' },
  ],
};
const start = (runner: Runner) => runner.start({ runId, graph: 'draft_answer', input });
const result = () => {
  const done = events.find((event) => event.type === 'harness:done');
  if (done?.type !== 'harness:done') throw new Error(`Not done: ${JSON.stringify(events.at(-1))}`);
  return graphContracts.draft_answer.result.parse(done.payload.result);
};
const good = {
  answer:
    'On a night with every bed full, I led 9 nurses in our emergency department and kept triage moving.',
};

describe('draft_answer', () => {
  it('drafts an answer from the resume and Your details, and checks it', async () => {
    const { runner, requests, tasks } = setup([good]);
    await start(runner);
    expect(result()).toEqual({ answer: good.answer, problems: [] });
    expect(tasks).toEqual(['cover_letter']);
    expect(requests[0]!.prompt.version).toBe('draft-answer.v3');
    const sent = JSON.stringify(requests[0]!.input);
    expect(sent).not.toContain('Linda Park');
    expect(sent).toContain('{{job.1.supervisor}}');
  });

  it('writes again when the answer claims what the facts do not show, then keeps the best', async () => {
    const madeUp = { answer: 'I led 40 nurses at Emory Healthcare.' };
    const { runner, requests } = setup([madeUp, madeUp, madeUp]);
    await start(runner);
    expect(requests).toHaveLength(3);
    expect((requests[1]!.input as { notBackedUp: string[] }).notBackedUp).toContain('40');
    expect(result().problems.map(({ text }) => text)).toEqual(
      expect.arrayContaining(['40', 'Emory Healthcare']),
    );
  });

  it("doesn't count a note for the user as a claim", async () => {
    const noted = {
      answer:
        'I lead night shifts in our emergency department. [Add a time when a shift went wrong.]',
    };
    const { runner, requests } = setup([noted]);
    await start(runner);
    expect(requests).toHaveLength(1);
    expect(result()).toEqual({ answer: noted.answer, problems: [] });
  });

  it('puts the hidden values back in the answer', async () => {
    const { runner } = setup([{ answer: 'Linda: {{job.1.supervisor}} can tell you more.' }]);
    await start(runner);
    expect(result().answer).toBe('Linda: Linda Park can tell you more.');
  });

  it('goes on after a crash without asking the model again for what it had', async () => {
    const first = setup([new HarnessError('offline')]);
    await start(first.runner);
    expect(events.at(-1)).toMatchObject({ type: 'harness:error' });
    const second = setup([good]);
    await second.runner.resume({ runId, graph: 'draft_answer' });
    expect(second.requests).toHaveLength(1);
    expect(result().answer).toBe(good.answer);
  });
});
