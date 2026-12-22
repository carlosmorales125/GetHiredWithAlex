// The fast path's phrase tables, one per interface language. Every table has the same intents as
// English (`en.ts`), written by hand as people say them, and none holds a word that sends an
// application in any form language (tested), except the whole questions of `WHERE_IS_SUBMIT`.
// Phrases are written naturally here and folded (`foldRequest`) once, as requests are.

import { foldArabic } from '../../../fill/field-labels';
import { LANGUAGE_CODES, PSEUDO_RTL, type LanguageCode } from '@shared/languages';
import ar from './ar';
import arz from './arz';
import bn from './bn';
import de from './de';
import * as en from './en';
import es from './es';
import fr from './fr';
import hi from './hi';
import id from './id';
import ja from './ja';
import mr from './mr';
import ptBR from './pt-BR';
import ptPT from './pt-PT';
import ru from './ru';
import te from './te';
import ur from './ur';
import vi from './vi';
import zhHans from './zh-Hans';

/** What a request can mean on the fast path, each with the phrases that say it. */
export const INTENTS = [
  'YES',
  'NO',
  'CANCEL',
  'CANCEL_EDIT',
  'UNDO',
  'REDO',
  'PAUSE',
  'RESUME',
  'NEXT',
  'LIST_REMAINING',
  'WHERE_IS_SUBMIT',
  'TAKE_OVER',
  'SKIP_OPTIONAL',
  'RESUME_FILL',
  'FILL_REST',
  'FILL_CONTACT',
  'READ_ALOUD',
  'SHOW_CHANGES',
  'APPROVE_DOCUMENTS',
  'HELP',
  'STOP_LISTENING',
] as const;
export type Intent = (typeof INTENTS)[number];

export type PhraseTable = { readonly [intent in Intent]: readonly string[] } & {
  /** Words that only make a request polite ("please"), dropped at its start or end. */
  readonly POLITE: readonly string[];
};

const english: PhraseTable = {
  YES: en.YES,
  NO: en.NO,
  CANCEL: en.CANCEL,
  CANCEL_EDIT: en.CANCEL_EDIT,
  UNDO: en.UNDO,
  REDO: en.REDO,
  PAUSE: en.PAUSE,
  RESUME: en.RESUME,
  NEXT: en.NEXT,
  LIST_REMAINING: en.LIST_REMAINING,
  WHERE_IS_SUBMIT: en.WHERE_IS_SUBMIT,
  TAKE_OVER: en.TAKE_OVER,
  SKIP_OPTIONAL: en.SKIP_OPTIONAL,
  RESUME_FILL: en.RESUME_FILL,
  FILL_REST: en.FILL_REST,
  FILL_CONTACT: en.FILL_CONTACT,
  READ_ALOUD: en.READ_ALOUD,
  SHOW_CHANGES: en.SHOW_CHANGES,
  APPROVE_DOCUMENTS: en.APPROVE_DOCUMENTS,
  HELP: en.HELP,
  STOP_LISTENING: en.STOP_LISTENING,
  POLITE: ['please'],
};

/** Every table as written, by language. */
export const PHRASE_TABLES: Readonly<Record<LanguageCode, PhraseTable>> = {
  en: english,
  'zh-Hans': zhHans,
  hi,
  es,
  ar,
  fr,
  bn,
  'pt-BR': ptBR,
  'pt-PT': ptPT,
  id,
  ur,
  ru,
  de,
  ja,
  arz,
  mr,
  vi,
  te,
};

/** Scripts written without spaces between words. */
const UNSPACED = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;

/**
 * A request as phrases are compared: one form of each letter, lower case, no punctuation, one
 * space between words, without a leading or trailing "please". Vowel signs stay (Devanagari,
 * Bengali, Telugu); Arabic vowel marks go and Arabic letters written several ways are one
 * (`foldArabic`); Devanagari's nukta and candrabindu, Russian ё and joiners are folded, since
 * speech recognition writes them either way. Spaces between Chinese or Japanese characters go.
 */
export function foldRequest(text: string): string {
  return foldArabic(
    text
      .normalize('NFKC')
      .toLowerCase()
      .replace(/[\u064b-\u065f\u0670]|\u200c|\u200d|\u093c/g, '')
      .replace(/\u0901/g, '\u0902')
      .replace(/ё/g, 'е')
      .replace(/[ہۀ]/g, 'ه'),
  )
    .replace(/[’']/g, '')
    .replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(
      /(?<=[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]) (?=[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}])/gu,
      '',
    )
    .replace(/^please /, '')
    .replace(/ please$/, '')
    .trim();
}

/** A table with every phrase folded as requests are, made once per language. */
const folded = new Map<LanguageCode, PhraseTable>();

/** The language whose table a request is read with: the interface's, else English. */
export function tableLanguage(language: string): LanguageCode {
  if (language === PSEUDO_RTL) return 'en';
  const exact = LANGUAGE_CODES.find((code) => code.toLowerCase() === language.toLowerCase());
  if (exact) return exact;
  const primary = language.split('-')[0]!.toLowerCase();
  return LANGUAGE_CODES.find((code) => code.split('-')[0]!.toLowerCase() === primary) ?? 'en';
}

/** The folded phrase table for a language (the interface's), English where none is written. */
export function phrasesFor(language: string): PhraseTable {
  const code = tableLanguage(language);
  let table = folded.get(code);
  if (!table) {
    const written = PHRASE_TABLES[code];
    table = Object.fromEntries(
      Object.entries(written).map(([key, phrases]) => [
        key,
        [...new Set(phrases.map(foldRequest).filter(Boolean))],
      ]),
    ) as unknown as PhraseTable;
    folded.set(code, table);
  }
  return table;
}

/** A folded request without the language's polite words at its start or end. */
export function withoutPolite(folded: string, table: PhraseTable): string {
  let text = folded;
  for (const word of table.POLITE) {
    const glue = UNSPACED.test(word) ? '' : ' ';
    const size = word.length + glue.length;
    if (text.length > size && text.startsWith(word + glue)) text = text.slice(size).trim();
    if (text.length > size && text.endsWith(glue + word)) text = text.slice(0, -size).trim();
  }
  return text;
}

/** A request folded and read in a language: polite words dropped. */
export function foldFor(text: string, language: string): string {
  return withoutPolite(foldRequest(text), phrasesFor(language));
}

/**
 * Short words that stop Alex mid-reply, in every language: whatever language the speech was heard
 * in, "stop" or "cancel" said over Alex's voice is meant for Alex.
 */
export const STOP_WORDS: ReadonlySet<string> = new Set(
  LANGUAGE_CODES.flatMap((code) => phrasesFor(code).CANCEL),
);

/**
 * A bare yes or "go on" in any language ("ok", "vale", "はい", "continue"), and not a "fill the
 * rest" of that language. Filling together, such words never hand the form to Alex: only asking
 * Alex to fill the rest does.
 */
export function isBareGoAhead(text: string): boolean {
  return LANGUAGE_CODES.some((code) => {
    const table = phrasesFor(code);
    const said = foldFor(text, code);
    if (!said || table.FILL_REST.includes(said)) return false;
    return table.YES.includes(said) || table.RESUME_FILL.includes(said);
  });
}
