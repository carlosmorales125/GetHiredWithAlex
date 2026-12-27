import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const POSTS = join(import.meta.dirname, '../../site/src/content/blog');
const PUNCTUATION = /[\p{P}\p{S}]/u;
const LETTER = /[^\s\p{P}\p{S}]/u;

/**
 * Pairs of `**` that Markdown shows as asterisks: in "一。**Alex" the closing pair has punctuation
 * before it and a letter right after, so it closes nothing; the opening pair of "بـ**«" is the same
 * the other way round. A space on the letter's side fixes both.
 */
function brokenBold(markdown: string): string[] {
  return markdown.split('\n').flatMap((line) =>
    [...line.matchAll(/\*\*/g)].flatMap(({ index }, count) => {
      const before = [...line.slice(0, index)].at(-1) ?? ' ';
      const after = [...line.slice(index + 2)][0] ?? ' ';
      const broken =
        count % 2 === 0
          ? /\s/.test(after) || (PUNCTUATION.test(after) && LETTER.test(before))
          : /\s/.test(before) || (PUNCTUATION.test(before) && LETTER.test(after));
      return broken ? [line.slice(Math.max(0, index - 30), index + 32)] : [];
    }),
  );
}

describe('bold text in blog posts', () => {
  it('knows the pairs that Markdown leaves as asterisks', () => {
    expect(brokenBold('- **保存しません。**Alex は')).toHaveLength(1);
    expect(brokenBold('الخانة بـ**«الذكاء»**، عشان')).toHaveLength(1);
    expect(brokenBold('- **保存しません。** Alex は')).toEqual([]);
    expect(brokenBold('- **保存しません**。Alex は **a** and **b**.')).toEqual([]);
  });

  for (const language of readdirSync(POSTS))
    it(`shows as bold in every post (${language})`, () => {
      const broken = readdirSync(join(POSTS, language)).flatMap((post) =>
        brokenBold(readFileSync(join(POSTS, language, post), 'utf8')).map((at) => `${post}: ${at}`),
      );
      expect(broken).toEqual([]);
    });
});
