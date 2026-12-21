import type { KnownValue } from '@shared/personal';
import { hideContacts, ibanEnd, ibanStarts, redactKnown } from '../guards/private-details';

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
    // An amount in thousands with a k ("85k", "92,5 K").
    String.raw`${START}${D}+(?:[.,]${D}+)?\s?k${END}`,
    // A run of digits: a phone, or an amount with its thousands separators ("85,000", "1'000",
    // "١٬٠٠٠", "85 000" with a narrow space). A separator counts only between digits.
    String.raw`\+?\(?${D}(?:[${D}\s().-]|[,'\u2019\u066C](?=${D}))*${D}|${D}`,
  ].join('|'),
  'giu',
);

/**
 * The shape of an IBAN that fails the check or that `ibanEnd` can't read (another separator): two
 * letters, two digits and groups; after the first group each holds a digit, so the words after it
 * stay. Held only with eight digits or more, so words such as "on12" stay.
 */
const IBAN_SHAPE =
  /[a-z]{2}\p{Nd}{2}[ \u00a0-]?[a-z0-9]{4}(?:[ \u00a0-]?(?=[a-z0-9]{0,3}\p{Nd})[a-z0-9]{4}){1,7}(?:[ \u00a0-]?(?=[a-z0-9]{0,2}\p{Nd})[a-z0-9]{1,3})?(?![\p{L}\p{N}_])/iuy;

/**
 * Holds each IBAN whole, its country letters too. One that passes the mod-97 check is held as far
 * as the check reads it, so a group of letters inside it ("MT84 MALT … MTLC AST0 01S") stays in,
 * and digits glued on after it go with it; otherwise the shape above.
 */
function holdIbans(text: string, hold: (value: string) => string): string {
  let out = '';
  let at = 0;
  for (const start of ibanStarts(text)) {
    if (start < at) continue;
    let end = ibanEnd(text, start);
    if (end !== null) {
      while (/\p{Nd}/u.test(text[end] ?? '')) end++;
    } else {
      IBAN_SHAPE.lastIndex = start;
      const shape = IBAN_SHAPE.exec(text)?.[0];
      if (!shape || (shape.match(/\p{Nd}/gu) ?? []).length < 8) continue;
      end = start + shape.length;
    }
    out += text.slice(at, start) + hold(text.slice(start, end));
    at = end;
  }
  return out + text.slice(at);
}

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
  const digits = (value: string) => (value.match(/\p{Nd}/gu) ?? []).length;
  // IBANs first, so the number pass below doesn't split them.
  const ibans = holdIbans(hidden, hold);
  const first = ibans.replace(DICTATED, (found) => {
    if (found.startsWith('{{')) return found;
    const trimmed = found.trimEnd().replace(/[.,:;!?]+$/, '');
    // A short run of digits ("step 2") is no number to hide; an amount with a k always is.
    if (/^[+(\p{Nd}]/u.test(trimmed) && !/k$/i.test(trimmed) && digits(trimmed) < 4) return found;
    return hold(trimmed) + found.slice(trimmed.length);
  });
  // A second pass for any contact detail the first one missed.
  const second = hideContacts(first);
  const out = second.value.replace(/\{\{((?:email|link|phone)_\d+)\}\}/g, (token) =>
    hold(second.restore(token)),
  );
  return { text: out, held };
}
