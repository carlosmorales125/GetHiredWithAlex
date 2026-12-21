import type { KnownValue } from '@shared/personal';
import { hideContacts, redactKnown } from '../guards/private-details';

const MONTH =
  '(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)';
/** Digits of any script, so a phone written in Arabic-Indic or fullwidth digits is found too. */
const D = String.raw`\p{Nd}`;
const START = String.raw`(?<![\p{L}\p{N}_])`;
const END = String.raw`(?![\p{L}\p{N}_])`;
/** The endings a link without a scheme may have; conservative, so "e.g." and "Mr. Smith" pass. */
const TLD =
  'com|org|net|io|dev|app|co|me|ai|edu|gov|info|biz|us|uk|de|fr|es|in|ca|au|br|jp|cn|ru|nl|ch|xyz|tech|online|site|page|link|pro|work';

/** In the order tried at each place: placeholders already there, then the dictated things. */
const DICTATED = new RegExp(
  [
    String.raw`\{\{[^}]*\}\}`,
    String.raw`[\w.+-]+@[\w-]+(?:\.[\w-]+)+`,
    String.raw`(?:https?:\/\/|www\.)[^\s,;]+`,
    String.raw`(?<![\w@.-])(?:[a-z0-9-]+\.)+(?:${TLD})(?![\w-])(?:\/[^\s,;]*)?`,
    String.raw`${START}${D}{1,2}[/.-]${D}{1,2}[/.-]${D}{2,4}${END}`,
    String.raw`${START}${D}{4}[/.-]${D}{1,2}[/.-]${D}{1,2}${END}`,
    String.raw`${START}${MONTH}\.? ${D}{1,2}(?:st|nd|rd|th)?(?:,? ${D}{4})?${END}`,
    String.raw`${START}${D}{1,2}(?:st|nd|rd|th)? ${MONTH}\.?(?:,? ${D}{4})?${END}`,
    String.raw`\+?\(?${D}[${D}\s().-]*${D}|${D}`,
  ].join('|'),
  'giu',
);

/**
 * What a model may read of a request: the values in Your details become their own placeholders
 * (`{{email.primary}}`), and what the person dictated (email, link, phone, numbers of four digits
 * or more, dates, in any script's digits) becomes `{{dictated.N}}`, numbered by order of
 * appearance. `held` maps those back, with the text as the person gave it. It stays in memory in
 * main and the worker; it never goes into graph state.
 */
export function redactInput(
  text: string,
  known: readonly KnownValue[],
): { text: string; held: Record<string, string> } {
  const hidden = redactKnown(text, known).value;
  const held: Record<string, string> = {};
  const byValue = new Map<string, string>();
  // Placeholders the person typed themselves are never reused for a held value.
  let counter = Math.max(
    0,
    ...[...hidden.matchAll(/\{\{dictated\.(\d+)\}\}/g)].map((match) => Number(match[1])),
  );
  const hold = (value: string) => {
    let placeholder = byValue.get(value);
    if (!placeholder) {
      placeholder = `{{dictated.${++counter}}}`;
      byValue.set(value, placeholder);
      held[placeholder] = value;
    }
    return placeholder;
  };
  const first = hidden.replace(DICTATED, (found) => {
    if (found.startsWith('{{')) return found;
    const trimmed = found.trimEnd().replace(/[.,:;!?]+$/, '');
    // A short run of digits ("step 2") is no number to hide.
    if (/^[+(\p{Nd}]/u.test(trimmed) && (trimmed.match(/\p{Nd}/gu) ?? []).length < 4) return found;
    return hold(trimmed) + found.slice(trimmed.length);
  });
  // A second pass for any contact detail the first one missed.
  const second = hideContacts(first);
  const out = second.value.replace(/\{\{((?:email|link|phone)_\d+)\}\}/g, (token) =>
    hold(second.restore(token)),
  );
  return { text: out, held };
}
