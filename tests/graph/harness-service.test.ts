import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { HarnessEvent, ModelTarget } from '@shared/harness';
import { createHarness } from '../../src/main/harness/service';
import { startModelServer, type ModelServer } from '../fixtures/local-server';

let stub: ModelServer;
let folder: string;
let events: HarnessEvent[];
beforeEach(async () => {
  stub = await startModelServer();
  folder = mkdtempSync(join(tmpdir(), 'alex harness '));
  events = [];
});
afterEach(async () => {
  await stub.close();
  rmSync(folder, { recursive: true, force: true });
});

async function sentKey(provider: ModelTarget['provider'], keyAddress: string) {
  events = [];
  const harness = createHarness({
    readPage: () => Promise.reject(new Error('No page is needed here')),
    checkpointsFile: join(folder, `${randomUUID()}.db`),
    secrets: () => ({
      openRouterKey: 'cloud-secret',
      localServerKey: { address: keyAddress, key: 'local-secret' },
      databaseKey: null,
    }),
    fetch: (url, init) => fetch(url, init),
    emit: (event) => events.push(event),
  });
  const target: ModelTarget = {
    provider,
    baseUrl: `${stub.url}/v1`,
    model: 'm',
    structured: 'schema',
    contextLength: null,
    free: false,
  };
  await harness.handlers['harness:start']({
    runId: randomUUID(),
    graph: 'hello',
    input: { job: 'nurse', language: 'en' },
    targets: { resume: target },
  });
  await vi.waitFor(() => expect(events.at(-1)?.type).toBe('harness:interrupt'));
  harness.close();
  return stub.chats.at(-1)!.headers.authorization;
}

it('sends the local key only to the server it was entered for', async () => {
  expect(await sentKey('openai_compatible', `${stub.url}/v1`)).toBe('Bearer local-secret');
  expect(await sentKey('openai_compatible', 'http://localhost:1/v1')).not.toContain('local-secret');
});

it('never sends one provider the key of the other', async () => {
  expect(await sentKey('openrouter', `${stub.url}/v1`)).toBe('Bearer cloud-secret');
  expect(await sentKey('openai_compatible', 'http://localhost:1/v1')).not.toContain('cloud');
});

it('keeps directives per run in memory, and hands each over once', async () => {
  const harness = createHarness({
    readPage: () => Promise.reject(new Error('No page is needed here')),
    checkpointsFile: join(folder, `${randomUUID()}.db`),
    secrets: () => null,
    fetch: (url, init) => fetch(url, init),
    emit: () => {},
  });
  const directive = { id: 'd1', said: 'wait', kind: 'pause' } as const;
  await harness.handlers['harness:direct']({ runId: 'one', directive });
  await harness.handlers['harness:direct']({ runId: 'two', directive });
  expect(harness.takeDirectives('one')).toEqual([directive]);
  expect(harness.takeDirectives('one')).toEqual([]);
  // Removing a run drops what waited for it.
  // (No run saved progress in this new file yet, so forgetting it fails; the mailbox goes first.)
  await Promise.resolve(harness.handlers['harness:remove']({ runId: 'two' })).catch(() => {});
  expect(harness.takeDirectives('two')).toEqual([]);
  harness.close();
});

