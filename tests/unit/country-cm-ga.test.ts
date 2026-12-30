import { describe, expect, it } from 'vitest';
import { COUNTRY_PACKS, packFor } from '@shared/countries';
import { addressLayout, regionIn, regionOption } from '@shared/countries/address';
import { addressLine } from '@shared/countries/address-line';
import {
  FRENCH_AFRICAN_QUESTIONS,
  FRENCH_CENTRAL_AFRICAN_QUESTIONS,
} from '@shared/countries/fr-africa';
import { FRENCH_FORM_QUESTIONS } from '@shared/countries/fr-questions';
import { countryCodeOf } from '@shared/countries/names';
import { resumeConventions } from '@shared/countries/resume';
import type { PersonalItem } from '@shared/personal';
import { asksUnkeptPart, countryKey } from '../../src/main/fill/country-keys';
import { FIELD_LABELS } from '../../src/main/fill/field-labels';
import {
  mayPlace,
  resolveField,
  unusableAnswer,
  type FormField,
  type Profile,
} from '../../src/main/fill/resolve';
import { isIdLabel, isSensitiveLabel, yourselfReason } from '../../src/main/fill/yourself';
import { isNeverKept } from '../../src/main/harness/guards/private-details';
import { clickKind } from '../../src/main/harness/guards/submit';
import { jobCountryOf } from '../../src/main/jobs/country';
import { mayKeep } from '../../src/main/personal/draft';
import { fullProfile, item } from '../fixtures/forms/common-fields';
import { within } from '../speed';

const CODES = ['CM', 'GA'] as const;
type Code = (typeof CODES)[number];
type Language = 'fr' | 'en';

const at = (location: string, url = 'https://jobs.example.com/1') =>
  jobCountryOf({ location, url, formLanguage: 'en', home: null });

const others = fullProfile.filter(
  ({ kind }) => !['address', 'person', 'availability', 'authorization'].includes(kind),
);
const homes: Record<Code, PersonalItem[]> = {
  CM: [
    item('person', { firstName: 'Brenda', middleName: 'Ngum', lastName: 'Tabi', country: 'CM' }),
    item('address', {
      street: 'Commercial Avenue',
      area: 'Nkwen',
      city: 'Bamenda',
      region: 'Nord-Ouest',
      country: 'CM',
    }),
  ],
  GA: [
    item('person', { firstName: 'Paul', middleName: 'Aimé', lastName: 'Ndong', country: 'GA' }),
    item('address', {
      street: 'Boulevard Triomphal',
      area: 'Louis',
      city: 'Libreville',
      region: 'Estuaire',
      country: 'GA',
    }),
  ],
};
const profileOf = (
  home: Code,
  jobCountry: string | null = home,
  language: Language = 'fr',
  extra: PersonalItem[] = [],
): Profile => ({
  items: [
    ...others,
    item('availability', { salaryAmount: 750000, salaryPeriod: 'month', salaryCurrency: 'XAF' }),
    ...homes[home],
    ...extra,
  ],
  bank: () => null,
  language,
  now: new Date('2026-12-26T12:00:00Z'),
  jobCountry,
});
const fill = (field: string | FormField, on: Profile) => {
  const result = resolveField(
    typeof field === 'string' ? { label: field, type: 'text' } : field,
    on,
  );
  return result.kind === 'fill' ? result.value : result.kind;
};
const select = (label: string, options: string[]): FormField => ({
  label,
  type: 'select',
  options,
});

