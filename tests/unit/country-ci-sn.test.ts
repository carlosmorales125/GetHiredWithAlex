import { describe, expect, it } from 'vitest';
import { COUNTRY_PACKS, packFor } from '@shared/countries';
import { addressLayout } from '@shared/countries/address';
import { addressLine } from '@shared/countries/address-line';
import { FRENCH_AFRICAN_QUESTIONS } from '@shared/countries/fr-africa';
import { FRENCH_FORM_QUESTIONS } from '@shared/countries/fr-questions';
import { countryCodeOf } from '@shared/countries/names';
import { resumeConventions } from '@shared/countries/resume';
import type { PersonalItem } from '@shared/personal';
import { FIELD_LABELS } from '../../src/main/fill/field-labels';
import { mayPlace, resolveField, type FormField, type Profile } from '../../src/main/fill/resolve';
import { isIdLabel, isSensitiveLabel, yourselfReason } from '../../src/main/fill/yourself';
import { clickKind } from '../../src/main/harness/guards/submit';
import { jobCountryOf } from '../../src/main/jobs/country';
import { mayKeep } from '../../src/main/personal/draft';
import { fullProfile, item } from '../fixtures/forms/common-fields';

const CODES = ['CI', 'SN'] as const;
type Code = (typeof CODES)[number];

const at = (location: string, url = 'https://jobs.example.com/1') =>
  jobCountryOf({ location, url, formLanguage: 'en', home: null });

