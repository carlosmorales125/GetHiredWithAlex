/**
 * Remembers a language picked in the switcher (localStorage, never a cookie), and on a home page
 * reached from `/` goes to that language. The root's Pages Function can only read Accept-Language;
 * it marks its redirect with `?from=root` so this can correct it. Deep links never move.
 */
import { LANGUAGES } from '../../../src/shared/languages';
import { localePath } from '../i18n/languages';

export const LANGUAGE_KEY = 'alex-language';

/** Where each language's home is. English asks the root not to redirect again. */
const home = (code: string) => (code === 'en' ? '/?lang=en' : localePath(code as 'en', '/'));

export function rememberLanguage(): void {
  document.addEventListener('click', (event) => {
    const link = (event.target as Element | null)?.closest('a[data-pick-language]');
    const picked = link?.getAttribute('data-pick-language');
    if (!picked) return;
    try {
      localStorage.setItem(LANGUAGE_KEY, picked);
    } catch {
      // Storage turned off: the switcher still works, it just isn't remembered.
    }
  });

  const root = document.documentElement;
  if (!root.hasAttribute('data-home')) return;
  const url = new URL(location.href);
  const fromRoot = url.pathname === '/' || url.searchParams.get('from') === 'root';
  if (url.searchParams.has('from') || url.searchParams.has('lang')) {
    url.searchParams.delete('from');
    url.searchParams.delete('lang');
    history.replaceState(history.state, '', url.pathname + url.search + url.hash);
  }
  if (!fromRoot) return;
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(LANGUAGE_KEY);
  } catch {
    return;
  }
  if (!saved || saved === root.dataset.language) return;
  if (LANGUAGES.some((language) => language.code === saved)) location.replace(home(saved));
}
