import { createInstance, type i18n } from 'i18next';
import ICU from 'i18next-icu';
import { i18nOptions, icuOptions, pseudoRtl } from '@shared/i18n-options';
import type { LanguageCode, UiLanguage } from '@shared/languages';

const files = import.meta.glob<Record<string, unknown>>(
  '../renderer/src/locales/*/{menu,callback}.json',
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

/** Texts for native menus and the sign-in page in the browser. The interface loads its own in src/renderer/src/i18n. */
export async function createMainI18n(language: UiLanguage): Promise<i18n> {
  const instance = createInstance();
  await instance
    .use(new ICU(icuOptions))
    .use(pseudoRtl)
    .init({ ...i18nOptions(language), resources, ns: ['menu', 'callback'] });
  return instance;
}
