import { describe, expect, it } from 'vitest';
import type { PersonalItem } from '@shared/personal';
import { unusableAnswer } from '../../src/main/fill/resolve';
import { checkFill } from '../../src/main/harness/guards/fill';
import { isNeverKept } from '../../src/main/harness/guards/private-details';
import { fullProfile, item } from '../fixtures/forms/common-fields';
import { within } from '../speed';

/** A small seeded random generator (mulberry32), so every run draws the same numbers. */
function seeded(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

const COUNT = 200;
const random = seeded(20261219);
const digits = (count: number) =>
  Array.from({ length: count }, () => Math.floor(random() * 10)).join('');
const pick = <T>(list: readonly T[]) => list[Math.floor(random() * list.length)]!;

/** A phone written grouped, as people write it, or with no spaces. */
function written(prefix: string, rest: string, groups: number[]): string {
  if (random() < 0.3) return `${prefix}${rest}`.replace(/ /g, '');
  const parts: string[] = [];
  let at = 0;
  for (const size of groups) {
    parts.push(rest.slice(at, at + size));
    at += size;
  }
  return `${prefix} ${parts.join(random() < 0.5 ? ' ' : '-')}`;
}

/** Each format the review names, with its country and a phone drawn in it. */
const FORMATS: { name: string; country: string; draw: () => string }[] = [
  { name: '+7 9xx', country: 'RU', draw: () => written('+7', `9${digits(9)}`, [3, 3, 2, 2]) },
  { name: '8 9xx', country: 'RU', draw: () => written('8', `9${digits(9)}`, [3, 3, 2, 2]) },
  { name: '+7 7xx', country: 'KZ', draw: () => written('+7', `7${digits(9)}`, [3, 3, 2, 2]) },
  { name: '8 7xx', country: 'KZ', draw: () => written('8', `7${digits(9)}`, [3, 3, 4]) },
  {
    name: '+375 (25|29|33|44)',
    country: 'BY',
    draw: () => written('+375', `${pick(['25', '29', '33', '44'])}${digits(7)}`, [2, 3, 2, 2]),
  },
  {
    name: '80 (25|29|33|44)',
    country: 'BY',
    draw: () => written('8', `0${pick(['25', '29', '33', '44'])}${digits(7)}`, [3, 3, 2, 2]),
  },
  {
    name: '+996 (5|7|9)xx',
    country: 'KG',
    draw: () => written('+996', `${pick(['5', '7', '9'])}${digits(8)}`, [3, 3, 3]),
  },
  {
    name: '0 (5|7|9)xx',
    country: 'KG',
    draw: () => written('0', `${pick(['5', '7', '9'])}${digits(8)}`, [3, 3, 3]),
  },
];
const DRAWN = FORMATS.map((format) => ({
  ...format,
  phones: Array.from({ length: COUNT }, format.draw),
}));

/** Your details without a phone: the person types it at the question, or saves it as an answer. */
const noPhone: PersonalItem[] = fullProfile.filter(({ kind }) => kind !== 'phone');
const typed = (label: string, value: string, jobCountry: string | null, items = noPhone) =>
  checkFill(
    { field: { label, type: 'tel' }, value, source: { kind: 'user' } },
    { items, answers: [], jobCountry, language: 'ru' },
  );

describe('the person’s own phone in a phone field, typed or saved (Review Focus 4)', () => {
  for (const { name, country, phones } of DRAWN)
    it(
      `never refuses ${COUNT} random ${name} phones for a job in ${country}`,
      () => {
        const refused = phones.filter(
          (phone) =>
            ['Телефон', 'Мобильный телефон', 'Phone', 'WhatsApp'].some((question) =>
              isNeverKept(question, phone, { countries: [country] }),
            ) || typed('Телефон', phone, country).ok === false,
        );
        expect(refused).toEqual([]);
      },
      within(120_000),
    );

  it(
    'counts the home country from Your details where the job country is unknown',
    () => {
      for (const { country, phones } of DRAWN) {
        const home = [...noPhone, item('person', { firstName: 'А', lastName: 'Б', country })];
        const refused = phones.filter((phone) => typed('Телефон', phone, null, home).ok === false);
        expect(refused, country).toEqual([]);
      }
    },
    within(120_000),
  );

  it(
    'lets a saved answer with a phone question off for the home country',
    () => {
      for (const { country, phones } of DRAWN) {
        const refused = phones.filter((phone) => unusableAnswer('WhatsApp', phone, [country]));
        expect(refused, country).toEqual([]);
      }
    },
    within(120_000),
  );
});

describe('the same numbers as IDs', () => {
  // The drawn phones whose digits pass an ID number's check when bare in a field for anything:
  // the review's 1 in 5 for +375 and +996, about 1 in 100 for 8 9.. and 8 7..
  const lookAlikes = DRAWN.flatMap(({ country, phones }) =>
    phones
      .map((phone) => phone.replace(/\D/g, ''))
      .filter((bare) => isNeverKept('Anything', bare, { countries: [country] }))
      .map((bare) => ({ country, bare })),
  );

  it('finds enough of them to mean something', () => {
    expect(lookAlikes.length).toBeGreaterThan(20);
  });

  it('still refuses them bare outside a phone field, and labelled in one', () => {
    for (const { country, bare } of lookAlikes) {
      expect(isNeverKept('Комментарий', bare, { countries: [country] }), bare).toBe(true);
      expect(isNeverKept('Телефон', `Aadhaar ${bare}`, { countries: [country] }), bare).toBe(true);
      expect(isNeverKept('Телефон', `CPF: ${bare}`, { countries: [country] }), bare).toBe(true);
    }
  });

  it('refuses an Aadhaar written after "+375" or "+996", even in a phone field', () => {
    // Twelve-digit numbers refused even where certification numbers skip the packs' shapes:
    // Aadhaar's Verhoeff check (or a card number), not a pack's.
    const aadhaar = Array.from(
      { length: 400 },
      () => `${1 + Math.floor(random() * 9)}${digits(11)}`,
    )
      .filter((number) => isNeverKept('Anything', number, { certification: true }))
      .slice(0, 20);
    expect(aadhaar.length).toBeGreaterThan(5);
    for (const number of aadhaar)
      for (const prefix of ['+375 ', '+996 '])
        for (const [question, country] of [
          ['Anything', 'BY'],
          ['Телефон', 'BY'],
          ['Phone', 'KG'],
        ] as const)
          expect(
            isNeverKept(question, `${prefix}${number}`, { countries: [country] }),
            `${prefix}${number} ${question}`,
          ).toBe(true);
  });
});

describe('a number right after "+" is a phone only in its international form', () => {
  /** A СНИЛС with its check number, from nine digits. */
  const snils = (nine: string) => {
    const rest = [...nine].reduce((total, digit, at) => total + Number(digit) * (9 - at), 0) % 101;
    return nine + String(rest === 100 ? 0 : rest).padStart(2, '0');
  };
  /** A CPF with its two check digits, from nine digits. */
  const cpf = (nine: string) => {
    const check = (body: string) => {
      const sum = [...body].reduce(
        (total, digit, at) => total + Number(digit) * (body.length + 1 - at),
        0,
      );
      const rest = sum % 11;
      return rest < 2 ? 0 : 11 - rest;
    };
    const ten = nine + check(nine);
    return ten + check(ten);
  };

  it('refuses an ID starting with a trunk 0 after "+"', () => {
    for (const nine of ['012345678', '098765432', '061234567', '031234567']) {
      expect(isNeverKept('Anything', `+${snils(nine)}`), snils(nine)).toBe(true);
      expect(isNeverKept('Anything', `+${cpf(nine)}`), cpf(nine)).toBe(true);
    }
  });
});
