import { parseLegal } from './legal-text';
import termsText from '../../legal/terms.md?raw';
import privacyText from '../../legal/privacy.md?raw';

/** The User Agreement and Privacy Policy, from `legal/`: the one source for the app and the site. */
export { parseLegal, renderLegal, type LegalDocument } from './legal-text';

export const LEGAL = {
  terms: parseLegal(termsText),
  privacy: parseLegal(privacyText),
} as const;

export type LegalName = keyof typeof LEGAL;

/** Every link in the legal documents: the only addresses their reading view may open. */
export function legalLinks(): string[] {
  const links = new Set<string>();
  for (const document of Object.values(LEGAL)) {
    for (const [, url] of document.body.matchAll(/\]\(([^)\s]+)\)/g)) links.add(url!);
  }
  return [...links];
}
