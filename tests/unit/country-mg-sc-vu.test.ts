import { describe, expect, it } from 'vitest';
import { DEFAULT_AGENT_LIMITS } from '@shared/apply';
import { COUNTRY_PACKS, packFor } from '@shared/countries';
import { addressLayout } from '@shared/countries/address';
import { addressLine } from '@shared/countries/address-line';
import { FRENCH_AFRICAN_QUESTIONS } from '@shared/countries/fr-africa';
import { FRENCH_FORM_QUESTIONS } from '@shared/countries/fr-questions';
import { countryCodeOf } from '@shared/countries/names';
import { resumeConventions } from '@shared/countries/resume';
import type { PersonalItem } from '@shared/personal';
import { asksOtherCurrency } from '../../src/main/fill/congo';
import { asksUnkeptPart, countryKey } from '../../src/main/fill/country-keys';
import { FIELD_LABELS } from '../../src/main/fill/field-labels';
import { asksGivenNames, asksIslandPayOtherwise } from '../../src/main/fill/islands';
import { namedPlaces } from '../../src/main/fill/named-countries';
import { planPage } from '../../src/main/fill/plan-page';
import { mayPlace, resolveField, type FormField, type Profile } from '../../src/main/fill/resolve';
import { isIdLabel, isSensitiveLabel, yourselfReason } from '../../src/main/fill/yourself';
import { checkFill } from '../../src/main/harness/guards/fill';
import { clickKind } from '../../src/main/harness/guards/submit';
import { jobCountryOf } from '../../src/main/jobs/country';
import { mayKeep } from '../../src/main/personal/draft';
import { fullProfile, item } from '../fixtures/forms/common-fields';
import { startMockAts } from '../fixtures/mock-ats';
import { within } from '../speed';

const CODES = ['MG', 'SC', 'VU'] as const;
type Code = (typeof CODES)[number];
type Language = 'fr' | 'en';
const only = { MG: COUNTRY_PACKS.MG!, SC: COUNTRY_PACKS.SC!, VU: COUNTRY_PACKS.VU! };
/** The language most of each country's forms are in. */
const LANGUAGE: Record<Code, Language> = { MG: 'fr', SC: 'en', VU: 'en' };

const at = (
  location: string,
  { url = 'https://jobs.example.com/1', formLanguage = 'en' }: Record<string, string> = {},
) => jobCountryOf({ location, url, formLanguage, home: null });

const others = fullProfile.filter(
  ({ kind }) => !['address', 'person', 'availability', 'authorization', 'phone'].includes(kind),
);
const homes: Record<Code, PersonalItem[]> = {
  MG: [
    item('person', {
      firstName: 'Voahangy',
      middleName: 'Lalao',
      lastName: 'Rakotomalala',
      country: 'MG',
    }),
    item('address', {
      street: 'Lot IVL 41 Ter B',
      area: 'Andohatapenaka',
      city: 'Antananarivo',
      region: 'Analamanga',
      postalCode: '101',
      country: 'MG',
    }),
    item('phone', { number: '+261 34 12 345 67', primary: true }),
    item('availability', { salaryAmount: 1500000, salaryPeriod: 'month', salaryCurrency: 'MGA' }),
  ],
  SC: [
    item('person', {
      firstName: 'Marie',
      middleName: 'Antoinette',
      lastName: 'Hoareau',
      country: 'SC',
    }),
    item('address', {
      street: '207 Lari Vavang',
      area: 'Roche Caïman',
      city: 'Victoria',
      region: 'Mahé',
      country: 'SC',
    }),
    item('phone', { number: '+248 2 512 345', primary: true }),
    item('availability', { salaryAmount: 18000, salaryPeriod: 'month', salaryCurrency: 'SCR' }),
  ],
  VU: [
    item('person', { firstName: 'Leiwia', middleName: '', lastName: 'Kalsakau', country: 'VU' }),
    item('address', {
      street: 'Rue de Paris',
      city: 'Port Vila',
      region: 'Shefa',
      country: 'VU',
    }),
    item('phone', { number: '+678 771 2345', primary: true }),
    item('availability', { salaryAmount: 90000, salaryPeriod: 'month', salaryCurrency: 'VUV' }),
  ],
};
const profileOf = (
  home: Code,
  language: Language = LANGUAGE[home],
  jobCountry: string | null = home,
  more: PersonalItem[] = [],
): Profile => ({
  items: [...others, ...homes[home], ...more],
  bank: () => null,
  language,
  now: new Date('2026-12-27T12:00:00Z'),
  jobCountry,
});
const fill = (field: string | FormField, on: Profile) => {
  const result = resolveField(
    typeof field === 'string' ? { label: field, type: 'text' } : field,
    on,
  );
  return result.kind === 'fill' ? result.value : result.kind;
};
const permit = (country: string) =>
  item('authorization', { country, authorized: 'yes', needsSponsorship: 'no' });
const yesNo = (label: string, language: Language = 'en'): FormField => ({
  label,
  type: 'radio',
  options: language === 'fr' ? ['Oui', 'Non'] : ['Yes', 'No'],
});

