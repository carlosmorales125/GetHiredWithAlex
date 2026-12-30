import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { packFor } from '@shared/countries';
import { addressLayout } from '@shared/countries/address';
import { addressLine, streetAndNumber } from '@shared/countries/address-line';
import { resumeConventions } from '@shared/countries/resume';
import { FORM_LANGUAGE_CODES, LANGUAGE_CODES } from '@shared/languages';
import type { PersonalItem } from '@shared/personal';
import { labelKey } from '../../src/main/fill/field-labels';
import { planPage } from '../../src/main/fill/plan-page';
import { mayPlace, resolveField, type FormField, type Profile } from '../../src/main/fill/resolve';
import { isSensitiveLabel, labelLanguage, yourselfReason } from '../../src/main/fill/yourself';
import { checkFill } from '../../src/main/harness/guards/fill';
import { isNeverKept, removeForbidden } from '../../src/main/harness/guards/private-details';
import { mayKeep } from '../../src/main/personal/draft';
import type { PageField } from '../../src/main/mcp/snapshot';
import { fullProfile, item } from '../fixtures/forms/common-fields';
import { within } from '../speed';

const removed = (line: string) => removeForbidden(`Keep\n${line}\nAnd this`) === 'Keep\nAnd this';
const never = (answer: string, question = 'Anything', countries: string[] = []) =>
  isNeverKept(question, answer, { countries });

/**
 * Belgium's national register number: the birth date YYMMDD, a three-digit order number and two
 * check digits, 97 less the nine digits modulo 97; for a birth from 2000 on, a 2 goes before the
 * nine digits (Rijksregister, TI000; sources in `be.ts`).
 */
function beNumber(nine: string, from2000 = false): string {
  const rest = Number(BigInt(`${from2000 ? '2' : ''}${nine}`) % 97n);
  return nine + String(97 - rest).padStart(2, '0');
}
/** A post-2000 national number whose check digits are wrong. */
const born2001Wrong = () => '01123112352';
const beWritten = (number: string) =>
  `${number.slice(0, 2)}.${number.slice(2, 4)}.${number.slice(4, 6)}-${number.slice(6, 9)}.${number.slice(9)}`;

/**
 * Belgium's eID card number: ten digits and two check digits, the ten modulo 97, or 97 when that
 * is 0 (python-stdnum be.eid; sources in `be.ts`).
 */
function beCard(ten: string): string {
  const rest = Number(BigInt(ten) % 97n);
  return ten + String(rest === 0 ? 97 : rest).padStart(2, '0');
}
const cardWritten = (card: string) => `${card.slice(0, 3)}-${card.slice(3, 10)}-${card.slice(10)}`;

/** The Luhn check digit of a payload. */
function luhnDigit(payload: string): string {
  let sum = 0;
  [...payload].reverse().forEach((digit, at) => {
    let value = Number(digit);
    if (at % 2 === 0) value *= 2;
    sum += value > 9 ? value - 9 : value;
  });
  return String((10 - (sum % 10)) % 10);
}

