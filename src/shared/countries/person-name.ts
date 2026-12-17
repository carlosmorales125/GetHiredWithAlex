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
