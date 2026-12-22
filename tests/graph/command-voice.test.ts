import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { Command } from '@shared/commands';
import { graphContracts, harnessEvents, type HarnessEvent } from '@shared/harness';
import { openCheckpoints, type Checkpoints } from '../../src/main/harness/checkpointer';
import { HarnessError } from '../../src/main/harness/errors';
import { buildCommand, commandMemory } from '../../src/main/harness/graphs/command';
import { Runner } from '../../src/main/harness/runner';

let folder: string;
let checkpoints: Checkpoints;
let events: HarnessEvent[];
let runId: string;
beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'alex command voice '));
  checkpoints = openCheckpoints(join(folder, 'checkpoints.db'));
  events = [];
  runId = randomUUID();
});
afterEach(() => {
  checkpoints.close();
  rmSync(folder, { recursive: true, force: true });
});

const context = {
  screen: 'home',
  applicationId: null,
  pending: null,
  document: null,
  section: null,
  queuePaused: false,
  hasDocuments: false,
  applications: [],
} as const;

function lane() {
  const memory = commandMemory();
  const calls: Command[] = [];
  const tasks: string[] = [];
  const graphContext = {
    modelFor: (task: string) => {
      tasks.push(task);
      throw new HarnessError('no_model');
    },
    readPage: () => Promise.reject(new Error('No page is read')),
    request: memory.request,
    hold: memory.hold,
    heldValues: memory.heldValues,
    executeCommand: (_id: string, command: Command) => {
      calls.push(command);
      return Promise.resolve({ result: 'done' as const });
    },
  };
  const runner = new Runner({
    checkpoints,
    ...graphContext,
    keepOut: memory.keepOut,
    emit: (event) => {
      harnessEvents[event.type].parse(event.payload);
      events.push(event);
    },
    retryDelayMs: 1,
  });
  const start = (text: string) =>
    runner.start({
      runId,
      graph: 'command',
      input: {
        text,
        inputKind: 'voice',
        sttEngine: 'local',
        language: 'en',
        applicationId: null,
        context,
        known: [],
      },
    });
  const state = async () =>
    (
      await buildCommand({ ...graphContext, retry: { maxAttempts: 1 } })
        .compile({ checkpointer: checkpoints.saver })
        .getState({ configurable: { thread_id: runId } })
    ).values as Record<string, unknown>;
  return { calls, tasks, start, state };
}

function result() {
  const event = events.at(-1)!;
  if (event.type !== 'harness:done') throw new Error(`Not done: ${JSON.stringify(event)}`);
  return graphContracts.command.result.parse(event.payload.result);
}

/** Every key in a value, however deep. */
function keysOf(value: unknown, into = new Set<string>()): Set<string> {
  if (Array.isArray(value)) value.forEach((item) => keysOf(item, into));
  else if (value && typeof value === 'object') {
    for (const [key, inner] of Object.entries(value)) {
      into.add(key);
      keysOf(inner, into);
    }
  }
  return into;
}

describe('the command graph with a spoken request', () => {
  it('takes a voice request in its contract, and only typed or voice', () => {
    const input = { text: 'pause the queue', language: 'en', applicationId: null, context };
    expect(
      graphContracts.command.input.safeParse({ ...input, inputKind: 'voice', sttEngine: 'local' })
        .success,
    ).toBe(true);
    expect(graphContracts.command.input.safeParse({ ...input, inputKind: 'typed' }).success).toBe(
      true,
    );
    expect(graphContracts.command.input.safeParse({ ...input, inputKind: 'audio' }).success).toBe(
      false,
    );
    // No audio ever goes with a request.
    expect(
      graphContracts.command.input.safeParse({
        ...input,
        inputKind: 'voice',
        samples: [0.1, 0.2],
      }).success,
    ).toBe(false);
  });

  it('runs "pause the queue" through the fast path, and keeps no audio in the checkpoint', async () => {
    const run = lane();
    await run.start('pause the queue');
    expect(run.tasks).toEqual([]);
    expect(run.calls).toEqual([{ name: 'pause_queue', args: {} }]);
    expect(result()).toMatchObject({ result: 'done', command: { name: 'pause_queue', args: {} } });
    const state = await run.state();
    expect(state.inputKind).toBe('voice');
    const keys = keysOf(state);
    for (const key of ['audio', 'samples', 'sampleRate']) expect(keys.has(key)).toBe(false);
  });

  it('hears "Please pause the queue." as the fixture says it, with no model', async () => {
    const run = lane();
    await run.start('Please pause the queue.');
    expect(run.tasks).toEqual([]);
    expect(run.calls).toEqual([{ name: 'pause_queue', args: {} }]);
  });
});
