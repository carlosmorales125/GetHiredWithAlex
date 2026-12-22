import { describe, expect, it } from 'vitest';
import { fastPath } from '../../src/main/harness/voice/fast-path';
import type { CommandContext } from '../../src/shared/command-context';
import { commandSchema } from '../../src/shared/commands';

const APP = '11111111-1111-4111-8111-111111111111';
const pending = (ids: string[], kind = 'budget'): CommandContext['pending'] =>
  ({
    applicationId: APP,
    graph: 'apply',
    kind,
    key: 'k',
    options: ids.map((id) => ({ id, label: `interrupts.${kind}.${id}` })),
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
const budget = ctx({ pending: pending(['continue', 'stop']) });

describe('fastPath', () => {
  it('maps yes and no to the confirm pair', () => {
    expect(fastPath('Yes', 'en', budget)).toEqual({
      name: 'answer_pending',
      args: { optionId: 'continue' },
    });
    expect(fastPath('no.', 'en', budget)).toEqual({
      name: 'answer_pending',
      args: { optionId: 'stop' },
    });
    expect(fastPath('Cancel!', 'en', budget)).toEqual({
      name: 'answer_pending',
      args: { optionId: 'stop' },
    });
  });

  it('leaves yes alone without a confirm pair', () => {
    expect(fastPath('yes', 'en', ctx())).toBeNull();
    expect(
      fastPath(
        'yes',
        'en',
        ctx({ pending: pending(['approve', 'rewrite_resume'], 'review_documents') }),
      ),
    ).toBeNull();
    expect(fastPath('stop', 'en', ctx())).toBeNull();
  });

  it('maps the plain commands', () => {
    const name = (t: string) => fastPath(t, 'en-US', ctx())?.name;
    expect(name('pause')).toBe('pause_queue');
    expect(name('Resume')).toBe('resume_queue');
    expect(name('undo')).toBe('undo');
    expect(name('Stop the change.')).toBe('cancel_edit');
    expect(name('cancel that edit')).toBe('cancel_edit');
    expect(name('redo')).toBe('redo');
    expect(name('next')).toBe('next_page');
    expect(name('what can I say?')).toBe('help');
    expect(name('stop listening')).toBe('stop_listening');
    expect(fastPath('read it', 'en', ctx({ document: 'letter', section: 'body' }))).toEqual({
      name: 'read_aloud',
      args: { document: 'letter', section: 'body' },
    });
    expect(fastPath('repeat', 'en', ctx())).toEqual({ name: 'read_aloud', args: {} });
    expect(fastPath('louder', 'en', ctx())).toBeNull();
    expect(fastPath('slower', 'en', ctx())).toBeNull();
  });

  it('refuses anything that asks to send, before anything else', () => {
    for (const t of [
      'Yes, submit it',
      'please submit',
      'Summit',
      'send it',
      'apply now',
      'finish up',
      'submitting',
    ]) {
      expect(fastPath(t, 'en', budget)).toEqual({ name: 'refuse', args: { reason: 'submit' } });
    }
    expect(fastPath('submit', 'de', budget)).toEqual({
      name: 'refuse',
      args: { reason: 'submit' },
    });
  });

  it('sends longer requests to the model', () => {
    expect(fastPath('pause the queue now please', 'en', ctx())).toBeNull();
    expect(fastPath('', 'en', ctx())).toBeNull();
    expect(fastPath('pause', 'fr', ctx())).toBeNull();
  });

  it('maps the document phrases', () => {
    const name = (t: string) => fastPath(t, 'en', ctx())?.name;
    expect(name('Undo that.')).toBe('undo');
    expect(name('redo')).toBe('redo');
    expect(name('show changes')).toBe('show_changes');
    expect(name('Show me what changed')).toBe('show_changes');
    expect(name('read it again')).toBe('read_aloud');
    expect(name('Approve them')).toBe('approve_documents');
  });

  it('does not read "go back" as undo', () => {
    expect(fastPath('go back', 'en', ctx())).toBeNull();
  });

  it('only returns valid commands', () => {
    for (const t of ['pause', 'read it', 'yes', 'help', 'submit', 'approve them', 'show changes']) {
      const c = fastPath(t, 'en', budget);
      expect(commandSchema.safeParse(c).success).toBe(true);
    }
  });
});
