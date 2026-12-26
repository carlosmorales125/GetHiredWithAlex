import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { IpcMainInvokeEvent } from 'electron';
import type { HarnessEvent } from '@shared/harness';
import type { PendingInterrupt } from '@shared/interrupts';
import { RpcError } from '@shared/rpc';
import type { ScreenContext } from '@shared/screen-context';
import type { ExecResult } from '@shared/replies';
import { commandEntrySchema } from '@shared/voice-ipc';
import type { CommandExecutor } from '../../src/main/services/command-executor';
import {
  commandExecuteHandler,
  commandHandlers,
  CommandService,
  type CommandServiceOptions,
} from '../../src/main/services/command-service';

const APP = '11111111-1111-4111-8111-111111111111';
const PHONE = '555 0101';
const EMAIL = 'ana@example.com';

const APPROVE = { name: 'answer_pending', args: { optionId: 'approve' } } as const;

const pending: PendingInterrupt = {
  applicationId: APP,
  graph: 'application',
  kind: 'fit_check',
  key: 'key-1',
  options: [{ id: 'decline', label: 'interrupts.fit_check.decline' }],
  question: { kind: 'fit_check', fits: [] },
};

let calls: [string, Record<string, unknown>][];
let changes: unknown[];
let logged: unknown[];
let service: CommandService;
let screen: ScreenContext;
let execute: ReturnType<typeof vi.fn<CommandExecutor['execute']>>;
let forget: ReturnType<typeof vi.fn<CommandExecutor['forget']>>;
let fail: Set<string>;

function create(more: Partial<CommandServiceOptions> = {}) {
  return new CommandService({
    call: ((method: string, input: Record<string, unknown>) => {
      calls.push([method, input]);
      if (fail.has(method)) return Promise.reject(new Error('busy'));
      return Promise.resolve(undefined);
    }) as CommandServiceOptions['call'],
    targets: () => Promise.resolve({}),
    screen: () => screen,
    pending: (id) => (id === APP ? pending : null),
    queuePaused: () => true,
    hasDocuments: (id) => id === APP,
    applications: () =>
      Array.from({ length: 30 }, (_, i) => ({
        id: `${String(i).padStart(8, '0')}-0000-4000-8000-000000000000`,
        company: `Company ${i}`,
        title: 'Nurse',
      })),
    known: () => [{ key: 'email.primary', value: EMAIL }],
    language: () => 'en',
    executor: { execute, forget },
    log: {
      add: (entry) => {
        logged.push(entry);
        return 'log-1';
      },
    },
    costOf: () => 0.002,
    onChange: (history) => changes.push(history),
    now: () => 1000,
    ...more,
  });
}

beforeEach(() => {
  calls = [];
  changes = [];
  logged = [];
  fail = new Set();
  screen = {
    screen: 'jobs',
    applicationId: APP,
    document: 'resume',
    section: 'summary',
    selected: ['x'],
  };
  execute = vi.fn<CommandExecutor['execute']>(() =>
    Promise.resolve<ExecResult>({ result: 'done' }),
  );
  forget = vi.fn<CommandExecutor['forget']>();
  service = create();
});

afterEach(() => vi.restoreAllMocks());

const hear = (type: HarnessEvent['type'], payload: object) =>
  service.hear({ type, payload } as HarnessEvent);
const starts = () => calls.filter(([method]) => method === 'harness:start');

