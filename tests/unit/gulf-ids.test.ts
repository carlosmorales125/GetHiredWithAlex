import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { isNeverKept, removeForbidden } from '../../src/main/harness/guards/private-details';
import { within } from '../speed';

/** People's own ways of writing each number; every number is made up. */
const LINES = readFileSync(join(import.meta.dirname, '../fixtures/gulf-id-lines.txt'), 'utf8')
  .split('\n')
  .flatMap((line) => {
    const [, code, kind, text] = /^([A-Z]{2}) (drop|keep|resume) (.*)$/.exec(line) ?? [];
    return code ? [{ code, kind, text: text!.replaceAll('\\n', '\n') }] : [];
  });
const CODES = ['SA', 'YE', 'AE', 'QA', 'KW', 'BH', 'OM'];
const digits = (text: string) => text.replace(/\P{Nd}/gu, '');

describe.each(CODES)('ID numbers in %s', (code) => {
  const countries = [code];
  const of = (kind: string) =>
    LINES.filter((line) => line.code === code && line.kind === kind).map(({ text }) => text);

  it('are never kept as an answer or on an imported resume', () => {
    expect(of('drop').length).toBeGreaterThan(15);
    const missed = of('drop').flatMap((line) => [
      ...(isNeverKept('Anything', line, { countries }) ? [] : [`answer: ${line}`]),
      ...(digits(removeForbidden(line)) === '' ? [] : [`resume: ${line}`]),
    ]);
    expect(missed).toEqual([]);
  });

  it('leave phones, employers and counts alone', () => {
    const lost = [...of('keep'), ...of('resume')].flatMap((line) => [
      ...(of('keep').includes(line) && isNeverKept('Anything', line, { countries })
        ? [`answer: ${line}`]
        : []),
      ...(removeForbidden(line).trim() === line ? [] : [`resume: ${line}`]),
    ]);
    expect(lost).toEqual([]);
  });
});

describe('long lines', () => {
  it(
    'are read fast',
    () => {
      for (const piece of [
        'Iqama ',
        'رقم الهوية ',
        '2 1 ',
        'CPR / الرقم ',
        '784-1990-',
        'UID: 1 ',
      ]) {
        const text = piece.repeat(Math.ceil(30_000 / piece.length));
        const start = performance.now();
        isNeverKept('Anything', text, { countries: ['SA'] });
        removeForbidden(text);
        expect(performance.now() - start, piece).toBeLessThan(within(5000));
      }
    },
    within(60_000),
  );
});

describe('phones in the Gulf and Yemen', () => {
  /** The code, whether a 0 comes first at home, and how numbers start and how long they are. */
  const PHONES: [string, string, string, [string, number][]][] = [
    [
      'SA',
      '966',
      '0',
      [
        ['5', 9],
        ['11', 9],
      ],
    ],
    [
      'YE',
      '967',
      '',
      [
        ['77', 9],
        ['71', 9],
      ],
    ],
    [
      'AE',
      '971',
      '0',
      [
        ['50', 9],
        ['4', 8],
      ],
    ],
    [
      'QA',
      '974',
      '',
      [
        ['5', 8],
        ['33', 8],
        ['4', 8],
      ],
    ],
    [
      'KW',
      '965',
      '',
      [
        ['5', 8],
        ['6', 8],
        ['2', 8],
      ],
    ],
    [
      'BH',
      '973',
      '',
      [
        ['3', 8],
        ['17', 8],
      ],
    ],
    [
      'OM',
      '968',
      '',
      [
        ['9', 8],
        ['7', 8],
        ['24', 8],
      ],
    ],
  ];
  it.each(PHONES)('are never taken for an ID number in %s', (code, dial, trunk, starts) => {
    // A fixed row of pseudo-random numbers, so a failure can be repeated.
    let seed = 7;
    const next = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
    const refused = new Set<string>();
    for (const [start, length] of starts)
      for (let n = 0; n < 60; n++) {
        let own = start;
        while (own.length < length) own += Math.floor(next() * 10);
        const grouped = `${own.slice(0, -7)} ${own.slice(-7, -4)} ${own.slice(-4)}`.trim();
        for (const written of [
          `${trunk}${own}`,
          `${trunk}${grouped}`,
          `+${dial}${own}`,
          `+${dial} ${grouped}`,
          `00${dial}${own}`,
          `${dial}${own}`,
        ])
          if (isNeverKept('Mobile phone', written, { countries: [code] })) refused.add(written);
      }
    expect([...refused].slice(0, 10)).toEqual([]);
  });
});