describe('the packs', () => {
  it('are registered, unchecked, with their languages and conventions', () => {
    for (const code of CODES) {
      const pack = packFor(code)!;
      expect(pack.code).toBe(code);
      expect(pack.languages).toEqual(code === 'MG' ? ['fr'] : ['en', 'fr']);
      expect(pack.formLanguages).toEqual(code === 'MG' ? ['fr', 'en'] : ['en', 'fr']);
      expect(pack.address).toEqual({ splitNumber: false, registered: false });
      expect(pack.usEqualOpportunity).toBe(false);
      expect(pack.verified).toBe(false);
      expect(pack.sources.length).toBeGreaterThanOrEqual(10);
      expect(pack.resume.pageSize).toBe('A4');
      expect(resumeConventions(code)).toEqual({ note: code === 'MG', spots: [] });
    }
  });

  it('hold every shared question once, with labels in each form language', () => {
    for (const code of CODES) {
      const pack = packFor(code)!;
      for (const list of [pack.idFields, pack.sensitiveQuestions]) {
        const ids = list.map(({ id }) => id);
        expect(new Set(ids).size, code).toBe(ids.length);
      }
      for (const { id, labels } of [...FRENCH_FORM_QUESTIONS, ...FRENCH_AFRICAN_QUESTIONS])
        expect(pack.sensitiveQuestions.find((one) => one.id === id)!.labels.fr, id).toEqual(
          expect.arrayContaining(labels.fr ?? []),
        );
      for (const language of pack.formLanguages)
        for (const { id, labels, exact } of [...pack.idFields, ...pack.sensitiveQuestions])
          expect(
            (labels[language]?.length ?? 0) + (exact?.[language]?.length ?? 0),
            `${code} ${id} ${language}`,
          ).toBeGreaterThan(0);
    }
  });

  it('make no label Alex fills, in any language, an ID or sensitive', () => {
    const equalOpportunity = new Set(['gender', 'ethnicity', 'disability', 'veteran']);
    const hit = Object.entries(FIELD_LABELS).flatMap(([language, all]) =>
      Object.entries(all).flatMap(([key, labels]) =>
        equalOpportunity.has(key)
          ? []
          : (labels ?? [])
              .filter((label) => isSensitiveLabel(label, only, 'fill') || isIdLabel(label, only))
              .map((label) => `${language} ${key}: ${label}`),
      ),
    );
    expect(hit).toEqual([]);
  });

  const without = Object.fromEntries(
    Object.entries(COUNTRY_PACKS).filter(([code]) => !CODES.includes(code as Code)),
  );
  /** Names that are ordinary words, employers or products on other countries' forms. */
  const BARE = [
    ...['STAT', 'CNaPS', 'CNAPS', 'OSTIE', 'MVola', 'SPF', 'Identity card'],
    ...['Title', 'Children', 'Citizen', 'Home island', 'Custom name', 'Health problems'],
  ];
  /** Labels that name the number, the card or the account. */
  const EXPLICIT = [
    ...['N° CNaPS', 'Numéro CNaPS', 'Matricule CNaPS', 'Carte CNaPS', 'CNaPS number'],
    ...['N° OSTIE', 'Matricule OSTIE', 'OSTIE number', 'N° STAT', 'NIF / STAT', 'STAT number'],
    ...['Compte MVola', 'Numéro MVola', 'MVola account', 'CIN n°', 'Karapanondro', 'N° NUI'],
    ...["Numéro d'identification statistique", 'NIN number', 'N° NIN', 'SPF number'],
    ...['Pension fund number', 'GOP number', 'Gainful Occupation Permit number'],
    ...[
      'Work permit number',
      'Residence permit number',
      'VNPF number',
      'VNPF No.',
      'VNPF #',
      'VNPF',
    ],
    ...['V.N.P.F No', 'N° VNPF', 'Numéro CNPV', 'VNPF card', 'CT number', 'National ID #'],
    ...['ID number', 'TIN number', 'National Identity Number', 'Passport'],
  ];

  it('change no bare name on other countries’ forms, nor what is kept from them', () => {
    for (const label of BARE) {
      for (const country of ['US', 'CA', 'SG', 'FR', 'MU', null])
        for (const language of ['en', 'fr'] as const)
          expect(yourselfReason(label, language, country), `${label} ${country}`).toBe(
            yourselfReason(label, language, country, { packs: without }),
          );
      // An operator's name alone asks for the account: the Comoros' pack keeps no answer to it.
      if (label !== 'Children') expect(mayKeep(label, 'Some words'), label).toBe(label !== 'MVola');
    }
    for (const label of [
      ...['Describe how you set up SPF records', 'SPF and DKIM experience', 'STAT lab experience'],
      ...['Which sun cream (SPF 50) did you develop?', 'Years at the VNPF', 'Mission à la CNaPS'],
      'Expérience avec MVola',
    ]) {
      for (const country of ['US', 'FR', 'MG', 'SC', 'VU', null])
        expect(yourselfReason(label, 'en', country), `${label} ${country}`).toBeNull();
      expect(mayKeep(label, 'Five years of it'), label).toBe(true);
    }
  });

  it('never keep an answer to a label that names the number, and take it for an ID where the country is unknown', () => {
    for (const label of EXPLICIT) {
      for (const answer of ['123456', '123 456 789', 'AB-12', 'oui'])
        expect(mayKeep(label, answer), `${label} ${answer}`).toBe(false);
      const language = /N°|Numéro|Matricule|Carte|Compte/.test(label) ? 'fr' : 'en';
      expect(yourselfReason(label, language, null), label).toBe('id');
    }
    // Asked again on another country's form, with a label that means something else there.
    for (const label of ['Numéro CNAPS', 'SPF number', 'CT number', 'STAT number'])
      for (const country of ['US', 'CA', 'SG', 'FR'])
        expect(yourselfReason(label, 'fr', country), `${label} ${country}`).toBeNull();
    for (const label of [
      ...['Are you Ni-Vanuatu?', 'Are you a citizen of Seychelles?', "Île d'origine"],
      ...['Do you have any health problems?', "Certificat médical d'aptitude"],
    ])
      expect(mayKeep(label, 'Yes'), label).toBe(false);
  });
});

