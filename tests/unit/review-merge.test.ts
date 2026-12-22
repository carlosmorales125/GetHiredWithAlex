import { describe, expect, it } from 'vitest';
import type { Letter, TailoredResume } from '@shared/application';
import { emptyResume } from '@shared/resume';
import { dirtyKeys, mergeIncoming, pathOfKey } from '@shared/review-merge';

const resume = (): TailoredResume => {
  const { basics, ...sections } = emptyResume();
  return {
    ...sections,
    label: basics.label,
    summary: 'Nurse with ten years on night shifts.',
    work: [
      {
        company: 'Peachtree',
        position: 'Nurse',
        location: '',
        start: '2015',
        end: '',
        highlights: ['Cared for 20 patients a night.', 'Trained new nurses.'],
      },
      {
        company: 'Grady',
        position: 'Aide',
        location: '',
        start: '2012',
        end: '2015',
        highlights: ['Helped on the ward.'],
      },
    ],
  };
};

const merge = (local: TailoredResume, saved: TailoredResume, incoming: TailoredResume) =>
  mergeIncoming(local, saved, incoming, dirtyKeys(saved, local));

describe('mergeIncoming', () => {
  it('keeps typing in a bullet when Alex changes the summary', () => {
    const saved = resume();
    const local = resume();
    local.work[0]!.highlights[1] = 'Trained 6 new nurses.';
    const incoming = { ...resume(), summary: 'Night nurse.' };
    const { doc, overwritten } = merge(local, saved, incoming);
    expect(doc.summary).toBe('Night nurse.');
    expect(doc.work[0]!.highlights[1]).toBe('Trained 6 new nurses.');
    expect(overwritten).toEqual([]);
  });

  it('takes Alex’s text where both changed, and names the place', () => {
    const saved = resume();
    const local = { ...resume(), summary: 'Nurse who loves nights' };
    local.work[1]!.highlights[0] = 'Helped 30 people on the ward.';
    const incoming = { ...resume(), summary: 'Night nurse.' };
    const { doc, overwritten } = merge(local, saved, incoming);
    expect(doc.summary).toBe('Night nurse.');
    expect(doc.work[1]!.highlights[0]).toBe('Helped 30 people on the ward.');
    expect(overwritten).toEqual(['summary']);
    expect(pathOfKey('summary')).toEqual({ section: 'summary' });
  });

  it('keeps an added bullet in an entry Alex left alone, and Alex’s change in another', () => {
    const saved = resume();
    const local = resume();
    local.work[1]!.highlights.push('Kept the supply room in order.');
    const incoming = resume();
    incoming.work[0]!.highlights[0] = 'Cared for twenty patients each night.';
    const { doc, overwritten } = merge(local, saved, incoming);
    expect(doc.work[0]!.highlights[0]).toBe('Cared for twenty patients each night.');
    expect(doc.work[1]!.highlights).toEqual([
      'Helped on the ward.',
      'Kept the supply room in order.',
    ]);
    expect(overwritten).toEqual([]);
  });

  it('never writes typing into a line Alex moved: the line is overwritten', () => {
    const saved = resume();
    const local = resume();
    local.work[0]!.highlights[0] = 'Cared for 22 patients a night.';
    const incoming = resume();
    incoming.work[0]!.highlights.reverse();
    const { doc, overwritten } = merge(local, saved, incoming);
    expect(doc.work[0]!.highlights).toEqual(incoming.work[0]!.highlights);
    expect(overwritten).toEqual(['work.0.0']);
    expect(pathOfKey('work.0.0')).toEqual({ section: 'work', item: 0, line: 0 });
  });

  it('keeps a typed location (an entry field) when Alex changed only its lines', () => {
    const saved = resume();
    const local = resume();
    local.work[0]!.location = 'Atlanta';
    const incoming = resume();
    incoming.work[0]!.highlights[1] = 'Trained new nurses on night care.';
    const { doc, overwritten } = merge(local, saved, incoming);
    expect(doc.work[0]).toMatchObject({
      location: 'Atlanta',
      highlights: ['Cared for 20 patients a night.', 'Trained new nurses on night care.'],
    });
    expect(overwritten).toEqual([]);
  });

  it('merges letters by part', () => {
    const saved: Letter = {
      greeting: 'Dear team,',
      paragraphs: ['One.', 'Two.'],
      closing: 'Sincerely,',
    };
    const local: Letter = { ...saved, paragraphs: ['One.', 'Two, typed.'], closing: 'Best,' };
    const incoming: Letter = {
      ...saved,
      paragraphs: ['One, by Alex.', 'Two.'],
      closing: 'Warmly,',
    };
    const { doc, overwritten } = mergeIncoming(local, saved, incoming, dirtyKeys(saved, local));
    expect(doc).toEqual({
      greeting: 'Dear team,',
      paragraphs: ['One, by Alex.', 'Two, typed.'],
      closing: 'Warmly,',
    });
    expect(overwritten).toEqual(['closing']);
    expect(pathOfKey('closing')).toEqual({ section: 'letter', item: -2 });
  });

  it('never writes typing into a line a bullet was inserted before: the list is overwritten', () => {
    const saved = resume();
    const local = resume();
    local.work[0]!.highlights[1] = 'Trained 6 new nurses.';
    const incoming = resume();
    incoming.work[0]!.highlights.unshift('Led a team of five.');
    const { doc, overwritten } = merge(local, saved, incoming);
    expect(doc.work[0]!.highlights).toEqual(incoming.work[0]!.highlights);
    expect(overwritten).toEqual(['work.0.1']);
  });

  it('takes every change of stacked edits when merged on the version the form held', () => {
    // The form held v4; v5 changed the summary, v6 a bullet; the person typed in another entry.
    const v4 = resume();
    const v6 = { ...resume(), summary: 'Night nurse.' };
    v6.work[0]!.highlights[0] = 'Cared for twenty patients each night.';
    const local = resume();
    local.work[1]!.highlights[0] = 'Helped 30 people on the ward.';
    const { doc, overwritten } = merge(local, v4, v6);
    expect(doc.summary).toBe('Night nurse.');
    expect(doc.work[0]!.highlights[0]).toBe('Cared for twenty patients each night.');
    expect(doc.work[1]!.highlights[0]).toBe('Helped 30 people on the ward.');
    expect(overwritten).toEqual([]);
    // With nothing typed, nothing is dirty: the newest is taken as it is.
    expect(dirtyKeys(v4, resume()).size).toBe(0);
  });

  it('finds nothing dirty when nothing was typed', () => {
    expect(dirtyKeys(resume(), resume()).size).toBe(0);
  });
});
