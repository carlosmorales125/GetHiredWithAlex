import { describe, expect, it } from 'vitest';
import { COUNTRY_PACKS, packFor } from '@shared/countries';
import { addressLayout } from '@shared/countries/address';
import { addressLine, streetAndNumber } from '@shared/countries/address-line';
import { FRENCH_AFRICAN_QUESTIONS } from '@shared/countries/fr-africa';
import { FRENCH_FORM_QUESTIONS } from '@shared/countries/fr-questions';
import { countryCodeOf } from '@shared/countries/names';
import { resumeConventions } from '@shared/countries/resume';
import type { PersonalItem } from '@shared/personal';
import { asksUnkeptPart, countryKey } from '../../src/main/fill/country-keys';
import { FIELD_LABELS } from '../../src/main/fill/field-labels';
import { mayPlace, resolveField, type FormField, type Profile } from '../../src/main/fill/resolve';
import { isIdLabel, isSensitiveLabel, yourselfReason } from '../../src/main/fill/yourself';
import { clickKind } from '../../src/main/harness/guards/submit';
import { jobCountryOf } from '../../src/main/jobs/country';
import { mayKeep } from '../../src/main/personal/draft';
import { fullProfile, item } from '../fixtures/forms/common-fields';

const CODES = ['BF', 'ML'] as const;
type Code = (typeof CODES)[number];
const only = { BF: COUNTRY_PACKS.BF!, ML: COUNTRY_PACKS.ML! };

const at = (location: string, url = 'https://jobs.example.com/1') =>
  jobCountryOf({ location, url, formLanguage: 'en', home: null });

const others = fullProfile.filter(
  ({ kind }) =>
    kind !== 'address' && kind !== 'person' && kind !== 'availability' && kind !== 'authorization',
);
const homes: Record<Code, PersonalItem[]> = {
  BF: [
    item('person', {
      firstName: 'Salif',
      middleName: 'Wendpanga',
      lastName: 'Ouédraogo',
      country: 'BF',
    }),
    item('address', {
      street: 'avenue de la Nation',
      number: '566',
      area: 'Dapoya',
      city: 'Ouagadougou',
      region: 'Kadiogo',
      postalCode: '10010',
      country: 'BF',
    }),
  ],
  ML: [
    item('person', {
      firstName: 'Aminata',
      middleName: 'Fanta',
      lastName: 'Traoré',
      country: 'ML',
    }),
    item('address', {
      street: 'Rue 406, porte 39',
      area: 'Magnambougou',
      city: 'Bamako',
      region: 'Bamako',
      country: 'ML',
    }),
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
    // "AMO" is also "assistance à maîtrise d'ouvrage", and "Nina" a given name.
    for (const label of ['NINA', 'INPS', 'AMO', 'CANAM', 'CNSS', 'Identifiant unique'])
      expect(isIdLabel(label, only, undefined, 'fill'), label).toBe(false);
    for (const label of ["Expérience d'AMO", 'Missions AMO', 'Années à la CNSS'])
      for (const code of CODES) expect(yourselfReason(label, 'fr', code), label).toBeNull();
    // A referee elsewhere.
    for (const country of ['FR', 'CI', 'CH', 'US', null])
      expect(yourselfReason('Personne à contacter', 'fr', country), String(country)).toBeNull();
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
      ML: [
        'N° NINA',
        'Numéro NINA',
        'Carte NINA',
        'N° de la carte NINA',
        "Numéro d'identification nationale",
        'N° INPS',
        'Numéro INPS',
        'Matricule INPS',
        'N° AMO',
        'Numéro AMO',
        'NIF',
        'N° NIF',
      ],
      BF: [
        'CNIB',
        'N° CNIB',
        'NUMERO CNIB',
        'Numéro de CNIB',
        'Référence de la CNIB',
        'N° CNSS',
        'Numéro CNSS',
        'Matricule CNSS',
        'IFU',
        'N° IFU',
        'Numéro IFU',
      ],
    };
    for (const code of CODES)
      for (const label of [...shared, ...own[code]]) {
        expect(yourselfReason(label, 'fr', code), `${code} ${label}`).toBe('id');
        expect(mayKeep(label, 'X'), label).toBe(false);
      }
    for (const label of ['NINA', 'INPS', 'AMO', 'CANAM'])
      expect(yourselfReason(label, 'fr', 'ML'), label).toBe('id');
    for (const label of ['CNSS', 'Identifiant unique', 'Identifiant unique électronique'])
      expect(yourselfReason(label, 'fr', 'BF'), label).toBe('id');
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
  });

  it('but not ordinary questions beside them', () => {
    for (const code of CODES)
      for (const label of [
        'Avez-vous le permis de conduire ?',
        'Cercle',
        'Province',
        'Secteur',
        'Commune',
        'Comment pouvons-nous vous contacter ?',
      ])
        expect(yourselfReason(label, 'fr', code), label).toBeNull();
  });
});

