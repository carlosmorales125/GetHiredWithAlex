import { describe, expect, it } from 'vitest';
import { documentFileName, folderName, safeName } from '../../src/main/documents/file-names';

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
    const long = safeName(['😀'.repeat(200)]);
    expect([...long]).toHaveLength(80);
    expect(long).toBe('😀'.repeat(80));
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
});
