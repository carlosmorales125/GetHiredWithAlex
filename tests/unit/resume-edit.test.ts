import { describe, expect, it } from 'vitest';
import { emptyResume } from '@shared/resume';
import { insertAt, moveItem, newEntry, removeAt, toSave } from '@/lib/resume-edit';

describe('editing lists', () => {
  it('moves an item, and leaves the others in order', () => {
    expect(moveItem(['a', 'b', 'c'], 0, 1)).toEqual(['b', 'a', 'c']);
    expect(moveItem(['a', 'b', 'c'], 2, -1)).toEqual(['a', 'c', 'b']);
  });
  it('changes nothing at the ends', () => {
    expect(moveItem(['a', 'b'], 0, -1)).toEqual(['a', 'b']);
    expect(moveItem(['a', 'b'], 1, 1)).toEqual(['a', 'b']);
  });
  it('puts a removed item back where it was', () => {
    const items = ['a', 'b', 'c'];
    expect(insertAt(removeAt(items, 1), 1, 'b')).toEqual(items);
  });
});

describe('what gets saved', () => {
  it('leaves out empty lines and entries, and keeps the rest', () => {
    const resume = emptyResume();
    resume.basics.links = ['https://example.com', ''];
    resume.work = [
      { ...newEntry('work'), company: 'Riverbend', highlights: ['Taught', '  ', ''] },
      newEntry('work'),
    ];
    resume.skills = [{ name: 'Tools', keywords: ['Epic', ''] }];
    const saved = toSave(resume);
    expect(saved.basics.links).toEqual(['https://example.com']);
    expect(saved.work).toEqual([
      { ...newEntry('work'), company: 'Riverbend', highlights: ['Taught'] },
    ]);
    expect(saved.skills).toEqual([{ name: 'Tools', keywords: ['Epic'] }]);
  });
});
