import { describe, expect, it } from 'vitest';
import { DEFAULT_AGENT_LIMITS } from '@shared/apply';
import { COUNTRY_PACKS, packFor } from '@shared/countries';
import { addressLayout } from '@shared/countries/address';
import { addressLine, streetAndNumber } from '@shared/countries/address-line';
import { FRENCH_AFRICAN_QUESTIONS } from '@shared/countries/fr-africa';
import { FRENCH_FORM_QUESTIONS } from '@shared/countries/fr-questions';
import { countryCodeOf } from '@shared/countries/names';
import { resumeConventions } from '@shared/countries/resume';
import type { PersonalItem } from '@shared/personal';
import { asksUnkeptPart, countryKey } from '../../src/main/fill/country-keys';
import { FIELD_LABELS, labelKey } from '../../src/main/fill/field-labels';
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

const CODES = ['BJ', 'TG'] as const;
type Code = (typeof CODES)[number];
const only = { BJ: COUNTRY_PACKS.BJ!, TG: COUNTRY_PACKS.TG! };

const at = (location: string, url = 'https://jobs.example.com/1') =>
  jobCountryOf({ location, url, formLanguage: 'en', home: null });

const others = fullProfile.filter(
  ({ kind }) => !['address', 'person', 'availability', 'authorization', 'phone'].includes(kind),
);
const homes: Record<Code, PersonalItem[]> = {
  BJ: [
    item('person', {
      firstName: 'Afi',
      middleName: 'Sènami',
      lastName: 'Hounkpatin',
      country: 'BJ',
    }),
    item('address', {
      street: 'Lot 111, rue 12.345',
      area: 'Fidjrossè',
      city: 'Cotonou',
      region: 'Littoral',
      country: 'BJ',
    }),
    item('phone', { number: '01 97 12 34 56', primary: true }),
  ],
  TG: [
    item('person', {
      firstName: 'Kossi',
      middleName: 'Edem',
      lastName: 'Amegah',
      country: 'TG',
    }),
    item('address', {
      street: 'boulevard Eyadema',
      number: '4638',
      area: 'Tokoin',
      city: 'Lomé',
      region: 'Grand Lomé',
      country: 'TG',
    }),
    item('phone', { number: '+228 90 12 34 56', primary: true }),
  ],
};
const profileOf = (
  home: Code,
  jobCountry: string | null = home,
  more: PersonalItem[] = [],
): Profile => ({
  items: [
    ...others,
    item('availability', { salaryAmount: 750000, salaryPeriod: 'month', salaryCurrency: 'XOF' }),
    ...homes[home],
    ...more,
  ],
  bank: () => null,
  language: 'fr',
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

describe('the packs', () => {
  it('are registered, unchecked, with their languages and conventions', () => {
    for (const code of CODES) {
      const pack = packFor(code)!;
      expect(pack.code).toBe(code);
      expect(pack.languages).toEqual(['fr']);
      expect(pack.formLanguages).toEqual(['fr', 'en']);
      expect(pack.address).toEqual({ splitNumber: false, registered: false });
      expect(pack.usEqualOpportunity).toBe(false);
      expect(pack.verified).toBe(false);
      expect(pack.sources.length).toBeGreaterThanOrEqual(10);
      expect(resumeConventions(code)).toEqual({ note: true, spots: [] });
      expect(pack.resume).toEqual({ photo: 'common', dateOfBirth: 'common', pageSize: 'A4' });
    }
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

  it('count the names of employers, and of a person, only on their own forms', () => {
    for (const label of ['CNSS', 'IFU', 'NPI', 'CIP', 'NIU', 'INAM', 'AMU', 'Flooz', 'T-Money'])
      expect(isIdLabel(label, only, undefined, 'fill'), label).toBe(false);
    for (const label of ['Années à la CNSS', "Expérience à l'INAM", 'Projets avec Flooz'])
      for (const code of CODES) expect(yourselfReason(label, 'fr', code), label).toBeNull();
    // A doctor's number in the US, a part's or an invoice's and a car insurance's elsewhere: asked, and
    // an answer the person chose to save is kept.
    for (const label of ['NPI number', 'NPI', 'CIP number', 'CIP', 'N° pièce', "N° d'assurance"]) {
      for (const country of ['US', 'FR', 'BF', null])
        expect(yourselfReason(label, 'fr', country), `${label} ${country}`).toBeNull();
      expect(mayKeep(label, 'X'), label).toBe(true);
    }
    // A referee elsewhere.
    for (const country of ['FR', 'CI', 'CH', 'US'])
      expect(yourselfReason('Personne à contacter', 'fr', country), String(country)).toBeNull();
  });
});

describe('the ID labels of one country on the forms of others', () => {
  it('are never kept when only an ID can be meant', () => {
    for (const label of [
      'N° NPI',
      'Numéro NPI',
      'Numéro de NPI',
      'N° CIP',
      'Numéro CIP',
      'Numéro du CIP',
      'N° du CIP',
      "Numéro d'assuré",
      "N° d'assuré",
      "Numéro d'assurance sociale",
    ]) {
      expect(mayKeep(label, 'X'), label).toBe(false);
      for (const country of ['BJ', 'TG', 'FR', 'CI', 'US', null])
        expect(yourselfReason(label, 'fr', country), `${label} ${country}`).toBe('id');
      // Nothing filled them before either.
      expect(labelKey(label, 'fr'), label).toBeNull();
    }
  });

  it('take no ordinary line out of a resume', () => {
    for (const line of [
      'N° CIP : codification de 3 000 médicaments',
      'Numéro CIP : saisie de 3 000 références',
      "N° d'assuré : contrôle de 2 500 dossiers",
      "Gestion des numéros d'assuré, CPAM de Lyon, 2015-2019",
      'Attribution du numéro NPI à 12 000 personnes, ANIP',
      'Certified IRB Professional (CIP), 2019',
      'NPI Number: 1234567893',
    ])
      expect(removeForbidden(line), line).toBe(line);
  });
});

describe('what is left to the person', () => {
  it('the ID numbers and bank details, by their labels', () => {
    const shared = [
      'CNI',
      'N° CNI',
      "Pièce d'identité",
      "N° de pièce d'identité",
      "Numéro de pièce d'identité",
      "Carte nationale d'identité",
      'Passeport',
      'N° de passeport',
      'Numéro de permis de conduire',
      'RIB',
      'IBAN',
      'Compte Mobile Money',
      'Numéro de sécurité sociale',
    ];
    const own = {
      BJ: [
        "Numéro personnel d'identification",
        "Certificat d'identification personnelle",
        'IFU',
        'N° IFU',
        'Numéro IFU',
        'Identifiant fiscal unique',
        'N° CNSS',
        'Matricule CNSS',
        'N° RAMU',
        "Carte d'électeur",
        "N° carte d'électeur",
      ],
      TG: [
        'N° NIU',
        'Numéro NIU',
        "Numéro d'identification unique",
        'NIF',
        'N° NIF',
        'N° CNSS',
        'Numéro CNSS',
        'N° INAM',
        'Matricule INAM',
        "Carte d'électeur",
        "Numéro de carte d'électeur",
      ],
    };
    for (const code of CODES)
      for (const label of [...shared, ...own[code]]) {
        expect(yourselfReason(label, 'fr', code), `${code} ${label}`).toBe('id');
        expect(mayKeep(label, 'X'), label).toBe(false);
      }
    for (const label of ['NPI', 'N° NPI', 'Numéro NPI', 'CIP', 'N° CIP', 'CNSS', 'RAMU', 'ARCH'])
      expect(yourselfReason(label, 'fr', 'BJ'), label).toBe('id');
    for (const label of [
      'NIU',
      'CNSS',
      'INAM',
      'AMU',
      'N° Assurance',
      'N° pièce',
      'Flooz',
      'T-Money',
      'Mixx by Yas',
    ])
      expect(yourselfReason(label, 'fr', 'TG'), label).toBe('id');
  });

  it('the personal questions', () => {
    for (const code of CODES)
      for (const label of [
        'Date de naissance',
        'Date et lieu de naissance',
        'Lieu de naissance',
        'Âge',
        'Sexe',
        'Situation matrimoniale',
        'État matrimonial',
        'Régime matrimonial',
        'Situation de famille',
        "Nombre d'enfants",
        'Enfants à charge',
        'Nationalité',
        'Ethnie',
        'Religion',
        'Origine sociale',
        'Handicap',
        'Handicapé ?',
        'Nom de jeune fille',
        "Nom d'épouse",
        'Statut sérologique',
        'Groupe sanguin',
        'Casier judiciaire',
        'Extrait de casier judiciaire',
        'Prénoms du père',
        'Nom et prénoms de la mère',
        'Personne à contacter',
        'Personne à contacter en cas de besoin',
        "Personne à contacter en cas d'urgence",
        'Personne à prévenir en cas d’accident',
        'Téléphone de la personne à contacter',
        'Photo',
      ])
        expect(yourselfReason(label, 'fr', code), `${code} ${label}`).toBe('sensitive');
    // On the CNSS's form for workers in Togo.
    for (const label of ['Nom époux', 'Nom naissance', 'Civilité'])
      expect(yourselfReason(label, 'fr', 'TG'), label).toBe('sensitive');
  });

  it('but not ordinary questions beside them', () => {
    for (const code of CODES)
      for (const label of [
        'Avez-vous le permis de conduire ?',
        'Préfecture',
        'Canton',
        'Commune',
        'Expérience auprès de personnes handicapées',
        'Animation de groupe socioculturel',
        'Comment pouvons-nous vous contacter ?',
      ])
        expect(yourselfReason(label, 'fr', code), label).toBeNull();
  });
});

describe('the address', () => {
  it('is asked as each country writes it', () => {
    const bj = addressLayout('BJ');
    expect(bj.rows.flat()).toEqual(['street', 'area', 'city', 'region']);
    expect(bj.labels).toMatchObject({ area: 'neighborhood', region: 'region' });
    expect(bj.regions).toHaveLength(12);
    const tg = addressLayout('TG');
    expect(tg.rows.flat()).toEqual(['street', 'area', 'city', 'region']);
    expect(tg.labels).toMatchObject({ area: 'neighborhood', region: 'region' });
    // Five régions and the district of Grand Lomé.
    expect(tg.regions).toHaveLength(6);
  });

  it('writes the house number before the street in Togo, and the quartier on one line', () => {
    const data = {
      street: 'boulevard Eyadema',
      number: '4638',
      unit: '',
      area: 'Tokoin',
      city: 'Lomé',
      region: '',
      postalCode: '',
      country: 'TG',
    };
    expect(streetAndNumber(data)).toBe('4638 boulevard Eyadema');
    expect(addressLine(data)).toBe('4638 boulevard Eyadema, Tokoin, Lomé');
  });

  it('fills the parts Your details keep', () => {
    const bj = profileOf('BJ');
    for (const label of ['Adresse', 'Adresse actuelle', 'Rue'])
      expect(fill(label, bj), label).toBe('Lot 111, rue 12.345');
    expect(fill('Quartier', bj)).toBe('Fidjrossè');
    expect(fill('Ville', bj)).toBe('Cotonou');
    expect(fill('Ville / Commune', bj)).toBe('Cotonou');
    expect(fill('Pays de résidence', bj)).toBe('Bénin');
    for (const label of ['Département', 'Département de résidence', 'Département / Région'])
      expect(fill(label, bj), label).toBe('Littoral');
    expect(
      fill({ label: 'Département', type: 'select', options: ['Atlantique', 'Littoral'] }, bj),
    ).toBe('Littoral');
    const tg = profileOf('TG');
    expect(fill('Adresse', tg)).toBe('4638 boulevard Eyadema');
    for (const label of ['Quartier', 'Quartier actuel'])
      expect(fill(label, tg), label).toBe('Tokoin');
    expect(fill('Pays', tg)).toBe('Togo');
    expect(fill('Région', tg)).toBe('Grand Lomé');
    // Not kept: no postcode is in use.
    for (const code of CODES) expect(fill('Code postal', profileOf(code))).toBe('ask');
  });

  it('asks a list of régions that has no Grand Lomé, and picks it by its longer name', () => {
    const pick = (options: string[]) =>
      fill({ label: 'Région', type: 'select', options }, profileOf('TG'));
    expect(pick(['Maritime', 'Plateaux', 'Centrale', 'Kara', 'Savanes'])).toBe('ask');
    expect(pick(['Lomé Commune', 'Maritime', 'Plateaux'])).toBe('ask');
    expect(pick(['District autonome du Grand Lomé', 'Maritime'])).toBe(
      'District autonome du Grand Lomé',
    );
  });

  it('asks the parts they do not, and no model may place them', () => {
    const shared = [
      'Commune',
      'COMMUNE',
      'Commune de résidence',
      'Commune / Quartier',
      'Province',
      'Arrondissement',
      'Village',
      'Lieu de résidence',
      'Boîte postale',
      'B.P.',
      'Adresse postale',
      'Porte',
      'N° de porte',
      'Numéro de porte',
      "Région d'origine",
      "Village d'origine",
      'Ville souhaitée',
      "Ville d'affectation",
      'Maison',
      'N° de maison',
      'N° WhatsApp',
    ];
    const own = {
      BJ: [
        'Région',
        'Région sanitaire',
        'Département / Commune',
        "Département d'origine",
        "Département d'affectation",
        'Département souhaité',
        'Département des ventes',
        'Îlot',
        'Ilot',
        'Lot',
        'Lot / Îlot',
        'Carré',
        'N° de parcelle',
        'Adresse au Bénin',
      ],
      TG: [
        'Préfecture',
        'PREFECTURE',
        'Préfecture de résidence',
        'Région / Préfecture',
        'Canton',
        'Département',
        'Adresse au Togo',
      ],
    };
    for (const code of CODES)
      for (const label of [...shared, ...own[code]]) {
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe('ask');
        expect(mayPlace(label, 'fr', code), `${code} ${label}`).toBe(false);
      }
    const english = { ...profileOf('TG'), language: 'en' as const };
    for (const label of ['Prefecture', 'Province of residence', 'District'])
      expect(fill(label, english), label).toBe('ask');
  });

  it('leaves them as they were on forms of released countries', () => {
    for (const country of ['CH', 'BE', 'US', null]) {
      const on = profileOf('TG', country);
      expect(fill('Commune', on), String(country)).toBe('Lomé');
      expect(fill('Province', on), String(country)).toBe('Grand Lomé');
      expect(fill('Salaire', on), String(country)).toBe('750000');
    }
    for (const country of ['CI', 'SN', 'ML', 'BF', 'FR'])
      for (const label of ['Préfecture', 'Lot', 'Maison'])
        expect(asksUnkeptPart(label, country), `${country} ${label}`).toBe(false);
    // The département stays asked where it isn't the region, and the region where it is.
    for (const country of ['CI', 'SN', 'ML', 'BF', 'TG'])
      expect(countryKey('region', 'Département', country), country).toBeNull();
    for (const country of ['CG', 'BJ'])
      expect(countryKey('region', 'Département', country), country).toBe('region');
  });

  it('reads a very long label or location fast', () => {
    const long = (words: string) => words.repeat(Math.ceil(30_000 / words.length));
    const timed = (words: string, run: (text: string) => unknown) => {
      const start = performance.now();
      run(long(words));
      expect(performance.now() - start, words).toBeLessThan(within(1000));
    };
    for (const code of CODES)
      for (const words of [
        'préfecture ',
        'département/',
        'région ',
        'lot / ',
        'n° de la ',
        'maison n ',
        'îlot-',
        'canton ',
        'adresse au',
      ])
        timed(words, (label) => {
          asksUnkeptPart(label, code);
          countryKey('region', label, code);
        });
    for (const words of [
      'rue du ',
      'benin ',
      'benin city',
      'university of ',
      'rue de la république du ',
    ])
      timed(words, (location) => at(location));
  });
});

describe('names, phones and pay', () => {
  it('fills every given name for "Prénoms", and the whole name in the order of the label', () => {
    for (const label of ['Prénoms', 'PRENOMS', 'Prenoms'])
      expect(fill(label, profileOf('BJ')), label).toBe('Afi Sènami');
    for (const label of ['Prénom', 'PRENOM(S)', 'Prénom(s)'])
      expect(fill(label, profileOf('BJ')), label).toBe('Afi');
    for (const label of ['Nom et prénoms', 'NOM ET PRENOMS', 'Nom & Prénoms'])
      expect(fill(label, profileOf('TG')), label).toBe('Amegah Kossi Edem');
    for (const label of ['Nom', 'NOM', 'Nom de famille', 'Nom du candidat'])
      expect(fill(label, profileOf('TG')), label).toBe('Amegah');
  });

  it('never fills the name, town or address of something else', () => {
    for (const code of CODES)
      for (const label of [
        'Nom de naissance',
        "Nom d'usage",
        "Nom de l'employeur",
        'Nom de la structure',
        'Nom du poste',
        'Ville du poste',
        'Pays du poste',
        "Adresse de l'entreprise",
        'Nom du référent',
      ])
        expect(['ask', 'yourself'], `${code} ${label}`).toContain(fill(label, profileOf(code)));
    for (const code of CODES)
      for (const label of ['Prénoms du conjoint', 'Prénoms de la mère', 'Téléphone du conjoint'])
        expect(['ask', 'yourself'], label).toContain(fill(label, profileOf(code)));
  });

  it('fills the email and phone, but not for a landline, a second or a work phone', () => {
    for (const code of CODES) {
      const on = profileOf(code);
      for (const label of ['Adresse mail', 'Courriel', 'Adresse électronique', 'E-mail'])
        expect(fill(label, on), label).toMatch(/@/);
      const phone = fill('Téléphone', on);
      expect(phone).toMatch(/\d/);
      expect(fill('Téléphone portable', on)).toBe(phone);
      for (const label of [
        'Téléphone fixe',
        'Téléphone bureau',
        'Autre téléphone',
        'Téléphone 2',
        'Téléphone domicile',
      ])
        expect(fill(label, on), label).toBe('ask');
    }
  });

  it('fills the pay wanted, and asks the pay now or before', () => {
    for (const code of CODES) {
      const on = profileOf(code);
      for (const label of [
        'Prétentions salariales',
        'Salaire souhaité',
        'Salaire mensuel souhaité',
      ])
        expect(fill(label, on), label).toBe('750000');
      for (const label of ['Salaire', 'Salaire actuel', 'Dernier salaire', 'Rémunération perçue']) {
        expect(fill(label, on), label).toBe('ask');
        expect(mayPlace(label, 'fr', code), label).toBe(false);
      }
      expect(fill('Prétentions salariales (par an)', on)).toBe('ask');
    }
  });

  it('answers leave to work only from a permit for that country', () => {
    const permit = (country: string) =>
      item('authorization', { country, authorized: 'yes', needsSponsorship: 'no' });
    const question = { label: '', type: 'radio' as const, options: ['Oui', 'Non'] };
    for (const [code, name, other] of [
      ['BJ', 'au Bénin', 'TG'],
      ['TG', 'au Togo', 'BJ'],
    ] as const)
      for (const label of [
        `Êtes-vous autorisé(e) à travailler ${name} ?`,
        'Êtes-vous autorisé(e) à travailler ?',
      ]) {
        const on = (country: string) =>
          fill({ ...question, label }, profileOf(code, code, [permit(country)]));
        expect(on(other), `${code} ${label}`).toBe('ask');
        expect(on('FR'), `${code} ${label}`).toBe('ask');
        expect(on(code), `${code} ${label}`).toBe('Oui');
      }
    // Both are in the UEMOA and the CEDEAO, but a permit for one country says nothing of a zone.
    for (const code of CODES)
      for (const zone of ["dans l'espace UEMOA", 'dans la zone CEDEAO', 'in the ECOWAS region'])
        expect(
          fill(
            { ...question, label: `Êtes-vous autorisé(e) à travailler ${zone} ?` },
            profileOf(code, code, [permit(code)]),
          ),
          `${code} ${zone}`,
        ).toBe('ask');
    // Benin City is in Nigeria.
    expect(
      fill(
        {
          label: 'Are you authorized to work in Benin City?',
          type: 'radio',
          options: ['Yes', 'No'],
        },
        { ...profileOf('BJ', 'BJ', [permit('BJ')]), language: 'en' },
      ),
    ).toBe('ask');
  });

  it('reads a French form for a job posted in English the same way', () => {
    for (const code of CODES) {
      const on = { ...profileOf(code), language: 'en' as const };
      expect(fill('Prénoms', on)).toBe(code === 'BJ' ? 'Afi Sènami' : 'Kossi Edem');
      expect(fill('Quartier', on)).toBe(code === 'BJ' ? 'Fidjrossè' : 'Tokoin');
      expect(fill('Prétentions salariales', on)).toBe('750000');
      for (const label of ['Commune', 'Arrondissement', 'Maison', 'Salaire actuel'])
        expect(fill(label, on), label).toBe('ask');
      for (const label of ['Situation matrimoniale', 'Nom de jeune fille'])
        expect(fill(label, on), label).toBe('yourself');
    }
  });
});

describe('the country of a job', () => {
  it('is told by its cities, regions and names', () => {
    for (const location of [
      'Cotonou',
      'Cotonou, Bénin',
      'Cotonou, Benin',
      'Cotonou, BJ',
      'Cotonou (BJ)',
      'COTONOU',
      'Abomey-Calavi',
      'Parakou, Borgou',
      'Porto-Novo, Bénin',
      'Porto-Novo, BJ',
      'Pobè, Plateau',
      'Cotonou, Littoral',
      'Cotonou, Atlantique',
      'Kandi, Bénin',
      'Kandi, BJ',
      'Glo-Djigbé',
      'Bénin',
      'BENIN',
      'République du Bénin',
      'Remote (Benin)',
    ])
      expect(at(location), location).toBe('BJ');
    for (const location of [
      'Lomé',
      'Lome',
      'Lomé, Togo',
      'Lomé, TG',
      'Lomé (TG)',
      'Grand Lomé',
      'Sokodé',
      'Kpalimé, Plateaux',
      'Kara, Togo',
      'Kara, TG',
      'Mango, Savanes',
      'Togo',
      'République togolaise',
      'Remote (Togo)',
    ])
      expect(at(location), location).toBe('TG');
  });

  it('is never told by "BJ" or "TG" alone, nor by names others share', () => {
    for (const location of [
      'BJ',
      'TG',
      'Remote, BJ',
      'Remote - TG',
      'Frauenfeld, TG',
      'Hyderabad, TG',
      'Beijing, BJ',
      'Benin City',
      'Benin City, Nigeria',
      'Benin City, Edo State',
      'University of Benin, Benin City',
      'Porto-Novo',
      'Porto Novo, Cabo Verde',
      'Porto Novo, Santo Antão',
      'Kandi',
      'Kara',
      'Mango',
      'Littoral',
      'Littoral, Cameroun',
      'Atlantique',
      'Loire-Atlantique',
      'Plateau',
      'Plateau, Abidjan',
      'Jos, Plateau',
      'Collines',
      'Mono',
      'Plateaux',
      'Savanes',
      'Maritime',
      'Centrale',
      'Cotonou / Lomé',
      'Cotonou et Lomé',
      'Bénin / Togo',
      'Rue du Bénin',
      'Avenue du Togo',
    ])
      expect(['BJ', 'TG'], location).not.toContain(at(location));
    expect(at('Benin City, Nigeria')).toBe('NG');
    expect(at('Porto Novo, Cabo Verde')).toBe('CV');
    expect(at('Hyderabad, TG')).toBe('IN');
    expect(at('Loire-Atlantique')).toBe('FR');
    expect(at('Jos, Plateau')).toBe('NG');
    expect(at('Rue du Bénin, Paris, France')).toBe('FR');
    expect(at('Avenue du Togo, Dakar')).toBe('SN');
    expect(at('Boulevard du Bénin, Lomé')).toBe('TG');
  });

  it('is told by the site', () => {
    expect(at('Remote', 'https://emploi.example.bj/1')).toBe('BJ');
    expect(at('Porto-Novo', 'https://emploi.example.bj/1')).toBe('BJ');
    expect(at('Porto Novo', 'https://emprego.example.cv/1')).toBe('CV');
    expect(at('Remote', 'https://emploi.example.tg/1')).toBe('TG');
    expect(at('Kara', 'https://emploi.example.tg/1')).toBe('TG');
  });

  it('names the countries in French and English', () => {
    for (const name of ['Bénin', 'Benin', 'République du Bénin', 'Republic of Benin'])
      expect(countryCodeOf(name), name).toBe('BJ');
    for (const name of ['Togo', 'République togolaise', 'Togolese Republic'])
      expect(countryCodeOf(name), name).toBe('TG');
    expect(countryCodeOf('Benin City')).toBeNull();
  });
});

describe('the submit blocker', () => {
  it('never goes on with a French button that sends, once the form is filled', () => {
    for (const name of ['Envoyer ma candidature', 'Déposer ma candidature', 'Postuler', 'Valider'])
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
        page: { url, title: 'Candidature', outline: [], fields: fields as never, buttons: [] },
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

  it('Benin’s', async () => {
    for (const language of ['fr', 'en'] as const) {
      const { filled, yourself } = await planned('BJ', language);
      expect(filled).toEqual({
        nom: 'Hounkpatin',
        prenoms: 'Afi Sènami',
        email: expect.stringContaining('@') as string,
        telephone: '01 97 12 34 56',
        adresse: 'Lot 111, rue 12.345',
        quartier: 'Fidjrossè',
        ville: 'Cotonou',
        departement: 'Littoral',
        pretentions: '750000',
      });
      expect(yourself).toEqual([
        'Nom de jeune fille',
        'N° NPI',
        'IFU',
        'N° CNSS',
        'Date et lieu de naissance',
        'Situation matrimoniale',
        'Ethnie',
        'Personne à contacter en cas de besoin',
      ]);
    }
  });

  it('Togo’s', async () => {
    for (const language of ['fr', 'en'] as const) {
      const { filled, yourself } = await planned('TG', language);
      expect(filled).toEqual({
        nom: 'Amegah',
        prenoms: 'Kossi Edem',
        email: expect.stringContaining('@') as string,
        telephone: '+228 90 12 34 56',
        quartier: 'Tokoin',
        // "Rue" is the street alone, where the number is kept apart from it.
        rue: 'boulevard Eyadema',
        ville: 'Lomé',
        region: 'Grand Lomé',
        pretentions: '750000',
      });
      expect(yourself).toEqual([
        'Nom époux',
        'NIU',
        'N° Assurance',
        'N° pièce',
        'Date de naissance',
        'Nationalité',
        'Handicapé ?',
        'Personne à prévenir',
      ]);
    }
  });
});
