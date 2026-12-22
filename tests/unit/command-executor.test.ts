import { describe, expect, it, vi } from 'vitest';
import type { DocumentVersion, Letter, TailoredResume } from '@shared/application';
import type { CommandContext, ContextField, FormContext } from '@shared/command-context';
import type { Directive } from '@shared/directives';
import type { DirectiveNote } from '../../src/main/services/apply-service';
import type { Command } from '@shared/commands';
import type { InterruptAnswerResult, PendingInterrupt } from '@shared/interrupts';
import type { LinksResult } from '@shared/job';
import type { QueueItem } from '@shared/queue';
import type { ExecResult } from '@shared/replies';
import { emptyResume } from '@shared/resume';
import type { EditResult } from '../../src/main/services/document-edit-service';
import { LastEdited } from '../../src/main/voice/last-edited';
import { GRAPH_REPLY_KEYS } from '../../src/main/harness/graphs/command';
import {
  CommandExecutor,
  EXECUTOR_REPLY_KEYS,
  type CommandExecutorOptions,
} from '../../src/main/services/command-executor';

const APP = '11111111-1111-4111-8111-111111111111';
const OTHER = '22222222-2222-4222-8222-222222222222';
const JOB_A = '33333333-3333-4333-8333-333333333333';
const JOB_B = '44444444-4444-4444-8444-444444444444';
const JOB_C = '55555555-5555-4555-8555-555555555555';
const RUN = '66666666-6666-4666-8666-666666666666';
const RUN_2 = '77777777-7777-4777-8777-777777777777';

const PHONE = '555 0101';

const pendingOf = (kind: string, options: string[]): PendingInterrupt => ({
  applicationId: APP,
  graph: kind === 'ask_person' ? 'apply' : 'application',
  kind,
  key: 'key-1',
  options: options.map((id) => ({ id, label: `interrupts.${kind}.${id}` })),
  question: { kind } as PendingInterrupt['question'],
});

const contextOf = (more: Partial<CommandContext> = {}): CommandContext => ({
  screen: 'jobs',
  applicationId: APP,
  pending: null,
  document: null,
  section: null,
  queuePaused: false,
  hasDocuments: false,
  applications: [{ id: APP, company: 'Acme', title: 'Nurse' }],
  ...more,
});

const RESUME: TailoredResume = (() => {
  const { basics, ...sections } = emptyResume();
  return {
    ...sections,
    label: basics.label,
    summary: 'Nurse.',
    work: [
      {
        company: 'Acme Health',
        position: 'Nurse',
        location: '',
        start: '2020',
        end: '',
        highlights: ['Led nights.', 'Trained nurses.', 'Cut wait times.'],
      },
    ],
  };
})();
const LETTER: Letter = { greeting: 'Hello,', paragraphs: ['One.', 'Two.'], closing: 'Bye,' };
let versionNumber = 0;
const version = (kind: 'resume' | 'letter', content: TailoredResume | Letter): DocumentVersion =>
  ({
    id: `version-${++versionNumber}`,
    kind,
    version: versionNumber,
    author: 'alex',
    content,
    problems: [],
    cause: null,
    stated: [],
    basedOn: null,
    createdAt: versionNumber,
  }) as DocumentVersion;

const STYLE = '88888888-8888-4888-8888-888888888888';
/** The review, waiting, with the options the interrupt API lists for it. */
const reviewPending = (): PendingInterrupt => ({
  ...pendingOf('review_documents', ['approve', 'rewrite_resume', 'rewrite_letter']),
  options: [
    { id: 'approve', label: 'interrupts.review_documents.approve' },
    {
      id: 'rewrite_resume',
      label: 'interrupts.review_documents.rewrite_resume',
      needsValue: 'text',
    },
    {
      id: 'rewrite_letter',
      label: 'interrupts.review_documents.rewrite_letter',
      needsValue: 'text',
    },
    {
      id: 'switch_style',
      label: 'interrupts.review_documents.switch_style',
      needsValue: 'style',
      choices: [
        { id: STYLE, name: 'Warm' },
        { id: 'built-in', name: null },
      ],
    },
  ],
});
const atReview = (more: Partial<CommandContext> = {}) =>
  contextOf({ hasDocuments: true, pending: reviewPending(), ...more });

function setup(more: Partial<CommandExecutorOptions> = {}) {
  let paused = false;
  const items: QueueItem[] = [
    { jobId: JOB_A, applicationId: APP, state: 'needs_you', waitingFor: 'fit_check', since: 1 },
    { jobId: JOB_B, applicationId: null, state: 'queued', waitingFor: null, since: 2 },
    {
      jobId: JOB_C,
      applicationId: OTHER,
      state: 'needs_you',
      waitingFor: 'review_documents',
      since: 3,
    },
  ];
  const companies: Record<string, string> = { [JOB_A]: 'Acme', [JOB_B]: 'Beta', [JOB_C]: 'Corp' };
  const fakes = {
    open: vi.fn(),
    pause: vi.fn((): Promise<void> => {
      paused = true;
      return Promise.resolve();
    }),
    resume: vi.fn(() => {
      paused = false;
    }),
    answer: vi.fn<CommandExecutorOptions['interrupts']['answer']>(() =>
      Promise.resolve<InterruptAnswerResult>('ok'),
    ),
    pending: vi.fn((): PendingInterrupt | null => null),
    clipboard: vi.fn((): string => 'https://jobs.example.com/123'),
    addLink: vi.fn<CommandExecutorOptions['addLink']>((): LinksResult => ({
      added: 1,
      known: [],
      invalid: [],
      full: [],
    })),
    saveSettings: vi.fn(),
    turnOff: vi.fn(),
    edit: vi.fn<CommandExecutorOptions['documents']['edit']>((): EditResult => ({
      ok: true,
      version: 2,
      changes: [{ path: { section: 'summary' }, change: 'changed', before: 'a', after: 'b' }],
      stated: [],
    })),
    undo: vi.fn<CommandExecutorOptions['documents']['undo']>(() => ({
      ok: true,
      version: 1,
      changes: [],
    })),
    redo: vi.fn<CommandExecutorOptions['documents']['redo']>(() => ({
      ok: true,
      version: 2,
      changes: [],
    })),
    canUndo: vi.fn<CommandExecutorOptions['documents']['canUndo']>(() => false),
    canRedo: vi.fn<CommandExecutorOptions['documents']['canRedo']>(() => false),
    flush: vi.fn<CommandExecutorOptions['documents']['flush']>(() => Promise.resolve(true)),
    showChanges: vi.fn(),
    exportFiles: vi.fn<CommandExecutorOptions['documents']['exportFiles']>(() =>
      Promise.resolve(true),
    ),
    startEdit: vi.fn<CommandExecutorOptions['documents']['startEdit']>(() => true),
    editing: vi.fn<CommandExecutorOptions['documents']['editing']>(() => false),
    cancelEdit: vi.fn<CommandExecutorOptions['documents']['cancelEdit']>(() => false),
    readPersonalDetails: vi.fn(() => false),
    cloudVoice: vi.fn(() => false),
  };
  const lastEdited = new LastEdited();
  const versions: DocumentVersion[] = [version('resume', RESUME), version('letter', LETTER)];
  const options: CommandExecutorOptions = {
    open: fakes.open,
    queue: {
      view: () => ({ paused, items }),
      pause: fakes.pause,
      resume: fakes.resume,
    },
    companyOf: (jobId) => companies[jobId] ?? null,
    application: (id) =>
      id === APP ? { status: 'waiting', company: 'Acme', title: 'Nurse' } : null,
    interrupts: { answer: fakes.answer, pending: fakes.pending },
    clipboard: fakes.clipboard,
    addLink: fakes.addLink,
    saveSettings: fakes.saveSettings,
    voice: { turnOff: fakes.turnOff },
    known: () => [{ key: 'phone.primary', value: '+1 404 555 0199' }],
    documents: {
      edit: fakes.edit,
      undo: fakes.undo,
      redo: fakes.redo,
      canUndo: fakes.canUndo,
      canRedo: fakes.canRedo,
      versions: () => versions,
      lastEdited,
      flush: fakes.flush,
      showChanges: fakes.showChanges,
      exportFiles: fakes.exportFiles,
      startEdit: fakes.startEdit,
      editing: fakes.editing,
      cancelEdit: fakes.cancelEdit,
    },
    words: (key) => (key === 'speech.savedDetail' ? 'a saved detail' : `[${key}]`),
    reading: {
      readPersonalDetails: fakes.readPersonalDetails,
      cloudVoice: fakes.cloudVoice,
      header: () => ({
        name: 'Ana Silva',
        email: 'ana@example.com',
        phone: '+1 404 555 0199',
        location: '',
        links: [],
      }),
      language: () => 'en',
    },
    ...more,
  };
  const executor = new CommandExecutor(options);
  let next = 0;
  const run = (command: Command, context = contextOf(), held: Record<string, string> = {}) =>
    executor.execute(`${String(++next).padStart(8, '0')}-0000-4000-8000-000000000000`, command, {
      context,
      held,
      request: 'what was asked',
    });
  return {
    executor,
    run,
    fakes,
    lastEdited,
    versions,
    setPaused: (value: boolean) => {
      paused = value;
    },
  };
}

