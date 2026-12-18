import { describe, expect, it } from 'vitest';
import { LEGAL, legalLinks, parseLegal, renderLegal } from '../../src/shared/legal';

describe('legal documents', () => {
  it('reads the version, date and change summary of both documents', () => {
    for (const document of [LEGAL.terms, LEGAL.privacy]) {
      expect(document.version).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(document.effectiveDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(document.summary.length).toBeGreaterThan(0);
      expect(document.body).not.toContain('---');
    }
    expect(LEGAL.terms.title).toBe('User Agreement');
    expect(LEGAL.privacy.title).toBe('Privacy Policy');
  });

  it('is no longer a draft after the legal review', () => {
    for (const document of [LEGAL.terms, LEGAL.privacy]) {
      expect(document.draft).toBe(false);
      expect(renderLegal(document.body)).not.toContain('DRAFT');
    }
  });

  it('lets Quanhex change the agreement, sell Alex or close its source later', () => {
    const terms = renderLegal(LEGAL.terms.body);
    expect(terms).toContain('at any time and in any way');
    expect(terms).toContain('including as closed-source software');
    expect(terms).toContain('sell or transfer Alex');
    // Rights already given under the AGPL-3.0 can't be taken back.
    expect(terms).toContain('stay available to you under that license');
  });

  it('renders headings, lists and links, and never raw HTML', () => {
    const html = renderLegal(
      '## Title\n\n- one\n- [two](https://example.com)\n\n<script>alert(1)</script>\n\n<b>x</b>',
    );
    expect(html).toContain('<h2>Title</h2>');
    expect(html).toContain('<li><a href="https://example.com">two</a></li>');
    expect(html).not.toContain('<script');
    expect(html).not.toContain('<b>');
  });

  it('refuses a document without front matter', () => {
    expect(() => parseLegal('# Hello')).toThrow();
  });

  it('lists the links of both documents, so only those can be opened', () => {
    expect(legalLinks()).toContain('https://openrouter.ai/settings/privacy');
    expect(legalLinks()).toContain('mailto:carlos@quanhex.com');
    expect(legalLinks()).not.toContain('https://example.com');
  });
});