describe('what is left to the person', () => {
  it('ID numbers and accounts in Madagascar', () => {
    for (const label of [
      ...['CIN', 'CIN n°', 'N° CIN', 'Numéro CIN', 'CIN délivrée le', 'Duplicata du'],
      ...["Carte d'identité nationale", "Numéro de carte d'identité nationale", 'NUI', 'N° NUI'],
      ...['Karapanondro', 'NIF', 'N° NIF', 'STAT', 'N° STAT', 'NIF / STAT', 'CNaPS', 'N° CNaPS'],
      ...['Matricule CNaPS', 'OSTIE', 'N° OSTIE', 'Passeport', 'N° de passeport', 'RIB', 'IBAN'],
      ...['Numéro de permis de conduire', 'MVola', 'Compte MVola', 'Compte Orange Money'],
      ...['Numéro de sécurité sociale', "Numéro d'identification fiscale"],
    ]) {
      expect(yourselfReason(label, 'fr', 'MG'), label).toBe('id');
      expect(fill(label, profileOf('MG')), label).toBe('yourself');
    }
    for (const label of ['Expérience à la CNaPS', 'Duplicata du diplôme'])
      expect(yourselfReason(label, 'fr', 'MG'), label).toBeNull();
  });

  it('ID numbers and accounts in Seychelles and Vanuatu', () => {
    const shared = [
      ...['National Identity Number', 'National ID number', 'National ID', 'ID Number', 'TIN'],
      ...['Passport number', 'Passport', 'Driving licence number', 'Bank account number'],
      ...['Work permit number', 'IBAN', 'Identity Card'],
    ];
    const own = {
      SC: ['NIN', 'NIN Number', 'SPF', 'SPF number', 'GOP number'],
      VU: ['VNPF', 'VNPF #', 'V.N.P.F No', 'VNPF number', 'CT Number', 'National ID #', 'CNPV'],
    };
    for (const code of ['SC', 'VU'] as const)
      for (const label of [...shared, ...own[code]]) {
        const language = label === 'CNPV' ? 'fr' : 'en';
        expect(yourselfReason(label, language, code), `${code} ${label}`).toBe('id');
        expect(fill(label, profileOf(code, language)), `${code} ${label}`).toBe('yourself');
      }
  });

  it('the personal questions in French', () => {
    for (const code of CODES)
      for (const label of [
        ...['Date et lieu de naissance', 'Pays de naissance', 'Âge', 'Sexe', 'Nationalité'],
        ...['Situation matrimoniale', "Nombre d'enfants", 'Ethnie', 'Religion', 'Handicap'],
        ...['Casier judiciaire', 'Nom du père', 'Nom de jeune fille', 'Personne à contacter'],
        ...['Photo', 'Groupe sanguin', 'VIH', 'Syndicat', 'Nationalités'],
      ])
        expect(yourselfReason(label, 'fr', code), `${code} ${label}`).toBe('sensitive');
    for (const label of ["Région d'origine", "Village d'origine", 'Certificat médical'])
      expect(yourselfReason(label, 'fr', 'MG'), label).toBe('sensitive');
    for (const label of ['Daty nahaterahana', 'Zom-pirenena'])
      expect(yourselfReason(label, 'fr', 'MG'), label).toBe('sensitive');
  });

  it('the personal questions in English', () => {
    for (const code of ['SC', 'VU'] as const)
      for (const label of [
        ...['Date of Birth', 'Country of Birth', 'Nationality', 'Other Nationality', 'Gender'],
        ...['MALE/FEMALE', 'Marital Status', 'Title', 'Surname at Birth', 'Next of Kin'],
        ...['Former Name(s) (including maiden name)', 'ANY OTHER NAME YOU ARE KNOWN AS'],
        ...[
          'Relationship to applicant',
          'Do you have Children',
          'Do you have any health problems?',
        ],
        ...['Have you ever been in trouble with the police?', 'What religion are you?', 'Religion'],
        'Do you have a criminal record; any criminal convictions; or any current legal proceedings against you?',
      ])
        expect(yourselfReason(label, 'en', code), `${code} ${label}`).toBe('sensitive');
    for (const label of ['Home Island', 'Home island / Citizen', 'Are you Ni-Vanuatu?'])
      expect(yourselfReason(label, 'en', 'VU'), label).toBe('sensitive');
    expect(yourselfReason('Are you Seychellois?', 'en', 'SC')).toBe('sensitive');
    for (const label of ['Do you speak Seychellois Creole?', 'Job title', 'Reason for leaving'])
      expect(yourselfReason(label, 'en', 'SC'), label).toBeNull();
    expect(yourselfReason('Experience training ni-Vanuatu staff', 'en', 'VU')).toBeNull();
  });
});

