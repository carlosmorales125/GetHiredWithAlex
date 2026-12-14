import { createInstance, type i18n } from 'i18next';
import ICU from 'i18next-icu';
import { i18nOptions, icuOptions, pseudoRtl } from '@shared/i18n-options';
import type { LanguageCode, UiLanguage } from '@shared/languages';

const menuFiles = import.meta.glob<Record<string, unknown>>('../renderer/src/locales/*/menu.json', {
  eager: true,
  import: 'default',
});

const resources = Object.fromEntries(
  Object.entries(menuFiles).map(([path, menu]) => [path.split('/').at(-2)!, { menu }]),
);

/** Languages that have translation files. */
export const availableLanguages = Object.keys(resources) as LanguageCode[];

/** Texts for native menus. The interface loads its own in src/renderer/src/i18n. */
export async function createMainI18n(language: UiLanguage): Promise<i18n> {
  const instance = createInstance();
  await instance
    .use(new ICU(icuOptions))
    .use(pseudoRtl)
    .init({ ...i18nOptions(language), resources, ns: ['menu'] });
  return instance;
}
