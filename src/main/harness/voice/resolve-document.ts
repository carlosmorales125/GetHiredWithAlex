import type { TailoredResume } from '@shared/application';
import type { CommandContext } from '@shared/command-context';
import type { Command } from '@shared/commands';
import { entryNameOf } from '@shared/document-changes';
import {
  LETTER_PARTS,
  RESUME_PARTS,
  type DocumentKind,
  type DocumentPart,
} from '@shared/document-edits';
import type { Reply } from '@shared/replies';
import { SECTIONS, type SectionName } from '@shared/resume';
import { foldArabic } from '../../fill/field-labels';

/** The document and part a person last changed by request, for one application. */
export interface LastEditedDocument {
  applicationId: string;
  kind: DocumentKind;
  section: DocumentPart | null;
}

export type ResolvedDocument =
  | { ok: true; applicationId: string; kind: DocumentKind; section: DocumentPart | null }
  | { ok: false; reply: Reply };

/** Commands that can only mean the cover letter. */
const LETTER_ONLY: ReadonlySet<Command['name']> = new Set([
  'change_tone',
  'change_length',
  'switch_letter_style',
]);

/** Other words a person (or a model) may use for a part, folded. */
const ALIASES: Record<string, DocumentPart> = {
  profile: 'summary',
  about: 'summary',
  'about me': 'summary',
  'professional summary': 'summary',
  experience: 'work',
  'work experience': 'work',
  'work history': 'work',
  employment: 'work',
  jobs: 'work',
  skill: 'skills',
  project: 'projects',
  certification: 'certifications',
  certificates: 'certifications',
  certificate: 'certifications',
  award: 'awards',
  language: 'languages',
  salutation: 'greeting',
  opening: 'greeting',
  body: 'paragraphs',
  paragraph: 'paragraphs',
  'sign off': 'closing',
  signature: 'closing',
  'closing line': 'closing',
};

const fold = (text: string) =>
  text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
    .replace(/^(?:the|my) /, '')
    .replace(/ section$/, '')
    .trim();

/**
 * Names of a whole document ("the letter", "my resume"), in every language Alex speaks: a model may
 * pass the person's own words as a section. Each with the ways people say it, folded as `fold`
 * folds (it drops a leading English "the" or "my").
 */
const DOCUMENT_NAMES: Record<DocumentKind, readonly string[]> = {
  letter: [
    'letter',
    'cover letter',
    // zh-Hans, ja
    '求职信',
    '我的求职信',
    'カバーレター',
    '送付状',
    // hi, mr, bn, ur, te
    'कवर लेटर',
    'मेरा कवर लेटर',
    'कव्हर लेटर',
    'माझे कव्हर लेटर',
    'কভার লেটার',
    'আমার কভার লেটার',
    'کور لیٹر',
    'میرا کور لیٹر',
    'కవర్ లెటర్',
    'నా కవర్ లెటర్',
    // es, pt-BR, pt-PT
    'carta',
    'la carta',
    'mi carta',
    'carta de presentación',
    'la carta de presentación',
    'mi carta de presentación',
    'a carta',
    'minha carta',
    'a minha carta',
    'carta de apresentação',
    'a carta de apresentação',
    'minha carta de apresentação',
    'a minha carta de apresentação',
    // fr
    'lettre',
    'la lettre',
    'ma lettre',
    'lettre de motivation',
    'la lettre de motivation',
    'ma lettre de motivation',
    // de
    'anschreiben',
    'das anschreiben',
    'dem anschreiben',
    'mein anschreiben',
    'meinem anschreiben',
    // ru
    'письмо',
    'сопроводительное письмо',
    'моё сопроводительное письмо',
    // id, vi
    'surat lamaran',
    'surat lamaran saya',
    'thư xin việc',
    'thư xin việc của tôi',
    // ar, arz
    'خطاب التقديم',
    'الخطاب',
    'جواب التقديم',
    'الجواب',
  ],
  resume: [
    'resume',
    'résumé',
    'cv',
    // zh-Hans, ja
    '简历',
    '我的简历',
    '履歴書',
    'レジュメ',
    // hi, mr, bn, ur, te
    'रिज़्यूमे',
    'रिज्यूमे',
    'मेरा रिज़्यूमे',
    'बायोडाटा',
    'रेझ्युमे',
    'माझा रेझ्युमे',
    'জীবনবৃত্তান্ত',
    'আমার জীবনবৃত্তান্ত',
    'সিভি',
    'سی وی',
    'میری سی وی',
    'రెజ్యూమ్',
    'నా రెజ్యూమ్',
    // es, pt-BR, pt-PT, fr, de
    'currículum',
    'el currículum',
    'mi currículum',
    'mi cv',
    'el cv',
    'currículo',
    'o currículo',
    'meu currículo',
    'o meu currículo',
    'o cv',
    'o meu cv',
    'le cv',
    'mon cv',
    'lebenslauf',
    'der lebenslauf',
    'den lebenslauf',
    'dem lebenslauf',
    'mein lebenslauf',
    'meinen lebenslauf',
    'meinem lebenslauf',
    // ru
    'резюме',
    'моё резюме',
    // id, vi
    'cv saya',
    'cv của tôi',
    // ar, arz
    'السيرة الذاتية',
    'سيرتي الذاتية',
    'سي في',
  ],
};