const VERHOEFF_D = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
  [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
  [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
  [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
  [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
  [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
];
const VERHOEFF_P = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
  [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
  [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
  [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
  [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
];
const VERHOEFF_INV = [0, 4, 3, 2, 1, 5, 6, 7, 8, 9];

/** The Verhoeff check digit of a payload. */
function verhoeffDigit(payload: string): string {
  let check = 0;
  [...payload].reverse().forEach((digit, at) => {
    check = VERHOEFF_D[check]![VERHOEFF_P[(at + 1) % 8]![Number(digit)]!]!;
  });
  return String(VERHOEFF_INV[check]);
}

/**
 * Luxembourg's national identification number (matricule): the birth date YYYYMMDD, three digits
 * unique per birth date, a Luhn check digit and a Verhoeff check digit, both over the first eleven
 * (OECD's TIN sheet for Luxembourg, ACD; sources in `lu.ts`).
 */
const luNumber = (eleven: string) => eleven + luhnDigit(eleven) + verhoeffDigit(eleven);

describe('the check digits the tests use', () => {
  it('match the worked examples', () => {
    // Rijksregister TI000: "42.01.22.051-81", a man born on 22 January 1942.
    expect(beNumber('420122051')).toBe('42012205181');
    // python-stdnum be.nn: 85.07.30-033.28, and 17 07 30 033 84 (born 2017).
    expect(beNumber('850730033')).toBe('85073003328');
    expect(beNumber('170730033', true)).toBe('17073003384');
    // python-stdnum be.eid: 591-1917064-58 and 591-2010999-97 (remainder 0).
    expect(beCard('5911917064')).toBe('591191706458');
    expect(beCard('5912010999')).toBe('591201099997');
    // en.wikipedia "Luhn algorithm" (7992739871 → 3) and "Verhoeff algorithm" (236 → 3).
    expect(luhnDigit('7992739871')).toBe('3');
    expect(verhoeffDigit('236')).toBe('3');
  });
});

// Every number here is made up to fit the shape; none is a real person's.
const BE_NN = beNumber('900315123');
const BE_NN_2000 = beNumber('050712246', true);
// A bis number: the month plus 40 (born in 1988, month and day not known at registration).
const BE_BIS = beNumber('884007357');
const BE_CARD = beCard('5920481736');
const LU_NN = luNumber('19830812470');
const LU_NN_GROUPED = `${LU_NN.slice(0, 4)} ${LU_NN.slice(4, 6)} ${LU_NN.slice(6, 8)} ${LU_NN.slice(8)}`;

describe('Dutch is read on forms, never an app language', () => {
  it('keeps the app in its 18 languages, with no Dutch translation files', () => {
    expect(LANGUAGE_CODES).toHaveLength(18);
    expect(LANGUAGE_CODES).not.toContain('nl');
    expect(FORM_LANGUAGE_CODES).toContain('nl');
    expect(existsSync(join(__dirname, '../../src/renderer/src/locales/nl'))).toBe(false);
  });
});

describe('the Luxembourg and Belgium packs', () => {
  it('are registered, unchecked, with their languages and conventions', () => {
    const lu = packFor('LU')!;
    const be = packFor('BE')!;
    expect(lu.languages).toEqual(['fr', 'de']);
    expect(lu.formLanguages).toEqual(['fr', 'de', 'en']);
    expect(be.languages).toEqual(['fr', 'de']);
    expect(be.formLanguages).toEqual(['nl', 'fr', 'de', 'en']);
    for (const pack of [lu, be]) {
      expect(pack.familyFirstLanguages).toEqual([]);
      expect(pack.nameReading).toBe(false);
      expect(pack.address).toEqual({ splitNumber: true, registered: false });
      expect(pack.usEqualOpportunity).toBe(false);
      expect(pack.verified).toBe(false);
      expect(pack.resume.pageSize).toBe('A4');
      expect(pack.sources.length, pack.code).toBeGreaterThanOrEqual(5);
    }
    // ADEM's guide: the date of birth and a photo are optional, and its examples hold both.
    // VDAB: the date of birth among the personal details; a photo only if asked or wanted.
    expect(lu.resume).toEqual({ photo: 'common', dateOfBirth: 'common', pageSize: 'A4' });
    expect(be.resume).toEqual({ photo: 'avoid', dateOfBirth: 'common', pageSize: 'A4' });
    expect(resumeConventions('LU')).toEqual({ note: true, spots: [] });
    expect(resumeConventions('BE')).toEqual({ note: true, spots: [] });
  });

  it('list an ID label for every ID item and a sensitive label for every sensitive item in each form language', () => {
    for (const code of ['LU', 'BE']) {
      const pack = packFor(code)!;
      for (const language of pack.formLanguages)
        for (const { id, labels, exact } of [...pack.idFields, ...pack.sensitiveQuestions])
          expect(
            (labels[language]?.length ?? 0) + (exact?.[language]?.length ?? 0),
            `${code} ${id} in ${language}`,
          ).toBeGreaterThan(0);
    }
  });

  it('ask for a four-digit postal code, in Luxembourg also with its L-', () => {
    const be = addressLayout('BE').postalPattern!;
    expect(be.test('1000')).toBe(true);
    expect(be.test('10000')).toBe(false);
    const lu = addressLayout('LU').postalPattern!;
    for (const code of ['1234', 'L-1234', 'l-1234', 'L1234'])
      expect(lu.test(code), code).toBe(true);
    expect(lu.test('12345')).toBe(false);
  });

  it('write the house number after the street in Belgium, before it in Luxembourg', () => {
    expect(streetAndNumber({ street: 'Wetstraat', number: '16', country: 'BE' })).toBe(
      'Wetstraat 16',
    );
    expect(streetAndNumber({ street: 'route de Berlin', number: '71', country: 'LU' })).toBe(
      '71 route de Berlin',
    );
    for (const postalCode of ['1234', 'L-1234'])
      expect(
        addressLine({
          street: 'route de Berlin',
          number: '71',
          unit: '',
          city: 'Dudelange',
          area: '',
          region: '',
          postalCode,
          country: 'LU',
        }),
        postalCode,
      ).toBe('71 route de Berlin, L-1234 Dudelange');
  });
});

const others = fullProfile.filter(
  ({ kind }) => kind !== 'address' && kind !== 'person' && kind !== 'phone',
);
const lotte = item('person', { firstName: 'Lotte', lastName: 'Peeters', country: 'BE' });
const antwerp = item('address', {
  street: 'Meir',
  number: '12',
  unit: '3',
  city: 'Antwerpen',
  region: 'Antwerpen',
  postalCode: '2000',
  country: 'BE',
});
const brussels = item('address', {
  street: 'Rue de la Loi',
  number: '16',
  unit: '2',
  city: 'Bruxelles',
  postalCode: '1000',
  country: 'BE',
});
const claire = item('person', { firstName: 'Claire', lastName: 'Weber', country: 'LU' });
const dudelange = item('address', {
  street: 'route de Berlin',
  number: '71',
  city: 'Dudelange',
  postalCode: '1234',
  country: 'LU',
});
const phone = (number: string) => item('phone', { number, primary: true });

function withItems(
  items: PersonalItem[],
  language: Profile['language'] = 'fr',
  jobCountry: string | null = 'BE',
): Profile {
  return { items, bank: () => null, language, now: new Date('2026-12-19T12:00:00Z'), jobCountry };
}
const fill = (field: FormField, profile: Profile) => {
  const result = resolveField(field, profile);
  return result.kind === 'fill' ? result.value : result;
};
const guarded = (field: FormField, profile: Profile) => {
  const result = resolveField(field, profile);
  expect(result.kind, field.label).toBe('fill');
  if (result.kind !== 'fill') return;
  expect(
    checkFill(
      { field, value: result.value, source: result.source },
      {
        items: profile.items,
        answers: [],
        jobCountry: profile.jobCountry,
        language: profile.language,
      },
    ),
    field.label,
  ).toEqual({ ok: true });
};

const pageField = (label: string, ref: string): PageField => ({
  ref,
  label,
  kind: 'value',
  type: 'text',
  required: true,
  filled: false,
});
function planned(
  labels: string[],
  items: PersonalItem[],
  language: 'fr' | 'de' | 'en',
  jobCountry: string,
) {
  const result = planPage({
    page: {
      url: 'https://jobs.example.com/apply',
      title: 'Apply',
      outline: [],
      fields: labels.map((label, at) => pageField(label, `e${at}`)),
      buttons: [],
    },
    setup: {
      items,
      answers: [],
      company: 'Exemple SA',
      language,
      jobCountry,
      files: { resume: null, cover_letter: null },
    } as never,
    given: {},
    drafted: {},
    tries: {},
    uploaded: [],
  });
  expect(result.next).toBe('act');
  if (result.next !== 'act') return {};
  return Object.fromEntries(result.plan.map(({ label, shown }) => [label, shown]));
}

describe('Dutch forms fill (Review Focus 5)', () => {
  const belgian = [...others, lotte, antwerp, phone('+32 470 12 34 56')];
  const split = { streetNumber: true, unit: true, firstName: true };

  it('fills Voornaam, Achternaam, E-mailadres, Telefoonnummer, Straat, Huisnummer, Postcode and Woonplaats', () => {
    // The posting in French, English or German: the job's country tells the form's Dutch.
    for (const language of ['fr', 'en', 'de'] as const) {
      const profile = { ...withItems(belgian, language, 'BE'), page: split };
      const cases: [string, string][] = [
        ['Voornaam', 'Lotte'],
        ['Achternaam', 'Peeters'],
        ['Familienaam', 'Peeters'],
        ['E-mailadres', 'maya.okafor@example.com'],
        ['Telefoonnummer', '+32 470 12 34 56'],
        ['GSM-nummer', '+32 470 12 34 56'],
        ['Straat', 'Meir'],
        ['Huisnummer', '12'],
        ['Bus', '3'],
        ['Busnummer', '3'],
        ['Postcode', '2000'],
        ['Woonplaats', 'Antwerpen'],
        ['Gemeente', 'Antwerpen'],
        ['Provincie', 'Antwerpen'],
      ];
      for (const [label, value] of cases)
        expect(fill({ label, type: 'text' }, profile), `${label} ${language}`).toBe(value);
      guarded({ label: 'Telefoonnummer', type: 'tel' }, profile);
      guarded({ label: 'Huisnummer', type: 'text' }, profile);
    }
  });

  it("never fills someone else's name with the person's own", () => {
    const profile = withItems(belgian, 'fr', 'BE');
    for (const label of [
      'Naam van de vader',
      'Naam moeder',
      'Naam echtgenoot',
      'Naam van het bedrijf',
      'Naam leidinggevende',
      'Naam referentiepersoon',
      'Telefoon in geval van nood',
    ])
      expect(resolveField({ label, type: 'text' }, profile).kind, label).not.toBe('fill');
  });

  it('reads a bare "Naam" beside "Voornaam" as the family name, and alone as the whole name', () => {
    const profile = withItems(belgian, 'fr', 'BE');
    expect(fill({ label: 'Naam', type: 'text' }, { ...profile, page: split })).toBe('Peeters');
    expect(
      fill({ label: 'Naam', type: 'text' }, { ...profile, page: { ...split, firstName: false } }),
    ).toBe('Lotte Peeters');
    expect(fill({ label: 'Volledige naam', type: 'text' }, profile)).toBe('Lotte Peeters');
  });

  it('fills the street and number together where one field asks both', () => {
    const profile = withItems(belgian, 'fr', 'BE');
    for (const label of ['Straat en huisnummer', 'Straat + nr', 'Adres'])
      expect(fill({ label, type: 'text' }, profile), label).toEqual(
        expect.stringContaining('Meir 12'),
      );
  });

  it('fills the pay wanted and asks the pay now', () => {
    const profile = withItems(
      [
        ...belgian.filter(({ kind }) => kind !== 'availability'),
        item('availability', { salaryAmount: 52000 }),
      ],
      'fr',
      'BE',
    );
    for (const label of ['Salarisverwachting', 'Gewenst salaris', 'Loonverwachting'])
      expect(fill({ label, type: 'text' }, profile), label).toBe('52000');
    for (const label of ['Huidig salaris', 'Huidig loon'])
      expect(resolveField({ label, type: 'text' }, profile), label).toEqual({
        kind: 'ask',
        key: 'salary',
        reason: 'missing',
      });
  });

  it('plans a whole Dutch form', () => {
    expect(
      planned(
        [
          'Voornaam',
          'Naam',
          'E-mailadres',
          'Telefoon',
          'Straat',
          'Huisnummer',
          'Bus',
          'Postcode',
          'Gemeente',
        ],
        belgian,
        'fr',
        'BE',
      ),
    ).toEqual({
      Voornaam: 'Lotte',
      Naam: 'Peeters',
      'E-mailadres': 'maya.okafor@example.com',
      Telefoon: '+32 470 12 34 56',
      Straat: 'Meir',
      Huisnummer: '12',
      Bus: '3',
      Postcode: '2000',
      Gemeente: 'Antwerpen',
    });
  });

  it('leaves Geboortedatum, Rijksregisternummer, Geslacht and Nationaliteit to the person', () => {
    const cases: [string, 'id' | 'sensitive'][] = [
      ['Geboortedatum', 'sensitive'],
      ['Geboorteplaats', 'sensitive'],
      ['Leeftijd', 'sensitive'],
      ['Geslacht', 'sensitive'],
      ['Nationaliteit', 'sensitive'],
      ['Burgerlijke staat', 'sensitive'],
      ['Aantal kinderen', 'sensitive'],
      ['Godsdienst', 'sensitive'],
      ['Werkvergunning', 'sensitive'],
      ['Verblijfsvergunning', 'sensitive'],
      ['Foto', 'sensitive'],
      ['Rijksregisternummer', 'id'],
      ['INSZ-nummer', 'id'],
      ['Identiteitskaartnummer', 'id'],
      ['Nummer identiteitskaart', 'id'],
      ['Paspoortnummer', 'id'],
      ['Rijbewijsnummer', 'id'],
      ['IBAN', 'id'],
      ['Rekeningnummer', 'id'],
    ];
    for (const language of ['fr', 'de', 'en'] as const)
      for (const [label, reason] of cases)
        expect(
          yourselfReason(label, labelLanguage(label, language, 'BE'), 'BE'),
          `${label} ${language}`,
        ).toBe(reason);
    for (const [label] of cases) {
      expect(mayKeep(label, 'X'), label).toBe(false);
      expect(mayPlace(label, 'nl'), label).toBe(false);
      expect(
        resolveField({ label, type: 'text' }, withItems(belgian, 'fr', 'BE')).kind,
        label,
      ).toBe('yourself');
    }
    // ID numbers count on any form.
    for (const label of ['Rijksregisternummer', 'Identiteitskaartnummer', 'Rekeningnummer'])
      expect(yourselfReason(label, 'nl', 'US'), label).toBe('id');
  });

  // Review fix round 1: Dutch wordings of the sensitive questions, as forms ask them. Each goes to
  // "Fill these in yourself" on a Belgian form, and is never filled, kept or placed on any form.
  const dutchQuestions: [string, string[]][] = [
    [
      'birth',
      [
        'Datum van geboorte',
        'Plaats van geboorte',
        'Stad van geboorte',
        'Land van geboorte',
        'Plaats en datum van geboorte',
        'Geboren op',
        'Geboren te',
        'Waar bent u geboren?',
        'Wanneer bent u geboren?',
        'Waar ben je geboren?',
        'Geboortestad',
      ],
    ],
    ['origin', ['Land van herkomst', 'Herkomst', 'Herkomstland', 'Afkomst', 'Etnische herkomst']],
    ['gender', ['Wat is uw geslacht?', 'Geslacht (m/v/x)']],
    ['marital status', ['Wat is uw burgerlijke staat?', 'Bent u gehuwd?', 'Burgerlijke stand']],
    [
      'religion',
      [
        'Wat is uw godsdienst?',
        'Welk geloof heeft u?',
        'Religieuze overtuiging',
        'Bent u religieus?',
      ],
    ],
    ['disability', ['Heeft u een handicap?', 'Heeft u een functiebeperking?', 'Arbeidsbeperking']],
    ['health', ['Hoe is uw gezondheid?', 'Gezondheidsproblemen', 'Heeft u een chronische ziekte?']],
    ['nationality', ['Wat is uw nationaliteit?', 'Welke nationaliteit heeft u?']],
    [
      'work permit',
      [
        'Heeft u een geldige werkvergunning?',
        'Bent u in het bezit van een werkvergunning?',
        'Type verblijfsvergunning',
      ],
    ],
  ];

  for (const [what, labels] of dutchQuestions)
    it(`leaves the ${what} questions as Dutch forms word them to the person`, () => {
      for (const label of labels) {
        for (const language of ['fr', 'de', 'en'] as const)
          expect(
            yourselfReason(label, labelLanguage(label, language, 'BE'), 'BE'),
            `${label} ${language}`,
          ).toBe('sensitive');
        expect(mayKeep(label, '30/07/1985'), label).toBe(false);
        expect(mayKeep(label, 'België'), label).toBe(false);
        expect(isSensitiveLabel(label), label).toBe(true);
        expect(mayPlace(label, 'nl'), label).toBe(false);
        // Never filled, on a Belgian, Luxembourg or German form, nor with no country. (On US forms
        // gender, ethnicity and disability fill from the person's own US answers, by design.)
        for (const country of ['BE', 'LU', 'DE', null] as const)
          for (const type of ['text', 'textarea'] as const) {
            const kind = resolveField({ label, type }, withItems(belgian, 'fr', country)).kind;
            expect(kind, `${label} ${country} ${type}`).toBe('yourself');
          }
      }
    });

  it('never takes a name at birth, or ordinary questions that hold such words, for them', () => {
    for (const label of ['Geboortenaam', 'Naam bij geboorte'])
      expect(isSensitiveLabel(label, undefined, 'fill'), label).toBe(false);
    for (const label of [
      'Waarom geloof je dat jij de juiste kandidaat bent?',
      'Wat is de herkomst van je interesse in deze functie?',
    ])
      expect(isSensitiveLabel(label), label).toBe(false);
  });

  it('never takes an ordinary Dutch field for one of them', () => {
    for (const label of [
      'Voornaam',
      'Achternaam',
      'Naam',
      'E-mailadres',
      'Telefoon',
      'Straat',
      'Huisnummer',
      'Bus',
      'Postcode',
      'Woonplaats',
      'Gemeente',
      'Provincie',
      'Land',
      'Salarisverwachting',
      'Opzegtermijn',
      'Beschikbaar vanaf',
      'Rijbewijs',
    ])
      expect(yourselfReason(label, 'nl', 'BE'), label).toBeNull();
  });
});

describe('which language a label on a Belgian form is in', () => {
  it('reads Dutch labels in Dutch', () => {
    for (const language of ['fr', 'de', 'en'] as const)
      for (const label of [
        'Voornaam',
        'Achternaam',
        'Woonplaats',
        'Huisnummer',
        'Bus',
        'Telefoonnummer',
      ])
        expect(labelLanguage(label, language, 'BE'), `${label} ${language}`).toBe('nl');
  });

  it('never takes a German or English label for Dutch', () => {
    for (const language of ['fr', 'de', 'en'] as const) {
      for (const label of ['Vorname', 'Straße', 'Hausnummer', 'Wohnort', 'Geburtsdatum'])
        expect(labelLanguage(label, language, 'BE'), `${label} ${language}`).not.toBe('nl');
      for (const label of ['First name', 'Last name', 'Email', 'Phone', 'Postal code', 'City'])
        expect(labelLanguage(label, language, 'BE'), `${label} ${language}`).not.toBe('nl');
    }
    expect(labelLanguage('Vorname', 'fr', 'BE')).toBe('de');
    expect(labelLanguage('Straße', 'en', 'BE')).toBe('de');
    expect(labelLanguage('Prénom', 'de', 'BE')).toBe('fr');
  });

  it('reads Dutch only where the job country forms are in Dutch', () => {
    for (const country of ['LU', 'DE', 'US', null])
      expect(labelLanguage('Voornaam', 'fr', country), String(country)).not.toBe('nl');
  });
});

describe('Belgian French and German forms', () => {
  const belgian = [...others, lotte, brussels, phone('+32 470 12 34 56')];
  const split = { streetNumber: true, unit: true, firstName: true };

  it('fill Nom, Prénom, Rue, Numéro, Boîte, Code postal and Localité', () => {
    for (const language of ['fr', 'en'] as const) {
      const profile = { ...withItems(belgian, language, 'BE'), page: split };
      const cases: [string, string][] = [
        ['Prénom', 'Lotte'],
        ['Nom', 'Peeters'],
        ['Rue', 'Rue de la Loi'],
        ['Numéro', '16'],
        ['Boîte', '2'],
        ['Numéro de boîte', '2'],
        ['Code postal', '1000'],
        ['Localité', 'Bruxelles'],
        ['Commune', 'Bruxelles'],
        ['Téléphone', '+32 470 12 34 56'],
      ];
      for (const [label, value] of cases)
        expect(fill({ label, type: 'text' }, profile), `${label} ${language}`).toBe(value);
      guarded({ label: 'Boîte', type: 'text' }, profile);
    }
  });

  it('plans a whole Belgian French form', () => {
    expect(
      planned(
        ['Prénom', 'Nom', 'E-mail', 'Rue', 'Numéro', 'Boîte', 'Code postal', 'Localité'],
        belgian,
        'fr',
        'BE',
      ),
    ).toEqual({
      Prénom: 'Lotte',
      Nom: 'Peeters',
      'E-mail': 'maya.okafor@example.com',
      Rue: 'Rue de la Loi',
      Numéro: '16',
      Boîte: '2',
      'Code postal': '1000',
      Localité: 'Bruxelles',
    });
  });

  it('leaves the French and German ID and sensitive questions to the person', () => {
    for (const [label, language, reason] of [
      ['Numéro de registre national', 'fr', 'id'],
      ['NISS', 'fr', 'id'],
      ["Numéro de carte d'identité", 'fr', 'id'],
      ['Nationalregisternummer', 'de', 'id'],
      ['Date de naissance', 'fr', 'sensitive'],
      ['Sexe', 'fr', 'sensitive'],
      ['Nationalité', 'fr', 'sensitive'],
      ['État civil', 'fr', 'sensitive'],
      ['Permis de travail', 'fr', 'sensitive'],
      ['Titre de séjour', 'fr', 'sensitive'],
      ['Geburtsdatum', 'de', 'sensitive'],
      ['Staatsangehörigkeit', 'de', 'sensitive'],
    ] as const)
      expect(yourselfReason(label, language, 'BE'), label).toBe(reason);
  });
});

describe('Luxembourg forms, in French and in German', () => {
  const luxembourg = [...others, claire, dudelange, phone('+352 621 123 456')];
  const split = { streetNumber: true, unit: false, firstName: true };

  it('plan a French form', () => {
    expect(
      planned(
        ['Prénom', 'Nom', 'E-mail', 'Téléphone', 'Numéro', 'Rue', 'Code postal', 'Localité'],
        luxembourg,
        'fr',
        'LU',
      ),
    ).toEqual({
      Prénom: 'Claire',
      Nom: 'Weber',
      'E-mail': 'maya.okafor@example.com',
      Téléphone: '+352 621 123 456',
      Numéro: '71',
      Rue: 'route de Berlin',
      'Code postal': '1234',
      Localité: 'Dudelange',
    });
  });

  it('plan a German form', () => {
    expect(
      planned(
        ['Vorname', 'Name', 'E-Mail', 'Telefon', 'Straße', 'Hausnummer', 'PLZ', 'Ort'],
        luxembourg,
        'de',
        'LU',
      ),
    ).toEqual({
      Vorname: 'Claire',
      Name: 'Weber',
      'E-Mail': 'maya.okafor@example.com',
      Telefon: '+352 621 123 456',
      Straße: 'route de Berlin',
      Hausnummer: '71',
      PLZ: '1234',
      Ort: 'Dudelange',
    });
  });

  it('fills the street with its number first where one field asks both', () => {
    const profile = { ...withItems(luxembourg, 'fr', 'LU') };
    expect(fill({ label: 'Rue et numéro', type: 'text' }, profile)).toBe('71 route de Berlin');
    expect(fill({ label: 'Rue', type: 'text' }, { ...profile, page: split })).toBe(
      'route de Berlin',
    );
  });

  it('leaves the matricule and the sensitive questions to the person', () => {
    for (const [label, language, reason] of [
      ['Matricule', 'fr', 'id'],
      ['Numéro de matricule', 'fr', 'id'],
      ["Numéro d'identification national", 'fr', 'id'],
      ['Numéro de sécurité sociale', 'fr', 'id'],
      ['Sozialversicherungsnummer', 'de', 'id'],
      ['Identifikationsnummer', 'de', 'id'],
      ['National identification number', 'en', 'id'],
      ['Passeport', 'fr', 'id'],
      ['IBAN', 'fr', 'id'],
      ['Date de naissance', 'fr', 'sensitive'],
      ['Nationalité', 'fr', 'sensitive'],
      ['État civil', 'fr', 'sensitive'],
      ['Titre de séjour', 'fr', 'sensitive'],
      ['Autorisation de travail', 'fr', 'sensitive'],
      ['Geburtsdatum', 'de', 'sensitive'],
      ['Familienstand', 'de', 'sensitive'],
      ['Staatsangehörigkeit', 'de', 'sensitive'],
      ['Aufenthaltstitel', 'de', 'sensitive'],
      ['Religion', 'de', 'sensitive'],
      ['Date of Birth', 'en', 'sensitive'],
    ] as const) {
      expect(yourselfReason(label, language, 'LU'), label).toBe(reason);
      expect(mayKeep(label, 'X'), label).toBe(false);
    }
    expect(yourselfReason('Matricule', 'fr', 'US')).toBe('id');
  });

  it('never takes an ordinary field for one of them', () => {
    for (const [label, language] of [
      ['Prénom', 'fr'],
      ['Nom', 'fr'],
      ['Rue', 'fr'],
      ['Code postal', 'fr'],
      ['Localité', 'fr'],
      ['Prétentions salariales', 'fr'],
      ['Permis de conduire', 'fr'],
      ['Vorname', 'de'],
      ['PLZ', 'de'],
      ['Ort', 'de'],
      ['Führerschein', 'de'],
    ] as const)
      expect(yourselfReason(label, language, 'LU'), label).toBeNull();
  });
});

describe('the salutation (Aanhef, Aanspreking, Civilité, Anrede)', () => {
  it('goes to "Fill these in yourself" on every form and is never kept', () => {
    for (const [label, language] of [
      ['Aanspreking', 'nl'],
      ['Aanhef', 'nl'],
      ['Aanspreektitel', 'nl'],
      ['Meneer/Mevrouw', 'nl'],
      ['Dhr. / Mevr.', 'nl'],
      ['Mevrouw / Meneer', 'nl'],
      ['Civilité', 'fr'],
      ['Monsieur/Madame', 'fr'],
      ['Anrede', 'de'],
    ] as const) {
      for (const country of ['BE', 'LU', 'US', null])
        expect(yourselfReason(label, language, country), `${label} ${country}`).toBe('sensitive');
      expect(mayKeep(label, 'Mevrouw'), label).toBe(false);
      expect(mayPlace(label, language), label).toBe(false);
      expect(isSensitiveLabel(label), label).toBe(true);
    }
  });
});

describe('labels in text before a model reads it', () => {
  it('takes out the labels', () => {
    for (const line of [
      `Rijksregisternummer: ${beWritten(BE_NN)}`,
      `Numéro de registre national: ${beWritten(BE_NN)}`,
      `Matricule: ${LU_NN}`,
      'Burgerlijke staat: gehuwd',
      'Godsdienst: katholiek',
      'Geboortedatum: 15/03/1990',
      'Nationaliteit: Belg',
    ])
      expect(removed(line), line).toBe(true);
  });

  it('keeps ordinary resume lines', () => {
    for (const line of [
      'Werkervaring: 5 jaar',
      'Woonplaats: Gent',
      'Localité: Arlon',
      'Postcode: 9000',
    ])
      expect(removeForbidden(line), line).toBe(line);
  });
});

describe('ID numbers by their shape (Review Focus 2)', () => {
  it('refuses a Belgian national number in every common written form, before and after 2000', () => {
    for (const number of [BE_NN, BE_NN_2000, BE_BIS, '85073003328', '17073003384']) {
      const forms = [
        number,
        beWritten(number),
        `${number.slice(0, 2)} ${number.slice(2, 4)} ${number.slice(4, 6)} ${number.slice(6, 9)} ${number.slice(9)}`,
        `${number.slice(0, 6)}-${number.slice(6, 9)}-${number.slice(9)}`,
        `${number.slice(0, 6)} ${number.slice(6, 9)} ${number.slice(9)}`,
        `${number.slice(0, 2)}.${number.slice(2, 4)}.${number.slice(4, 6)}-${number.slice(6, 9)}-${number.slice(9)}`,
        `Rijksregisternummer: ${beWritten(number)}`,
        `Mon numéro national est le ${number}`,
      ];
      for (const answer of forms)
        for (const countries of [[], ['BE']])
          expect(never(answer, 'Anything', countries), answer).toBe(true);
    }
    expect(
      checkFill(
        {
          field: { label: 'Opmerkingen', type: 'text' },
          value: beWritten(BE_NN),
          source: { kind: 'user' },
        },
        { items: fullProfile, answers: [], jobCountry: 'BE', language: 'fr' },
      ),
    ).toEqual({ ok: false, reason: 'never_kept' });
  });

  it('refuses a national number followed by more digits', () => {
    // Born 2001: no other shape catches it, so its own check must, on its first eleven digits.
    const born2001 = beNumber('011231123', true);
    expect(born2001).toBe('01123112351');
    for (const value of [
      `${beWritten(born2001)} 12`,
      `${born2001} 2024`,
      `${born2001}2024`,
      `Nummer ${beWritten(born2001)} 2024`,
      `12 ${beWritten(born2001)}`,
    ])
      for (const countries of [[], ['BE']])
        expect(never(value, 'Anything', countries), `${value} ${countries.join()}`).toBe(true);
  });

  it('never refuses a longer number for holding eleven digits that fail the check', () => {
    // A 13-digit order number whose first eleven fail mod 97 is no national number.
    const bad = `${born2001Wrong()}99`;
    expect(never(`Order ${bad}`)).toBe(false);
  });

  it('reads the century from the check digits', () => {
    // The check digits of a birth before 2000 don't fit the same nine digits after it.
    const before = beNumber('050712246');
    expect(before).not.toBe(BE_NN_2000);
    expect(never(before)).toBe(true);
    expect(never(BE_NN_2000)).toBe(true);
  });

  it('never refuses a national-number-shaped number whose check digits are wrong', () => {
    const bad = BE_NN.slice(0, 9) + String((Number(BE_NN.slice(9)) % 96) + 1).padStart(2, '0');
    expect(bad).not.toBe(BE_NN);
    expect(never(beWritten(bad))).toBe(false);
    expect(never('12345678901')).toBe(false);
  });

  it('refuses a national number next to its name, whatever its digits', () => {
    for (const answer of [
      'Rijksregisternummer: 12.34.56-789.01',
      'INSZ 12345678901',
      'NISS: 12345678901',
      'Numéro national 12 34 56 789 01',
    ])
      expect(never(answer), answer).toBe(true);
  });

  it('refuses an eID card number next to its name, and whole when its check is right', () => {
    for (const answer of [
      BE_CARD,
      cardWritten(BE_CARD),
      '591-1917064-58',
      'Kaartnummer: 592-0481736-00',
      'Identiteitskaart 123-4567890-12',
      "Numéro de carte d'identité: 123-4567890-12",
    ])
      expect(never(answer), answer).toBe(true);
    const bad =
      BE_CARD.slice(0, 10) + String((Number(BE_CARD.slice(10)) % 96) + 1).padStart(2, '0');
    expect(never(cardWritten(bad))).toBe(false);
  });

  it('refuses a Luxembourg matricule, bare, grouped and next to its name', () => {
    for (const answer of [
      LU_NN,
      LU_NN_GROUPED,
      `${LU_NN.slice(0, 8)} ${LU_NN.slice(8)}`,
      `Matricule: ${LU_NN}`,
      `Numéro d'identification national ${LU_NN_GROUPED}`,
      `Sozialversicherungsnummer: ${LU_NN}`,
    ])
      for (const countries of [[], ['LU']])
        expect(never(answer, 'Anything', countries), answer).toBe(true);
    // Next to its name, whatever its check digits.
    expect(never('Matricule: 1983081246700')).toBe(true);
  });

  it('reads a matricule by its check digits where nothing else refuses it', () => {
    // Thirteen bare digits starting 1 to 8 are refused as a CNIC already, unless a word for
    // another number is nearer ("Order"): there only the matricule's own check digits count.
    const order = (number: string) => `Order ${number.slice(0, 8)} ${number.slice(8)}`;
    expect(never(order(LU_NN))).toBe(true);
    const wrongLuhn = LU_NN.slice(0, 11) + String((Number(LU_NN[11]) + 1) % 10) + LU_NN[12];
    const wrongVerhoeff = LU_NN.slice(0, 12) + String((Number(LU_NN[12]) + 1) % 10);
    for (const bad of [wrongLuhn, wrongVerhoeff]) expect(never(order(bad)), bad).toBe(false);
  });

  it('refuses Belgian and Luxembourg IBANs in every answer (rule 4g)', () => {
    // The examples of the IBAN registry (SWIFT), no person's accounts.
    for (const iban of ['BE68 5390 0754 7034', 'BE68539007547034', 'LU28 0019 4006 4475 0000'])
      for (const question of ['Anything', 'Opmerkingen', 'Remarques'])
        expect(never(iban, question), `${iban} ${question}`).toBe(true);
  });

  it('never refuses phones written in their usual ways', () => {
    const phones: [string, string[]][] = [
      ['+32 470 12 34 56', ['BE']],
      ['0470 12 34 56', ['BE']],
      ['0470/12.34.56', ['BE']],
      ['+32470123456', ['BE']],
      ['0470123456', ['BE']],
      ['+352 621 123 456', ['LU']],
      ['621 123 456', ['LU']],
      ['+352621123456', ['LU']],
    ];
    for (const [answer, countries] of phones)
      for (const question of ['Telefoon', 'GSM', 'Téléphone', 'Telefon', 'Phone'])
        expect(never(answer, question, countries), `${answer} ${question}`).toBe(false);
    for (const answer of ['+32 470 12 34 56', '+32470123456', '+352 621 123 456', '+352621123456'])
      expect(never(answer), answer).toBe(false);
  });

  it(
    'never refuses random Belgian and Luxembourg mobiles in a phone field, nor after + anywhere',
    () => {
      let seed = 20261220;
      const random = () => {
        seed = (seed * 1103515245 + 12345) % 2147483648;
        return seed / 2147483648;
      };
      const digits = (count: number) =>
        Array.from({ length: count }, () => Math.floor(random() * 10)).join('');
      const refused: string[] = [];
      for (let round = 0; round < 150; round++) {
        const be = `4${['55', '56', '60', '65', '66', '67', '68', '70', '75', '79', '83', '86', '90', '94', '99'][round % 15]}`;
        const beRest = digits(6);
        const beGrouped = `${beRest.slice(0, 2)} ${beRest.slice(2, 4)} ${beRest.slice(4)}`;
        const lu = ['621', '651', '661', '671', '691'][round % 5]!;
        const luRest = digits(6);
        const cases: [string, string, string[]][] = [
          [`0${be} ${beGrouped}`, 'Telefoon', ['BE']],
          [`0${be}${beRest}`, 'GSM', ['BE']],
          [`+32 ${be} ${beGrouped}`, 'Téléphone', ['BE']],
          [`+32 ${be} ${beGrouped}`, 'Anything', []],
          [`+32${be}${beRest}`, 'Anything', []],
          [`${lu} ${luRest.slice(0, 3)} ${luRest.slice(3)}`, 'Téléphone', ['LU']],
          [`${lu}${luRest}`, 'Telefon', ['LU']],
          [`+352 ${lu} ${luRest.slice(0, 3)} ${luRest.slice(3)}`, 'Telefon', ['LU']],
          [`+352 ${lu} ${luRest.slice(0, 3)} ${luRest.slice(3)}`, 'Anything', []],
          [`+352${lu}${luRest}`, 'Anything', []],
        ];
        for (const [answer, question, countries] of cases)
          if (never(answer, question, countries)) refused.push(`${answer} (${question})`);
      }
      expect(refused).toEqual([]);
    },
    within(120_000),
  );

  it('never lets another country’s ID off as a Belgian or Luxembourg phone (rule 4g)', () => {
    // A Kazakh ИИН split after its birth date, and Vietnamese CCCDs.
    const ids = [
      '050312 500008',
      '050312-500008',
      '079203 012345',
      '079 203012345',
      '066203012345',
    ];
    for (const id of ids)
      for (const countries of [['BE'], ['LU']])
        for (const question of ['Anything', 'Telefoon', 'Téléphone', 'Phone'])
          expect(never(id, question, countries), `${id} ${question} ${countries.join()}`).toBe(
            true,
          );
    expect(never('Số CCCD của tôi là 079203 012345', 'Anything', ['BE'])).toBe(true);
    // A Belgian national number is never a Belgian phone, in a phone field either, nor when the
    // question names an ID too.
    for (const question of ['Telefoon', 'Téléphone', 'Telefoon of rijksregisternummer'])
      expect(never(BE_NN, question, ['BE']), question).toBe(true);
    // A Belgian mobile with its 32 and no "+" whose digits pass the national number's check (a
    // bis month 47) is let off only in a Belgian phone field, never when the question names an ID.
    const mobile = beNumber('324701123');
    expect(never(mobile), mobile).toBe(true);
    expect(never(mobile, 'Telefoon', ['BE'])).toBe(false);
    expect(never(`+${mobile}`)).toBe(false);
    for (const countries of [['DE'], ['LU'], []])
      expect(never(mobile, 'Telefoon', countries), countries.join()).toBe(true);
    for (const question of ['Telefoon of rijksregisternummer', 'Téléphone / NISS', 'GSM / INSZ'])
      expect(never(mobile, question, ['BE']), question).toBe(true);
  });

  it('never refuses postal codes', () => {
    for (const answer of [
      '1000',
      '2000',
      '9000',
      'L-1234',
      'L-1234 Luxembourg',
      '1000 Bruxelles',
      '2000 Antwerpen',
    ])
      for (const question of ['Postcode', 'Code postal', 'PLZ', 'Anything'])
        expect(never(answer, question), `${answer} ${question}`).toBe(false);
  });
});

describe('the Dutch labels as Alex reads them', () => {
  it('knows the fields Alex fills', () => {
    const cases: [string, ReturnType<typeof labelKey>][] = [
      ['Voornaam', 'firstName'],
      ['Achternaam', 'lastName'],
      ['Volledige naam', 'fullName'],
      ['E-mail', 'email'],
      ['E-mailadres', 'email'],
      ['Telefoon', 'phone'],
      ['Telefoonnummer', 'phone'],
      ['Mobiel', 'phone'],
      ['GSM', 'phone'],
      ['Adres', 'street'],
      ['Straat', 'street'],
      ['Huisnummer', 'streetNumber'],
      ['Bus', 'unit'],
      ['Postcode', 'postalCode'],
      ['Plaats', 'city'],
      ['Woonplaats', 'city'],
      ['Gemeente', 'city'],
      ['Provincie', 'region'],
      ['Land', 'country'],
      ['LinkedIn', 'linkedin'],
      ['Website', 'website'],
      ['Salaris', 'salary'],
      ['Salarisverwachting', 'salary'],
    ];
    for (const [label, key] of cases) expect(labelKey(label, 'nl'), label).toBe(key);
  });
});
