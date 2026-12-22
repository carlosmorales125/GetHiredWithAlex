import { createInstance, type i18n } from 'i18next';
import ICU from 'i18next-icu';
import { i18nOptions, icuOptions, pseudoRtl } from '@shared/i18n-options';
import { intlLocale, LANGUAGE_CODES, type LanguageCode, type UiLanguage } from '@shared/languages';
import type { DocumentWords } from './templates/blocks';

const files = import.meta.glob<Record<string, unknown>>(
  '../renderer/src/locales/*/{menu,callback,documents,notifications,voice,common,history,settings}.json',
  {
    eager: true,
    import: 'default',
  },
);

const resources: Record<string, Record<string, Record<string, unknown>>> = {};
for (const [path, texts] of Object.entries(files)) {
  const [code, file] = path.split('/').slice(-2) as [string, string];
  (resources[code] ??= {})[file.replace('.json', '')] = texts;
}

/** Languages that have translation files. */
export const availableLanguages = Object.keys(resources) as LanguageCode[];

/**
 * Texts for native menus, the sign-in page in the browser, and Alex's spoken replies (`voice`, with
 * the names replies take from `common`, `history` and `settings`). The interface loads its own in
 * src/renderer/src/i18n.
 */
export async function createMainI18n(language: UiLanguage): Promise<i18n> {
  const instance = createInstance();
  await instance
    .use(new ICU(icuOptions))
    .use(pseudoRtl)
    .init({
      ...i18nOptions(language),
      resources,
      ns: ['menu', 'callback', 'notifications', 'voice', 'common', 'history', 'settings'],
    });
  return instance;
}

/**
 * The words of a resume or cover letter, in the document's language, which may differ from the
 * app's. Languages without translations yet fall back to English.
 */
export async function documentWords(language: string): Promise<DocumentWords> {
  const code = LANGUAGE_CODES.find((known) => known === language) ?? 'en';
  const instance = createInstance();
  await instance
    .use(new ICU(icuOptions))
    .init({ ...i18nOptions(code), resources, ns: ['documents'], defaultNS: 'documents' });
  const t = instance.getFixedT(code, 'documents');
  const locale = intlLocale(code);
  const list = new Intl.ListFormat(locale, { type: 'unit', style: 'short' });
  const date = new Intl.DateTimeFormat(locale, { dateStyle: 'long' });
  return {
    resume: t('resume'),
    coverLetter: t('coverLetter'),
    section: (name) => t(`section.${name}`),
    dates: (start, end) => t('dates', { start, end }),
    degree: (degree, field) => t('degree', { degree, field }),
    titleAt: (title, place) => t('titleAt', { title, place }),
    skillGroup: (name, skills) => t('skillGroup', { name, skills }),
    languageLevel: (language, level) => t('languageLevel', { language, level }),
    list: (items) => list.format(items),
    date: () => date.format(new Date()),
    spot: (name) => t(`spot.${name}`),
  };
}
