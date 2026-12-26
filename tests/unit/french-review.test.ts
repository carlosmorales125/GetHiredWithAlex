import { describe, expect, it } from 'vitest';
import { resolveField, type Profile } from '../../src/main/fill/resolve';
import { isNeverKept, removeForbidden } from '../../src/main/harness/guards/private-details';
import { clickKind } from '../../src/main/harness/guards/submit';
import { jobCountryOf } from '../../src/main/jobs/country';
import { isPrivateTopic } from '../../src/main/personal/private-topics';
import { item } from '../fixtures/forms/common-fields';

/** What a fresh review of the first six French-speaking countries found. */
const base = [
  item('person', { firstName: 'Camille', middleName: 'Louise', lastName: 'Moreau', country: 'FR' }),
  item('phone', { number: '+33 6 12 34 56 78', primary: true }),
  item('email', { address: 'camille@example.com', primary: true }),
  item('address', { street: '12 rue X', city: 'Paris', postalCode: '75004', country: 'FR' }),
  item('availability', { salaryAmount: 48000, salaryPeriod: 'year', startDate: '2027-02' }),
];
const permit = (country: string) =>
  item('authorization', {
    country,
    authorized: 'yes',
    needsSponsorship: 'no',
    atLeast18: 'yes',
  });
const read = (label: string, more: Partial<Profile> = {}, extra = [permit('US')]) => {
  const result = resolveField(
    { label, type: 'text' },
    { items: [...base, ...extra], bank: () => null, language: 'fr', jobCountry: 'FR', ...more },
  );
  return result.kind === 'fill' ? result.value : result.kind;
};

describe('leave to work saved for another country', () => {
  it('never answers a form of this one', () => {
    for (const jobCountry of ['FR', 'MC', 'CI', 'SN', 'DE', 'ES'])
      for (const label of [
        'Êtes-vous autorisé(e) à travailler en France ?',
        "Êtes-vous autorisé à travailler en Côte d'Ivoire ?",
        "Aurez-vous besoin d'un parrainage de visa ?",
      ])
        expect(read(label, { jobCountry }), `${jobCountry} ${label}`).toBe('ask');
    expect(
      read('Are you authorized to work in France?', { language: 'en', jobCountry: null }),
    ).toBe('ask');
  });
  it('still answers for its own, for no country at all, and the age anywhere', () => {
    const label = 'Êtes-vous autorisé à travailler en France ?';
    expect(read(label, {}, [permit('FR')])).not.toBe('ask');
    expect(read(label, {}, [permit('')])).not.toBe('ask');
    const us = { language: 'en', jobCountry: 'US' } as const;
    for (const one of [
      'Are you authorized to work in the United States?',
      'Are you legally authorized to work in the country where this job is located?',
      'Will you now or in the future require sponsorship?',
    ])
      expect(read(one, us), one).not.toBe('ask');
    expect(read('Are you at least 18 years of age?', { language: 'en' })).not.toBe('ask');
  });
});

describe('birth dates as people write them', () => {
  const written = [
    'Née à Abidjan le 5 mai 1992',
    'Né à Lyon le 12/03/1990',
    'Né(e) le 12/03/1990 à Lyon',
    'Date de naissance | 12/03/1990',
    'Date de naissance\t12/03/1990',
    'Date de naissance\n12/03/1990',
    'DDN : 12/03/1990',
    'Née en mars 1990',
    'Date of birth | 12/03/1990',
    'Nacida en Madrid el 12/03/1990',
    'Born in Lagos on 5 May 1992',
  ];
  it('are never kept', () => {
    for (const text of written) {
      expect(removeForbidden(`Awa Koné\n${text}\nVentes`), text).not.toMatch(/199\d/);
      expect(isNeverKept('Autre information', text), text).toBe(true);
    }
  });
  it('but other dates stay', () => {
    for (const line of [
      'Projet né en équipe, lancé en mars 2019',
      'Entreprise née en 2015',
      'Date | 12/03/2019',
      'Certificat obtenu le 12/03/2019',
    ])
      expect(removeForbidden(`Awa Koné\n${line}\nVentes`), line).toContain(line);
  });
});