describe('the address', () => {
  it('is asked and written in the country’s order', () => {
    const mg = addressLayout('MG');
    expect(mg.labels.area).toBe('neighborhood');
    expect(mg.labels.region).toBe('region');
    expect(mg.regions).toHaveLength(24);
    expect(addressLayout('SC').labels.area).toBe('district');
    expect(addressLayout('SC').labels.region).toBe('island');
    expect(addressLayout('VU').labels.region).toBe('province');
    expect(addressLayout('VU').regions).toHaveLength(6);
  });

  it('is one line in documents', () => {
    const line = (code: Code) =>
      addressLine(
        (homes[code].find(({ kind }) => kind === 'address') as never as { data: never }).data,
      );
    expect(line('MG')).toContain('Lot IVL 41 Ter B, Andohatapenaka');
    expect(line('MG')).toContain('101 Antananarivo');
    expect(line('SC')).toContain('207 Lari Vavang, Roche Caïman, Victoria');
    expect(line('VU')).toContain('Rue de Paris, Port Vila');
  });

  it('fills each part Your details keep', () => {
    const cases: Record<Code, [string, string][]> = {
      MG: [
        ['Adresse', 'Lot IVL 41 Ter B'],
        ['Adresse exacte', 'Lot IVL 41 Ter B'],
        ['Quartier', 'Andohatapenaka'],
        ['Ville', 'Antananarivo'],
        ['Code postal', '101'],
        ['Région', 'Analamanga'],
        ['Région de résidence', 'Analamanga'],
        ['Pays', 'Madagascar'],
      ],
      SC: [
        ['Residential Address', '207 Lari Vavang'],
        ['Physical Address', '207 Lari Vavang'],
        ['District', 'Roche Caïman'],
        ['District of residence', 'Roche Caïman'],
        ['Town', 'Victoria'],
        ['Island', 'Mahé'],
        ['Country', 'Seychelles'],
      ],
      VU: [
        ['Address', 'Rue de Paris'],
        ['Present Address', 'Rue de Paris'],
        ['Town/City', 'Port Vila'],
        ['Province', 'Shefa'],
        ['Country', 'Vanuatu'],
      ],
    };
    for (const code of CODES)
      for (const [label, value] of cases[code])
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe(value);
    for (const label of ['District de résidence', 'District'])
      expect(fill(label, profileOf('SC', 'fr')), label).toBe('Roche Caïman');
    expect(fill('Île', profileOf('SC', 'fr'))).toBe('Mahé');
  });

  it('finds the district and the region in a list, and asks one that isn’t there', () => {
    const pick = (label: string, options: string[], code: Code) =>
      fill({ label, type: 'select', options }, profileOf(code));
    expect(pick('District', ['Bel Ombre', 'Roche Caiman'], 'SC')).toBe('Roche Caiman');
    expect(pick('District', ['Bel Ombre', 'Beau Vallon'], 'SC')).toBe('ask');
    expect(pick('Région', ['Atsinanana', 'Analamanga'], 'MG')).toBe('Analamanga');
    // Neither of its look-alikes.
    const inRegion = (region: string, options: string[]) =>
      fill(
        { label: 'Région', type: 'select', options },
        {
          ...profileOf('MG'),
          items: [item('address', { street: 'Lot 1', city: 'Toamasina', region, country: 'MG' })],
        },
      );
    expect(inRegion('Atsinanana', ['Atsimo-Atsinanana', 'Atsimo-Andrefana'])).toBe('ask');
    expect(inRegion('Atsinanana', ['Atsimo-Atsinanana', 'ATSINANANA'])).toBe('ATSINANANA');
    expect(inRegion('Anosy', ['Androy', 'Région Anôsy'])).toBe('Région Anôsy');
    // The old provinces.
    expect(pick('Région', ['Antananarivo', 'Toamasina', 'Mahajanga'], 'MG')).toBe('ask');
    expect(pick('Province', ['Sanma', 'Shefa'], 'VU')).toBe('Shefa');
  });

  it('fills no other country’s quarter or region as a district or island of Seychelles', () => {
    const abroad = (label: string) =>
      fill(label, {
        ...profileOf('SC', 'fr'),
        items: [
          item('address', {
            street: '1 rue Lepic',
            area: 'Montmartre',
            city: 'Paris',
            region: 'Île-de-France',
            country: 'FR',
          }),
        ],
      });
    for (const label of ['District', 'Île', 'Island', 'District de résidence'])
      expect(abroad(label), label).toBe('ask');
    expect(abroad('Ville')).toBe('Paris');
  });

  it('asks the parts it doesn’t keep, and lets no model place them', () => {
    const asked: Record<Code, string[]> = {
      MG: [
        ...['Fokontany', 'FOKONTANY', 'Quartier / Fokontany', 'Commune', 'Commune urbaine', 'Lot'],
        ...[
          'Lot / Logement',
          'District',
          'Arrondissement',
          'Province',
          'Boîte postale',
          'Parcelle',
        ],
        ...[
          'Ville / Code postal',
          'Adresse postale',
          'Adresse à Antananarivo',
          'Province / Région',
        ],
      ],
      SC: [
        ...['Residential / Postal Address', 'Postal Address', 'P.O. Box', 'Sub-district', 'Region'],
        ...['Preferred District', 'Working district', 'Village', 'Area', 'Previous address'],
        ...['Preferred island', 'Inter-island travel', 'Locality', 'Town/District'],
      ],
      VU: [
        ...['Island', 'Village', 'Area', 'MAILING ADDRESS', 'P.O. Box', 'Address / Location'],
        ...['State/Province', 'Region', 'District', 'Island of residence', 'Île'],
      ],
    };
    for (const code of CODES)
      for (const label of asked[code]) {
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe('ask');
        expect(asksUnkeptPart(label, code), `${code} ${label}`).toBe(true);
        expect(mayPlace(label, LANGUAGE[code], code), `${code} ${label}`).toBe(false);
      }
    for (const label of ['Postcode', 'Post code'])
      for (const code of ['SC', 'VU'] as const) expect(fill(label, profileOf(code))).toBe('ask');
  });

  it('asks a place that isn’t the home', () => {
    for (const label of ['Ville souhaitée', "Région d'affectation", 'Ville du poste'])
      expect(fill(label, profileOf('MG')), label).toBe('ask');
    for (const label of ['Preferred town', 'Town of employment', 'Country of last employer'])
      for (const code of ['SC', 'VU'] as const)
        expect(fill(label, profileOf(code)), label).toBe('ask');
  });

  it('leaves these labels as they were on other countries’ forms', () => {
    for (const country of ['US', 'CA', 'SG', 'FR', null])
      for (const label of ['District', 'Island', 'Île', 'First Names', 'Forenames', 'Fokontany'])
        for (const key of [null, 'fullName', 'region'] as const) {
          expect(countryKey(key, label, country), `${country} ${label}`).toBe(key);
          expect(asksGivenNames('first names', country)).toBe(false);
        }
    for (const country of ['US', 'SG']) {
      expect(fill('Salary', profileOf('SC', 'en', country)), country).toBe('18000');
      expect(fill('Expected salary (SCR)', profileOf('SC', 'en', country)), country).toBe('18000');
    }
    // Cameroon's list of English labels moved into a shared one.
    for (const label of ['Place of residence', 'P.O. Box', 'Maiden name', 'Salary', 'Subdivision'])
      expect(asksUnkeptPart(label, 'CM'), label).toBe(true);
    expect(asksUnkeptPart('Expected salary', 'CM')).toBe(false);
  });
});

