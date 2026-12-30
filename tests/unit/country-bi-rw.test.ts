import { describe, expect, it } from 'vitest';
import { DEFAULT_AGENT_LIMITS } from '@shared/apply';
import { COUNTRY_PACKS, packFor } from '@shared/countries';
import { addressLayout, regionIn } from '@shared/countries/address';
import { addressLine, streetAndNumber } from '@shared/countries/address-line';
import { FRENCH_AFRICAN_QUESTIONS } from '@shared/countries/fr-africa';
import { FRENCH_FORM_QUESTIONS } from '@shared/countries/fr-questions';
import { countryCodeOf } from '@shared/countries/names';
import { resumeConventions } from '@shared/countries/resume';
import type { PersonalItem } from '@shared/personal';
import { asksUnkeptPart, countryKey } from '../../src/main/fill/country-keys';
import { FIELD_LABELS } from '../../src/main/fill/field-labels';
import { planPage } from '../../src/main/fill/plan-page';
import { mayPlace, resolveField, type FormField, type Profile } from '../../src/main/fill/resolve';
import { isIdLabel, isSensitiveLabel, yourselfReason } from '../../src/main/fill/yourself';
import { checkFill } from '../../src/main/harness/guards/fill';
import { removeForbidden } from '../../src/main/harness/guards/private-details';
import { clickKind } from '../../src/main/harness/guards/submit';
import { jobCountryOf } from '../../src/main/jobs/country';
import { mayKeep } from '../../src/main/personal/draft';
import { fullProfile, item } from '../fixtures/forms/common-fields';
import { startMockAts } from '../fixtures/mock-ats';
import { within } from '../speed';

const CODES = ['BI', 'RW'] as const;
type Code = (typeof CODES)[number];
const only = { BI: COUNTRY_PACKS.BI!, RW: COUNTRY_PACKS.RW! };
const released = Object.fromEntries(
  Object.entries(COUNTRY_PACKS).filter(([code]) => code !== 'BI' && code !== 'RW'),
);

const at = (location: string, url = 'https://jobs.example.com/1') =>
  jobCountryOf({ location, url, formLanguage: 'en', home: null });

