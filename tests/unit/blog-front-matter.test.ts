import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/**
 * The site refuses to build with a longer title or description (`site/src/content.config.ts`), and
 * `pnpm site:check` builds stand-in posts, so the real ones are checked here.
 */
const BLOG = new URL('../../site/src/content/blog/', import.meta.url).pathname;

describe('the front matter of every post', () => {
  it.each(readdirSync(BLOG))('fits the limits in %s', (code) => {
    const wrong = readdirSync(`${BLOG}${code}`)
      .filter((file) => file.endsWith('.md'))
      .flatMap((file) => {
        const text = readFileSync(`${BLOG}${code}/${file}`, 'utf8');
        const field = (name: string) => {
          const value = new RegExp(`^${name}: (.*)$`, 'mu').exec(text)?.[1] ?? '';
          return value.startsWith('"')
            ? (JSON.parse(value) as string)
            : value.replace(/^'|'$/g, '');
        };
        return (
          [
            ['title', 60],
            ['description', 155],
          ] as const
        )
          .filter(([name, most]) => field(name) === '' || field(name).length > most)
          .map(([name]) => `${file}: ${name}, ${field(name).length} characters`);
      });
    expect(wrong).toEqual([]);
  });
});
