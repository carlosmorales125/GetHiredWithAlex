import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { CountryCode } from '../../src/shared/countries';
import { isSensitiveLabel, yourselfReason } from '../../src/main/fill/yourself';
import {
  isNeverKept,
  namesForbidden,
  removeForbidden,
} from '../../src/main/harness/guards/private-details';
import { within } from '../speed';

const never = (question: string, answer: string, countries: CountryCode[] = []) =>
  isNeverKept(question, answer, { countries });

/**
 * Lines people write in France, Ivory Coast, Senegal, Canada and Haiti ("## ci-catch", "## ci-keep"; "\n"
 * is a new line). Every number is made up.
 */
const SETS = readFileSync('tests/fixtures/french-id-lines.txt', 'utf8')
  .split(/^## /m)
  .slice(1)
  .map((part) => {
    const [name, ...lines] = part.trim().split('\n');
    return { country: name!.slice(0, 2), kind: name!.slice(3), lines: lines.filter(Boolean) };
  });

describe.each(SETS)('$country, $kind', ({ kind, lines }) => {
  it.each(lines)('%s', (written) => {
    const text = written.replaceAll('\\n', '\n');
    const left = removeForbidden(`Awa Koné\n${text}\nVentes`);
    if (kind === 'keep') expect(left).toContain(text);
    // The name above a number may stay; the number may not.
    else expect(left).not.toContain(text.split('\n').at(-1));
    expect(never('Observations', text)).toBe(kind === 'catch');
  });
});

/** Digits that look random and are the same on every run. */
let seed = 11;
const random = () => {
  seed = (seed + 0x6d2b79f5) >>> 0;
  let mixed = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed);
  return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
};
const digits = (count: number) =>
  Array.from({ length: count }, () => Math.floor(random() * 10)).join('');
const grouped = (text: string, groups: number[], sign: string) => {
  let at = 0;
  return groups.map((size) => text.slice(at, (at += size))).join(sign);
};

/** Country, code, trunk prefix, how its phones start with how many digits follow, and their groups. */
const PHONES: [CountryCode, string, string, string[], number, number[][]][] = [
  [
    'CI',
    '225',
    '',
    ['01', '05', '07', '21', '25', '27'],
    8,
    [
      [2, 2, 2, 2, 2],
      [4, 2, 2, 2],
    ],
  ],
  [
    'SN',
    '221',
    '',
    ['70', '72', '75', '76', '77', '78', '30', '32', '33', '36'],
    7,
    [
      [2, 3, 2, 2],
      [3, 3, 3],
    ],
  ],
  [
    'HT',
    '509',
    '',
    ['22', '28', '29', '31', '34', '37', '40', '43', '98'],
    6,
    [
      [4, 4],
      [2, 2, 2, 2],
    ],
  ],
  [
    'CM',
    '237',
    '',
    ['65', '67', '69', '62', '22', '23', '24'],
    7,
    [
      [1, 2, 2, 2, 2],
      [3, 2, 2, 2],
      [3, 3, 3],
    ],
  ],
  ['GA', '241', '0', ['11', '62', '65', '66', '74', '77'], 6, [[2, 2, 2, 2]]],
  [
    'CD',
    '243',
    '0',
    ['80', '81', '84', '89', '90', '97', '99'],
    7,
    [
      [2, 3, 4],
      [3, 3, 3],
      [2, 3, 2, 2],
    ],
  ],
  ['CG', '242', '', ['04', '05', '06', '22'], 7, [[2, 3, 2, 2]]],
  ['ML', '223', '', ['20', '44', '65', '76', '90', '83'], 6, [[2, 2, 2, 2]]],
  ['BF', '226', '', ['01', '07', '25', '51', '64', '70', '78'], 6, [[2, 2, 2, 2]]],
  [
    'BJ',
    '229',
    '',
    ['0197', '0195', '0190', '0121', '0142', '0161'],
    6,
    [
      [2, 2, 2, 2, 2],
      [4, 2, 2, 2],
    ],
  ],
  ['BJ', '229', '', ['97', '95', '61', '21'], 6, [[2, 2, 2, 2]]],
  ['TG', '228', '', ['90', '93', '97', '70', '79', '22', '26'], 6, [[2, 2, 2, 2]]],
  ['NE', '227', '', ['90', '96', '98', '80', '20', '21'], 6, [[2, 2, 2, 2]]],
  ['TD', '235', '', ['60', '66', '77', '95', '22'], 6, [[2, 2, 2, 2]]],
  [
    'GN',
    '224',
    '',
    ['62', '65', '66', '30'],
    7,
    [
      [3, 2, 2, 2],
      [3, 3, 3],
    ],
  ],
  ['CF', '236', '', ['70', '72', '75', '77', '21', '22'], 6, [[2, 2, 2, 2]]],
  ['MG', '261', '0', ['32', '33', '34', '37', '38', '20'], 7, [[2, 2, 3, 2]]],
  ['SC', '248', '', ['25', '27', '42', '43', '46'], 5, [[1, 3, 3]]],
  ['VU', '678', '', ['51', '71', '77', '89'], 5, [[3, 4]]],
  ['BI', '257', '', ['79', '61', '68', '71', '22'], 6, [[2, 2, 2, 2]]],
  ['RW', '250', '0', ['78', '72', '73', '25'], 7, [[3, 3, 3]]],
  ['DJ', '253', '', ['77', '21', '27'], 6, [[2, 2, 2, 2]]],
  ['KM', '269', '', ['32', '33', '43', '76', '77'], 5, [[3, 2, 2]]],
  ['FR', '33', '0', ['1', '2', '3', '4', '5', '6', '7', '9'], 8, [[1, 2, 2, 2, 2]]],
  ['MC', '377', '', ['93', '97', '99', '61', '45'], 6, [[2, 2, 2, 2]]],
  ['CA', '1', '', ['4162', '5145', '6043', '4389', '9026'], 6, [[3, 3, 4]]],
];

