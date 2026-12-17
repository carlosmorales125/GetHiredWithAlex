import type { LetterLayout } from '@shared/letters';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Letter, TailoredResume } from '@shared/application';
import type { ResumeSpot } from '@shared/countries/resume';
import { LANGUAGES } from '@shared/languages';
import {
  letterBlocks,
  resumeBlocks,
  textOf,
  type Contact,
  type DocumentWords,
} from '../templates/blocks';
import { documentDocx } from '../templates/docx';
import { documentHtml, type Template } from '../templates/html';
import { documentFileName, folderName } from './file-names';

export type DocumentKind = 'resume' | 'letter';
export type FileFormat = 'pdf' | 'docx';
export interface ExportedFile {
  kind: DocumentKind;
  format: FileFormat;
  path: string;
}

export interface ExportInput {
  /** The application's id, which keeps its folder apart. */
  id: string;
  job: { title: string; company: string };
  /** The user's own details, which no model has seen. */
  contact: Contact;
  resume: TailoredResume;
  letter: Letter;
  language: string;
  template: Template;
  pageSize: 'A4' | 'Letter';
  /** The margins and text size of the user's own letters, for the cover letter. */
  letterLayout?: LetterLayout | null;
  /** What the job's country expects on a resume and Alex never keeps, left empty for the person. */
  spots?: readonly ResumeSpot[];
}

export interface ExportOptions {
  /** Where every application's folder goes. */
  folder: string;
  words: (language: string) => Promise<DocumentWords>;
  fontCss: (text: string, language: string) => Promise<string>;
  printPdf: (html: string, path: string) => Promise<void>;
}

/**
 * Writes the approved resume and cover letter as PDF and Word files, in the application's own
 * folder. Files from an earlier export are replaced.
 */
export async function exportDocuments(
  input: ExportInput,
  options: ExportOptions,
): Promise<{ folder: string; files: ExportedFile[] }> {
  const words = await options.words(input.language);
  const dir = LANGUAGES.find(({ code }) => code === input.language)?.dir ?? 'ltr';
  const folder = join(options.folder, folderName({ ...input.job, id: input.id }));
  await mkdir(folder, { recursive: true });

  const documents = [
    {
      kind: 'resume',
      document: words.resume,
      blocks: resumeBlocks(input.resume, input.contact, words, input.spots ?? []),
    },
    {
      kind: 'letter',
      document: words.coverLetter,
      blocks: letterBlocks(input.letter, input.contact, words),
    },
  ] as const;
  const files: ExportedFile[] = [];
  for (const { kind, document, blocks } of documents) {
    const naming = { name: input.contact.name, document, company: input.job.company };
    const page = {
      language: input.language,
      dir,
      title: [input.contact.name.trim(), document].filter(Boolean).join(' – '),
      template: input.template,
      pageSize: input.pageSize,
      kind,
      layout: kind === 'letter' ? (input.letterLayout ?? null) : null,
    };
    const pdf = join(folder, documentFileName(naming, 'pdf'));
    const fontCss = await options.fontCss(textOf(blocks).join('\n'), input.language);
    await options.printPdf(documentHtml(blocks, { ...page, fontCss }), pdf);
    files.push({ kind, format: 'pdf', path: pdf });
    const docx = join(folder, documentFileName(naming, 'docx'));
    await writeFile(docx, await documentDocx(blocks, page));
    files.push({ kind, format: 'docx', path: docx });
  }
  return { folder, files };
}
