import type { LanguageCode } from '../languages';
import { COUNTRY_PACKS } from './index';
import type { CountryCode, CountryPack } from './schema';

/** Whether a name in this language is written family name first in this country. */
export function familyFirst(
  code: CountryCode | null,
  language: LanguageCode,
  packs: Readonly<Record<CountryCode, CountryPack>> = COUNTRY_PACKS,
): boolean {
  const pack = code !== null && Object.hasOwn(packs, code) ? packs[code]! : null;
  return pack !== null && pack.familyFirstLanguages.includes(language);
}

/** A given and a family name joined with one space, in the country's order, skipping an empty part. */
export function orderedName(first: string, last: string, familyFirst: boolean): string {
  const parts = familyFirst ? [last, first] : [first, last];
  return parts
    .map((part) => part.trim())
    .filter(Boolean)
    .join(' ');
}

/** The distance from a katakana letter (U+30A1–U+30F6) to its hiragana (U+3041–U+3096). */
const KANA_GAP = 0x60;

/** Katakana written as hiragana; everything else, such as the long vowel mark ー, as it is. */
export function toHiragana(kana: string): string {
  return kana.replace(/[ァ-ヶ]/g, (letter) => String.fromCharCode(letter.charCodeAt(0) - KANA_GAP));
}

/** Hiragana written as katakana; everything else as it is. */
export function toKatakana(kana: string): string {
  return kana.replace(/[ぁ-ゖ]/g, (letter) => String.fromCharCode(letter.charCodeAt(0) + KANA_GAP));
}