describe.each(PHONES)('phones of %s', (country, code, trunk, starts, rest, groups) => {
  it(
    "are phones in their own country's phone fields, however they are written",
    () => {
      for (const start of starts)
        for (let turn = 0; turn < 40; turn++) {
          const phone = start + digits(rest);
          const written = [
            `${trunk}${phone}`,
            `+${code}${phone}`,
            `+${code} ${phone}`,
            `00${code}${phone}`,
            `00${code} ${phone}`,
          ];
          const sign = [' ', '-', '.'][turn % 3]!;
          for (const sizes of groups) {
            const apart = grouped(phone, sizes, sign);
            written.push(`${trunk}${apart}`, `+${code} ${apart}`, `(+${code}) ${apart}`);
            written.push(`00${code} ${apart}`, `${code} ${apart}`);
          }
          if (country === 'FR') written.push(`+33 (0)${grouped(phone, groups[0]!, sign)}`);
          if (country === 'CA')
            written.push(`(${phone.slice(0, 3)}) ${phone.slice(3, 6)}-${phone.slice(6)}`);
          for (const one of written) expect(never('Téléphone', one, [country]), one).toBe(false);
        }
    },
    within(120_000),
  );
  it(
    'are kept after + on an imported resume',
    () => {
      for (const start of starts)
        for (let turn = 0; turn < 50; turn++) {
          const phone = start + digits(rest);
          expect(removeForbidden(`+${code} ${phone}`), phone).toContain(phone);
        }
    },
    within(120_000),
  );
});

it.each<[CountryCode, string, string]>([
  ['CI', 'Téléphone ou CNI', '1234567890123'],
  ['SN', 'Téléphone ou NIN', '1751198500654'],
  ['CA', 'Phone or SIN', '046 454 286'],
  ['CA', 'Phone or Social Insurance Number', '046454286'],
  ['HT', 'Téléphone ou NINU', '1234567890'],
  ['FR', 'Téléphone ou numéro de sécurité sociale', '185057800608491'],
])('a phone word is no way round an ID named in the same question (%s)', (country, label, id) => {
  expect(never(label, id, [country])).toBe(true);
});