describe('names, phones and pay', () => {
  it('fills the names, every given name where the label asks them', () => {
    expect(fill('Nom et prénoms', profileOf('MG'))).toBe('Rakotomalala Voahangy Lalao');
    expect(fill('Prénoms', profileOf('MG'))).toBe('Voahangy Lalao');
    for (const label of [
      ...['First Names', 'First Name(s)', 'Forenames', 'Given names (First & Middle)'],
      ...['First Names (tick name normally used)', 'Given Names'],
    ])
      expect(fill(label, profileOf('SC')), label).toBe('Marie Antoinette');
    expect(fill('First Name', profileOf('SC'))).toBe('Marie');
    expect(fill('Surname', profileOf('SC'))).toBe('Hoareau');
    expect(fill('Surname: (Dr/Mr/Mrs/Ms)', profileOf('SC'))).toBe('Hoareau');
    expect(fill('Full Name', profileOf('VU'))).toBe('Leiwia Kalsakau');
  });

  it('asks the names of others and of things', () => {
    expect(fill('Name of applicant', profileOf('SC'))).toBe('Marie Antoinette Hoareau');
    for (const code of CODES)
      for (const label of [
        ...['Name of Chief', 'Name of Referee', 'Name of Employer', 'First names of your children'],
        ...[
          'Name of spouse',
          'Company Name',
          "Nom de l'employeur",
          'Any other names',
          'Initial(s)',
        ],
      ])
        expect(['ask', 'yourself'], `${code} ${label}`).toContain(
          fill(label, profileOf(code, label.startsWith('Nom') ? 'fr' : 'en')),
        );
  });

  it('fills the email and the first phone, but no landline, second or work phone', () => {
    const phone = { MG: '+261 34 12 345 67', SC: '+248 2 512 345', VU: '+678 771 2345' };
    for (const code of CODES) {
      const on = profileOf(code, 'en');
      expect(fill('Email Address', on)).toMatch(/@/);
      for (const label of ['Phone', 'Mobile Number', 'Contact Number(s)'])
        expect(fill(label, on), `${code} ${label}`).toBe(phone[code]);
      for (const label of ['Home Telephone Number', 'Work Phone', 'Landline', 'Second phone'])
        expect(fill(label, on), `${code} ${label}`).toBe('ask');
      for (const label of ['Téléphone fixe', 'Téléphone bureau', 'Téléphone n°2'])
        expect(fill(label, profileOf(code, 'fr')), `${code} ${label}`).toBe('ask');
    }
  });

  it('fills the pay wanted only in the saved currency and period', () => {
    const cases: Record<Code, { filled: string[]; asked: string[] }> = {
      MG: {
        filled: [
          ...['Prétentions salariales', 'Prétentions salariales (Ar)', 'Salaire mensuel souhaité'],
          ...['Prétentions salariales en ariary', 'Prétentions salariales (MGA)'],
        ],
        asked: [
          ...['Prétentions salariales (Fmg)', 'Prétentions salariales (en francs malgaches)'],
          ...['Prétentions salariales (en francs)', 'Prétentions salariales en euros', 'Salaire'],
          ...['Prétentions salariales (K Ar)', 'Prétentions salariales (KAr)', 'Salaire actuel'],
          ...["Prétentions salariales (en millions d'ariary)", 'Prétentions salariales (M Ar)'],
          ...["Prétentions salariales (en milliers d'Ar)", 'Prétentions salariales (par an)'],
          ...['Prétentions salariales (Ar ou Euro)', 'Prétentions salariales par quinzaine'],
        ],
      },
      SC: {
        filled: [
          ...['Expected Salary', 'Expected Salary (SCR)', 'Expected monthly salary (SR)'],
          'Expected salary in rupees',
        ],
        asked: [
          ...['Expected Salary (MUR)', 'Expected Salary (EUR)', 'Expected Salary ($)', 'Salary'],
          ...['Expected Salary (GBP)', 'Expected Salary (K SCR)', "Expected Salary (SCR '000)"],
          ...['Gross Salary/Year', 'Expected annual salary', 'Current Salary', 'Last salary'],
        ],
      },
      VU: {
        filled: ['Expected Salary', 'Expected Salary (VT)', 'Expected monthly salary (vatu)'],
        asked: [
          ...["Expected Salary (VUV'000)", 'Expected salary per fortnight', 'Expected weekly pay'],
          ...['Expected Salary (AUD)', 'Expected Salary (A$)', 'Expected Salary (AU$)', 'Wages'],
          ...['Expected Salary (C$)', 'Expected Salary (FJ$)', 'Expected daily rate (VT)'],
          ...['Expected Salary (VT per hour)', 'Expected Salary (S$)'],
          ...['Expected Salary (NZ$)', 'Expected Salary (NZD)', 'Expected Salary (XPF)'],
          ...['Expected Salary (KVT)', 'Expected Salary (KVT per month)', 'Current Salary'],
        ],
      },
    };
    for (const code of CODES) {
      const amount = { MG: '1500000', SC: '18000', VU: '90000' }[code];
      for (const label of cases[code].filled)
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe(amount);
      for (const label of cases[code].asked)
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe('ask');
    }
  });

  it('takes a label with no currency for the country’s own money', () => {
    const own = { MG: 'MGA', SC: 'SCR', VU: 'VUV' };
    for (const code of CODES)
      for (const saved of ['MGA', 'SCR', 'VUV', 'EUR', 'USD', 'AUD', 'XOF', 'FMG'])
        expect(asksOtherCurrency('Expected salary', saved, code), `${code} ${saved}`).toBe(
          saved !== own[code],
        );
    for (const [label, saved] of [
      ['Expected salary (A$)', 'AUD'],
      ['Expected salary (AUD)', 'AUD'],
      ['Expected salary (NZ$)', 'NZD'],
      ['Expected salary (US$)', 'USD'],
      ['Expected salary ($)', 'USD'],
      ['Expected salary (€)', 'EUR'],
      ['Expected salary (£)', 'GBP'],
    ] as const)
      expect(asksOtherCurrency(label, saved, 'VU'), label).toBe(false);
    for (const label of ['A$', 'NZ$', 'NZ $', 'C$', 'FJ$', 'S$', 'HK$'])
      expect(asksOtherCurrency(`Expected salary (${label})`, 'USD', 'VU'), label).toBe(true);
    for (const country of ['US', 'FR', 'CI', 'CD', null])
      expect(asksIslandPayOtherwise('Expected weekly salary (K Ar)', country)).toBe(false);
  });
});

