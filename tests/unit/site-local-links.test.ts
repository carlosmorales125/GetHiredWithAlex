import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { localHref, localizeBuiltPosts } from '../../site/src/lib/local-links';

describe('links in blog posts', () => {
  it('go to the page in the reader’s language, with the final slash', () => {
    expect(localHref('pt-BR', '/download')).toBe('/pt-br/download/');
    expect(localHref('pt-BR', '/privacy-by-design#encryption')).toBe(
      '/pt-br/privacy-by-design/#encryption',
    );
    expect(localHref('pt-BR', '/')).toBe('/pt-br/');
    expect(localHref('pt-BR', '/blog/rss.xml')).toBe('/pt-br/blog/rss.xml');
    expect(localHref('en', '/download')).toBe('/download/');
  });

  it('leave other sites and anchors alone', () => {
    for (const href of ['https://ollama.com', '#top', '//example.com/x', 'mailto:a@b.co']) {
      expect(localHref('es', href)).toBe(href);
    }
  });

  it('are rewritten only in the body of built post pages', () => {
    const dist = mkdtempSync(join(tmpdir(), 'alex-links-'));
    try {
      const page = () =>
        `<a href="/blog/">Back</a><article><div class="post-body"><p><a href="/download">x</a> <a href="https://a.b/">y</a></p></div></article><a href="/faq">f</a>`;
      for (const path of ['es/blog/post', 'blog/post', 'es/blog/tags/cv']) {
        mkdirSync(join(dist, path), { recursive: true });
        writeFileSync(join(dist, path, 'index.html'), page());
      }
      expect(localizeBuiltPosts(dist)).toBe(2);
      const es = readFileSync(join(dist, 'es/blog/post/index.html'), 'utf8');
      expect(es).toContain('<a href="/es/download/">x</a>');
      expect(es).toContain('<a href="https://a.b/">y</a>');
      expect(es).toContain('<a href="/blog/">Back</a>');
      expect(es).toContain('<a href="/faq">f</a>');
      expect(readFileSync(join(dist, 'blog/post/index.html'), 'utf8')).toContain(
        '<a href="/download/">x</a>',
      );
      expect(readFileSync(join(dist, 'es/blog/tags/cv/index.html'), 'utf8')).toContain(
        '<a href="/download">x</a>',
      );
    } finally {
      rmSync(dist, { recursive: true, force: true });
    }
  });
});
