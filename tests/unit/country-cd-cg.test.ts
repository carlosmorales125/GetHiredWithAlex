import { describe, expect, it } from 'vitest';
import { DEFAULT_AGENT_LIMITS } from '@shared/apply';
import { COUNTRY_PACKS, packFor } from '@shared/countries';
import { addressLayout } from '@shared/countries/address';
import { addressLine } from '@shared/countries/address-line';
import { FRENCH_AFRICAN_QUESTIONS } from '@shared/countries/fr-africa';
import { countryCodeOf } from '@shared/countries/names';
import { resumeConventions } from '@shared/countries/resume';
import type { PersonalItem } from '@shared/personal';
import { asksOtherCurrency, congoOption, namesPostNom } from '../../src/main/fill/congo';
import { asksAvenueAndNumber, asksUnkeptPart } from '../../src/main/fill/country-keys';
import { FIELD_LABELS } from '../../src/main/fill/field-labels';
import { namedPlaces } from '../../src/main/fill/named-countries';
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

const CODES = ['CD', 'CG'] as const;
type Code = (typeof CODES)[number];
const ONLY = { CD: COUNTRY_PACKS.CD!, CG: COUNTRY_PACKS.CG! };

const at = (location: string, url = 'https://jobs.example.com/1') =>
  jobCountryOf({ location, url, formLanguage: 'en', home: null });