describe('leave to work', () => {
  const asked: Record<Code, [string, Language][]> = {
    MG: [
      ['Êtes-vous autorisé(e) à travailler à Madagascar ?', 'fr'],
      ['Are you authorized to work in Madagascar?', 'en'],
    ],
    SC: [
      ['Do you have the legal right to work in Seychelles?', 'en'],
      ['Are you legally entitled to work in the Seychelles?', 'en'],
      ['Êtes-vous autorisé(e) à travailler aux Seychelles ?', 'fr'],
    ],
    VU: [
      ['Do you have the right to work in Vanuatu?', 'en'],
      ['Are you eligible to work in the Republic of Vanuatu?', 'en'],
      ['Êtes-vous autorisé(e) à travailler au Vanuatu ?', 'fr'],
    ],
  };

  it('answers only from a permit for that very country', () => {
    for (const code of CODES)
      for (const [label, language] of asked[code])
        for (const saved of ['MG', 'SC', 'VU', 'MU', 'FR', 'AU'])
          for (const job of [code, null])
            expect(
              fill(yesNo(label, language), profileOf(code, language, job, [permit(saved)])),
              `${label}, permit ${saved}, job ${job}`,
            ).toBe(
              saved !== code || (job === null && /right|entitled/.test(label))
                ? 'ask'
                : language === 'fr'
                  ? 'Oui'
                  : 'Yes',
            );
  });

  it('never answers about a zone, another country, a permit or a condition', () => {
    for (const code of CODES) {
      const on = profileOf(code, 'en', code, [permit(code)]);
      for (const label of [
        ...['Are you authorized to work in a COMESA country?', 'Are you allowed to work in SADC?'],
        ...['Are you authorized to work in the EAC?', 'Are you authorized to work in the COI?'],
        ...['Are you allowed to work in the Indian Ocean region?', 'Are you a citizen?'],
        ...[
          'Are you authorized to work in the Pacific Islands?',
          'Are you entitled to work in NZ?',
        ],
        ...[
          'Are you entitled to work in Australia?',
          'Are you authorized to work in the Pacific?',
          'Are you entitled to work in Fiji?',
          'Do you have the right to work in Mauritius?',
        ],
        ...[
          'Do you have the right to work without a permit?',
          'Are you entitled to work weekends?',
        ],
        ...[
          'Do you have the right to work in Seychelles with a GOP?',
          'Do you need a work permit?',
        ],
      ])
        expect(['ask', 'yourself'], `${code} ${label}`).toContain(fill(yesNo(label), on));
      const french = profileOf(code, 'fr', code, [permit(code)]);
      for (const zone of [
        'zone COI',
        "l'océan Indien",
        'la SADC',
        'la zone COMESA',
        'le Pacifique',
      ])
        expect(
          fill(yesNo(`Êtes-vous autorisé(e) à travailler dans ${zone} ?`, 'fr'), french),
          zone,
        ).toBe('ask');
    }
  });

  it('reads the plain question of the job’s country', () => {
    for (const code of CODES) {
      const field = yesNo('Are you authorised to work in this country?');
      expect(fill(field, profileOf(code, 'en', code, [permit(code)])), code).toBe('Yes');
      expect(fill(field, profileOf(code, 'en', code, [permit('FR')])), code).toBe('ask');
    }
  });
});

