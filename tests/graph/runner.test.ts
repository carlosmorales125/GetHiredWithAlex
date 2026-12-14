import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { HarnessEvent } from '@shared/harness';
import { openCheckpoints, type Checkpoints } from '../../src/main/harness/checkpointer';
import { HarnessError } from '../../src/main/harness/errors';
import { Runner } from '../../src/main/harness/runner';
import { fakeModel } from './fake-model';

let folder: string;
let checkpoints: Checkpoints;
let events: HarnessEvent[];
const input = { job: 'nurse', language: 'en' };

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'alex graph '));
  checkpoints = openCheckpoints(join(folder, 'checkpoints.db'));
  events = [];
});
afterEach(() => {
  checkpoints.close();
  rmSync(folder, { recursive: true, force: true });
});

function setup(script: unknown[], tools?: boolean | Error) {
  const fake = fakeModel(script, tools);
  const runner = new Runner({
    readPage: () => Promise.reject(new Error('No page is needed here')),
    checkpoints,
    modelFor: () => fake.model,
    emit: (event) => events.push(event),
    retryDelayMs: 1,
  });
  return { runner, ...fake };
}
/** Closes and opens the file again, the way a restart does. */
function restart() {
  checkpoints.close();
  checkpoints = openCheckpoints(join(folder, 'checkpoints.db'));
  events = [];
}
const last = () => events.at(-1);
const runId = randomUUID();

describe('the hello graph', () => {
  it('writes, asks, and finishes when the user keeps the sentence', async () => {
    const { runner } = setup([{ sentence: 'One.' }]);
    await runner.start({ runId, graph: 'hello', input });
    expect(events).toEqual([
      { type: 'harness:progress', payload: { runId, finishedNode: 'write_hello' } },
      { type: 'harness:interrupt', payload: { runId, question: { sentence: 'One.' } } },
    ]);
    await runner.answer({ runId, graph: 'hello', answer: { keep: true } });
    expect(last()).toEqual({
      type: 'harness:done',
      payload: { runId, result: { sentence: 'One.' } },
    });
  });

  it('writes a different one when asked', async () => {
    const { runner, requests } = setup([{ sentence: 'One.' }, { sentence: 'Two.' }]);
    await runner.start({ runId, graph: 'hello', input });
    await runner.answer({ runId, graph: 'hello', answer: { keep: false } });
    expect(last()).toMatchObject({ payload: { question: { sentence: 'Two.' } } });
    expect(requests[1]!.input).toEqual({ ...input, previous: 'One.' });
  });

  it('goes on from the question after a restart, without asking the model again', async () => {
    await setup([{ sentence: 'One.' }]).runner.start({ runId, graph: 'hello', input });
    restart();
    const { runner, requests } = setup([]);
    expect(await runner.question({ runId, graph: 'hello' })).toEqual({ sentence: 'One.' });
    await runner.answer({ runId, graph: 'hello', answer: { keep: true } });
    expect(last()).toMatchObject({ type: 'harness:done' });
    expect(requests).toEqual([]);
  });

  it('goes on from the last finished step after a crash while writing', async () => {
    const first = setup([{ sentence: 'One.' }, 'wait']);
    await first.runner.start({ runId, graph: 'hello', input });
    // Never finishes: the process dies here.
    void first.runner.answer({ runId, graph: 'hello', answer: { keep: false } });
    await vi.waitFor(() => expect(first.requests).toHaveLength(2));
    const second = setup([{ sentence: 'Two.' }]);
    events = [];
    await second.runner.resume({ runId, graph: 'hello' });
    expect(second.requests).toHaveLength(1);
    expect(second.requests[0]!.input).toMatchObject({ previous: 'One.' });
    expect(last()).toMatchObject({ payload: { question: { sentence: 'Two.' } } });
    first.runner.cancel(runId);
  });
});

