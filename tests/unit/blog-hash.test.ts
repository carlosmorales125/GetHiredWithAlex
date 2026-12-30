import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';

const BLOG = join(import.meta.dirname, '../../site/src/content/blog');

/** A hash of digits alone, or one such as 41795581312e4200, is a number in YAML, and the site doesn't build. */
it('writes a hash that looks like a number in quotes', () => {
  const bare = readdirSync(BLOG).flatMap((code) =>
    readdirSync(join(BLOG, code))
      .filter((file) => file.endsWith('.md'))
      .filter((file) =>
        /^ {2}hash: \d+(?:e\d+)?$/m.test(readFileSync(join(BLOG, code, file), 'utf8')),
      )
      .map((file) => `${code}/${file}`),
  );
  expect(bare).toEqual([]);
});
