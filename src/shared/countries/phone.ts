import {
  parsePhoneNumberFromString,
  type CountryCode as PhoneCountry,
} from 'libphonenumber-js/min';
import type { CountryCode } from './schema';

export type PhoneCheck = { ok: true; country: CountryCode; international: string } | { ok: false };

/**
 * Checks a phone number against the countries given, in order (the address country, then the
 * home country). A number that starts with `+` is checked on its own. Runs offline.
 */
export function checkPhone(number: string, countries: CountryCode[]): PhoneCheck {
  const text = number.trim();
  const candidates: (PhoneCountry | undefined)[] = text.startsWith('+')
    ? [undefined]
    : (countries as PhoneCountry[]);
  for (const country of candidates) {
    const parsed = parsePhoneNumberFromString(text, country);
    if (parsed?.isValid() && parsed.country) {
      return { ok: true, country: parsed.country, international: parsed.formatInternational() };
    }
  }
  return { ok: false };
}
