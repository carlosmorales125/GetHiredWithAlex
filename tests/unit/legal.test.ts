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

  it('says it is a draft until a lawyer signs off', () => {
    expect(LEGAL.terms.draft).toBe(true);
    expect(renderLegal(LEGAL.terms.body)).toContain('DRAFT: needs legal review');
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
