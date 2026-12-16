import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import {
  buildPost,
  isStale,
  postHash,
  postProblems,
  readPost,
  textsOfPost,
} from '../../scripts/lib/blog-post';
import type { Chat } from '../../scripts/lib/translate';
import { translateLanguage } from '../../scripts/lib/translate';

const ENGLISH = `---
title: "Tailor a resume without lying"
description: "How Alex rewrites without making things up."
date: 2027-01-15
author: "Quanhex"
tags: ["resumes", "privacy"]
translationKey: "tailor-resume"
translatedFrom: null
heroImage: "../../../assets/blog/tailor-resume/hero.png"
heroAlt: "A resume with highlighted lines"
draft: false
---

Tailoring means choosing what to show. Read the [download page](/download).

## Start with the posting

- Read the requirements.
- Compare them with your resume.

\`\`\`sh
pnpm install
\`\`\`

![A diagram of the fit check](../../../assets/blog/tailor-resume/fit.png)
`;

describe('blog posts for translation', () => {
  it('splits a post into texts, leaving code and the rest of the front matter alone', () => {
    const texts = textsOfPost(readPost(ENGLISH));
    expect([...texts.keys()]).toEqual([
      'post:title',
      'post:description',
      'post:heroAlt',
      'post:tag0',
      'post:tag1',
      'post:block0',
      'post:block1',
      'post:block2',
      'post:block4',
    ]);
    expect(texts.get('post:block1')).toBe('## Start with the posting');
    expect([...texts.values()].join()).not.toContain('pnpm install');
  });

  it('puts a translation back together with the same front matter, code and source hash', () => {
    const post = readPost(ENGLISH);
    const translated = new Map(
      [...textsOfPost(post)].map(([key, text]) => [key, text.replace('Tailor', 'Adapta')]),
    );
    const out = buildPost(post, translated, postHash(ENGLISH));
    const front = parse(out.split('---')[1]!) as Record<string, unknown>;
    expect(front).toMatchObject({
      title: 'Adapta a resume without lying',
      author: 'Quanhex',
      translationKey: 'tailor-resume',
      translatedFrom: { language: 'en', hash: postHash(ENGLISH) },
      heroImage: '../../../assets/blog/tailor-resume/hero.png',
      draft: false,
    });
    expect(out).toMatch(/^date: 2027-01-15$/m);
    expect(out).toContain('```sh\npnpm install\n```');
    expect(readPost(out).blocks).toHaveLength(readPost(ENGLISH).blocks.length);
  });

  it('finds changed links and image paths, and lost list items', () => {
    const english = textsOfPost(readPost(ENGLISH));
    const translated = new Map(english);
    translated.set('post:block0', 'Lee la [página](/descarga).');
    translated.set('post:block4', '![Un diagrama](fit.png)');
    translated.set('post:block2', '- Lee los requisitos.');
    expect(postProblems(english, translated)).toEqual(
      new Map([
        ['post:block0', 'links changed: /download became /descarga'],
        ['post:block2', 'list items changed: 2 became 1'],
        ['post:block4', 'links changed: ../../../assets/blog/tailor-resume/fit.png became fit.png'],
      ]),
    );
  });

  it('knows when the English changed after a translation', () => {
    const post = readPost(ENGLISH);
    const translation = buildPost(post, textsOfPost(post), postHash(ENGLISH));
    expect(isStale(translation, ENGLISH)).toBe(false);
    expect(isStale(translation, ENGLISH.replace('lying', 'lies'))).toBe(true);
  });

  it('translates through the same checked pipeline as the app', async () => {
    const chat: Chat = ({ role, texts }) =>
      Promise.resolve(
        Object.fromEntries(
          Object.entries(texts).map(([key, text]) => [key, role === 'score' ? 0 : text]),
        ),
      );
    const english = textsOfPost(readPost(ENGLISH));
    const result = await translateLanguage({ language: 'es', english, chat });
    expect(result.problems).toEqual([]);
    expect(result.texts.size).toBe(english.size);
  });
});