describe("France's numéro de sécurité sociale", () => {
  const withKey = (number: string) =>
    number +
    String(97 - (Number(number.replace('2A', '19').replace('2B', '18')) % 97)).padStart(2, '0');
  const parts = (nir: string, sign: string) => grouped(nir, [1, 2, 2, 2, 3, 3, 2], sign);

  it('is refused anywhere when its key is right, whole or grouped', () => {
    for (const department of ['01', '13', '75', '97', '99', '2A', '2B'])
      for (let turn = 0; turn < 30; turn++) {
        const month = String(1 + Math.floor(random() * 12)).padStart(2, '0');
        const nir = withKey(`${1 + (turn % 2)}${digits(2)}${month}${department}${digits(6)}`);
        for (const line of [nir, parts(nir, ' '), parts(nir, '.'), parts(nir, '-')]) {
          expect(never('Observations', `Vu ${line} hier`), line).toBe(true);
          expect(removeForbidden(`Marie, ${line}, Lyon`), line).not.toContain(line);
        }
      }
  });
  it('with a wrong key, only beside its name', () => {
    const wrong = '1 85 05 78 006 084 92';
    expect(removeForbidden(`Réf. ${wrong}`)).toContain(wrong);
    expect(removeForbidden(`Sécurité sociale : ${wrong}`)).not.toContain(wrong);
  });
});

it('names of a spouse and children are left to the person', () => {
  for (const label of ['Prénoms du conjoint', 'Prénoms des enfants', "Prénoms de l'épouse"]) {
    expect(isSensitiveLabel(label), label).toBe(true);
    expect(namesForbidden(label), label).toBe(true);
  }
  for (const label of ['Prénoms', 'Nom et prénoms'])
    expect(namesForbidden(label), label).toBe(false);
});

describe('IBANs of the French-speaking countries', () => {
  /** The two check digits (ISO 7064, mod 97-10) of a made-up account. */
  const iban = (country: string, length: number) => {
    const account = digits(length - 4);
    const number = `${account}${[...country].map((letter) => letter.charCodeAt(0) - 55).join('')}00`;
    return `${country}${String(98n - (BigInt(number) % 97n)).padStart(2, '0')}${account}`;
  };
  it.each([
    ...['FR 27', 'MC 27', 'CI 28', 'SN 28', 'BJ 28', 'BF 28', 'ML 28', 'NE 28', 'TG 28', 'CM 27'],
    ...['CF 27', 'TD 27', 'KM 27', 'CG 27', 'GA 27', 'GQ 27', 'MG 27', 'MA 28', 'DZ 26'],
  ])('%s, in small letters and with a word glued on', (row) => {
    const [country, length] = row.split(' ');
    const number = iban(country!, Number(length));
    for (const line of [number, number.toLowerCase(), `${number}merci`]) {
      expect(never('Observations', line), line).toBe(true);
      expect(removeForbidden(line), line).not.toContain(number.slice(4));
    }
  });
});