const others = fullProfile.filter(
  ({ kind }) => !['address', 'person', 'availability', 'authorization', 'phone'].includes(kind),
);
const homes: Record<Code, PersonalItem[]> = {
  BI: [
    item('person', {
      firstName: 'Diane',
      middleName: '',
      lastName: 'Ndayizeye',
      country: 'BI',
    }),
    item('address', {
      street: 'Avenue de France, 14',
      area: 'Rohero',
      city: 'Bujumbura',
      region: 'Bujumbura',
      country: 'BI',
    }),
    item('phone', { number: '+257 79 12 34 56', primary: true }),
    item('availability', { salaryAmount: 1500000, salaryPeriod: 'month', salaryCurrency: 'BIF' }),
  ],
  RW: [
    item('person', {
      firstName: 'Aline',
      middleName: 'Marie',
      lastName: 'Uwase',
      country: 'RW',
    }),
    item('address', {
      street: '12 KG 7 Ave',
      area: 'Gasabo',
      city: 'Kigali',
      region: 'Kigali City',
      country: 'RW',
    }),
    item('phone', { number: '+250 788 123 456', primary: true }),
    item('availability', { salaryAmount: 900000, salaryPeriod: 'month', salaryCurrency: 'RWF' }),
  ],
};
const profileOf = (
  home: Code,
  jobCountry: string | null = home,
  language: Profile['language'] = home === 'BI' ? 'fr' : 'en',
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
const bi = profileOf('BI');
const rw = profileOf('RW');
const rwFr = profileOf('RW', 'RW', 'fr');

describe('the packs', () => {
  it('are registered, unchecked, with their languages and conventions', () => {
    for (const code of CODES) {
      const pack = packFor(code)!;
      expect(pack.code).toBe(code);
      expect(pack.address).toEqual({ splitNumber: false, registered: false });
      expect(pack.usEqualOpportunity).toBe(false);
      expect(pack.verified).toBe(false);
      expect(pack.sources.length).toBeGreaterThanOrEqual(10);
    }
    expect(packFor('BI')!.formLanguages).toEqual(['fr', 'en']);
    expect(packFor('RW')!.formLanguages).toEqual(['en', 'fr']);
    expect(packFor('BI')!.resume).toEqual({
      photo: 'avoid',
      dateOfBirth: 'common',
      pageSize: 'A4',
    });
    expect(resumeConventions('BI')).toEqual({ note: true, spots: [] });
    // Sources disagree in Rwanda: no note.
    expect(resumeConventions('RW').note).toBe(false);
  });

  it('hold every shared French question once, with labels in each form language', () => {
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

  it('count employers and ordinary words only on their own forms', () => {
    for (const label of ['INSS', 'MFP', 'MFP number', 'N° MFP', 'RSSB', 'National ID', 'ID number'])
      expect(isIdLabel(label, only, undefined, 'fill'), label).toBe(false);
    for (const [label, language, code] of [
      ["Années à l'INSS", 'fr', 'BI'],
      ['Expérience avec Lumicash', 'fr', 'BI'],
      ['Years at RSSB', 'en', 'RW'],
      ['Experience in tax', 'en', 'RW'],
    ] as const)
      expect(yourselfReason(label, language, code), label).toBeNull();
  });
});

describe('the ID labels that can mean nothing else', () => {
  const ONLY_IDS = [
    'Matricule MFP',
    'N° de la MFP',
    'Numéro de la MFP',
    'Numéro de mutuelle',
    'N° de mutuelle',
    "Numéro d'identité",
    "N° d'identité",
    'Karangamuntu',
    'N° Karangamuntu',
    'Indangamuntu',
    'Irangamuntu',
    'N° NIF',
    'N° INSS',
    'N° RSSB',
    'N° TIN',
  ];
  it('count on every form, whatever its country, and are never kept', () => {
    for (const label of ONLY_IDS) {
      for (const country of ['BI', 'RW', 'FR', 'CI', 'CM', 'US', null])
        expect(yourselfReason(label, 'fr', country), `${label} ${country}`).toBe('id');
      expect(mayKeep(label, 'X'), label).toBe(false);
    }
    // The operators' accounts too, though on a resume they are employers.
    for (const label of ['Compte Lumicash', 'Numéro EcoCash'])
      for (const country of ['BI', 'RW', 'FR', null])
        expect(yourselfReason(label, 'fr', country), `${label} ${country}`).toBe('id');
  });

  it('take their line out of a resume, and leave a printer', () => {
    for (const label of ONLY_IDS)
      expect(removeForbidden(`${label} : 1234567`).trim(), label).toBe('');
    for (const line of [
      'Installed MFP 4500 printers',
      'MFP 4500: maintenance of 120 devices',
      'MFP number: 4500',
      'N° MFP : 4500',
      'Gestion des numéros de mutuelle, 2015-2019',
      'Contrôle du matricule MFP de 2 500 agents',
      'Indangamuntu project, NIDA: 45,000 cards issued',
      'Compte Lumicash : 45 000 clients',
    ])
      expect(removeForbidden(line), line).toBe(line);
  });
});

describe('what is left to the person', () => {
  const expectAll = (
    reason: 'id' | 'sensitive',
    code: Code,
    language: 'fr' | 'en',
    labels: readonly string[],
  ) => {
    for (const label of labels) {
      expect(
        resolveField({ label, type: 'text' }, profileOf(code, code, language)),
        `${code} ${language} ${label}`,
      ).toMatchObject({ kind: 'yourself', reason });
    }
  };

  it('the ID numbers and accounts of Burundi', () => {
    expectAll('id', 'BI', 'fr', [
      'CNI',
      'N° CNI',
      "Carte nationale d'identité",
      'NIF',
      'N° NIF',
      'INSS',
      'N° INSS',
      'Matricule INSS',
      'Numéro matricule',
      'MFP',
      'Numéro de mutuelle',
      'Karangamuntu',
      "Numéro d'identité",
      'Compte Lumicash',
      'EcoCash',
      'IBAN',
      'N° de passeport',
    ]);
    expectAll('id', 'BI', 'en', ['National ID', 'ID number', 'INSS number', 'NIF']);
  });

  it('the ID numbers and accounts of Rwanda', () => {
    expectAll('id', 'RW', 'en', [
      'National ID',
      'National ID number',
      'National ID/Passport number',
      'NID',
      'NIN',
      'ID Number',
      'ID No.',
      'ID',
      'Indangamuntu',
      'Passport',
      'Passport No',
      'TIN',
      'TIN Number',
      'RSSB',
      'RSSB Number',
      'CSR number',
      'MTN MoMo',
      'Bank account number',
      'Work permit number',
    ]);
    expectAll('id', 'RW', 'fr', ["Numéro d'identité", 'N° RSSB', 'Indangamuntu', 'TIN']);
  });

  it('the personal questions in French', () => {
    const shared = [
      'Nationalité',
      'Nationalités',
      'Date de naissance',
      'Date et lieu de naissance',
      'État civil',
      'Situation matrimoniale',
      "Nombre d'enfants",
      'Sexe',
      'Âge',
      'Religion',
      'Ethnie',
      'Nom du père',
      'Nom de la mère',
      'Noms des parents',
      'Handicap',
      'Statut VIH',
      'VIH',
      'Syndicat',
      'Extrait du casier judiciaire',
      'Avez-vous déjà été condamné ?',
      'Certificat médical',
      'Personne à contacter',
    ];
    expectAll('sensitive', 'BI', 'fr', [
      ...shared,
      "Colline d'origine",
      "Commune d'origine",
      "Province d'origine",
      'Commune de naissance',
      'Conjoint',
      'Épouse',
      'Maladie incurable',
      'Attestation de bonne conduite, vie, mœurs et civisme',
      "Certificat d'aptitude physique",
      'Êtes-vous burundais(e) ?',
    ]);
    expectAll('sensitive', 'RW', 'fr', shared);
  });

  it('the personal questions in English', () => {
    expectAll('sensitive', 'RW', 'en', [
      'Nationality',
      'Citizenship',
      'Country of citizenship',
      'Are you Rwandan?',
      'Are you an EAC citizen?',
      'Date of birth',
      'Place of birth',
      'District of birth',
      'District of origin',
      'Home district',
      'Age',
      'Sex',
      'Gender',
      'Marital status',
      'Spouse name',
      'Number of children',
      'Dependants',
      'Religion',
      'Father’s name',
      "Mother's name",
      'Next of kin',
      'Emergency contact',
      'Do you have a disability?',
      'HIV status',
      'Medical condition',
      'Criminal record',
      'Have you ever been convicted?',
      'Political party',
      'Passport photo',
      'Mr/Mrs/Ms',
    ]);
    expectAll('sensitive', 'BI', 'en', ['Marital status', 'Medical condition', 'Citizenship']);
  });

  it('but not ordinary questions beside them', () => {
    for (const label of [
      'Position applied for',
      'Years of experience',
      'Notice period',
      'Languages',
      'Why do you want to work in Rwanda?',
    ])
      expect(yourselfReason(label, 'en', 'RW'), label).toBeNull();
    for (const label of ['Poste souhaité', "Années d'expérience", 'Disponibilité'])
      expect(yourselfReason(label, 'fr', 'BI'), label).toBeNull();
  });
});

describe('the address', () => {
  it('is asked as each country writes it', () => {
    const burundi = addressLayout('BI');
    expect(burundi.rows.flat()).toEqual(['street', 'area', 'city', 'region']);
    expect(burundi.labels).toMatchObject({ area: 'neighborhood', region: 'province' });
    expect(burundi.regions).toHaveLength(5);
    const rwanda = addressLayout('RW');
    expect(rwanda.rows.flat()).toEqual(['street', 'area', 'city', 'region']);
    expect(rwanda.labels).toMatchObject({ area: 'district', region: 'province' });
    // Four provinces and the City of Kigali.
    expect(rwanda.regions).toHaveLength(5);
  });

  it('writes the number after the avenue in Burundi and before the street in Rwanda', () => {
    const data = { unit: '', region: '', postalCode: '' };
    const burundi = {
      ...data,
      street: 'Avenue de France',
      number: '14',
      area: 'Rohero',
      city: 'Bujumbura',
      country: 'BI',
    };
    expect(streetAndNumber(burundi)).toBe('Avenue de France, 14');
    expect(addressLine(burundi)).toBe('Avenue de France, 14, Rohero, Bujumbura');
    const rwanda = { ...burundi, street: 'KN 67 St', number: '4', country: 'RW' };
    expect(streetAndNumber(rwanda)).toBe('4 KN 67 St');
  });

  it('fills the parts Your details keep', () => {
    for (const label of ['Adresse', 'Adresse actuelle', 'Rue', 'Avenue', 'Avenue et N°'])
      expect(fill(label, bi), label).toBe('Avenue de France, 14');
    expect(fill('Quartier', bi)).toBe('Rohero');
    for (const label of ['Ville', 'Ville / Commune'])
      expect(fill(label, bi), label).toBe('Bujumbura');
    for (const label of ['Province', 'Province de résidence'])
      expect(fill(label, bi), label).toBe('Bujumbura');
    expect(fill('Pays', bi)).toBe('Burundi');
    const biEn = profileOf('BI', 'BI', 'en');
    for (const label of ['Quarter', 'Neighbourhood']) expect(fill(label, biEn)).toBe('Rohero');

    for (const label of ['Address', 'Physical address', 'Residential address', 'Street'])
      expect(fill(label, rw), label).toBe('12 KG 7 Ave');
    for (const label of ['Province', 'Province/Kigali City', 'Province / City of Kigali'])
      expect(fill(label, rw), label).toBe('Kigali City');
    for (const label of ['District', 'DISTRICT', 'District of residence', 'Your district'])
      expect(fill(label, rw), label).toBe('Gasabo');
    for (const label of ['City', 'Town']) expect(fill(label, rw), label).toBe('Kigali');
    expect(fill('Country', rw)).toBe('Rwanda');
    expect(fill('Province', rwFr)).toBe('Ville de Kigali');
    expect(fill('District de résidence', rwFr)).toBe('Gasabo');
  });

  it('finds a province only by its whole name, in English or French', () => {
    const pick = (region: string, options: string[]) =>
      fill(
        { label: 'Province', type: 'select', options },
        {
          ...rw,
          items: rw.items.map((one) =>
            one.kind === 'address'
              ? item('address', { street: 'x', city: 'y', region, country: 'RW' })
              : one,
          ),
        },
      );
    expect(pick('Eastern Province', ['East', 'North', 'Kigali City'])).toBe('East');
    expect(pick('Eastern Province', ["Province de l'Est", 'Province du Nord'])).toBe(
      "Province de l'Est",
    );
    expect(pick('Kigali City', ['City of Kigali', 'Eastern Province'])).toBe('City of Kigali');
    expect(pick('Kigali City', ['Northern Province', 'Eastern Province'])).toBe('ask');
    expect(regionIn('RW', 'Southern Province', 'fr')).toBe('Province du Sud');
    expect(regionIn('RW', 'Province du Sud', 'en')).toBe('Southern Province');
  });

  it("asks a list of Burundi's old provinces, where Gitega is a smaller place", () => {
    const pick = (region: string, options: string[]) =>
      fill(
        { label: 'Province', type: 'select', options },
        {
          ...bi,
          items: bi.items.map((one) =>
            one.kind === 'address'
              ? item('address', { street: 'x', city: 'y', region, country: 'BI' })
              : one,
          ),
        },
      );
    const now = ['Buhumuza', 'Bujumbura', 'Burunga', 'Butanyerera', 'Gitega'];
    expect(pick('Gitega', now)).toBe('Gitega');
    expect(pick('Gitega', ['Bubanza', 'Gitega', 'Ngozi'])).toBe('ask');
    expect(pick('Bujumbura', ['Bujumbura Mairie', 'Bujumbura Rural', 'Gitega'])).toBe('ask');
  });

  it('asks the parts they do not, and no model may place them', () => {
    const own: Record<Code, readonly [Profile, readonly string[]][]> = {
      BI: [
        [
          bi,
          [
            'Commune',
            'COMMUNE',
            'Commune de résidence',
            'Zone',
            'Colline',
            'Sous-colline',
            'Colline/Quartier',
            'Quartier ou colline',
            'Région',
            'District',
            'Village',
            'Boîte postale',
            'B.P.',
            'Adresse au Burundi',
            "Province d'affectation",
            'Lieu de résidence',
            'Téléphone domicile',
            'Parcelle',
          ],
        ],
        [profileOf('BI', 'BI', 'en'), ['Commune', 'Zone', 'Hill', 'P.O. Box', 'Salary']],
      ],
      RW: [
        [
          rw,
          [
            'Sector',
            'Cell',
            'Village',
            'Umurenge',
            'Akagari',
            'Umudugudu',
            'Akarere',
            'Intara',
            'District of work',
            'District/City',
            'Province/District',
            'District, Sector, Cell',
            'Desired institution',
            'Name of institution',
            'P.O. Box',
            'Postal address',
            'Place of residence',
            'Plot number',
            'Telephone (home)',
            'Tel (office)',
            'Salary',
            'Current salary',
          ],
        ],
        [rwFr, ['Secteur', 'Cellule', 'Village', 'Commune', 'Région']],
      ],
    };
    for (const code of CODES)
      for (const [on, labels] of own[code])
        for (const label of labels) {
          expect(fill(label, on), `${code} ${label}`).toBe('ask');
          expect(mayPlace(label, on.language, code), `${code} ${label}`).toBe(false);
        }
  });

  it('never puts a Rwandan district in a neighbourhood, nor another area in "District"', () => {
    for (const label of ['Neighbourhood', 'Neighborhood']) expect(fill(label, rw)).toBe('ask');
    expect(fill('Quartier', rwFr)).toBe('ask');
    // A Burundian, whose area is a quartier, on a Rwandan form.
    expect(fill('District', profileOf('BI', 'RW', 'en'))).toBe('ask');
    for (const country of ['BI', 'FR', 'CM', null])
      expect(fill('Quartier', profileOf('RW', country, 'fr')), String(country)).toBe('ask');
  });

  it('leaves released countries as they were', () => {
    // An address in none of the two, on forms of released countries.
    const on = (country: string | null, language: Profile['language']) => ({
      ...profileOf('BI', country, language),
      items: [
        ...others,
        item('address', { street: 'Rue 5', area: 'Akwa', city: 'Douala', country: 'CM' }),
      ],
    });
    for (const country of ['CM', 'CI', 'SN'])
      expect(fill('Quartier', on(country, 'fr')), country).toBe('Akwa');
    for (const country of ['CI', 'SN', 'ML', 'FR', 'CM', 'TG'])
      for (const label of ['Colline', 'Zone', 'Cell', 'Umurenge', 'Plot number'])
        expect(asksUnkeptPart(label, country), `${country} ${label}`).toBe(false);
    for (const country of ['US', 'CA', 'SG', null])
      for (const label of ['Institution', 'Desired institution', 'Names', 'E-mail address'])
        expect(asksUnkeptPart(label, country), `${country} ${label}`).toBe(false);
    for (const country of ['CI', 'SN', 'CM', 'ML'])
      expect(countryKey('region', 'District', country), country).toBeNull();
    // Words that count only on the two countries' forms change no other form. An answer to one is
    // never kept anywhere, as with Canada's (`onlyOn`).
    for (const label of [
      'National ID',
      'ID number',
      'Identification number',
      'Passport',
      'TIN',
      'NIN',
      'Medical condition',
      'Medical certificate',
      'Conjoint',
      'Certificat médical',
      'Social category',
    ])
      for (const use of ['place', 'fill'] as const) {
        expect(isIdLabel(label, COUNTRY_PACKS, undefined, use), `${use} ${label}`).toBe(
          isIdLabel(label, released, undefined, use),
        );
        expect(isSensitiveLabel(label, COUNTRY_PACKS, use), `${use} ${label}`).toBe(
          isSensitiveLabel(label, released, use),
        );
      }
  });

  it('reads a very long label or location fast', () => {
    const long = (words: string) => words.repeat(Math.ceil(30_000 / words.length));
    const timed = (words: string, run: (text: string) => unknown) => {
      run(words);
      const start = performance.now();
      run(long(words));
      expect(performance.now() - start, words).toBeLessThan(within(1000));
    };
    for (const code of CODES)
      for (const words of [
        'district ',
        'district of ',
        'province ',
        'province/',
        'colline/',
        'sous-',
        'région ',
        'institution ',
        'phone ',
        'home tel ',
        'names of the ',
        'plot number ',
        'adresse au',
        'e-mail address ',
      ])
        timed(words, (label) => {
          asksUnkeptPart(label, code);
          countryKey('region', label, code);
          countryKey(null, label, code);
        });
    for (const words of ['rwanda ', 'rue du burundi ', 'eastern province, ', 'gitega, ', 'rw '])
      timed(words, (location) => at(location));
  });
});

describe('names, contact details and pay', () => {
  it('fills the whole name for "Names", in the order of the label', () => {
    for (const label of ['Names', 'Full names', 'Name of the applicant', 'Name of candidate'])
      expect(fill(label, rw), label).toBe('Aline Marie Uwase');
    expect(fill('Noms', rwFr)).toBe('Aline Marie Uwase');
    expect(fill('Nom et prénoms', bi)).toBe('Ndayizeye Diane');
    // The family name, or every name: asked in Burundi.
    expect(fill('Noms', bi)).toBe('ask');
  });

  it('never fills the name, email or phone of something or somebody else', () => {
    for (const label of [
      'Names of referees',
      'Name of referee',
      'Referee email',
      'Referee e-mail address',
      'Referee phone number',
      'Name of employer',
      'Employer',
    ])
      expect(fill(label, rw), label).toBe('ask');
    expect(fill('Institution attended', rw)).toBe('Texas State University');
  });

  it('fills the email and phone', () => {
    for (const label of ['E-mail address', 'Email address', 'Your e-mail address'])
      expect(fill(label, rw), label).toContain('@');
    expect(fill('E-mail address', profileOf('BI', 'BI', 'en'))).toContain('@');
    for (const label of ['Phone Number', 'Mobile phone', 'Cell phone'])
      expect(fill(label, rw), label).toBe('+250 788 123 456');
    expect(fill('Téléphone', bi)).toBe('+257 79 12 34 56');
  });

  it('fills the pay wanted, only in its period and currency', () => {
    for (const label of [
      'Expected salary',
      'Expected salary (RWF)',
      'Expected salary (Frw)',
      'Expected monthly salary (Rwf)',
      'Expected salary in Rwandan francs',
    ])
      expect(fill(label, rw), label).toBe('900000');
    for (const label of [
      'Expected salary per annum',
      'Expected salary (USD)',
      'Expected salary (FBU)',
      'Expected salary in millions of RWF',
      "Expected salary (in '000 Rwf)",
      'Expected salary (K RWF)',
    ])
      expect(fill(label, rw), label).toBe('ask');
    for (const label of [
      'Prétentions salariales',
      'Prétentions salariales (BIF)',
      'Prétentions salariales (FBU)',
      'Prétentions salariales (francs burundais)',
      'Prétentions salariales (en francs)',
    ])
      expect(fill(label, bi), label).toBe('1500000');
    for (const label of [
      'Prétentions salariales (FRW)',
      'Prétentions salariales (FCFA)',
      'Prétentions salariales (USD)',
      'Prétentions salariales annuelles',
      'Prétentions salariales en millions de BIF',
      'Prétentions salariales (K BIF)',
      'Salaire actuel',
    ])
      expect(fill(label, bi), label).toBe('ask');
  });

  it('answers leave to work only from a permit for that country, never for a zone', () => {
    const permit = (country: string) =>
      item('authorization', { country, authorized: 'yes', needsSponsorship: 'no' });
    const ask = (code: Code, label: string, country: string) =>
      fill(
        { label, type: 'radio', options: ['Yes', 'No'] },
        profileOf(code, code, 'en', [permit(country)]),
      );
    for (const [code, name, other] of [
      ['BI', 'Burundi', 'RW'],
      ['RW', 'Rwanda', 'BI'],
    ] as const) {
      for (const label of [
        `Are you authorized to work in ${name}?`,
        'Are you authorized to work?',
      ]) {
        expect(ask(code, label, code), `${code} ${label}`).toBe('Yes');
        expect(ask(code, label, other), `${code} ${label}`).toBe('ask');
        expect(ask(code, label, 'KE'), `${code} ${label}`).toBe('ask');
      }
      for (const zone of [
        'in the EAC',
        'in the East African Community',
        'in any EAC country',
        'in COMESA',
        'in the SADC region',
      ])
        expect(ask(code, `Are you authorized to work ${zone}?`, code), zone).toBe('ask');
    }
    expect(ask('RW', 'Are you authorized to work in Bujumbura?', 'RW')).toBe('ask');
    expect(ask('RW', 'Are you authorized to work in Kigali?', 'RW')).toBe('Yes');
  });
});

describe('a resume and saved answers', () => {
  it('keep no answer to an ID label, wherever the form is', () => {
    for (const label of ['RSSB number', 'N° INSS', 'National ID number', 'TIN number', 'N° NIF'])
      expect(mayKeep(label, 'X'), label).toBe(false);
  });

  it('keep ordinary lines with the same words', () => {
    for (const line of [
      'INSS, Bujumbura: 2016-2020',
      'RSSB: claims officer, 2015-2018',
      'Lumicash: agent commercial, 2019-2021',
      'National ID rollout: 45,000 people registered',
      'NIDA, Kigali: data entry, 2014',
      'Ubudehe programme: field coordinator, 2012-2015',
      'District of Gasabo: planning officer, 2018-2021',
      'Medical records: 3,000 files digitised',
      'MTN MoMo: product manager, 2020',
      'Chef de colline, Gitega, 2010-2015',
      'Genocide survivor support: AVEGA volunteer, 2011',
    ])
      expect(removeForbidden(line), line).toBe(line);
  });
});

describe('the country of a job', () => {
  it('is told by its cities, provinces and names', () => {
    for (const place of [
      'Bujumbura',
      'Bujumbura, BI',
      'Gitega',
      'Ngozi',
      'Cankuzo, Buhumuza',
      'Butanyerera',
      'Nyanza, Burunga',
      'Muhanga, Burundi',
      'Republic of Burundi',
    ])
      expect(at(place), place).toBe('BI');
    for (const place of [
      'Kigali',
      'Kigali, RW',
      'Kigali City',
      'Huye',
      'Musanze, Northern Province',
      'Muhanga, Southern Province',
      'Kibuye, Western Province',
      'Eastern Province, Rwanda',
      'Remote (Rwanda)',
      // A sector of Kigali, and Burundi's capital.
      'Gitega, Kigali',
    ])
      expect(at(place), place).toBe('RW');
  });

  it('is never told by a code alone, nor by names others share', () => {
    for (const place of [
      'BI',
      'RW',
      'Remote - BI',
      'Remote, RW',
      'Power BI, Newcastle',
      'Nyanza',
      'Muhanga',
      'Eastern Province',
      'Ngoma',
      'Kigali / Bujumbura',
      'Kigali - Bujumbura',
      'Kigali, Rwanda / Nairobi, Kenya',
      'Goma / Gisenyi',
      'East Africa',
    ])
      expect(at(place), place).toBeNull();
    // The old province of Kenya, by its town.
    expect(at('Kisumu, Nyanza')).toBe('KE');
    expect(at('Kibuye, Kampala')).toBe('UG');
    expect(at('Nyanza, Kenya')).toBe('KE');
    expect(at('Biella (BI)')).toBe('IT');
    expect(at('Bielefeld, BI')).toBe('DE');
    expect(at('Jakarta RT 05/RW 03')).toBe('ID');
    expect(at('Burunga, Arraiján')).toBe('PA');
    expect(at('Avenue du Burundi, Dakar')).toBe('SN');
    expect(at('Rue du Rwanda, Bruxelles')).toBe('BE');
  });

  it('is told by the site', () => {
    expect(at('Remote', 'https://emploi.example.bi/1')).toBe('BI');
    expect(at('Nyanza', 'https://emploi.example.bi/1')).toBe('BI');
    expect(at('Remote', 'https://jobs.example.rw/1')).toBe('RW');
    expect(at('Nyanza', 'https://jobs.example.rw/1')).toBe('RW');
  });

  it('has names in French, English and its own language', () => {
    for (const name of ['Burundi', 'République du Burundi', "Republika y'Uburundi"])
      expect(countryCodeOf(name), name).toBe('BI');
    for (const name of ['Rwanda', 'République rwandaise', "Repubulika y'u Rwanda"])
      expect(countryCodeOf(name), name).toBe('RW');
  });
});

describe('the submit blocker', () => {
  it('never goes on with a button that sends, nor with one in Kinyarwanda or Kirundi', () => {
    for (const name of [
      'Envoyer ma candidature',
      'Postuler',
      'Submit application',
      'Apply',
      'Ohereza',
      'Emeza',
      'Rungika',
    ])
      expect(clickKind({ role: 'button', name, href: null, filledOnPage: true }), name).not.toBe(
        'go_on',
      );
  });
});

/** The mock job site's forms, as the agent plans them: the end-to-end rows without a browser. */
describe('the forms of the mock job site', () => {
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
  const planned = async (home: Code, language: 'fr' | 'en') => {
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

  it('Burundi’s', async () => {
    for (const language of ['fr', 'en'] as const) {
      const { filled, yourself } = await planned('BI', language);
      expect(filled, language).toEqual({
        nom: 'Ndayizeye',
        prenom: 'Diane',
        email: expect.stringContaining('@') as string,
        telephone: '+257 79 12 34 56',
        avenue: 'Avenue de France, 14',
        quartier: 'Rohero',
        ville: 'Bujumbura',
        province: 'Bujumbura',
        pretentions: '1500000',
      });
      expect(yourself).toEqual([
        'N° CNI',
        'NIF',
        'N° INSS',
        'Date et lieu de naissance',
        'Nationalité',
        'État civil',
        "Colline d'origine",
        "Personne à contacter en cas d'urgence",
      ]);
    }
  });

  it('Rwanda’s', async () => {
    for (const language of ['fr', 'en'] as const) {
      const { filled, yourself } = await planned('RW', language);
      expect(filled, language).toEqual({
        name: 'Aline Marie Uwase',
        email: expect.stringContaining('@') as string,
        phone: '+250 788 123 456',
        address: '12 KG 7 Ave',
        province: 'Kigali City',
        district: 'Gasabo',
        expected: '900000',
      });
      expect(yourself).toEqual([
        "Father's name",
        "Mother's name",
        'National ID number',
        'RSSB number',
        'Date of birth',
        'Marital status',
      ]);
    }
  });
});
