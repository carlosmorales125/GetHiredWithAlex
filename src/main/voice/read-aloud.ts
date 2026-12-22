// What Alex reads aloud of a tailored document: plain sentences, code-made, no model. The text is
// shown in the panel too (V-4), and spoken only while Voice mode and spoken replies are on.

import type { Letter, TailoredResume } from '@shared/application';
import type { DocumentKind, DocumentPart } from '@shared/document-edits';
import type { LanguageCode } from '@shared/languages';
import type { KnownValue } from '@shared/personal';
import { SECTIONS, type SectionName } from '@shared/resume';
import { cutForSpeech, MAX_SPOKEN } from '@shared/tts-plan';
import { hideForModel } from '../harness/guards/private-details';
import type { Contact } from '../templates/blocks';

export interface ReadOptions {
  /** Settings → Voice: read personal details aloud. Off by default. */
  readPersonalDetails: boolean;
  /**
   * Alex speaks with an OpenRouter voice: the header and saved details are never read then,
   * whatever the setting, so none of them goes to OpenRouter (rule 4g).
   */
  cloudVoice: boolean;
  /** The resume's header as its files show it (from Your details), read only when allowed. */
  header: Contact | null;
  /** Values from Your details, said as "a saved detail" unless allowed. */
  known: readonly KnownValue[];
  language: string;
  /** A text in the `voice` namespace: `speech.savedDetail` and the sections' names. */
  words: (key: string) => string;
  /** The most characters read at once. */
  max?: number;
}

export interface Readable {
  text: string;
  /** Longer than `max`: only the first sentences are in `text`. */
  cut: boolean;
  /**
   * Made with personal details allowed (the header, saved details as they are): the voice must
   * check again, right before speaking, that it isn't OpenRouter's.
   */
  personal: boolean;
}

/** Languages whose sentences end with their own stop. */
const STOPS: Partial<Record<string, string>> = {
  ja: '。',
  'zh-Hans': '。',
  hi: '।',
  mr: '।',
  bn: '।',
};
/** A text that already ends a sentence (or a greeting, which ends with a comma). */
const ENDED = /[.!?…,:;。！？।۔؟]["'”’)\]]*$/u;

const sentence = (text: string, language: string): string => {
  const trimmed = text.trim();
  if (!trimmed) return '';
  return ENDED.test(trimmed) ? trimmed : `${trimmed}${STOPS[language] ?? '.'}`;
};

const dates = (start: string, end: string) =>
  [start.trim(), end.trim()].filter(Boolean).join(' – ');

type Entry = Record<string, unknown>;
const field = (entry: Entry, name: string): string =>
  typeof entry[name] === 'string' ? entry[name] : '';
const lines = (entry: Entry, name: string): string[] =>
  Array.isArray(entry[name])
    ? (entry[name] as unknown[]).filter((line) => typeof line === 'string')
    : [];

/** One entry of a resume section, its facts in one sentence and each bullet as its own. */
function entrySentences(section: SectionName, entry: Entry, language: string): string[] {
  const list = (parts: string[]) =>
    new Intl.ListFormat(language, { style: 'short', type: 'unit' }).format(
      parts.map((part) => part.trim()).filter(Boolean),
    );
  const head = (parts: string[]) => sentence(list(parts), language);
  const of = (name: string) => field(entry, name);
  switch (section) {
    case 'work':
      return [
        head([of('position'), of('company'), of('location'), dates(of('start'), of('end'))]),
        ...lines(entry, 'highlights'),
      ];
    case 'education':
      return [
        head([of('degree'), of('field'), of('institution'), dates(of('start'), of('end'))]),
        ...lines(entry, 'details'),
      ];
    case 'skills': {
      const keywords = lines(entry, 'keywords')
        .map((word) => word.trim())
        .filter(Boolean);
      return [
        of('name'),
        keywords.length > 0
          ? new Intl.ListFormat(language, { type: 'conjunction' }).format(keywords)
          : '',
      ];
    }
    case 'projects':
      return [head([of('name'), dates(of('start'), of('end'))]), ...lines(entry, 'highlights')];
    case 'certifications':
      return [head([of('name'), of('issuer'), of('date')])];
    case 'awards':
      return [head([of('title'), of('issuer'), of('date')])];
    case 'languages':
      return [head([of('language'), of('level')])];
    case 'other':
      return [of('title'), ...lines(entry, 'items')];
  }
}

function resumeSentences(
  resume: TailoredResume,
  section: DocumentPart | null,
  item: number | undefined,
  { language, words, header }: ReadOptions & { header: Contact | null },
): string[] {
  const entries = (name: SectionName) => resume[name] as unknown as Entry[];
  const sectionSentences = (name: SectionName, at: number | undefined): string[] => {
    const all = entries(name);
    const chosen = at === undefined ? all : all[at - 1] ? [all[at - 1]!] : [];
    return chosen.flatMap((entry) => entrySentences(name, entry, language));
  };
  if (section === 'summary') return [resume.summary];
  if (section !== null) {
    return (SECTIONS as readonly string[]).includes(section)
      ? sectionSentences(section as SectionName, item)
      : [];
  }
  const top = header
    ? [header.name, header.location, header.email, header.phone, ...header.links]
    : [];
  return [
    ...top,
    resume.summary,
    ...SECTIONS.flatMap((name) => {
      const said = sectionSentences(name, undefined);
      return said.some((one) => one.trim()) ? [words(`section.${name}`), ...said] : [];
    }),
  ];
}

function letterSentences(
  letter: Letter,
  section: DocumentPart | null,
  item: number | undefined,
): string[] {
  const paragraphs = (at: number | undefined) =>
    at === undefined
      ? letter.paragraphs
      : letter.paragraphs[at - 1]
        ? [letter.paragraphs[at - 1]!]
        : [];
  if (section === null) {
    return item === undefined
      ? [letter.greeting, ...letter.paragraphs, letter.closing]
      : paragraphs(item);
  }
  if (section === 'greeting') return [letter.greeting];
  if (section === 'closing') return [letter.closing];
  return section === 'paragraphs' ? paragraphs(item) : [];
}

/**
 * The plain text of a document's part (`section`, and `item` counted from 1: an entry of a resume
 * section or a paragraph of the letter), or of the whole document. Bullets become sentences.
 *
 * Personal details: the resume's header (name and contact lines) is read only when the person
 * allows it, and never to an OpenRouter voice; otherwise saved details and any contact details in
 * the text are said as "a saved detail". Over `max` characters, the text ends at a sentence end.
 */
export function readableText(
  document: TailoredResume | Letter,
  kind: DocumentKind,
  section: DocumentPart | null,
  item: number | undefined,
  options: ReadOptions,
): Readable {
  const personal = options.readPersonalDetails && !options.cloudVoice;
  const said =
    kind === 'resume'
      ? resumeSentences(document as TailoredResume, section, item, {
          ...options,
          header: personal ? options.header : null,
        })
      : letterSentences(document as Letter, section, item);
  const spaced = said
    .map((one) => (kind === 'letter' ? one.trim() : sentence(one, options.language)))
    .filter(Boolean)
    .join(' ');
  const text = personal
    ? spaced
    : hideForModel(spaced, options.known).value.replace(
        /\{\{[^{}]*\}\}/g,
        options.words('speech.savedDetail'),
      );
  const cut = cutForSpeech(text, options.language as LanguageCode, options.max ?? MAX_SPOKEN);
  return { text: cut, cut: cut.length < text.trim().length, personal };
}