describe('the address', () => {
  it('is asked as each country writes it', () => {
    const ml = addressLayout('ML');
    expect(ml.rows.flat()).toEqual(['street', 'area', 'city', 'region']);
    expect(ml.labels).toMatchObject({ area: 'neighborhood', region: 'region' });
    // Nineteen régions and the district of Bamako.
    expect(ml.regions).toHaveLength(20);
    const bf = addressLayout('BF');
    expect(bf.rows.flat()).toEqual(['street', 'area', 'postalCode', 'city', 'region']);
    expect(bf.labels).toMatchObject({ area: 'neighborhood', region: 'region' });
    expect(bf.regions).toHaveLength(17);
    expect(bf.required).not.toContain('postalCode');
  });

  it('writes the house number before the street in Burkina Faso, and the quartier on one line', () => {
    const data = {
      street: 'avenue de la Nation',
      number: '566',
      unit: '',
      area: 'Dapoya',
      city: 'Ouagadougou',
      region: '',
      postalCode: '',
      country: 'BF',
    };
    expect(streetAndNumber(data)).toBe('566 avenue de la Nation');
    expect(addressLine(data)).toBe('566 avenue de la Nation, Dapoya, Ouagadougou');
  });

  it('fills the parts Your details keep', () => {
    const ml = profileOf('ML');
    expect(fill('Adresse', ml)).toBe('Rue 406, porte 39');
    expect(fill('Adresse actuelle', ml)).toBe('Rue 406, porte 39');
    expect(fill('Quartier', ml)).toBe('Magnambougou');
    expect(fill('Ville', ml)).toBe('Bamako');
    expect(fill('Ville / Commune', ml)).toBe('Bamako');
    expect(fill('Pays de résidence', ml)).toBe('Mali');
    expect(fill({ label: 'Région', type: 'select', options: ['Bamako', 'Kayes'] }, ml)).toBe(
      'Bamako',
    );
    // Not kept: no postcode is in use.
    expect(fill('Code postal', ml)).toBe('ask');
    const bf = profileOf('BF');
    expect(fill('Adresse', bf)).toBe('566 avenue de la Nation');
    expect(fill('Quartier', bf)).toBe('Dapoya');
    expect(fill('Code postal', bf)).toBe('10010');
    expect(fill('Pays', bf)).toBe('Burkina Faso');
    expect(fill('Région', bf)).toBe('Kadiogo');
  });

  it("asks a list that still holds Burkina Faso's old région names", () => {
    const options = ['Centre', 'Hauts-Bassins', 'Centre-Ouest', 'Nord'];
    expect(fill({ label: 'Région', type: 'select', options }, profileOf('BF'))).toBe('ask');
  });

  it('asks the parts they do not, and no model may place them', () => {
    const shared = [
      'Commune',
      'COMMUNE',
      'Commune de résidence',
      'Commune / Quartier',
      'Département',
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
    ];
    const own = {
      ML: ['Cercle', 'CERCLE', 'Cercle de résidence', 'Région / Cercle', 'Adresse au Mali'],
      BF: [
        'Province',
        'PROVINCE',
        'Province de résidence',
        'Région / Province',
        'Secteur',
        'Secteur n°',
        'Secteur / Quartier',
        'Adresse au Burkina Faso',
      ],
    };
    for (const code of CODES)
      for (const label of [...shared, ...own[code]]) {
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe('ask');
        expect(mayPlace(label, 'fr', code), `${code} ${label}`).toBe(false);
      }
    const english = { ...profileOf('BF'), language: 'en' as const };
    for (const label of ['Province', 'Province of residence', 'Sector'])
      expect(fill(label, english), label).toBe('ask');
  });

  it('leaves them as they were on forms of released countries', () => {
    for (const country of ['CH', 'BE', 'US', null]) {
      const on = profileOf('BF', country);
      expect(fill('Commune', on), String(country)).toBe('Ouagadougou');
      expect(fill('Province', on), String(country)).toBe('Kadiogo');
      expect(fill('Salaire', on), String(country)).toBe('750000');
    }
    for (const country of ['CI', 'SN'])
      expect(asksUnkeptPart('Province', country), country).toBe(false);
  });

  it('reads a very long label or location fast', () => {
    const long = (words: string) => words.repeat(Math.ceil(30_000 / words.length));
    const timed = (words: string, run: (text: string) => unknown) => {
      const start = performance.now();
      run(long(words));
      expect(performance.now() - start, words).toBeLessThan(1000);
    };
    for (const code of CODES)
      for (const words of ['cercle ', 'province/', 'secteur ', 'adresse a', 'n° de la ', 'porte '])
        timed(words, (label) => {
          asksUnkeptPart(label, code);
          countryKey('region', label, code);
        });
    for (const words of ['rue du ', 'mali ', 'mali lo', 'rue de la république du '])
      timed(words, (location) => at(location));
  });
});

