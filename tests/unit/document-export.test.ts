import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, dirname, extname, join } from 'node:path';
import JSZip from 'jszip';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { LANGUAGE_CODES } from '@shared/languages';
import { exportDocuments, writeWhole } from '../../src/main/documents/export';
import { documentWords } from '../../src/main/i18n';
import type { DocumentWords } from '../../src/main/templates/blocks';
import { nurseResume } from '../fixtures/jobs/postings';
import { within } from '../speed';

const words: DocumentWords = {
  resume: 'Resume',
  coverLetter: 'Cover letter',
  section: (name) => name,
  dates: (start, end) => `${start} – ${end}`,
  degree: (degree, field) => `${degree}, ${field}`,
  titleAt: (title, place) => `${title}, ${place}`,
  skillGroup: (name, skills) => `${name}: ${skills}`,
  languageLevel: (language, level) => `${language}: ${level}`,
  list: (items) => items.join(', '),
  date: () => 'December 15, 2026',
  spot: (name) => (name === 'photo' ? 'Photo' : 'Date of birth'),
};

let folder: string;
let pages: { html: string; path: string }[];
beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'alex export '));
  pages = [];
});
afterEach(() => rmSync(folder, { recursive: true, force: true }));

const input = {
  id: 'a1b2c3d4-0000-4000-8000-000000000000',
  job: { title: 'Night Charge Nurse', company: 'Peachtree Valley Hospital' },
  contact: {
    name: 'Maria Santos',
    email: 'maria@example.com',
    phone: '+1 404 555 0100',
    location: 'Atlanta, GA',
    links: [],
  },
  resume: nurseResume.resume,
  letter: {
    greeting: 'Dear Hiring Manager,',
    paragraphs: ['I would like this job.'],
    closing: 'Sincerely,',
  },
  language: 'en',
  template: 'clear' as const,
  pageSize: 'Letter' as const,
};
const person = {
  name: '山田 花子',
  nameReading: 'やまだ はなこ',
  postalCode: '100-0001',
  address: '東京都 千代田区 千代田 1-1',
  addressReading: '',
  phone: '+81 90-1234-5678',
  email: 'hanako@example.com',
};
const options = () => ({
  folder,
  words: () => Promise.resolve(words),
  fontCss: () => Promise.resolve('/* fonts */'),
  printPdf: async (html: string, path: string) => {
    pages.push({ html, path });
    await writeFile(path, 'PDF');
  },
});

