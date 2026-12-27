import { intlLocale, type FormLanguage, type UiLanguage } from '../languages';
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

/**
 * Names `Intl` gives that aren't the country's official one: Kyrgyzstan is "Кыргызстан" in
 * Russian (its constitution's Russian text), where `Intl` says "Киргизия".
 */
const OFFICIAL_NAMES: Partial<
  Record<UiLanguage | FormLanguage, Readonly<Record<CountryCode, string>>>
> = {
  ru: { KG: 'Кыргызстан' },
  // `Intl` says "সিসিলি", which is Sicily.
  bn: { SC: 'সেশেলস' },
};

/** A country's name in the interface language, or in a form's language. */
export function countryName(code: CountryCode, uiLanguage: UiLanguage | FormLanguage): string {
  const official = OFFICIAL_NAMES[uiLanguage]?.[code];
  if (official) return official;
  try {
    return new Intl.DisplayNames(intlLocale(uiLanguage), { type: 'region' }).of(code) ?? code;
  } catch {
    return code;
  }
}