describe('names, phones and pay', () => {
  it('fills every given name for "Prénoms", and the whole name in the order of the label', () => {
    for (const label of ['Prénoms', 'PRENOMS', 'Prenoms'])
      expect(fill(label, profileOf('ML')), label).toBe('Aminata Fanta');
    for (const label of ['Prénom', 'PRENOM(S)', 'Prénom(s)'])
      expect(fill(label, profileOf('ML')), label).toBe('Aminata');
    for (const label of ['Nom et prénoms', 'NOM ET PRENOMS', 'Nom & Prénoms'])
      expect(fill(label, profileOf('BF')), label).toBe('Ouédraogo Salif Wendpanga');
    for (const label of ['Nom', 'NOM', 'Nom de famille', 'Nom du candidat'])
      expect(fill(label, profileOf('BF')), label).toBe('Ouédraogo');
  });

  it('never fills the name, town or address of something else', () => {
    for (const code of CODES)
      for (const label of [
        'Nom de jeune fille',
        'Nom de naissance',
        'Nom marital',
        "Nom d'usage",
        "Nom de l'employeur",
        'Nom de la structure',
        'Nom du poste',
        'Ville du poste',
        'Pays du poste',
        "Adresse de l'entreprise",
        'Nom du référent',
      ])
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe('ask');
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
      for (const label of ['Téléphone fixe', 'Téléphone bureau', 'Autre téléphone', 'Téléphone 2'])
        expect(fill(label, on), label).toBe('ask');
      // "Domicile" is a quota claim on Pakistani forms, and left to the person on every form.
      expect(fill('Téléphone domicile', on)).toBe('yourself');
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
      ['ML', 'au Mali', 'BF'],
      ['BF', 'au Burkina Faso', 'ML'],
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
  });

  it('reads a French form for a job posted in English the same way', () => {
    for (const code of CODES) {
      const on = { ...profileOf(code), language: 'en' as const };
      expect(fill('Prénoms', on)).toBe(code === 'ML' ? 'Aminata Fanta' : 'Salif Wendpanga');
      expect(fill('Quartier', on)).toBe(code === 'ML' ? 'Magnambougou' : 'Dapoya');
      expect(fill('Prétentions salariales', on)).toBe('750000');
      for (const label of ['Commune', 'Cercle', 'Porte', 'Nom de jeune fille', 'Salaire actuel'])
        expect(fill(label, on), label).toBe('ask');
      expect(fill('Situation matrimoniale', on)).toBe('yourself');
    }
  });
});

describe('the country of a job', () => {
  it('is told by its cities, regions and names', () => {
    for (const location of [
      'Bamako',
      'Bamako, Mali',
      'Bamako, ML',
      'Bamako (ML)',
      'Ségou',
      'Sikasso, Mali',
      'Kayes',
      'Tombouctou',
      'Gao, ML',
      'Kita, Mali',
      'San, Mali',
      'Nara, Mali',
      'Nioro du Sahel',
      'Mali',
      'Remote (Mali)',
    ])
      expect(at(location), location).toBe('ML');
    for (const location of [
      'Ouagadougou',
      'Ouagadougou, Burkina Faso',
      'Ouaga',
      'Ouagadougou, BF',
      'Bobo-Dioulasso',
      'Bobo Dioulasso',
      'Bobo, BF',
      'Koudougou',
      "Fada N'Gourma",
      'Fada N’Gourma',
      'Kadiogo',
      'Guiriko',
      'Hauts-Bassins',
      'Kaya, Burkina Faso',
      'Burkina',
      'Burkina Faso',
      'BURKINA FASO',
    ])
      expect(at(location), location).toBe('BF');
  });

  it('is never told by "ML" or "BF" alone, nor by names others share', () => {
    for (const location of [
      'ML',
      'AI/ML',
      'Remote, ML',
      'Remote - ML',
      'San Francisco, ML',
      'BF',
      'Remote, BF',
      'San',
      'San Diego',
      'San José',
      'Kita',
      'Gao',
      'Nioro',
      'Nara',
      'Nando',
      'Sahel',
      'Centre',
      'Kaya',
      'Bobo',
      'Mali Lošinj',
      'Mali Zvornik',
    ])
      expect(['ML', 'BF'], location).not.toContain(at(location));
    expect(at('Nara')).toBe('JP');
    expect(at('Mali Lošinj, Croatia')).toBe('HR');
    expect(at('Bamako / Ouagadougou')).toBeNull();
    expect(at('Rue du Mali, Paris, France')).toBe('FR');
    expect(at('Avenue du Burkina Faso, Dakar')).toBe('SN');
  });

  it('is told by the site, but not by .ml, which anyone could have for free', () => {
    expect(at('Remote', 'https://emploi.example.bf/1')).toBe('BF');
    expect(at('', 'https://emploi.gouv.ml/1')).toBe('ML');
    for (const url of ['https://jobs.example.ml/1', 'https://notgouv.ml/1'])
      expect(at('Remote', url), url).toBeNull();
  });

  it('names the countries in French and English', () => {
    expect(countryCodeOf('Mali')).toBe('ML');
    for (const name of ['Burkina Faso', 'Burkina', 'burkina faso'])
      expect(countryCodeOf(name), name).toBe('BF');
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
