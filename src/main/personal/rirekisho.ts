import { addressLine } from '@shared/countries/address-line';
import { orderedName, toHiragana } from '@shared/countries/person-name';
import type { PersonalData, PersonalItem, PersonalKind, SavedAnswer } from '@shared/personal';
import type { Resume } from '@shared/resume';
import type { RirekishoPerson } from '../templates/rirekisho';

type Of<K extends PersonalKind> = PersonalItem & { data: PersonalData<K> };
const ofKind = <K extends PersonalKind>(items: readonly PersonalItem[], kind: K) =>
  items.filter((item) => item.kind === kind).sort((a, b) => a.position - b.position) as Of<K>[];

/** A question that asks for the reading of an address: 住所（ふりがな）, フリガナ（現住所）. */
const ADDRESS_READING = /住所/u;
const READING = /ふりがな|フリガナ|よみがな|ヨミガナ|かな|カナ/u;
/** Kana, spaces, digits and the marks an address reading holds. Nothing a model could have made. */
const KANA_ONLY = /^[\p{Script=Hiragana}\p{Script=Katakana}ー・\s\d\-－‐ー]+$/u;

/**
 * The address's reading, only as the person gave it: their own saved answer (not a draft a model
 * wrote) or a question of their own in Your details, in kana. Alex never makes a reading up. Only
 * a reading saved since the address last changed: an older one may be the old address's.
 */
function addressReadingOf(
  items: readonly PersonalItem[],
  answers: readonly SavedAnswer[],
  since: number,
): { text: string; item: PersonalItem | null } {
  const asks = (question: string) => {
    const text = question.normalize('NFKC');
    return ADDRESS_READING.test(text) && READING.test(text);
  };
  const reading = (answer: string) => {
    const text = answer.trim();
    return KANA_ONLY.test(text) && /[\p{Script=Hiragana}\p{Script=Katakana}]/u.test(text)
      ? toHiragana(text)
      : '';
  };
  for (const custom of ofKind(items, 'custom')) {
    if (custom.updatedAt < since) continue;
    const text = asks(custom.data.question) ? reading(custom.data.answer) : '';
    if (text) return { text, item: custom };
  }
  for (const saved of answers) {
    if (saved.source !== 'user' || saved.company !== null || saved.updatedAt < since) continue;
    const text = asks(saved.question) ? reading(saved.answer) : '';
    if (text) return { text, item: null };
  }
  return { text: '', item: null };
}

/**
 * The person on a 履歴書: the name family name first with its reading in hiragana, where they
 * live with its reading, phone and email. From Your details, and for the name, email and phone
 * not there, from the base resume. Only used on this computer. `used` lists the items it took.
 */
export function rirekishoPersonFor(
  items: readonly PersonalItem[],
  answers: readonly SavedAnswer[],
  basics: Resume['basics'] | null,
): { person: RirekishoPerson; used: string[] } {
  const used = new Set<string>();
  const take = <T extends PersonalItem | null | undefined>(item: T, text: string) => {
    if (item && text) used.add(item.id);
    return text;
  };
  const person = ofKind(items, 'person')[0];
  const name = take(
    person,
    orderedName(person?.data.firstName ?? '', person?.data.lastName ?? '', true),
  );
  const nameReading = take(
    person,
    toHiragana(
      orderedName(person?.data.firstNameReading ?? '', person?.data.lastNameReading ?? '', true),
    ),
  );
  const primary = <T extends Of<'email'> | Of<'phone'>>(list: T[]) =>
    list.find(({ data }) => data.primary) ?? list[0];
  const email = primary(ofKind(items, 'email'));
  const phone = primary(ofKind(items, 'phone'));
  // Where the person lives: the address not marked as the one on their ID card, else the only one.
  const addresses = ofKind(items, 'address');
  const home = addresses.find(({ data }) => !data.registered) ?? addresses[0];
  const reading = home
    ? addressReadingOf(items, answers, home.updatedAt)
    : { text: '', item: null };
  const found: RirekishoPerson = {
    name: name || basics?.name.trim() || '',
    nameReading,
    postalCode: take(home, home?.data.postalCode.trim() ?? ''),
    address: take(home, home ? addressLine({ ...home.data, postalCode: '' }) : ''),
    addressReading: take(reading.item, reading.text),
    phone: take(phone, phone?.data.number.trim() ?? '') || basics?.phone.trim() || '',
    email: take(email, email?.data.address.trim() ?? '') || basics?.email.trim() || '',
  };
  return { person: found, used: [...used] };
}
