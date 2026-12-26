import { describe, expect, it } from 'vitest';
import { DEFAULT_AGENT_LIMITS } from '@shared/apply';
import type { PersonalItem } from '@shared/personal';
import { planPage } from '../../src/main/fill/plan-page';
import { fullProfile, item } from '../fixtures/forms/common-fields';

const homeOf = (
  person: Record<string, unknown>,
  address: Record<string, unknown>,
): PersonalItem[] => [
  ...fullProfile.filter(
    ({ kind }) => kind !== 'address' && kind !== 'person' && kind !== 'availability',
  ),
  item('person', { ...person, country: address.country }),
  item('availability', { salaryAmount: 48000, salaryPeriod: 'year' }),
  item('address', address),
];
const homes: Record<string, PersonalItem[]> = {
  FR: homeOf(
    { firstName: 'Camille', middleName: 'Louise', lastName: 'Moreau' },
    {
      street: 'rue de Rivoli',
      number: '12 bis',
      unit: 'Bâtiment B',
      city: 'Paris',
      postalCode: '75004',
      country: 'FR',
    },
  ),
  MC: homeOf(
    { firstName: 'Hugo', middleName: 'Jean', lastName: 'Rossi' },
    {
      street: "avenue de l'Hermitage",
      number: '1',
      city: 'Monaco',
      postalCode: '98000',
      country: 'MC',
    },
  ),
  CH: homeOf(
    { firstName: 'Léa', lastName: 'Favre' },
    {
      street: 'Rue du Rhône',
      number: '42',
      city: 'Genève',
      region: 'Genève',
      postalCode: '1204',
      country: 'CH',
    },
  ),
};

/** Each label a page fills with its value, those left to the person, and those asked. */
const planned = (code: string, fields: [label: string, options?: string[]][], language = 'fr') => {
  const result = planPage({
    page: {
      url: 'https://jobs.example.com/apply',
      title: 'Candidature',
      outline: [],
      fields: fields.map(([label, options], at) => ({
        ref: `e${at}`,
        label,
        type: options ? ('select' as const) : ('text' as const),
        kind: 'value' as const,
        filled: false,
        required: false,
        ...(options ? { options } : {}),
      })),
      buttons: [],
    },
    setup: {
      company: 'Acme',
      language: language as 'fr',
      jobCountry: code,
      files: { resume: null, cover_letter: null },
      items: homes[code]!,
      answers: [],
      resume: null,
      limits: DEFAULT_AGENT_LIMITS,
    },
    given: {},
    drafted: {},
    tries: {},
    uploaded: [],
  });
  return {
    next: result.next,
    yourself: result.yourself,
    filled:
      result.next === 'act'
        ? result.plan.map(({ action }) =>
            action.kind === 'fill'
              ? action.value
              : action.kind === 'choose'
                ? action.option
                : action.kind,
          )
        : [],
  };
};

const FRENCH_FORM: [string, string[]?][] = [
  ['Civilité', ['Madame', 'Monsieur']],
  ['Nom'],
  ['Nom de naissance (si différent)'],
  ['Prénom'],
  ['N° et nom de la rue'],
  ["Complément d'adresse"],
  ['Code postal'],
  ['Ville'],
  ['Département'],
  ['Date de naissance'],
  ['Nationalité'],
  ['N° de sécurité sociale'],
  ["Bénéficiez-vous d'une RQTH ?", ['Oui', 'Non']],
  ['Salaire actuel'],
  ['Salaire brut annuel souhaité'],
];
const FILLED_IN_FRANCE = {
  next: 'act',
  yourself: [
    'Civilité',
    'Date de naissance',
    'Nationalité',
    'N° de sécurité sociale',
    "Bénéficiez-vous d'une RQTH ?",
  ],
  filled: ['Moreau', 'Camille', '12 bis rue de Rivoli', 'Bâtiment B', '75004', 'Paris', '48000'],
};

describe('whole French forms', () => {
  it('in France, also for a job posted in English', () => {
    expect(planned('FR', FRENCH_FORM)).toEqual(FILLED_IN_FRANCE);
    expect(planned('FR', FRENCH_FORM, 'en')).toEqual(FILLED_IN_FRANCE);
  });

  it('in France, with the street in parts', () => {
    expect(
      planned('FR', [
        ['Nom et prénom'],
        ['Numéro'],
        ['Rue'],
        ['Code postal'],
        ['Commune'],
        ['Prétentions salariales'],
      ]),
    ).toEqual({
      next: 'act',
      yourself: [],
      filled: ['Moreau Camille', '12 bis', 'rue de Rivoli', '75004', 'Paris', '48000'],
    });
  });

  it('in Monaco', () => {
    expect(
      planned('MC', [
        ['Nom'],
        ["Nom d'usage"],
        ['Prénoms'],
        ['Adresse'],
        ['Code postal'],
        ['Ville'],
        ['Pays', ['France', 'Italie', 'Monaco']],
        ['Lieu de naissance'],
        ['Nationalité'],
        ['Matricule CCSS / CAR'],
        ['Carte de séjour'],
        ['Rang de priorité', ['Monégasque', 'Résident', 'Autre']],
        ['Prétentions salariales'],
      ]),
    ).toEqual({
      next: 'act',
      yourself: [
        'Lieu de naissance',
        'Nationalité',
        'Matricule CCSS / CAR',
        'Carte de séjour',
        'Rang de priorité',
      ],
      filled: [
        'Rossi',
        'Hugo Jean',
        "1 avenue de l'Hermitage",
        '98000',
        'Monaco',
        'Monaco',
        '48000',
      ],
    });
  });

  it('in Switzerland, as before', () => {
    expect(
      planned('CH', [
        ['Civilité', ['Madame', 'Monsieur']],
        ['Nom'],
        ['Prénom'],
        ['Rue'],
        ['N°'],
        ['NPA'],
        ['Localité'],
        ['Canton'],
        ['Numéro AVS'],
        ['Prétentions salariales'],
      ]),
    ).toEqual({
      next: 'act',
      yourself: ['Civilité', 'Numéro AVS'],
      filled: ['Favre', 'Léa', 'Rue du Rhône', '42', '1204', 'Genève', 'Genève', '48000'],
    });
  });
});
