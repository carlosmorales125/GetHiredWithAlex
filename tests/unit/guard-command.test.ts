import { describe, expect, it } from 'vitest';
import { guardCommand, REPLY_KEYS } from '../../src/main/harness/voice/guard-command';
import type { CommandContext } from '../../src/shared/command-context';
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
    const r = guardCommand({ name: 'next_page', args: {} }, ctx(), 0.1);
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
      expect(guardCommand({ name: 'fill_field', args: { field: 'x' } }, ctx(), 1)).toMatchObject({
        result: 'not_yet',
      });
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
        ['await_directive', 'continue'],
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
