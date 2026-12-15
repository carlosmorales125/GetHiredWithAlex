import { describe, expect, it } from 'vitest';
import { documentHtml } from '../../src/main/templates/html';
import type { Block } from '../../src/main/templates/blocks';

const blocks: Block[] = [
  { kind: 'title', text: 'Ana <López>' },
  { kind: 'subtitle', text: 'Nurse & leader' },
  { kind: 'contact', items: ['ana@example.com', '+1 404 555 0100'] },
  { kind: 'heading', text: 'Experience' },
  { kind: 'entry', title: 'Charge Nurse, Peachtree', meta: '2020 – 2024' },
  { kind: 'bullets', items: ['Led 9 nurses.'] },
];
const options = {
  language: 'ar',
  dir: 'rtl' as const,
  title: 'Ana López – Resume',
  template: 'clear' as const,
  fontCss: '@font-face{}',
  pageSize: 'A4' as const,
  kind: 'resume' as const,
};

describe('documentHtml', () => {
  const html = documentHtml(blocks, options);

  it('says its language, direction and title, for screen readers and the PDF', () => {
    expect(html).toMatch(/^<!DOCTYPE html>\n<html lang="ar" dir="rtl">/);
    expect(html).toContain('<title>Ana López – Resume</title>');
  });

  it('uses real headings and lists, and escapes what the user typed', () => {
    expect(html).toContain('<h1>Ana &lt;López&gt;</h1>');
    expect(html).toContain('<p class="subtitle">Nurse &amp; leader</p>');
    expect(html).toContain('<h2>Experience</h2>');
    expect(html).toContain('<h3>Charge Nurse, Peachtree</h3>');
    expect(html).toContain('<li>Led 9 nurses.</li>');
    // Addresses and numbers keep their own direction inside a right-to-left page.
    expect(html).toContain('<li><bdi>+1 404 555 0100</bdi></li>');
  });

  it('reaches nothing outside the page', () => {
    expect(html).toContain(
      `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; font-src data:">`,
    );
    expect(html).not.toMatch(/https?:\/\/(?!example)/);
    expect(html).toContain('@page { size: A4;');
  });

  it('has two looks', () => {
    expect(documentHtml(blocks, { ...options, template: 'compact' })).toContain('--name: 18pt');
    expect(html).toContain('--name: 22pt');
  });
});
