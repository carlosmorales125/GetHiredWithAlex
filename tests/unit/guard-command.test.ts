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

  it('answers not yet for commands outside V1, before confidence', () => {
    const r = guardCommand({ name: 'undo', args: {} }, ctx(), 0.1);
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
    it('answers not yet for voice settings and unlisted commands at full confidence', () => {
      for (const c of [
        { name: 'set_setting', args: { setting: 'voice_speed', value: 1 } },
        { name: 'set_setting', args: { setting: 'voice_replies', value: true } },
        { name: 'edit_document', args: { instruction: 'x' } },
      ] as Command[]) {
        expect(guardCommand(c, ctx(), 1)).toMatchObject({ result: 'not_yet' });
      }
      expect(
        guardCommand({ name: 'set_setting', args: { setting: 'theme', value: 'dark' } }, ctx())
          .kind,
      ).toBe('run');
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
        ['fit_check', 'continue'],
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
        ['fit_check', 'decline'],
      ]) {
        expect(on(kind!, id!).kind).toBe('run');
      }
    });
  });
});
