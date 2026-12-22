// What Alex says, in words: the panel shows it (renderer) and main speaks it (voice-session.ts).

import { z } from 'zod';
import { changePartSchema, changePartText, type ChangeWords } from '@shared/document-changes';
import type { Reply } from '@shared/replies';

/** Looks up a key with values, in any namespace (`ns:key`). */
export type Translate = (key: string, values?: Record<string, string | number>) => string;

/** Sets a name apart from the sentence around it, so it reads right in either direction. */
const isolate = (text: string) => `\u2068${text}\u2069`;

/** A list param is a JSON array of strings (see the executor); anything else is no list. */
function listOf(value: string | number | undefined): string[] {
  if (typeof value !== 'string') return [];
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

const changesSchema = z.array(changePartSchema).max(200);

/** Where a document changed, as the executor sent it (a JSON array of parts), in words. */
function changesOf(value: string | number | undefined, t: Translate): string[] {
  if (typeof value !== 'string') return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(value);
  } catch {
    return [];
  }
  const parts = changesSchema.safeParse(parsed);
  if (!parts.success) return [];
  const words: ChangeWords = {
    summary: t('voice:change.summary'),
    greeting: t('voice:change.greeting'),
    closing: t('voice:change.closing'),
    paragraph: (number) => t('voice:change.paragraph', { number }),
    paragraphs: (count) => t('voice:change.paragraphs', { count }),
    section: (section) => t(`voice:section.${section}`),
    entry: (section, entry) => t('voice:change.entry', { section, entry: isolate(entry) }),
    lines: (count, entry) => t('voice:change.lines', { count, entry: isolate(entry) }),
    keywords: (count, entry) => t('voice:change.keywords', { count, entry: isolate(entry) }),
  };
  return parts.data.map((part) => changePartText(part, words));
}

/** A label for a value code sent, or the value itself where there is none. */
const label = (t: Translate, key: string, exists: (key: string) => boolean, fallback: string) =>
  exists(key) ? t(key) : isolate(fallback);

/**
 * What Alex says, in the interface's language. Replies come from code as a key and values; the
 * values that are codes (a screen, a question's kind, an answer) become their labels here, lists
 * become lists in the language's own words, and names stay as they are.
 */
export interface ReplyTextOptions {
  /**
   * `shown` (the panel): a placeholder says where its value came from. `spoken`: every placeholder
   * is "a saved detail", so Alex's voice never says a value, nor where one is kept.
   */
  placeholders?: 'shown' | 'spoken';
  /** How the request was made: a dictated value was said aloud, or typed. */
  inputKind?: 'typed' | 'voice';
}

export function replyText(
  reply: Reply,
  t: Translate,
  exists: (key: string) => boolean,
  language: string,
  { placeholders = 'shown', inputKind = 'typed' }: ReplyTextOptions = {},
): string {
  const key = `voice:${reply.key}`;
  if (!exists(key)) return t('voice:reply.failed');
  const given = reply.params;
  const values: Record<string, string | number> = {};
  const text = (name: string) => (typeof given[name] === 'string' ? given[name] : '');
  for (const [name, value] of Object.entries(given)) {
    if (typeof value === 'number') values[name] = value;
  }
  const kindOf = (kind: string) => label(t, `voice:kind.${kind}`, exists, kind);
  const optionOf = (option: string) => label(t, `voice:option.${option}`, exists, option);

  if ('screen' in given)
    values.screen = label(t, `common:nav.${text('screen')}`, exists, text('screen'));
  if ('company' in given) values.company = isolate(text('company'));
  if ('title' in given) values.title = isolate(text('title'));
  if ('style' in given) values.style = isolate(text('style'));
  if ('status' in given) {
    values.status = label(t, `history:status.${text('status')}`, exists, text('status'));
  }
  if ('waiting' in given) {
    values.waiting =
      text('waiting') === 'none'
        ? t('voice:waiting.none')
        : t('voice:waiting.some', { kind: kindOf(text('waiting')) });
  }
  if ('kind' in given) values.kind = kindOf(text('kind'));
  if ('option' in given) values.option = optionOf(text('option'));
  if ('options' in given) {
    const options = listOf(given.options);
    const named =
      reply.key === 'reply.clarify.options' ? options.map(optionOf) : options.map(isolate);
    values.options = new Intl.ListFormat(language, { type: 'disjunction' }).format(named);
  }
  if ('changes' in given) {
    const changes = changesOf(given.changes, t);
    // Parts that can't be read name nothing: Alex only says it is done.
    if (changes.length === 0) return t('voice:reply.done');
    values.changes = new Intl.ListFormat(language, { type: 'conjunction' }).format(changes);
  }
  // A form's field, by its label as the page shows it; what is left on the page, as lists.
  if ('field' in given) values.field = isolate(text('field'));
  if ('need' in given) values.need = text('need');
  // Which saved phone number (`mobile`, `home`, `work`, `other`): the text selects its own words.
  if ('phone' in given) values.phone = text('phone');
  if ('fieldKind' in given) values.fieldKind = text('fieldKind');
  for (const name of ['required', 'optional', 'fields', 'skipped', 'left'] as const) {
    if (name in given) {
      values[name] = new Intl.ListFormat(language, { type: 'conjunction' }).format(
        listOf(given[name]).map(isolate),
      );
    }
  }
  // A document read aloud: as code wrote it from the saved document, set apart as one run of text.
  if ('text' in given) values.text = isolate(text('text'));
  if ('companies' in given) {
    values.companies = new Intl.ListFormat(language, { type: 'conjunction' }).format(
      listOf(given.companies).map(isolate),
    );
  }
  if ('setting' in given) {
    const setting = text('setting');
    const value = given.value;
    values.setting =
      setting === 'theme'
        ? t('settings:appearance.theme')
        : setting === 'font_size'
          ? t('settings:appearance.fontScale')
          : label(t, `voice:setting.${setting}`, exists, setting);
    values.value =
      setting === 'theme'
        ? label(t, `settings:appearance.themeOption.${String(value)}`, exists, String(value))
        : setting === 'voice_replies'
          ? label(t, `voice:settingValue.${String(value)}`, exists, String(value))
          : setting === 'font_size' && typeof value === 'number'
            ? new Intl.NumberFormat(language, { style: 'percent' }).format(value / 100)
            : typeof value === 'number'
              ? new Intl.NumberFormat(language).format(value)
              : isolate(String(value ?? ''));
  } else if ('value' in given) {
    // A value read back keeps its placeholders: what they hold never reaches the interface.
    const dictated =
      inputKind === 'voice' ? 'voice:placeholder.said' : 'voice:placeholder.dictated';
    values.value = isolate(
      text('value').replace(/\{\{([^{}]+)\}\}/g, (_, name: string) =>
        placeholders === 'spoken'
          ? t('voice:speech.savedDetail')
          : t(/^dictated\.\d+$/.test(name) ? dictated : 'voice:placeholder.known'),
      ),
    );
  }
  const own = t(key, values);
  // About another application's form than the open one: which company's.
  const company = text('formCompany').trim();
  const said = company ? t('voice:reply.onForm', { company: isolate(company), reply: own }) : own;
  // Nothing in braces is ever spoken, whichever value held it.
  return placeholders === 'spoken'
    ? said.replace(/\{\{[^{}]*\}\}/g, t('voice:speech.savedDetail'))
    : said;
}