describe('long lines and repeated names', () => {
  const NAMES = [
    ...['CNPS', 'N° CNPS', 'IPRES', 'CMU', 'N° assuré', 'Sécurité sociale', 'N° de sécu', 'NIR'],
    ...["Numéro national d'identification", 'NNI', 'NIN', 'CNI', "Carte nationale d'identité"],
    ...['Carte de séjour', 'Passeport', 'N° permis de conduire', 'Permis de conduire', 'NEPH'],
    ...['Numéro fiscal', 'Compte contribuable', 'NCC', 'NINEA', 'NINU', 'CIN', 'N° étranger'],
    ...['N° de compte', 'Compte Wave', 'RIB', 'SIN', 'Social insurance number', 'Health card'],
    ...[
      'NIU',
      'NIP',
      'NINA',
      'CNIB',
      'IFU',
      'CNSS',
      'CNAMGS',
      'INPS',
      'Identifiant unique',
      'Carte AMO',
      "Carte d'électeur",
      'N° impôt',
      'N° INPP',
      'CAMU',
    ],
    ...['UCI', 'PR card', 'Transit number', 'Extrait de naissance n° ', 'N° ', 'Carte vitale'],
  ];
  const PARTS = [
    ...[' ', '\t', 'a', '1', '1 ', '12 ', '12', '. ', '-', '1-', 'a1', 'n° ', 'no ', 'de ', '('],
    ...[
      'est ',
      '77 123 45 67 ',
      '07 01 02 03 04 ',
      '+33 ',
      '1 000 ',
      '250 000 salariés ',
      'F CFA ',
    ],
    ...['76 12 34 56 ', '6 71 23 45 67 ', '12-0345-1990', '1 28 ', 'P0'],
    ...['1 85 05 78 006 084 ', '1 85 ', '2A', '1/1/2019 ', 'Sécurité sociale ', 'CNPS ', 'CNI '],
  ];
  const slow = (lines: string[], most: number) =>
    lines.filter((line) => {
      const time = () => {
        const start = performance.now();
        removeForbidden(line);
        never('Observations', line);
        return performance.now() - start;
      };
      // A slow line is slow every time; a busy computer is slow once.
      return time() > most && time() > most && time() > most;
    });

  it(
    '30,000 characters of one part are read in about a second',
    () => {
      const lines = PARTS.map(
        (part) => `Sécurité sociale CNPS CNI ${part.repeat(30_000 / part.length)}x`,
      );
      expect(slow(lines, 2000).map((line) => line.slice(0, 60))).toEqual([]);
    },
    within(120_000),
  );
  it(
    'each name stays fast before and after repeated parts',
    () => {
      const lines = NAMES.flatMap((name) =>
        PARTS.flatMap((part) => [
          `${name} ${part.repeat(100)} x 12345678`,
          `12345678 x ${part.repeat(100)} ${name}`,
        ]),
      );
      lines.push(...NAMES.map((name) => `${name} `.repeat(30_000 / (name.length + 1))));
      lines.push(...NAMES.map((name) => `${name} | 07 01 02 03 04\n`.repeat(1000)));
      expect(slow(lines, 1000).map((line) => line.slice(0, 60))).toEqual([]);
    },
    within(300_000),
  );
});

describe("Monaco's residence card", () => {
  it('goes from a resume by any of its names, with its number', () => {
    for (const line of [
      'Resident card: 123456',
      'Resident card no. 123456',
      'Certificat de résidence : 123456',
      'Carte de résident : 123456',
    ])
      expect(removeForbidden(`Awa Koné\n${line}\nVentes`), line).not.toContain('123456');
  });
});

describe('the NPI, an ID in Benin and Guinea and a public number in the US', () => {
  it('is an ID by its French names on every form, also where the country is unknown', () => {
    for (const label of ['N° NPI', 'Numéro NPI', "Numéro personnel d'identification"])
      for (const country of ['BJ', 'GN', 'FR', 'US', null] as const)
        expect(yourselfReason(label, 'fr', country), `${label} ${country}`).toBe('id');
  });

  it("refuses Guinea's eighteen signs whatever the question, and keeps a US nurse's number", () => {
    for (const question of ['NPI', 'NPI number', 'N° NPI'])
      expect(never(question, '190030010204A7C945'), question).toBe(true);
    expect(never('NPI number', '1234567893', ['US'])).toBe(false);
    expect(removeForbidden('RN\nNPI number: 1234567893\nBoston')).toContain('1234567893');
  });
});

it('takes the ethnic origin out of a resume in Arabic', () => {
  expect(removeForbidden('الأصل العرقي: قرعان')).not.toContain('قرعان');
});

describe('personal questions of French-speaking Africa', () => {
  it('takes the marital status in Arabic out of a resume, never the registry office', () => {
    expect(removeForbidden('Awa\nالحالة المدنية: متزوج\nVentes')).toBe('Awa\nVentes');
    expect(removeForbidden('مديرية الحالة المدنية، نجامينا')).toContain('المدنية');
  });

  it.each(['Nationalités', 'VIH', 'Syndicat'])('leaves "%s" to the person', (label) => {
    for (const country of ['BJ', 'TG', 'NE', 'TD', 'GN', 'CF'])
      expect(yourselfReason(label, 'fr', country), country).not.toBeNull();
  });
});
