import { createHash } from 'node:crypto';
import { parse, TYPE, type MessageFormatElement } from '@formatjs/icu-messageformat-parser';
import { LANGUAGE_CODES, type LanguageCode } from '../../src/shared/languages';

/** Language code, then file name without extension, then its JSON. */
export type Locales = Record<string, Record<string, unknown>>;

/** A term every translation must say the same way, such as "resume". */
export interface GlossaryTerm {
  id: string;
  /** Where the English uses the term: a case-insensitive regular expression. */
  english: string;
  /** Keys whose English uses the word in another sense, such as "Resume" the queue. */
  skip?: string[];
  /** Accepted words or word starts per language, matched without case. */
  forms: Partial<Record<string, string[]>>;
}
export interface Glossary {
  terms: GlossaryTerm[];
}

/** Language code, then key, then the hash of the English the translation came from. */
export type Sources = Record<string, Record<string, string>>;

/** A short hash of an English text, to notice when it changes after translation. */
export const sourceHash = (text: string) =>
  createHash('sha256').update(text).digest('hex').slice(0, 10);

/** Words that belong to one variety of Portuguese, and the other variety's word for them. */
const PORTUGUESE: { brazil: string; europe: string }[] = [
  { brazil: 'tela', europe: 'ecrã' },
  { brazil: 'telas', europe: 'ecrãs' },
  { brazil: 'arquivo', europe: 'ficheiro' },
  { brazil: 'arquivos', europe: 'ficheiros' },
  { brazil: 'usuário', europe: 'utilizador' },
  { brazil: 'usuários', europe: 'utilizadores' },
  { brazil: 'celular', europe: 'telemóvel' },
  { brazil: 'baixar', europe: 'transferir' },
  { brazil: 'cadastro', europe: 'registo' },
  { brazil: 'registro', europe: 'registo' },
  { brazil: 'equipe', europe: 'equipa' },
  { brazil: 'contato', europe: 'contacto' },
  { brazil: 'contatos', europe: 'contactos' },
];
const hasWord = (text: string, word: string) =>
  new RegExp(`(?<![\\p{L}\\p{M}])${word}(?![\\p{L}\\p{M}])`, 'iu').test(text);

/** A text much longer than the English may not fit where the English does. */
const LONGER = 2;
const LONG_ENOUGH = 12;

/** Names that must appear unchanged in every translation. */
const UNTRANSLATED = ['Alex', 'Quanhex', 'OpenRouter', 'Ollama', 'LM Studio'];

export function flatten(value: unknown, path: string, out: Map<string, unknown>) {
  if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
    const separator = path === '' ? '' : path.includes(':') ? '.' : ':';
    for (const [key, child] of Object.entries(value)) {
      flatten(child, path + separator + key, out);
    }
  } else {
    out.set(path, value);
  }
}

/** What each kind of placeholder is called, so a plural turned into a select shows. */
const KINDS: Partial<Record<TYPE, string>> = {
  [TYPE.argument]: '',
  [TYPE.number]: ', number',
  [TYPE.date]: ', date',
  [TYPE.time]: ', time',
  [TYPE.select]: ', select',
  [TYPE.plural]: ', plural',
};

/** Placeholder and tag names in a message, with their kinds. */
function argumentsOf(elements: MessageFormatElement[], found = new Set<string>()): Set<string> {
  for (const element of elements) {
    if (element.type === TYPE.literal || element.type === TYPE.pound) continue;
    if (element.type === TYPE.tag) found.add(`<${element.value}>`);
    else {
      const ordinal =
        element.type === TYPE.plural && element.pluralType === 'ordinal' ? 'ordinal' : '';
      found.add(`{${element.value}${KINDS[element.type] ?? ''}${ordinal}}`);
    }
    if (element.type === TYPE.tag) argumentsOf(element.children, found);
    if (element.type === TYPE.select || element.type === TYPE.plural) {
      for (const option of Object.values(element.options)) argumentsOf(option.value, found);
    }
  }
  return found;
}

/** How long a message can look on screen: its longest plural or select form, placeholders as 6. */
function shownLength(elements: MessageFormatElement[]): number {
  let length = 0;
  for (const element of elements) {
    if (element.type === TYPE.literal) length += element.value.length;
    else if (element.type === TYPE.tag) length += shownLength(element.children);
    else if (element.type === TYPE.select || element.type === TYPE.plural) {
      length += Math.max(...Object.values(element.options).map(({ value }) => shownLength(value)));
    } else length += 6;
  }
  return length;
}

