import { describe, expect, it } from 'vitest';
import { guardCommand, REPLY_KEYS } from '../../src/main/harness/voice/guard-command';
import type { CommandContext, ContextField } from '../../src/shared/command-context';
import { COMMAND_NAMES, type Command } from '../../src/shared/commands';

const APP = '11111111-1111-4111-8111-111111111111';
const OTHER = '22222222-2222-4222-8222-222222222222';
const pending = (
  options: { id: string; needsValue?: 'text' }[],
  kind = 'x',
): CommandContext['pending'] =>
  ({
    applicationId: APP,
    graph: 'application',
    kind,
    key: 'k',
    options: options.map((o) => ({ ...o, label: `interrupts.x.${o.id}` })),
    question: { kind },
  }) as unknown as CommandContext['pending'];
const ctx = (over: Partial<CommandContext> = {}): CommandContext => ({
  screen: 'home',
  applicationId: null,
  pending: null,
  document: null,
  section: null,
  queuePaused: false,
  applications: [],
  hasDocuments: false,
  ...over,
});
const answer = (optionId: string, value?: string): Command => ({
  name: 'answer_pending',
  args: value === undefined ? { optionId } : { optionId, value },
});

describe('guardCommand', () => {
  it('never runs a refuse', () => {
    for (const reason of ['submit', 'not_allowed', 'unknown'] as const) {
      const r = guardCommand({ name: 'refuse', args: { reason } }, ctx(), 1);
      expect(r).toMatchObject({ kind: 'reply', result: 'refused' });
      if (r.kind === 'reply') expect(r.reply.key).toBe(`reply.refuse.${reason}`);
    }
    const low = guardCommand({ name: 'refuse', args: { reason: 'submit' } }, ctx(), 0.1);
    expect(low).toMatchObject({ kind: 'reply', result: 'refused' });
  });

  it('answers not yet for commands not ready, before confidence', () => {
    const r = guardCommand(
      { name: 'save_to_answer_bank', args: { question: 'Why us?', answer: 'The mission.' } },
      ctx(),
      0.1,
    );
    expect(r).toMatchObject({ kind: 'reply', result: 'not_yet', reply: { key: 'reply.notYet' } });
  });

  it('clarifies on low confidence', () => {
    const r = guardCommand({ name: 'read_status', args: {} }, ctx(), 0.59);
    expect(r).toMatchObject({ kind: 'reply', result: 'clarified' });
    expect(guardCommand({ name: 'read_status', args: {} }, ctx(), 0.6).kind).toBe('run');
  });

  it('runs plain commands', () => {
    expect(guardCommand({ name: 'list_needs_you', args: {} }, ctx()).kind).toBe('run');
  });

  it('refuses an answer naming a submit option, even if one were offered', () => {
    for (const id of ['submitted', 'submit', 'Submit_application']) {
      for (const p of [null, pending([{ id }, { id: 'stop' }])]) {
        const r = guardCommand(answer(id), ctx({ pending: p }), 1);
        expect(r).toEqual({
          kind: 'reply',
          reply: { key: 'reply.refuse.submit', params: {} },
          result: 'refused',
        });
      }
    }
  });

  it('clarifies an answer with nothing pending', () => {
    const r = guardCommand(answer('continue'), ctx());
    expect(r).toMatchObject({ kind: 'reply', result: 'clarified' });
  });

  it('clarifies an option that is not offered, listing the options', () => {
    const c = ctx({ pending: pending([{ id: 'continue' }, { id: 'stop' }]) });
    const r = guardCommand(answer('other'), c);
    expect(r).toMatchObject({ kind: 'reply', result: 'clarified' });
    if (r.kind === 'reply') {
      expect(r.reply.key).toBe('reply.clarify.options');
      expect(r.reply.params).toEqual({ options: '["continue","stop"]', count: 2 });
    }
  });

  it('runs an offered option, and asks for a value when it needs one', () => {
    const c = ctx({
      pending: pending([{ id: 'stop' }, { id: 'give', needsValue: 'text' }], 'paused'),
    });
    expect(guardCommand(answer('stop'), c).kind).toBe('run');
    expect(guardCommand(answer('give'), c)).toMatchObject({ kind: 'reply', result: 'clarified' });
    expect(guardCommand(answer('give', 'x'), c).kind).toBe('confirm');
  });

  it('confirms approve first', () => {
    const c = ctx({ pending: pending([{ id: 'approve' }, { id: 'edit' }]) });
    const r = guardCommand(answer('approve'), c);
    expect(r).toMatchObject({ kind: 'confirm', readBack: { key: 'readBack.approve' } });
  });

  it('opens only applications the context knows', () => {
    const open = (id: string): Command => ({
      name: 'open_application',
      args: { applicationId: id },
    });
    const c = ctx({ applicationId: APP, applications: [{ id: OTHER, company: 'A', title: 'B' }] });
    expect(guardCommand(open(OTHER), c).kind).toBe('run');
    expect(guardCommand(open(APP), c).kind).toBe('run');
    expect(guardCommand(open('33333333-3333-4333-8333-333333333333'), c)).toMatchObject({
      kind: 'reply',
      result: 'clarified',
    });
    expect(guardCommand({ name: 'open_application', args: { company: 'A' } }, c).kind).toBe('run');
    expect(guardCommand({ name: 'open_application', args: { company: 'Zed' } }, c).kind).toBe(
      'reply',
    );
    expect(guardCommand({ name: 'open_application', args: {} }, c).kind).toBe('reply');
  });

  it('says already for pause and resume', () => {
    expect(
      guardCommand({ name: 'pause_queue', args: {} }, ctx({ queuePaused: true })),
    ).toMatchObject({
      result: 'clarified',
      reply: { key: 'reply.already.paused' },
    });
    expect(guardCommand({ name: 'resume_queue', args: {} }, ctx())).toMatchObject({
      result: 'clarified',
      reply: { key: 'reply.already.running' },
    });
    expect(guardCommand({ name: 'pause_queue', args: {} }, ctx()).kind).toBe('run');
    expect(guardCommand({ name: 'resume_queue', args: {} }, ctx({ queuePaused: true })).kind).toBe(
      'run',
    );
  });

  it('only produces declared reply keys and never runs a refuse', () => {
    const c = ctx({ pending: pending([{ id: 'approve' }]) });
    const samples: Command[] = [
      { name: 'refuse', args: { reason: 'submit' } },
      { name: 'undo', args: {} },
      answer('approve'),
      answer('zzz'),
      { name: 'pause_queue', args: {} },
      { name: 'resume_queue', args: {} },
      { name: 'open_application', args: {} },
    ];
    for (const s of samples)
      for (const conf of [0.1, 1]) {
        const r = guardCommand(s, c, conf);
        if (r.kind === 'reply') expect(REPLY_KEYS).toContain(r.reply.key);
        if (r.kind === 'confirm') expect(REPLY_KEYS).toContain(r.readBack.key);
        if (s.name === 'refuse') expect(r.kind).toBe('reply');
      }
    expect(COMMAND_NAMES).toContain('refuse');
  });

  describe('documents', () => {
    const withDocs = ctx({ screen: 'jobs', applicationId: APP, hasDocuments: true });
    it('confirms approving the documents and switching the letter style first', () => {
      expect(guardCommand({ name: 'approve_documents', args: {} }, withDocs)).toMatchObject({
        kind: 'confirm',
        readBack: { key: 'readBack.approve' },
      });
      expect(
        guardCommand({ name: 'switch_letter_style', args: { style: 'Plain' } }, withDocs),
      ).toMatchObject({
        kind: 'confirm',
        readBack: { key: 'readBack.switchLetterStyle', params: { style: 'Plain' } },
      });
    });
    it('runs the other document commands without a yes', () => {
      for (const c of [
        { name: 'undo', args: {} },
        { name: 'redo', args: {} },
        { name: 'show_changes', args: {} },
        { name: 'read_aloud', args: {} },
        { name: 'export_documents', args: {} },
        { name: 'edit_document', args: { instruction: 'shorter' } },
        { name: 'move_item', args: { section: 'skills', from: 2, to: 1 } },
        { name: 'change_tone', args: { tone: 'warm' } },
      ] as Command[]) {
        expect(guardCommand(c, withDocs)).toEqual({ kind: 'run', command: c });
      }
    });
    it('says there are no documents yet, or asks which application', () => {
      const edit: Command = { name: 'edit_document', args: { instruction: 'shorter' } };
      expect(guardCommand(edit, ctx({ applicationId: APP }))).toMatchObject({
        kind: 'reply',
        result: 'clarified',
        reply: { key: 'reply.notReady.documents' },
      });
      expect(guardCommand({ name: 'approve_documents', args: {} }, ctx())).toMatchObject({
        kind: 'reply',
        reply: { key: 'reply.clarify.application' },
      });
      for (const key of ['reply.notReady.documents', 'readBack.switchLetterStyle']) {
        expect(REPLY_KEYS).toContain(key);
      }
    });

    it('stops a change at once, with or without an open application', () => {
      const stop: Command = { name: 'cancel_edit', args: {} };
      expect(guardCommand(stop, ctx())).toEqual({ kind: 'run', command: stop });
      expect(guardCommand(stop, ctx({ applicationId: APP }))).toEqual({
        kind: 'run',
        command: stop,
      });
    });
  });

  describe('fix round 1', () => {
    const apps = [
      { id: OTHER, company: 'Acme', title: 'Dev' },
      { id: APP, company: 'Zed', title: 'Ops' },
      { id: '44444444-4444-4444-8444-444444444444', company: 'Zed', title: 'QA' },
    ];
    it('resolves a company to its one application id', () => {
      const r = guardCommand(
        { name: 'open_application', args: { company: '  acme ' } },
        ctx({ applications: apps }),
      );
      expect(r).toEqual({
        kind: 'run',
        command: { name: 'open_application', args: { applicationId: OTHER } },
      });
    });
    it('asks which one when two share a company', () => {
      const r = guardCommand(
        { name: 'open_application', args: { company: 'zed' } },
        ctx({ applications: apps }),
      );
      expect(r).toMatchObject({
        kind: 'reply',
        result: 'clarified',
        reply: {
          key: 'reply.clarify.whichApplication',
          params: { options: '["Ops","QA"]', count: 2 },
        },
      });
      expect(REPLY_KEYS).toContain('reply.clarify.whichApplication');
    });
    it('clarifies a company with no match, and the id wins over the company', () => {
      const c = ctx({ applications: apps });
      expect(guardCommand({ name: 'open_application', args: { company: 'Nope' } }, c).kind).toBe(
        'reply',
      );
      const r = guardCommand(
        { name: 'open_application', args: { applicationId: OTHER, company: 'Zed' } },
        c,
      );
      expect(r).toMatchObject({ kind: 'run', command: { args: { applicationId: OTHER } } });
    });
    it('fills options for clarify option, or uses a separate key', () => {
      const c = ctx({ pending: pending([{ id: 'a' }, { id: 'b' }]) });
      expect(guardCommand({ name: 'clarify', args: { missing: 'option' } }, c)).toMatchObject({
        reply: { key: 'reply.clarify.options', params: { options: '["a","b"]', count: 2 } },
      });
      expect(guardCommand({ name: 'clarify', args: { missing: 'option' } }, ctx())).toMatchObject({
        reply: { key: 'reply.clarify.nothingPending' },
      });
    });
    it('maps every clarify missing value', () => {
      const keys = {
        document: 'reply.clarify.document',
        section: 'reply.clarify.section',
        field: 'reply.clarify.field',
        value: 'reply.clarify.value',
        other: 'reply.clarify.other',
      } as const;
      for (const [missing, key] of Object.entries(keys)) {
        const r = guardCommand({ name: 'clarify', args: { missing } as never }, ctx());
        expect(r).toMatchObject({ result: 'clarified', reply: { key } });
      }
    });
    it('answers not yet for unlisted commands at full confidence, and runs voice settings', () => {
      expect(
        guardCommand(
          { name: 'save_to_personal_data', args: { label: 'Notice', value: '2 weeks' } },
          ctx(),
          1,
        ),
      ).toMatchObject({ result: 'not_yet' });
      for (const c of [
        { name: 'set_setting', args: { setting: 'voice_speed', value: 1 } },
        { name: 'set_setting', args: { setting: 'voice_replies', value: true } },
        { name: 'set_setting', args: { setting: 'theme', value: 'dark' } },
      ] as Command[]) {
        expect(guardCommand(c, ctx()).kind).toBe('run');
      }
    });
  });

  describe('deny by default', () => {
    const on = (kind: string, id: string) =>
      guardCommand(answer(id), ctx({ pending: pending([{ id }], kind) }));
    it('confirms answers that spend, start the agent, download or rewrite', () => {
      for (const [kind, id] of [
        ['budget', 'continue'],
        ['choose_apply_mode', 'agent'],
        ['download_browser', 'download'],
        ['review_documents', 'rewrite_resume'],
        ['fit_check', 'reassess'],
        ['fit_check', 'decline'],
        ['budget', 'brand_new_option'],
      ]) {
        expect(on(kind!, id!)).toMatchObject({
          kind: 'confirm',
          readBack: { key: 'readBack.option', params: { kind, option: id } },
        });
      }
      expect(REPLY_KEYS).toContain('readBack.option');
    });
    it('runs the harmless ones', () => {
      for (const [kind, id] of [
        ['paused', 'continue'],
        ['takeover', 'continue'],
        ['budget', 'stop'],
        ['paused', 'stop'],
        ['takeover', 'stop'],
        ['await_directive', 'stop'],
        ['ask_person', 'skip'],
        ['await_manual_outcome', 'not_now'],
        ['choose_apply_mode', 'myself'],
        ['download_browser', 'myself'],
      ]) {
        expect(on(kind!, id!).kind).toBe('run');
      }
    });
    it('never hands a form filled together to Alex on a yes: it says how instead', () => {
      expect(on('await_directive', 'continue')).toEqual({
        kind: 'reply',
        reply: { key: 'reply.directive.fillRestHint', params: {} },
        result: 'clarified',
      });
      expect(REPLY_KEYS).toContain('reply.directive.fillRestHint');
    });
  });
  describe('final fix', () => {
    const asked = (sensitive = false): CommandContext['pending'] =>
      ({
        applicationId: APP,
        graph: 'apply',
        kind: 'ask_person',
        key: 'k',
        options: [
          { id: 'answer', label: 'interrupts.ask_person.answer', needsValue: 'text' },
          { id: 'skip', label: 'interrupts.ask_person.skip' },
        ],
        ...(sensitive ? { sensitive: true } : {}),
        question: {
          kind: 'ask_person',
          field: { label: 'Gender', type: 'select' },
          reason: 'missing',
          canSave: !sensitive,
        },
      }) as unknown as CommandContext['pending'];
    const give = (value: string): Command => ({ name: 'provide_value', args: { value } });

    it('refuses to answer a demographic question, by value or by option', () => {
      const c = ctx({ applicationId: APP, pending: asked(true) });
      for (const command of [give('{{dictated.1}}'), answer('answer', 'female')]) {
        expect(guardCommand(command, c, 1, 'my answer is female {{dictated.1}}')).toEqual({
          kind: 'reply',
          reply: { key: 'reply.refuse.not_allowed', params: {} },
          result: 'refused',
        });
      }
      // Skipping it stays a click away, and harmless.
      expect(guardCommand(answer('skip'), c).kind).toBe('run');
    });

    it('reads a value back before it fills a field, placeholders kept', () => {
      const c = ctx({ applicationId: APP, pending: asked() });
      const request = 'my notice period is two weeks, phone {{dictated.1}}';
      for (const [command, value] of [
        [give('two weeks'), 'two weeks'],
        [give('{{dictated.1}}'), '{{dictated.1}}'],
        [answer('answer', 'two weeks'), 'two weeks'],
      ] as const) {
        expect(guardCommand(command, c, 1, request)).toEqual({
          kind: 'confirm',
          command,
          readBack: { key: 'readBack.value', params: { value } },
        });
      }
      expect(REPLY_KEYS).toContain('readBack.value');
    });

    it("fills only the person's own words, never a value the model wrote", () => {
      const c = ctx({ applicationId: APP, pending: asked() });
      const request = 'my notice period is two weeks';
      for (const command of [give('2 weeks'), answer('answer', 'one month')]) {
        expect(guardCommand(command, c, 1, request)).toMatchObject({
          kind: 'reply',
          result: 'clarified',
          reply: { key: 'reply.clarify.value' },
        });
      }
      // Case and spacing may differ.
      expect(guardCommand(give('Two  Weeks'), c, 1, request).kind).toBe('confirm');
    });

    it('takes a value only for a field Alex asks about', () => {
      expect(guardCommand(give('x'), ctx(), 1, 'x')).toMatchObject({
        result: 'clarified',
        reply: { key: 'reply.clarify.nothingPending' },
      });
      const other = ctx({ pending: pending([{ id: 'stop' }], 'paused') });
      expect(guardCommand(give('x'), other, 1, 'x')).toMatchObject({
        result: 'clarified',
        reply: { key: 'reply.clarify.nothingPending' },
      });
    });

    describe('choices by name', () => {
      const R1 = 'resume-1';
      const R2 = 'resume-2';
      const fit = (choices: { id: string; name: string | null }[]): CommandContext['pending'] =>
        ({
          applicationId: APP,
          graph: 'application',
          kind: 'fit_check',
          key: 'k',
          options: [
            { id: 'continue', label: 'l', needsValue: 'resume', choices },
            { id: 'reassess', label: 'l' },
            { id: 'decline', label: 'l' },
          ],
          question: { kind: 'fit_check', fits: [] },
        }) as unknown as CommandContext['pending'];
      const styles = (choices: { id: string; name: string | null }[]): CommandContext['pending'] =>
        ({
          applicationId: APP,
          graph: 'application',
          kind: 'choose_letter_style',
          key: 'k',
          options: [{ id: 'style', label: 'l', needsValue: 'style', choices }],
          question: { kind: 'choose_letter_style', styles: [], suggested: null },
        }) as unknown as CommandContext['pending'];
      const two = [
        { id: R1, name: 'Developer' },
        { id: R2, name: 'Designer' },
      ];

      it('turns a name, a number or the id into the id', () => {
        const c = ctx({ pending: fit(two) });
        for (const value of ['designer', ' Designer ', '2', '#2', R2]) {
          expect(guardCommand(answer('continue', value), c)).toMatchObject({
            kind: 'confirm',
            command: { name: 'answer_pending', args: { optionId: 'continue', value: R2 } },
          });
        }
        const s = ctx({
          pending: styles([
            { id: 'st-1', name: 'Warm' },
            { id: 'st-2', name: null },
          ]),
        });
        expect(guardCommand(answer('style', 'warm'), s)).toMatchObject({
          kind: 'confirm',
          command: { args: { optionId: 'style', value: 'st-1' } },
        });
        expect(guardCommand(answer('style', '2'), s)).toMatchObject({
          command: { args: { value: 'st-2' } },
        });
      });

      it('picks the only resume there is', () => {
        const c = ctx({ pending: fit([{ id: R1, name: 'Developer' }]) });
        expect(guardCommand(answer('continue'), c)).toMatchObject({
          kind: 'confirm',
          command: { args: { optionId: 'continue', value: R1 } },
        });
      });

      it('asks which one when none or several match, by name only', () => {
        const c = ctx({ pending: fit(two) });
        for (const value of [undefined, 'Nurse', '3']) {
          expect(guardCommand(answer('continue', value), c)).toEqual({
            kind: 'reply',
            result: 'clarified',
            reply: {
              key: 'reply.clarify.choice',
              params: { options: '["Developer","Designer"]', count: 2 },
            },
          });
        }
        const same = ctx({
          pending: fit([
            { id: R1, name: 'Developer' },
            { id: R2, name: 'developer' },
          ]),
        });
        expect(guardCommand(answer('continue', 'developer'), same)).toMatchObject({
          reply: {
            key: 'reply.clarify.choice',
            params: { options: '["1. Developer","2. developer"]', count: 2 },
          },
        });
        // An unnamed choice is named by its number.
        const unnamed = ctx({
          pending: styles([
            { id: 'a', name: 'Warm' },
            { id: 'b', name: null },
          ]),
        });
        expect(guardCommand(answer('style', 'cold'), unnamed)).toMatchObject({
          reply: { params: { options: '["Warm","2"]' } },
        });
        expect(REPLY_KEYS).toContain('reply.clarify.choice');
      });

      it('says there is nothing to pick from when there are no choices', () => {
        const c = ctx({ pending: fit([]) });
        for (const value of [undefined, 'Developer', '1']) {
          expect(guardCommand(answer('continue', value), c)).toEqual({
            kind: 'reply',
            result: 'clarified',
            reply: { key: 'reply.clarify.noChoices', params: {} },
          });
        }
        expect(REPLY_KEYS).toContain('reply.clarify.noChoices');
      });

      it('numbers names that repeat, so each can be told apart', () => {
        const c = ctx({
          pending: fit([
            { id: 'a', name: 'Nurse' },
            { id: R1, name: 'Developer' },
            { id: R2, name: 'developer' },
          ]),
        });
        expect(guardCommand(answer('continue', 'Developer'), c)).toMatchObject({
          reply: {
            key: 'reply.clarify.choice',
            params: { options: '["2. Developer","3. developer"]', count: 2 },
          },
        });
        // "2" or "Resume 2" then picks one.
        for (const value of ['2', 'Resume 2']) {
          expect(guardCommand(answer('continue', value), c)).toMatchObject({
            command: { args: { value: R1 } },
          });
        }
      });
    });
  });
});