describe('the command service', () => {
  it('waits for the provider notice before a request goes to a model off this computer', async () => {
    const noticeRead = vi.fn(() => Promise.resolve(false));
    service = create({ noticeRead });
    const spoken: unknown[] = [];
    service.onVoiceReply((said) => spoken.push(said));
    await service.sendVoice('make the summary shorter', 'local', null);
    expect(starts()).toEqual([]);
    expect(service.history().at(-1)).toMatchObject({
      status: 'done',
      result: 'clarified',
      reply: { key: 'reply.noticeFirst', params: {} },
    });
    expect(spoken).toEqual([{ key: 'reply.noticeFirst', params: {} }]);
    // A request Alex knows by itself goes to no model, so it runs.
    const undo = await service.send('undo');
    expect(starts()).toHaveLength(1);
    hear('harness:cancelled', { runId: undo.runId });
    // Once the notice is read (or nothing leaves this computer), requests go on.
    noticeRead.mockResolvedValue(true);
    await service.send('make the summary shorter');
    expect(starts()).toHaveLength(2);
  });

  it('starts a command run with the context main knows', async () => {
    const { runId } = await service.send('  pause the queue  ');
    const [start] = starts();
    expect(start).toBeDefined();
    const sent = start![1] as {
      runId: string;
      graph: string;
      input: { context: Record<string, unknown>; [key: string]: unknown };
    };
    expect(sent.runId).toBe(runId);
    expect(sent.graph).toBe('command');
    expect(sent.input).toMatchObject({
      text: 'pause the queue',
      inputKind: 'typed',
      language: 'en',
      applicationId: APP,
      known: [{ key: 'email.primary', value: EMAIL }],
    });
    expect(sent.input.context).toMatchObject({
      screen: 'jobs',
      applicationId: APP,
      document: 'resume',
      section: 'summary',
      queuePaused: true,
      hasDocuments: true,
      pending,
    });
    // Ids and job names only, at most 25.
    expect(sent.input.context.applications).toHaveLength(25);
    expect(sent.input.context).not.toHaveProperty('selected');
  });

  it('shows the request redacted, never what was typed', async () => {
    await service.send(`my phone is ${PHONE} and mail ${EMAIL}`);
    const [entry] = service.history();
    expect(entry).toMatchObject({
      text: 'my phone is {{dictated.1}} and mail {{email.primary}}',
      status: 'running',
      applicationId: APP,
      at: 1000,
    });
    expect(JSON.stringify(changes)).not.toContain(PHONE);
    expect(JSON.stringify(changes)).not.toContain(EMAIL);
    for (const history of changes) commandEntrySchema.array().parse(history);
  });

  it('logs a finished command redacted, with its cost, and never a dictated value', async () => {
    const spies = (['log', 'warn', 'error', 'info', 'debug'] as const).map((level) =>
      vi.spyOn(console, level).mockImplementation(() => {}),
    );
    const { runId } = await service.send(`use ${PHONE} as my phone`);
    // Main carries it out with the held value; the result holds none.
    await service.execute(
      runId,
      { name: 'provide_value', args: { value: '{{dictated.1}}' } },
      { '{{dictated.1}}': PHONE },
    );
    hear('harness:done', {
      runId,
      result: {
        reply: { key: 'reply.value.given', params: {} },
        result: 'done',
        command: { name: 'provide_value', args: { value: '{{dictated.1}}' } },
        documentVersionId: null,
      },
    });
    expect(logged).toEqual([
      {
        applicationId: APP,
        threadId: runId,
        inputKind: 'typed',
        transcriptRedacted: 'use {{dictated.1}} as my phone',
        command: { name: 'provide_value', args: { value: '{{dictated.1}}' } },
        result: 'done',
        documentVersionId: null,
        sttEngine: null,
        costUsd: 0.002,
      },
    ]);
    expect(service.history()[0]).toMatchObject({
      status: 'done',
      inputKind: 'typed',
      result: 'done',
      reply: { key: 'reply.value.given', params: {} },
    });
    expect(JSON.stringify(logged)).not.toContain(PHONE);
    expect(JSON.stringify(changes)).not.toContain(PHONE);
    for (const spy of spies) expect(JSON.stringify(spy.mock.calls)).not.toContain(PHONE);
    // Its progress and held values go, and main forgets the result.
    expect(calls).toContainEqual(['harness:remove', { runId }]);
    expect(forget).toHaveBeenCalledWith(runId);
  });

  describe('spoken requests', () => {
    const done = (runId: string, command: object | null, key = 'reply.done') =>
      hear('harness:done', {
        runId,
        result: { reply: { key, params: {} }, result: 'done', command },
      });

    it('starts a voice run, logs it as voice with its engine, and adds the speech cost', async () => {
      const spoken: unknown[] = [];
      service.onVoiceReply((said) => spoken.push(said));
      const { runId, heard } = await service.sendVoice(
        `Please pause the queue, my mail is ${EMAIL}`,
        'openrouter',
        0.001,
      );
      expect(heard).toBe('Please pause the queue, my mail is {{email.primary}}');
      const [start] = starts();
      expect(start![1]).toMatchObject({
        input: { inputKind: 'voice', sttEngine: 'openrouter' },
      });
      expect(service.history()[0]).toMatchObject({ inputKind: 'voice', text: heard });
      done(runId, { name: 'pause_queue', args: {} }, 'reply.queue.paused');
      expect(logged).toEqual([
        expect.objectContaining({
          inputKind: 'voice',
          sttEngine: 'openrouter',
          transcriptRedacted: heard,
          costUsd: 0.003,
        }),
      ]);
      expect(JSON.stringify(logged)).not.toContain(EMAIL);
      expect(spoken).toEqual([{ key: 'reply.queue.paused', params: {} }]);
    });

    it("logs a local transcription as 'local', with only the model's cost", async () => {
      service = create({ costOf: () => null });
      const { runId } = await service.sendVoice('pause the queue', 'local', null);
      done(runId, { name: 'pause_queue', args: {} });
      expect(logged).toEqual([
        expect.objectContaining({ inputKind: 'voice', sttEngine: 'local', costUsd: null }),
      ]);
    });

    it('leaves no log row, no history and no reply for speech Alex ignores', async () => {
      const spoken: unknown[] = [];
      service.onVoiceReply((said) => spoken.push(said));
      const { runId } = await service.sendVoice('and then she said', 'local', null);
      done(runId, { name: 'ignore', args: {} }, 'reply.ignored');
      expect(logged).toEqual([]);
      // Nothing to say: only the word that the request is over.
      expect(spoken).toEqual([null]);
      expect(service.history()).toEqual([]);
      expect(changes.at(-1)).toEqual([]);
    });

    it('speaks no reply to a typed request', async () => {
      const spoken: unknown[] = [];
      service.onVoiceReply((said) => spoken.push(said));
      const { runId } = await service.send('pause the queue');
      done(runId, { name: 'pause_queue', args: {} });
      expect(spoken).toEqual([]);
    });

    it('speaks the read-back, and takes a spoken yes as the answer', async () => {
      const spoken: unknown[] = [];
      service.onVoiceReply((said) => spoken.push(said));
      const { runId } = await service.sendVoice('approve', 'local', null);
      const readBack = { key: 'readBack.approve', params: {} };
      hear('harness:interrupt', {
        runId,
        question: { kind: 'confirm_command', command: APPROVE, readBack },
      });
      expect(spoken).toEqual([readBack]);
      const answered = await service.sendVoice('Yes.', 'local', null);
      expect(answered.runId).toBe(runId);
      expect(calls).toContainEqual([
        'harness:answer',
        { runId, graph: 'command', targets: {}, answer: { confirm: true } },
      ]);
      done(runId, APPROVE);
      expect(spoken).toHaveLength(2);
    });

    it('says it is busy aloud while another request runs', async () => {
      const spoken: unknown[] = [];
      service.onVoiceReply((said) => spoken.push(said));
      await service.send('pause the queue');
      await service.sendVoice('resume the queue', 'local', null);
      expect(spoken).toEqual([{ key: 'reply.busy', params: {} }]);
    });
  });

  it('hands main the context the request was made in, and the held values', async () => {
    const { runId } = await service.send('decline');
    const command = { name: 'answer_pending' as const, args: { optionId: 'decline' } };
    hear('harness:interrupt', {
      runId,
      question: {
        kind: 'confirm_command',
        command,
        readBack: { key: 'readBack.option', params: { kind: 'fit_check', option: 'decline' } },
      },
    });
    await service.confirm(runId, true);
    await service.execute(runId, command, {});
    expect(execute).toHaveBeenCalledTimes(1);
    const [calledRun, calledCommand, given] = execute.mock.calls[0]!;
    expect([calledRun, calledCommand]).toEqual([runId, command]);
    expect(given.held).toEqual({});
    expect(given.context).toMatchObject({ pending, applicationId: APP });
  });

  it('carries out nothing for a run it did not start', async () => {
    const done = await service.execute(
      '99999999-9999-4999-8999-999999999999',
      { name: 'pause_queue', args: {} },
      {},
    );
    expect(execute).not.toHaveBeenCalled();
    expect(done.result).toBe('failed');
  });

  it('waits for a yes, then answers the run', async () => {
    const { runId } = await service.send('approve');
    const readBack = { key: 'readBack.approve', params: {} };
    hear('harness:interrupt', {
      runId,
      question: { kind: 'confirm_command', command: APPROVE, readBack },
    });
    expect(service.history()[0]).toMatchObject({ status: 'confirm', readBack });

    await service.confirm(runId, true);
    expect(calls).toContainEqual([
      'harness:answer',
      { runId, graph: 'command', targets: {}, answer: { confirm: true } },
    ]);
    expect(service.history()[0]?.status).toBe('running');
  });

  it('takes a typed yes or no as the answer to the waiting read-back', async () => {
    const { runId } = await service.send('approve');
    hear('harness:interrupt', {
      runId,
      question: {
        kind: 'confirm_command',
        command: APPROVE,
        readBack: { key: 'readBack.approve', params: {} },
      },
    });
    const again = await service.send('No.');
    expect(again.runId).toBe(runId);
    expect(starts()).toHaveLength(1);
    expect(calls).toContainEqual([
      'harness:answer',
      { runId, graph: 'command', targets: {}, answer: { confirm: false } },
    ]);
  });

  it('takes "continue" as the yes to the waiting read-back, before going on with a fill', async () => {
    const { runId } = await service.send('next page');
    hear('harness:interrupt', {
      runId,
      question: {
        kind: 'confirm_command',
        command: { name: 'next_page', args: {} },
        readBack: { key: 'readBack.nextPage', params: {} },
      },
    });
    // A paused fill would read "continue" as going on with it (the fast path): the read-back,
    // asked last, is answered first.
    const again = await service.send('Continue.');
    expect(again.runId).toBe(runId);
    expect(starts()).toHaveLength(1);
    expect(calls).toContainEqual([
      'harness:answer',
      { runId, graph: 'command', targets: {}, answer: { confirm: true } },
    ]);
  });

  it('keeps one read-back waiting: a newer one cancels the older', async () => {
    const readBack = { key: 'readBack.approve', params: {} };
    const first = (await service.send('approve')).runId;
    hear('harness:interrupt', {
      runId: first,
      question: { kind: 'confirm_command', command: APPROVE, readBack },
    });
    const second = (await service.send('approve it')).runId;
    hear('harness:interrupt', {
      runId: second,
      question: { kind: 'confirm_command', command: APPROVE, readBack },
    });
    expect(calls).toContainEqual(['harness:cancel', { runId: first }]);
    expect(service.history().find((e) => e.runId === first)).toMatchObject({
      status: 'done',
      result: 'cancelled',
      reply: { key: 'reply.cancelled', params: {} },
    });
    expect(service.keep()).toEqual([second]);
  });

  it('keeps the read-back when the worker refuses the answer', async () => {
    const { runId } = await service.send('approve');
    const readBack = { key: 'readBack.approve', params: {} };
    hear('harness:interrupt', {
      runId,
      question: { kind: 'confirm_command', command: APPROVE, readBack },
    });
    fail.add('harness:answer');
    await service.confirm(runId, true);
    expect(service.history()[0]).toMatchObject({ status: 'confirm', readBack });
    // The typed yes too.
    await service.send('yes');
    expect(service.history()[0]).toMatchObject({ status: 'confirm', readBack });
  });

  it('checks the command again before main acts, and refuses what the guard refuses', async () => {
    const { runId } = await service.send('submit it');
    for (const command of [
      { name: 'answer_pending' as const, args: { optionId: 'submitted' } },
      { name: 'answer_pending' as const, args: { optionId: 'nope' } },
      { name: 'provide_value' as const, args: { value: 'x' } },
      { name: 'refuse' as const, args: { reason: 'submit' as const } },
    ]) {
      const done = await service.execute(runId, command, {});
      expect(done.result).not.toBe('done');
      expect(done.reply).toBeDefined();
    }
    expect(execute).not.toHaveBeenCalled();
  });

  it('refuses a command that waits for a yes when none was given', async () => {
    const { runId } = await service.send('decline');
    const decline = { name: 'answer_pending' as const, args: { optionId: 'decline' } };
    expect(await service.execute(runId, decline, {})).toEqual({
      result: 'refused',
      reply: { key: 'reply.refuse.not_allowed', params: {} },
    });
    // A no is no yes either.
    hear('harness:interrupt', {
      runId,
      question: {
        kind: 'confirm_command',
        command: decline,
        readBack: { key: 'readBack.option', params: {} },
      },
    });
    await service.confirm(runId, false);
    expect((await service.execute(runId, decline, {})).result).toBe('refused');
    expect(execute).not.toHaveBeenCalled();
  });

  it('binds the yes to the command read back: another command after it runs nothing', async () => {
    const { runId } = await service.send('decline');
    const decline = { name: 'answer_pending' as const, args: { optionId: 'decline' } };
    hear('harness:interrupt', {
      runId,
      question: {
        kind: 'confirm_command',
        command: decline,
        readBack: { key: 'readBack.option', params: {} },
      },
    });
    await service.confirm(runId, true);
    const other = {
      name: 'answer_pending' as const,
      args: { optionId: 'decline', value: 'x' },
    };
    expect(await service.execute(runId, other, {})).toEqual({
      result: 'refused',
      reply: { key: 'reply.refuse.not_allowed', params: {} },
    });
    expect(execute).not.toHaveBeenCalled();
  });

  it('uses a yes once: the same run asking again gets the first result, nothing more', async () => {
    const { runId } = await service.send('decline');
    const decline = { name: 'answer_pending' as const, args: { optionId: 'decline' } };
    hear('harness:interrupt', {
      runId,
      question: {
        kind: 'confirm_command',
        command: decline,
        readBack: { key: 'readBack.option', params: {} },
      },
    });
    await service.confirm(runId, true);
    const first = await service.execute(runId, decline, {});
    expect(first).toEqual({ result: 'done' });
    // A resume after a crash asks again: the stored result, not a second action.
    expect(await service.execute(runId, decline, {})).toEqual(first);
    // The yes is used up: no other command runs on it.
    const other = {
      name: 'answer_pending' as const,
      args: { optionId: 'decline', value: 'x' },
    };
    expect((await service.execute(runId, other, {})).result).toBe('refused');
    expect(execute).toHaveBeenCalledTimes(1);
  });

  it('runs the command the guard resolved: a resume picked by name gets its id', async () => {
    const R1 = '22222222-2222-4222-8222-222222222222';
    const own = create({
      pending: () => ({
        ...pending,
        options: [
          {
            id: 'continue',
            label: 'interrupts.fit_check.continue',
            needsValue: 'resume',
            choices: [{ id: R1, name: 'Developer' }],
          },
        ],
      }),
    });
    const { runId } = await own.send('go on with developer');
    own.hear({
      type: 'harness:interrupt',
      payload: {
        runId,
        question: {
          kind: 'confirm_command',
          command: { name: 'answer_pending', args: { optionId: 'continue', value: R1 } },
          readBack: { key: 'readBack.option', params: {} },
        },
      },
    });
    await own.confirm(runId, true);
    await own.execute(
      runId,
      { name: 'answer_pending', args: { optionId: 'continue', value: R1 } },
      {},
    );
    expect(execute.mock.calls[0]![1]).toEqual({
      name: 'answer_pending',
      args: { optionId: 'continue', value: R1 },
    });
  });

  it('refuses a value for a demographic question in main too', async () => {
    const own = create({
      pending: () => ({
        applicationId: APP,
        graph: 'apply',
        kind: 'ask_person',
        key: 'k',
        options: [
          { id: 'answer', label: 'interrupts.ask_person.answer', needsValue: 'text' },
          { id: 'skip', label: 'interrupts.ask_person.skip' },
        ],
        sensitive: true,
        question: {
          kind: 'ask_person',
          field: { label: 'Gender', type: 'select' },
          reason: 'missing',
          canSave: false,
        },
      }),
    });
    const { runId } = await own.send('female');
    own.hear({
      type: 'harness:interrupt',
      payload: {
        runId,
        question: {
          kind: 'confirm_command',
          command: { name: 'provide_value', args: { value: 'female' } },
          readBack: { key: 'readBack.value', params: {} },
        },
      },
    });
    await own.confirm(runId, true);
    const done = await own.execute(runId, { name: 'provide_value', args: { value: 'female' } }, {});
    expect(done).toEqual({
      result: 'refused',
      reply: { key: 'reply.refuse.not_allowed', params: {} },
    });
    expect(execute).not.toHaveBeenCalled();
  });

  it('answers nothing for a run that waits for no yes', async () => {
    const { runId } = await service.send('pause');
    await service.confirm(runId, true);
    expect(calls.filter(([method]) => method === 'harness:answer')).toEqual([]);
  });

  it('takes one request at a time', async () => {
    await service.send('pause');
    const busy = await service.send('resume');
    expect(starts()).toHaveLength(1);
    expect(service.history().find((e) => e.runId === busy.runId)).toMatchObject({
      status: 'done',
      result: 'failed',
      reply: { key: 'reply.busy', params: {} },
    });
  });

  it('says it failed when the worker refuses the run', async () => {
    fail.add('harness:start');
    const { runId } = await service.send('pause');
    expect(service.history().find((e) => e.runId === runId)).toMatchObject({
      status: 'done',
      result: 'failed',
      reply: { key: 'reply.failed', params: {} },
    });
    // The next request can run.
    fail.clear();
    await service.send('resume');
    expect(starts()).toHaveLength(2);
  });

  it('ends a run that failed in the worker with a reply, and cleans it up', async () => {
    const { runId } = await service.send('pause');
    hear('harness:error', { runId, error: 'unknown' });
    expect(service.history()[0]).toMatchObject({
      status: 'done',
      result: 'failed',
      reply: { key: 'reply.failed', params: {} },
    });
    expect(calls).toContainEqual(['harness:remove', { runId }]);
    expect(service.keep()).toEqual([]);
  });

  describe('work that ends after the command (an edit run)', () => {
    const EDIT = { name: 'edit_document', args: { instruction: 'make the summary shorter' } };
    const working = (runId: string) =>
      hear('harness:done', {
        runId,
        result: { reply: { key: 'reply.working', params: {} }, result: 'done', command: EDIT },
      });
    const edited = { key: 'reply.edited', params: { changes: '[]' } };

    it('puts the follow-up in place of "Working on it", and says it aloud for a spoken request', async () => {
      const spoken: unknown[] = [];
      service.onVoiceReply((said) => spoken.push(said));
      const { runId } = await service.sendVoice('make the summary shorter', 'local', null);
      working(runId);
      expect(service.history()[0]).toMatchObject({ reply: { key: 'reply.working' } });
      service.followUp(runId, edited, 'version-2');
      expect(service.history()[0]).toMatchObject({ status: 'done', result: 'done', reply: edited });
      expect(spoken).toEqual([{ key: 'reply.working', params: {} }, edited]);
    });

    it('shows a failed edit as failed, and speaks nothing for a typed request', async () => {
      const spoken: unknown[] = [];
      service.onVoiceReply((said) => spoken.push(said));
      const { runId } = await service.send('make the summary shorter');
      working(runId);
      service.followUp(runId, { key: 'reply.edit.untrue', params: {} });
      expect(service.history()[0]).toMatchObject({
        result: 'failed',
        reply: { key: 'reply.edit.untrue' },
      });
      expect(spoken).toEqual([]);
    });

    it('shows an edit the person stopped as cancelled', async () => {
      const { runId } = await service.send('make the summary shorter');
      working(runId);
      service.followUp(runId, { key: 'reply.edit.cancelled', params: {} });
      expect(service.history()[0]).toMatchObject({
        result: 'cancelled',
        reply: { key: 'reply.edit.cancelled' },
      });
    });

    it('ends the command with the follow-up when the edit ended first', async () => {
      const { runId } = await service.send('make the summary shorter');
      service.followUp(runId, edited, 'version-2');
      working(runId);
      expect(service.history()[0]).toMatchObject({ result: 'done', reply: edited });
      expect(logged).toEqual([expect.objectContaining({ documentVersionId: 'version-2' })]);
    });

    it('marks a running edit stoppable, and stops it through cancel_edit', async () => {
      const cancelEdit = vi.fn(() => true);
      service = create({ cancelEdit });
      const { runId } = await service.send('make the summary shorter');
      working(runId);
      expect(service.history()[0]?.editing).toBe(true);
      expect(service.stopEdit(runId)).toBe(true);
      expect(cancelEdit).toHaveBeenCalledWith(runId);
      service.followUp(runId, { key: 'reply.edit.cancelled', params: {} });
      expect(service.history()[0]).toMatchObject({ editing: false, result: 'cancelled' });
      // Over: nothing more to stop.
      expect(service.stopEdit(runId)).toBe(false);
      expect(cancelEdit).toHaveBeenCalledTimes(1);
    });

    it('stops nothing for a request that started no edit', async () => {
      const cancelEdit = vi.fn(() => true);
      service = create({ cancelEdit });
      const { runId } = await service.send('pause');
      hear('harness:done', {
        runId,
        result: {
          reply: { key: 'reply.working', params: {} },
          result: 'done',
          command: { name: 'pause_queue', args: {} },
        },
      });
      expect(service.history()[0]?.editing).toBeFalsy();
      expect(service.stopEdit(runId)).toBe(false);
      expect(service.stopEdit('99999999-9999-4999-8999-999999999999')).toBe(false);
      expect(cancelEdit).not.toHaveBeenCalled();
    });

    it('ignores a follow-up for a request it never had', () => {
      service.followUp('99999999-9999-4999-8999-999999999999', edited);
      expect(service.history()).toEqual([]);
    });
  });

  describe('a document read aloud', () => {
    const READ = { name: 'read_aloud', args: { document: 'letter' } } as const;
    const reading = { key: 'reply.reading', params: { text: 'Dear team, I would like to join.' } };

    it('keeps the text in main, shows it, and offers it to the voice for a typed request too', async () => {
      const spoken: unknown[] = [];
      service.onVoiceReply((said) => spoken.push(said));
      execute.mockResolvedValueOnce({ result: 'done', shown: reading });
      const { runId } = await service.send('read the letter');
      const toWorker = await service.execute(runId, READ, {});
      // The worker gets only the outcome, never the text.
      expect(toWorker).toEqual({ result: 'done' });
      hear('harness:done', {
        runId,
        result: { reply: { key: 'reply.done', params: {} }, result: 'done', command: READ },
      });
      expect(service.history()[0]).toMatchObject({
        status: 'done',
        result: 'done',
        reply: reading,
      });
      expect(spoken).toEqual([reading]);
      // The log keeps the request and command only.
      expect(JSON.stringify(logged)).not.toContain('join');
    });

    it('asked again after a crash, the worker still gets no text', async () => {
      execute.mockResolvedValueOnce({ result: 'done', shown: reading });
      const { runId } = await service.send('read the letter');
      await service.execute(runId, READ, {});
      expect(await service.execute(runId, READ, {})).toEqual({ result: 'done' });
    });
  });

  it('keeps the runs that are not over from a prune', async () => {
    const waiting = (await service.send('approve')).runId;
    hear('harness:interrupt', {
      runId: waiting,
      question: {
        kind: 'confirm_command',
        command: APPROVE,
        readBack: { key: 'readBack.approve', params: {} },
      },
    });
    const running = (await service.send('pause')).runId;
    expect(service.keep().sort()).toEqual([waiting, running].sort());
    hear('harness:done', {
      runId: running,
      result: { reply: { key: 'reply.done', params: {} }, result: 'done', command: null },
    });
    expect(service.keep()).toEqual([waiting]);
  });

  it('resumes a run the worker lost in a restart', async () => {
    const { runId } = await service.send('pause');
    await service.workerStarted();
    expect(calls).toContainEqual(['harness:resume', { runId, graph: 'command', targets: {} }]);
  });

  it('leaves a request typed while the worker starts on its way, and never resumes it', async () => {
    let take = () => {};
    const slow = create({
      call: ((method: string, input: Record<string, unknown>) => {
        calls.push([method, input]);
        return method === 'harness:start'
          ? new Promise<void>((resolve) => (take = resolve))
          : Promise.reject(new Error('Nothing is saved for this run'));
      }) as CommandServiceOptions['call'],
    });
    const sent = slow.send('pause');
    await vi.waitFor(() => expect(calls.at(-1)?.[0]).toBe('harness:start'));
    const lost = slow.taken();
    expect(lost).toEqual([]);
    // The new worker takes it before the lost runs are gone through.
    take();
    await sent;
    await slow.workerStarted(lost);
    expect(calls.map(([method]) => method)).not.toContain('harness:resume');
    expect(slow.history().at(-1)?.status).toBe('running');
  });

  it('ignores events of runs it does not know', () => {
    hear('harness:done', {
      runId: '99999999-9999-4999-8999-999999999999',
      result: { reply: { key: 'reply.done', params: {} }, result: 'done' },
    });
    expect(changes).toEqual([]);
    expect(logged).toEqual([]);
  });

  it('logs nothing when no command was understood, and still shows the reply', async () => {
    const { runId } = await service.send('blah');
    hear('harness:done', {
      runId,
      result: { reply: { key: 'reply.noModel', params: {} }, result: 'failed', command: null },
    });
    expect(logged).toEqual([]);
    expect(service.history()[0]?.reply?.key).toBe('reply.noModel');
  });

  it('keeps a short history, newest last', async () => {
    for (let i = 0; i < 60; i++) {
      const { runId } = await service.send(`pause ${i}`);
      hear('harness:done', {
        runId,
        result: { reply: { key: 'reply.done', params: {} }, result: 'done', command: null },
      });
    }
    const history = service.history();
    expect(history).toHaveLength(50);
    expect(history.at(-1)?.text).toBe('pause 59');
  });

  it('keeps going when the log cannot be written', async () => {
    service = create({
      log: {
        add: () => {
          throw new Error('foreign key');
        },
      },
    });
    const { runId } = await service.send('pause');
    hear('harness:done', {
      runId,
      result: {
        reply: { key: 'reply.queue.paused', params: {} },
        result: 'done',
        command: { name: 'pause_queue', args: {} },
      },
    });
    expect(service.history()[0]?.status).toBe('done');
  });
});

