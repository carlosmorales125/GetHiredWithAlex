import { describe, expect, it } from 'vitest';
import {
  letterSchema,
  tailoredResumeSchema,
  type Letter,
  type TailoredResume,
} from '../../src/shared/application';
import {
  applyEdits,
  diffDocuments,
  documentEditSchema,
  type DocumentEdit,
} from '../../src/shared/document-edits';

const resume = (): TailoredResume =>
  tailoredResumeSchema.parse({
    summary: 'Engineer.',
    work: [
      { company: 'Acme', position: 'Dev', highlights: ['Built A', 'Built B'] },
      { company: 'Beta', position: 'Lead', highlights: ['Led X', 'Led Y', 'Led Z'] },
    ],
    certifications: [
      { name: 'One', issuer: 'I', date: '2020' },
      { name: 'Two', issuer: 'I', date: '2021' },
      { name: 'Three', issuer: 'I', date: '2022' },
    ],
  });
const letter = (): Letter =>
  letterSchema.parse({
    greeting: 'Dear team,',
    paragraphs: ['P0', 'P1', 'P2'],
    closing: 'Regards,',
  });

const ok = <D>(r: { ok: boolean; doc?: D }): D => {
  expect(r.ok).toBe(true);
  return r.doc as D;
};

describe('applyEdits', () => {
  it('replace_text on the summary changes only the summary', () => {
    const before = resume();
    const doc = ok(
      applyEdits('resume', before, [
        { op: 'replace_text', path: { section: 'summary' }, text: 'New.' },
      ]),
    );
    expect(doc.summary).toBe('New.');
    expect({ ...doc, summary: '' }).toStrictEqual({ ...before, summary: '' });
  });

  it('rewrite_bullet changes one line', () => {
    const doc = ok(
      applyEdits('resume', resume(), [
        { op: 'rewrite_bullet', path: { section: 'work', item: 1, line: 0 }, text: 'Led X well' },
      ]),
    );
    expect(doc.work[1]!.highlights).toStrictEqual(['Led X well', 'Led Y', 'Led Z']);
    expect(doc.work[0]!.highlights).toStrictEqual(['Built A', 'Built B']);
  });

  it('reorder rejects a non-permutation and applies a permutation', () => {
    expect(
      applyEdits('resume', resume(), [{ op: 'reorder', section: 'work', order: [0, 0] }]),
    ).toStrictEqual({
      ok: false,
      reason: 'not_permutation',
    });
    expect(
      applyEdits('resume', resume(), [{ op: 'reorder', section: 'work', order: [0] }]),
    ).toMatchObject({
      reason: 'not_permutation',
    });
    const doc = ok(
      applyEdits('resume', resume(), [{ op: 'reorder', section: 'work', order: [1, 0] }]),
    );
    expect(doc.work.map((w) => w.company)).toStrictEqual(['Beta', 'Acme']);
  });

  it('moves certifications[2] to 0', () => {
    const doc = ok(
      applyEdits('resume', resume(), [
        { op: 'move', path: { section: 'certifications', item: 2 }, to: 0 },
      ]),
    );
    expect(doc.certifications.map((c) => c.name)).toStrictEqual(['Three', 'One', 'Two']);
    expect(
      applyEdits('resume', resume(), [
        { op: 'move', path: { section: 'certifications', item: 2 }, to: 3 },
      ]),
    ).toMatchObject({ reason: 'bad_path' });
  });

  it('removes a letter paragraph but never the last, greeting or closing', () => {
    const doc = ok(
      applyEdits('letter', letter(), [{ op: 'remove', path: { section: 'letter', item: 1 } }]),
    );
    expect(doc.paragraphs).toStrictEqual(['P0', 'P2']);
    for (const item of [-1, -2]) {
      expect(
        applyEdits('letter', letter(), [{ op: 'remove', path: { section: 'letter', item } }]),
      ).toMatchObject({ reason: 'bad_path' });
    }
    const one = { ...letter(), paragraphs: ['only'] };
    expect(
      applyEdits('letter', one, [{ op: 'remove', path: { section: 'letter', item: 0 } }]),
    ).toMatchObject({ reason: 'bad_path' });
  });

  it('edits the greeting and closing', () => {
    const doc = ok(
      applyEdits('letter', letter(), [
        { op: 'replace_text', path: { section: 'letter', item: -1 }, text: 'Hello,' },
        { op: 'replace_text', path: { section: 'letter', item: -2 }, text: 'Best,' },
      ]),
    );
    expect([doc.greeting, doc.closing]).toStrictEqual(['Hello,', 'Best,']);
  });

  it('never writes employers, titles, schools or dates', () => {
    for (const path of [
      { section: 'work' as const, item: 0 },
      { section: 'education' as const, item: 0 },
      { section: 'certifications' as const, item: 0, line: 0 },
    ]) {
      expect(
        applyEdits('resume', resume(), [{ op: 'replace_text', path, text: 'X' }]),
      ).toStrictEqual({ ok: false, reason: 'bad_path' });
    }
    expect(
      applyEdits('resume', resume(), [
        { op: 'rewrite_bullet', path: { section: 'summary' }, text: 'X' },
      ]),
    ).toMatchObject({ reason: 'bad_path' });
  });

  it('empty edits and a wrong kind fail', () => {
    expect(applyEdits('resume', resume(), [])).toStrictEqual({ ok: false, reason: 'empty' });
    expect(
      applyEdits('letter', letter(), [
        { op: 'replace_text', path: { section: 'summary' }, text: 'x' },
      ]),
    ).toMatchObject({ reason: 'bad_path' });
  });

  it('returns user stated paths and records a tone without changing text', () => {
    const r = applyEdits('resume', resume(), [
      { op: 'set_tone', tone: 'warmer' },
      { op: 'replace_text', path: { section: 'summary' }, text: 'Mine.', userStated: true },
      { op: 'rewrite_bullet', path: { section: 'work', item: 0, line: 1 }, text: 'Not stated' },
    ]);
    expect(r).toMatchObject({ ok: true, stated: [{ section: 'summary' }] });
  });

  it('never mutates its input, also on failure', () => {
    const r = resume();
    const copy = structuredClone(r);
    applyEdits('resume', r, [
      { op: 'replace_text', path: { section: 'summary' }, text: 'New.' },
      { op: 'remove', path: { section: 'work', item: 9 } },
    ]);
    applyEdits('resume', r, [{ op: 'reorder', section: 'work', order: [1, 0] }]);
    expect(r).toStrictEqual(copy);
  });

  it('is described by a zod schema', () => {
    const edit: DocumentEdit = { op: 'move', path: { section: 'work', item: 0 }, to: 1 };
    expect(documentEditSchema.parse(edit)).toStrictEqual(edit);
    expect(documentEditSchema.safeParse({ op: 'set_tone', tone: 'rude' }).success).toBe(false);
    expect(documentEditSchema.safeParse({ op: 'submit' }).success).toBe(false);
  });
});

