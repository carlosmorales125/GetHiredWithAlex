import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { CountryCode } from '../../src/shared/countries';
import { isNeverKept, removeForbidden } from '../../src/main/harness/guards/private-details';
import { within } from '../speed';

/**
 * Lines people write in the United Kingdom, Ireland, Australia and New Zealand ("## gb-catch",
 * "## gb-keep"; "\n" is a new line). Every number is made up or a source's own example.
 */
const SETS = ['english', 'african-philippine', 'african-maltese', 'caribbean']
  .map((name) => readFileSync(`tests/fixtures/${name}-id-lines.txt`, 'utf8'))
  .join('\n')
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
  [
    'ZA',
    [
      '082#######',
      '07# ### ####',
      '+2782#######',
      '+27 82 ### ####',
      '002782#######',
      '0027 82 ### ####',
      '2782#######',
      '+27 (0)82 ### ####',
      '(021) ### ####',
      '+27 11 ### ####',
    ],
  ],
  [
    'NA',
    [
      '081#######',
      '081 ### ####',
      '+26481#######',
      '+264 81 ### ####',
      '0026481#######',
      '26481#######',
      '061 ### ###',
      '+264 61 ### ###',
    ],
  ],
  [
    'BW',
    [
      '7#######',
      '7# ### ###',
      '+2677#######',
      '+267 7# ### ###',
      '002677#######',
      '2677#######',
      '391 ####',
      '+267 391 ####',
    ],
  ],
  [
    'NG',
    [
      '080########',
      '234819#######',
      '234719#######',
      '234919#######',
      '2340803#######',
      '0803 ### ####',
      '070########',
      '09#########',
      '+23480########',
      '+234 803 ### ####',
      '0023480########',
      '23480########',
      '0201 ### ####',
    ],
  ],
  [
    'GH',
    [
      '024#######',
      '024 ### ####',
      '055#######',
      '+23324#######',
      '+233 24 ### ####',
      '0023324#######',
      '23324#######',
      '030 2## ####',
    ],
  ],
  [
    'PH',
    [
      '0917#######',
      '0917 ### ####',
      '0917-###-####',
      '+63917#######',
      '+63 917 ### ####',
      '0063917#######',
      '63917#######',
      '(02) 8### ####',
      '032 ### ####',
    ],
  ],
  [
    'KE',
    [
      '07########',
      '0712 ######',
      '011# ######',
      '+2547########',
      '+254 7## ### ###',
      '+254 (0)7## ######',
      '2547########',
      '002547########',
      '020 #######',
      '+254 20 ### ####',
    ],
  ],
  [
    'UG',
    [
      '07########',
      '07## ######',
      '+2567########',
      '+256 7## ### ###',
      '2567########',
      '002567########',
      '0414 ######',
      '+256 41# ### ###',
    ],
  ],
  [
    'TZ',
    [
      '07########',
      '06## ### ###',
      '+2557########',
      '+255 6## ### ###',
      '2557########',
      '002557########',
      '022 ### ####',
      '+255 22 ### ####',
    ],
  ],
  [
    'ZM',
    [
      '0977######',
      '0977 ######',
      '+26097#######',
      '+260 97# ### ###',
      '26097#######',
      '0026097#######',
      '0211 ######',
      '+260 211 ######',
    ],
  ],
  [
    'ZW',
    [
      '077#######',
      '0772 ### ###',
      '+26377#######',
      '+263 77 ### ####',
      '26377#######',
      '0026377#######',
      '+263 (0)77 ### ####',
      '+263 242 ######',
    ],
  ],
  [
    'MW',
    [
      '099#######',
      '0991 ## ## ##',
      '+26588#######',
      '+265 99# ### ###',
      '26599#######',
      '0026599#######',
      '01 ### ###',
      '+265 21# ### ###',
    ],
  ],
  [
    'MU',
    [
      '5#######',
      '5### ####',
      '+2305#######',
      '+230 5### ####',
      '2305#######',
      '002305#######',
      '2## ####',
      '+230 2## ####',
    ],
  ],
  [
    'LS',
    [
      '5#######',
      '5### ####',
      '+2665#######',
      '+266 6### ####',
      '2665#######',
      '002665#######',
      '+266 22## ####',
    ],
  ],
  [
    'SZ',
    [
      '7#######',
      '7### ####',
      '+2687#######',
      '+268 7### ####',
      '2687#######',
      '002687#######',
      '+268 24## ####',
    ],
  ],
  [
    'SS',
    [
      '092#######',
      '092# ### ###',
      '+21192#######',
      '+211 92# ### ###',
      '21192#######',
      '0021192#######',
      '+211 1## ### ###',
    ],
  ],
  [
    'SD',
    [
      '09########',
      '091 ### ####',
      '+2499########',
      '+249 9# ### ####',
      '2499########',
      '002499########',
      '+249 183 ### ###',
    ],
  ],
  [
    'LR',
    [
      '077#######',
      '0886 ### ###',
      '+23177#######',
      '+231 77 ### ####',
      '23177#######',
      '0023188#######',
      '0555######',
      '+2312#######',
    ],
  ],
  [
    'SL',
    [
      '076######',
      '076 ######',
      '+23276######',
      '+232 76 ######',
      '23276######',
      '0023276######',
      '+232 22 ######',
    ],
  ],
  ['GM', ['301####', '301 ####', '+220301####', '+220 701 ####', '220301####', '00220301####']],
  [
    'MT',
    [
      '79######',
      '7912 ####',
      '+35679######',
      '+356 79## ####',
      '35679######',
      '0035679######',
      '+356 21## ####',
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

  it('refuses an ID in a phone field that asks for one too, and an ID under an ordinary question', () => {
    expect(isNeverKept('Phone or NIN', '23480312345678', { countries: ['NG'] })).toBe(true);
    for (const [country, text] of [
      ['ZA', 'My ID is 900515 5042 08 8, call me'],
      ['BW', 'I have an Omang (123412345)'],
      ['KE', 'My PIN is A012345678Z'],
      ['UG', 'Registered as CM90012345ABCD'],
      ['TZ', 'Card 19900314-11101-00001-23'],
      ['GH', 'I hold GHA-123456789-0'],
      ['PH', 'My SSS number is 34-1234567-8'],
      ['NG', 'My BVN is 22212345678'],
      ['KE', 'Jane Wanjiru, ID No. 12345678, Nairobi'],
      ['KE', 'ID: 12345678'],
      ['PH', 'SSS ID: 34-1234567-8'],
      ['PH', 'PHIC No.: 12-345678901-2'],
      ['GH', 'SSNIT ID C018501234567'],
      ['BW', 'Omang card number: 123412345'],
      ['ZA', 'Tax No: 1234567890'],
      ['NG', 'Acct No: 1012345678 Zenith'],
      ['NG', 'Union Bank of Nigeria 0123456789'],
      ['NG', 'GTBank Plc 0123456789'],
      ['GH', 'GHA - 712345678 - 9'],
      ['KE', 'NSSF: 2012345678'],
    ] as const)
      expect(
        isNeverKept('Why do you want to work here?', text, { countries: [country] }),
        text,
      ).toBe(true);
  });

  it('refuses names that count only on the country’s own forms, and keeps them on a resume', () => {
    for (const [country, text] of [
      ['MT', 'PE number: 123456'],
      ['SS', 'Personal number: 1234567890'],
    ] as const) {
      expect(isNeverKept('Anything', text, { countries: [country] }), text).toBe(true);
      expect(isNeverKept('Anything', text, { countries: ['US'] }), text).toBe(false);
    }
    expect(removeForbidden('Jo\nPE No. 123456\nSales')).toContain('PE No. 123456');
  });

  it('keeps ordinary lines that hold such names or forms', () => {
    for (const line of [
      'Part number A012345678Z',
      'JANE TAN\n81234567',
      'Mr TAN: 81234567',
      'Part 12-345678-A-01, wing spar',
      'P/N 65-1234567-B-12',
      'PE License No. 123456',
      'National No: 18005551234',
      'EC 3.4.21.4 trypsin assays',
      'Asset ID 12345M',
      '8801312345678',
      'Orange Money, 2016-2019, agent',
      'NRC license 123456, reactor operator',
      'NIC teaming on 1200 hosts',
      'PMP (ID #1234567890)',
      'Scopus Author ID: 57200123456',
      'ORCID 0000-0002-1825-0097 | Scopus ID: 57200123456',
      'Credential ID: 12345678901',
      'Credential ID: 23110512345',
      'Scopus Author ID: 57010123456',
      'Order ID: 9001015009087',
      'PMP, ID No. 1234567',
      'OSHA 30, ID No 36123456, Acme Corp',
      'ServSafe | ID: 12345678',
      'Git SHA: 1234567',
      'HSC/SSC No. 1234567',
      'NREMT, National Registration No. E1234567',
      'Registered Dietitian, CDR National Registration No. 86012345',
      'Reference: Jane Smith, First Bank 2125551234',
      'Teller, First Bank 9045551234, 2015-2019',
      'Branch manager, Union Bank, 9876543210',
      'League of Women Voters, voter registration: 2016-2020',
      'Voter registration: 12345 new voters in Maricopa County',
      'Zenith Bank 1200000000 loan book',
      'Certificate A123456789C issued by Coursera',
      'EAN 8001015009087',
      'SSC No. 123456',
      'NHIS number 12345678 records of patients analysed',
      'ServSafe, ID # 123456789',
      'Model CM90123456ABCD',
      'Project ID number 27123456, delivered on time',
      'SHA-256, TLS 1.3 and RSA 4096',
      'VIN decoding for 1HGCM82633A004352',
      'SSS 2020 audit, 34 branches',
      'PRC License No. 0123456, civil engineer',
      'Employee ID system for 12,000 staff',
      'EAN 9780306406157',
      'Timestamps such as 1766880000000',
      'Student ID card printing, 2015-2019',
      'NSSF, 2016-2019, claims officer',
      'Index number theory, 2012',
      'Bank account reconciliation, 1,200 a month',
    ])
      expect(removeForbidden(`Jo Murphy\n${line}\nSales`), line).toContain(line);
  });

  it('reads several IDs under their names, in a table and in lines', () => {
    const left = removeForbidden(
      'SSS | PhilHealth | Pag-IBIG\n34-1234567-8 | 12-345678901-2 | 1234-5678-9012\n\nPag-IBIG No.\n1234-5678-9013',
    );
    expect(left).not.toMatch(/\d{4}/);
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
      'ID number ',
      'voter ',
      'VIN ',
      'A0123',
      '900515 5042 ',
      'GHA-',
      'UBA ',
      'NRC 1234',
      'TAN 1',
      'national id A1',
      '63-123456 ',
      'R140394',
      'bank of Malta account ',
      'national ',
      '- ',
      '1 ',
    ])
      removeForbidden(piece.repeat(Math.ceil(30_000 / piece.length)));
    expect(performance.now() - started).toBeLessThan(within(15_000));
  });
});