describe('browser commands', () => {
  let made = 0;
  const field = (over: Partial<ContextField> & Pick<ContextField, 'label'>): ContextField => ({
    id: `e${++made}`,
    kind: 'text',
    required: false,
    options: [],
    filled: false,
    key: null,
    sensitive: false,
    idNumber: false,
    payNow: false,
    ...over,
  });
  const phone = field({ label: 'Phone', kind: 'tel', key: 'phone' });
  const desired = field({ label: 'Desired salary', key: 'salary' });
  const current = field({ label: 'Current salary', key: 'salary', payNow: true });
  const country = field({ label: 'Country', kind: 'select', options: ['Brazil', 'Peru'] });
  const notice = field({ label: 'Notice period', kind: 'select', options: ['None', '2 weeks'] });
  const gender = field({
    label: 'Gender',
    kind: 'select',
    key: 'gender',
    sensitive: true,
    options: ['Female', 'Male', 'Decline to self-identify'],
  });
  const passport = field({ label: 'Passport number', idNumber: true });
  const fields = [phone, desired, current, country, notice, gender, passport];
  const filling = ctx({
    screen: 'jobs',
    applicationId: APP,
    form: { applicationId: APP, language: 'en', fields },
  });
  const run = (command: Command, context = filling, request?: string) =>
    guardCommand(command, context, 1, request);
  const fill = (label: string, value?: string): Command => ({
    name: 'fill_field',
    args: value === undefined ? { field: { label } } : { field: { label }, value },
  });

  const BROWSER: Command[] = [
    fill('phone', '555 0100'),
    { name: 'change_answer', args: { field: { label: 'phone' }, value: '555 0100' } },
    { name: 'skip_field', args: { field: { label: 'phone' } } },
    { name: 'explain_field', args: { field: { label: 'phone' } } },
    { name: 'skip_optional', args: {} },
    { name: 'fill_contact', args: {} },
    { name: 'list_remaining', args: {} },
    { name: 'scroll', args: { direction: 'down' } },
    { name: 'next_page', args: {} },
    { name: 'pause_agent', args: {} },
    { name: 'resume_agent', args: {} },
    { name: 'take_over', args: {} },
    { name: 'where_is_submit', args: {} },
  ];

  it('needs an application whose form Alex is filling', () => {
    expect(REPLY_KEYS).toContain('reply.notReady.form');
    for (const command of BROWSER) {
      expect(run(command, ctx())).toMatchObject({
        kind: 'reply',
        result: 'clarified',
        reply: { key: 'reply.notReady.form' },
      });
    }
  });

  it('with another application open, takes the only form being filled; with several, asks', () => {
    // Main hands the one form being filled while another application is on screen.
    expect(
      run({ name: 'skip_optional', args: {} }, { ...filling, applicationId: OTHER }).kind,
    ).toBe('run');
    const THIRD = '33333333-3333-4333-8333-333333333333';
    const several = ctx({
      screen: 'jobs',
      applicationId: THIRD,
      openForms: [APP, OTHER],
      applications: [
        { id: APP, company: 'Acme', title: 'Nurse' },
        { id: OTHER, company: 'Globex', title: 'Nurse' },
      ],
    });
    expect(REPLY_KEYS).toContain('reply.clarify.whichForm');
    for (const command of BROWSER) {
      expect(run(command, several)).toEqual({
        kind: 'reply',
        result: 'clarified',
        reply: { key: 'reply.clarify.whichForm', params: { options: '["Acme","Globex"]' } },
      });
    }
  });

  it('with several forms of one company and none open, asks to open one, never "no form"', () => {
    const THIRD = '33333333-3333-4333-8333-333333333333';
    const one = ctx({
      screen: 'jobs',
      applicationId: THIRD,
      openForms: [APP, OTHER],
      applications: [
        { id: APP, company: 'Acme', title: 'Nurse' },
        { id: OTHER, company: 'Acme', title: 'Driver' },
      ],
    });
    for (const command of BROWSER) {
      expect(run(command, one)).toEqual({
        kind: 'reply',
        result: 'clarified',
        reply: { key: 'reply.clarify.openForm', params: { company: 'Acme' } },
      });
    }
    // Companies Alex can't name: still not "no form".
    const unnamed = ctx({ ...one, applications: [] });
    expect(run({ name: 'skip_optional', args: {} }, unnamed)).toMatchObject({
      reply: { key: 'reply.clarify.openForms', params: {} },
    });
    expect(REPLY_KEYS).toContain('reply.clarify.openForm');
    expect(REPLY_KEYS).toContain('reply.clarify.openForms');
  });

  it('names the company when the next page asked about is another application’s form', () => {
    const elsewhere = ctx({
      ...filling,
      applicationId: OTHER,
      applications: [
        { id: APP, company: 'Acme', title: 'Nurse' },
        { id: OTHER, company: 'Globex', title: 'Nurse' },
      ],
    });
    expect(run({ name: 'next_page', args: {} }, elsewhere)).toMatchObject({
      kind: 'confirm',
      readBack: { key: 'readBack.nextPage', params: { formCompany: 'Acme' } },
    });
  });

  it('fills a saved phone by its label only in a phone field, and never with words of its own', () => {
    const work = (label: string, value?: string): Command => ({
      name: 'fill_field',
      args: {
        field: { label },
        source: 'personal_data',
        phone: 'work',
        ...(value === undefined ? {} : { value }),
      },
    });
    expect(run(work('phone')).kind).toBe('run');
    expect(run(work('country'))).toMatchObject({ reply: { key: 'reply.clarify.field' } });
    expect(run(work('phone', '555 0100'), filling, 'use 555 0100')).toMatchObject({
      reply: { key: 'reply.clarify.value' },
    });
  });

  it('runs the instant ones on a form being filled, even with no application open', () => {
    for (const command of BROWSER.filter(({ name }) => name !== 'next_page')) {
      expect(run(command, { ...filling, applicationId: null }, 'use 555 0100').kind).toBe('run');
    }
  });

  it('at the review, only scrolls and shows Submit: nothing is filled any more', () => {
    const review = { ...filling, form: { ...filling.form!, atReview: true as const } };
    for (const command of BROWSER) {
      const shows = command.name === 'scroll' || command.name === 'where_is_submit';
      expect(run(command, review, 'use 555 0100'), command.name).toMatchObject(
        shows ? { kind: 'run' } : { kind: 'reply', reply: { key: 'reply.notReady.form' } },
      );
    }
  });

  it('asks before going on to the next page', () => {
    expect(REPLY_KEYS).toContain('readBack.nextPage');
    expect(run({ name: 'next_page', args: {} })).toEqual({
      kind: 'confirm',
      command: { name: 'next_page', args: {} },
      readBack: { key: 'readBack.nextPage', params: {} },
    });
  });

  it('finds the field a request means', () => {
    expect(run(fill('phone'))).toMatchObject({ kind: 'run' });
    expect(
      run({ name: 'skip_field', args: { field: { ordinal: 2, kind: 'select' } } }),
    ).toMatchObject({ kind: 'run' });
    expect(run({ name: 'explain_field', args: { field: { label: 'hobbies' } } })).toMatchObject({
      result: 'clarified',
      reply: { key: 'reply.notFound.field' },
    });
  });

  it('asks which salary, never picks one', () => {
    expect(run(fill('salary', '90000'), filling, 'put 90000 in the salary box')).toMatchObject({
      kind: 'reply',
      result: 'clarified',
      reply: {
        key: 'reply.clarify.whichField',
        params: { options: JSON.stringify(['Desired salary', 'Current salary']) },
      },
    });
  });

  it('never fills the pay earned now from Your details', () => {
    expect(run(fill('current salary'))).toMatchObject({
      result: 'clarified',
      reply: { key: 'reply.clarify.value' },
    });
    expect(run(fill('current salary', '80000'), filling, 'current salary 80000').kind).toBe('run');
    expect(run(fill('desired salary')).kind).toBe('run');
  });

  it('takes a value only from what the person said', () => {
    expect(run(fill('phone', '555 0199'), filling, 'use 555 0100 for the phone')).toMatchObject({
      result: 'clarified',
      reply: { key: 'reply.clarify.value' },
    });
    expect(run(fill('phone', '555 0100'), filling, 'use 555 0100 for the phone').kind).toBe('run');
  });

  it('takes a value only as said, punctuation and all, at whole words', () => {
    const asked = { result: 'clarified', reply: { key: 'reply.clarify.value' } };
    // Punctuation the person didn't say is not what they said.
    expect(run(fill('phone', '1.2.3'), filling, 'use 1 2 3 for the phone')).toMatchObject(asked);
    expect(run(fill('phone', '555-0100'), filling, 'use 555 0100 for the phone')).toMatchObject(
      asked,
    );
    expect(run(fill('phone', '5550100'), filling, 'use 555 0100 for the phone')).toMatchObject(
      asked,
    );
    expect(run(fill('phone', '1.2.3'), filling, 'use 1.2.3 for the phone').kind).toBe('run');
    // Case, accents and spacing aside.
    expect(
      run(fill('phone', 'Rue  Du Rhône'), filling, 'use rue du rhone for the phone').kind,
    ).toBe('run');
    // Whole words only, at either end: "1.2.3" is not in "11.2.34".
    expect(run(fill('phone', '1.2.3'), filling, 'use 11.2.34 for the phone')).toMatchObject(asked);
    // A sentence's own full stop after the value is fine.
    expect(run(fill('phone', '555 0100'), filling, 'my phone is 555 0100.').kind).toBe('run');
    // A placeholder is one whole: {{dictated.1}} is not in {{dictated.10}}.
    expect(
      run(fill('phone', '{{dictated.1}}'), filling, 'use {{dictated.10}} for the phone'),
    ).toMatchObject(asked);
  });

  it('fills an equal-opportunity question only with one of its own choices, as said', () => {
    expect(REPLY_KEYS).toContain('reply.refuse.eeo');
    expect(run(fill('gender', 'female'), filling, 'put female for gender').kind).toBe('run');
    expect(
      run(
        { name: 'change_answer', args: { field: { label: 'gender' }, value: 'Male' } },
        filling,
        'change gender to male',
      ).kind,
    ).toBe('run');
    const refused = {
      kind: 'reply',
      result: 'refused',
      reply: { key: 'reply.refuse.eeo', params: {} },
    };
    expect(run(fill('gender', 'woman'), filling, 'put woman for gender')).toEqual(refused);
    expect(run(fill('gender', 'fem'), filling, 'put fem for gender')).toEqual(refused);
    // Never from Your details or anything else.
    expect(run(fill('gender'))).toEqual(refused);
    // Explaining the question is fine: the executor never offers an answer.
    expect(run({ name: 'explain_field', args: { field: { label: 'gender' } } }).kind).toBe('run');
    expect(run({ name: 'skip_field', args: { field: { label: 'gender' } } }).kind).toBe('run');
  });

  it('reads what was said as whole words: "female" never holds "male"', () => {
    const refused = { result: 'refused', reply: { key: 'reply.refuse.eeo' } };
    const sex = field({
      label: 'Sex',
      kind: 'radio',
      key: 'gender',
      sensitive: true,
      options: ['Male', 'Female'],
    });
    const form = {
      ...filling,
      form: { applicationId: APP, language: 'en' as const, fields: [sex] },
    };
    expect(run(fill('sex', 'Female'), form, 'put female for gender').kind).toBe('run');
    expect(run(fill('sex', 'Male'), form, 'put female for gender')).toMatchObject(refused);
    // Two choices named: Alex picks neither.
    for (const value of ['Male', 'Female']) {
      expect(run(fill('sex', value), form, 'male or female, whichever')).toMatchObject(refused);
    }
    // Nothing to check the value against: nothing is filled.
    expect(run(fill('sex', 'Female'), form)).toMatchObject(refused);
    expect(run(fill('phone', '555 0100'))).toMatchObject({
      result: 'refused',
      reply: { key: 'reply.refuse.not_allowed' },
    });
    // A value inside another word is not what was said.
    expect(run(fill('phone', '555'), filling, 'use 5550100')).toMatchObject({
      result: 'clarified',
      reply: { key: 'reply.clarify.value' },
    });
    expect(
      run(fill('phone', '{{dictated.1}}'), filling, 'use {{dictated.1}} for the phone').kind,
    ).toBe('run');
  });

  it('never fills a password', () => {
    const password = field({ label: 'Password', kind: 'password' });
    const form = {
      ...filling,
      form: { applicationId: APP, language: 'en' as const, fields: [password] },
    };
    expect(run(fill('password', 'hunter2'), form, 'put hunter2 in the password')).toMatchObject({
      result: 'refused',
      reply: { key: 'reply.refuse.not_allowed' },
    });
  });

  it('never fills an ID number', () => {
    expect(run(fill('passport', 'X1234567'), filling, 'passport X1234567')).toMatchObject({
      result: 'refused',
      reply: { key: 'reply.refuse.not_allowed' },
    });
  });
});