describe('the command handlers', () => {
  const event = {} as IpcMainInvokeEvent;

  it('take requests from the main window only', async () => {
    const handlers = commandHandlers(service, () => false);
    await expect(handlers.send({ text: 'pause' }, event)).rejects.toEqual(
      new RpcError('forbidden'),
    );
    await expect(handlers.confirm({ runId: APP, confirm: true }, event)).rejects.toEqual(
      new RpcError('forbidden'),
    );
    await expect(handlers.list(undefined, event)).rejects.toEqual(new RpcError('forbidden'));
    expect(calls).toEqual([]);
  });

  it('stop an edit for the main window only', () => {
    const stopEdit = vi.spyOn(service, 'stopEdit').mockReturnValue(true);
    expect(() => commandHandlers(service, () => false).stopEdit({ runId: APP }, event)).toThrow(
      'forbidden',
    );
    expect(stopEdit).not.toHaveBeenCalled();
    expect(commandHandlers(service, () => true).stopEdit({ runId: APP }, event)).toBe(true);
    expect(stopEdit).toHaveBeenCalledWith(APP);
  });

  it('start a run for the main window and list the history', async () => {
    const handlers = commandHandlers(service, () => true);
    const { runId } = await handlers.send({ text: 'pause' }, event);
    expect(starts()).toHaveLength(1);
    expect((await handlers.list(undefined, event))[0]?.runId).toBe(runId);
  });
});