describe('the command executor', () => {
  it('opens a screen', async () => {
    const { run, fakes } = setup();
    const done = await run({ name: 'open_screen', args: { screen: 'history' } });
    expect(fakes.open).toHaveBeenCalledWith({ screen: 'history' });
    expect(done).toEqual({
      result: 'done',
      reply: { key: 'reply.opened.screen', params: { screen: 'history' } },
    });
  });

  it('opens an application it knows, and only that', async () => {
    const { run, fakes } = setup();
    const done = await run({ name: 'open_application', args: { applicationId: APP } });
    expect(fakes.open).toHaveBeenCalledWith({ screen: 'jobs', application: APP });
    expect(done).toEqual({
      result: 'done',
      reply: { key: 'reply.opened.application', params: { company: 'Acme', title: 'Nurse' } },
    });

    fakes.open.mockClear();
    const gone = await run({ name: 'open_application', args: { applicationId: OTHER } });
    expect(fakes.open).not.toHaveBeenCalled();
    expect(gone.result).toBe('clarified');
    expect(gone.reply?.key).toBe('reply.clarify.application');
  });

  it('lists what needs the user: the count and company names only', async () => {
    const { run } = setup();
    const done = await run({ name: 'list_needs_you', args: {} });
    expect(done).toEqual({
      result: 'done',
      reply: { key: 'reply.needsYou.some', params: { count: 2, companies: '["Acme","Corp"]' } },
    });
  });

  it('says nothing needs the user when nothing does', async () => {
    const { run } = setup({
      queue: { view: () => ({ paused: false, items: [] }), pause: vi.fn(), resume: vi.fn() },
    });
    const done = await run({ name: 'list_needs_you', args: {} });
    expect(done.reply).toEqual({ key: 'reply.needsYou.none', params: { count: 0 } });
  });

  it("reads the open application's status and the question it waits on", async () => {
    const { run, fakes } = setup();
    fakes.pending.mockReturnValue(pendingOf('fit_check', ['continue', 'reassess', 'decline']));
    const done = await run({ name: 'read_status', args: {} });
    expect(done).toEqual({
      result: 'done',
      reply: {
        key: 'reply.status.application',
        params: { company: 'Acme', title: 'Nurse', status: 'waiting', waiting: 'fit_check' },
      },
    });
    const none = await run({ name: 'read_status', args: {} }, contextOf({ applicationId: null }));
    expect(none).toEqual({
      result: 'clarified',
      reply: { key: 'reply.status.noApplication', params: {} },
    });
  });

  it('pauses and resumes the queue', async () => {
    const { run, fakes } = setup();
    expect(await run({ name: 'pause_queue', args: {} })).toEqual({
      result: 'done',
      reply: { key: 'reply.queue.paused', params: {} },
    });
    expect(fakes.pause).toHaveBeenCalledTimes(1);
    expect(await run({ name: 'resume_queue', args: {} })).toEqual({
      result: 'done',
      reply: { key: 'reply.queue.resumed', params: {} },
    });
    expect(fakes.resume).toHaveBeenCalledTimes(1);
  });

  it('checks the queue again when it runs: already paused or running says so (Review Focus 3)', async () => {
    const { run, fakes, setPaused } = setup();
    setPaused(true);
    const paused = await run({ name: 'pause_queue', args: {} });
    expect(fakes.pause).not.toHaveBeenCalled();
    expect(paused).toEqual({
      result: 'clarified',
      reply: { key: 'reply.already.paused', params: {} },
    });
    setPaused(false);
    const running = await run({ name: 'resume_queue', args: {} });
    expect(fakes.resume).not.toHaveBeenCalled();
    expect(running.reply?.key).toBe('reply.already.running');
  });

  it('adds a job from a link on the clipboard', async () => {
    const { run, fakes } = setup();
    const done = await run({ name: 'add_job_from_clipboard', args: {} });
    expect(fakes.addLink).toHaveBeenCalledWith('https://jobs.example.com/123');
    expect(done).toEqual({ result: 'done', reply: { key: 'reply.clipboard.added', params: {} } });
  });

  it.each([
    'hello world',
    'jobs.example.com/123',
    'javascript:alert(1)',
    'file:///etc/passwd',
    'ftp://jobs.example.com/1',
    'https://a.example/1 https://b.example/2',
    `my phone is ${PHONE}`,
    '',
  ])('adds nothing from a clipboard that is no single http(s) link: %j', async (text) => {
    const { run, fakes } = setup();
    fakes.clipboard.mockReturnValue(text);
    const done = await run({ name: 'add_job_from_clipboard', args: {} });
    expect(fakes.addLink).not.toHaveBeenCalled();
    expect(done).toEqual({
      result: 'failed',
      reply: { key: 'reply.clipboard.notLink', params: {} },
    });
  });

  it('says when the link is known already or the queue is full', async () => {
    const { run, fakes } = setup();
    fakes.addLink.mockReturnValueOnce({ added: 0, known: ['x'], invalid: [], full: [] });
    expect((await run({ name: 'add_job_from_clipboard', args: {} })).reply?.key).toBe(
      'reply.clipboard.known',
    );
    fakes.addLink.mockReturnValueOnce({ added: 0, known: [], invalid: [], full: ['x'] });
    const full = await run({ name: 'add_job_from_clipboard', args: {} });
    expect(full).toEqual({ result: 'failed', reply: { key: 'reply.clipboard.full', params: {} } });
  });

  it('changes the theme and the font size, checked with the settings schema', async () => {
    const { run, fakes } = setup();
    const theme = await run({ name: 'set_setting', args: { setting: 'theme', value: 'dark' } });
    expect(fakes.saveSettings).toHaveBeenCalledWith({ theme: 'dark' });
    expect(theme).toEqual({
      result: 'done',
      reply: { key: 'reply.setting.changed', params: { setting: 'theme', value: 'dark' } },
    });
    await run({ name: 'set_setting', args: { setting: 'font_size', value: 150 } });
    expect(fakes.saveSettings).toHaveBeenLastCalledWith({ font_scale: 150 });

    fakes.saveSettings.mockClear();
    // The app's font sizes go in steps of 10.
    const odd = await run({ name: 'set_setting', args: { setting: 'font_size', value: 155 } });
    expect(fakes.saveSettings).not.toHaveBeenCalled();
    expect(odd).toEqual({ result: 'failed', reply: { key: 'reply.setting.invalid', params: {} } });
  });

  it("changes Alex's voice speed and spoken replies", async () => {
    const { run, fakes } = setup();
    const speed = await run({ name: 'set_setting', args: { setting: 'voice_speed', value: 1.5 } });
    expect(fakes.saveSettings).toHaveBeenLastCalledWith({ tts_rate: 1.5 });
    expect(speed).toEqual({
      result: 'done',
      reply: { key: 'reply.setting.changed', params: { setting: 'voice_speed', value: 1.5 } },
    });
    const replies = await run({
      name: 'set_setting',
      args: { setting: 'voice_replies', value: false },
    });
    expect(fakes.saveSettings).toHaveBeenLastCalledWith({ voice_replies: false });
    expect(replies).toEqual({
      result: 'done',
      reply: { key: 'reply.setting.changed', params: { setting: 'voice_replies', value: 'off' } },
    });
  });

  describe('answer_pending', () => {
    const fit = pendingOf('fit_check', ['continue', 'reassess', 'decline']);

    it('answers the pending question with the key the request was made for', async () => {
      const { run, fakes } = setup();
      const done = await run(
        { name: 'answer_pending', args: { optionId: 'continue', value: 'resume-1' } },
        contextOf({ pending: fit }),
      );
      expect(fakes.answer).toHaveBeenCalledWith(APP, 'key-1', 'continue', 'resume-1');
      expect(done).toEqual({
        result: 'done',
        reply: { key: 'reply.answer.done', params: { kind: 'fit_check', option: 'continue' } },
      });
    });

    it.each(['changed', 'gone'] as const)(
      'says the question moved on when the answer finds it %s (Review Focus 3)',
      async (outcome) => {
        const { run, fakes } = setup();
        fakes.answer.mockResolvedValueOnce(outcome);
        const done = await run(
          { name: 'answer_pending', args: { optionId: 'decline' } },
          contextOf({ pending: fit }),
        );
        expect(done).toEqual({
          result: 'failed',
          reply: { key: 'reply.answer.movedOn', params: {} },
        });
      },
    );

    it('says when the option is not offered', async () => {
      const { run, fakes } = setup();
      fakes.answer.mockResolvedValueOnce('not_offered');
      const done = await run(
        { name: 'answer_pending', args: { optionId: 'decline' } },
        contextOf({ pending: fit }),
      );
      expect(done.reply?.key).toBe('reply.answer.notOffered');
    });

    it('asks which question when none is pending', async () => {
      const { run, fakes } = setup();
      const done = await run({ name: 'answer_pending', args: { optionId: 'decline' } });
      expect(fakes.answer).not.toHaveBeenCalled();
      expect(done).toEqual({
        result: 'clarified',
        reply: { key: 'reply.clarify.nothingPending', params: {} },
      });
    });

    it.each(['submitted', 'submit', 'Submit_application'])(
      'never sends %s, whatever the question offers',
      async (optionId) => {
        const { run, fakes } = setup();
        const done = await run(
          { name: 'answer_pending', args: { optionId } },
          contextOf({ pending: pendingOf('review_before_submit', ['submitted']) }),
        );
        expect(fakes.answer).not.toHaveBeenCalled();
        expect(done).toEqual({
          result: 'refused',
          reply: { key: 'reply.refuse.submit', params: {} },
        });
      },
    );
  });

  describe('provide_value', () => {
    const ask = pendingOf('ask_person', ['answer', 'skip']);

    it('answers the pending ask_person with the held value, and never returns it', async () => {
      const { run, fakes } = setup();
      const done = await run(
        { name: 'provide_value', args: { value: 'my number is {{dictated.1}}' } },
        contextOf({ pending: ask }),
        { '{{dictated.1}}': PHONE },
      );
      expect(fakes.answer).toHaveBeenCalledWith(APP, 'key-1', 'answer', `my number is ${PHONE}`);
      expect(done).toEqual({ result: 'done', reply: { key: 'reply.value.given', params: {} } });
      expect(JSON.stringify(done)).not.toContain(PHONE);
    });

    it('takes a value from Your details by its placeholder', async () => {
      const { run, fakes } = setup();
      await run(
        { name: 'provide_value', args: { value: '{{phone.primary}}' } },
        contextOf({ pending: ask }),
      );
      expect(fakes.answer).toHaveBeenCalledWith(APP, 'key-1', 'answer', '+1 404 555 0199');
    });

    it('answers with nothing whose placeholder it cannot fill', async () => {
      const { run, fakes } = setup();
      const done = await run(
        { name: 'provide_value', args: { value: 'call {{dictated.2}}' } },
        contextOf({ pending: ask }),
        { '{{dictated.1}}': PHONE },
      );
      expect(fakes.answer).not.toHaveBeenCalled();
      expect(done).toEqual({ result: 'failed', reply: { key: 'reply.again', params: {} } });
    });

    it('takes plain text as it is', async () => {
      const { run, fakes } = setup();
      await run(
        { name: 'provide_value', args: { value: 'Two weeks' } },
        contextOf({ pending: ask }),
      );
      expect(fakes.answer).toHaveBeenCalledWith(APP, 'key-1', 'answer', 'Two weeks');
    });

    it('asks which question when no ask_person is pending', async () => {
      const { run, fakes } = setup();
      const done = await run(
        { name: 'provide_value', args: { value: 'Two weeks' } },
        contextOf({ pending: pendingOf('fit_check', ['continue']) }),
      );
      expect(fakes.answer).not.toHaveBeenCalled();
      expect(done.result).toBe('clarified');
      expect(done.reply?.key).toBe('reply.clarify.nothingPending');
    });

    it('never answers a demographic question, pay or a work permit', async () => {
      const sensitive: PendingInterrupt = {
        ...ask,
        question: {
          kind: 'ask_person',
          field: { label: 'Gender', type: 'select' },
          reason: 'missing',
          canSave: false,
        },
      };
      for (const command of [
        { name: 'provide_value' as const, args: { value: 'female' } },
        { name: 'answer_pending' as const, args: { optionId: 'answer', value: 'female' } },
      ]) {
        const { run, fakes } = setup();
        const done = await run(command, contextOf({ pending: sensitive }));
        expect(fakes.answer).not.toHaveBeenCalled();
        expect(done).toEqual({
          result: 'refused',
          reply: { key: 'reply.refuse.not_allowed', params: {} },
        });
      }
    });

    it('says the question moved on when it changed', async () => {
      const { run, fakes } = setup();
      fakes.answer.mockResolvedValueOnce('changed');
      const done = await run(
        { name: 'provide_value', args: { value: 'Two weeks' } },
        contextOf({ pending: ask }),
      );
      expect(done.reply?.key).toBe('reply.answer.movedOn');
    });
  });

  it('helps with examples for the screen', async () => {
    const { run } = setup();
    expect(await run({ name: 'help', args: {} })).toEqual({
      result: 'done',
      reply: { key: 'reply.help', params: { screen: 'jobs' } },
    });
  });

  it('stops listening by turning Voice mode off as the user', async () => {
    const { run, fakes } = setup();
    const done = await run({ name: 'stop_listening', args: {} });
    expect(fakes.turnOff).toHaveBeenCalledWith('user');
    expect(done.reply?.key).toBe('reply.stopListening');
  });

  it('scrolls nothing without a form being filled', async () => {
    const { run, fakes } = setup();
    for (const command of [
      { name: 'where_is_submit', args: {} },
      { name: 'scroll', args: { direction: 'down' } },
    ] as Command[]) {
      expect(await run(command)).toMatchObject({
        result: 'clarified',
        reply: { key: 'reply.notReady.form' },
      });
    }
    expect(fakes.open).not.toHaveBeenCalled();
    expect(fakes.answer).not.toHaveBeenCalled();
  });

  describe("edits in the person's own words", () => {
    const shorter: Command = {
      name: 'edit_document',
      args: { section: 'summary', instruction: 'make the summary shorter' },
    };

    it('starts an edit run with the request as said, after the review saved its typing', async () => {
      const { executor, fakes } = setup();
      const order: string[] = [];
      fakes.flush.mockImplementation(() => {
        order.push('flush');
        return Promise.resolve(true);
      });
      fakes.startEdit.mockImplementation(() => {
        order.push('start');
        return true;
      });
      const done = await executor.execute(RUN, shorter, {
        context: contextOf({ hasDocuments: true }),
        held: {},
        request: 'Alex, make the summary shorter',
      });
      expect(done).toEqual({ result: 'done', reply: { key: 'reply.working', params: {} } });
      expect(order).toEqual(['flush', 'start']);
      expect(fakes.startEdit).toHaveBeenCalledWith({
        applicationId: APP,
        kind: 'resume',
        section: 'summary',
        // The person's words, never the model's reading of them.
        instruction: 'Alex, make the summary shorter',
        commandRunId: RUN,
      });
      expect(fakes.edit).not.toHaveBeenCalled();
    });

    it('asks which document when it could be either, and starts nothing', async () => {
      const { run, fakes } = setup();
      const done = await run({ name: 'edit_document', args: { instruction: 'make it shorter' } });
      expect(done.reply?.key).toBe('reply.clarify.document');
      expect(fakes.startEdit).not.toHaveBeenCalled();
    });

    it('says when the review could not save, or an edit already runs, or there is nothing yet', async () => {
      const { run, fakes, versions } = setup();
      fakes.flush.mockResolvedValueOnce(false);
      expect((await run(shorter)).reply?.key).toBe('reply.edit.busy');
      expect(fakes.startEdit).not.toHaveBeenCalled();
      fakes.startEdit.mockReturnValueOnce(false);
      expect((await run(shorter)).reply?.key).toBe('reply.edit.busy');
      versions.length = 0;
      expect((await run(shorter)).reply?.key).toBe('reply.notReady.documents');
    });
  });

  it('acts once per run: asking again gives the first result (a resume after a crash)', async () => {
    const { executor, fakes } = setup();
    const command: Command = { name: 'pause_queue', args: {} };
    const input = { context: contextOf(), held: {}, request: 'pause' };
    const [first, second] = await Promise.all([
      executor.execute(RUN, command, input),
      executor.execute(RUN, command, input),
    ]);
    const third = await executor.execute(RUN, command, input);
    expect(fakes.pause).toHaveBeenCalledTimes(1);
    expect(second).toEqual(first);
    expect(third).toEqual(first);
    // Another run acts again (here: the queue is paused now).
    expect((await executor.execute(RUN_2, command, input)).reply?.key).toBe('reply.already.paused');
  });

  it('says it failed when a service throws, without its message', async () => {
    const { run, fakes } = setup();
    fakes.pause.mockRejectedValueOnce(new Error(`secret ${PHONE}`));
    const done = await run({ name: 'pause_queue', args: {} });
    expect(done).toEqual({ result: 'failed', reply: { key: 'reply.failed', params: {} } });
  });

  it('lists every reply key it gives, for the translations', async () => {
    const { run, fakes } = setup();
    const keys = new Set<string>();
    const commands: [Command, CommandContext?][] = [
      [{ name: 'open_screen', args: { screen: 'home' } }],
      [{ name: 'open_application', args: { applicationId: OTHER } }],
      [{ name: 'list_needs_you', args: {} }],
      [{ name: 'read_status', args: {} }, contextOf({ applicationId: null })],
      [{ name: 'help', args: {} }],
      [{ name: 'ignore', args: {} }],
      [{ name: 'refuse', args: { reason: 'not_allowed' } }],
      [{ name: 'clarify', args: { missing: 'other' } }],
    ];
    for (const [command, context] of commands) {
      const done = await run(command, context);
      if (done.reply) keys.add(done.reply.key);
    }
    fakes.clipboard.mockReturnValue('nope');
    keys.add((await run({ name: 'add_job_from_clipboard', args: {} })).reply!.key);
    const all = new Set<string>([...EXECUTOR_REPLY_KEYS, ...GRAPH_REPLY_KEYS]);
    for (const key of keys) expect(all).toContain(key);
    for (const key of [
      'reply.opened.screen',
      'reply.answer.movedOn',
      'reply.clipboard.notLink',
      'reply.busy',
      'reply.cancelled',
    ]) {
      expect(EXECUTOR_REPLY_KEYS).toContain(key);
    }
  });
});

