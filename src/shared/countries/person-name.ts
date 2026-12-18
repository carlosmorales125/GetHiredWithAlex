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

/** A name written only in Han characters (王, 小明), with no space or other letter. */
const HAN_ONLY = /^\p{Script=Han}+$/u;

/**
 * A given and a family name joined with one space, in the country's order, skipping an empty part.
 * On a Chinese form (`zh-Hans`) a name written family name first in Han characters takes no space
 * (王小明); a Latin-letter one keeps it (Wang Xiaoming), and Japanese keeps its space (山田 太郎).
 */
export function orderedName(
  first: string,
  last: string,
  familyFirst: boolean,
  language?: LanguageCode,
): string {
  const parts = (familyFirst ? [last, first] : [first, last])
    .map((part) => part.trim())
    .filter(Boolean);
  const unspaced =
    familyFirst && language === 'zh-Hans' && parts.every((part) => HAN_ONLY.test(part));
  return parts.join(unspaced ? '' : ' ');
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
