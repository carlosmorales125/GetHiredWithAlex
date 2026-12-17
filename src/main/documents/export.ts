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
import {
  RIREKISHO_LABELS,
  rirekishoDocx,
  rirekishoHtml,
  rirekishoOf,
  rirekishoText,
  type RirekishoPerson,
} from '../templates/rirekisho';
import { documentFileName, folderName } from './file-names';

export type DocumentKind = 'resume' | 'letter' | 'rirekisho';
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
  /** For a job in Japan: the person on the Japanese resume form (履歴書), written beside the others. */
  rirekisho?: RirekishoPerson | null;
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
  /**
   * A file name no other file of this export has, even where two documents share a word (the
   * Japanese for "resume" is 履歴書): the document's kind is added until it is unique. Compared
   * without case, as Windows and macOS do.
   */
  const nameFor = (
    kind: DocumentKind,
    naming: { name: string; document: string; company: string },
    extension: FileFormat,
  ) => {
    const taken = (path: string) =>
      files.some((file) => file.path.toLowerCase() === path.toLowerCase());
    let path = join(folder, documentFileName(naming, extension));
    for (let tries = 1; taken(path); tries++) {
      const document = [naming.document, ...Array<string>(tries).fill(kind)].join(' ');
      path = join(folder, documentFileName({ ...naming, document }, extension));
    }
    return path;
  };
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
    const pdf = nameFor(kind, naming, 'pdf');
    const fontCss = await options.fontCss(textOf(blocks).join('\n'), input.language);
    await options.printPdf(documentHtml(blocks, { ...page, fontCss }), pdf);
    files.push({ kind, format: 'pdf', path: pdf });
    const docx = nameFor(kind, naming, 'docx');
    await writeFile(docx, await documentDocx(blocks, page));
    files.push({ kind, format: 'docx', path: docx });
  }
  if (input.rirekisho) {
    // Filled in code only, from the approved documents and the person's own details.
    const form = rirekishoOf({
      resume: input.resume,
      letter: input.letter,
      person: input.rirekisho,
      today: new Date(),
    });
    const name = input.rirekisho.name.trim() || input.contact.name.trim();
    const document = RIREKISHO_LABELS.document;
    // A file-name word of its own: the Japanese resume is also called 履歴書.
    const naming = { name, document: RIREKISHO_LABELS.fileName, company: input.job.company };
    const title = [name, document].filter(Boolean).join(' – ');
    const pdf = nameFor('rirekisho', naming, 'pdf');
    const fontCss = await options.fontCss(rirekishoText(form), 'ja');
    await options.printPdf(rirekishoHtml(form, { fontCss, title }), pdf);
    files.push({ kind: 'rirekisho', format: 'pdf', path: pdf });
    const docx = nameFor('rirekisho', naming, 'docx');
    await writeFile(docx, await rirekishoDocx(form, { title }));
    files.push({ kind: 'rirekisho', format: 'docx', path: docx });
  }
  return { folder, files };
}