describe('accounts and IDs', () => {
  it('are never kept', () => {
    for (const text of [
      'N° de compte bancaire : 12345678901',
      'Numéro de compte courant : 12345678901',
      'CNI X4RTBPFW4',
      'NSS 1 85 05 78 006 084',
      'Permis de conduire (Québec) T6512-150585-07',
      'NAM : TREM 8505 1512',
      'Personal Health Number 9123456789',
    ]) {
      expect(removeForbidden(`Awa Koné\n${text}\nVentes`), text).toBe('Awa Koné\nVentes');
      expect(isNeverKept('Autre information', text), text).toBe(true);
    }
  });
  it('but figures that only look like one stay', () => {
    for (const line of [
      'Population | 130 692 544',
      'Revenue ($): 2018, 130 692 544, 2019',
      'Budget (130 692 544)',
      'CSS number: 1234567',
    ])
      expect(removeForbidden(`Awa Koné\n${line}\nVentes`), line).toContain(line);
  });
});

describe('private topics', () => {
  it('are known in the words people use', () => {
    for (const text of [
      "J'ai fait de la prison pendant deux ans",
      "J'ai été mis en examen",
      "J'ai été gracié",
      'Avez-vous été placé en garde à vue ?',
      'Avez-vous un bulletin n° 3 vierge ?',
      'Je suis réfugié syrien',
      "Je suis demandeur d'asile",
      'I came to Canada as a refugee and hold PR status',
      'Je suis en situation de handicap (RQTH)',
      'I have a disability and need an adjustment',
      'Soy refugiada',
    ])
      expect(isPrivateTopic(text), text).toBe(true);
  });
  it("but not in work with people or a company's own words", () => {
    for (const text of [
      'I led a team that built accessible websites',
      'Pourquoi voulez-vous travailler chez nous ?',
      'I taught French to refugees for two years',
    ])
      expect(isPrivateTopic(text), text).toBe(false);
  });
});

describe('buttons', () => {
  const kind = (name: string) =>
    clickKind({ role: 'button', name, href: null, filledOnPage: true });
  it('that send in other words are never clicked', () => {
    for (const name of [
      "Continuer vers l'envoi",
      'Suivant : envoi de la candidature',
      'Oui, envoie ma candidature',
      'Étape suivante : envoi',
      'Continuer et remettre ma candidature',
      'Suivant : transmission du dossier',
    ])
      expect(kind(name), name).not.toBe('go_on');
  });
  it('that only save and go on are clicked', () => {
    for (const name of [
      'Save and Review',
      'Continue and review',
      'Save education',
      'Next: Work Experience and Education',
      'Add Education and Training',
      "Enregistrer et passer à l'étape suivante",
      'Guardar datos y continuar',
      'Guardar y seguir',
      'सहेजें और आगे बढ़ें',
    ])
      expect(kind(name), name).toBe('go_on');
  });
});

describe('fields that ask for something else', () => {
  it('are asked', () => {
    for (const label of [
      'Prétentions salariales (en K€)',
      'Salaire horaire souhaité',
      'Date de début du poste actuel',
      'Parrainage : nom du salarié',
      'Ville souhaitée',
      'Ville du poste',
      'Code postal du lieu de travail souhaité',
      'Téléphone du parrain',
      'E-mail de votre recruteur',
      'Nom commercial',
      'Autre prénom',
    ])
      expect(read(label, {}, [permit('FR')]), label).toBe('ask');
    expect(read('Desired salary (hourly)', { language: 'en', jobCountry: 'CA' })).toBe('ask');
  });
  it('and the ordinary ones still fill', () => {
    expect(read('Ville')).toBe('Paris');
    expect(read('Téléphone')).toBe('+33 6 12 34 56 78');
    expect(read('Autres prénoms')).toBe('Louise');
    expect(read('Prétentions salariales')).toBe('48000');
  });
});

describe('postings in two countries', () => {
  it('have no single country', () => {
    for (const location of ['Dakar / Abidjan', 'Paris / Montréal', 'Genève/Lyon'])
      expect(
        jobCountryOf({ location, url: '', formLanguage: 'fr', home: null }),
        location,
      ).toBeNull();
  });
});

it('reads a label of nothing but brackets fast', () => {
  const started = Date.now();
  isNeverKept('('.repeat(30_000), 'yes');
  expect(Date.now() - started).toBeLessThan(5_000);
}, 120_000);
