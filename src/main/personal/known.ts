import { streetAndNumber } from '@shared/countries/address-line';
import type { KnownValue, PersonalData, PersonalItem, PersonalKind } from '@shared/personal';

/** Shorter values are common words or numbers, and hiding them would hide other text. */
const MIN_LENGTH = 3;

const ofKind = <K extends PersonalKind>(items: readonly PersonalItem[], kind: K) =>
  items
    .filter((item) => item.kind === kind)
    .sort((a, b) => a.position - b.position)
    .map((item) => item.data as PersonalData<K>);

/** The primary one first, then the others numbered from 2. */
function numbered(kind: string, values: { value: string; primary: boolean }[]): KnownValue[] {
  const sorted = [...values].sort((a, b) => Number(b.primary) - Number(a.primary));
  return sorted.map(({ value }, index) => ({
    key: `${kind}.${index === 0 && sorted[0]!.primary ? 'primary' : index + 1}`,
    value,
  }));
}

/**
 * The values from Your details that no model may see, each with the name of its placeholder,
 * such as `{{email.primary}}`. EEO answers aren't here: they are never put in any request.
 */
export function knownValues(items: readonly PersonalItem[]): KnownValue[] {
  const known: KnownValue[] = [
    ...numbered(
      'email',
      ofKind(items, 'email').map(({ address, primary }) => ({ value: address, primary })),
    ),
    ...numbered(
      'phone',
      ofKind(items, 'phone').map(({ number, primary }) => ({ value: number, primary })),
    ),
  ];
  for (const address of ofKind(items, 'address')) {
    known.push({ key: 'address.street', value: address.street });
    // The street with its number, as a combined field holds it, so the number never shows
    // beside the street. Hidden first, as the longer value.
    if (address.number.trim()) {
      known.push({ key: 'address.line', value: streetAndNumber(address) });
      // As a Russian form gets it, with the word for a bare building ("12, корп. 3").
      const named = streetAndNumber(address, 'ru');
      if (named !== streetAndNumber(address))
        known.push({ key: 'address.line.named', value: named });
    }
    // The apartment or building names the place as the street does. The house number alone is
    // left out: hiding every "123" would hide numbers in the resume too.
    known.push({ key: 'address.unit', value: address.unit });
    known.push({ key: 'address.postalCode', value: address.postalCode });
  }
  const links = ofKind(items, 'link');
  links.forEach(({ type, url }, index) => {
    const unique = type !== 'custom' && links.filter((link) => link.type === type).length === 1;
    known.push({ key: `link.${unique ? type : index + 1}`, value: url });
  });
  ofKind(items, 'job').forEach((job, index) => {
    known.push({ key: `job.${index + 1}.supervisor`, value: job.supervisorName });
    known.push({ key: `job.${index + 1}.supervisorContact`, value: job.supervisorContact });
  });
  return known
    .map(({ key, value }) => ({ key, value: value.trim() }))
    .filter(({ value }) => value.length >= MIN_LENGTH);
}
