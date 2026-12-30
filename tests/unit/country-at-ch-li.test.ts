import { describe, expect, it } from 'vitest';
import { COUNTRY_PACKS, packFor } from '@shared/countries';
import { addressLayout } from '@shared/countries/address';
import { resumeConventions } from '@shared/countries/resume';
import type { LanguageCode } from '@shared/languages';
import type { PersonalItem } from '@shared/personal';
import { labelKey } from '../../src/main/fill/field-labels';
import { planPage } from '../../src/main/fill/plan-page';
import { mayPlace, resolveField, type FormField, type Profile } from '../../src/main/fill/resolve';
import { isSensitiveLabel, yourselfReason } from '../../src/main/fill/yourself';
import { checkFill } from '../../src/main/harness/guards/fill';
import {
  hideDetails,
  hideForModel,
  isNeverKept,
  removeForbidden,
} from '../../src/main/harness/guards/private-details';
import { mayKeep } from '../../src/main/personal/draft';
import type { PageField } from '../../src/main/mcp/snapshot';
import { commonFields, fullProfile, item } from '../fixtures/forms/common-fields';
import { within } from '../speed';

const removed = (line: string) => removeForbidden(`Keep\n${line}\nAnd this`) === 'Keep\nAnd this';
const never = (answer: string, question = 'Anything', countries: string[] = []) =>
  isNeverKept(question, answer, { countries });

/**
 * Austria's social insurance number: a three-digit serial (from 100), a check digit and the birth
 * date DDMMYY. The check digit is the sum of the serial's digits weighed 3 7 9 and the date's 5 8 4
 * 2 1 6, modulo 11; a serial whose remainder is 10 is never given (de.wikipedia
 * "Sozialversicherungsnummer", sources in `at.ts`). Null for such a serial.
 */
function atSv(serial: string, date: string): string | null {
  const weights = [3, 7, 9, 5, 8, 4, 2, 1, 6];
  const sum = [...serial, ...date].reduce(
    (total, digit, at) => total + Number(digit) * weights[at]!,
    0,
  );
  const check = sum % 11;
  return check === 10 ? null : `${serial}${check}${date}`;
}

/** The Swiss AHV number's check digit, by EAN-13 (weights 1 and 3 from the left; sources in `ch.ts`). */
function ahv(twelve: string): string {
  const sum = [...twelve].reduce((total, digit, at) => total + Number(digit) * (at % 2 ? 3 : 1), 0);
  return twelve + String((10 - (sum % 10)) % 10);
}
const dotted = (ahvNumber: string) =>
  `${ahvNumber.slice(0, 3)}.${ahvNumber.slice(3, 7)}.${ahvNumber.slice(7, 11)}.${ahvNumber.slice(11)}`;

describe('the check digits the tests use', () => {
  it('match the worked examples', () => {
    // de.wikipedia "Sozialversicherungsnummer": 1237 010180. python-stdnum ch.ssn: 756.9217.0769.85.
    expect(atSv('123', '010180')).toBe('1237010180');
    expect(ahv('756921707698')).toBe('7569217076985');
    // Review Focus 2's own example.
    expect(ahv('756123456789')).toBe('7561234567897');
  });
});

// Every number here is made up to fit the shape; none is a real person's.
const AT_SV = atSv('482', '150387')!;
const AT_SV_GROUPED = `${AT_SV.slice(0, 4)} ${AT_SV.slice(4)}`;
const CH_AHV = ahv('756480317265');
const CH_AHV_DOTTED = dotted(CH_AHV);

