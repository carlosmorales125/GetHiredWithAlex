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
    expect(fastPath('mets la file en pause après cette offre', 'fr', ctx())).toBeNull();
    // Each language reads its own phrases: French "pause" is the queue's.
    expect(fastPath('pause', 'fr', ctx())).toEqual({ name: 'pause_queue', args: {} });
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

  describe('on a form being filled', () => {
    const form = ctx({
      applicationId: APP,
      form: { applicationId: APP, language: 'en', fields: [] },
    });
    const name = (t: string, c = form) => fastPath(t, 'en', c)?.name;

    it('maps the form phrases', () => {
      expect(name('Next page')).toBe('next_page');
      expect(name("What's left?")).toBe('list_remaining');
      expect(name('what is left')).toBe('list_remaining');
      expect(name("Stop, I'll do this part.")).toBe('take_over');
      expect(name('Skip the optional questions')).toBe('skip_optional');
      expect(name('skip optional questions')).toBe('skip_optional');
      // With no form being filled too: the guard then says no form is open.
      expect(name("what's left", ctx())).toBe('list_remaining');
      expect(name('next page', ctx())).toBe('next_page');
    });

    it('maps filling together: the contact details, and the rest by itself', () => {
      expect(fastPath('Fill in my contact info', 'en', form)).toEqual({
        name: 'fill_contact',
        args: {},
      });
      expect(name('fill out my contact details.')).toBe('fill_contact');
      expect(name('Please fill my contact information')).toBe('fill_contact');
      const together = { ...form, pending: pending(['continue', 'stop'], 'await_directive') };
      expect(fastPath('Fill the rest', 'en', together)).toEqual({
        name: 'resume_agent',
        args: {},
      });
      expect(name('you do the rest', together)).toBe('resume_agent');
      // With no form being filled, it goes the usual way.
      expect(fastPath('fill the rest', 'en', ctx())).toBeNull();
      // Anything more is a request to send, or for the model.
      expect(name('fill the rest and submit', together)).toBe('refuse');
      expect(name('fill in my contact info and my salary')).toBeUndefined();
      // A Spanish window reads Spanish phrases; English ones go to the model.
      expect(fastPath('fill in my contact info', 'es', form)).toBeNull();
      expect(fastPath('Rellena mis datos de contacto', 'es', form)).toEqual({
        name: 'fill_contact',
        args: {},
      });
    });

    it('finds the submit button without refusing, and never anything more', () => {
      expect(fastPath('Where is the submit button?', 'en', form)).toEqual({
        name: 'where_is_submit',
        args: {},
      });
      expect(name("where's the submit button")).toBe('where_is_submit');
      // Anything more than the question is still a request to send.
      for (const t of [
        'where is the submit button click it',
        'submit button',
        'press submit',
        'skip the optional questions and submit',
        'skip optional questions then send it',
      ]) {
        expect(fastPath(t, 'en', form)).toEqual({ name: 'refuse', args: { reason: 'submit' } });
      }
    });

    it('reads "continue" as going on with the fill, unless another yes or no is asked', () => {
      expect(name('continue')).toBe('resume_agent');
      expect(name('Continue.')).toBe('resume_agent');
      // Paused, or waiting for what to fill: going on with the fill, logged as the person's.
      for (const kind of ['paused', 'await_directive']) {
        const paused = { ...form, pending: pending(['continue', 'stop'], kind) };
        expect(fastPath('continue', 'en', paused)).toEqual({ name: 'resume_agent', args: {} });
        expect(fastPath('go on', 'en', paused)).toEqual({ name: 'resume_agent', args: {} });
        // A plain yes still answers the question's own yes.
        expect(fastPath('yes', 'en', paused)).toEqual({
          name: 'answer_pending',
          args: { optionId: 'continue' },
        });
      }
      // The cost limit's "continue" is a yes to spending more, never a resume.
      const spend = { ...form, pending: pending(['continue', 'stop'], 'budget') };
      expect(fastPath('continue', 'en', spend)).toEqual({
        name: 'answer_pending',
        args: { optionId: 'continue' },
      });
      // With no form being filled, "continue" is still a plain yes, or nothing.
      expect(fastPath('continue', 'en', ctx())).toBeNull();
    });

    it('only returns valid commands', () => {
      for (const t of ['next page', 'whats left', 'where is the submit button', 'continue']) {
        expect(commandSchema.safeParse(fastPath(t, 'en', form)).success).toBe(true);
      }
    });
  });
});
