import i18n from 'i18next';
import ICU from 'i18next-icu';
import { initReactI18next } from 'react-i18next';
import { i18nOptions, icuOptions, pseudoRtl } from '@shared/i18n-options';
import { fallbackChain, LANGUAGES, type UiLanguage } from '@shared/languages';

const files = import.meta.glob<Record<string, unknown>>('../locales/*/*.json', {
  import: 'default',
});

/** Languages with translations. Others would show English under another name. */
export const availableLanguages = LANGUAGES.filter(({ code }) =>
  Object.hasOwn(files, `../locales/${code}/common.json`),
);

/** Loads one language and the ones it falls back to. Files already loaded are skipped. */
async function loadLanguage(language: UiLanguage): Promise<void> {
  const wanted = [language, ...fallbackChain(language)];
  await Promise.all(
    Object.entries(files).map(async ([path, load]) => {
      const [code, file] = path.split('/').slice(-2) as [string, string];
      const namespace = file.replace('.json', '');
      if (!wanted.some((w) => w === code) || i18n.hasResourceBundle(code, namespace)) return;
      i18n.addResourceBundle(code, namespace, await load());
    }),
  );
}

export async function startI18n(language: UiLanguage): Promise<void> {
  await i18n
    .use(new ICU(icuOptions))
    .use(pseudoRtl)
    .use(initReactI18next)
    .init({
      ...i18nOptions(language),
      resources: {},
      ns: ['common'],
      // React already escapes text.
      interpolation: { escapeValue: false },
      react: { useSuspense: false },
    });
  await loadLanguage(language);
  await i18n.changeLanguage(language);
}

/** Switches the language, unless `isCurrent` says a newer change arrived while the texts loaded. */
export async function setLanguage(language: UiLanguage, isCurrent: () => boolean): Promise<void> {
  if (i18n.language === language) return;
  await loadLanguage(language);
  if (isCurrent()) await i18n.changeLanguage(language);
}