describe('Runner', () => {
  it('can be cancelled before it begins, then continued', async () => {
    const { runner, requests } = setup([{ sentence: 'One.' }]);
    const running = runner.start({ runId, graph: 'hello', input });
    runner.cancel(runId);
    await running;
    expect(requests).toEqual([]);
    expect(events).toEqual([{ type: 'harness:cancelled', payload: { runId } }]);
    await runner.resume({ runId, graph: 'hello' });
    expect(last()).toMatchObject({ type: 'harness:interrupt' });
  });

  it('can be cancelled while the model answers, then continued', async () => {
    const { runner, requests } = setup(['wait', { sentence: 'One.' }]);
    const running = runner.start({ runId, graph: 'hello', input });
    await vi.waitFor(() => expect(requests).toHaveLength(1));
    runner.cancel(runId);
    await running;
    expect(events).toEqual([{ type: 'harness:cancelled', payload: { runId } }]);
    await runner.resume({ runId, graph: 'hello' });
    expect(last()).toMatchObject({ type: 'harness:interrupt' });
  });

  it('tries again by itself when the service is busy', async () => {
    const { runner, requests } = setup([new HarnessError('rate_limited'), { sentence: 'One.' }]);
    await runner.start({ runId, graph: 'hello', input });
    expect(requests).toHaveLength(2);
    expect(last()).toMatchObject({ type: 'harness:interrupt' });
  });

  it.each(['bad_key', 'refused', 'no_credits', 'daily_limit', 'bad_answer'] as const)(
    'stops at once on %s, and can continue later',
    async (code) => {
      const { runner, requests } = setup([new HarnessError(code), { sentence: 'One.' }]);
      await runner.start({ runId, graph: 'hello', input });
      expect(requests).toHaveLength(1);
      expect(events).toEqual([{ type: 'harness:error', payload: { runId, error: code } }]);
      await runner.resume({ runId, graph: 'hello' });
      expect(last()).toMatchObject({ type: 'harness:interrupt' });
    },
  );

  it('reports an unexpected failure without its text', async () => {
    const { runner } = setup([new Error('secret resume text')]);
    await runner.start({ runId, graph: 'hello', input });
    expect(events).toEqual([{ type: 'harness:error', payload: { runId, error: 'unknown' } }]);
  });

  it('runs one graph at a time', async () => {
    const { runner } = setup(['wait']);
    const running = runner.start({ runId, graph: 'hello', input });
    expect(runner.busy).toBe(true);
    await expect(runner.start({ runId: randomUUID(), graph: 'hello', input })).rejects.toThrow();
    runner.cancel(runId);
    await running;
    expect(runner.busy).toBe(false);
  });

  it('keeps runs apart', async () => {
    const other = randomUUID();
    const { runner, requests } = setup([{ sentence: 'One.' }, { sentence: 'Two.' }]);
    await runner.start({ runId, graph: 'hello', input });
    await runner.start({ runId: other, graph: 'hello', input: { job: 'pilot', language: 'en' } });
    expect(JSON.stringify(requests[1]!.input)).not.toMatch(/nurse|One/);
    expect(await runner.question({ runId, graph: 'hello' })).toEqual({ sentence: 'One.' });
  });

  it('forgets a run completely', async () => {
    const { runner } = setup([{ sentence: 'One.' }]);
    await runner.start({ runId, graph: 'hello', input });
    await runner.remove(runId);
    expect(await runner.question({ runId, graph: 'hello' })).toBeNull();
  });

  it('forgets a run that is still working, with nothing written afterwards', async () => {
    const { runner, requests } = setup(['wait']);
    const running = runner.start({ runId, graph: 'hello', input });
    await vi.waitFor(() => expect(requests).toHaveLength(1));
    await runner.remove(runId);
    expect(runner.busy).toBe(false);
    await running;
    expect(checkpoints.runIds()).toEqual([]);
  });

  it('prunes every run it is not told to keep', async () => {
    const other = randomUUID();
    const { runner } = setup([{ sentence: 'One.' }, { sentence: 'Two.' }]);
    await runner.start({ runId, graph: 'hello', input });
    await runner.start({ runId: other, graph: 'hello', input });
    await runner.prune([other]);
    expect(await runner.question({ runId, graph: 'hello' })).toBeNull();
    expect(await runner.question({ runId: other, graph: 'hello' })).toEqual({ sentence: 'Two.' });
  });

  it('refuses input and answers of the wrong form', async () => {
    const { runner } = setup([{ sentence: 'One.' }]);
    await expect(runner.start({ runId, graph: 'hello', input: { job: '' } })).rejects.toThrow();
    await runner.start({ runId, graph: 'hello', input });
    await expect(runner.answer({ runId, graph: 'hello', answer: 'yes' })).rejects.toThrow();
  });
});

describe('the probe graph', () => {
  it('reports what the model can do', async () => {
    await setup([{ word: 'ready' }], false).runner.start({ runId, graph: 'probe', input: {} });
    expect(last()).toMatchObject({
      type: 'harness:done',
      payload: { result: { structured: 'schema', tools: false } },
    });
  });
  it('tries simpler formats until one works', async () => {
    const refused = new HarnessError('refused');
    const wrong = new HarnessError('bad_answer');
    const { runner } = setup([refused, wrong, { word: 'ready' }], new HarnessError('service'));
    await runner.start({ runId, graph: 'probe', input: {} });
    expect(last()).toMatchObject({ payload: { result: { structured: 'none', tools: false } } });
  });
  it('fails when the server is gone, rather than calling the model weak', async () => {
    const { runner } = setup([new HarnessError('local_offline')]);
    await runner.start({ runId, graph: 'probe', input: {} });
    expect(last()).toEqual({ type: 'harness:error', payload: { runId, error: 'local_offline' } });
  });
});
