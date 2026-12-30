import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { isNeverKept, removeForbidden } from '../../src/main/harness/guards/private-details';
import { within } from '../speed';

/** People's own ways of writing each number; every number is made up. */
const LINES = readFileSync(join(import.meta.dirname, '../fixtures/levant-id-lines.txt'), 'utf8')
  .split('\n')
  .flatMap((line) => {
    const [, code, kind, text] = /^([A-Z]{2}) (drop|keep|resume) (.*)$/.exec(line) ?? [];
    return code ? [{ code, kind, text: text!.replaceAll('\\n', '\n') }] : [];
  });
const CODES = ['IQ', 'SY', 'JO', 'PS', 'LB'];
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
        'رقم القيد ',
        'رقم الهوية ',
        'N° registre ',
        'Khana ',
        '9 1 ',
        'الرقم الوطني 1 ',
        'IQ20 ',
        '71/',
      ]) {
        const text = piece.repeat(Math.ceil(30_000 / piece.length));
        const start = performance.now();
        isNeverKept('Anything', text, { countries: ['LB'] });
        removeForbidden(text);
        expect(performance.now() - start, piece).toBeLessThan(within(5000));
      }
    },
    within(60_000),
  );
});

describe('numbers below their names and in tables', () => {
  it.each([
    'رقم البطاقة الوطنية\n199012345678',
    'الرقم الوطني\n01020304050',
    'الرقم الوطني\n9871012345',
    'رقم الهوية\n912345678',
    'رقم الهوية\n000012345678',
    'الاسم | الرقم الوطني | الهاتف\nلينا | 9871012345 | لا يوجد',
    'Name | National Card No. | City\nNoor | 199012345678 | Baghdad',
    'Kimlik No\n99123456789',
    'Name | National number | City\nLina | 02010203040 | Aleppo',
    'لينا حداد | الرقم الوطني: ٠١٠٢٠٣٠٤٠٥٠ | دمشق',
    'الهاتف: 0944 123 456 - الرقم الوطني: 01020304050',
  ])('%s', (text) => {
    const long = removeForbidden(text)
      .match(/\p{Nd}{8,}/gu)
      ?.filter((run) => run.length !== 10);
    expect(long ?? []).toEqual([]);
    expect(removeForbidden(text)).not.toMatch(/9871012345|01020304050|02010203040|٠١٠٢٠٣٠٤٠٥٠/);
  });
});

describe('phones from Iraq to Lebanon', () => {
  /** The code, whether a 0 comes first at home, and how numbers start and how long they are. */
  const PHONES: [string, string, string, [string, number][]][] = [
    [
      'IQ',
      '964',
      '0',
      [
        ['77', 10],
        ['75', 10],
        ['1', 8],
      ],
    ],
    [
      'SY',
      '963',
      '0',
      [
        ['94', 9],
        ['99', 9],
        ['11', 9],
      ],
    ],
    [
      'JO',
      '962',
      '0',
      [
        ['79', 9],
        ['77', 9],
        ['6', 8],
      ],
    ],
    [
      'PS',
      '970',
      '0',
      [
        ['59', 9],
        ['56', 9],
        ['2', 8],
      ],
    ],
    [
      'PS',
      '972',
      '0',
      [
        ['59', 9],
        ['56', 9],
      ],
    ],
    [
      'LB',
      '961',
      '',
      [
        ['71', 8],
        ['81', 8],
        ['3', 7],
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