describe('the packs', () => {
  it('are registered, unchecked, with their languages and conventions', () => {
    expect(packFor('CM')!.languages).toEqual(['fr', 'en']);
    expect(packFor('GA')!.languages).toEqual(['fr']);
    for (const code of CODES) {
      const pack = packFor(code)!;
      expect(pack.code).toBe(code);
      expect(pack.formLanguages).toEqual(['fr', 'en']);
      expect(pack.address).toEqual({ splitNumber: false, registered: false });
      expect(pack.usEqualOpportunity).toBe(false);
      expect(pack.verified).toBe(false);
      expect(pack.sources.length).toBeGreaterThanOrEqual(10);
      expect(resumeConventions(code)).toEqual({ note: true, spots: [] });
      expect(pack.resume).toEqual({ photo: 'common', dateOfBirth: 'common', pageSize: 'A4' });
    }
  });

  it('hold every shared question once, with labels in each form language', () => {
    for (const code of CODES) {
      const pack = packFor(code)!;
      for (const list of [pack.idFields, pack.sensitiveQuestions]) {
        const ids = list.map(({ id }) => id);
        expect(new Set(ids).size, code).toBe(ids.length);
      }
      for (const { id, labels } of [
        ...FRENCH_FORM_QUESTIONS,
        ...FRENCH_AFRICAN_QUESTIONS,
        ...FRENCH_CENTRAL_AFRICAN_QUESTIONS,
      ])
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
    const only = { CM: COUNTRY_PACKS.CM!, GA: COUNTRY_PACKS.GA! };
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

  it('make "CM", "GA" and other short names no ID by themselves', () => {
    const only = { CM: COUNTRY_PACKS.CM!, GA: COUNTRY_PACKS.GA! };
    for (const label of ['CM', 'GA', 'IU', 'PIN', 'Taille (cm)', 'CM/CDI', 'Google Analytics (GA)'])
      expect(isIdLabel(label, only), label).toBe(false);
  });
});

describe('what is left to the person', () => {
  it('the ID numbers and bank details, by their labels', () => {
    const shared = [
      'CNI',
      'N° CNI',
      "Pièce d'identité",
      'NUMERO DE PIECE D’IDENTITE',
      "Carte nationale d'identité",
      'Passeport',
      'Passport number',
      'Numéro de permis de conduire',
      'RIB',
      'IBAN',
      'Compte Mobile Money',
      'Mobile money account',
      'Numéro de sécurité sociale',
      "Numéro d'assuré",
    ];
    const own = {
      CM: [
        'NIU',
        'N° NIU',
        'Numéro du NIU',
        "Numéro d'Identifiant Unique (NIU)",
        'Unique Identifier Number',
        'Numéro contribuable',
        "Taxpayer's number",
        'CNPS',
        'Matricule CNPS',
        'N° CNPS',
        'CNPS number',
        'NID',
        'National ID card number',
        "N° de la Carte Nationale d'Identité /carte scolaire ou universitaire (NID/school ID card)",
      ],
      GA: [
        'NIP',
        'Numéro NIP',
        "Numéro d'identification personnel",
        'CNSS',
        'N° CNSS',
        'Matricule CNSS',
        'CNAMGS',
        'Numéro CNAMGS',
        'NIF',
        "Numéro d'identification fiscale",
      ],
    };
    for (const code of CODES)
      for (const label of [...shared, ...own[code]])
        for (const language of ['fr', 'en'] as const) {
          expect(yourselfReason(label, language, code), `${code} ${language} ${label}`).toBe('id');
          expect(mayKeep(label, 'X'), label).toBe(false);
        }
  });

  it('the personal questions, in French and English', () => {
    const shared = [
      'Date de naissance',
      'Date de naissance (Date of birth)',
      'Lieu de naissance',
      "Tranche d'âge",
      'Sexe (sex)',
      'Situation matrimoniale',
      'SITUATION MATRIMONIALE',
      'État civil',
      'Nom de jeune fille',
      "Nom d'épouse",
      "Nombre d'enfants",
      'Personnes à charge',
      'Nationalité à la naissance',
      'Ethnie',
      'Tribu',
      'Religion',
      'Origine sociale',
      'Handicap',
      'État de santé',
      'Groupe sanguin',
      'Casier judiciaire',
      'Nom et prénoms du père',
      'Filiation',
      'Personne à contacter',
      "Personne à contacter en cas d'urgence",
      'Photographie',
      'Date of birth',
      'Place of birth',
      'Gender',
      'Marital status',
      'Maiden name',
      'Number of children',
      'Nationality',
      'Next of kin',
      "Father's name",
      'Criminal record',
    ];
    for (const code of CODES)
      for (const label of shared)
        for (const language of ['fr', 'en'] as const) {
          expect(yourselfReason(label, language, code), `${code} ${language} ${label}`).toBe(
            'sensitive',
          );
          expect(fill(label, profileOf(code, code, language)), label).toBe('yourself');
        }
  });

  it('where the family comes from, and the mother tongue, in Cameroon', () => {
    for (const label of [
      "Région d'origine",
      "REGION D'ORIGINE",
      "Région d'origine du père",
      "Département d'origine",
      "Arrondissement d'origine",
      "Village d'origine",
      'Votre village',
      'Village',
      "Tribu d'origine",
      'Langue maternelle',
      'Region of origin',
      'Division of origin',
      'Sub-Division of origin',
      'Village of origin',
      'Home village',
      'Tribe',
      'Mother tongue',
      'Certificate of non-conviction',
    ])
      for (const language of ['fr', 'en'] as const)
        expect(yourselfReason(label, language, 'CM'), `${language} ${label}`).toBe('sensitive');
  });

  it('but not ordinary questions beside them', () => {
    for (const code of CODES)
      for (const label of [
        'Avez-vous le permis de conduire ?',
        'Département',
        'Commune',
        'Origine de la candidature',
        'Langues parlées',
        'Languages spoken',
        'Expérience du Mobile Money',
        'Expérience à la CNSS ou à la CNPS',
      ])
        expect(yourselfReason(label, 'fr', code), `${code} ${label}`).toBeNull();
  });

  it('and other countries are asked those words as before', () => {
    // Where the job's country is unknown, the two Congos' rules leave them to the person.
    for (const country of ['CI', 'SN', 'FR', 'IN', 'US']) {
      for (const label of ['Village', "Région d'origine", 'Tribe', 'Personne à contacter'])
        expect(yourselfReason(label, 'fr', country), `${country} ${label}`).toBeNull();
      expect(yourselfReason('Next of kin', 'en', country), String(country)).toBeNull();
    }
    // An answer kept from such a form is still used there; the region of origin and next of kin, left alone in the Congos too, aren't.
    for (const label of ['Village', 'Nom de jeune fille'])
      expect(unusableAnswer(label, 'Rampur'), label).toBe(false);
  });

  it('takes no job at the CNPS, the CNSS or the CNAMGS out of a resume', () => {
    for (const line of [
      'CNPS, Yaoundé, 2019-2021',
      'Gestionnaire à la CNSS, Libreville',
      'CNAMGS : chargée de clientèle, 2018-2022',
      'NIU, MSc Computer Science, 2014',
    ])
      expect(isNeverKept('', line), line).toBe(false);
  });
});

describe('the address', () => {
  it('is asked as each country writes it', () => {
    for (const code of CODES)
      expect(addressLayout(code).rows.flat(), code).toEqual(['street', 'area', 'city', 'region']);
    const cm = addressLayout('CM');
    expect(cm.labels).toMatchObject({ area: 'neighborhood', region: 'region' });
    expect(cm.regions).toHaveLength(10);
    expect(cm.regions.find(({ key }) => key === 'Extrême-Nord')!.names).toContain('Far North');
    const ga = addressLayout('GA');
    expect(ga.labels).toMatchObject({ area: 'neighborhood', region: 'province' });
    expect(ga.regions).toHaveLength(9);
  });

  it('is written on one line with no postcode', () => {
    expect(
      addressLine({
        street: 'Boulevard Triomphal',
        number: '',
        unit: '',
        area: 'Louis',
        city: 'Libreville',
        region: 'Estuaire',
        postalCode: '',
        country: 'GA',
      }),
    ).toBe('Boulevard Triomphal, Louis, Libreville, Estuaire');
  });

  it('fills the parts Your details keep, on French and English forms', () => {
    const cm = profileOf('CM');
    expect(fill('Adresse', cm)).toBe('Commercial Avenue');
    expect(fill('Adresse actuelle', cm)).toBe('Commercial Avenue');
    expect(fill('Quartier', cm)).toBe('Nkwen');
    expect(fill('Ville', cm)).toBe('Bamenda');
    expect(fill('Région', cm)).toBe('Nord-Ouest');
    expect(fill('Pays de résidence', cm)).toBe('Cameroun');
    const en = profileOf('CM', 'CM', 'en');
    expect(fill('Residential address', en)).toBe('Commercial Avenue');
    for (const label of [
      'Quarter',
      'Neighbourhood',
      'Neighborhood',
      'Quarter / Neighbourhood',
      'Quarter of residence',
      'Quartier (Quarter)',
    ])
      expect(fill(label, en), label).toBe('Nkwen');
    for (const label of ['Town', 'City', 'Town of residence'])
      expect(fill(label, en), label).toBe('Bamenda');
    expect(fill('Region of residence', en)).toBe('North West');
    expect(fill('Country of residence', en)).toBe('Cameroon');
    const ga = profileOf('GA');
    expect(fill('Adresse', ga)).toBe('Boulevard Triomphal');
    expect(fill('Quartier', ga)).toBe('Louis');
    expect(fill('Ville', ga)).toBe('Libreville');
    expect(fill('Province', ga)).toBe('Estuaire');
    expect(fill('Province de résidence', ga)).toBe('Estuaire');
    expect(fill('Pays', ga)).toBe('Gabon');
  });

  it('asks the parts they do not, and no model may place them', () => {
    for (const code of CODES)
      for (const label of [
        'Commune',
        'Département',
        'Département (Division)',
        'Département de résidence',
        'Arrondissement',
        'District',
        'Canton',
        'Lieu de résidence',
        'Lieu de résidence actuel (Current place of residence)',
        'Boîte postale',
        'B.P.',
        'Adresse postale',
        'Ville du poste',
        'Ville souhaitée',
      ]) {
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe('ask');
        expect(mayPlace(label, 'fr', code), `${code} ${label}`).toBe(false);
      }
    for (const label of [
      'Division',
      'Sub-division',
      'Subdivision',
      'Sub Division of residence',
      'Division of residence',
      'District',
      'Council',
      'Town/Village',
      'Place of residence',
      'P.O. Box',
      'Postal address',
      'Mailing address',
      'Permanent address',
    ]) {
      expect(fill(label, profileOf('CM', 'CM', 'en')), label).toBe('ask');
      expect(mayPlace(label, 'en', 'CM'), label).toBe(false);
    }
    // Gabon has provinces: its régions are others, such as the health regions.
    for (const label of ['Région', 'Région sanitaire', 'Village', "Région d'origine"])
      expect(fill(label, profileOf('GA')), label).toBe('ask');
  });

  it('never fills where the person lives for another place, or for two at once', () => {
    for (const code of CODES)
      for (const language of ['fr', 'en'] as const)
        for (const label of [
          'Originaire de (région)',
          'Région où vous souhaitez travailler',
          'Province souhaitée',
          'Province du poste',
          "Province d'affectation",
          'Province de délivrance',
          'Ville natale',
          "Ville d'exercice",
          'Ville et quartier',
          'Adresse au pays',
          'Noms et adresse du garant',
          'Native of (Region)',
          'Home region',
          'Preferred region',
          'Town of work',
          'Country of work',
          'Quarter/Town',
          'Address in Yaounde',
        ])
          expect(fill(label, profileOf(code, code, language)), `${code} ${label}`).toBe('ask');
    for (const label of [
      'Ville de résidence actuelle',
      'Ville où vous habitez',
      'Votre ville',
      'Nom de la ville',
      'City/Town',
      'Current city',
    ])
      expect(fill(label, profileOf('GA')), label).toBe('Libreville');
    for (const label of [
      'Home address',
      'Adresse complète',
      'Adresse de résidence',
      'Address (Street)',
    ])
      expect(fill(label, profileOf('GA')), label).toBe('Boulevard Triomphal');
  });

  it("finds a Cameroonian région in a list by either name, and never another one's", () => {
    const french = ['Centre', 'Est', 'Extreme Nord', 'Nord', 'Nord Ouest', 'Ouest', 'Sud'];
    const english = ['Centre', 'East', 'Far-North', 'North', 'NORTH WEST', 'West', 'South'];
    const both = ['Extrême-Nord / Far North', 'Nord (North)', 'Nord-Ouest / North West'];
    const pick = (region: string, options: string[], language: Language = 'fr') =>
      fill(select('Région', options), {
        ...profileOf('CM', 'CM', language),
        items: [
          item('address', { street: 'X', city: 'Y', region, country: 'CM' }),
          homes.CM[0]!,
          ...others,
        ],
      });
    for (const language of ['fr', 'en'] as const)
      for (const [region, first, second, third] of [
        ['Extrême-Nord', 'Extreme Nord', 'Far-North', both[0]!],
        ['far north', 'Extreme Nord', 'Far-North', both[0]!],
        ['Nord', 'Nord', 'North', both[1]!],
        ['Nord-Ouest', 'Nord Ouest', 'NORTH WEST', both[2]!],
        ['North West Region', 'Nord Ouest', 'NORTH WEST', both[2]!],
      ]) {
        expect(pick(region!, french, language), region).toBe(first);
        expect(pick(region!, english, language), region).toBe(second);
        expect(pick(region!, both, language), region).toBe(third);
      }
    // Not in the list: asked, never the région that shares a word.
    expect(pick('Extrême-Nord', ['Nord', 'Sud'])).toBe('ask');
    expect(pick('Sud-Ouest', ['Sud', 'Est'])).toBe('ask');
    expect(pick('Somewhere in the North', english)).toBe('ask');
    expect(regionIn('CM', 'south west', 'fr')).toBe('Sud-Ouest');
    expect(regionIn('CM', 'Extreme-Nord', 'en')).toBe('Far North');
    expect(regionIn('CM', 'Ailleurs', 'en')).toBe('Ailleurs');
  });

  it('does the same for the provinces of Gabon, and nothing for other countries', () => {
    const list = ['ESTUAIRE', 'HAUT OGOOUE', 'MOYEN OGOOUE', 'OGOOUE LOLO', 'OGOOUE MARITIME'];
    expect(regionOption('GA', 'Haut-Ogooué', list)).toBe('HAUT OGOOUE');
    expect(regionOption('GA', "Province de l'Ogooué-Maritime", list)).toBe('OGOOUE MARITIME');
    expect(regionOption('GA', 'Ogooué', list)).toBeNull();
    expect(fill(select('Province', list), profileOf('GA'))).toBe('ESTUAIRE');
    expect(regionOption('SN', 'Dakar', ['Dakar'])).toBeUndefined();
    expect(regionIn('CA', 'Quebec', 'fr')).toBe('Québec');
  });

  it('leaves them as they were on forms of released countries', () => {
    for (const country of ['CH', 'US', null]) {
      const on = profileOf('CM', country, 'en');
      expect(fill('Postal address', on), String(country)).toBe('Commercial Avenue');
      expect(fill('Permanent address', on), String(country)).toBe('Commercial Avenue');
      expect(fill('Quarter', on), String(country)).toBe('ask');
      expect(fill('Salary', on), String(country)).toBe('750000');
    }
    for (const country of ['CI', 'SN']) {
      expect(fill('Région', profileOf('GA', country)), country).toBe('Estuaire');
      expect(fill('Canton', profileOf('GA', country)), country).toBe('ask');
      expect(fill('Nom de jeune fille', profileOf('GA', country)), country).toBe('ask');
    }
  });
});

describe('names, phones and pay', () => {
  it('fills every given name for "Prénoms", and the whole name in the order of the label', () => {
    const cm = profileOf('CM');
    for (const label of ['Prénoms', 'PRENOMS', 'Prénoms (First names)'])
      expect(fill(label, cm), label).toBe('Brenda Ngum');
    expect(fill('Prénom', cm)).toBe('Brenda');
    for (const label of ['Nom', 'Noms', 'Noms (Names)', 'Nom de famille'])
      expect(fill(label, cm), label).toBe('Tabi');
    expect(fill('Noms et prénoms', profileOf('GA'))).toBe('Ndong Paul Aimé');
    const en = profileOf('CM', 'CM', 'en');
    expect(fill('Surname', en)).toBe('Tabi');
    expect(fill('First name', en)).toBe('Brenda');
    expect(fill('Full name', en)).toBe('Brenda Ngum Tabi');
  });

  it('never fills the name for another name', () => {
    for (const code of CODES)
      for (const label of [
        'Nom de naissance',
        "Nom d'usage",
        "Nom de l'employeur",
        'Nom de la structure',
        'Nom du poste',
        'Nom du référent',
      ])
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe('ask');
    for (const label of ['Name at birth', 'Birth name', 'Married name', "Employer's name"])
      expect(fill(label, profileOf('CM', 'CM', 'en')), label).toBe('ask');
  });

  it('fills the email and the phone, but not for a landline, a second or a work phone', () => {
    for (const code of CODES) {
      const on = profileOf(code);
      expect(fill('Adresse mail', on)).toContain('@');
      for (const label of [
        'Téléphone',
        'Téléphone portable',
        'Contact téléphonique (phone contact)',
      ])
        expect(fill(label, on), label).toMatch(/\d{4}/);
      for (const label of ['Téléphone fixe', 'Téléphone bureau', 'Autre téléphone'])
        expect(fill(label, on), label).toBe('ask');
    }
    const en = profileOf('CM', 'CM', 'en');
    for (const label of ['Phone number', 'Mobile number', 'Telephone', 'Home or mobile phone'])
      expect(fill(label, en), label).toMatch(/\d{4}/);
    for (const label of [
      'Landline',
      'Home phone',
      'Office phone',
      'Work phone number',
      'Other phone number',
      'Alternative phone',
      'WhatsApp number',
    ])
      expect(fill(label, en), label).toBe('ask');
  });

  it('takes the ways phones are written today for phones', () => {
    for (const [code, phones] of [
      ['CM', ['6 71 23 45 67', '671234567', '+237 671 234 567', '00237 6 71 23 45 67']],
      ['GA', ['077 28 01 50', '077280150', '+241 77 28 01 50', '07 28 01 50']],
    ] as const)
      for (const phone of phones)
        expect(isNeverKept('Téléphone portable', phone, { countries: [code] }), phone).toBe(false);
  });

  it('fills the pay wanted, and asks the pay now or before, or one that does not say', () => {
    for (const code of CODES) {
      for (const label of ['Prétentions salariales', 'Salaire souhaité', 'Rémunération souhaitée'])
        expect(fill(label, profileOf(code)), label).toBe('750000');
      for (const label of ['Salaire', 'Salaire actuel', 'Dernier salaire', 'Salaires actuels']) {
        expect(fill(label, profileOf(code)), label).toBe('ask');
        expect(mayPlace(label, 'fr', code), label).toBe(false);
      }
    }
    const en = profileOf('CM', 'CM', 'en');
    for (const label of ['Expected salary', 'Desired salary', 'Salary expectations'])
      expect(fill(label, en), label).toBe('750000');
    for (const label of ['Salary', 'Current salary', 'Last salary', 'Present monthly salary'])
      expect(fill(label, en), label).toBe('ask');
  });

  it('reads a form in the other language than the posting the same way', () => {
    const french = profileOf('CM', 'CM', 'en');
    expect(fill('Prénoms', french)).toBe('Brenda Ngum');
    expect(fill('Quartier', french)).toBe('Nkwen');
    expect(fill('Département', french)).toBe('ask');
    expect(fill('Situation matrimoniale', french)).toBe('yourself');
    const english = profileOf('CM', 'CM', 'fr');
    expect(fill('Surname', english)).toBe('Tabi');
    expect(fill('Quarter', english)).toBe('Nkwen');
    expect(fill('Division', english)).toBe('ask');
    expect(fill('Current salary', english)).toBe('ask');
  });
});

describe('leave to work', () => {
  const permit = (country: string) =>
    item('authorization', { country, authorized: 'yes', needsSponsorship: 'no' });
  const questions: Record<Code, [string, Language][]> = {
    CM: [
      ['Êtes-vous autorisé à travailler au Cameroun ?', 'fr'],
      ['Are you authorized to work in Cameroon?', 'en'],
    ],
    GA: [
      ['Êtes-vous autorisé à travailler au Gabon ?', 'fr'],
      ['Are you authorized to work in Gabon?', 'en'],
    ],
  };

  it("is answered from the country's own permit, never from another's", () => {
    for (const code of CODES)
      for (const [label, language] of questions[code]) {
        expect(fill(label, profileOf(code, code, language)), label).toBe('ask');
        expect(fill(label, profileOf(code, code, language, [permit(code)])), label).toMatch(
          /^(oui|yes)$/i,
        );
        for (const country of ['US', 'FR', code === 'CM' ? 'GA' : 'CM'])
          expect(
            fill(label, profileOf(code, code, language, [permit(country)])),
            `${label} ${country}`,
          ).toBe('ask');
      }
    expect(
      fill(
        'Are you authorized to work in the United States?',
        profileOf('CM', 'CM', 'en', [permit('CM')]),
      ),
    ).toBe('ask');
  });
});

describe('the country of a job', () => {
  it('is told by its cities, regions and names', () => {
    for (const location of [
      'Douala',
      'Yaoundé, Cameroun',
      'YAOUNDE',
      'Douala, CM',
      'Douala (CM)',
      'Buea, South West',
      'Bamenda, North West Region',
      'Garoua, Nord',
      'Extrême-Nord',
      'Far North, CM',
      'Limbe, CM',
      'Limbé, Cameroun',
      'Remote - Cameroon',
      'Cameroun',
      'Cameroon',
    ])
      expect(at(location), location).toBe('CM');
    for (const location of [
      'Libreville',
      'Libreville, GA',
      'Libreville (GA)',
      'Libreville, Estuaire',
      'Port-Gentil',
      'Port Gentil, Gabon',
      'Franceville, GA',
      'Moanda, GA',
      'Moanda, Gabon',
      'Lambarene',
      'Remote (Gabon)',
      'Gabon',
    ])
      expect(at(location), location).toBe('GA');
  });

  it('keeps "GA" for the US state, and "CM" for no country alone', () => {
    for (const location of [
      'Atlanta, GA',
      'Roswell, GA',
      'Cairo, GA',
      'Savannah, GA',
      'Remote, GA',
      'Atlanta, Georgia',
    ])
      expect(at(location), location).toBe('US');
    for (const location of ['GA', 'Remote - GA', 'Atlanta (GA)', 'CM', 'Remote - CM', 'Paris (CM)'])
      expect(['CM', 'GA'], location).not.toContain(at(location));
    expect(at('Campeche, CM')).toBe('MX');
  });

  it('is never told by names other countries share', () => {
    for (const location of [
      'Centre',
      'Est',
      'East',
      'Littoral',
      'North West',
      'South West',
      'Nord-Ouest',
      'Adamawa',
      'Yola, Adamawa',
      'Limbé',
      'Limbe',
      'Moanda',
      'Nyanga',
      'Estuaire',
    ])
      expect(['CM', 'GA'], location).not.toContain(at(location));
    for (const location of ['Rue du Gabon, Paris, France', 'Avenue du Cameroun, Lyon, France'])
      expect(at(location), location).toBe('FR');
    expect(at('Douala / Libreville')).toBeNull();
  });

  it('is told by a Cameroonian site for a remote job, and not by .ga, once given away', () => {
    expect(at('Remote', 'https://emploi.example.cm/1')).toBe('CM');
    expect(at('Remote', 'https://emploi.example.ga/1')).toBeNull();
    expect(at('Libreville', 'https://emploi.example.ga/1')).toBe('GA');
  });

  it('names the countries in French and English', () => {
    for (const name of ['Cameroun', 'Cameroon']) expect(countryCodeOf(name), name).toBe('CM');
    expect(countryCodeOf('Gabon')).toBe('GA');
  });
});

describe('long labels', () => {
  it('never freeze a rule of these countries', () => {
    for (const text of [
      'division ',
      'sub-',
      'office phone ',
      'home ',
      'salary ',
      'expected ',
      'région ',
      'province ',
      'quarter / ',
      'place of ',
      'p o ',
      'Village ',
      'adresse du ',
      'ville de la ',
      "d'",
      "nom d'",
      ' ',
      '- ',
    ]) {
      const long = `${text.repeat(Math.ceil(30_000 / text.length))}x`;
      const start = performance.now();
      for (const code of CODES) {
        asksUnkeptPart(long, code);
        for (const key of ['phone', 'street', 'region', 'city'] as const)
          countryKey(key, long, code);
        countryKey(null, long, code);
        regionOption(code, long, [long, 'Nord']);
        regionIn(code, long, 'en');
      }
      expect(performance.now() - start, text).toBeLessThan(within(1_000));
    }
  });
});

describe('the submit blocker', () => {
  it('never goes on with a button that sends, once the form is filled', () => {
    for (const name of [
      'Envoyer ma candidature',
      'Valider',
      'Soumettre',
      'Postuler',
      'Déposer ma candidature',
      'Submit application',
      'Apply now',
      'Send',
    ])
      expect(clickKind({ role: 'button', name, href: null, filledOnPage: true }), name).not.toBe(
        'go_on',
      );
  });
});