describe('document commands', () => {
  it('removes an entry of a section, counted from 1, and says what changed', async () => {
    const { run, fakes, lastEdited } = setup();
    const done = await run(
      { name: 'remove_item', args: { section: 'experience', item: 2 } },
      contextOf({ hasDocuments: true }),
    );
    expect(fakes.edit).toHaveBeenCalledTimes(1);
    expect(fakes.edit).toHaveBeenCalledWith(
      APP,
      'resume',
      [{ op: 'remove', path: { section: 'work', item: 1 } }],
      'what was asked',
    );
    expect(done.result).toBe('done');
    expect(done.reply).toEqual({
      key: 'reply.edited',
      params: { changes: JSON.stringify([{ part: 'summary' }]) },
    });
    expect(lastEdited.get(APP)).toEqual({ applicationId: APP, kind: 'resume', section: 'work' });
  });

  it('removes and moves bullets under an entry named by its employer', async () => {
    const { run, fakes } = setup();
    await run({ name: 'remove_item', args: { section: 'Acme', item: 2 } });
    expect(fakes.edit).toHaveBeenLastCalledWith(
      APP,
      'resume',
      [{ op: 'remove', path: { section: 'work', item: 0, line: 1 } }],
      'what was asked',
    );
    await run({ name: 'move_item', args: { section: 'the Acme Health', from: 3, to: 1 } });
    expect(fakes.edit).toHaveBeenLastCalledWith(
      APP,
      'resume',
      [{ op: 'move', path: { section: 'work', item: 0, line: 2 }, to: 0 }],
      'what was asked',
    );
    await run({ name: 'remove_item', args: { section: 'paragraphs', item: 1 } });
    expect(fakes.edit).toHaveBeenLastCalledWith(
      APP,
      'letter',
      [{ op: 'remove', path: { section: 'letter', item: 0 } }],
      'what was asked',
    );
  });

  it('asks which part when the section names nothing it can count', async () => {
    const { run, fakes } = setup();
    for (const section of ['Globex', 'summary', 'greeting']) {
      const done = await run({ name: 'remove_item', args: { section, item: 1 } });
      expect(done).toEqual({
        result: 'clarified',
        reply: { key: 'reply.clarify.section', params: {} },
      });
    }
    expect(fakes.edit).not.toHaveBeenCalled();
  });

  it('says why an edit was refused, and remembers nothing', async () => {
    const { run, fakes, lastEdited } = setup();
    for (const reason of ['busy', 'bad_edit', 'untrue', 'no_change'] as const) {
      fakes.edit.mockReturnValueOnce({ ok: false, reason });
      const done = await run({ name: 'remove_item', args: { section: 'skills', item: 1 } });
      expect(done.reply?.key).toBe(`reply.edit.${reason}`);
    }
    expect(lastEdited.get(APP)).toBeNull();
  });

  it('undo with nothing to undo says so, and writes nothing', async () => {
    const { run, fakes } = setup();
    const done = await run({ name: 'undo', args: {} });
    expect(done).toEqual({ result: 'done', reply: { key: 'reply.nothingToUndo', params: {} } });
    const again = await run({ name: 'undo', args: {} }, contextOf({ document: 'letter' }));
    expect(again.reply?.key).toBe('reply.nothingToUndo');
    expect(fakes.undo).not.toHaveBeenCalled();
    const redo = await run({ name: 'redo', args: {} });
    expect(redo.reply?.key).toBe('reply.nothingToRedo');
    expect(fakes.redo).not.toHaveBeenCalled();
  });

  it('undoes and redoes in the document meant, or the only one there is', async () => {
    const { run, fakes, lastEdited } = setup();
    fakes.canUndo.mockImplementation((_id, kind) => kind === 'letter');
    expect((await run({ name: 'undo', args: {} })).reply?.key).toBe('reply.undone');
    expect(fakes.undo).toHaveBeenLastCalledWith(APP, 'letter');
    expect(lastEdited.get(APP)?.kind).toBe('letter');

    fakes.canUndo.mockReturnValue(true);
    const which = await run({ name: 'undo', args: {} }, contextOf());
    expect(which.reply?.key).toBe('reply.undone');
    // The last one changed, as remembered.
    expect(fakes.undo).toHaveBeenLastCalledWith(APP, 'letter');
    lastEdited.forget(APP);
    const ask = await run({ name: 'undo', args: {} });
    expect(ask.reply?.key).toBe('reply.clarify.document');

    fakes.canRedo.mockReturnValue(true);
    const redo = await run({ name: 'redo', args: {} }, contextOf({ document: 'resume' }));
    expect(redo.reply?.key).toBe('reply.redone');
    expect(fakes.redo).toHaveBeenLastCalledWith(APP, 'resume');
  });

  it('approves only after the review has saved what was typed', async () => {
    const { run, fakes, versions } = setup();
    const order: string[] = [];
    fakes.flush.mockImplementation(async () => {
      await new Promise((resolve) => setTimeout(resolve, 5));
      versions.push(version('resume', { ...RESUME, summary: 'Nurse, typed just now.' }));
      order.push('flushed');
      return true;
    });
    let approvedSummary = '';
    fakes.answer.mockImplementation(() => {
      order.push('answered');
      const latest = versions.findLast((one) => one.kind === 'resume');
      approvedSummary = latest?.kind === 'resume' ? latest.content.summary : '';
      return Promise.resolve('ok');
    });
    const done = await run({ name: 'approve_documents', args: {} }, atReview());
    expect(order).toEqual(['flushed', 'answered']);
    expect(fakes.flush).toHaveBeenCalledWith(APP);
    expect(fakes.answer).toHaveBeenCalledWith(APP, 'key-1', 'approve', undefined, {});
    expect(approvedSummary).toBe('Nurse, typed just now.');
    expect(done).toEqual({ result: 'done', reply: { key: 'reply.approved', params: {} } });
  });

  it('asks the review to write the letter again in another tone', async () => {
    const { run, fakes, lastEdited } = setup();
    const done = await run({ name: 'change_tone', args: { tone: 'warm' } }, atReview());
    expect(fakes.flush).toHaveBeenCalledWith(APP);
    expect(fakes.answer).toHaveBeenCalledWith(
      APP,
      'key-1',
      'rewrite_letter',
      '[wish.tone.warm]',
      {},
    );
    expect(done).toEqual({ result: 'done', reply: { key: 'reply.working', params: {} } });
    expect(lastEdited.get(APP)).toEqual({ applicationId: APP, kind: 'letter', section: null });

    await run({ name: 'change_length', args: { length: 'short' } }, atReview());
    expect(fakes.answer).toHaveBeenLastCalledWith(
      APP,
      'key-1',
      'rewrite_letter',
      '[wish.length.short]',
      {},
    );
  });

  it('writes a part of the resume again, with the wish or a plain one', async () => {
    const { run, fakes } = setup();
    await run({ name: 'regenerate_section', args: { section: 'summary' } }, atReview());
    expect(fakes.answer).toHaveBeenLastCalledWith(APP, 'key-1', 'rewrite_resume', '[wish.again]', {
      section: 'summary',
    });
    // A section the review can't write alone: the whole resume, with the wish as given.
    await run(
      { name: 'regenerate_section', args: { section: 'education', wish: 'Shorter' } },
      atReview(),
    );
    expect(fakes.answer).toHaveBeenLastCalledWith(APP, 'key-1', 'rewrite_resume', 'Shorter', {});
  });

  it('switches the letter style by name or number', async () => {
    const { run, fakes } = setup();
    await run({ name: 'switch_letter_style', args: { style: 'warm' } }, atReview());
    expect(fakes.answer).toHaveBeenLastCalledWith(APP, 'key-1', 'switch_style', STYLE, {});
    await run({ name: 'switch_letter_style', args: { style: '2' } }, atReview());
    expect(fakes.answer).toHaveBeenLastCalledWith(APP, 'key-1', 'switch_style', 'built-in', {});
    fakes.answer.mockClear();
    const unknown = await run({ name: 'switch_letter_style', args: { style: 'Bold' } }, atReview());
    expect(unknown.reply?.key).toBe('reply.clarify.choice');
    expect(fakes.answer).not.toHaveBeenCalled();
  });

  it('answers the review only while it waits', async () => {
    const { run, fakes } = setup();
    for (const command of [
      { name: 'approve_documents', args: {} },
      { name: 'change_tone', args: { tone: 'formal' } },
      { name: 'regenerate_section', args: { document: 'letter' } },
      { name: 'switch_letter_style', args: { style: 'Warm' } },
    ] as Command[]) {
      const done = await run(command, contextOf({ hasDocuments: true }));
      expect(done.reply?.key).toBe('reply.onlyAtReview');
    }
    expect(fakes.answer).not.toHaveBeenCalled();
    expect(fakes.flush).not.toHaveBeenCalled();
  });

  it('says when the review moved on before the answer', async () => {
    const { run, fakes } = setup();
    fakes.answer.mockResolvedValueOnce('changed');
    const done = await run({ name: 'approve_documents', args: {} }, atReview());
    expect(done.reply?.key).toBe('reply.answer.movedOn');
  });

  it('exports again only once the documents are approved, and says when it failed', async () => {
    const { run, fakes } = setup();
    const before = await run({ name: 'export_documents', args: {} });
    expect(before.reply?.key).toBe('reply.notYetApproved');
    expect(fakes.exportFiles).not.toHaveBeenCalled();

    for (const status of ['documents_ready', 'submitted', 'offer'] as const) {
      const approved = setup({
        application: () => ({ status, company: 'Acme', title: 'Nurse' }),
      });
      const done = await approved.run({ name: 'export_documents', args: {} });
      expect(approved.fakes.exportFiles).toHaveBeenCalledWith(APP);
      expect(done).toEqual({ result: 'done', reply: { key: 'reply.exported', params: {} } });
      approved.fakes.exportFiles.mockResolvedValueOnce(false);
      const failed = await approved.run({ name: 'export_documents', args: {} });
      expect(failed).toEqual({
        result: 'failed',
        reply: { key: 'reply.exportFailed', params: {} },
      });
    }

    // While the browser agent may be uploading them, the files stay as they are.
    const applying = setup({
      application: () => ({ status: 'applying', company: 'Acme', title: 'Nurse' }),
    });
    const busy = await applying.run({ name: 'export_documents', args: {} });
    expect(busy.reply?.key).toBe('reply.edit.busy');
    expect(applying.fakes.exportFiles).not.toHaveBeenCalled();
  });

  it('changes a document only after the review saved what was typed', async () => {
    const { run, fakes } = setup();
    const order: string[] = [];
    fakes.flush.mockImplementation(async () => {
      await new Promise((resolve) => setTimeout(resolve, 5));
      order.push('flushed');
      return true;
    });
    fakes.edit.mockImplementation(() => {
      order.push('edited');
      return { ok: true, version: 2, changes: [], stated: [] };
    });
    fakes.canUndo.mockReturnValue(true);
    fakes.undo.mockImplementation(() => {
      order.push('undone');
      return { ok: true, version: 1, changes: [] };
    });
    await run({ name: 'remove_item', args: { section: 'skills', item: 1 } });
    await run({ name: 'undo', args: {} }, contextOf({ document: 'resume' }));
    expect(order).toEqual(['flushed', 'edited', 'flushed', 'undone']);
    expect(fakes.flush).toHaveBeenCalledWith(APP);
  });

  it('changes and answers nothing when the review could not save in time', async () => {
    const { run, fakes } = setup();
    fakes.flush.mockResolvedValue(false);
    fakes.canUndo.mockReturnValue(true);
    for (const [command, context] of [
      [{ name: 'remove_item', args: { section: 'skills', item: 1 } }, contextOf()],
      [{ name: 'undo', args: {} }, contextOf({ document: 'resume' })],
      [{ name: 'approve_documents', args: {} }, atReview()],
      [{ name: 'change_tone', args: { tone: 'warm' } }, atReview()],
    ] as [Command, CommandContext][]) {
      const done = await run(command, context);
      expect(done).toEqual({ result: 'failed', reply: { key: 'reply.edit.busy', params: {} } });
    }
    expect(fakes.edit).not.toHaveBeenCalled();
    expect(fakes.undo).not.toHaveBeenCalled();
    expect(fakes.answer).not.toHaveBeenCalled();
  });

  it('approves and writes nothing again while a change Alex is making waits or runs', async () => {
    const { run, fakes } = setup();
    fakes.editing.mockImplementation((id) => id === APP);
    for (const command of [
      { name: 'approve_documents', args: {} },
      { name: 'change_tone', args: { tone: 'warm' } },
      { name: 'regenerate_section', args: { section: 'summary' } },
    ] as Command[]) {
      const done = await run(command, atReview());
      expect(done).toEqual({ result: 'failed', reply: { key: 'reply.edit.busy', params: {} } });
    }
    expect(fakes.answer).not.toHaveBeenCalled();
    expect(fakes.flush).not.toHaveBeenCalled();
  });

  it("stops a change Alex is making: the open application's, or any", async () => {
    const { run, fakes } = setup();
    expect(await run({ name: 'cancel_edit', args: {} }, contextOf())).toEqual({
      result: 'done',
      reply: { key: 'reply.edit.nothingToStop', params: {} },
    });
    expect(fakes.cancelEdit).toHaveBeenLastCalledWith(APP);
    fakes.cancelEdit.mockReturnValue(true);
    expect(
      await run({ name: 'cancel_edit', args: {} }, contextOf({ applicationId: null })),
    ).toEqual({ result: 'done', reply: { key: 'reply.edit.stopping', params: {} } });
    expect(fakes.cancelEdit).toHaveBeenLastCalledWith(null);
  });

  it('never writes what a placeholder hides into a wish', async () => {
    const { run, fakes } = setup();
    await run(
      {
        name: 'regenerate_section',
        args: { section: 'summary', wish: 'Mention {{dictated.1}} and call {{phone.primary}}.' },
      },
      atReview(),
    );
    expect(fakes.answer).toHaveBeenLastCalledWith(
      APP,
      'key-1',
      'rewrite_resume',
      'Mention and call.',
      { section: 'summary' },
    );
    await run(
      { name: 'regenerate_section', args: { section: 'summary', wish: '{{dictated.1}}' } },
      atReview(),
    );
    expect(fakes.answer).toHaveBeenLastCalledWith(APP, 'key-1', 'rewrite_resume', '[wish.again]', {
      section: 'summary',
    });
  });

  it('shows what changed on the review', async () => {
    const { run, fakes, versions } = setup();
    const none = await run({ name: 'show_changes', args: {} });
    expect(fakes.open).toHaveBeenCalledWith({ screen: 'jobs', application: APP });
    expect(fakes.showChanges).toHaveBeenCalledWith(APP);
    expect(none.reply?.key).toBe('reply.noChanges');
    versions.push({ ...version('resume', RESUME), cause: 'shorter' });
    const some = await run({ name: 'show_changes', args: {} });
    expect(some.reply?.key).toBe('reply.changesShown');
  });

  it('lists every reply key the document commands give', async () => {
    const { run, fakes, versions } = setup();
    const keys = new Set<string>();
    const add = (done: ExecResult) => keys.add(done.reply!.key);
    add(await run({ name: 'remove_item', args: { section: 'skills', item: 1 } }));
    for (const reason of ['busy', 'bad_edit', 'untrue', 'no_change', 'no_document'] as const) {
      fakes.edit.mockReturnValueOnce({ ok: false, reason });
      add(await run({ name: 'remove_item', args: { section: 'skills', item: 1 } }));
    }
    add(await run({ name: 'undo', args: {} }));
    add(await run({ name: 'redo', args: {} }));
    fakes.canUndo.mockReturnValue(true);
    fakes.canRedo.mockReturnValue(true);
    add(await run({ name: 'undo', args: {} }, contextOf({ document: 'resume' })));
    add(await run({ name: 'redo', args: {} }, contextOf({ document: 'resume' })));
    fakes.undo.mockReturnValueOnce({ ok: false, reason: 'busy' });
    add(await run({ name: 'undo', args: {} }, contextOf({ document: 'resume' })));
    add(await run({ name: 'export_documents', args: {} }));
    add(await run({ name: 'show_changes', args: {} }));
    const approved = setup({
      application: () => ({ status: 'documents_ready', company: 'Acme', title: 'Nurse' }),
    });
    add(await approved.run({ name: 'export_documents', args: {} }));
    approved.fakes.exportFiles.mockResolvedValueOnce(false);
    add(await approved.run({ name: 'export_documents', args: {} }));
    versions.push({ ...version('letter', LETTER), cause: 'warmer' });
    add(await run({ name: 'show_changes', args: {} }));
    add(await run({ name: 'approve_documents', args: {} }, atReview()));
    add(await run({ name: 'change_tone', args: { tone: 'warm' } }, atReview()));
    add(await run({ name: 'change_tone', args: { tone: 'warm' } }));
    add(await run({ name: 'switch_letter_style', args: { style: 'Bold' } }, atReview()));
    for (const key of keys) expect(EXECUTOR_REPLY_KEYS).toContain(key);
    for (const key of [
      'reply.edited',
      'reply.edit.busy',
      'reply.edit.untrue',
      'reply.undone',
      'reply.redone',
      'reply.nothingToUndo',
      'reply.nothingToRedo',
      'reply.notYetApproved',
      'reply.exported',
      'reply.exportFailed',
      'reply.approved',
      'reply.working',
      'reply.onlyAtReview',
      'reply.changesShown',
      'reply.noChanges',
    ]) {
      expect(keys).toContain(key);
    }
  });
});