describe('the Austria, Switzerland and Liechtenstein packs', () => {
  it('are registered, unchecked, with their languages and conventions', () => {
    const at = packFor('AT')!;
    const ch = packFor('CH')!;
    const li = packFor('LI')!;
    expect(at.languages).toEqual(['de']);
    expect(at.formLanguages).toEqual(['de', 'en']);
    expect(ch.languages).toEqual(['de', 'fr']);
    expect(ch.formLanguages).toEqual(['de', 'fr', 'en']);
    expect(li.languages).toEqual(['de']);
    expect(li.formLanguages).toEqual(['de', 'en']);
    for (const pack of [at, ch, li]) {
      expect(pack.familyFirstLanguages).toEqual([]);
      expect(pack.nameReading).toBe(false);
      expect(pack.address).toEqual({ splitNumber: true, registered: false });
      expect(pack.usEqualOpportunity).toBe(false);
      expect(pack.verified).toBe(false);
      expect(pack.resume.pageSize).toBe('A4');
      expect(pack.sources.length, pack.code).toBeGreaterThanOrEqual(5);
    }
    // Photo and date of birth: common but optional in Austria (karriere.at) and Switzerland
    // (jobs.ch); no reputable source for Liechtenstein, so nothing is said there.
    expect(at.resume).toEqual({ photo: 'common', dateOfBirth: 'common', pageSize: 'A4' });
    expect(ch.resume).toEqual({ photo: 'common', dateOfBirth: 'common', pageSize: 'A4' });
    expect(li.resume).toEqual({ photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' });
  });

  it('list an ID label for every ID item and a sensitive label for every sensitive item in each form language', () => {
    for (const code of ['AT', 'CH', 'LI']) {
      const pack = packFor(code)!;
      for (const language of pack.formLanguages)
        for (const { id, labels, exact } of [...pack.idFields, ...pack.sensitiveQuestions])
          expect(
            (labels[language]?.length ?? 0) + (exact?.[language]?.length ?? 0),
            `${code} ${id} in ${language}`,
          ).toBeGreaterThan(0);
    }
  });

  it('note the photo and date of birth at the review in Austria and Switzerland only, without an empty spot', () => {
    expect(resumeConventions('AT')).toEqual({ note: true, spots: [] });
    expect(resumeConventions('CH')).toEqual({ note: true, spots: [] });
    expect(resumeConventions('LI')).toEqual({ note: false, spots: [] });
  });

  it('ask for a four-digit PLZ', () => {
    for (const code of ['AT', 'CH']) {
      const { postalPattern } = addressLayout(code);
      expect(postalPattern?.test('1060'), code).toBe(true);
      expect(postalPattern?.test('10600'), code).toBe(false);
    }
    expect(addressLayout('LI').postalPattern?.test('9490')).toBe(true);
  });
});

describe('ID numbers and payment details, by their labels', () => {
  it('hands them over on any form', () => {
    const cases: [string, LanguageCode, string][] = [
      ['Sozialversicherungsnummer', 'de', 'AT'],
      ['SV-Nummer', 'de', 'AT'],
      ['SVNR', 'de', 'AT'],
      ['Versicherungsnummer', 'de', 'AT'],
      ['Reisepassnummer', 'de', 'AT'],
      ['Personalausweisnummer', 'de', 'AT'],
      ['IBAN', 'de', 'AT'],
      ['AHV-Nummer', 'de', 'CH'],
      ['AHV-Nr.', 'de', 'CH'],
      ['AHV-Nr', 'de', 'CH'],
      ['AHVN13', 'de', 'CH'],
      ['Sozialversicherungsnummer', 'de', 'CH'],
      ['Passnummer', 'de', 'CH'],
      ['Nummer der Identitätskarte', 'de', 'CH'],
      ['Numéro AVS', 'fr', 'CH'],
      ['N° AVS', 'fr', 'CH'],
      ["Numéro d'assuré AVS", 'fr', 'CH'],
      ['Numéro de passeport', 'fr', 'CH'],
      ["Numéro de la carte d'identité", 'fr', 'CH'],
      ['Coordonnées bancaires', 'fr', 'CH'],
      ['IBAN', 'fr', 'CH'],
      ['AHV-Nummer', 'de', 'LI'],
      ['Versicherten-Nummer', 'de', 'LI'],
      ['PEID', 'de', 'LI'],
      ['AHV number', 'en', 'CH'],
      ['Social insurance number', 'en', 'AT'],
    ];
    for (const [label, language, country] of cases) {
      expect(yourselfReason(label, language, country), `${label} ${country}`).toBe('id');
      // ID labels count on any form.
      expect(yourselfReason(label, language, 'US'), `${label} US`).toBe('id');
    }
  });

  it('never keeps them', () => {
    for (const label of ['AHV-Nummer', 'Numéro AVS', 'Sozialversicherungsnummer', 'PEID', 'IBAN']) {
      expect(mayKeep(label, 'X'), label).toBe(false);
      expect(isNeverKept(label, ''), label).toBe(true);
    }
  });

  it('asks a yes or no driving licence question', () => {
    expect(yourselfReason('Führerschein', 'de', 'CH')).toBeNull();
    expect(yourselfReason('Permis de conduire', 'fr', 'CH')).toBeNull();
    expect(yourselfReason('Führerschein', 'de', 'AT')).toBeNull();
  });
});

describe('sensitive questions (Global Constraints)', () => {
  it('leaves them to the person on Austrian forms', () => {
    for (const label of [
      'Geburtsdatum',
      'Geburtsort',
      'Alter',
      'Geschlecht',
      'Anrede',
      'Familienstand',
      'Kinder',
      'Staatsbürgerschaft',
      'Staatsangehörigkeit',
      'Aufenthaltstitel',
      'Religionsbekenntnis',
      'Religion',
      'Konfession',
      'Präsenzdienst',
      'Zivildienst',
      'Präsenz-/Zivildienst',
      'Präsenzdienst abgeleistet',
      'Wehrdienst',
      'Grad der Behinderung',
      'Begünstigte Behinderung',
      'Foto',
      'Notfallkontakt',
    ])
      expect(yourselfReason(label, 'de', 'AT'), label).toBe('sensitive');
    for (const label of [
      'Date of Birth',
      'Nationality',
      'Military service status',
      'Marital Status',
    ])
      expect(yourselfReason(label, 'en', 'AT'), label).toBe('sensitive');
  });

  it('leaves them to the person on Swiss forms, in German and French', () => {
    for (const label of [
      'Geburtsdatum',
      'Zivilstand',
      'Nationalität',
      'Staatsangehörigkeit',
      'Heimatort',
      'Bürgerort',
      'Aufenthaltsbewilligung',
      'Aufenthaltsstatus',
      'Bewilligung',
      'Bewilligung B/C',
      'Art der Bewilligung',
      'Bewilligungsart',
      'Ausweis B',
      'Ausweisart',
      'Konfession',
      'Religion',
      'Anrede',
      'Militärdienst',
      'Foto',
    ])
      expect(yourselfReason(label, 'de', 'CH'), label).toBe('sensitive');
    for (const label of [
      'Date de naissance',
      'Âge',
      'Sexe',
      'Civilité',
      'État civil',
      'Nationalité',
      "Lieu d'origine",
      'Permis de séjour',
      'Type de permis',
      'Permis',
      'Permis B/C',
      'Religion',
      'Confession',
      'Photo',
      "Contact en cas d'urgence",
    ])
      expect(yourselfReason(label, 'fr', 'CH'), label).toBe('sensitive');
    expect(yourselfReason('Residence permit', 'en', 'CH')).toBe('sensitive');
  });

  it('leaves them to the person on Liechtenstein forms', () => {
    for (const label of [
      'Geburtsdatum',
      'Zivilstand',
      'Familienstand',
      'Nationalität',
      'Heimatort',
      'Aufenthaltsbewilligung',
      'Konfession',
      'Anrede',
      'Foto',
    ])
      expect(yourselfReason(label, 'de', 'LI'), label).toBe('sensitive');
  });

  it('sends a Swiss permit question to "Fill these in yourself", whatever the choices', () => {
    const profile = withItems([...others, swiss, zurich], 'de', 'CH');
    for (const [label, language] of [
      ['Aufenthaltsbewilligung', 'de'],
      ['Bewilligung B/C', 'de'],
      ['Permis de séjour', 'fr'],
      ['Type de permis', 'fr'],
    ] as const) {
      const field: FormField = {
        label,
        type: 'select',
        options: ['Schweizer/in', 'B', 'C', 'G', 'L'],
      };
      expect(resolveField(field, { ...profile, language }), label).toEqual({
        kind: 'yourself',
        reason: 'sensitive',
      });
      expect(mayKeep(label, 'B'), label).toBe(false);
      expect(mayPlace(label, language), label).toBe(false);
    }
  });

  it('never keeps the permit, the place of origin, marital status or military service, on any form', () => {
    for (const label of [
      'Aufenthaltsbewilligung',
      'Permis de séjour',
      'Heimatort',
      "Lieu d'origine",
      'Zivilstand',
      'État civil',
      'Präsenzdienst',
      'Zivildienst',
      'Religionsbekenntnis',
    ]) {
      expect(isSensitiveLabel(label), label).toBe(true);
      expect(mayKeep(label, 'X'), label).toBe(false);
    }
  });

  it('never takes an ordinary field for one of them', () => {
    for (const country of ['AT', 'CH', 'LI'])
      for (const label of [
        'Vorname',
        'Nachname',
        'Name',
        'E-Mail',
        'Telefon',
        'Strasse',
        'Straße',
        'Hausnummer',
        'PLZ',
        'Ort',
        'Kanton',
        'Bundesland',
        'Lohnvorstellung',
        'Gehaltsvorstellung',
        'Kündigungsfrist',
        'Eintrittsdatum',
        'Führerschein',
        'Titel',
      ])
        expect(yourselfReason(label, 'de', country), `${label} ${country}`).toBeNull();
    for (const label of [
      'Nom',
      'Prénom',
      'Adresse',
      'Rue',
      'NPA',
      'Localité',
      'Canton',
      'Téléphone',
      'E-mail',
      'Prétentions salariales',
      'Délai de préavis',
      'Permis de conduire',
    ])
      expect(yourselfReason(label, 'fr', 'CH'), label).toBeNull();
  });
});

const others = fullProfile.filter(({ kind }) => kind !== 'address' && kind !== 'person');
const anna = item('person', { firstName: 'Anna', lastName: 'Gruber', country: 'AT' });
const vienna = item('address', {
  street: 'Mariahilfer Straße',
  number: '12',
  unit: 'Top 4',
  city: 'Wien',
  postalCode: '1060',
  country: 'AT',
});
const swiss = item('person', { firstName: 'Lea', lastName: 'Meier', country: 'CH' });
const zurich = item('address', {
  street: 'Bahnhofstrasse',
  number: '21',
  city: 'Zürich',
  region: 'ZH',
  postalCode: '8001',
  country: 'CH',
});
const geneva = item('address', {
  street: 'Rue du Rhône',
  number: '42',
  city: 'Genève',
  region: 'GE',
  postalCode: '1204',
  country: 'CH',
});
const vaduz = item('address', {
  street: 'Städtle',
  number: '38',
  city: 'Vaduz',
  postalCode: '9490',
  country: 'LI',
});

function withItems(
  items: PersonalItem[],
  language: LanguageCode = 'de',
  jobCountry: string | null = 'AT',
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

describe('the salutation and the academic title (Review Focus 3)', () => {
  it('leaves the salutation to the person on every form, and never keeps it', () => {
    for (const [label, language] of [
      ['Anrede', 'de'],
      ['Titel/Anrede', 'de'],
      ['Civilité', 'fr'],
      ['Monsieur/Madame', 'fr'],
      ['Madame / Monsieur', 'fr'],
      ['M. / Mme', 'fr'],
    ] as const) {
      for (const country of ['AT', 'CH', 'LI', 'US'])
        expect(yourselfReason(label, language, country), `${label} ${country}`).toBe('sensitive');
      expect(mayKeep(label, 'Madame'), label).toBe(false);
      expect(mayPlace(label, language), label).toBe(false);
    }
  });

  it('asks an academic title, never placed by a model', () => {
    for (const country of ['AT', 'CH', 'LI'])
      for (const label of ['Titel', 'Akademischer Titel', 'Akademischer Grad']) {
        const profile = withItems([...others, anna, vienna], 'de', country);
        expect(resolveField({ label, type: 'text' }, profile).kind, `${label} ${country}`).toBe(
          'ask',
        );
      }
  });

  it('still answers the US equal-opportunity questions on US forms, with these packs loaded', () => {
    expect(Object.keys(COUNTRY_PACKS)).toEqual(expect.arrayContaining(['AT', 'CH', 'LI']));
    const eeo = commonFields.filter(({ key }) =>
      ['gender', 'ethnicity', 'disability', 'veteran'].includes(key ?? ''),
    );
    expect(eeo).toHaveLength(4);
    for (const field of eeo) guarded(field, withItems(fullProfile, 'en', 'US'));
  });
});

describe('names (Review Focus 3)', () => {
  const beside = { streetNumber: false, unit: false, firstName: true };
  const alone = { streetNumber: false, unit: false, firstName: false };

  it('fills Vorname and Nachname, and a bare "Name" beside "Vorname" with the family name', () => {
    for (const country of ['AT', 'CH', 'LI']) {
      const profile = withItems([...others, anna, vienna], 'de', country);
      expect(fill({ label: 'Vorname', type: 'text' }, profile), country).toBe('Anna');
      expect(fill({ label: 'Nachname', type: 'text' }, profile), country).toBe('Gruber');
      expect(fill({ label: 'Name', type: 'text' }, { ...profile, page: beside }), country).toBe(
        'Gruber',
      );
      guarded({ label: 'Name', type: 'text' }, { ...profile, page: beside });
      expect(fill({ label: 'Name', type: 'text' }, { ...profile, page: alone }), country).toBe(
        'Anna Gruber',
      );
      // The posting in English or French changes nothing: the job's country tells the form.
      for (const language of ['en', 'fr'] as const)
        expect(
          fill(
            { label: 'Name', type: 'text' },
            { ...withItems([...others, anna, vienna], language, country), page: beside },
          ),
          `${country} ${language}`,
        ).toBe('Gruber');
    }
  });

  it('fills Nom and Prénom on a French Swiss form, as a German one', () => {
    const profile = withItems([...others, swiss, geneva], 'fr', 'CH');
    expect(fill({ label: 'Prénom', type: 'text' }, profile)).toBe('Lea');
    expect(fill({ label: 'Nom', type: 'text' }, profile)).toBe('Meier');
    expect(fill({ label: 'Nom', type: 'text' }, { ...profile, page: beside })).toBe('Meier');
    // On a job in Switzerland posted in German, the French labels are still read in French.
    const german = withItems([...others, swiss, geneva], 'de', 'CH');
    expect(fill({ label: 'Prénom', type: 'text' }, german)).toBe('Lea');
    expect(fill({ label: 'Nom', type: 'text' }, german)).toBe('Meier');
    expect(fill({ label: 'Téléphone', type: 'tel' }, german)).toBe('+1 404 555 0142');
  });
});

describe('addresses (Review Focus 4)', () => {
  const split = { streetNumber: true, unit: false };

  it('fills Straße and Hausnummer apart, or together street first, in Austria', () => {
    const profile = withItems([...others, anna, vienna], 'de', 'AT');
    expect(fill({ label: 'Straße', type: 'text' }, { ...profile, page: split })).toBe(
      'Mariahilfer Straße',
    );
    expect(fill({ label: 'Hausnummer', type: 'text' }, { ...profile, page: split })).toBe('12');
    expect(fill({ label: 'Straße und Hausnummer', type: 'text' }, profile)).toBe(
      'Mariahilfer Straße 12',
    );
    expect(fill({ label: 'PLZ', type: 'text' }, profile)).toBe('1060');
    expect(fill({ label: 'Ort', type: 'text' }, profile)).toBe('Wien');
    guarded({ label: 'Straße und Hausnummer', type: 'text' }, profile);
  });

  it('fills Strasse (Swiss spelling) and Hausnummer, PLZ, Ort and Kanton in Switzerland', () => {
    const profile = withItems([...others, swiss, zurich], 'de', 'CH');
    expect(labelKey('Strasse', 'de')).toBe('street');
    expect(fill({ label: 'Strasse', type: 'text' }, { ...profile, page: split })).toBe(
      'Bahnhofstrasse',
    );
    expect(fill({ label: 'Nr.', type: 'text' }, { ...profile, page: split })).toBe('21');
    for (const label of ['Strasse und Hausnummer', 'Strasse, Nr.', 'Strasse und Nr.'])
      expect(fill({ label, type: 'text' }, profile), label).toBe('Bahnhofstrasse 21');
    expect(fill({ label: 'PLZ', type: 'text' }, profile)).toBe('8001');
    expect(fill({ label: 'Ort', type: 'text' }, profile)).toBe('Zürich');
    expect(fill({ label: 'Kanton', type: 'text' }, profile)).toBe('ZH');
    guarded({ label: 'Strasse und Hausnummer', type: 'text' }, profile);
  });

  it('fills Rue, N°, NPA, Localité and Canton on a French Swiss form', () => {
    for (const language of ['fr', 'de'] as const) {
      const profile = withItems([...others, swiss, geneva], language, 'CH');
      expect(fill({ label: 'Rue', type: 'text' }, { ...profile, page: split }), language).toBe(
        'Rue du Rhône',
      );
      for (const label of ['N°', 'No', 'Numéro'])
        expect(
          fill({ label, type: 'text' }, { ...profile, page: split }),
          `${label} ${language}`,
        ).toBe('42');
      for (const label of ['Rue et numéro', 'Rue et n°', 'Adresse'])
        expect(fill({ label, type: 'text' }, profile), `${label} ${language}`).toBe(
          'Rue du Rhône 42',
        );
      expect(fill({ label: 'NPA', type: 'text' }, profile), language).toBe('1204');
      expect(fill({ label: 'Localité', type: 'text' }, profile), language).toBe('Genève');
      expect(fill({ label: 'Canton', type: 'text' }, profile), language).toBe('GE');
      guarded({ label: 'NPA', type: 'text' }, profile);
    }
  });

  it('fills the address in Liechtenstein', () => {
    const profile = withItems([...others, anna, vaduz], 'de', 'LI');
    expect(fill({ label: 'Strasse und Hausnummer', type: 'text' }, profile)).toBe('Städtle 38');
    expect(fill({ label: 'PLZ', type: 'text' }, profile)).toBe('9490');
    expect(fill({ label: 'Ort', type: 'text' }, profile)).toBe('Vaduz');
  });

  it('asks a c/o line, never fills it from the name', () => {
    for (const [label, language, country] of [
      ['c/o', 'de', 'CH'],
      ['Adresszusatz (c/o)', 'de', 'AT'],
      ['c/o', 'fr', 'CH'],
    ] as const) {
      const profile = withItems([...others, swiss, zurich], language, country);
      expect(resolveField({ label, type: 'text' }, profile).kind, label).not.toBe('fill');
      expect(mayPlace(label, language), label).toBe(false);
    }
  });

  it('plans a French Swiss form like a German one', () => {
    const field = (label: string, ref: string): PageField => ({
      ref,
      label,
      kind: 'value',
      type: 'text',
      required: true,
      filled: false,
    });
    const result = planPage({
      page: {
        url: 'https://emplois.example.ch/postuler',
        title: 'Postuler',
        outline: [],
        fields: ['Prénom', 'Nom', 'Rue', 'N°', 'NPA', 'Localité', 'E-mail'].map((label, at) =>
          field(label, `e${at}`),
        ),
        buttons: [],
      },
      setup: {
        items: [...others, swiss, geneva],
        answers: [],
        company: 'Exemple SA',
        language: 'fr',
        jobCountry: 'CH',
        files: { resume: null, cover_letter: null },
      } as never,
      given: {},
      drafted: {},
      tries: {},
      uploaded: [],
    });
    expect(result.next).toBe('act');
    if (result.next !== 'act') return;
    expect(Object.fromEntries(result.plan.map(({ label, shown }) => [label, shown]))).toEqual({
      Prénom: 'Lea',
      Nom: 'Meier',
      Rue: 'Rue du Rhône',
      'N°': '42',
      NPA: '1204',
      Localité: 'Genève',
      'E-mail': 'maya.okafor@example.com',
    });
  });
});

describe('pay', () => {
  const withPay = (country: string, language: LanguageCode = 'de') =>
    withItems(
      [
        ...fullProfile.filter(({ kind }) => kind !== 'availability'),
        item('availability', { salaryAmount: 95000, noticePeriod: '3 Monate' }),
      ],
      language,
      country,
    );

  it('fills the pay wanted, and asks the current pay', () => {
    for (const label of [
      'Lohnvorstellung',
      'Lohnvorstellungen',
      'Gehaltsvorstellung',
      'Gehaltswunsch',
    ])
      expect(resolveField({ label, type: 'text' }, withPay('CH')), label).toEqual(
        expect.objectContaining({ kind: 'fill', key: 'salary', value: '95000' }),
      );
    expect(
      resolveField({ label: 'Prétentions salariales', type: 'text' }, withPay('CH', 'fr')),
    ).toEqual(expect.objectContaining({ kind: 'fill', key: 'salary', value: '95000' }));
    for (const [label, language] of [
      ['Aktueller Lohn', 'de'],
      ['Derzeitiger Lohn', 'de'],
      ['Aktuelles Gehalt', 'de'],
      ['Salaire actuel', 'fr'],
    ] as const)
      expect(resolveField({ label, type: 'text' }, withPay('CH', language)), label).toEqual({
        kind: 'ask',
        key: 'salary',
        reason: 'missing',
      });
  });
});

describe('labels in text before a model reads it', () => {
  it('takes out the labels', () => {
    for (const line of [
      `AHV-Nummer: ${CH_AHV_DOTTED}`,
      `Numéro AVS: ${CH_AHV_DOTTED}`,
      `SV-Nummer: ${AT_SV_GROUPED}`,
      'Zivilstand: ledig',
      'État civil: célibataire',
      'Heimatort: Bern',
      "Lieu d'origine: Genève",
      'Religionsbekenntnis: röm.-kath.',
      'Aufenthaltsbewilligung: B',
      'Permis de séjour: C',
    ])
      expect(removed(line), line).toBe(true);
  });

  it('keeps ordinary resume lines', () => {
    for (const line of ['Berufserfahrung: 5 Jahre', 'Ort: Zürich', 'Localité: Genève', 'PLZ: 1060'])
      expect(removeForbidden(line), line).toBe(line);
  });
});

describe('ID numbers by their shape (Review Focus 2)', () => {
  it('refuses an Austrian SV-Nummer with its check digit, bare or labelled', () => {
    for (const answer of [
      AT_SV,
      AT_SV_GROUPED,
      `SV-Nr. ${AT_SV_GROUPED}`,
      `Meine Sozialversicherungsnummer ist ${AT_SV}`,
      'SVNR 1237 010180',
    ])
      expect(never(answer), answer).toBe(true);
    expect(
      checkFill(
        {
          field: { label: 'Bemerkungen', type: 'text' },
          value: AT_SV_GROUPED,
          source: { kind: 'user' },
        },
        { items: fullProfile, answers: [], jobCountry: 'AT', language: 'de' },
      ),
    ).toEqual({ ok: false, reason: 'never_kept' });
  });

  it('refuses an SV-Nummer whose date is past the calendar only next to its name', () => {
    // When a day's serials run out, a day past 31 or a month past 12 is given.
    const overflow = atSv('317', '450199')!;
    expect(never(`SV-Nummer: ${overflow.slice(0, 4)} ${overflow.slice(4)}`)).toBe(true);
    expect(never(`${overflow.slice(0, 4)} ${overflow.slice(4)}`)).toBe(false);
  });

  it('never refuses an SV-Nummer-shaped number whose check digit is wrong', () => {
    const bad = AT_SV.slice(0, 3) + String((Number(AT_SV[3]) + 1) % 10) + AT_SV.slice(4);
    expect(never(bad)).toBe(false);
    expect(never(`${bad.slice(0, 4)} ${bad.slice(4)}`)).toBe(false);
  });

  it('refuses a Swiss AHV number with its check digit, however written', () => {
    for (const answer of [
      '756.1234.5678.97',
      '7561234567897',
      '756 1234 5678 97',
      '756-1234-5678-97',
      CH_AHV,
      CH_AHV_DOTTED,
      `AHV-Nr. ${CH_AHV_DOTTED}`,
      `Mon numéro AVS est le ${CH_AHV_DOTTED}`,
    ])
      for (const countries of [[], ['CH']])
        expect(never(answer, 'Anything', countries), answer).toBe(true);
    // A wrong check digit is no AHV number (thirteen bare digits may still be refused as a CNIC).
    expect(never('756.1234.5678.9')).toBe(false);
  });

  it('refuses a Liechtenstein AHV number next to its name only', () => {
    for (const answer of [
      'PEID 1234567',
      'PEID: 123456789012',
      'AHV-Nummer: 12345678',
      'Versicherten-Nummer 1234567',
    ])
      expect(never(answer), answer).toBe(true);
    expect(never('Bestellung 1234567')).toBe(false);
  });

  it('refuses a passport or ID card number next to its name only', () => {
    for (const answer of [
      'Pass-Nr.: X1234567',
      'Reisepass P1234567',
      'Passnummer: S0A12B34',
      'Identitätskarte: C1234567',
      'Passeport: X1234567',
      "Carte d'identité: C1234567",
      'Personalausweis: 12345678',
    ])
      expect(never(answer), answer).toBe(true);
    for (const answer of ['X1234567', 'Artikel P1234567'])
      expect(never(answer), answer).toBe(false);
  });

  it('refuses a Swiss, Austrian or Liechtenstein IBAN in every answer (rule 4g)', () => {
    // The examples of the IBAN registry (SWIFT), no person's accounts.
    for (const iban of [
      'CH93 0076 2011 6238 5295 7',
      'CH9300762011623852957',
      'AT61 1904 3002 3457 3201',
      'LI21 0881 0000 2324 013A A',
    ])
      for (const question of ['Anything', 'Bemerkungen', 'Remarques'])
        expect(never(iban, question), `${iban} ${question}`).toBe(true);
  });

  it('never refuses phones written in their usual ways', () => {
    const phones: [string, string[]][] = [
      ['+43 664 1234567', ['AT']],
      ['0664 1234567', ['AT']],
      ['+43 660 12345678', ['AT']],
      ['0660 12345678', ['AT']],
      ['+41 79 123 45 67', ['CH']],
      ['079 123 45 67', ['CH']],
      ['+41791234567', ['CH']],
      ['0791234567', ['CH']],
      ['+423 791 23 45', ['LI']],
      ['791 23 45', ['LI']],
    ];
    // In a phone field on a job (or for a person) in the number's own country, as for Germany.
    for (const [answer, countries] of phones)
      for (const question of ['Telefon', 'Mobilnummer', 'Téléphone', 'Phone'])
        expect(never(answer, question, countries), `${answer} ${question}`).toBe(false);
    // After + a mobile is a phone in any field.
    for (const answer of [
      '+43 664 1234567',
      '+43 660 12345678',
      '+41 79 123 45 67',
      '+423 791 23 45',
    ])
      expect(never(answer), answer).toBe(false);
  });

  it(
    'never refuses random Austrian, Swiss and Liechtenstein mobiles in a phone field, nor after + anywhere',
    () => {
      let seed = 20261219;
      const random = () => {
        seed = (seed * 1103515245 + 12345) % 2147483648;
        return seed / 2147483648;
      };
      const digits = (count: number) =>
        Array.from({ length: count }, () => Math.floor(random() * 10)).join('');
      const refused: string[] = [];
      for (let round = 0; round < 150; round++) {
        const at = ['650', '660', '664', '676', '677', '680', '681', '688', '699'][round % 9]!;
        const atRest = digits(round % 2 ? 8 : 7);
        const ch = ['75', '76', '77', '78', '79'][round % 5]!;
        const chRest = digits(7);
        const chGrouped = `${chRest.slice(0, 3)} ${chRest.slice(3, 5)} ${chRest.slice(5)}`;
        const li = `7${digits(6)}`;
        const cases: [string, string, string[]][] = [
          [`0${at} ${atRest}`, 'Telefon', ['AT']],
          [`0${at}/${atRest}`, 'Mobilnummer', ['AT']],
          [`+43 ${at} ${atRest}`, 'Telefon', ['AT']],
          [`+43 ${at} ${atRest}`, 'Anything', []],
          [`+43${at}${atRest}`, 'Anything', []],
          [`0${ch} ${chGrouped}`, 'Telefon', ['CH']],
          [`0${ch}${chRest}`, 'Téléphone', ['CH']],
          [`+41 ${ch} ${chGrouped}`, 'Telefon', ['CH']],
          [`+41 ${ch} ${chGrouped}`, 'Anything', []],
          [`+41${ch}${chRest}`, 'Anything', []],
          [`${li.slice(0, 3)} ${li.slice(3, 5)} ${li.slice(5)}`, 'Telefon', ['LI']],
          [`+423 ${li.slice(0, 3)} ${li.slice(3, 5)} ${li.slice(5)}`, 'Anything', []],
        ];
        for (const [answer, question, countries] of cases)
          if (never(answer, question, countries)) refused.push(`${answer} (${question})`);
      }
      expect(refused).toEqual([]);
    },
    within(120_000),
  );

  it('never lets another country’s ID off as an Austrian, Swiss or Liechtenstein phone (rule 4g)', () => {
    // A Kazakh ИИН split after its birth date, and Vietnamese CCCDs, one of them from Đắk Lắk
    // (066), shaped like an Austrian mobile when bare.
    const ids = [
      '050312 500008',
      '050312-500008',
      '079203 012345',
      '079 203012345',
      '066203012345',
    ];
    for (const id of ids) {
      expect(never(id.replace(/\D/g, '')), `${id} bare`).toBe(true);
      for (const countries of [[], ['AT'], ['CH'], ['LI']])
        for (const question of ['Anything', 'Telefon', 'Phone'])
          expect(never(id, question, countries), `${id} ${question} ${countries.join()}`).toBe(
            true,
          );
    }
    expect(never('Số CCCD của tôi là 079203 012345', 'Anything', ['CH'])).toBe(true);
    // An Austrian mobile whose digits pass another pack's check is let off only in a phone field,
    // never when the question names an ID too.
    for (const answer of ['0660 48718302', '066048718302']) {
      expect(never(answer), answer).toBe(true);
      expect(never(answer, 'Telefon', ['AT']), answer).toBe(false);
      expect(never(answer, 'Telefon', ['CH']), answer).toBe(true);
      for (const question of [
        'Telefon oder Ausweisnummer',
        'Phone or ID number',
        'Telefon / AHV-Nr.',
      ])
        expect(never(answer, question, ['AT']), `${answer} ${question}`).toBe(true);
    }
  });

  it('never refuses postal codes', () => {
    for (const answer of [
      '1060',
      '8001',
      '9490',
      'A-1060 Wien',
      'CH-8001 Zürich',
      'FL-9490 Vaduz',
      '1204 Genève',
    ])
      for (const question of ['PLZ', 'NPA', 'Postleitzahl', 'Anything'])
        expect(never(answer, question), `${answer} ${question}`).toBe(false);
  });
});

describe('fix round 1', () => {
  const SERVICE_LINES = [
    'Zivildienst: Rotes Kreuz Wien, 2015–2016',
    'Zivildienst – Rotes Kreuz Wien (2015–2016)',
    'Wehrdienst: Bundeswehr, 2008–2009',
    'Präsenzdienst: Österreichisches Bundesheer, 2010–2011',
    'Militärdienst: Oberleutnant, Schweizer Armee',
    'Service civil : Croix-Rouge, Genève, 2018',
    'Service militaire: Armée suisse, 2012',
  ];

  it('keeps military and civilian service lines in resumes and letters, for every country', () => {
    for (const line of SERVICE_LINES) {
      const text = `Berufserfahrung\n${line}\nSprachen: Deutsch`;
      // Resume import, and the text of past letters (`removeForbidden`, then `hideDetails`).
      expect(removeForbidden(text), line).toBe(text);
      // `hideDetails` hides a bracketed year range as it would a phone ("(2015–2016)", as before
      // this work) and puts it back after the model.
      const hidden = hideDetails(removeForbidden(text));
      expect(hidden.restore(hidden.text), line).toContain(line);
      // Tailoring input: what a model reads.
      const forModel = hideForModel({ resume: text }, []);
      expect(forModel.value.resume, line).toContain(
        line.includes('(') ? line.split('(')[0]! : line,
      );
      expect(forModel.restore(forModel.value).resume, line).toContain(line);
    }
  });

  it('still leaves a service question on a form to the person', () => {
    for (const label of ['Präsenzdienst / Zivildienst', 'Präsenzdienst', 'Zivildienst'])
      expect(yourselfReason(label, 'de', 'AT'), label).toBe('sensitive');
    for (const label of ['Militärdienst / Zivildienst', 'Militärdienst', 'Zivildienst'])
      expect(yourselfReason(label, 'de', 'CH'), label).toBe('sensitive');
    expect(yourselfReason('Service militaire', 'fr', 'CH')).toBe('sensitive');
    for (const label of ['Präsenzdienst / Zivildienst', 'Militärdienst'])
      expect(mayKeep(label, 'abgeleistet'), label).toBe(false);
  });

  it('never reads "pass" alone as a document', () => {
    for (const answer of [
      'boarding pass 12345678',
      'season pass 87654321',
      'Pass rate 12345678',
      'Ski pass A1234567',
      'pass-through 12345678',
    ])
      for (const countries of [[], ['AT'], ['CH'], ['US']])
        expect(never(answer, 'Anything', countries), answer).toBe(false);
    for (const answer of ['Passnummer C01X00T47', 'Reisepass 12345678', 'Pass-Nr. X1234567'])
      expect(never(answer), answer).toBe(true);
  });

  it('lets a German mobile off when the question only says "pass"', () => {
    expect(never('0151 23456789', 'Phone (we pass it on to the recruiter)', ['DE'])).toBe(false);
  });

  it('reads a passport line by its number, never by a date', () => {
    expect(never('Passport valid until 20271231')).toBe(false);
    expect(never('Passport valid until 31.12.2027')).toBe(false);
    expect(never('Passport X1234567, valid until 20271231')).toBe(true);
  });

  it('leaves the work permit to the person in Austria and Switzerland, never keeps it', () => {
    for (const [label, language, country] of [
      ['Arbeitsbewilligung', 'de', 'CH'],
      ['Arbeitsbewilligung', 'de', 'AT'],
      ['Autorisation de travail', 'fr', 'CH'],
      ['Aufenthaltsbewilligung', 'de', 'CH'],
    ] as const) {
      expect(yourselfReason(label, language, country), `${label} ${country}`).toBe('sensitive');
      expect(mayKeep(label, 'B'), label).toBe(false);
    }
  });
});

describe('fix round 2: the German "Pass"', () => {
  it('refuses a number after a capitalised "Pass" with a colon, or starting the line', () => {
    for (const answer of [
      'Pass: X1234567',
      'Pass: C01X00T47',
      'Mein Pass: C01X00T47',
      'Pass X1234567',
      'Pass C01X00T47',
      'Angaben. Pass X1234567',
    ])
      for (const countries of [[], ['DE'], ['CH']])
        expect(never(answer, 'Anything', countries), answer).toBe(true);
  });

  it('never reads an ordinary "pass" as a passport', () => {
    for (const answer of [
      'boarding pass 12345678',
      'Pass rate 12345678',
      'season pass 87654321',
      'Ski pass A1234567',
      'Ski Pass A1234567',
      'pass: A1234567',
    ])
      for (const countries of [[], ['AT'], ['CH'], ['US']])
        expect(never(answer, 'Anything', countries), answer).toBe(false);
  });
});

describe('fix round 2: a date beside a document only after date wording', () => {
  it('refuses eight digits on a document line unless date wording comes just before them', () => {
    for (const answer of ['Passnummer 19851203', 'Passport 20271231', 'Reisepass: 31122027'])
      expect(never(answer), answer).toBe(true);
    for (const answer of [
      'Reisepass gültig bis 20271231',
      'Passport valid until 20271231',
      'Passport expires 20271231',
      'Passport, expiry date: 20271231',
      'Reisepass ausgestellt am 20170105',
      'Passport issued on 20170105',
      "Passeport valable jusqu'au 31122027",
      'Passeport délivré le 05012017',
      'Ausweis, Datum: 20170105',
    ])
      expect(never(answer), answer).toBe(false);
  });
});
