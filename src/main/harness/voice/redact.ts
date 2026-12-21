import type { KnownValue } from '@shared/personal';
import { redactKnown } from '../guards/private-details';

const MONTH =
  '(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)';

/** In the order tried at each place: placeholders already there, then the dictated things. */
const DICTATED = new RegExp(
  [
    String.raw`\{\{[^}]*\}\}`,
    String.raw`[\w.+-]+@[\w-]+(?:\.[\w-]+)+`,
    String.raw`(?:https?:\/\/|www\.)[^\s,;]+`,
    String.raw`\b\d{1,2}[/.-]\d{1,2}[/.-]\d{2,4}\b`,
    String.raw`\b\d{4}[/.-]\d{1,2}[/.-]\d{1,2}\b`,
    String.raw`\b${MONTH}\.? \d{1,2}(?:st|nd|rd|th)?(?:,? \d{4})?\b`,
    String.raw`\b\d{1,2}(?:st|nd|rd|th)? ${MONTH}\.?(?:,? \d{4})?\b`,
    String.raw`\+?\(?\d[\d\s().-]*\d|\d`,
  ].join('|'),
  'giu',
);

/**
 * What a model may read of a request: the values in Your details become their own placeholders
 * (`{{email.primary}}`), and what the person dictated (email, link, phone, numbers of four digits
 * or more, dates) becomes `{{dictated.N}}`, numbered by order of appearance. `held` maps those
 * back. It stays in memory in main and the worker; it never goes into graph state.
 */
export function redactInput(
  text: string,
  known: readonly KnownValue[],
): { text: string; held: Record<string, string> } {
  const hidden = redactKnown(text, known).value;
  const held: Record<string, string> = {};
  const byValue = new Map<string, string>();
  const out = hidden.replace(DICTATED, (found) => {
    if (found.startsWith('{{')) return found;
    // A short run of digits ("step 2") is no number to hide; a run keeps its trailing space.
    const trimmed = found.trimEnd();
    const isNumberRun = /^[+(\d]/.test(trimmed);
    const digits = trimmed.replace(/\D/g, '');
    if (isNumberRun && digits.length < 4) return found;
    let placeholder = byValue.get(trimmed);
    if (!placeholder) {
      placeholder = `{{dictated.${byValue.size + 1}}}`;
      byValue.set(trimmed, placeholder);
      held[placeholder] = trimmed;
    }
    return placeholder + found.slice(trimmed.length);
  });
  return { text: out, held };
}