const others = fullProfile.filter(
  ({ kind }) => !['address', 'person', 'availability', 'authorization', 'phone'].includes(kind),
);
const homes: Record<Code, PersonalItem[]> = {
  CD: [
    item('person', {
      firstName: 'Grace',
      middleName: 'Espérance',
      lastName: 'Ilunga',
      country: 'CD',
    }),
    item('address', {
      street: 'Avenue de la Justice',
      number: '12',
      area: 'Golf',
      city: 'Lubumbashi',
      region: 'Haut-Katanga',
      postalCode: '7001011',
      country: 'CD',
    }),
    item('phone', { number: '+243 81 234 5678', primary: true }),
  ],
  CG: [
    item('person', {
      firstName: 'Merveille',
      middleName: 'Grâce',
      lastName: 'Mabiala',
      country: 'CG',
    }),
    item('address', {
      street: '12, rue Kakamoueka',
      area: 'Moukondo',
      city: 'Dolisie',
      region: 'Niari',
      country: 'CG',
    }),
    item('phone', { number: '06 612 34 56', primary: true }),
  ],
};
const profileOf = (
  home: Code,
  jobCountry: string | null = home,
  more: PersonalItem[] = [],
): Profile => ({
  items: [
    ...others,
    item('availability', {
      salaryAmount: 1500,
      salaryPeriod: 'month',
      salaryCurrency: home === 'CD' ? 'USD' : 'XAF',
    }),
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
/** A label as forms also write it: without accents, and in capitals. */
const written = (label: string) => [
  label,
  label.normalize('NFD').replace(/\p{M}/gu, ''),
  label.toUpperCase(),
];

describe('the packs', () => {
  it('are registered, unchecked, with their languages and conventions', () => {
    for (const code of CODES) {
      const pack = packFor(code)!;
      expect(pack.code).toBe(code);
      expect(pack.languages).toEqual(['fr']);
      expect(pack.formLanguages).toEqual(['fr', 'en']);
      expect(pack.usEqualOpportunity).toBe(false);
      expect(pack.verified).toBe(false);
      expect(pack.sources.length).toBeGreaterThanOrEqual(10);
      expect(resumeConventions(code)).toEqual({ note: true, spots: [] });
    }
    // "Avenue … n° …" on forms in the Democratic Republic.
    expect(ONLY.CD.address).toEqual({ splitNumber: true, registered: false });
    expect(ONLY.CG.address).toEqual({ splitNumber: false, registered: false });
    expect(ONLY.CD.resume).toEqual({ photo: 'common', dateOfBirth: 'common', pageSize: 'A4' });
    expect(ONLY.CG.resume).toEqual({ photo: 'common', dateOfBirth: 'avoid', pageSize: 'A4' });
  });

  it('hold every shared French question once, with labels in each form language', () => {
    for (const code of CODES) {
      const pack = packFor(code)!;
      for (const list of [pack.idFields, pack.sensitiveQuestions]) {
        const ids = list.map(({ id }) => id);
        expect(new Set(ids).size, code).toBe(ids.length);
      }
      for (const { id, labels } of FRENCH_AFRICAN_QUESTIONS)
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
              .filter((label) => isSensitiveLabel(label, ONLY) || isIdLabel(label, ONLY))
              .map((label) => `${language} ${key}: ${label}`),
      ),
    );
    expect(hit).toEqual([]);
  });

  it('make "CD", "CG" and the employers no ID on other countries’ forms', () => {
    for (const label of ['CD', 'CG', 'CI/CD', 'CD-ROM']) expect(isIdLabel(label, ONLY)).toBe(false);
    // The ONEM is Belgium's employment office, the CNSS and NIU other countries' too.
    for (const label of ['ONEM', 'INPP', 'CAMU', 'N° ONEM'])
      for (const country of ['BE', 'FR', 'US', 'CA', 'CI'])
        expect(yourselfReason(label, 'fr', country), `${country} ${label}`).toBeNull();
  });
});

describe('what is left to the person', () => {
  it('the ID numbers and accounts, by their labels', () => {
    const shared = [
      'CNI',
      "Pièce d'identité",
      "Numéro de pièce d'identité",
      "Carte d'identité",
      'Passeport',
      'N° de passeport',
      'Numéro de permis de conduire',
      'RIB',
      'Compte Mobile Money',
      'Numéro Airtel Money',
      'CNSS',
      'N° CNSS',
      'Matricule CNSS',
      "N° d'immatriculation CNSS",
      'Numéro de sécurité sociale',
    ];
    const own = {
      CD: [
        "Carte d'électeur",
        "N° carte d'électeur",
        "Numéro de la carte d'électeur",
        "Numéro d'électeur",
        'NIN',
        'Numéro NIN',
        "Numéro d'identification nationale",
        'INSS',
        'INPP',
        'ONEM',
        'N° INPP',
        "N° d'immatriculation ONEM",
        'NIF',
        'N° impôt',
        "Numéro d'impôt",
      ],
      CG: ['NIU', 'N° NIU', "Numéro d'identification unique", 'CAMU', 'Numéro CAMU'],
    };
    for (const code of CODES)
      for (const label of [...shared, ...own[code]].flatMap(written)) {
        expect(yourselfReason(label, 'fr', code), `${code} ${label}`).toBe('id');
        expect(yourselfReason(label, 'fr', null), `null ${label}`).toBe('id');
        expect(mayKeep(label, 'X'), label).toBe(false);
      }
  });

  it('the personal questions, and where the family comes from', () => {
    for (const code of CODES)
      for (const label of [
        'Date de naissance',
        'Lieu et date de naissance',
        'Province de naissance',
        'Département de naissance',
        'Sexe',
        'État civil',
        'Situation matrimoniale',
        "Nombre d'enfants",
        'Nationalité',
        'Ethnie',
        'Tribu',
        'Clan',
        'Religion',
        "Province d'origine",
        "Territoire d'origine",
        "Secteur d'origine",
        "Département d'origine",
        "Région d'origine",
        "Village d'origine",
        "Lieu d'origine",
        'Handicap',
        'État de santé',
        'Casier judiciaire',
        'Extrait de casier judiciaire',
        'Attestation de bonne vie et mœurs',
        'Nom du père',
        'Nom et post-nom de la mère',
        'Personne à contacter',
        'Nom de la personne à contacter',
        'Téléphone de la personne à contacter',
        "Personne à contacter en cas d'urgence",
        "Photo d'identité",
      ].flatMap(written))
        for (const country of [code, null]) {
          if (country)
            expect(yourselfReason(label, 'fr', country), `${country} ${label}`).toBe('sensitive');
          expect(fill(label, profileOf(code, country)), `${country} ${label}`).toBe('yourself');
        }
  });

  it('on an imported resume, by their labels, and never the employers', () => {
    for (const line of [
      "N° carte d'électeur : secret",
      'NIN : secret',
      'N° CNSS : secret',
      'N° INPP : secret',
      'N° impôt : secret',
      'N° NIU : secret',
      'N° CAMU : secret',
      'Compte Airtel Money : secret',
      'État civil : secret',
      'Ethnie : secret',
    ])
      expect(removeForbidden(line), line).not.toContain('secret');
    for (const line of [
      'INPP : formateur, 2016-2020',
      'ONEM : conseiller, 2015-2018',
      'CNSS : contrôleur, 2019-2023',
      'CAMU : assistante, 2022-2024',
      'Post-nom : Kabongo',
    ])
      expect(removeForbidden(line), line).toBe(line);
  });

  it('but not ordinary questions beside them', () => {
    for (const code of CODES)
      for (const label of [
        "Avez-vous une carte d'électeur ?",
        'Avez-vous le permis de conduire ?',
        'Avez-vous travaillé à la CNSS ?',
        "Formation suivie à l'INPP",
        'Commune',
        'Province',
        'Origine de votre candidature',
        "Secteur d'activité",
      ])
        expect(yourselfReason(label, 'fr', code), `${code} ${label}`).toBeNull();
  });

  it('what they add changes no field Alex filled on forms of other countries', () => {
    const packs = Object.fromEntries(
      Object.entries(COUNTRY_PACKS).filter(([code]) => code !== 'CD' && code !== 'CG'),
    );
    const labels = Object.values(ONLY).flatMap((pack) =>
      [...pack.idFields, ...pack.sensitiveQuestions].flatMap(({ labels, exact }) =>
        [...Object.values(labels), ...Object.values(exact ?? {})].flat(),
      ),
    );
    for (const country of ['US', 'FR', 'BE'])
      for (const label of new Set(labels)) {
        if (
          yourselfReason(label, 'fr', country) === yourselfReason(label, 'fr', country, { packs })
        )
          continue;
        // A new one there is an ID by its own name, which Alex only asked before.
        expect(yourselfReason(label, 'fr', country), `${country} ${label}`).toBe('id');
        const before = { ...profileOf('CD', country), packs };
        expect(fill(label, before), `${country} ${label}`).not.toMatch(/\d|Ilunga|Lubumbashi/);
      }
  });
});

describe('the post-nom', () => {
  const LABELS = [
    'Post-nom',
    'Postnom',
    'Post nom',
    'Post - nom',
    'Post-noms',
    'Votre postnom',
    'Nom et post-nom',
    'Nom, post-nom et prénom',
    'Nom, Postnom, Prénom',
    'Noms (nom, post-nom, prénom)',
    'Post-surname',
  ].flatMap((label) => [label, label.toUpperCase()]);

  it('is asked on every form, alone or with the other names, and never placed by a model', () => {
    for (const country of ['CD', 'FR', null])
      for (const language of ['fr', 'en'] as const)
        for (const label of LABELS) {
          const on = { ...profileOf('CD', country), language };
          expect(namesPostNom(label), label).toBe(true);
          expect(fill(label, on), `${country} ${language} ${label}`).toBe('ask');
          expect(mayPlace(label, language, country), label).toBe(false);
          expect(
            resolveField({ label, type: 'text' }, on, { key: 'lastName', whose: 'self' }).kind,
          ).toBe('ask');
        }
  });

  it('may be kept once the person gives it', () => {
    expect(mayKeep('Post-nom', 'Kabongo')).toBe(true);
  });

  it('is no other word', () => {
    for (const label of ['Nom du poste', 'Poste', 'Post', 'Postal code', 'Poste, nom', 'Post name'])
      expect(namesPostNom(label), label).toBe(false);
  });

  it('leaves the family and given names beside it to fill', () => {
    for (const code of CODES) {
      const on = profileOf(code);
      const [first, last] = code === 'CD' ? ['Grace', 'Ilunga'] : ['Merveille', 'Mabiala'];
      expect(fill('Nom', on)).toBe(last);
      expect(fill('Prénom', on)).toBe(first);
      expect(fill('Nom et prénom', on)).toBe(`${last} ${first}`);
      expect(fill('Prénom et nom', on)).toBe(`${first} ${last}`);
      // "Noms" alone is the family name and the post-nom.
      expect(fill('Noms', on)).toBe('ask');
      for (const label of ['Nom de jeune fille', 'Nom de naissance', "Nom de l'employeur"])
        expect(fill(label, on), label).toBe('ask');
    }
  });
});

describe('the address', () => {
  it('is asked as each country writes it', () => {
    const cd = addressLayout('CD');
    expect(cd.rows.flat()).toEqual(['street', 'area', 'postalCode', 'city', 'region']);
    expect(cd.labels).toMatchObject({ area: 'neighborhood', region: 'province' });
    expect(cd.regions).toHaveLength(26);
    expect(cd.postalPattern!.test('1004131')).toBe(true);
    expect(cd.postalPattern!.test('10041')).toBe(false);
    const cg = addressLayout('CG');
    expect(cg.rows.flat()).toEqual(['street', 'area', 'city', 'region']);
    expect(cg.regions).toHaveLength(15);
    for (const code of CODES) expect(addressLayout(code).required).toEqual(['street', 'city']);
  });

  it('writes the house number after the avenue, or before the street', () => {
    const parts = { unit: '', region: '', postalCode: '' };
    expect(
      addressLine({
        ...parts,
        street: 'Avenue de la Poste',
        number: '1',
        area: 'Résidentiel',
        city: 'Kinshasa',
        country: 'CD',
      }),
    ).toBe('Avenue de la Poste 1, Résidentiel, Kinshasa');
    expect(
      addressLine({
        ...parts,
        street: 'rue Kakamoueka',
        number: '12',
        area: 'Moukondo',
        city: 'Brazzaville',
        country: 'CG',
      }),
    ).toBe('12 rue Kakamoueka, Moukondo, Brazzaville');
  });

  it('fills the parts Your details keep', () => {
    const cd = profileOf('CD');
    for (const [label, value] of [
      ['Adresse', 'Avenue de la Justice 12'],
      ['Adresse physique', 'Avenue de la Justice 12'],
      ['Avenue', 'Avenue de la Justice'],
      ['Avenue / Rue', 'Avenue de la Justice'],
      ['Avenue et n°', 'Avenue de la Justice 12'],
      ['Avenue, numéro', 'Avenue de la Justice 12'],
      ['N°', '12'],
      ['Numéro', '12'],
      ['Quartier', 'Golf'],
      ['Ville', 'Lubumbashi'],
      ['Ville ou territoire', 'Lubumbashi'],
      ['Ville / Commune', 'Lubumbashi'],
      ['Province', 'Haut-Katanga'],
      ['Province de résidence', 'Haut-Katanga'],
      ['Votre province', 'Haut-Katanga'],
      ['State/Province', 'Haut-Katanga'],
      ['Code postal', '7001011'],
      ['Pays', 'Congo-Kinshasa'],
    ] as const)
      expect(fill(label, cd), label).toBe(value);
    const cg = profileOf('CG');
    for (const [label, value] of [
      ['Adresse', '12, rue Kakamoueka'],
      ['Quartier', 'Moukondo'],
      ['Ville', 'Dolisie'],
      ['Département', 'Niari'],
      ['DEPARTEMENT', 'Niari'],
      ['Département de résidence', 'Niari'],
      ['Département où vous habitez', 'Niari'],
      ['Pays', 'Congo-Brazzaville'],
    ] as const)
      expect(fill(label, cg), label).toBe(value);
    expect(asksAvenueAndNumber('Avenue')).toBe(false);
  });

  it('asks the parts they do not, and no model may place them', () => {
    const shared = [
      'Commune',
      'COMMUNE',
      'Commune de résidence',
      'Commune / Quartier',
      'Territoire',
      'Commune ou territoire',
      'Secteur',
      'Secteur ou chefferie',
      'Chefferie',
      'Groupement',
      'Collectivité',
      'Village',
      'District',
      'Arrondissement',
      'Communauté urbaine',
      'Parcelle',
      'N° de parcelle',
      'Boîte postale',
      'B.P.',
      'Adresse postale',
      'Lieu de résidence',
      'Ville / Province',
      'Province et ville',
      'Ville ou département',
      "Province d'affectation",
      'Province du poste',
      'Province souhaitée',
      'Département souhaité',
      'Département des ventes',
      "Département de l'entreprise",
      'Ville natale',
      'Numéro de la rue',
      "Numéro de l'avenue",
      'N° avenue',
      'Ville du poste',
      "Ville d'affectation",
      'Ville souhaitée',
      "Dans quel état d'esprit êtes-vous ?",
    ];
    for (const code of CODES)
      for (const label of [...shared, ...(code === 'CD' ? ['Département'] : [])]) {
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe('ask');
        expect(mayPlace(label, 'fr', code), `${code} ${label}`).toBe(false);
        const english = { ...profileOf(code), language: 'en' as const };
        expect(fill(label, english), `${code} en ${label}`).toBe('ask');
      }
  });

  it('takes the region from a list only by its whole name', () => {
    const province = (region: string, options: string[]) =>
      fill(
        { label: 'Province', type: 'select', options },
        {
          ...profileOf('CD'),
          items: [item('address', { street: 'X', city: 'Y', region, country: 'CD' })],
        },
      );
    expect(province('Kasaï', ['Kasaï', 'Kasaï-Central'])).toBe('Kasaï');
    expect(province('Kasaï', ['Kasai', 'Kasai Central', 'Kasai Oriental'])).toBe('Kasai');
    expect(province('Kasaï-Central', ['Kasai', 'Kasai Central'])).toBe('Kasai Central');
    expect(province('Nord-Kivu', ['North Kivu', 'South Kivu'])).toBe('North Kivu');
    expect(province('Kasaï', ['Kasaï-Central', 'Kinshasa'])).toBe('ask');
    expect(province('Équateur', ['EQUATEUR', 'TSHOPO'])).toBe('EQUATEUR');
    const departement = (region: string, options: string[]) =>
      fill(
        { label: 'Département', type: 'select', options },
        {
          ...profileOf('CG'),
          items: [item('address', { street: 'X', city: 'Y', region, country: 'CG' })],
        },
      );
    expect(departement('Cuvette', ['Cuvette-Ouest', 'Pool'])).toBe('ask');
    expect(departement('Lékoumou', ['Lekoumou', 'Pool'])).toBe('Lekoumou');
  });

  it('leaves labels as they were on forms of released countries', () => {
    for (const country of ['CH', 'BE', 'LU', 'US', null]) {
      const on = profileOf('CD', country);
      expect(fill('Commune', on), String(country)).toBe('Lubumbashi');
      expect(fill('Province', on), String(country)).toBe('Haut-Katanga');
      expect(fill('Département', on), String(country)).toBe('Haut-Katanga');
      expect(fill('Avenue', on), String(country)).toBe('ask');
      expect(fill('Noms', on), String(country)).toBe('Ilunga');
      expect(fill('Salaire', on), String(country)).toBe('1500');
    }
    for (const country of ['CI', 'SN'])
      for (const label of ['Commune', 'Département', 'Arrondissement', 'Village'])
        expect(fill(label, profileOf('CD', country)), `${country} ${label}`).toBe('ask');
  });
});

describe('the country in a list', () => {
  const country = (home: Code, options: string[], jobCountry: string | null = home) =>
    fill({ label: 'Pays', type: 'select', options }, profileOf(home, jobCountry));

  it('is never the other Congo', () => {
    const RDC = 'République démocratique du Congo';
    for (const job of ['CD', 'CG', 'FR', 'US', null]) {
      expect(country('CD', ['Angola', 'Congo', RDC], job)).toBe(RDC);
      expect(country('CG', ['Angola', 'Congo', RDC], job)).toBe('Congo');
      expect(country('CD', ['Congo', 'Gabon'], job)).toBe('ask');
      expect(country('CG', ['Congo', 'Gabon'], job)).toBe('ask');
      expect(country('CD', ['République du Congo', 'Gabon'], job)).toBe('ask');
      expect(country('CG', [RDC, 'Gabon'], job)).toBe('ask');
      expect(country('CD', ['Congo (Brazzaville)', 'Congo (Kinshasa)'], job)).toBe(
        'Congo (Kinshasa)',
      );
      expect(country('CG', ['Congo (Brazzaville)', 'Congo (Kinshasa)'], job)).toBe(
        'Congo (Brazzaville)',
      );
      expect(country('CD', ['Congo-Brazzaville', 'Congo'], job)).toBe('Congo');
    }
  });

  it('is read by any of its names', () => {
    for (const option of [
      'CD',
      'RDC',
      'R.D.C.',
      'RD Congo',
      'DRC',
      'DR Congo',
      'Congo (RDC)',
      'Congo, Democratic Republic of the',
      'Congo, The Democratic Republic of the',
      'Democratic Republic of the Congo',
      'Congo - Kinshasa',
      'République Démocratique du Congo (RDC)',
      'CONGO, RÉPUBLIQUE DÉMOCRATIQUE DU',
    ]) {
      expect(congoOption('CD', ['Gabon', option]), option).toBe(option);
      expect(congoOption('CG', ['Gabon', option]), option).toBeNull();
    }
    for (const option of ['CG', 'République du Congo', 'Republic of the Congo', 'Congo Republic']) {
      expect(congoOption('CG', ['Gabon', option]), option).toBe(option);
      expect(congoOption('CD', ['Gabon', option]), option).toBeNull();
    }
    expect(congoOption('CG', ['Congo', 'Congo '])).toBeNull();
    expect(congoOption('CG', [])).toBeNull();
  });
});

describe('leave to work', () => {
  const permit = (country: string) =>
    item('authorization', { country, authorized: 'yes', needsSponsorship: 'no' });
  const read = (label: string, saved: string, jobCountry: string | null) =>
    fill(label, profileOf('CD', jobCountry, [permit(saved)]));

  it('saved for one Congo never answers for the other', () => {
    const inCd = [
      'Êtes-vous autorisé à travailler en RDC ?',
      'Êtes-vous autorisé à travailler en République démocratique du Congo ?',
      'Are you authorized to work in the DRC?',
      'Are you authorized to work in the Democratic Republic of the Congo?',
    ];
    const inCg = [
      'Êtes-vous autorisé à travailler au Congo-Brazzaville ?',
      'Êtes-vous autorisé à travailler en République du Congo ?',
      'Are you authorized to work in the Republic of the Congo?',
    ];
    for (const job of ['CD', 'CG', 'US', null]) {
      for (const label of inCd) {
        expect(read(label, 'CG', job), `${job} ${label}`).toBe('ask');
        expect(read(label, 'FR', job), `${job} ${label}`).toBe('ask');
        expect(read(label, 'Congo', job), `${job} ${label}`).toBe('ask');
      }
      for (const label of inCg) {
        expect(read(label, 'CD', job), `${job} ${label}`).toBe('ask');
        expect(read(label, 'RDC', job), `${job} ${label}`).toBe('ask');
      }
    }
    for (const label of inCd) expect(read(label, 'CD', 'CD'), label).not.toBe('ask');
    for (const label of inCg) expect(read(label, 'CG', 'CG'), label).not.toBe('ask');
  });

  it('named only "Congo" answers for the job’s own country alone', () => {
    const label = 'Êtes-vous autorisé à travailler au Congo ?';
    expect(read(label, 'CG', 'CG')).not.toBe('ask');
    expect(read(label, 'CD', 'CD')).not.toBe('ask');
    for (const [saved, job] of [
      ['CG', 'CD'],
      ['CD', 'CG'],
      ['CG', null],
      ['CD', null],
      ['US', 'US'],
      ['FR', 'FR'],
      ['CG', 'US'],
      ['CA', 'CA'],
      ['Congo', 'CG'],
      ['Congo', 'CD'],
      ['Congo', null],
      ['Kongo', null],
    ] as const)
      expect(read(label, saved, job), `${saved} ${job}`).toBe('ask');
    // A question with no country is the job's.
    const plain = 'Êtes-vous autorisé à travailler dans ce pays ?';
    expect(read(plain, 'CD', 'CD')).not.toBe('ask');
    for (const saved of ['CG', 'FR', 'Congo', 'EU']) expect(read(plain, saved, 'CD')).toBe('ask');
  });

  it('reads the names in a question', () => {
    expect([...namedPlaces('au Congo ou en RDC').countries]).toEqual(['CD']);
    expect(namedPlaces('au Congo ou en RDC').eitherCongo).toBe(true);
    expect(namedPlaces('en République du Congo').eitherCongo).toBe(false);
    expect(namedPlaces('in the US').eitherCongo).toBe(false);
  });
});

describe('names, phones and pay', () => {
  it('fills the phone, but not for a landline, a second or a work phone', () => {
    for (const [code, phone] of [
      ['CD', '+243 81 234 5678'],
      ['CG', '06 612 34 56'],
    ] as const) {
      const on = profileOf(code);
      for (const label of ['Téléphone', 'Téléphone portable', 'Numéro de téléphone'])
        expect(fill(label, on), label).toBe(phone);
      for (const label of ['Téléphone fixe', 'Téléphone bureau', 'Autre téléphone', 'Téléphone 2'])
        expect(fill(label, on), label).toBe('ask');
      expect(fill('Adresse mail', on)).toContain('@');
      expect(fill('Prénoms', on)).toBe(code === 'CD' ? 'Grace Espérance' : 'Merveille Grâce');
    }
  });

  it('fills the pay wanted, and asks the pay now or before', () => {
    for (const code of CODES) {
      const on = profileOf(code);
      for (const label of ['Prétentions salariales', 'Salaire souhaité'])
        expect(fill(label, on), label).toBe('1500');
      for (const label of ['Salaire', 'Salaire actuel', 'Dernier salaire', 'Salaires actuels'])
        expect(fill(label, on), label).toBe('ask');
      expect(fill('Prétentions salariales (par an)', on)).toBe('ask');
    }
  });

  it('asks the pay in another currency than the saved one', () => {
    const wanted = {
      CD: ['Prétentions salariales ($)', 'Prétentions salariales en dollars'],
      CG: [
        'Prétentions salariales (FCFA)',
        'Prétentions salariales (F CFA)',
        'Salaire souhaité XAF',
      ],
    };
    const other = {
      CD: ['Prétentions salariales (FCFA)', 'Prétentions salariales (USD ou CDF)'],
      CG: ['Prétentions salariales (USD)', 'Prétentions salariales ($)'],
    };
    for (const code of CODES) {
      const on = profileOf(code);
      for (const label of wanted[code]) expect(fill(label, on), label).toBe('1500');
      for (const label of [
        ...other[code],
        'Prétentions salariales en FC',
        'Prétentions salariales (CDF)',
        'Prétentions salariales en francs congolais',
        'Salaire souhaité en €',
      ])
        expect(fill(label, on), label).toBe('ask');
    }
  });
});

describe('the names of the two countries', () => {
  it('are told apart, and "Congo" alone is neither', () => {
    for (const name of ['Congo', 'congo', 'CONGO', 'Kongo', 'Конго'])
      expect(countryCodeOf(name), name).toBeNull();
    for (const name of [
      'CD',
      'RDC',
      'R.D.C.',
      'DRC',
      'D.R.C.',
      'DR Congo',
      'RD Congo',
      'Congo RDC',
      'Congo-Kinshasa',
      'Congo - Kinshasa',
      'Congo Kinshasa',
      'République démocratique du Congo',
      'REPUBLIQUE DEMOCRATIQUE DU CONGO',
      'Democratic Republic of the Congo',
      'Democratic Republic of Congo',
      'República Democrática del Congo',
    ])
      expect(countryCodeOf(name), name).toBe('CD');
    for (const name of [
      'CG',
      'Congo-Brazzaville',
      'Congo - Brazzaville',
      'Congo Brazzaville',
      'République du Congo',
      'Rép. du Congo',
      'Republic of the Congo',
      'Republic of Congo',
      'República do Congo',
    ])
      expect(countryCodeOf(name), name).toBe('CG');
  });
});

describe('the country of a job', () => {
  it('is told by its cities, regions and names', () => {
    for (const location of [
      'Kinshasa',
      'Kinshasa, RDC',
      'Kinshasa, Congo',
      'Kinshasa, CD',
      'Kinshasa (CD)',
      'Kinshasa / Gombe',
      'Gombe, Kinshasa',
      'Kinshasa - La Gombe',
      'Kinshasa, Maluku',
      'Limete, Kinshasa',
      'Lubumbashi, Haut-Katanga',
      'Goma, Nord-Kivu',
      'Goma, North Kivu',
      'Beni, Nord-Kivu',
      'Beni, CD',
      'Mbandaka, Équateur',
      'Kalemie, Tanganyika',
      'Boma, Kongo-Central',
      'Mbuji-Mayi',
      'Kolwezi',
      'Bas-Congo',
      'RDC',
      'Remote - DRC',
      'DR Congo',
      'Congo (RDC)',
      'Congo - Kinshasa',
      'République démocratique du Congo',
      'Democratic Republic of the Congo',
    ])
      expect(at(location), location).toBe('CD');
    for (const location of [
      'Brazzaville',
      'Brazzaville, Congo',
      'Brazzaville, CG',
      'Brazzaville, République du Congo',
      'Brazzaville, Plateau des 15 ans',
      'Poto-Poto, Brazzaville',
      'Pointe-Noire',
      'Pointe-Noire, Congo',
      'Dolisie, Niari',
      'Oyo, Cuvette',
      'Oyo, CG',
      'Ouesso',
      'Congo-Brazzaville',
      'Republic of the Congo',
    ])
      expect(at(location), location).toBe('CG');
  });

  it('is never told by "Congo", "CD" or "CG" alone, nor by names others share', () => {
    for (const location of [
      'Congo',
      'Remote, Congo',
      'Paris, Congo',
      'Oyo, Congo',
      'CD',
      'CG',
      'cd',
      'Remote, CD',
      'Remote - CI/CD',
      'San Pedro, CD',
      'Pool',
      'Liverpool',
      'Cuvette',
      'Plateaux',
      'Tanganyika',
      'Beni',
      'Boma',
      'Moanda',
      'Kinshasa / Brazzaville',
      'Kinshasa, Republic of the Congo',
      'Brazzaville, RDC',
    ])
      expect(['CD', 'CG'], location).not.toContain(at(location));
    for (const [location, country] of [
      ['Raipur, CG', 'IN'],
      ['Congo, OH', 'US'],
      ['Gombe, Nigeria', 'NG'],
      ['Gombe', 'NG'],
      ['Jos, Plateau', 'NG'],
      ['Oyo', 'NG'],
      ['Ambon, Maluku', 'ID'],
      ['Quito, Équateur', 'EC'],
      ['Équateur', 'EC'],
      ['Moanda, Gabon', 'GA'],
      ['Pointe-Noire, Guadeloupe', 'GP'],
      ['Rue du Congo, Paris, France', 'FR'],
      ['Avenue du Congo, Bruxelles', 'BE'],
      ['Boulevard du Congo, Liège, Belgique', 'BE'],
      ['Quai du Congo 4, Anvers, Belgique', 'BE'],
      ['Avenue de Kinshasa, Lyon, France', 'FR'],
    ] as const)
      expect(at(location), location).toBe(country);
  });

  it('is told by the site when the location says nothing, or only "Congo"', () => {
    expect(at('', 'https://emploi.example.cd/1')).toBe('CD');
    expect(at('Remote', 'https://emploi.example.cg/1')).toBe('CG');
    expect(at('Congo', 'https://emploi.example.cd/1')).toBe('CD');
    expect(at('Congo', 'https://emploi.example.cg/1')).toBe('CG');
    expect(at('Congo', 'https://emploi.example.fr/1')).toBeNull();
  });
});

describe('the submit blocker', () => {
  it('never goes on with a French button that sends, once the form is filled', () => {
    for (const name of ['Envoyer ma candidature', 'Postuler', 'Soumettre', 'Valider'])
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

  it('the Democratic Republic’s', async () => {
    for (const language of ['fr', 'en'] as const) {
      const { filled, yourself } = await planned('CD', language);
      expect(filled).toEqual({
        nom: 'Ilunga',
        prenom: 'Grace',
        email: expect.stringContaining('@') as string,
        telephone: '+243 81 234 5678',
        province: 'Haut-Katanga',
        ville: 'Lubumbashi',
        quartier: 'Golf',
        avenue: 'Avenue de la Justice',
        numero: '12',
        pays: 'République démocratique du Congo',
        pretentions: '1500',
      });
      expect(yourself).toEqual([
        'Sexe',
        'Lieu et date de naissance',
        'État civil',
        "Province d'origine",
        "N° carte d'électeur",
        'N° CNSS',
        'Personne à contacter',
      ]);
    }
  });

  it('the Republic’s', async () => {
    for (const language of ['fr', 'en'] as const) {
      const { filled, yourself } = await planned('CG', language);
      expect(filled).toEqual({
        nomPrenom: 'Mabiala Merveille',
        email: expect.stringContaining('@') as string,
        telephone: '06 612 34 56',
        adresse: '12, rue Kakamoueka',
        quartier: 'Moukondo',
        ville: 'Dolisie',
        departement: 'Niari',
        pays: 'Congo',
        pretentions: '1500',
      });
      expect(yourself).toEqual([
        'NIU',
        'N° CNSS',
        'Date de naissance',
        'Nationalité',
        'Situation matrimoniale',
        'Ethnie',
        'Casier judiciaire',
      ]);
    }
  });
});

describe('long labels', () => {
  it('never freeze a rule', () => {
    const parts = [
      'post - ',
      'post-',
      'congo ',
      'ville ',
      'province ou ',
      'département de ',
      'territoire ',
      'secteur ',
      'avenue / ',
      'rue ou avenue ',
      'noms ',
      'république démocratique du ',
      'n° ',
    ];
    for (const part of parts) {
      const label = part.repeat(Math.ceil(30_000 / part.length));
      for (const [name, run] of [
        ['namesPostNom', () => namesPostNom(label)],
        ['asksUnkeptPart CD', () => asksUnkeptPart(label, 'CD')],
        ['asksUnkeptPart CG', () => asksUnkeptPart(label, 'CG')],
        ['asksAvenueAndNumber', () => asksAvenueAndNumber(label)],
        ['asksOtherCurrency', () => asksOtherCurrency(label, 'USD')],
        ['namedPlaces', () => namedPlaces(label)],
        ['congoOption', () => congoOption('CD', [label])],
        ['countryCodeOf', () => countryCodeOf(label)],
        ['jobCountryOf', () => at(label)],
      ] as const) {
        const start = performance.now();
        run();
        expect(performance.now() - start, `${name}: ${part}`).toBeLessThan(within(1000));
      }
    }
  });
});