/** The folded names, made once. */
let documentNames: Map<string, DocumentKind> | null = null;

/** The whole document a name means ("the letter", "mi currículum", "简历"), or null. */
export function documentNamed(name: string): DocumentKind | null {
  documentNames ??= new Map(
    (Object.entries(DOCUMENT_NAMES) as [DocumentKind, readonly string[]][]).flatMap(
      ([kind, names]) => names.map((written) => [foldName(written), kind] as const),
    ),
  );
  return documentNames.get(foldName(name)) ?? null;
}

/** A name as document names are compared: `fold`, with ё as е and Arabic letters folded. */
const foldName = (text: string) =>
  foldArabic(
    fold(text)
      .replace(/ё/g, 'е')
      .replace(/[\u064b-\u065f]/g, ''),
  );

/** The part a name means, or null when it names none. */
export function partOf(name: string): DocumentPart | null {
  const folded = fold(name);
  const exact = [...RESUME_PARTS, ...LETTER_PARTS].find((part) => part === folded);
  return exact ?? ALIASES[folded] ?? null;
}

const kindOf = (part: DocumentPart): DocumentKind =>
  (LETTER_PARTS as readonly string[]).includes(part) ? 'letter' : 'resume';

/** A part as the review reported it, if it belongs to that document. */
function focusedPart(kind: DocumentKind, section: string | null): DocumentPart | null {
  const part = section === null ? null : partOf(section);
  return part !== null && kindOf(part) === kind ? part : null;
}

const no = (key: string): ResolvedDocument => ({ ok: false, reply: { key, params: {} } });

/**
 * Which document and part of the open application a request means. In order: what the command
 * names, what the review has focused, then the last document changed by request in that same
 * application. When it could be either document, Alex asks; it never guesses.
 */
export function resolveDocument({
  command,
  context,
  lastEdited,
}: {
  command: Command;
  context: CommandContext;
  lastEdited: LastEditedDocument | null;
}): ResolvedDocument {
  const { applicationId } = context;
  if (applicationId === null) return no('reply.clarify.application');
  const args = command.args as { document?: DocumentKind; section?: string };
  const last = lastEdited?.applicationId === applicationId ? lastEdited : null;

  const named = args.section === undefined ? null : partOf(args.section);
  if (args.section !== undefined && named === null) return no('reply.clarify.section');

  const kind: DocumentKind | null = LETTER_ONLY.has(command.name)
    ? 'letter'
    : (args.document ?? (named ? kindOf(named) : null) ?? context.document ?? last?.kind ?? null);
  if (kind === null) return no('reply.clarify.document');
  if (LETTER_ONLY.has(command.name)) return { ok: true, applicationId, kind, section: null };

  if (named !== null) {
    if (kindOf(named) !== kind) return no('reply.clarify.section');
    return { ok: true, applicationId, kind, section: named };
  }
  const section =
    context.document === kind
      ? focusedPart(kind, context.section)
      : last?.kind === kind
        ? last.section
        : null;
  return { ok: true, applicationId, kind, section };
}

/** An entry of a resume section, by its place in the section (from 0). */
export interface EntryOf {
  section: SectionName;
  item: number;
}

/**
 * The one entry of the resume a name means ("Acme", "the Acme job" aside): its employer, school,
 * project or certification, folded, or the start of it ("Acme" for "Acme Inc."). Null when none or
 * more than one has that name, so Alex asks instead of guessing.
 */
export function entryNamed(resume: TailoredResume, name: string): EntryOf | null {
  const wanted = fold(name);
  if (wanted === '') return null;
  const found: EntryOf[] = [];
  for (const section of SECTIONS) {
    (resume[section] as unknown[]).forEach((entry, item) => {
      const own = fold(entryNameOf(entry));
      if (own !== '' && (own === wanted || own.startsWith(`${wanted} `))) {
        found.push({ section, item });
      }
    });
  }
  return found.length === 1 ? found[0]! : null;
}