describe('the command:execute host handler', () => {
  const RUN = '11111111-1111-4111-8111-111111111111';
  const valid = {
    runId: RUN,
    command: { name: 'provide_value', args: { value: '{{dictated.1}}' } },
    held: { '{{dictated.1}}': PHONE },
  };

  it('hands a checked command to the service', async () => {
    const execute = vi.fn(() => Promise.resolve<ExecResult>({ result: 'done' }));
    expect(await commandExecuteHandler(() => ({ execute }))(valid)).toEqual({ result: 'done' });
    expect(execute).toHaveBeenCalledWith(RUN, valid.command, valid.held);
  });

  it.each([
    ['a command not in the catalog', { ...valid, command: { name: 'submit', args: {} } }],
    ['an extra field', { ...valid, command: { name: 'pause_queue', args: {}, submit: true } }],
    ['bad arguments', { ...valid, command: { name: 'open_screen', args: { screen: 'x' } } }],
    [
      'a held key that is no dictated placeholder',
      { ...valid, held: { '{{email.primary}}': 'x' } },
    ],
    ['a held value that is no text', { ...valid, held: { '{{dictated.1}}': 5 } }],
    ['no run id', { ...valid, runId: 'nope' }],
  ])('runs nothing for %s', async (_, input) => {
    const execute = vi.fn(() => Promise.resolve<ExecResult>({ result: 'done' }));
    expect(await commandExecuteHandler(() => ({ execute }))(input)).toEqual({
      result: 'failed',
      reply: { key: 'reply.failed', params: {} },
    });
    expect(execute).not.toHaveBeenCalled();
  });

  it('runs nothing before the service exists', async () => {
    expect((await commandExecuteHandler(() => undefined)(valid)).result).toBe('failed');
  });
});