describe('the countries by name', () => {
  it.each([
    ['Madagascar', 'MG'],
    ['République de Madagascar', 'MG'],
    ['Republic of Madagascar', 'MG'],
    ['Madagasikara', 'MG'],
    ['Мадагаскар', 'MG'],
    ['Seychelles', 'SC'],
    ['The Seychelles', 'SC'],
    ['Les Seychelles', 'SC'],
    ['République des Seychelles', 'SC'],
    ['Seychellen', 'SC'],
    ['Vanuatu', 'VU'],
    ['Republic of Vanuatu', 'VU'],
    ['République de Vanuatu', 'VU'],
  ])('%s', (name, code) => {
    expect(countryCodeOf(name)).toBe(code);
    expect([...namedPlaces(`Work permit: ${name}`).countries]).toEqual([code]);
    expect(at(name)).toBe(code);
    // A list in a language that isn't the form's is asked.
    if (['Madagasikara', 'Мадагаскар', 'Seychellen'].includes(name)) return;
    const field: FormField = { label: 'Country', type: 'select', options: ['Comoros', name] };
    expect(fill(field, profileOf(code as Code, 'en'))).toBe(name);
  });

  it('asks when a list hasn’t the country', () => {
    for (const code of CODES)
      expect(
        fill(
          { label: 'Country', type: 'select', options: ['Mauritius', 'South Carolina', 'Fiji'] },
          profileOf(code, 'en'),
        ),
      ).toBe('ask');
  });
});

describe('the country of a job', () => {
  it('is told by its cities, regions and names', () => {
    const places: Record<Code, string[]> = {
      MG: [
        ...['Antananarivo', 'Antananarivo, MG', 'Tana, MG', 'Tana, Madagascar', 'Toamasina'],
        ...['Tamatave, Madagascar', 'Nosy Be', 'Fort-Dauphin', 'Antsirabe, Vakinankaratra'],
        ...['Diego Suarez', 'Toliara, Atsimo-Andrefana', 'Sofia, Madagascar', 'Diana, Madagascar'],
        ...['Remote (Madagascar)', 'Antananarivo / Toamasina', 'République de Madagascar'],
      ],
      SC: [
        ...['Victoria, Mahé', 'Victoria, Mahe', 'Victoria, Seychelles', 'Mahé', 'Mahé, SC'],
        ...['Praslin', 'Praslin, SC', 'La Digue, Seychelles', 'Beau Vallon, Mahé', 'Anse Royale'],
        ...[
          'Remote (Seychelles)',
          'Mahe, Seychelles',
          'Eden Island, Seychelles',
          'La Passe, La Digue',
        ],
      ],
      VU: [
        ...['Port Vila', 'Port-Vila', 'Port Vila, VU', 'Port Vila, Efate', 'Luganville, Santo'],
        ...['Santo, Vanuatu', 'Lenakel, Tanna', 'Shefa', 'Remote (Vanuatu)', 'Torba, Vanuatu'],
      ],
    };
    for (const code of CODES)
      for (const location of places[code]) expect(at(location), location).toBe(code);
  });

  it('is never told by a code alone, nor by names others share', () => {
    const cases: [string, string | null][] = [
      ['Belo Horizonte, MG', 'BR'],
      ['Uberlândia, MG', 'BR'],
      ['Varginha, MG', null],
      ['Remote - MG', null],
      ['MG', null],
      ['Charleston, SC', 'US'],
      ['Greenville, SC', 'US'],
      ['Remote, SC', 'US'],
      ['Victoria, SC', 'US'],
      ['Florianópolis, SC', 'BR'],
      ['Joinville, SC', 'BR'],
      ['SC', null],
      ['Remote - SC', null],
      ['Amsterdam, VU', 'NL'],
      ['VU', null],
      ['Victoria', 'AU'],
      ['Victoria, BC', 'CA'],
      ['Mahe', null],
      ['Mahe, India', 'IN'],
      ['Praslin, Saint Lucia', 'LC'],
      ['Beau Vallon, Mauritius', 'MU'],
      ['Sofia', null],
      ['Sofia, Bulgaria', 'BG'],
      ['Diana', null],
      ['Tana', null],
      ['Santo', null],
      ['Tanna', null],
      ['Pentecost', null],
      ['Espírito Santo, Brazil', 'BR'],
      ['Vitória, Espírito Santo', 'BR'],
      ['Rue de Madagascar, Paris', 'FR'],
      ['La Digue, Toulouse', 'FR'],
      ['Rue de Praslin, Paris', 'FR'],
      ['Mahé, Inde', 'IN'],
      // The governor Mahé de La Bourdonnais, whose streets are in Mauritius and Brittany.
      ['Rue Mahé de La Bourdonnais, Port Louis', 'MU'],
      ['Rue Mahé de La Bourdonnais, Saint-Malo, France', 'FR'],
      ['Mahé, Puducherry', 'IN'],
      ['Madagascar or Mauritius', null],
      ['Paris / Antananarivo', null],
    ];
    for (const [location, country] of cases) expect(at(location), location).toBe(country);
  });

  it('is told by a government’s site, but not by .sc or .vu, sold to anyone', () => {
    expect(at('Remote', { url: 'https://emploi.example.mg/1' })).toBe('MG');
    expect(at('Remote', { url: 'https://www.psb.gov.sc/1' })).toBe('SC');
    expect(at('Remote', { url: 'https://psc.gov.vu/1' })).toBe('VU');
    for (const url of ['https://jobs.example.sc/1', 'https://deja.vu/1', 'https://notgov.sc/1'])
      expect(at('Remote', { url }), url).toBeNull();
    // Seychelles' own capital, on such a site.
    expect(at('Victoria', { url: 'https://jobo.sc/1' })).toBe('SC');
    expect(at('Charleston, SC', { url: 'https://jobo.sc/1' })).toBe('US');
  });
});

