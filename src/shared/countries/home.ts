import { intlLocale, type UiLanguage } from '../languages';
import type { CountryCode } from './schema';

/**
 * The country Alex works for: the one the user chose, or else the region of this computer
 * (`app.getLocaleCountryCode()`). An empty or invalid region gives `null`.
 */
export function homeCountryFor(setting: CountryCode | null, system: string): CountryCode | null {
  if (setting !== null) return setting;
  const code = system.toUpperCase();
  return /^[A-Z]{2}$/.test(code) ? code : null;
}

/** A country's name in the interface language. */
export function countryName(code: CountryCode, uiLanguage: UiLanguage): string {
  try {
    return new Intl.DisplayNames(intlLocale(uiLanguage), { type: 'region' }).of(code) ?? code;
  } catch {
    return code;
  }
}