describe('the command lane', () => {
  const APPLICATION = '11111111-1111-4111-8111-111111111111';
  const target = (): ModelTarget => ({
    provider: 'openai_compatible',
    baseUrl: `${stub.url}/v1`,
    model: 'm',
    structured: 'schema',
    contextLength: null,
    free: true,
  });
  const context = (pending: unknown = null) => ({
    screen: 'jobs',
    applicationId: null,
    pending,
    document: null,
    section: null,
    queuePaused: false,
    hasDocuments: false,
    applications: [],
  });
  /** A form field Alex asks the person about: a value for it waits for a yes. */
  const askPerson = {
    applicationId: APPLICATION,
    graph: 'apply',
    kind: 'ask_person',
    key: 'k',
    options: [
      { id: 'answer', label: 'interrupts.ask_person.answer', needsValue: 'text' },
      { id: 'skip', label: 'interrupts.ask_person.skip' },
    ],
    question: {
      kind: 'ask_person',
      field: { label: 'Phone', type: 'text' },
      reason: 'missing',
      canSave: true,
    },
  };
  const commandInput = (text: string, pending: unknown = null) => ({
    text,
    inputKind: 'typed',
    language: 'en',
    applicationId: null,
    context: context(pending),
  });
  function harnessWithCommands(failFirst = false) {
    let fail = failFirst;
    const executed: { runId: string; command: unknown; held: Record<string, string> }[] = [];
    const harness = createHarness({
      readPage: () => Promise.reject(new Error('No page is needed here')),
      checkpointsFile: join(folder, `${randomUUID()}.db`),
      secrets: () => null,
      fetch: (url, init) => fetch(url, init),
      executeCommand: (runId, command, held) => {
        executed.push({ runId, command, held });
        if (fail) {
          fail = false;
          return Promise.reject(new Error('lost'));
        }
        return Promise.resolve({ result: 'done' });
      },
      emit: (event) => events.push(event),
    });
    return { harness, executed };
  }
  const endOf = (runId: string) =>
    events.find(
      (event) =>
        event.payload.runId === runId &&
        ['harness:done', 'harness:error', 'harness:cancelled', 'harness:interrupt'].includes(
          event.type,
        ),
    );

  it('runs a command while an application run is active', async () => {
    const { harness, executed } = harnessWithCommands();
    stub.state.hangOn = 'nurse';
    const application = randomUUID();
    await harness.handlers['harness:start']({
      runId: application,
      graph: 'hello',
      input: { job: 'nurse', language: 'en' },
      targets: { resume: target() },
    });
    await vi.waitFor(() => expect(stub.chats).toHaveLength(1));

    const command = randomUUID();
    await harness.handlers['harness:start']({
      runId: command,
      graph: 'command',
      input: commandInput('pause'),
      targets: {},
    });
    await vi.waitFor(() => expect(endOf(command)?.type).toBe('harness:done'));
    expect(executed.map((call) => call.command)).toEqual([{ name: 'pause_queue', args: {} }]);
    // The application is still working, and its lane still takes one run at a time.
    expect(endOf(application)).toBeUndefined();
    expect(() =>
      harness.handlers['harness:start']({
        runId: randomUUID(),
        graph: 'hello',
        input: { job: 'nurse', language: 'en' },
        targets: { resume: target() },
      }),
    ).toThrow('Another run is active');

    await harness.handlers['harness:cancel']({ runId: application });
    await vi.waitFor(() => expect(endOf(application)?.type).toBe('harness:cancelled'));
    harness.close();
  });

  it('holds dictated values in memory for the run, and drops them when it ends', async () => {
    const { harness, executed } = harnessWithCommands();
    stub.state.answers = [
      '{"command":{"name":"provide_value","args":{"value":"{{dictated.1}}"}},"confidence":0.9}',
    ];
    const runId = randomUUID();
    await harness.handlers['harness:start']({
      runId,
      graph: 'command',
      input: commandInput('my number is 555 123 4567', askPerson),
      targets: { voice: target() },
    });
    await vi.waitFor(() => expect(endOf(runId)?.type).toBe('harness:interrupt'));
    events = [];
    await harness.handlers['harness:answer']({
      runId,
      graph: 'command',
      targets: {},
      answer: { confirm: true },
    });
    await vi.waitFor(() => expect(endOf(runId)?.type).toBe('harness:done'));
    expect(executed[0]!.held).toEqual({ '{{dictated.1}}': '555 123 4567' });
    expect(JSON.stringify(stub.chats.at(-1)!.body)).not.toContain('555 123 4567');
    expect(harness.heldValues(runId)).toEqual({});
    harness.close();
  });

  it('keeps them while a command waits for a yes, and drops them on cancel', async () => {
    const { harness, executed } = harnessWithCommands();
    stub.state.answers = [
      '{"command":{"name":"answer_pending","args":{"optionId":"agent"}},"confidence":0.9}',
    ];
    const pending = {
      applicationId: APPLICATION,
      graph: 'apply',
      kind: 'choose_apply_mode',
      key: 'k',
      options: [
        { id: 'myself', label: 'interrupts.choose_apply_mode.myself' },
        { id: 'agent', label: 'interrupts.choose_apply_mode.agent' },
      ],
      question: { kind: 'choose_apply_mode', agent: true },
    };
    const runId = randomUUID();
    await harness.handlers['harness:start']({
      runId,
      graph: 'command',
      input: commandInput('let Alex fill it, call 555 123 4567 if needed', pending),
      targets: { voice: target() },
    });
    await vi.waitFor(() => expect(endOf(runId)?.type).toBe('harness:interrupt'));
    expect(harness.heldValues(runId)).toEqual({ '{{dictated.1}}': '555 123 4567' });
    expect(
      (await harness.handlers['harness:question']({ runId, graph: 'command' })).question,
    ).toMatchObject({ kind: 'confirm_command' });

    await harness.handlers['harness:cancel']({ runId });
    expect(harness.heldValues(runId)).toEqual({});
    expect(executed).toEqual([]);
    harness.close();
  });
  it('keeps held values after an error, so a resume can use them', async () => {
    const { harness, executed } = harnessWithCommands(true);
    stub.state.answers = [
      '{"command":{"name":"provide_value","args":{"value":"{{dictated.1}}"}},"confidence":0.9}',
    ];
    const runId = randomUUID();
    await harness.handlers['harness:start']({
      runId,
      graph: 'command',
      input: commandInput('my number is 555 123 4567', askPerson),
      targets: { voice: target() },
    });
    await vi.waitFor(() => expect(endOf(runId)?.type).toBe('harness:interrupt'));
    events = [];
    await harness.handlers['harness:answer']({
      runId,
      graph: 'command',
      targets: {},
      answer: { confirm: true },
    });
    await vi.waitFor(() => expect(endOf(runId)?.type).toBe('harness:error'));
    expect(harness.heldValues(runId)).toEqual({ '{{dictated.1}}': '555 123 4567' });

    events = [];
    await harness.handlers['harness:resume']({ runId, graph: 'command', targets: {} });
    await vi.waitFor(() => expect(endOf(runId)?.type).toBe('harness:done'));
    expect(executed.map((call) => call.held)).toEqual([
      { '{{dictated.1}}': '555 123 4567' },
      { '{{dictated.1}}': '555 123 4567' },
    ]);
    expect(harness.heldValues(runId)).toEqual({});
    harness.close();
  });

  it('answering a command cancelled at its question runs nothing with lost values', async () => {
    const { harness, executed } = harnessWithCommands();
    stub.state.answers = [
      '{"command":{"name":"answer_pending","args":{"optionId":"agent","value":"{{dictated.1}}"}},"confidence":0.9}',
    ];
    const pending = {
      applicationId: APPLICATION,
      graph: 'apply',
      kind: 'choose_apply_mode',
      key: 'k',
      options: [
        { id: 'myself', label: 'interrupts.choose_apply_mode.myself' },
        { id: 'agent', label: 'interrupts.choose_apply_mode.agent' },
      ],
      question: { kind: 'choose_apply_mode', agent: true },
    };
    const runId = randomUUID();
    await harness.handlers['harness:start']({
      runId,
      graph: 'command',
      input: commandInput('let Alex fill it, call 555 123 4567', pending),
      targets: { voice: target() },
    });
    await vi.waitFor(() => expect(endOf(runId)?.type).toBe('harness:interrupt'));
    await harness.handlers['harness:cancel']({ runId });

    events = [];
    await harness.handlers['harness:answer']({
      runId,
      graph: 'command',
      answer: { confirm: true },
      targets: {},
    });
    await vi.waitFor(() => expect(endOf(runId)?.type).toBe('harness:done'));
    expect(executed).toEqual([]);
    const done = events.find((event) => event.type === 'harness:done')!;
    expect(done.payload).toMatchObject({
      result: { result: 'failed', reply: { key: 'reply.again' } },
    });
    harness.close();
  });

  it('drops held values of runs that prune does not keep', async () => {
    const { harness } = harnessWithCommands();
    stub.state.answers = [
      '{"command":{"name":"answer_pending","args":{"optionId":"agent"}},"confidence":0.9}',
    ];
    const pending = {
      applicationId: APPLICATION,
      graph: 'apply',
      kind: 'choose_apply_mode',
      key: 'k',
      options: [
        { id: 'myself', label: 'interrupts.choose_apply_mode.myself' },
        { id: 'agent', label: 'interrupts.choose_apply_mode.agent' },
      ],
      question: { kind: 'choose_apply_mode', agent: true },
    };
    const runId = randomUUID();
    await harness.handlers['harness:start']({
      runId,
      graph: 'command',
      input: commandInput('let Alex fill it, call 555 123 4567', pending),
      targets: { voice: target() },
    });
    await vi.waitFor(() => expect(endOf(runId)?.type).toBe('harness:interrupt'));
    await harness.handlers['harness:prune']({ keep: [runId] });
    expect(harness.heldValues(runId)).not.toEqual({});
    await harness.handlers['harness:prune']({ keep: [] });
    expect(harness.heldValues(runId)).toEqual({});
    harness.close();
  });
});
