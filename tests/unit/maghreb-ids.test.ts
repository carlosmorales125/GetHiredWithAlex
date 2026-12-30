import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { isNeverKept, removeForbidden } from '../../src/main/harness/guards/private-details';
import { within } from '../speed';

/** People's own ways of writing each number; every number is made up. */
const LINES = readFileSync(join(import.meta.dirname, '../fixtures/maghreb-id-lines.txt'), 'utf8')
  .split('\n')
  .flatMap((line) => {
    const [, code, kind, text] = /^([A-Z]{2}) (drop|keep|resume) (.*)$/.exec(line) ?? [];
    return code ? [{ code, kind, text: text!.replaceAll('\\n', '\n') }] : [];
  });
const CODES = ['MA', 'DZ', 'TN', 'LY', 'MR', 'SO'];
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
        'CIN n° ',
        'رقم البطاقة الوطنية ',
        'NIN 1 ',
        'RIB 0 0 ',
        'CNSS 1 ',
        'Matricule fiscal 1',
        'EVC Plus 06 ',
        '1234567/M/A/',
        'المعرف الوحيد ',
      ]) {
        const text = piece.repeat(Math.ceil(30_000 / piece.length));
        const start = performance.now();
        isNeverKept('Anything', text, { countries: ['MA'] });
        removeForbidden(text);
        expect(performance.now() - start, piece).toBeLessThan(within(5000));
      }
    },
    within(60_000),
  );
});

describe('numbers below their names and in tables', () => {
  it.each([
    ['Nom | CIN | Ville\nSalma | AB123456 | Rabat', 'AB123456'],
    ['Nom | CIN | Ville\nLeïla | 01234567 | Tunis', '01234567'],
    ['Nom | NNI | Ville\nAminata | 1234567890 | Nouakchott', '1234567890'],
    ['الاسم | رقم البطاقة الوطنية | المدينة\nسلمى | AB123456 | الرباط', 'AB123456'],
    ['Name | National number | City\nHuda | 219870123456 | Misrata', '219870123456'],
    ['Tél. : 22 345 678 - CIN : 01234567', '01234567'],
    ['Matricule fiscal\n1234567MAE001', '1234567MAE001'],
  ])('%s', (text, id) => {
    expect(removeForbidden(text)).not.toContain(id);
  });
  it('keep the phone beside a card', () => {
    expect(removeForbidden('CIN : 01234567\nGSM : 22 345 678')).toContain('22 345 678');
    expect(removeForbidden('CIN : AB123456\nTél. : 06 61 23 45 67')).toContain('06 61 23 45 67');
  });
  it('a card in a phone field is refused', () => {
    expect(isNeverKept('Téléphone', 'CIN 01234567', { countries: ['TN'] })).toBe(true);
    expect(isNeverKept('Téléphone ou CIN', '01234567', { countries: ['TN'] })).toBe(true);
  });
});

describe('phones from Morocco to Somalia', () => {
  /** The code, whether a 0 comes first at home, and how numbers start and how long they are. */
  const PHONES: [string, string, string, [string, number][]][] = [
    [
      'MA',
      '212',
      '0',
      [
        ['6', 9],
        ['7', 9],
        ['5', 9],
      ],
    ],
    [
      'DZ',
      '213',
      '0',
      [
        ['55', 9],
        ['66', 9],
        ['77', 9],
        ['21', 8],
      ],
    ],
    [
      'TN',
      '216',
      '',
      [
        ['2', 8],
        ['5', 8],
        ['98', 8],
        ['71', 8],
      ],
    ],
    [
      'LY',
      '218',
      '0',
      [
        ['91', 9],
        ['92', 9],
        ['94', 9],
        ['21', 9],
      ],
    ],
    [
      'MR',
      '222',
      '',
      [
        ['22', 8],
        ['36', 8],
        ['46', 8],
        ['45', 8],
      ],
    ],
    [
      'SO',
      '252',
      '0',
      [
        ['61', 9],
        ['63', 9],
        ['90', 9],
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
