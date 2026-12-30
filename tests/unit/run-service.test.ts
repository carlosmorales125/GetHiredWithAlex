import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { HarnessEvent, Targets } from '@shared/harness';
import { RpcError } from '@shared/rpc';
import { openDatabase, type AlexDatabase } from '../../src/main/db';
import { RunService } from '../../src/main/services/run-service';

const migrationsFolder = join(import.meta.dirname, '../../src/main/db/migrations');
const input = { job: 'nurse', language: 'en' };
let folder: string;
let database: AlexDatabase;
let calls: [string, Record<string, unknown>][];
let service: RunService;
let questions: Record<string, unknown>;
let targets: Promise<Targets>;

const connect = () => openDatabase({ file: join(folder, 'alex.db'), migrationsFolder });
const create = (
  onChange = () => {},
  chargeTo?: (runId: string) => string | null,
  ready?: () => Promise<void> | null,
) =>
  new RunService({
    ...(chargeTo ? { chargeTo } : {}),
    ...(ready ? { ready } : {}),
    database,
    targets: () => targets,
    call: (method, value) => {
      const call = value as { runId: string };
      calls.push([method, call]);
      const question = questions[call.runId] ?? null;
      return Promise.resolve(method === 'harness:question' ? { question } : undefined) as never;
    },
    onChange,
  });

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'alex runs '));
  database = connect();
  calls = [];
  questions = {};
  targets = Promise.resolve({});
  service = create();
});
afterEach(() => {
  database.close();
  rmSync(folder, { recursive: true, force: true });
});

const says = (type: HarnessEvent['type'], payload: object) =>
  service.hear({ type, payload } as HarnessEvent);

async function ask(): Promise<string> {
  const { id } = (await service.start('hello', input))!;
  says('harness:progress', { runId: id, finishedNode: 'write_hello' });
  says('harness:interrupt', { runId: id, question: { sentence: 'One.' } });
  return id;
}

describe('being free again', () => {
  it.each(['done', 'worker stopped'])('is announced after a background run: %s', async (how) => {
    const changes: boolean[] = [];
    service = create(() => changes.push(service.busy));
    const result = service.runToEnd('probe', {}, {});
    expect(service.busy).toBe(true);
    const runId = calls[0]![1].runId as string;
    if (how === 'done') says('harness:done', { runId, result: {} });
    else service.workerStopped();
    await result;
    expect(changes.at(-1)).toBe(false);
  });

  it('waits until a discarded run has really stopped', async () => {
    const changes: boolean[] = [];
    service = create(() => changes.push(service.busy));
    const { id } = (await service.start('hello', input))!;
    const gone = service.discard(id);
    expect(service.list()).toEqual([]);
    expect(service.busy).toBe(true);
    await gone;
    expect(changes.at(-1)).toBe(false);
  });
});