describe('writeWhole', () => {
  // Linux and Windows allow 255 bytes (or characters) a name: a temporary name built on a long
  // file name (80 Japanese characters are 240 bytes) would go over, though the file itself fits.
  it('writes under a short temporary name that keeps only the extension', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'alex write '));
    try {
      const path = join(dir, `${'やまだはなこ'.repeat(13)}.pdf`);
      let temporary = '';
      await writeWhole(path, async (at) => {
        temporary = at;
        await writeFile(at, 'x');
      });
      expect(dirname(temporary)).toBe(dir);
      expect(extname(temporary)).toBe('.pdf');
      expect(Buffer.byteLength(basename(temporary))).toBeLessThanOrEqual(64);
      expect(readdirSync(dir)).toEqual([basename(path)]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe('exportDocuments', () => {
  it('writes the resume and the letter as PDF and Word, in a folder of their own', async () => {
    const result = await exportDocuments(input, options());
    const own = join(folder, 'Peachtree_Valley_Hospital_Night_Charge_Nurse_a1b2c3d4');
    expect(result.folder).toBe(own);
    expect(readdirSync(own).sort()).toEqual([
      'Maria_Santos_Cover_letter_Peachtree_Valley_Hospital.docx',
      'Maria_Santos_Cover_letter_Peachtree_Valley_Hospital.pdf',
      'Maria_Santos_Resume_Peachtree_Valley_Hospital.docx',
      'Maria_Santos_Resume_Peachtree_Valley_Hospital.pdf',
    ]);
    expect(result.files.map(({ kind, format }) => `${kind} ${format}`)).toEqual([
      'resume pdf',
      'resume docx',
      'letter pdf',
      'letter docx',
    ]);
  });

  it('signs with the contact details, and titles each document for screen readers', async () => {
    await exportDocuments(input, options());
    const [resume, letter] = pages;
    expect(resume!.html).toContain('<title>Maria Santos – Resume</title>');
    expect(resume!.html).toContain('maria@example.com');
    expect(resume!.html).toContain('/* fonts */');
    expect(letter!.html).toContain('<p class="signature">Maria Santos</p>');
    const zip = await JSZip.loadAsync(
      readFileSync(
        join(folder, readdirSync(folder)[0]!, 'Maria_Santos_Resume_Peachtree_Valley_Hospital.docx'),
      ),
    );
    expect(await zip.file('word/document.xml')!.async('string')).toContain('Maria Santos');
  });

  it('writes Arabic right to left', async () => {
    await exportDocuments({ ...input, language: 'ar' }, options());
    expect(pages[0]!.html).toContain('<html lang="ar" dir="rtl">');
  });

  it("leaves labelled empty spots in the resume, not the letter, where the job's country expects them", async () => {
    await exportDocuments({ ...input, spots: ['photo', 'dateOfBirth'] }, options());
    const [resume, letter] = pages;
    expect(resume!.html).toContain('<div class="spot photo"><span>Photo</span></div>');
    expect(resume!.html).toContain(
      '<p class="spot"><span>Date of birth</span><span class="blank"></span></p>',
    );
    expect(letter!.html).not.toContain('class="spot');
    const zip = await JSZip.loadAsync(
      readFileSync(
        join(folder, readdirSync(folder)[0]!, 'Maria_Santos_Resume_Peachtree_Valley_Hospital.docx'),
      ),
    );
    const xml = await zip.file('word/document.xml')!.async('string');
    expect(xml).toContain('Photo');
    expect(xml).toContain('Date of birth');
  });

  it('leaves no spot unless asked', async () => {
    await exportDocuments(input, options());
    expect(pages[0]!.html).not.toContain('class="spot');
  });

  it('writes the Japanese resume form beside them, for a job in Japan only', async () => {
    const result = await exportDocuments(
      { ...input, contact: { ...input.contact, name: '山田 花子' }, rirekisho: person },
      options(),
    );
    expect(result.files.map(({ kind, format }) => `${kind} ${format}`)).toEqual([
      'resume pdf',
      'resume docx',
      'letter pdf',
      'letter docx',
      'rirekisho pdf',
      'rirekisho docx',
    ]);
    expect(readdirSync(result.folder)).toContain(
      '山田_花子_履歴書_定型_Peachtree_Valley_Hospital.pdf',
    );
    const page = pages[2]!.html;
    expect(page).toContain('<html lang="ja" dir="ltr">');
    expect(page).toContain('<title>山田 花子 – 履歴書</title>');
    expect(page).toContain('/* fonts */');
    // The letter's body, not its greeting.
    expect(page).toContain('I would like this job.');
    expect(page).not.toContain('Dear Hiring Manager');
  });

  // Names long enough that file names are cut before the document's word: every file must still
  // have its own name, and the export must end.
  const NAMES = [
    { name: '山田 花子', company: input.job.company, title: input.job.title },
    { name: '山田 花子', company: 'Acme '.repeat(40), title: 'Engineer '.repeat(40) },
    { name: 'やまだはなこ'.repeat(20), company: '株式会社'.repeat(30), title: input.job.title },
    { name: 'Maria '.repeat(30), company: input.job.company, title: input.job.title },
  ];
  it(
    'gives every file its own name, in every document language, however long',
    async () => {
      for (const { name, company, title } of NAMES) {
        for (const language of LANGUAGE_CODES) {
          const own = mkdtempSync(join(tmpdir(), 'alex export '));
          try {
            const result = await exportDocuments(
              {
                ...input,
                language,
                job: { company, title },
                contact: { ...input.contact, name },
                rirekisho: { ...person, name },
              },
              { ...options(), folder: own, words: documentWords },
            );
            const paths = result.files.map(({ path }) => path.toLowerCase());
            expect(new Set(paths).size, `${language} ${name}`).toBe(6);
            expect(readdirSync(result.folder), language).toHaveLength(6);
          } finally {
            rmSync(own, { recursive: true, force: true });
          }
        }
      }
    },
    within(20_000),
  );

  it('replaces each file whole: a reader during the export gets the old file, never part of the new', async () => {
    const first = await exportDocuments(input, {
      ...options(),
      printPdf: (_html: string, path: string) => writeFile(path, 'OLD PDF'),
    });
    const resume = first.files.find((file) => file.kind === 'resume' && file.format === 'pdf')!;
    const seen: string[] = [];
    await exportDocuments(input, {
      ...options(),
      printPdf: async (_html: string, path: string) => {
        await writeFile(path, 'NEW');
        // An upload reading the file while the export writes it.
        seen.push(readFileSync(resume.path, 'utf8'));
      },
    });
    expect(seen[0]).toBe('OLD PDF');
    expect(readFileSync(resume.path, 'utf8')).toBe('NEW');
    // No half-written file is left behind.
    expect(readdirSync(dirname(resume.path)).filter((name) => name.startsWith('.'))).toEqual([]);
  });

  it('leaves the old file when writing the new one fails', async () => {
    const first = await exportDocuments(input, options());
    const resume = first.files.find((file) => file.kind === 'resume' && file.format === 'pdf')!;
    await expect(
      exportDocuments(input, {
        ...options(),
        printPdf: async (_html: string, path: string) => {
          await writeFile(path, 'HALF');
          throw new Error('The printer went away');
        },
      }),
    ).rejects.toThrow();
    expect(readFileSync(resume.path, 'utf8')).toBe('PDF');
    expect(readdirSync(dirname(resume.path)).filter((name) => name.startsWith('.'))).toEqual([]);
  });

  it('replaces the files when the documents change', async () => {
    await exportDocuments(input, options());
    await exportDocuments({ ...input, letter: { ...input.letter, closing: 'Best,' } }, options());
    expect(readdirSync(join(folder, readdirSync(folder)[0]!))).toHaveLength(4);
    expect(pages[3]!.html).toContain('Best,');
  });
});