describe('diffDocuments', () => {
  it('is empty for identical documents', () => {
    expect(diffDocuments('resume', resume(), resume())).toStrictEqual([]);
    expect(diffDocuments('letter', letter(), letter())).toStrictEqual([]);
  });

  it('reports a changed summary exactly', () => {
    const after = ok(
      applyEdits('resume', resume(), [
        { op: 'replace_text', path: { section: 'summary' }, text: 'New.' },
      ]),
    );
    expect(diffDocuments('resume', resume(), after)).toStrictEqual([
      { path: { section: 'summary' }, change: 'changed', before: 'Engineer.', after: 'New.' },
    ]);
  });

  it('reports a rewritten bullet as changed', () => {
    const after = ok(
      applyEdits('resume', resume(), [
        { op: 'rewrite_bullet', path: { section: 'work', item: 1, line: 0 }, text: 'Z' },
      ]),
    );
    expect(diffDocuments('resume', resume(), after)).toStrictEqual([
      {
        path: { section: 'work', item: 1, line: 0 },
        change: 'changed',
        before: 'Led X',
        after: 'Z',
      },
    ]);
  });

  it('reports one moved entry, and a moved bullet', () => {
    const after = ok(
      applyEdits('resume', resume(), [
        { op: 'move', path: { section: 'certifications', item: 2 }, to: 0 },
      ]),
    );
    const changes = diffDocuments('resume', resume(), after);
    expect(changes).toHaveLength(1);
    expect(changes[0]).toMatchObject({
      path: { section: 'certifications', item: 0 },
      change: 'moved',
    });
    const b = ok(
      applyEdits('resume', resume(), [
        { op: 'move', path: { section: 'work', item: 1, line: 2 }, to: 0 },
      ]),
    );
    expect(diffDocuments('resume', resume(), b)).toStrictEqual([
      {
        path: { section: 'work', item: 1, line: 0 },
        change: 'moved',
        before: 'Led Z',
        after: 'Led Z',
      },
    ]);
  });

  it('reports removed and added entries in reading order', () => {
    const removed = ok(
      applyEdits('letter', letter(), [{ op: 'remove', path: { section: 'letter', item: 1 } }]),
    );
    expect(diffDocuments('letter', letter(), removed)).toStrictEqual([
      { path: { section: 'letter', item: 1 }, change: 'removed', before: 'P1', after: null },
    ]);
    expect(diffDocuments('letter', removed, letter())).toStrictEqual([
      { path: { section: 'letter', item: 1 }, change: 'added', before: null, after: 'P1' },
    ]);
    const gone = ok(
      applyEdits('resume', resume(), [
        { op: 'remove', path: { section: 'work', item: 0, line: 0 } },
      ]),
    );
    expect(diffDocuments('resume', resume(), gone)).toStrictEqual([
      {
        path: { section: 'work', item: 0, line: 0 },
        change: 'removed',
        before: 'Built A',
        after: null,
      },
    ]);
  });

  it('orders changes as the document reads', () => {
    const after = ok(
      applyEdits('letter', letter(), [
        { op: 'replace_text', path: { section: 'letter', item: -2 }, text: 'Bye,' },
        { op: 'replace_text', path: { section: 'letter', item: 2 }, text: 'Q' },
        { op: 'replace_text', path: { section: 'letter', item: -1 }, text: 'Hi,' },
      ]),
    );
    expect(diffDocuments('letter', letter(), after).map((c) => c.path.item)).toStrictEqual([
      -1, 2, -2,
    ]);
  });

  it('reads a reorder of entries as moves, not changes', () => {
    const after = ok(
      applyEdits('resume', resume(), [{ op: 'reorder', section: 'work', order: [1, 0] }]),
    );
    const changes = diffDocuments('resume', resume(), after);
    expect(changes.every((c) => c.change === 'moved')).toBe(true);
    expect(changes.length).toBeGreaterThan(0);
  });
});
