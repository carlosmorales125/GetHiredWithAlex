import type { TFunction } from 'i18next';
import { directionOf, type UiLanguage } from '@shared/languages';

const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
const escape = (text: string) => text.replace(/[&<>"]/g, (character) => ENTITIES[character]!);

/** The page the user's browser shows after they allow or refuse the connection. */
export function callbackPage(
  outcome: 'approved' | 'denied',
  t: TFunction<'callback'>,
  language: UiLanguage,
): string {
  const title = escape(outcome === 'approved' ? t('approvedTitle') : t('deniedTitle'));
  const message = escape(outcome === 'approved' ? t('approvedMessage') : t('deniedMessage'));
  return `<!doctype html>
<html lang="${language}" dir="${directionOf(language)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>
:root { color-scheme: light dark; font: 1.125rem/1.6 system-ui, sans-serif; }
main { max-width: 34rem; margin: 15vh auto 0; padding: 0 1.5rem; }
h1 { line-height: 1.2; }
</style>
</head>
<body><main><h1>${title}</h1><p>${message}</p></main></body>
</html>`;
}