describe('read_aloud', () => {
  const read = (args: Extract<Command, { name: 'read_aloud' }>['args'] = {}): Command => ({
    name: 'read_aloud',
    args,
  });
  const reading = (text: string) => ({ key: 'reply.reading', params: { text } });

  it("reads the letter's second paragraph after the review saved its typing, in main only", async () => {
    const { run, fakes } = setup();
    const done = await run(read({ document: 'letter', section: 'paragraphs', item: 2 }));
    expect(fakes.flush).toHaveBeenCalledWith(APP);
    // The text stays in main: the worker's result holds none of it.
    expect(done).toEqual({ result: 'done', shown: reading('Two.') });
    // "The second paragraph of my letter", as a model may put it.
    expect((await run(read({ section: 'letter', item: 2 }))).shown).toEqual(reading('Two.'));
  });

  it('reads a part, an entry by its place or its name, or the focused document', async () => {
    const { run } = setup();
    expect((await run(read({ section: 'summary' }))).shown).toEqual(reading('Nurse.'));
    const acme = 'Nurse, Acme Health, 2020. Led nights. Trained nurses. Cut wait times.';
    expect((await run(read({ section: 'experience', item: 1 }))).shown).toEqual(reading(acme));
    expect((await run(read({ section: 'Acme' }))).shown).toEqual(reading(acme));
    const focused = await run(read(), contextOf({ document: 'letter', section: 'greeting' }));
    expect(focused.shown).toEqual(reading('Hello,'));
  });

  it('asks which document, and reads the same again when asked to', async () => {
    const { run } = setup();
    expect((await run(read())).reply?.key).toBe('reply.clarify.document');
    await run(read({ document: 'letter', section: 'paragraphs', item: 2 }));
    expect((await run(read())).shown).toEqual(reading('Two.'));
  });

  it("leaves the header out unless the setting allows it, and always for OpenRouter's voice", async () => {
    const { run, fakes } = setup();
    const whole = async () => (await run(read({ document: 'resume' }))).shown?.params.text;
    expect(await whole()).not.toContain('Ana Silva');
    fakes.readPersonalDetails.mockReturnValue(true);
    expect(await whole()).toMatch(/^Ana Silva\. ana@example\.com\. \+1 404 555 0199\. Nurse\./);
    fakes.cloudVoice.mockReturnValue(true);
    expect(await whole()).not.toMatch(/Ana Silva|ana@example|555/);
  });

  it('marks a reading made with personal details, for the voice to check again', async () => {
    const { run, fakes } = setup();
    const params = async () => (await run(read({ document: 'resume' }))).shown?.params;
    expect(await params()).not.toHaveProperty('personal');
    fakes.readPersonalDetails.mockReturnValue(true);
    expect(await params()).toHaveProperty('personal', 1);
    fakes.cloudVoice.mockReturnValue(true);
    expect(await params()).not.toHaveProperty('personal');
  });

  it('forgets what was read when the application is removed', async () => {
    const { run, lastEdited } = setup();
    await run(read({ document: 'letter', section: 'paragraphs', item: 2 }));
    expect(lastEdited.getRead(APP)).toMatchObject({ kind: 'letter', item: 2 });
    lastEdited.forget(APP);
    expect(lastEdited.getRead(APP)).toBeNull();
    expect((await run(read())).reply?.key).toBe('reply.clarify.document');
  });

  it('says when there is nothing to read, or no documents yet', async () => {
    const { run, versions } = setup();
    expect((await run(read({ section: 'awards' }))).reply?.key).toBe('reply.nothingToRead');
    expect((await run(read({ section: 'paragraphs', item: 7 }))).reply?.key).toBe(
      'reply.nothingToRead',
    );
    versions.length = 0;
    expect((await run(read({ document: 'letter' }))).reply?.key).toBe('reply.notReady.documents');
  });

  it('reads the first part of a long text and says so', async () => {
    const long = Array(60).fill('Trained forty new nurses on the night ward.').join(' ');
    const { run, versions } = setup();
    versions.push(version('letter', { ...LETTER, paragraphs: [long] }));
    const done = await run(read({ document: 'letter', section: 'paragraphs', item: 1 }));
    expect(done.shown?.key).toBe('reply.readingPart');
    const text = String(done.shown?.params.text);
    expect(text.length).toBeLessThan(long.length);
    expect(text.endsWith('ward.')).toBe(true);
  });

  it('reads nothing when the review could not save in time', async () => {
    const { run, fakes } = setup();
    fakes.flush.mockResolvedValueOnce(false);
    const done = await run(read({ document: 'letter' }));
    expect(done).toEqual({ result: 'failed', reply: { key: 'reply.edit.busy', params: {} } });
  });

  it('lists every reply key reading gives', () => {
    for (const key of ['reply.reading', 'reply.readingPart', 'reply.nothingToRead']) {
      expect(EXECUTOR_REPLY_KEYS).toContain(key);
    }
  });
});

