import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';
import { arrangeLines, type TextItem } from '../../src/main/documents/arrange';
import { kindOf } from '../../src/main/documents/kind';
import { readDocument } from '../../src/main/documents/read';

const fixture = (name: string) =>
  new Uint8Array(readFileSync(join('tests/fixtures/resumes', name)));
const bytes = (text: string) => new TextEncoder().encode(text);

describe('readDocument', () => {
  it('keeps dates next to their jobs in a PDF', async () => {
    const text = await readDocument(fixture('nurse.pdf'), 'pdf');
    expect(text).toMatch(/^Maya Okafor\nRegistered Nurse\n/);
    expect(text).toMatch(/Charge Nurse, Emergency Department\tJune 2020 – Present\n/);
    expect(text).toContain('Trained 25 new nurses in sepsis screening.');
  });

  it('reads Word files', async () => {
    const text = await readDocument(fixture('developer.docx'), 'docx');
    expect(text).toMatch(/^Daniel Reyes Soto\nBackend Developer\n/);
    expect(text).toContain('Raised automated test coverage from 35% to 82%.');
  });

  it('reads the page header, lists and hidden links of a Word file', async () => {
    const zip = await JSZip.loadAsync(fixture('developer.docx'));
    const w = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
    zip.file(
      'word/header1.xml',
      `<w:hdr ${w}><w:p><w:r><w:t>Dana &amp; Co</w:t></w:r><w:r><w:tab/><w:t>dana@example.com</w:t></w:r></w:p></w:hdr>`,
    );
    const text = await readDocument(await zip.generateAsync({ type: 'uint8array' }), 'docx');
    expect(text).toMatch(/^Dana & Co\tdana@example.com\nDaniel Reyes Soto\n/);
  });

  it.each([
    ['UTF-8', bytes('﻿Lucía\r\nMadrid')],
    ['UTF-16', new Uint8Array(Buffer.from('﻿Lucía\r\nMadrid', 'utf16le'))],
    ['Windows-1252', new Uint8Array(Buffer.from('Lucía\r\nMadrid', 'latin1'))],
  ])('reads plain text in %s', async (_name, data) => {
    expect(await readDocument(data, 'text')).toBe('Lucía\nMadrid');
  });

  it.each([
    ['damaged', bytes('%PDF-1.7 nothing here'), 'pdf'],
    ['damaged', bytes('PK nothing here'), 'docx'],
    ['no_text', bytes(' \n '), 'text'],
    ['too_long', bytes('word '.repeat(20_000)), 'text'],
  ] as const)('says when a file is %s', async (problem, data, kind) => {
    await expect(readDocument(data, kind)).rejects.toMatchObject({ problem });
  });
});

describe('kindOf', () => {
  it.each([
    ['resume.pdf', '%PDF-1.4', 'pdf'],
    ['no-extension', '%PDF-1.4', 'pdf'],
    ['cv.DOCX', 'PK\u0003\u0004', 'docx'],
    ['cv.txt', 'Jane', 'text'],
    ['cv.md', '# Jane', 'text'],
    ['old.doc', 'ÐÏ', null],
    ['cv.pages', 'PK\u0003\u0004', null],
    ['photo.txt', 'a\0b\0\0\0', null],
  ])('%s is %s → %s', (name, start, kind) => {
    expect(kindOf(name, new Uint8Array(Buffer.from(start, 'latin1')))).toBe(kind);
  });
});

describe('arrangeLines', () => {
  const at = (x: number, y: number, text: string, dir = 'ltr'): TextItem => ({
    text,
    x,
    y,
    width: text.length * 5,
    size: 10,
    dir,
  });

  it('joins pieces of a word and separates words', () => {
    expect(arrangeLines([at(0, 700, 'Hel'), at(15, 700, 'lo'), at(29, 700.4, 'there')])).toEqual([
      'Hello there',
    ]);
  });

  it('reads two columns one after the other', () => {
    const items = [at(0, 800, 'Jane Doe')];
    for (let row = 0; row < 12; row++) {
      items.push(at(0, 760 - row * 14, `left text ${row}`));
      items.push(at(300, 758 - row * 14, `right text ${row}`));
    }
    const lines = arrangeLines(items);
    expect(lines[0]).toBe('Jane Doe');
    expect(lines.slice(1, 13).every((line) => line.startsWith('left'))).toBe(true);
    expect(lines.slice(13).every((line) => line.startsWith('right'))).toBe(true);
  });

  it('keeps a column of dates with its jobs', () => {
    const items: TextItem[] = [];
    for (let row = 0; row < 12; row++) {
      items.push(at(0, 760 - row * 14, `20${10 + row} – 20${11 + row}`));
      items.push(at(120, 760 - row * 14, `Job number ${row} at a company`));
    }
    expect(arrangeLines(items)[3]).toBe('2013 – 2014\tJob number 3 at a company');
  });

  it('orders right-to-left lines from the right', () => {
    const line = [at(0, 700, 'القاهرة', 'rtl'), at(200, 700, 'مهندس', 'rtl')];
    expect(arrangeLines(line)).toEqual(['مهندس\tالقاهرة']);
  });
});
