import { describe, expect, it } from 'vitest';
import { COUNTRY_PACKS, packFor } from '@shared/countries';
import { addressLayout } from '@shared/countries/address';
import { addressLine } from '@shared/countries/address-line';
import { FRENCH_FORM_QUESTIONS } from '@shared/countries/fr-questions';
import { resumeConventions } from '@shared/countries/resume';
import type { PersonalItem } from '@shared/personal';
import { FIELD_LABELS } from '../../src/main/fill/field-labels';
import { mayPlace, resolveField, type FormField, type Profile } from '../../src/main/fill/resolve';
import {
  isIdLabel,
  isSensitiveLabel,
  labelLanguage,
  yourselfReason,
} from '../../src/main/fill/yourself';
import { removeForbidden } from '../../src/main/harness/guards/private-details';
import { mayKeep } from '../../src/main/personal/draft';
import { fullProfile, item } from '../fixtures/forms/common-fields';

// The ID numbers and phones themselves are tested with the ID scan, not here.
const CODES = ['FR', 'MC'] as const;
type Code = (typeof CODES)[number];

const others = fullProfile.filter(
  ({ kind }) => kind !== 'address' && kind !== 'person' && kind !== 'availability',
);
const homes: Record<Code, PersonalItem[]> = {
  FR: [
    item('person', { firstName: 'Camille', lastName: 'Moreau', country: 'FR' }),
    item('availability', { salaryAmount: 48000, salaryPeriod: 'year' }),
    item('address', {
      street: 'rue de Rivoli',
      number: '12 bis',
      unit: 'Bâtiment B, 3e étage',
      city: 'Paris',
      postalCode: '75004',
      country: 'FR',
    }),
  ],
  MC: [
    item('person', { firstName: 'Hugo', lastName: 'Rossi', country: 'MC' }),
    item('availability', { salaryAmount: 54000, salaryPeriod: 'year' }),
    item('address', {
      street: "avenue de l'Hermitage",
      number: '1',
      city: 'Monaco',
      postalCode: '98000',
      country: 'MC',
    }),
  ],
};
const profileOf = (home: Code, jobCountry: string | null = home): Profile => ({
  items: [...others, ...homes[home]],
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
      expect(pack.address).toEqual({ splitNumber: true, registered: false });
      expect(pack.usEqualOpportunity).toBe(false);
      expect(pack.verified).toBe(false);
      expect(pack.sources.length).toBeGreaterThanOrEqual(6);
    }
    expect(packFor('FR')!.resume).toEqual({
      photo: 'common',
      dateOfBirth: 'avoid',
      pageSize: 'A4',
    });
    expect(packFor('MC')!.resume).toEqual({ photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' });
    expect(resumeConventions('FR')).toEqual({ note: true, spots: [] });
    expect(resumeConventions('MC')).toEqual({ note: false, spots: [] });
  });

  it('hold every shared French question once, with labels in each form language', () => {
    for (const code of CODES) {
      const pack = packFor(code)!;
      const ids = pack.sensitiveQuestions.map(({ id }) => id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const { id, labels } of FRENCH_FORM_QUESTIONS)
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
    const only = { FR: COUNTRY_PACKS.FR!, MC: COUNTRY_PACKS.MC! };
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
});

describe('what is left to the person', () => {
  it('the ID numbers and bank details, by their labels', () => {
    const labels: Record<Code, string[]> = {
      FR: [
        'Numéro de sécurité sociale',
        'N° de sécurité sociale',
        'N° SS',
        'NIR',
        'Sécurité sociale',
        'Numéro de carte Vitale',
        "Carte nationale d'identité",
        'CNI',
        'Passeport',
        'Numéro de titre de séjour',
        'Numéro fiscal',
        'Numéro de permis de conduire',
        'NEPH',
        'Identifiant France Travail',
        'SIRET',
        'IBAN',
        'RIB',
        'Coordonnées bancaires',
      ],
      MC: [
        'Matricule CCSS',
        'Matricule CCSS / CAR',
        'Matricule CAR',
        'Numéro de sécurité sociale',
        "Carte d'identité monégasque",
        'Numéro de carte de résident',
        'Passeport',
        'Numéro RCI',
        'IBAN',
      ],
    };
    for (const code of CODES)
      for (const label of labels[code]) {
        expect(yourselfReason(label, 'fr', code), label).toBe('id');
        expect(mayKeep(label, 'X'), label).toBe(false);
      }
  });

  it('the personal questions', () => {
    const shared = [
      'Civilité',
      'Date de naissance',
      'Lieu de naissance',
      'Âge',
      'Nationalité',
      'Situation familiale',
      "Nombre d'enfants",
      'Titre de séjour',
      'Photo',
      'Casier judiciaire',
    ];
    const own: Record<Code, string[]> = {
      FR: [
        "Bénéficiez-vous d'une RQTH ?",
        'Reconnaissance travailleur handicapé',
        'Taille et poids',
        'Taille',
        'Propriétaire ou locataire',
        "Date d'entrée en France",
        'Mutuelle',
        'Bénéficiaire du RSA',
        'JDC',
        'Mandat syndical',
      ],
      MC: [
        'Rang de priorité',
        "Priorité d'embauche",
        'Êtes-vous monégasque ?',
        'Carte de résident',
      ],
    };
    for (const code of CODES)
      for (const label of [...shared, ...own[code]])
        expect(yourselfReason(label, 'fr', code), `${code} ${label}`).toBe('sensitive');
  });

  it('but not ordinary questions beside them', () => {
    for (const code of CODES)
      for (const label of [
        "Taille de l'entreprise",
        "Taille de l'équipe encadrée",
        'Expérience en mutuelle',
        'Avez-vous le permis de conduire ?',
        'Niveau de français',
        'Priorité',
      ])
        expect(yourselfReason(label, 'fr', code), label).toBeNull();
    expect(yourselfReason('Do you have experience with RSA encryption?', 'en', 'US')).toBeNull();
  });

  it('keeps a resume line about the work of the social security or a mutuelle', () => {
    for (const line of [
      'Chargée de clientèle, Sécurité sociale, 2012-2015',
      'Développement de la Carte Vitale, 2015-2018',
      'Mutuelle : conseillère, 2019',
      'Référente handicap, 2018-2021',
      'Comptable, CCSS, 2012-2016',
    ])
      expect(removeForbidden(`Camille Moreau\n${line}\nParis`), line).toContain(line);
  });
});

describe('the address', () => {
  it('is asked as each country writes it', () => {
    for (const code of CODES) {
      const { rows, required } = addressLayout(code);
      expect(rows.flat()).toEqual(expect.arrayContaining(['street', 'postalCode', 'city']));
      expect(rows.flat()).not.toContain('region');
      expect(required).toEqual(expect.arrayContaining(['street', 'city']));
    }
  });

  it('is one line with the number first', () => {
    const line = (code: Code) =>
      addressLine(
        homes[code].find(({ kind }) => kind === 'address')!.data as Parameters<
          typeof addressLine
        >[0],
      );
    expect(line('FR')).toContain('12 bis rue de Rivoli');
    expect(line('MC')).toContain("1 avenue de l'Hermitage");
  });

  it('fills a French form in one field or in parts', () => {
    const on = profileOf('FR');
    expect(fill('N° et nom de la rue', on)).toBe('12 bis rue de Rivoli');
    expect(fill('N° de voie', on)).toBe('12 bis');
    expect(fill('Nom de la voie', on)).toBe('rue de Rivoli');
    expect(fill("Complément d'adresse", on)).toBe('Bâtiment B, 3e étage');
    expect(fill('Code postal', on)).toBe('75004');
    expect(fill('Ville', on)).toBe('Paris');
    expect(fill('Commune', on)).toBe('Paris');
    expect(fill('Pays', on)).toBe('France');
  });

  it('fills a Monegasque form', () => {
    const on = profileOf('MC');
    expect(fill('Adresse', on)).toBe("1 avenue de l'Hermitage");
    expect(fill('Code postal', on)).toBe('98000');
    expect(fill('Ville', on)).toBe('Monaco');
    const options = ['France', 'Italie', 'Monaco'];
    expect(fill({ label: 'Pays', type: 'select', options }, on)).toBe('Monaco');
  });

  it('asks what Your details keep no part for, and lets no model place it', () => {
    for (const code of CODES)
      for (const label of [
        'Département',
        'Departement de résidence',
        'Région',
        'Province',
        'Ville ou région',
        'Arrondissement',
        'Quartier',
        'Lieu-dit',
        'Cedex',
        'BP',
        'Boîte postale',
        'Type de voie',
        'Indicatif',
        'Bâtiment',
        'Étage',
        'Code postal et ville',
        'Téléphone fixe',
        'Téléphone professionnel',
        'Autre téléphone',
      ]) {
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe('ask');
        expect(mayPlace(label, labelLanguage(label, 'fr', code), code), label).toBe(false);
      }
  });

  it('leaves "Canton", "Région" and "Code postal et ville" elsewhere as they were', () => {
    const swiss: Profile = {
      ...profileOf('FR', 'CH'),
      items: [
        ...others,
        item('person', { firstName: 'Léa', lastName: 'Favre', country: 'CH' }),
        item('address', { street: 'Rue 1', city: 'Lausanne', region: 'Vaud', country: 'CH' }),
      ],
    };
    expect(fill('Canton', swiss)).toBe('Vaud');
    expect(fill('Région', swiss)).toBe('Vaud');
    expect(fill('Téléphone fixe', profileOf('FR', 'CH'))).not.toBe('ask');
  });
});

describe('names and pay', () => {
  it('fills Nom, Prénom and the pay wanted', () => {
    for (const code of CODES) {
      const on = profileOf(code);
      expect(fill('Nom', on)).toBe(code === 'FR' ? 'Moreau' : 'Rossi');
      expect(fill('Prénom', on)).toBe(code === 'FR' ? 'Camille' : 'Hugo');
      for (const label of ['Prétentions salariales', 'Salaire brut annuel souhaité'])
        expect(fill(label, on), label).toBe(code === 'FR' ? '48000' : '54000');
    }
  });

  it('asks the pay now or before, and pay that may be either', () => {
    for (const code of CODES)
      for (const label of [
        'Salaire actuel',
        'Dernier salaire',
        'Rémunération précédente',
        'Salaire',
        'Rémunération brute annuelle',
      ]) {
        expect(fill(label, profileOf(code)), label).toBe('ask');
        expect(mayPlace(label, 'fr', code), label).toBe(false);
      }
    expect(fill('Salaire', profileOf('FR', 'CH'))).toBe('48000');
  });

  it('reads a French label on a form for a job posted in English', () => {
    const on = { ...profileOf('FR'), language: 'en' as const };
    expect(fill('Prénom', on)).toBe('Camille');
    expect(fill('Ville', on)).toBe('Paris');
    expect(fill('First name', on)).toBe('Camille');
    expect(yourselfReason('Nationalité', 'en', 'FR')).toBe('sensitive');
  });
});
