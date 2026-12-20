import type { CountryCode } from './countries/schema';
import { LANGUAGE_COUNTRIES } from './countries/targets';

interface Language {
  readonly code: string;
  /** The language's own name, shown in pickers. Never translated. */
  readonly name: string;
  readonly dir: 'ltr' | 'rtl';
}

export const LANGUAGES = [
  { code: 'en', name: 'English', dir: 'ltr' },
  { code: 'zh-Hans', name: '简体中文', dir: 'ltr' },
  { code: 'hi', name: 'हिन्दी', dir: 'ltr' },
  { code: 'es', name: 'Español', dir: 'ltr' },
  { code: 'ar', name: 'العربية', dir: 'rtl' },
  { code: 'fr', name: 'Français', dir: 'ltr' },
  { code: 'bn', name: 'বাংলা', dir: 'ltr' },
  { code: 'pt-BR', name: 'Português (Brasil)', dir: 'ltr' },
  { code: 'pt-PT', name: 'Português (Portugal)', dir: 'ltr' },
  { code: 'id', name: 'Bahasa Indonesia', dir: 'ltr' },
  { code: 'ur', name: 'اردو', dir: 'rtl' },
  { code: 'ru', name: 'Русский', dir: 'ltr' },
  { code: 'de', name: 'Deutsch', dir: 'ltr' },
  { code: 'ja', name: '日本語', dir: 'ltr' },
  { code: 'arz', name: 'العربية المصرية', dir: 'rtl' },
  { code: 'mr', name: 'मराठी', dir: 'ltr' },
  { code: 'vi', name: 'Tiếng Việt', dir: 'ltr' },
  { code: 'te', name: 'తెలుగు', dir: 'ltr' },
] as const satisfies readonly Language[];

export type LanguageCode = (typeof LANGUAGES)[number]['code'];

/** English shown right-to-left, for layout tests only. Never offered to users. */
export const PSEUDO_RTL = 'ar-XB';

/** A language the interface can be drawn in: a real one, or the test pseudo-locale. */
export type UiLanguage = LanguageCode | typeof PSEUDO_RTL;

export const LANGUAGE_CODES = LANGUAGES.map((l) => l.code) as [LanguageCode, ...LanguageCode[]];

/**
 * Languages Alex reads on application forms but isn't translated into: Dutch, for Belgium's
 * forms. Each comes with its own submit-blocker words and tests (rule 4) and form labels; the app
 * itself stays in its 18 languages, with no translation files for these.
 */
export const FORM_ONLY_LANGUAGES = ['nl'] as const;

/** A language a form can be written in, as Alex reads it: one of the app's, or a form-only one. */
export type FormLanguage = LanguageCode | (typeof FORM_ONLY_LANGUAGES)[number];

export const FORM_LANGUAGE_CODES = [...LANGUAGE_CODES, ...FORM_ONLY_LANGUAGES] as [
  FormLanguage,
  ...FormLanguage[],
];

export function directionOf(code: UiLanguage): 'ltr' | 'rtl' {
  if (code === PSEUDO_RTL) return 'rtl';
  return LANGUAGES.find((l) => l.code === code)?.dir ?? 'ltr';
}

/** Languages to try, in order, when a text is missing in `code`. */
export function fallbackChain(code: UiLanguage): LanguageCode[] {
  if (code === 'en') return [];
  if (code === 'pt-PT') return ['pt-BR', 'en'];
  if (code === 'arz') return ['ar', 'en'];
  return ['en'];
}

/** The tag to give `Intl`, which doesn't know every code we use. */
export function intlLocale(code: UiLanguage | FormLanguage): string {
  if (code === 'arz') return 'ar-EG';
  if (code === PSEUDO_RTL) return 'en';
  return code;
}