describe('RunService', () => {
  it('follows a run from start to finish, then forgets its progress', async () => {
    const id = await ask();
    expect(service.list()).toMatchObject([
      { id, status: 'question', question: { sentence: 'One.' } },
    ]);
    await service.answer(id, { keep: true });
    expect(service.list()).toMatchObject([{ status: 'running', question: null }]);
    says('harness:done', { runId: id, result: { sentence: 'One.' } });
    expect(service.list()).toMatchObject([{ status: 'done', result: { sentence: 'One.' } }]);
    expect(calls.map(([method]) => method)).toEqual([
      'harness:start',
      'harness:answer',
      'harness:remove',
    ]);
  });

  it('shows the question again after the app restarts', async () => {
    const id = await ask();
    database.close();
    database = connect();
    service = create();
    questions[id] = { sentence: 'One.' };
    await service.workerStarted();
    expect(service.list()).toMatchObject([
      { id, status: 'question', question: { sentence: 'One.' } },
    ]);
  });

  it('offers to continue a run that was cut off', async () => {
    const { id } = (await service.start('hello', input))!;
    database.close();
    database = connect();
    service = create();
    expect(service.list()).toMatchObject([{ id, status: 'stopped' }]);
    await service.resume(id);
    expect(calls.at(-1)).toMatchObject(['harness:resume', { runId: id, graph: 'hello' }]);
  });

  // Nothing is saved for such a run, so there is nothing the worker could go on from.
  it('starts a run again that the worker never took, instead of resuming it', async () => {
    let starting = true;
    service = new RunService({
      database,
      targets: () => targets,
      call: (method, value) => {
        if (starting) return Promise.reject(new RpcError('closed'));
        calls.push([method, value as Record<string, unknown>]);
        return Promise.resolve(undefined) as never;
      },
      onChange: () => {},
    });
    const { id } = (await service.start('hello', input))!;
    expect(service.list()).toMatchObject([{ id, status: 'stopped' }]);
    starting = false;
    await service.resume(id);
    expect(calls).toMatchObject([['harness:start', { runId: id, graph: 'hello', input }]]);
    // Taken now: from here on it goes on from its saved progress.
    service.workerStopped();
    await service.resume(id);
    expect(calls.at(-1)).toMatchObject(['harness:resume', { runId: id, graph: 'hello' }]);
  });

  it('starts a run again that was stopped before it reached the worker', async () => {
    const { promise, resolve } = Promise.withResolvers<Targets>();
    targets = promise;
    const started = service.start('hello', input);
    const { id } = service.list()[0]!;
    await service.cancel(id);
    resolve({});
    await started;
    expect(calls).toEqual([]);
    await service.resume(id);
    expect(calls).toMatchObject([['harness:start', { runId: id, graph: 'hello', input }]]);
  });

  it('stops a run when the worker goes away', async () => {
    await service.start('hello', input);
    service.workerStopped();
    expect(service.list()).toMatchObject([{ status: 'stopped' }]);
  });

  it('keeps the reason of a failure', async () => {
    const { id } = (await service.start('hello', input))!;
    says('harness:error', { runId: id, error: 'no_credits' });
    expect(service.list()).toMatchObject([{ status: 'failed', error: 'no_credits' }]);
  });

  it('still runs when its progress cannot be saved', async () => {
    let changes = 0;
    service = create(() => changes++);
    // Read-only, as when the disk is full or the file is locked.
    database.client.pragma('query_only = ON');
    const { id } = (await service.start('hello', input))!;
    expect(calls.map(([method]) => method)).toEqual(['harness:start']);
    expect(changes).toBeGreaterThan(0);
    says('harness:done', { runId: id, result: { sentence: 'One.' } });
    expect(service.list()).toMatchObject([{ id, status: 'done' }]);
    expect(service.busy).toBe(false);
  });

  it('starts nothing while another run is active', async () => {
    await service.start('hello', input);
    expect(await service.start('hello', input)).toBeNull();
    expect(calls).toHaveLength(1);
  });

  it('records counts and cost, and no text', async () => {
    const { id } = (await service.start('hello', input))!;
    const usage = {
      runId: id,
      task: 'resume',
      provider: 'openrouter',
      model: 'a/b',
      promptVersion: 'hello.v1',
      inputTokens: 40,
      outputTokens: 10,
      cost: 0.00042,
    };
    says('harness:usage', usage);
    expect(database.client.prepare('select * from llm_usage').all()).toMatchObject([
      { run_id: id, model: 'a/b', input_tokens: 40, cost: 0.00042 },
    ]);
    expect(JSON.stringify(database.client.prepare('select * from agent_runs').all())).not.toMatch(
      /nurse/,
    );
  });

  it('shows the last step and what the run has cost so far', async () => {
    const { id } = (await service.start('hello', input))!;
    expect(service.list()).toMatchObject([{ step: null, spent: { requests: 0, cost: 0 } }]);
    says('harness:progress', { runId: id, finishedNode: 'write_hello' });
    const usage = { runId: id, task: 'resume', model: 'a/b', promptVersion: 'hello.v1' };
    const counts = { inputTokens: 40, outputTokens: 10 };
    says('harness:usage', { ...usage, ...counts, provider: 'openrouter', cost: 0.0004 });
    says('harness:usage', { ...usage, ...counts, provider: 'local', cost: 0 });
    expect(service.list()).toMatchObject([
      { step: 'write_hello', spent: { requests: 2, cost: 0.0004 } },
    ]);
    // A provider that doesn't say what a request cost makes the total unknown.
    says('harness:usage', { ...usage, ...counts, provider: 'openrouter', cost: null });
    expect(service.list()).toMatchObject([{ spent: { requests: 3, cost: null } }]);
  });

  it("records a run's requests under the id it is charged to, such as an edit's application", async () => {
    const APP = '99999999-9999-4999-8999-999999999999';
    service = create(undefined, (runId) => (runId === 'edit-run' ? APP : null));
    await service.start('edit_document', input, 'edit-run');
    const usage = {
      task: 'resume',
      provider: 'openrouter',
      model: 'a/b',
      promptVersion: 'edit-document.v1',
      inputTokens: 1,
      outputTokens: 1,
      cost: 0.5,
    };
    says('harness:usage', { ...usage, runId: 'edit-run' });
    says('harness:usage', { ...usage, runId: 'other-run' });
    expect(database.client.prepare('select run_id, cost from llm_usage order by id').all()).toEqual(
      [
        { run_id: APP, cost: 0.5 },
        { run_id: 'other-run', cost: 0.5 },
      ],
    );
    // The run still shows what it cost while it lasts.
    expect(service.list()).toMatchObject([{ id: 'edit-run', spent: { requests: 1, cost: 0.5 } }]);
  });

  it('adds up what voice requests cost since a time, apart from applications', () => {
    const usage = {
      provider: 'openrouter',
      model: 'a/b',
      promptVersion: 'interpret-command.v8',
      inputTokens: 1,
      outputTokens: 1,
    };
    const now = vi.spyOn(Date, 'now');
    now.mockReturnValue(1_000);
    says('harness:usage', { ...usage, runId: 'old-command', task: 'voice', cost: 0.25 });
    now.mockReturnValue(5_000);
    says('harness:usage', { ...usage, runId: 'command', task: 'voice', cost: 0.5 });
    says('harness:usage', { ...usage, runId: 'command-2', task: 'voice', cost: null });
    says('harness:usage', { ...usage, runId: 'application', task: 'resume', cost: 2 });
    now.mockRestore();
    expect(service.voiceSpend({ week: 2_000, month: 0 })).toEqual({ week: 0.5, month: 0.75 });
  });

  it('remembers the spending of a run across a restart', async () => {
    const { id } = (await service.start('hello', input))!;
    says('harness:usage', {
      runId: id,
      task: 'resume',
      provider: 'openrouter',
      model: 'a/b',
      promptVersion: 'hello.v1',
      inputTokens: 1,
      outputTokens: 1,
      cost: 0.25,
    });
    service = create();
    expect(service.list()).toMatchObject([{ id, spent: { requests: 1, cost: 0.25 } }]);
  });

  it.each(['cancel', 'discard'] as const)(
    'sends nothing to a model after %s while the models are still being looked up',
    async (action) => {
      const lookup = Promise.withResolvers<Targets>();
      targets = lookup.promise;
      const starting = service.start('hello', input);
      const { id } = service.list()[0]!;
      await service[action](id);
      expect(service.list().map(({ status }) => status)).toEqual(
        action === 'cancel' ? ['stopped'] : [],
      );
      lookup.resolve({});
      await starting;
      expect(calls.map(([method]) => method)).not.toContain('harness:start');
      // The next run isn't held up.
      targets = Promise.resolve({});
      expect(await service.start('hello', input)).not.toBeNull();
      expect(calls.at(-1)![0]).toBe('harness:start');
    },
  );

  it('stays on the list and can continue when the worker is down', async () => {
    targets = Promise.reject(new Error('worker down'));
    expect(await service.start('hello', input)).toMatchObject({ status: 'stopped' });
  });

  it('can stop a test', async () => {
    const result = service.runToEnd('probe', {}, {});
    const { runId } = calls[0]![1];
    await service.cancelBackground();
    expect(calls.at(-1)).toEqual(['harness:cancel', { runId }]);
    says('harness:cancelled', { runId });
    expect(await result).toBeNull();
  });

  it('removes a run everywhere', async () => {
    const id = await ask();
    await service.discard(id);
    expect(service.list()).toEqual([]);
    expect(calls.at(-1)).toEqual(['harness:remove', { runId: id }]);
    expect(database.client.prepare('select count(*) as n from agent_runs').get()).toEqual({ n: 0 });
  });

  it('cleans up progress that could not be deleted earlier, keeping the runs it knows', async () => {
    const id = await ask();
    await service.workerStarted();
    expect(calls.find(([method]) => method === 'harness:prune')).toEqual([
      'harness:prune',
      { keep: [id] },
    ]);
  });

  it('keeps the runs others list too, such as commands waiting for a yes', async () => {
    const id = await ask();
    const command = '99999999-9999-4999-8999-999999999999';
    const withCommands = new RunService({
      database,
      targets: () => targets,
      call: (method, value) => {
        calls.push([method, value as Record<string, unknown>]);
        return Promise.resolve(
          method === 'harness:question' ? { question: null } : undefined,
        ) as never;
      },
      onChange: () => {},
      keep: () => [command],
    });
    calls = [];
    await withCommands.workerStarted();
    expect(calls.find(([method]) => method === 'harness:prune')).toEqual([
      'harness:prune',
      { keep: [id, command] },
    ]);
  });

  it('cleans up nothing when the list of runs could not be read', async () => {
    const blind = new RunService({
      database: null,
      targets: () => Promise.resolve({}),
      call: (method, value) => {
        calls.push([method, value as Record<string, unknown>]);
        return Promise.resolve() as never;
      },
      onChange: () => {},
    });
    await blind.workerStarted();
    expect(calls).toEqual([]);
  });

  it('runs a test in the background and hands back what it found', async () => {
    const result = service.runToEnd('probe', {}, {});
    await Promise.resolve();
    const runId = calls[0]![1].runId as string;
    expect(service.list()).toEqual([]);
    says('harness:done', { runId, result: { structured: 'json', tools: false } });
    expect(await result).toEqual({ structured: 'json', tools: false });
  });

  it('starts a test only once a worker that is still starting runs', async () => {
    const { promise, resolve: runs } = Promise.withResolvers<void>();
    service = create(
      () => {},
      undefined,
      () => promise,
    );
    const result = service.runToEnd('probe', {}, {});
    await Promise.resolve();
    expect(calls).toEqual([]);
    expect(service.busy).toBe(true);
    runs();
    await vi.waitFor(() => expect(calls.map(([method]) => method)).toEqual(['harness:start']));
    says('harness:done', { runId: calls[0]![1].runId, result: { tools: true } });
    expect(await result).toEqual({ tools: true });
  });

  it('can stop a test that waits for the worker, and never starts it', async () => {
    const { promise, resolve: runs } = Promise.withResolvers<void>();
    service = create(
      () => {},
      undefined,
      () => promise,
    );
    const result = service.runToEnd('probe', {}, {});
    await service.cancelBackground();
    expect(await result).toBeNull();
    expect(service.busy).toBe(false);
    runs();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(calls).toEqual([]);
  });

  it('hands back nothing when the test fails or the worker goes away', async () => {
    const failed = service.runToEnd('probe', {}, {});
    await Promise.resolve();
    says('harness:error', { runId: calls[0]![1].runId, error: 'local_offline' });
    expect(await failed).toBeNull();
    const lost = service.runToEnd('probe', {}, {});
    await Promise.resolve();
    service.workerStopped();
    expect(await lost).toBeNull();
  });
});