const others = fullProfile.filter(
  ({ kind }) => kind !== 'address' && kind !== 'person' && kind !== 'availability',
);
const homes: Record<Code, PersonalItem[]> = {
  CI: [
    item('person', { firstName: 'Aya', middleName: 'Marie', lastName: 'Kouassi', country: 'CI' }),
    item('address', {
      street: 'Rue des Jardins, villa 12',
      area: 'Riviera 2',
      city: 'Abidjan',
      country: 'CI',
    }),
  ],
  SN: [
    item('person', { firstName: 'Awa', middleName: 'Ndèye', lastName: 'Diop', country: 'SN' }),
    item('address', {
      street: '12 avenue Cheikh Anta Diop',
      area: 'Fann',
      city: 'Dakar',
      region: 'Dakar',
      postalCode: '10700',
      country: 'SN',
    }),
  ],
};
const profileOf = (
  home: Code,
  jobCountry: string | null = home,
  period: 'month' | 'year' = 'month',
): Profile => ({
  items: [
    ...others,
    item('availability', { salaryAmount: 750000, salaryPeriod: period, salaryCurrency: 'XOF' }),
    ...homes[home],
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
    const only = { CI: COUNTRY_PACKS.CI!, SN: COUNTRY_PACKS.SN! };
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

  it('make "CI", "SN" and other short names no ID by themselves', () => {
    const only = { CI: COUNTRY_PACKS.CI!, SN: COUNTRY_PACKS.SN! };
    // "CSS" is also the web's style sheets, and "NCC" India's cadets.
    for (const label of ['CI', 'C.I.', 'SN', 'CSS', 'NCC', 'CI/CD', 'Années de CSS'])
      expect(isIdLabel(label, only), label).toBe(false);
  });
});

describe('what is left to the person', () => {
  it('the ID numbers and bank details, by their labels', () => {
    const shared = [
      'CNI',
      'N° CNI',
      'Numéro de CNI',
      "Pièce d'identité",
      "Type de pièce d'identité",
      "Numéro de pièce d'identité",
      'NUMERO DE PIECE D’IDENTITE',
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
      CI: ['NNI', 'Numéro NNI', 'CNPS', 'N° CNPS', 'CMU', 'Numéro CMU', 'Compte contribuable'],
      SN: ['NIN', 'N° NIN', 'IPRES', 'N° sécurité sociale/IPRES', 'Numéro CSS', 'NINEA'],
    };
    for (const code of CODES)
      for (const label of [...shared, ...own[code]]) {
        expect(yourselfReason(label, 'fr', code), `${code} ${label}`).toBe('id');
        expect(mayKeep(label, 'X'), label).toBe(false);
      }
  });

  it('the personal questions', () => {
    const shared = [
      'Date de naissance',
      'Lieu de naissance',
      'Département de naissance',
      "Tranche d'âge",
      'Sexe',
      'Situation matrimoniale',
      'SITUATION MATRIMONIALE',
      'Situation de famille',
      "Nombre d'enfants",
      'Enfants à charge',
      'Nationalité(s)',
      'Ethnie',
      'Religion',
      'Origine sociale',
      'Handicap',
      'Statut sérologique',
      'État physique',
      'Groupe sanguin',
      'Extrait de casier',
      'Prénoms du père',
      'Nom et prénoms de la mère',
      'Filiation',
      "Personne à contacter en cas d'urgence",
      'Photo',
    ];
    for (const code of CODES)
      for (const label of shared)
        expect(yourselfReason(label, 'fr', code), `${code} ${label}`).toBe('sensitive');
    for (const label of ['Confrérie', "Carte d'égalité des chances", "Carte d'étranger"])
      expect(yourselfReason(label, 'fr', 'SN'), label).toBe('sensitive');
  });

  it('but not ordinary questions beside them', () => {
    for (const code of CODES)
      for (const label of [
        'Avez-vous le permis de conduire ?',
        'Département',
        'Commune',
        'Niveau en CSS',
        'Expérience du Mobile Money',
      ])
        expect(yourselfReason(label, 'fr', code), label).toBeNull();
  });
});

describe('the address', () => {
  it('is asked as each country writes it', () => {
    const ci = addressLayout('CI');
    expect(ci.rows.flat()).toEqual(['street', 'area', 'city']);
    expect(ci.labels).toMatchObject({ area: 'neighborhood' });
    const sn = addressLayout('SN');
    expect(sn.rows.flat()).toEqual(['street', 'area', 'postalCode', 'city', 'region']);
    expect(sn.labels).toMatchObject({ area: 'neighborhood', region: 'region' });
    expect(sn.regions).toHaveLength(14);
  });

  it('writes the house number before the street in Senegal, and the quartier on one line', () => {
    const line = addressLine({
      street: 'avenue Cheikh Anta Diop',
      number: '12',
      unit: '',
      area: 'Fann',
      city: 'Dakar',
      region: '',
      postalCode: '12500',
      country: 'SN',
    });
    expect(line).toBe('12 avenue Cheikh Anta Diop, Fann, 12500 Dakar');
  });

  it('fills the parts Your details keep', () => {
    const ci = profileOf('CI');
    expect(fill('Adresse', ci)).toBe('Rue des Jardins, villa 12');
    expect(fill('Adresse géographique', ci)).toBe('Rue des Jardins, villa 12');
    expect(fill('Quartier', ci)).toBe('Riviera 2');
    expect(fill('Ville', ci)).toBe('Abidjan');
    expect(fill('Ville / Commune', ci)).toBe('Abidjan');
    expect(fill('Pays de résidence', ci)).toBe('Côte d’Ivoire');
    const sn = profileOf('SN');
    expect(fill('Adresse actuelle', sn)).toBe('12 avenue Cheikh Anta Diop');
    expect(fill('Quartier', sn)).toBe('Fann');
    expect(fill('Code postal', sn)).toBe('10700');
    expect(fill('Pays', sn)).toBe('Sénégal');
    expect(fill({ label: 'Région', type: 'select', options: ['Dakar', 'Thiès'] }, sn)).toBe(
      'Dakar',
    );
  });

  it('asks the parts they do not, and no model may place them', () => {
    for (const code of CODES)
      for (const label of [
        'Commune',
        'COMMUNE',
        'Commune de résidence',
        'Commune / Quartier',
        'Code postal/Commune',
        'Département',
        'Département de résidence',
        'Département souhaité',
        'Arrondissement',
        'District',
        'Sous-préfecture',
        'Village',
        'Lieu de résidence',
        "Lieu d'habitation",
        'Boîte postale',
        'B.P.',
        'Adresse postale',
        'Adresse à Dakar',
        "Région d'origine",
        'Ville souhaitée',
        "Dans quel état d'esprit êtes-vous ?",
      ]) {
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe('ask');
        expect(mayPlace(label, 'fr', code), `${code} ${label}`).toBe(false);
      }
  });

  it('leaves them as they were on forms of released countries', () => {
    for (const country of ['CH', 'BE', 'LU', 'US', null]) {
      const on = profileOf('SN', country);
      expect(fill('Commune', on), String(country)).toBe('Dakar');
      expect(fill('Département', on), String(country)).toBe('Dakar');
      expect(fill('Adresse postale', on), String(country)).toBe('12 avenue Cheikh Anta Diop');
      expect(fill('Salaire', on), String(country)).toBe('750000');
      expect(fill('Téléphone fixe', on), String(country)).not.toBe('ask');
    }
  });
});

describe('names, phones and pay', () => {
  it('fills every given name for "Prénoms", and the whole name in the order of the label', () => {
    for (const label of ['Prénoms', 'PRENOMS', 'Prenoms'])
      expect(fill(label, profileOf('CI')), label).toBe('Aya Marie');
    for (const label of ['Prénom', 'PRENOM', 'Prénom(s)'])
      expect(fill(label, profileOf('CI')), label).toBe('Aya');
    for (const label of ['Nom et prénoms', 'NOM ET PRENOMS', 'Nom, prénoms', 'Nom & Prénoms'])
      expect(fill(label, profileOf('SN')), label).toBe('Diop Awa Ndèye');
    expect(fill('Prénoms et nom', profileOf('SN'))).toBe('Awa Ndèye Diop');
    expect(fill('Nom et prénom', profileOf('SN'))).toBe('Diop Awa');
    for (const label of ['Nom', 'NOM', 'Nom de famille', 'Nom du candidat', 'Nom de la candidate'])
      expect(fill(label, profileOf('SN')), label).toBe('Diop');
  });

  it("leaves a family member's prénoms to the person, wherever the job is", () => {
    for (const country of ['CI', 'SN', null])
      for (const language of ['fr', 'en'] as const)
        for (const label of [
          'Prénoms du conjoint',
          'Prénoms de la conjointe',
          'Prénoms des enfants',
          "Prénoms de l'enfant",
          "Prénoms de l'épouse",
          "Prénoms de l'époux",
          'Prénoms du père',
          'Prénoms de la mère',
          'Prénoms du tuteur',
          'Nom et prénoms du conjoint',
        ])
          for (const written of [
            label,
            label.normalize('NFD').replace(/\p{M}/gu, ''),
            label.toUpperCase(),
          ])
            expect(
              fill(written, { ...profileOf('CI', country), language }),
              `${country} ${language} ${written}`,
            ).toBe('yourself');
  });

  it('never fills the name for another name', () => {
    for (const code of CODES)
      for (const label of [
        'Nom de jeune fille',
        'NOM de jeune fille',
        'Nom de naissance',
        'Nom marital',
        "Nom d'usage",
        "Nom de l'employeur",
        "Nom de l'entreprise",
        'Nom de la structure',
        'Nom du poste',
        'Nom du projet',
        "Nom d'utilisateur",
        'Nom de la banque',
        'Nom du référent',
      ])
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe('ask');
  });

  it('fills the phone, but not for a landline, a second or a work phone', () => {
    const phone = fill('Téléphone', profileOf('CI'));
    expect(phone).toMatch(/\d/);
    for (const label of ['Téléphone portable', 'Téléphone (fixe ou mobile)', 'Numéro de téléphone'])
      expect(fill(label, profileOf('CI')), label).toBe(phone);
    for (const label of [
      'Téléphone fixe',
      'Téléphone bureau',
      'Autre téléphone',
      'Téléphone 2',
      'Deuxième numéro de téléphone',
      'Second téléphone mobile',
    ])
      expect(fill(label, profileOf('CI')), label).toBe('ask');
  });

  it('fills the pay wanted, and asks the pay now or before', () => {
    for (const code of CODES) {
      const on = profileOf(code);
      for (const label of [
        'Prétentions salariales',
        'Prétention salariale',
        'Salaire souhaité',
        'Rémunération souhaitée',
        'Salaire mensuel souhaité',
      ])
        expect(fill(label, on), label).toBe('750000');
      for (const label of [
        'Salaire',
        'Salaire actuel',
        'Salaires actuels',
        'Salaire net mensuel en francs CFA',
        'Dernier salaire',
        'Dernière rémunération',
        'Rémunération précédente',
        'Salaire perçu',
      ]) {
        expect(fill(label, on), label).toBe('ask');
        expect(mayPlace(label, 'fr', code), label).toBe(false);
      }
    }
  });

  it('reads a French form for a job posted in English the same way', () => {
    for (const code of CODES) {
      const on = { ...profileOf(code), language: 'en' as const };
      expect(fill('Prénoms', on)).toBe(code === 'CI' ? 'Aya Marie' : 'Awa Ndèye');
      expect(fill('Nom et prénoms', on)).toBe(
        code === 'CI' ? 'Kouassi Aya Marie' : 'Diop Awa Ndèye',
      );
      expect(fill('Quartier', on)).toBe(code === 'CI' ? 'Riviera 2' : 'Fann');
      expect(fill('Prétentions salariales', on)).toBe('750000');
      for (const label of ['Commune', 'Département', 'Nom de jeune fille', 'Salaire actuel'])
        expect(fill(label, on), label).toBe('ask');
      expect(fill('Situation matrimoniale', on)).toBe('yourself');
    }
  });

  it('asks the pay for another period than the one saved', () => {
    expect(fill('Prétentions salariales (par an)', profileOf('CI'))).toBe('ask');
    expect(fill('Salaire mensuel souhaité', profileOf('CI', 'CI', 'year'))).toBe('ask');
    expect(fill('Salaire annuel souhaité', profileOf('SN', 'SN', 'year'))).toBe('750000');
  });
});

describe('the country of a job', () => {
  it('is told by its cities, regions and names', () => {
    for (const location of [
      'Abidjan',
      "Abidjan, Côte d'Ivoire",
      'Abidjan, Ivory Coast',
      'Abidjan (CI)',
      'Abidjan, CI',
      'Cocody, Abidjan',
      'Plateau, Abidjan',
      'Bouaké',
      'Yamoussoukro',
      'San-Pédro',
      'San Pedro, CI',
      "Touba, Côte d'Ivoire",
      "Remote - Côte d'Ivoire",
      'Côte d’Ivoire',
      "Cote d'Ivoire",
      "CÔTE D'IVOIRE",
      'Ivory Coast',
    ])
      expect(at(location), location).toBe('CI');
    for (const location of [
      'Dakar',
      'Dakar, Sénégal',
      'Dakar, SN',
      'Dakar (SN)',
      'Plateau, Dakar',
      'Thiès',
      'Ziguinchor',
      'Kaolack, Sénégal',
      'Saint-Louis, Sénégal',
      'Saint-Louis, SN',
      'Touba, SN',
      'Senegal',
      'Sénégal',
      'Remote (Senegal)',
    ])
      expect(at(location), location).toBe('SN');
  });

  it('is never told by "CI" or "SN" alone, nor by names others share', () => {
    for (const location of [
      'CI',
      'ci',
      'SN',
      'CI/CD',
      'Remote, CI',
      'Remote - CI/CD',
      'Carbonia, CI',
      'St Helier, CI',
      'Zwickau, SN',
      'Touba',
      'Matam',
      'Saint-Louis',
      'San Pedro',
      'Plateau',
      'Koumassi',
      'Man',
    ])
      expect(['CI', 'SN'], location).not.toContain(at(location));
    expect(at('Dresden, Sachsen, SN')).toBe('DE');
    for (const location of ['Rue du Sénégal, Paris, France', 'Rue de Dakar, Lyon, France'])
      expect(at(location), location).toBe('FR');
  });

  it('is told by the site for shared names and work done anywhere', () => {
    expect(at('Touba', 'https://emploi.example.sn/1')).toBe('SN');
    expect(at('Touba', 'https://emploi.example.ci/1')).toBe('CI');
    expect(at('Saint-Louis', 'https://emploi.example.sn/1')).toBe('SN');
    expect(at('San Pedro', 'https://emploi.example.ci/1')).toBe('CI');
    expect(at('Remote', 'https://emploi.example.ci/1')).toBe('CI');
    expect(at('', 'https://emploi.example.sn/1')).toBe('SN');
  });

  it('names the countries in French and English', () => {
    for (const name of ["Côte d'Ivoire", 'Côte d’Ivoire', "Cote d'Ivoire", 'Ivory Coast'])
      expect(countryCodeOf(name), name).toBe('CI');
    for (const name of ['Sénégal', 'Senegal']) expect(countryCodeOf(name), name).toBe('SN');
  });
});

describe('the submit blocker', () => {
  it('never goes on with a French button that sends, once the form is filled', () => {
    for (const name of [
      'Envoyer ma candidature',
      'Envoyer',
      'Valider',
      'Soumettre',
      'Postuler',
      'Déposer ma candidature',
      'Transmettre',
    ])
      expect(clickKind({ role: 'button', name, href: null, filledOnPage: true }), name).not.toBe(
        'go_on',
      );
  });
});
