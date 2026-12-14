import { parse, TYPE, type MessageFormatElement } from '@formatjs/icu-messageformat-parser';
import { LANGUAGE_CODES, type LanguageCode } from '../../src/shared/languages';

/** Language code, then file name without extension, then its JSON. */
export type Locales = Record<string, Record<string, unknown>>;

/** Names that must appear unchanged in every translation. */
const UNTRANSLATED = ['Alex', 'Quanhex', 'OpenRouter', 'Ollama', 'LM Studio'];

function flatten(value: unknown, path: string, out: Map<string, unknown>) {
  if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
    const separator = path === '' ? '' : path.includes(':') ? '.' : ':';
    for (const [key, child] of Object.entries(value)) {
      flatten(child, path + separator + key, out);
    }
  } else {
    out.set(path, value);
  }
}

/** Placeholder and tag names in a message. */
function argumentsOf(elements: MessageFormatElement[], found = new Set<string>()): Set<string> {
  for (const element of elements) {
    if (element.type === TYPE.literal || element.type === TYPE.pound) continue;
    found.add(element.type === TYPE.tag ? `<${element.value}>` : element.value);
    if (element.type === TYPE.tag) argumentsOf(element.children, found);
    if (element.type === TYPE.select || element.type === TYPE.plural) {
      for (const option of Object.values(element.options)) argumentsOf(option.value, found);
    }
  }
  return found;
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

export function checkLocales(locales: Locales, { strict = false } = {}) {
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
    }
  }

  if (strict) {
    for (const code of LANGUAGE_CODES) {
      if (!(code in locales)) errors.push(`${code}: no translation files`);
    }
  }
  return { errors, warnings };
}
