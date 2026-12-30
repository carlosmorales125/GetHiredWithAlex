import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { isNeverKept, removeForbidden } from '../../src/main/harness/guards/private-details';
import { within } from '../speed';

/** People's own ways of writing each number; every number is made up. */
const SECTIONS = new Map(
  readFileSync(join(import.meta.dirname, '../fixtures/pacific-id-lines.txt'), 'utf8')
    .split(/^## /m)
    .filter(Boolean)
    .map((section) => {
      const [name, ...lines] = section.trim().split('\n');
      return [name!, lines.map((line) => line.replaceAll('\\n', '\n'))] as const;
    }),
);
const COUNTRIES = ['fj', 'pg', 'sb', 'ws', 'to', 'tv', 'ki', 'nr', 'mh', 'fm', 'pw'];
const digits = (text: string) => text.replace(/\D/g, '');

describe.each(COUNTRIES)('ID numbers in %s', (code) => {
  const countries = [code.toUpperCase()];

  it('are never kept as an answer or on an imported resume', () => {
    const missed = SECTIONS.get(`${code}-catch`)!.flatMap((line) => [
      ...(isNeverKept('Anything', line, { countries }) ? [] : [`answer: ${line}`]),
      ...(digits(removeForbidden(line)) === '' ? [] : [`resume: ${line}`]),
    ]);
    expect(missed).toEqual([]);
  });

  it('leave phones, employers and counts alone', () => {
    const lost = SECTIONS.get(`${code}-keep`)!.flatMap((line) => [
      ...(isNeverKept('Anything', line, { countries }) ? [`answer: ${line}`] : []),
      ...(removeForbidden(line).trim() === line ? [] : [`resume: ${line}`]),
    ]);
    expect(lost).toEqual([]);
  });
});

describe('phones in the Pacific', () => {
  /** The country's code, and how numbers there start and how long they are. */
  const PHONES: [string, string, [string, number][]][] = [
    [
      'FJ',
      '679',
      [
        ['9', 7],
        ['7', 7],
        ['330', 7],
      ],
    ],
    [
      'PG',
      '675',
      [
        ['7', 8],
        ['81', 8],
        ['321', 7],
      ],
    ],
    [
      'SB',
      '677',
      [
        ['7', 7],
        ['84', 7],
        ['2', 5],
      ],
    ],
    [
      'WS',
      '685',
      [
        ['72', 7],
        ['22', 5],
        ['89', 10],
      ],
    ],
    [
      'TO',
      '676',
      [
        ['771', 7],
        ['20', 5],
      ],
    ],
    [
      'TV',
      '688',
      [
        ['90', 6],
        ['20', 5],
        ['70', 7],
      ],
    ],
    [
      'KI',
      '686',
      [
        ['7201', 8],
        ['6301', 8],
        ['21', 5],
      ],
    ],
    [
      'NR',
      '674',
      [
        ['555', 7],
        ['444', 7],
      ],
    ],
    [
      'MH',
      '692',
      [
        ['455', 7],
        ['625', 7],
      ],
    ],
    [
      'FM',
      '691',
      [
        ['920', 7],
        ['320', 7],
      ],
    ],
    [
      'PW',
      '680',
      [
        ['775', 7],
        ['488', 7],
      ],
    ],
  ];
  it.each(PHONES)('are kept however they are written in %s', (country, code, starts) => {
    const refused = new Set<string>();
    for (const [start, length] of starts)
      for (let at = 0; at < 40; at++) {
        const rest = String((at * 7_919_317) % 10 ** (length - start.length));
        const number = start + rest.padStart(length - start.length, '0');
        // Samoa's ten digits after a bare 685 are thirteen, which may be a card's or another country's ID.
        for (const before of length === 10 ? ['', '+', '00'] : ['', '+', '00', 'code'])
          for (const cut of [0, 3, 4]) {
            const own = cut ? `${number.slice(0, cut)} ${number.slice(cut)}` : number;
            const written =
              before === ''
                ? own
                : `${before === 'code' ? '' : before}${code}${cut ? ' ' : ''}${own}`;
            if (isNeverKept('Mobile phone', written, { countries: [country] }))
              refused.add(written);
          }
      }
    expect([...refused].slice(0, 10)).toEqual([]);
  });
});

describe('long lines with a Pacific ID name', () => {
  it.each(['FNPF ', 'National ID No. ', 'SSN 04-', 'Bank of the ', 'M-PAiSA: '])(
    'are read fast (%s)',
    (part) => {
      const line = part.repeat(Math.ceil(20_000 / part.length));
      const start = performance.now();
      removeForbidden(line);
      expect(performance.now() - start).toBeLessThan(within(2_000));
    },
  );
});
