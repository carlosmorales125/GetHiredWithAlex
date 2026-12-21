import { describe, expect, it } from 'vitest';
import { guardCommand, REPLY_KEYS } from '../../src/main/harness/voice/guard-command';
import type { CommandContext } from '../../src/shared/command-context';
import { COMMAND_NAMES, type Command } from '../../src/shared/commands';

const APP = '11111111-1111-4111-8111-111111111111';
const OTHER = '22222222-2222-4222-8222-222222222222';
const pending = (options: { id: string; needsValue?: 'text' }[]): CommandContext['pending'] =>
  ({
    applicationId: APP,
    graph: 'application',
    kind: 'x',
    key: 'k',
    options: options.map((o) => ({ ...o, label: `interrupts.x.${o.id}` })),
    question: { kind: 'x' },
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
      expect(r.reply.params).toEqual({ options: 'continue|stop', count: 2 });
    }
  });

  it('runs an offered option, and asks for a value when it needs one', () => {
    const c = ctx({ pending: pending([{ id: 'continue' }, { id: 'give', needsValue: 'text' }]) });
    expect(guardCommand(answer('continue'), c).kind).toBe('run');
    expect(guardCommand(answer('give'), c)).toMatchObject({ kind: 'reply', result: 'clarified' });
    expect(guardCommand(answer('give', 'x'), c).kind).toBe('run');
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
});
