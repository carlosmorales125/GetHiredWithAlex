import { describe, expect, it } from 'vitest';
import type { CountryCode } from '../../src/shared/countries';
import { isNeverKept, removeForbidden } from '../../src/main/harness/guards/private-details';
import { within } from '../speed';

const never = (question: string, answer: string, countries: CountryCode[] = []) =>
  isNeverKept(question, answer, { countries });

/** The same 400 made-up endings on every run. */
const numbers = (first: string, digits: number) => {
  let seed = 11;
  return Array.from({ length: 400 }, () => {
    let text = first;
    for (let at = 0; at < digits; at++) {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      text += Math.floor((seed / 2147483648) * 10);
    }
    return text;
  });
};

/** Country, code, trunk prefix, and how its phones start with how many digits follow. */
const PHONES: [CountryCode, string, string, [string, number][]][] = [
  [
    'SV',
    '503',
    '',
    [
      ['2', 7],
      ['6', 7],
      ['7', 7],
    ],
  ],
  [
    'HN',
    '504',
    '',
    [
      ['2', 7],
      ['3', 7],
      ['8', 7],
      ['9', 7],
    ],
  ],
  [
    'NI',
    '505',
    '',
    [
      ['2', 7],
      ['5', 7],
      ['7', 7],
      ['8', 7],
    ],
  ],
  [
    'PA',
    '507',
    '',
    [
      ['6', 7],
      ['2', 6],
      ['3', 6],
    ],
  ],
  [
    'PY',
    '595',
    '0',
    [
      ['98', 7],
      ['97', 7],
      ['21', 7],
    ],
  ],
  [
    'VE',
    '58',
    '0',
    [
      ['412', 7],
      ['414', 7],
      ['424', 7],
      ['212', 7],
    ],
  ],
];

describe.each(PHONES)('phones of %s', (country, code, trunk, starts) => {
  it(
    "are phones in their own country's phone fields, whatever their digits pass",
    () => {
      for (const [first, digits] of starts)
        for (const phone of numbers(first, digits))
          for (const written of [
            `${trunk}${phone}`,
            `+${code}${phone}`,
            `+${code} ${phone}`,
            `00${code}${phone}`,
          ])
            expect(never('Celular', written, [country]), written).toBe(false);
    },
    within(120_000),
  );
  it(
    'are kept after + on an imported resume',
    () => {
      for (const [first, digits] of starts)
        for (const phone of numbers(first, digits).slice(0, 100))
          expect(removeForbidden(`+${code} ${phone}`), phone).toContain(phone);
    },
    within(120_000),
  );
});

it.each<[CountryCode, string, string]>([
  ['SV', 'Teléfono o DUI', '045678903'],
  ['HN', 'Celular o identidad', '0801199012345'],
  ['NI', 'Teléfono o cédula', '0011904680001F'],
  ['PA', 'Celular o cédula', '8-926-1601'],
  ['PY', 'Celular o C.I.', '4567890'],
  ['VE', 'Celular o cédula', '16852195'],
])('a phone word is no way round an ID named in the same question (%s)', (country, label, id) => {
  expect(never(label, id, [country])).toBe(true);
});

it.each<[CountryCode, string, string]>([
  ['MX', 'Fecha de expedición de la cédula profesional', '12/03/2015'],
  ['PE', 'Teléfono de referencia', '987654321'],
  ['US', 'Order number of your largest project', '45678912'],
  ['US', 'How many NIT students did you teach?', '12,500'],
])('a number that answers another question is kept (%s: %s)', (country, label, answer) => {
  expect(never(label, answer, [country])).toBe(false);
});

it(
  'US numbers in the new countries’ area codes stay phones on a US form',
  () => {
    for (const area of ['503', '504', '505', '507', '412', '414'])
      for (const phone of numbers(`${area}5`, 6))
        for (const written of [phone, `(${area}) ${phone.slice(3, 6)}-${phone.slice(6)}`])
          expect(never('Phone', written, ['US']), written).toBe(false);
  },
  within(120_000),
);

it('an ordinary answer with numbers is still saved', () => {
  for (const answer of [
    'I led 12 people from 2019 to 2023 and cut costs by 15%.',
    'Dirigí a 25 personas en 3 sucursales, con ventas de ₲ 1.250.000.000.',
    'Manejé una cartera de C$ 3,500,000 en 2022.',
    'Administré L 2,400,000 y 14 tiendas.',
    'B/. 45,000 al año',
    'RIF: led the reduction in force of 120 jobs',
  ])
    expect(never('Cuéntenos un logro', answer), answer).toBe(false);
});