describe('the form the browser agent fills', () => {
  const field = (id: string, label: string, more: Partial<ContextField> = {}): ContextField => ({
    id,
    label,
    kind: 'text',
    required: false,
    options: [],
    filled: false,
    key: null,
    sensitive: false,
    idNumber: false,
    payNow: false,
    ...more,
  });
  const FORM: FormContext = {
    applicationId: APP,
    language: 'en',
    fields: [
      field('e1', 'First Name *', { required: true, filled: true, key: 'firstName' }),
      field('e2', 'Email *', { required: true, key: 'email', kind: 'email' }),
      field('e3', 'Phone', { key: 'phone', kind: 'tel', filled: true }),
      field('e4', 'How did you hear about us?'),
      field('e5', 'Gender', {
        kind: 'select',
        sensitive: true,
        key: 'gender',
        options: ['Female', 'Male', 'Decline to self-identify'],
      }),
      field('e6', 'Resume/CV', { kind: 'file', filled: true }),
      field('e7', 'Years of experience', { required: true, kind: 'number' }),
    ],
  };
  const onForm = (more: Partial<CommandContext> = {}) => contextOf({ form: FORM, ...more });

  function fill(more: Partial<NonNullable<CommandExecutorOptions['apply']>> = {}) {
    const sent: {
      how: 'direct' | 'together' | 'scroll';
      directive: Directive;
      did: string;
      run: string;
    }[] = [];
    const notes: unknown[] = [];
    const apply: NonNullable<CommandExecutorOptions['apply']> = {
      direct: vi.fn((_id: string, directive: Directive, note: DirectiveNote) => {
        sent.push({ how: 'direct', directive, did: note.did, run: note.commandRunId });
        return Promise.resolve(true);
      }),
      together: vi.fn((_id: string, directives: readonly Directive[], note: DirectiveNote) => {
        for (const directive of directives) {
          sent.push({ how: 'together', directive, did: note.did, run: note.commandRunId });
        }
        return Promise.resolve('ok' as const);
      }),
      scroll: vi.fn((id: string, directive: Directive) => {
        sent.push({ how: 'scroll', directive, did: '', run: id });
        return Promise.resolve('ok' as const);
      }),
      lookup: vi.fn(() => null),
      uploadedFile: vi.fn(() => null),
      noteVoice: vi.fn((_id: string, entry: unknown) => {
        notes.push(entry);
      }),
      ...more,
    };
    const done = setup({ apply });
    const run = (command: Command, context = onForm(), held: Record<string, string> = {}) =>
      done.executor.execute(crypto.randomUUID(), command, {
        context,
        held,
        request: 'use {{dictated.0}} for the phone',
      });
    return { ...done, run, apply, sent, notes };
  }

  it('scrolls the page, or brings Submit into view, and never sends anything else', async () => {
    const { run, sent } = fill();
    const down = await run({ name: 'scroll', args: { direction: 'down' } });
    expect(down).toEqual({
      result: 'done',
      reply: { key: 'reply.directive.scroll', params: { direction: 'down' } },
    });
    const where = await run({ name: 'where_is_submit', args: {} });
    expect(where).toEqual({ result: 'done', reply: { key: 'reply.submitHere', params: {} } });
    expect(sent.map(({ directive }) => directive)).toEqual([
      expect.objectContaining({ kind: 'scroll', to: 'down' }),
      expect.objectContaining({ kind: 'scroll', to: 'submit' }),
    ]);
    // Only as scrolls, for the application whose form it is: never a directive that fills.
    expect(sent.map(({ how, run }) => [how, run])).toEqual([
      ['scroll', APP],
      ['scroll', APP],
    ]);
  });

  it('at the review, only scrolls: nothing is filled any more', async () => {
    const { run, sent } = fill();
    const review = onForm({ form: { ...FORM, atReview: true } });
    expect((await run({ name: 'where_is_submit', args: {} }, review)).reply?.key).toBe(
      'reply.submitHere',
    );
    for (const command of [
      { name: 'fill_field', args: { field: { label: 'phone' }, value: '{{dictated.0}}' } },
      { name: 'skip_optional', args: {} },
      { name: 'next_page', args: {} },
    ] as Command[]) {
      expect(await run(command, review, { '{{dictated.0}}': '555 0100' }), command.name).toEqual({
        result: 'clarified',
        reply: { key: 'reply.notReady.form', params: {} },
      });
    }
    expect(sent).toHaveLength(1);
  });

  it('says a scroll waits for the answer to the question on the screen', async () => {
    const { run, fakes } = fill({ scroll: vi.fn(() => Promise.resolve('no' as const)) });
    fakes.pending.mockReturnValue({ kind: 'ask_person' } as PendingInterrupt);
    expect((await run({ name: 'where_is_submit', args: {} })).reply?.key).toBe(
      'reply.directive.notNow',
    );
    fakes.pending.mockReturnValue(null);
    expect((await run({ name: 'scroll', args: { direction: 'up' } })).reply?.key).toBe(
      'reply.notReady.form',
    );
  });

  it('says so while Alex works on another application, and tells the run who asked', async () => {
    const scroll = vi.fn<NonNullable<CommandExecutorOptions['apply']>['scroll']>(() =>
      Promise.resolve('busy' as const),
    );
    const { run } = fill({ scroll });
    expect(await run({ name: 'where_is_submit', args: {} })).toEqual({
      result: 'clarified',
      reply: { key: 'reply.directive.busy', params: {} },
    });
    expect(scroll.mock.calls[0]![2]).toEqual(expect.any(String));
  });

  it('turns each command into its directive for the application whose form it is', async () => {
    const { run, sent } = fill();
    const cases: [Command, Directive['kind'], string, string][] = [
      [
        { name: 'fill_field', args: { field: { label: 'phone' }, value: '{{dictated.0}}' } },
        'value',
        'value',
        'reply.directive.value',
      ],
      [
        { name: 'change_answer', args: { field: { label: 'phone' }, value: '{{dictated.0}}' } },
        'value',
        'value',
        'reply.directive.value',
      ],
      [
        { name: 'skip_field', args: { field: { label: 'hear about us' } } },
        'skip',
        'skip',
        'reply.directive.skip',
      ],
      [
        { name: 'skip_optional', args: {} },
        'skip_optional',
        'skip_optional',
        'reply.directive.skipOptional',
      ],
      [{ name: 'next_page', args: {} }, 'next_page', 'next_page', 'reply.directive.nextPage'],
      [{ name: 'pause_agent', args: {} }, 'pause', 'pause', 'reply.directive.pause'],
      [{ name: 'take_over', args: {} }, 'pause', 'take_over', 'reply.directive.takeOver'],
    ];
    for (const [command, kind, did, key] of cases) {
      const done = await run(command, onForm(), { '{{dictated.0}}': '555 0100' });
      expect(done.result, command.name).toBe('done');
      expect(done.reply?.key, command.name).toBe(key);
      const last = sent.at(-1)!;
      expect(last.how).toBe('direct');
      expect(last.directive.kind, command.name).toBe(kind);
      expect(last.did).toBe(did);
      // What the person said, as the panel showed it: never the value it held.
      expect(last.directive.said).toBe('use {{dictated.0}} for the phone');
    }
    const value = sent[0]!.directive;
    expect(value).toMatchObject({ kind: 'value', label: 'Phone', value: '555 0100' });
    expect(sent[2]!.directive).toMatchObject({ kind: 'skip', label: 'How did you hear about us?' });
    // A reply names the field, never the value.
    expect(
      JSON.stringify(
        await run(
          { name: 'fill_field', args: { field: { label: 'phone' }, value: '{{dictated.0}}' } },
          onForm(),
          { '{{dictated.0}}': '555 0100' },
        ),
      ),
    ).not.toContain('555 0100');
  });

  it('fills a field from Your details or saved answers by code, or says they hold nothing', async () => {
    const lookup = vi.fn((_id: string, one: ContextField) =>
      one.label === 'Email *' ? 'ana@example.com' : null,
    );
    const { run, sent } = fill({ lookup });
    const email = await run({
      name: 'fill_field',
      args: { field: { label: 'email' }, source: 'personal_data' },
    });
    expect(email.reply?.key).toBe('reply.directive.value');
    expect(lookup).toHaveBeenCalledWith(
      APP,
      expect.objectContaining({ label: 'Email *' }),
      'personal_data',
    );
    expect(sent.at(-1)!.directive).toMatchObject({ kind: 'value', value: 'ana@example.com' });
    const none = await run({ name: 'fill_field', args: { field: { label: 'hear about us' } } });
    expect(none).toEqual({
      result: 'clarified',
      reply: { key: 'reply.notKnown.field', params: { field: 'How did you hear about us?' } },
    });
    expect(sent).toHaveLength(1);
  });

  it('"use my work phone": that saved number by code, named in the reply, or says there is none', async () => {
    const phone = vi.fn((_id: string, label: string) => (label === 'work' ? '+1 555 0100' : null));
    const lookup = vi.fn(() => '+1 555 0199');
    const { run, sent } = fill({ phone, lookup });
    const work = await run({
      name: 'fill_field',
      args: { field: { label: 'phone' }, source: 'personal_data', phone: 'work' },
    });
    expect(work).toEqual({
      result: 'done',
      reply: { key: 'reply.directive.phone', params: { phone: 'work', field: 'Phone' } },
    });
    // The work phone, never the primary one the fill code would pick.
    // Marked as from Your details: the fill log names them, not the person's words.
    expect(sent.at(-1)!.directive).toMatchObject({
      kind: 'value',
      value: '+1 555 0100',
      from: 'personal',
    });
    expect(lookup).not.toHaveBeenCalled();
    const home = await run({
      name: 'fill_field',
      args: { field: { label: 'phone' }, source: 'personal_data', phone: 'home' },
    });
    expect(home).toEqual({
      result: 'clarified',
      reply: { key: 'reply.notKnown.phone', params: { phone: 'home', field: 'Phone' } },
    });
    expect(sent).toHaveLength(1);
  });

  it('gives the run waiting for what to do next its directive through the together answer', async () => {
    const { run, sent, fakes } = fill();
    fakes.pending.mockReturnValue({
      ...pendingOf('await_directive', ['continue', 'stop']),
      graph: 'apply',
    });
    const done = await run(
      { name: 'fill_field', args: { field: { label: 'phone' }, value: '{{dictated.0}}' } },
      onForm(),
      { '{{dictated.0}}': '555 0100' },
    );
    expect(done.reply?.key).toBe('reply.directive.value');
    expect(sent).toEqual([expect.objectContaining({ how: 'together' })]);
  });

  describe('fill in my contact info', () => {
    const CONTACT: FormContext = {
      ...FORM,
      fields: [
        field('c1', 'First Name *', { required: true, key: 'firstName' }),
        field('c2', 'Last Name *', { required: true, key: 'lastName', filled: true }),
        field('c3', 'Email *', { required: true, key: 'email', kind: 'email' }),
        field('c4', 'Phone', { key: 'phone', kind: 'tel' }),
        field('c5', 'City', { key: 'city' }),
        field('c6', 'Zip Code', { key: 'postalCode' }),
        field('c7', 'LinkedIn Profile', { key: 'linkedin', kind: 'url' }),
        field('c8', 'Gender', { kind: 'select', key: 'gender', sensitive: true }),
        field('c9', 'Passport number', { idNumber: true, key: null }),
        field('c10', 'Current salary', { key: 'salary', payNow: true }),
        field('c11', 'Why Acme?', { kind: 'textarea' }),
        field('c12', 'Resume/CV', { kind: 'file' }),
      ],
    };
    // The worst Your details could hold: a value for whatever is asked.
    const known = vi.fn((_id: string, asked: ContextField) => `value of ${asked.label}`);

    it('fills each empty name, email, phone and address field from Your details, and nothing else', async () => {
      const { run, sent } = fill({ lookup: known });
      const done = await run({ name: 'fill_contact', args: {} }, onForm({ form: CONTACT }));
      const filled = ['First Name *', 'Email *', 'Phone', 'City', 'Zip Code'];
      expect(done).toEqual({
        result: 'done',
        reply: { key: 'reply.directive.contact', params: { fields: JSON.stringify(filled) } },
      });
      expect(sent.map(({ directive }) => directive)).toEqual(
        filled.map((label): unknown =>
          expect.objectContaining({
            kind: 'value',
            label,
            value: `value of ${label}`,
            from: 'personal',
          }),
        ),
      );
      expect(sent.every(({ how, did }) => how === 'direct' && did === 'value')).toBe(true);
      // Only from Your details, never saved answers.
      for (const [, , source] of known.mock.calls as unknown as unknown[][]) {
        expect(source).toBe('personal_data');
      }
      expect(known.mock.calls.map(([, asked]) => asked.label)).toEqual(filled);
    });

    it('filling together, hands them all over in one answer', async () => {
      const together = vi.fn((_id: string, directives: readonly Directive[]) =>
        Promise.resolve(directives.length === 5 ? ('ok' as const) : ('no' as const)),
      );
      const { run, fakes } = fill({ lookup: known, together });
      fakes.pending.mockReturnValue({
        ...pendingOf('await_directive', ['continue', 'stop']),
        graph: 'apply',
      });
      const done = await run({ name: 'fill_contact', args: {} }, onForm({ form: CONTACT }));
      expect(done.result).toBe('done');
      expect(together).toHaveBeenCalledTimes(1);
    });

    it('filling together while new files are written: says so, and hands nothing over', async () => {
      const together = vi.fn(() => Promise.resolve('saving' as const));
      const { run, fakes } = fill({ lookup: known, together });
      fakes.pending.mockReturnValue({
        ...pendingOf('await_directive', ['continue', 'stop']),
        graph: 'apply',
      });
      const contact = await run({ name: 'fill_contact', args: {} }, onForm({ form: CONTACT }));
      expect(contact).toMatchObject({
        result: 'clarified',
        reply: { key: 'reply.directive.saving' },
      });
      const next = await run({ name: 'next_page', args: {} }, onForm({ form: CONTACT }));
      expect(next).toMatchObject({ result: 'clarified', reply: { key: 'reply.directive.saving' } });
    });

    it('leaves a label the page shows more than once to the person, and names it', async () => {
      const twice: FormContext = {
        ...FORM,
        fields: [
          field('c1', 'Email *', { key: 'email', kind: 'email' }),
          field('c2', 'Street', { key: 'street' }),
          field('c3', 'Street', { key: 'street' }),
        ],
      };
      const { run, sent } = fill({ lookup: known });
      expect(await run({ name: 'fill_contact', args: {} }, onForm({ form: twice }))).toEqual({
        result: 'done',
        reply: {
          key: 'reply.directive.contactSkipped',
          params: { fields: JSON.stringify(['Email *']), skipped: JSON.stringify(['Street']) },
        },
      });
      expect(sent.map(({ directive }) => directive)).toEqual([
        expect.objectContaining({ label: 'Email *' }),
      ]);
      const only: FormContext = { ...twice, fields: twice.fields.slice(1) };
      expect(await run({ name: 'fill_contact', args: {} }, onForm({ form: only }))).toEqual({
        result: 'clarified',
        reply: {
          key: 'reply.notKnown.contactRepeated',
          params: { skipped: JSON.stringify(['Street']) },
        },
      });
    });

    it('says which were handed over when the run stops taking them halfway', async () => {
      let taken = 0;
      const { run, sent } = fill({
        lookup: known,
        direct: vi.fn(() => Promise.resolve(++taken <= 2)),
      });
      expect(await run({ name: 'fill_contact', args: {} }, onForm({ form: CONTACT }))).toEqual({
        result: 'done',
        reply: {
          key: 'reply.directive.contactSome',
          params: {
            fields: JSON.stringify(['First Name *', 'Email *']),
            left: JSON.stringify(['Phone', 'City', 'Zip Code']),
          },
        },
      });
      // Nothing more is offered after the first refusal.
      expect(taken).toBe(3);
      expect(sent).toEqual([]);
    });

    it('says when Your details hold none of them, and sends nothing', async () => {
      const { run, sent } = fill();
      expect(await run({ name: 'fill_contact', args: {} }, onForm({ form: CONTACT }))).toEqual({
        result: 'clarified',
        reply: { key: 'reply.notKnown.contact', params: {} },
      });
      expect(sent).toEqual([]);
    });

    it('is not ready without a form being filled, or once the run stopped filling', async () => {
      const { run } = fill({ lookup: known });
      expect((await run({ name: 'fill_contact', args: {} }, contextOf())).reply?.key).toBe(
        'reply.notReady.form',
      );
      const stopped = fill({ lookup: known, direct: vi.fn(() => Promise.resolve(false)) });
      expect(
        (await stopped.run({ name: 'fill_contact', args: {} }, onForm({ form: CONTACT }))).result,
      ).toBe('failed');
    });
  });

  it('continues a paused fill, and says so when it is not paused', async () => {
    const { run, fakes, notes } = fill();
    expect(await run({ name: 'resume_agent', args: {} })).toEqual({
      result: 'clarified',
      reply: { key: 'reply.directive.notPaused', params: {} },
    });
    fakes.pending.mockReturnValue({ ...pendingOf('paused', ['continue', 'stop']), graph: 'apply' });
    const done = await run({ name: 'resume_agent', args: {} });
    expect(done.reply?.key).toBe('reply.directive.resumed');
    expect(fakes.answer).toHaveBeenCalledWith(APP, 'key-1', 'continue');
    expect(notes).toEqual([
      { heard: 'use {{dictated.0}} for the phone', label: null, did: 'resume' },
    ]);
  });

  it('filling together, goes on by itself only for "fill the rest", never a bare yes', async () => {
    const { executor, fakes } = fill();
    fakes.pending.mockReturnValue({
      ...pendingOf('await_directive', ['continue', 'stop']),
      graph: 'apply',
    });
    const say = (request: string) =>
      executor.execute(
        crypto.randomUUID(),
        { name: 'resume_agent', args: {} },
        {
          context: onForm(),
          held: {},
          request,
        },
      );
    for (const request of ['ok', 'Yes.', 'continue', 'yes, continue', 'vale', 'はい', 'ja', 'да']) {
      expect(await say(request)).toEqual({
        result: 'clarified',
        reply: { key: 'reply.directive.fillRestHint', params: {} },
      });
    }
    expect(fakes.answer).not.toHaveBeenCalled();
    expect((await say('fill the rest for me')).reply?.key).toBe('reply.directive.resumed');
    expect(fakes.answer).toHaveBeenCalledWith(APP, 'key-1', 'continue');
  });

  it('names the company when the form is another application’s than the open one', async () => {
    const { run } = fill();
    const elsewhere = onForm({
      applicationId: OTHER,
      applications: [
        { id: APP, company: 'Acme', title: 'Nurse' },
        { id: OTHER, company: 'Globex', title: 'Nurse' },
      ],
    });
    expect(await run({ name: 'skip_optional', args: {} }, elsewhere)).toEqual({
      result: 'done',
      reply: { key: 'reply.directive.skipOptional', params: { formCompany: 'Acme' } },
    });
    // With nothing open, too.
    expect(
      (await run({ name: 'list_remaining', args: {} }, onForm({ applicationId: null }))).reply
        ?.params.formCompany,
    ).toBe('Acme');
    // The open application's own form needs no name.
    expect((await run({ name: 'skip_optional', args: {} })).reply?.params).toEqual({});
  });

  it('never acts without a form being filled, nor on another application', async () => {
    const { run, sent, fakes } = fill();
    for (const command of [
      { name: 'skip_optional', args: {} },
      { name: 'list_remaining', args: {} },
      { name: 'take_over', args: {} },
    ] as Command[]) {
      expect(await run(command, contextOf()), command.name).toEqual({
        result: 'clarified',
        reply: { key: 'reply.notReady.form', params: {} },
      });
    }
    expect(sent).toEqual([]);
    expect(fakes.answer).not.toHaveBeenCalled();
    // The application stopped filling between the request and the act: said plainly, not lost.
    const stopped = fill({ direct: vi.fn(() => Promise.resolve(false)) });
    expect((await stopped.run({ name: 'skip_optional', args: {} })).reply?.key).toBe(
      'reply.notReady.form',
    );
  });

  it('lists what is left by code: required fields first, then optional ones, labels only', async () => {
    const { run, sent } = fill();
    expect(await run({ name: 'list_remaining', args: {} })).toEqual({
      result: 'done',
      reply: {
        key: 'reply.remaining.both',
        params: {
          required: JSON.stringify(['Email *', 'Years of experience']),
          optional: JSON.stringify(['How did you hear about us?', 'Gender']),
        },
      },
    });
    const done = {
      ...FORM,
      fields: FORM.fields.map((one) => ({ ...one, filled: true })),
    };
    expect(
      (await run({ name: 'list_remaining', args: {} }, onForm({ form: done }))).reply?.key,
    ).toBe('reply.remaining.none');
    expect(sent).toEqual([]);
  });

  it('explains a field from the page alone, and never proposes an answer', async () => {
    const lookup = vi.fn(() => null);
    const { run, sent } = fill({ lookup });
    const gender = await run({ name: 'explain_field', args: { field: { label: 'gender' } } });
    expect(gender).toEqual({
      result: 'done',
      reply: {
        key: 'reply.explain.options',
        params: {
          field: 'Gender',
          need: 'optional',
          fieldKind: 'select',
          options: JSON.stringify(['Female', 'Male', 'Decline to self-identify']),
        },
      },
    });
    const years = await run({ name: 'explain_field', args: { field: { label: 'years' } } });
    expect(years.reply).toEqual({
      key: 'reply.explain.field',
      params: { field: 'Years of experience', need: 'required', fieldKind: 'number' },
    });
    // Nothing looked up, nothing sent: no answer is suggested.
    expect(lookup).not.toHaveBeenCalled();
    expect(sent).toEqual([]);
  });

  it('asks which field when two fit, and never picks', async () => {
    const two = {
      ...FORM,
      fields: [
        field('s1', 'Desired salary', { key: 'salary' }),
        field('s2', 'Expected salary range', { key: 'salary' }),
      ],
    };
    const { run, sent } = fill();
    const done = await run(
      { name: 'fill_field', args: { field: { label: 'salary' }, value: '{{dictated.0}}' } },
      onForm({ form: two }),
      { '{{dictated.0}}': '90000' },
    );
    expect(done.result).toBe('clarified');
    expect(sent).toEqual([]);
  });

  it("uploads only the application's own file again to an upload field", async () => {
    const { run, sent } = fill();
    const done = await run({
      name: 'fill_field',
      args: { field: { label: 'resume', kind: 'file' }, value: '/etc/passwd' },
    });
    expect(done.reply).toEqual({ key: 'reply.directive.upload', params: { field: 'Resume/CV' } });
    expect(sent.at(-1)!.directive).toEqual(
      expect.objectContaining({ kind: 'upload', label: 'Resume/CV' }),
    );
    expect(JSON.stringify(sent)).not.toContain('/etc/passwd');
  });

  it('offers to replace the upload after a change to a document the form holds the old file of', async () => {
    const uploadedFile = vi.fn((_id: string, kind: string) =>
      kind === 'resume' ? { label: 'Resume/CV', page: 2, here: true } : null,
    );
    const { run } = fill({ uploadedFile });
    const done = await run(
      { name: 'remove_item', args: { section: 'Acme Health', item: 2 } },
      onForm({ document: 'resume' }),
    );
    expect(done.reply?.key).toBe('reply.editedUpload');
    expect(done.reply?.params.field).toBe('Resume/CV');
    expect(uploadedFile).toHaveBeenCalledWith(APP, 'resume');
  });

  it("says which earlier page still holds the old file, since Alex can't go back to it", async () => {
    const { run } = fill({
      uploadedFile: (_id: string, kind: string) =>
        kind === 'resume' ? { label: 'Resume/CV', page: 1, here: false } : null,
    });
    const done = await run(
      { name: 'remove_item', args: { section: 'Acme Health', item: 2 } },
      onForm({ document: 'resume' }),
    );
    expect(done.reply).toEqual({
      key: 'reply.editedUploadEarlier',
      params: { changes: expect.any(String) as unknown, field: 'Resume/CV', page: 1 },
    });
  });
});