describe('long text', () => {
  it('is read fast', () => {
    const timed = (words: string, run: (text: string) => unknown) => {
      const long = words.repeat(Math.ceil(30_000 / words.length));
      const start = performance.now();
      run(long);
      expect(performance.now() - start, words).toBeLessThan(within(1000));
    };
    for (const words of [
      ...['ville ', 'code postal ', 'ville / code ', 'name of ', 'name of the ', 'first names '],
      ...['district of ', 'your island ', 'adresse au ', 'are you legally ', 'fokontany/', 'lot '],
    ])
      for (const code of CODES)
        timed(words, (label) => {
          asksUnkeptPart(label, code);
          countryKey('region', label, code);
          asksGivenNames(label, code);
        });
    for (const words of ['a$', 'nz ', 'k ar ', "vt '", '000 ', 'milliers ', 'dollars '])
      timed(words, (label) => {
        asksOtherCurrency(label, 'USD', 'VU');
        asksIslandPayOtherwise(label, 'VU');
      });
    for (const words of ['indian ', 'océan ', 'pacific ', 'madagascar '])
      timed(words, (label) => namedPlaces(label));
    for (const words of ['madagascar ', 'victoria ', 'mahé, ', 'sc, ', 'mg '])
      timed(words, (location) => at(location));
  });
});

describe('the submit blocker', () => {
  it('never goes on with a button that sends, or one in a language Alex doesn’t read', () => {
    for (const name of [
      ...['Envoyer ma candidature', 'Postuler', 'Submit application', 'Send application', 'Apply'],
      // Malagasy ("send"), Bislama ("send it") and Seychellois Creole ("send").
      ...['Alefa', 'Sendem', 'Avoye'],
    ])
      expect(clickKind({ role: 'button', name, href: null, filledOnPage: true }), name).not.toBe(
        'go_on',
      );
  });
});

describe('the mock forms', () => {
  const fieldsOf = (html: string) =>
    [...html.matchAll(/<label>(.*?) <(input|select)([^>]*)>(.*?)<\/label>/g)].map(
      ([, label, tag, attributes, inside], at) => {
        const type = tag === 'select' ? 'select' : /type="(\w+)"/.exec(attributes!)![1]!;
        return {
          ref: `e${at}`,
          label: label!,
          field: /name="(\w+)"/.exec(attributes!)![1]!,
          type: type === 'date' ? 'text' : type,
          kind: 'value' as const,
          filled: false,
          required: / required/.test(attributes!),
          ...(tag === 'select'
            ? { options: [...inside!.matchAll(/<option>(.*?)<\/option>/g)].map((one) => one[1]!) }
            : {}),
        };
      },
    );
  const planned = async (home: Code, language: Language) => {
    const site = await startMockAts();
    try {
      const url = `${site.url}/${home.toLowerCase()}/apply`;
      const fields = fieldsOf(await (await fetch(url)).text());
      const { items } = profileOf(home);
      const result = planPage({
        page: { url, title: 'Application', outline: [], fields: fields as never, buttons: [] },
        setup: {
          company: 'Acme',
          language,
          jobCountry: home,
          files: {} as never,
          items: [...items],
          answers: [],
          resume: null,
          limits: DEFAULT_AGENT_LIMITS,
        },
        given: {},
        drafted: {},
        tries: {},
        uploaded: [],
      });
      if (result.next !== 'act') throw new Error(`Planned ${result.next}`);
      const filled = result.plan.map(({ action: planned, check }) => {
        const action = planned as { ref: string; value?: string; option?: string };
        const name = fields.find(({ ref }) => ref === action.ref)!.field;
        // The guard agrees with every value planned.
        expect(
          check && checkFill(check, { items: [...items], answers: [], language, jobCountry: home }),
          name,
        ).toEqual({ ok: true });
        return [name, action.value ?? action.option!] as const;
      });
      return { filled: Object.fromEntries(filled), yourself: result.yourself };
    } finally {
      await site.close();
    }
  };
  const email = expect.stringContaining('@') as string;

  it('Madagascar’s', async () => {
    for (const language of ['fr', 'en'] as const) {
      const { filled, yourself } = await planned('MG', language);
      expect(filled).toEqual({
        nom: 'Rakotomalala',
        prenoms: 'Voahangy Lalao',
        email,
        telephone: '+261 34 12 345 67',
        adresse: 'Lot IVL 41 Ter B',
        quartier: 'Andohatapenaka',
        ville: 'Antananarivo',
        cp: '101',
        region: 'Analamanga',
        pretentions: '1500000',
      });
      expect(yourself).toEqual([
        'Date et lieu de naissance',
        'Situation matrimoniale',
        'CIN n°',
        'CIN délivrée le',
        'N° CNaPS',
      ]);
    }
  });

  it('Seychelles’', async () => {
    const { filled, yourself } = await planned('SC', 'en');
    expect(filled).toEqual({
      surname: 'Hoareau',
      firstNames: 'Marie Antoinette',
      email,
      phone: '+248 2 512 345',
      address: '207 Lari Vavang',
      district: 'Roche Caiman',
      island: 'Mahé',
      expected: '18000',
    });
    expect(yourself).toEqual([
      'Title',
      'Surname at Birth',
      'National Identity Number',
      'Date of Birth',
      'Nationality',
      'Marital Status',
      'Next of Kin',
    ]);
  });

  it('Vanuatu’s', async () => {
    const { filled, yourself } = await planned('VU', 'en');
    expect(filled).toEqual({
      lastName: 'Kalsakau',
      firstName: 'Leiwia',
      email,
      phone: '+678 771 2345',
      address: 'Rue de Paris',
      town: 'Port Vila',
      province: 'Shefa',
      expected: '90000',
    });
    expect(yourself).toEqual([
      'Any other name you are known as',
      'Date of birth',
      'Home Island',
      'VNPF #',
      'National ID #',
      'Marital Status',
      'Religion',
    ]);
  });
});
