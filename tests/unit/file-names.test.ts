import { describe, expect, it } from 'vitest';
import {
  documentFileName,
  folderName,
  safeName,
  uniqueFileName,
} from '../../src/main/documents/file-names';

describe('safeName', () => {
  it('keeps letters of any script, and joins words with underscores', () => {
    expect(safeName(['Ana María', 'Resume', 'Café Olé'])).toBe('Ana_María_Resume_Café_Olé');
    expect(safeName(['محمد علي', 'سيرة'])).toBe('محمد_علي_سيرة');
    expect(safeName(['王小明', '简历'])).toBe('王小明_简历');
  });

  it('takes out characters Windows, macOS or Linux refuse in a name', () => {
    expect(safeName(['A<b>c:d"e/f\\g|h?i*j', 'k\u0000l\u001fm'])).toBe('Abcdefghij_klm');
  });

  it('never ends with a dot or a space, nor starts with a dot', () => {
    expect(safeName(['...hidden', 'end. . '])).toBe('hidden_end');
  });

  it('never gives a name Windows keeps for devices', () => {
    for (const name of ['CON', 'prn', 'Aux', 'NUL', 'COM1', 'lpt9', 'COM¹']) {
      expect(safeName([name]), name).toBe(`_${name}`);
    }
    expect(safeName(['CONSOLE'])).toBe('CONSOLE');
    // Windows keeps the name with any extension too.
    expect(safeName(['aux.txt'])).toBe('_aux.txt');
  });

  it('stays short enough for every file system, without cutting a letter in half', () => {
    expect(safeName(['a'.repeat(200)])).toBe('a'.repeat(80));
    // Linux counts bytes, and takes 255 of them.
    expect(safeName(['😀'.repeat(200)])).toBe('😀'.repeat(50));
    const hindi = safeName(['क्षेत्रीय '.repeat(40)]);
    expect(Buffer.byteLength(hindi)).toBeLessThanOrEqual(200);
    expect('क्षेत्रीय_'.repeat(40).startsWith(hindi)).toBe(true);
  });

  it('falls back when nothing is left', () => {
    expect(safeName(['***', '  '])).toBe('');
  });
});

describe('documentFileName', () => {
  it('names the file after the person, the document and the company', () => {
    expect(
      documentFileName(
        { name: 'Ana María López', document: 'Resume', company: 'Acme, Inc.' },
        'pdf',
      ),
    ).toBe('Ana_María_López_Resume_Acme,_Inc.pdf');
    expect(documentFileName({ name: '', document: 'Cover letter', company: '' }, 'docx')).toBe(
      'Cover_letter.docx',
    );
  });

  it('gives a device name a safe one, also with an extension', () => {
    expect(documentFileName({ name: 'CON', document: '', company: '' }, 'pdf')).toBe('_CON.pdf');
  });
});

describe('folderName', () => {
  it('names each application its own folder, kept apart by a short id', () => {
    expect(
      folderName({
        company: 'Acme',
        title: 'Night Nurse',
        id: 'a1b2c3d4-0000-4000-8000-000000000000',
      }),
    ).toBe('Acme_Night_Nurse_a1b2c3d4');
    expect(folderName({ company: '', title: '', id: 'a1b2c3d4-0000-4000-8000-000000000000' })).toBe(
      'a1b2c3d4',
    );
  });

  it('keeps the id of a long name, so two such jobs never share a folder', () => {
    const job = {
      company: 'Massachusetts General Hospital',
      title: 'Senior Registered Nurse, Cardiac Intensive Care Unit (Night Shift)',
    };
    const first = folderName({ ...job, id: 'a1b2c3d4-0000-4000-8000-000000000000' });
    expect(first).toMatch(/^Massachusetts_General_Hospital_.*_a1b2c3d4$/);
    expect(first.length).toBeLessThanOrEqual(80);
    expect(folderName({ ...job, id: 'e5f6a7b8-0000-4000-8000-000000000000' })).not.toBe(first);
  });
});

describe('uniqueFileName', () => {
  const words = { name: 'Ana López', document: 'Resume', company: 'Acme' };
  const graphemes = (text: string) => [...new Intl.Segmenter().segment(text)].length;

  it('is the plain name while nothing else has it', () => {
    expect(uniqueFileName(words, 'pdf', 'resume', () => false)).toBe('Ana_López_Resume_Acme.pdf');
  });

  it("adds the document's kind, then a number, without case mattering", () => {
    const taken = new Set(['ana_lópez_resume_acme.pdf', 'ana_lópez_resume_acme_rirekisho.pdf']);
    const has = (name: string) => taken.has(name.toLowerCase());
    expect(uniqueFileName(words, 'pdf', 'rirekisho', has)).toBe(
      'Ana_López_Resume_Acme_rirekisho_2.pdf',
    );
  });

  it('keeps the part that tells files apart when a long name is cut', () => {
    const long = { name: 'やまだはなこ'.repeat(30), document: '履歴書', company: 'Acme' };
    const first = uniqueFileName(long, 'docx', 'resume', () => false);
    const second = uniqueFileName(long, 'docx', 'rirekisho', (name) => name === first);
    expect(second).not.toBe(first);
    expect(second.endsWith('_rirekisho.docx')).toBe(true);
    expect(graphemes(second.replace(/\.docx$/, ''))).toBeLessThanOrEqual(80);
  });

  it('gives up after a fixed number of tries instead of looping or overwriting', () => {
    expect(() => uniqueFileName(words, 'pdf', 'resume', () => true)).toThrow();
  });
});
