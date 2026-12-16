import { Marked } from 'marked';
import { z } from 'zod';
import termsText from '../../legal/terms.md?raw';
import privacyText from '../../legal/privacy.md?raw';

/**
 * The User Agreement and Privacy Policy, from `legal/`: the one source for the app and the site.
 * Both render them with `renderLegal`, so the same version reads the same in both.
 */
const frontMatterSchema = z.object({
  title: z.string().min(1),
  version: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  effective_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  summary: z.string().min(1),
  draft: z.boolean(),
});

export interface LegalDocument {
  title: string;
  version: string;
  effectiveDate: string;
  /** What changed in this version, shown when the user is asked to accept it again. */
  summary: string;
  /** Not yet reviewed by a lawyer. */
  draft: boolean;
  /** The Markdown without its front matter. */
  body: string;
}

export function parseLegal(text: string): LegalDocument {
  const match = /^---\n([\s\S]*?)\n---\n/.exec(text.replace(/\r\n/g, '\n'));
  if (!match) throw new Error('A legal document needs front matter');
  const fields: Record<string, unknown> = {};
  for (const line of match[1]!.split('\n')) {
    const field = /^(\w+):\s*(.*)$/.exec(line);
    if (!field) continue;
    const value = field[2]!.trim();
    fields[field[1]!] =
      value === 'true' ? true : value === 'false' ? false : value.replace(/^(["'])(.*)\1$/, '$2');
  }
  const meta = frontMatterSchema.parse(fields);
  return {
    title: meta.title,
    version: meta.version,
    effectiveDate: meta.effective_date,
    summary: meta.summary,
    draft: meta.draft,
    body: text.replace(/\r\n/g, '\n').slice(match[0].length).trim(),
  };
}

const escape = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const marked = new Marked({
  gfm: true,
  // The texts are ours, but HTML in them would reach a page as code: show it as text instead.
  renderer: { html: ({ text }) => escape(text) },
});

/** The HTML of a legal document's body. */
export function renderLegal(body: string): string {
  return marked.parse(body, { async: false });
}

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
