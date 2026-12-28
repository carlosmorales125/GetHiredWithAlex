import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { CountryCode } from '../../src/shared/countries';
import { isNeverKept, removeForbidden } from '../../src/main/harness/guards/private-details';

/**
 * Lines people write in the United Kingdom, Ireland, Australia and New Zealand ("## gb-catch",
 * "## gb-keep"; "\n" is a new line). Every number is made up or a source's own example.
 */
const SETS = readFileSync('tests/fixtures/english-id-lines.txt', 'utf8')
  .split(/^## /m)
  .slice(1)
  .map((part) => {
    const [name, ...lines] = part.trim().split('\n');
    return {
      country: name!.slice(0, 2).toUpperCase(),
      kind: name!.slice(3),
      lines: lines.filter(Boolean),
    };
  });

describe.each(SETS)('$country, $kind', ({ country, kind, lines }) => {
  it.each(lines)('%s', (written) => {
    const text = written.replaceAll('\\n', '\n');
    const left = removeForbidden(`Jo Murphy\n${text}\nSales`);
    if (kind === 'keep') expect(left).toContain(text);
    // The name above a number may stay; the number may not.
    else expect(left).not.toContain(text.split('\n').at(-1));
    expect(isNeverKept('Anything', text, { countries: [country] })).toBe(kind === 'catch');
  });
});

/** Digits that look random and are the same on every run. */
let seed = 29;
const random = () => {
  seed = (seed + 0x6d2b79f5) >>> 0;
  let mixed = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed);
  return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
};

/** How phones are written in each country; "#" is any digit. */
const PHONES: [CountryCode, string[]][] = [
  [
    'GB',
    [
      '079########',
      '07### ######',
      '07### ### ###',
      '+4479########',
      '+44 77## ######',
      '+44 (0)78## ######',
      '004479########',
      '0044 79## ######',
      '020 7### ####',
      '0161 ### ####',
      '+44 20 7### ####',
      '01### ######',
    ],
  ],
  [
    'IE',
    [
      '087#######',
      '087 ### ####',
      '+35387#######',
      '+353 86 ### ####',
      '+353 (0)87 ### ####',
      '0035385#######',
      '01 ### ####',
      '(021) ### ####',
      '+353 1 ### ####',
    ],
  ],
  [
    'AU',
    [
      '04########',
      '04## ### ###',
      '+614########',
      '+61 4## ### ###',
      '00614########',
      '(03) #### ####',
      '+61 8 #### ####',
      '1300 ### ###',
    ],
  ],
  [
    'NZ',
    [
      '021#######',
      '021 ### ####',
      '021 ### ###',
      '0204#######',
      '+6421#######',
      '+64 21 ### ####',
      '006421#######',
      '(09) ### ####',
      '+64 9 ### ####',
    ],
  ],
];
describe.each(PHONES)('phones in %s', (country, forms) => {
  it.each(forms)('%s is never refused in a phone field', (form) => {
    const refused = Array.from({ length: 400 }, () =>
      form.replace(/#/g, () => String(Math.floor(random() * 10))),
    ).filter((phone) => isNeverKept('Mobile phone', phone, { countries: [country] }));
    expect(refused).toEqual([]);
  });
});

describe('the scan', () => {
  it('reads an ID in a table, and keeps the phone in it', () => {
    const left = removeForbidden(
      'NI number | Mobile\nAB 12 34 56 C | 07911 123456\nTFN\n450 545 269\n0412 345 678',
    );
    expect(left).not.toContain('AB 12 34 56 C');
    expect(left).not.toContain('450 545 269');
    expect(left).toContain('0412 345 678');
  });

  it('stays fast on long lines', () => {
    const started = performance.now();
    for (const piece of [
      'NI number: ',
      'super member ',
      'BSB 062-000 ',
      'IRD: 12-',
      'MORGA',
      '1234567, ',
      'DBS ',
      '- ',
      '1 ',
    ])
      removeForbidden(piece.repeat(Math.ceil(30_000 / piece.length)));
    expect(performance.now() - started).toBeLessThan(15_000);
  });
});
