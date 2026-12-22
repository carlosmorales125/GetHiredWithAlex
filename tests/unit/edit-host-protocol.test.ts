import { describe, expect, it } from 'vitest';
import { emptyResume } from '@shared/resume';
import { hostMethods } from '@shared/worker-protocol';

const output = hostMethods['documents:forEdit'].output;
const letter = { greeting: 'Dear team,', paragraphs: ['Hello.'], closing: 'Best,' };

describe('documents:forEdit through the worker protocol', () => {
  it('keeps a letter a letter', () => {
    expect(output.parse({ ok: true, kind: 'letter', version: 1, document: letter })).toEqual({
      ok: true,
      kind: 'letter',
      version: 1,
      document: letter,
    });
  });

  it('keeps a resume a resume', () => {
    const { basics, ...sections } = emptyResume();
    const resume = { ...sections, label: basics.label, summary: 'Nurse.' };
    const parsed = output.parse({ ok: true, kind: 'resume', version: 2, document: resume });
    expect(parsed).toMatchObject({ kind: 'resume', document: { summary: 'Nurse.' } });
  });

  it('refuses a letter that holds no letter', () => {
    expect(output.safeParse({ ok: true, kind: 'letter', version: 1, document: {} }).success).toBe(
      false,
    );
  });
});
