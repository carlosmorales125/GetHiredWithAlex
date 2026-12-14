import type { InitOptions, PostProcessorModule } from 'i18next';
import { PSEUDO_RTL, fallbackChain, intlLocale, type UiLanguage } from './languages';

/** i18next options shared by the interface and the native menus. */
export function i18nOptions(language: UiLanguage): InitOptions {
  return {
    lng: language,
    fallbackLng: (code: string) => fallbackChain(code as UiLanguage),
    load: 'currentOnly',
    defaultNS: 'common',
    postProcess: [pseudoRtl.name],
  };
}

/** i18next-icu picks plural rules by language, so it needs codes `Intl` knows. */
export const icuOptions = { parseLngForICU: (code: string) => intlLocale(code as UiLanguage) };

/** Shows English backwards in the test pseudo-locale, so missed text stands out. */
export const pseudoRtl: PostProcessorModule = {
  type: 'postProcessor',
  name: 'pseudoRtl',
  process: (value: string, _key, _options, translator: { language?: string }) =>
    translator.language === PSEUDO_RTL ? `‮${value}‬` : value,
};