function readMessage(text: unknown): { args: string; text: string } | { problem: string } {
  if (typeof text !== 'string') return { problem: 'is not text' };
  if (text.trim() === '') return { problem: 'is empty' };
  try {
    return { args: [...argumentsOf(parse(text))].sort().join(', '), text };
  } catch (error) {
    return { problem: `is not valid ICU (${error instanceof Error ? error.message : 'unknown'})` };
  }
}

export function checkLocales(
  locales: Locales,
  {
    strict = false,
    glossary,
    sources,
  }: { strict?: boolean; glossary?: Glossary | undefined; sources?: Sources | undefined } = {},
) {
  const errors: string[] = [];
  const warnings: string[] = [];
  const missing = strict ? errors : warnings;

  const english = new Map<string, unknown>();
  flatten(locales.en ?? {}, '', english);
  if (english.size === 0) errors.push('en: no texts found');
  for (const [key, text] of english) {
    const result = readMessage(text);
    if ('problem' in result) errors.push(`en/${key} ${result.problem}`);
  }

  for (const [code, files] of Object.entries(locales)) {
    if (code === 'en') continue;
    if (!LANGUAGE_CODES.includes(code as LanguageCode)) {
      errors.push(`${code}: not one of the 18 languages`);
      continue;
    }
    const translated = new Map<string, unknown>();
    flatten(files, '', translated);

    for (const key of english.keys()) {
      if (!translated.has(key)) missing.push(`${code}/${key} is missing`);
    }
    for (const [key, text] of translated) {
      if (!english.has(key)) {
        errors.push(`${code}/${key} does not exist in English`);
        continue;
      }
      const result = readMessage(text);
      if ('problem' in result) {
        errors.push(`${code}/${key} ${result.problem}`);
        continue;
      }
      const source = readMessage(english.get(key));
      if ('problem' in source) continue;
      if (result.args !== source.args) {
        errors.push(`${code}/${key} has placeholders [${result.args}], not [${source.args}]`);
      }
      for (const name of UNTRANSLATED) {
        if (source.text.includes(name) && !result.text.includes(name)) {
          errors.push(`${code}/${key} must keep the name "${name}"`);
        }
      }
      for (const term of glossary?.terms ?? []) {
        const forms = term.forms[code];
        if (!forms || term.skip?.includes(key)) continue;
        if (!new RegExp(term.english, 'iu').test(source.text)) continue;
        const lower = result.text.toLocaleLowerCase(code);
        if (!forms.some((form) => lower.includes(form.toLocaleLowerCase(code)))) {
          errors.push(
            `${code}/${key} must use the glossary word for "${term.id}" (${forms.join(', ')})`,
          );
        }
      }
      for (const pair of PORTUGUESE) {
        const [wrong, kind] =
          code === 'pt-PT'
            ? [pair.brazil, 'Brazilian']
            : code === 'pt-BR'
              ? [pair.europe, 'European']
              : [];
        if (wrong && hasWord(result.text, wrong)) {
          errors.push(`${code}/${key} uses the ${kind} word "${wrong}"`);
        }
      }
      const [shown, original] = [shownLength(parse(result.text)), shownLength(parse(source.text))];
      if (original > LONG_ENOUGH && shown > LONGER * original) {
        const times = (shown / original).toFixed(1);
        warnings.push(`${code}/${key} is ${times} times as long as the English: check the layout`);
      }
      const recorded = sources?.[code]?.[key];
      if (sources && recorded !== sourceHash(source.text)) {
        warnings.push(
          recorded
            ? `${code}/${key} was translated from an older English text`
            : `${code}/${key} has no record of the English it came from`,
        );
      }
    }
  }

  // Egyptian Arabic has its own words; a copy of Modern Standard Arabic is no translation.
  if (locales.ar && locales.arz) {
    const standard = new Map<string, unknown>();
    const egyptian = new Map<string, unknown>();
    flatten(locales.ar, '', standard);
    flatten(locales.arz, '', egyptian);
    const shared = [...egyptian.keys()].filter((key) => standard.has(key) && english.has(key));
    const same = shared.filter((key) => egyptian.get(key) === standard.get(key)).length;
    if (shared.length > 0 && same * 2 > shared.length) {
      errors.push(
        `arz: ${same} of ${shared.length} texts are the same as Modern Standard Arabic (at most half may be)`,
      );
    }
  }

  if (strict) {
    for (const code of LANGUAGE_CODES) {
      if (!(code in locales)) errors.push(`${code}: no translation files`);
    }
  }
  return { errors, warnings };
}
