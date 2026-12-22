import { describe, expect, it } from 'vitest';
import { resolveDocument } from '../../src/main/harness/voice/resolve-document';
import { LastEdited } from '../../src/main/voice/last-edited';
import type { CommandContext } from '../../src/shared/command-context';
import type { Command } from '../../src/shared/commands';

const APP = '11111111-1111-4111-8111-111111111111';
const OTHER = '22222222-2222-4222-8222-222222222222';
const ctx = (over: Partial<CommandContext> = {}): CommandContext => ({
  screen: 'jobs',
  applicationId: APP,
  pending: null,
  document: null,
  section: null,
  queuePaused: false,
  applications: [],
  hasDocuments: true,
  ...over,
});
const edit = (args: Partial<{ document: 'resume' | 'letter'; section: string }> = {}): Command => ({
  name: 'edit_document',
  args: { instruction: 'make it shorter', ...args },
});

describe('resolveDocument', () => {
  it("takes the command's own document and section first", () => {
    const r = resolveDocument({
      command: edit({ document: 'resume', section: 'Skills' }),
      context: ctx({ document: 'letter', section: 'paragraphs' }),
      lastEdited: { applicationId: APP, kind: 'letter', section: 'closing' },
    });
    expect(r).toEqual({ ok: true, applicationId: APP, kind: 'resume', section: 'skills' });
  });

  it('reads a section the command names in other words', () => {
    const r = resolveDocument({
      command: edit({ section: 'work experience' }),
      context: ctx(),
      lastEdited: null,
    });
    expect(r).toEqual({ ok: true, applicationId: APP, kind: 'resume', section: 'work' });
    expect(
      resolveDocument({
        command: edit({ section: 'the greeting' }),
        context: ctx(),
        lastEdited: null,
      }),
    ).toEqual({ ok: true, applicationId: APP, kind: 'letter', section: 'greeting' });
  });

  it('takes the focused document and section over the last one edited', () => {
    const r = resolveDocument({
      command: edit(),
      context: ctx({ document: 'resume', section: 'summary' }),
      lastEdited: { applicationId: APP, kind: 'letter', section: 'closing' },
    });
    expect(r).toEqual({ ok: true, applicationId: APP, kind: 'resume', section: 'summary' });
  });

  it('uses the last document edited when nothing is focused, for the same application only', () => {
    expect(
      resolveDocument({
        command: edit(),
        context: ctx(),
        lastEdited: { applicationId: APP, kind: 'letter', section: 'paragraphs' },
      }),
    ).toEqual({ ok: true, applicationId: APP, kind: 'letter', section: 'paragraphs' });
    expect(
      resolveDocument({
        command: edit(),
        context: ctx(),
        lastEdited: { applicationId: OTHER, kind: 'letter', section: null },
      }),
    ).toEqual({ ok: false, reply: { key: 'reply.clarify.document', params: {} } });
  });

  it('asks which document when two could be meant, never guesses', () => {
    const r = resolveDocument({ command: edit(), context: ctx(), lastEdited: null });
    expect(r).toEqual({ ok: false, reply: { key: 'reply.clarify.document', params: {} } });
  });

  it('asks which part when the section is not in that document', () => {
    const r = resolveDocument({
      command: edit({ document: 'letter', section: 'skills' }),
      context: ctx(),
      lastEdited: null,
    });
    expect(r).toEqual({ ok: false, reply: { key: 'reply.clarify.section', params: {} } });
    expect(
      resolveDocument({ command: edit({ section: 'hobbies' }), context: ctx(), lastEdited: null }),
    ).toEqual({ ok: false, reply: { key: 'reply.clarify.section', params: {} } });
  });

  it('asks which application when none is open', () => {
    const r = resolveDocument({
      command: edit({ document: 'resume' }),
      context: ctx({ applicationId: null }),
      lastEdited: { applicationId: APP, kind: 'resume', section: null },
    });
    expect(r).toEqual({ ok: false, reply: { key: 'reply.clarify.application', params: {} } });
  });

  it('keeps the section only of the document it belongs to', () => {
    const r = resolveDocument({
      command: edit({ document: 'letter' }),
      context: ctx({ document: 'resume', section: 'skills' }),
      lastEdited: null,
    });
    expect(r).toEqual({ ok: true, applicationId: APP, kind: 'letter', section: null });
  });

  it('means the letter for its tone, length and style', () => {
    for (const command of [
      { name: 'change_tone', args: { tone: 'warm' } },
      { name: 'change_length', args: { length: 'short' } },
      { name: 'switch_letter_style', args: { style: 'Plain' } },
    ] as Command[]) {
      expect(
        resolveDocument({
          command,
          context: ctx({ document: 'resume', section: 'skills' }),
          lastEdited: null,
        }),
      ).toEqual({ ok: true, applicationId: APP, kind: 'letter', section: null });
    }
  });
});

describe('LastEdited', () => {
  it('keeps the last document edited per application until it is removed', () => {
    const last = new LastEdited();
    expect(last.get(APP)).toBeNull();
    last.set(APP, 'resume', 'skills');
    last.set(OTHER, 'letter', null);
    last.set(APP, 'letter', 'closing');
    expect(last.get(APP)).toEqual({ applicationId: APP, kind: 'letter', section: 'closing' });
    last.forget(APP);
    expect(last.get(APP)).toBeNull();
    expect(last.get(OTHER)).toEqual({ applicationId: OTHER, kind: 'letter', section: null });
  });
});