function matchOne(tag: string): LanguageCode | undefined {
  let locale: Intl.Locale;
  try {
    locale = new Intl.Locale(tag);
  } catch {
    return undefined;
  }
  const { language, region } = locale;
  switch (language) {
    case 'pt':
      return region === undefined || region === 'BR' ? 'pt-BR' : 'pt-PT';
    case 'ar':
      return region === 'EG' ? 'arz' : 'ar';
    case 'zh':
      // Traditional Chinese readers are better served by their next preferred language.
      return locale.maximize().script === 'Hans' ? 'zh-Hans' : undefined;
    default:
      return LANGUAGE_CODES.find((code) => code === language);
  }
}

/**
 * Which Portuguese a job's form and documents are in. The job's country decides: Brazil's is
 * Brazilian Portuguese, and the other countries where Portuguese is official (Portugal, Angola,
 * Mozambique...) write European Portuguese, whatever the posting's tag says. Elsewhere, or with the
 * country unknown, the tag's region decides: a bare `pt` is Brazilian, `pt-MZ` European. Null when
 * the tag isn't Portuguese.
 */
export function portugueseFor(tag: string, country: CountryCode | null): 'pt-BR' | 'pt-PT' | null {
  let locale: Intl.Locale;
  try {
    locale = new Intl.Locale(tag);
  } catch {
    return null;
  }
  if (locale.language !== 'pt') return null;
  if (country === 'BR') return 'pt-BR';
  if (country !== null && LANGUAGE_COUNTRIES['pt-PT'].includes(country)) return 'pt-PT';
  return locale.region === undefined || locale.region === 'BR' ? 'pt-BR' : 'pt-PT';
}

/**
 * The language a job's form and documents are in, as one of Alex's 18: from the posting's tag
 * (`es-GQ` is `es`), with the job's country choosing the Portuguese. A regional tag is never a
 * dialect: `ar-EG` is Modern Standard Arabic (`ar`), only `arz` itself is `arz`. Null when the tag
 * isn't a language Alex has, such as `zh-TW`.
 */
export function formLanguageOf(tag: string, country: CountryCode | null): LanguageCode | null {
  const portuguese = portugueseFor(tag, country);
  if (portuguese) return portuguese;
  const exact = LANGUAGE_CODES.find((code) => code.toLowerCase() === tag.toLowerCase());
  if (exact) return exact;
  let locale: Intl.Locale;
  try {
    locale = new Intl.Locale(tag);
  } catch {
    return null;
  }
  if (locale.language === 'zh') return locale.maximize().script === 'Hans' ? 'zh-Hans' : null;
  return LANGUAGE_CODES.find((code) => code === locale.language) ?? null;
}

/** Picks the interface language from the languages set in the operating system. */
export function matchLanguage(systemLanguages: readonly string[]): LanguageCode {
  for (const tag of systemLanguages) {
    const match = matchOne(tag);
    if (match) return match;
  }
  return 'en';
}

/**
 * Decides the interface language. Only languages with translation files count: otherwise the page
 * would say it is in Spanish while showing English, and screen readers would read it wrongly.
 */
export function resolveUiLanguage(options: {
  setting: LanguageCode | null;
  system: readonly string[];
  available: readonly LanguageCode[];
}): LanguageCode {
  const { setting, system, available } = options;
  const wanted = setting ? [setting] : system.flatMap((tag) => matchOne(tag) ?? []);
  for (const code of wanted) {
    const closest = [code, ...fallbackChain(code)].find(
      (candidate) => candidate !== 'en' && available.includes(candidate),
    );
    if (closest) return closest;
    if (code === 'en') return 'en';
  }
  return 'en';
}

/**
 * A language as a model reads it: its English name and its code, such as "Japanese (ja)".
 * Small models don't know every code, and write English when they can't tell.
 */
export function languageForModel(code: string): string {
  let name: string | undefined;
  try {
    name = new Intl.DisplayNames('en', { type: 'language', fallback: 'none' }).of(
      intlLocale(code as UiLanguage),
    );
  } catch {
    name = undefined;
  }
  return name ? `${name} (${code})` : code;
}
