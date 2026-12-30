import { describe, expect, it } from 'vitest';
import { COUNTRY_PACKS, packFor } from '@shared/countries';
import { addressLayout, regionOption } from '@shared/countries/address';
import { addressLine } from '@shared/countries/address-line';
import { FRENCH_AFRICAN_QUESTIONS } from '@shared/countries/fr-africa';
import { FRENCH_FORM_QUESTIONS } from '@shared/countries/fr-questions';
import { countryCodeOf, guineasApart } from '@shared/countries/names';
import { resumeConventions } from '@shared/countries/resume';
import type { PersonalItem } from '@shared/personal';
import { asksOtherCurrency } from '../../src/main/fill/congo';
import { asksUnkeptPart, countryKey } from '../../src/main/fill/country-keys';
import { FIELD_LABELS } from '../../src/main/fill/field-labels';
import { namedPlaces } from '../../src/main/fill/named-countries';
import { namedOption } from '../../src/main/fill/named-option';
import { mayPlace, resolveField, type FormField, type Profile } from '../../src/main/fill/resolve';
import { isIdLabel, isSensitiveLabel, yourselfReason } from '../../src/main/fill/yourself';
import { clickKind } from '../../src/main/harness/guards/submit';
import { jobCountryOf } from '../../src/main/jobs/country';
import { mayKeep } from '../../src/main/personal/draft';
import { fullProfile, item } from '../fixtures/forms/common-fields';
import { within } from '../speed';

const CODES = ['CF', 'GN'] as const;
type Code = (typeof CODES)[number];
const only = { CF: COUNTRY_PACKS.CF!, GN: COUNTRY_PACKS.GN! };

const at = (
  location: string,
  { url = 'https://jobs.example.com/1', formLanguage = 'en' }: Record<string, string> = {},
) => jobCountryOf({ location, url, formLanguage, home: null });

const others = fullProfile.filter(
  ({ kind }) =>
    kind !== 'address' && kind !== 'person' && kind !== 'availability' && kind !== 'authorization',
);
const homes: Record<Code, PersonalItem[]> = {
  CF: [
    item('person', {
      firstName: 'Grâce',
      middleName: 'Prisca',
      lastName: 'Ngaïssona',
      country: 'CF',
    }),
    item('address', {
      street: 'Avenue Boganda',
      area: 'Lakouanga',
      city: 'Bangui',
      region: 'Bangui',
      country: 'CF',
    }),
    item('availability', { salaryAmount: 450000, salaryPeriod: 'month', salaryCurrency: 'XAF' }),
  ],
  GN: [
    item('person', {
      firstName: 'Mamadou',
      middleName: 'Alpha',
      lastName: 'Diallo',
      country: 'GN',
    }),
    item('address', {
      street: 'Rue KA 007',
      area: 'Boulbinet',
      city: 'Conakry',
      region: 'Conakry',
      country: 'GN',
    }),
    item('availability', { salaryAmount: 8000000, salaryPeriod: 'month', salaryCurrency: 'GNF' }),
  ],
};
const profileOf = (
  home: Code,
  jobCountry: string | null = home,
  more: PersonalItem[] = [],
): Profile => ({
  items: [...others, ...homes[home], ...more],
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
/** A profile of a person who lives in a country, with nothing else of an address. */
const livesIn = (country: string, jobCountry: string | null, language: 'fr' | 'en' = 'fr') => ({
  ...profileOf('GN', jobCountry),
  language,
  items: [
    ...others,
    item('person', { firstName: 'Ana', lastName: 'Silva', country }),
    item('address', { street: 'Rua 1', city: 'Centro', country }),
  ],
});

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
    }
    expect(packFor('GN')!.resume).toEqual({
      photo: 'common',
      dateOfBirth: 'common',
      pageSize: 'A4',
    });
    expect(packFor('CF')!.resume).toEqual({
      photo: 'common',
      dateOfBirth: 'avoid',
      pageSize: 'A4',
    });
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

  it('count employers and names used elsewhere only on their own forms', () => {
    for (const label of ['CNSS', 'NPI', 'NPI number', 'NIU', 'Identifiant unique'])
      expect(isIdLabel(label, only, undefined, 'fill'), label).toBe(false);
    for (const label of ['Années à la CNSS', 'Expérience à la CNSS'])
      for (const code of CODES) expect(yourselfReason(label, 'fr', code), label).toBeNull();
    // A nurse's NPI on a US form is asked, and kept, as before.
    expect(yourselfReason('NPI number', 'en', 'US')).toBeNull();
    expect(mayKeep('NPI number', '1234567893')).toBe(true);
    for (const country of ['FR', 'CI', 'CH', 'US'])
      expect(yourselfReason('Personne à contacter', 'fr', country), country).toBeNull();
  });
});

describe('what is left to the person', () => {
  it('the ID numbers and bank details, by their labels', () => {
    const shared = [
      'CNI',
      'N° CNI',
      "Pièce d'identité",
      "N° de pièce d'identité",
      "Carte nationale d'identité",
      'Passeport',
      'N° de passeport',
      'Numéro de permis de conduire',
      'RIB',
      'IBAN',
      'Compte Orange Money',
      'N° CNSS',
      'Numéro CNSS',
      'Matricule CNSS',
      'Numéro de sécurité sociale',
      'NIF',
      'N° NIF',
      "Numéro d'identification fiscale",
      "N° carte d'électeur",
      "Carte d'électeur",
    ];
    const own = {
      GN: [
        "Numéro personnel d'identification",
        "Numéro d'identification personnel",
        'Identifiant national unique',
      ],
      CF: ['N° de CNI ou passeport', 'N° NIU', 'Numéro NIU'],
    };
    for (const code of CODES)
      for (const label of [...shared, ...own[code]]) {
        expect(yourselfReason(label, 'fr', code), `${code} ${label}`).toBe('id');
        expect(mayKeep(label, 'X'), label).toBe(false);
      }
    for (const label of ['NPI', 'N° NPI', 'Numéro NPI', 'CNSS', 'NIN', 'Carte biométrique'])
      expect(yourselfReason(label, 'fr', 'GN'), label).toBe('id');
    for (const label of ['CNSS', 'NIU', 'NIN'])
      expect(yourselfReason(label, 'fr', 'CF'), label).toBe('id');
  });

  it('the personal questions', () => {
    for (const code of CODES)
      for (const label of [
        'Date de naissance',
        'Date et lieu de naissance',
        'Pays de naissance',
        'Âge',
        'Genre',
        'Sexe',
        'Situation matrimoniale',
        'État matrimonial',
        'Régime matrimonial',
        "Nombre d'enfants",
        'Nationalité',
        'Autre(s) nationalité(s)',
        'Ethnie',
        'Religion',
        'Origine sociale',
        'Handicap',
        'Statut sérologique',
        'Groupe sanguin',
        'Casier judiciaire',
        'Nom et prénoms du père',
        'Nom de jeune fille',
        'Personne à contacter',
        "Personne à contacter en cas d'urgence",
        "Préfecture d'origine",
        "Sous-préfecture d'origine",
        "Région d'origine",
        "Village d'origine",
        'Photo',
      ])
        expect(yourselfReason(label, 'fr', code), `${code} ${label}`).toBe('sensitive');
    expect(yourselfReason('Appartenance régionale', 'fr', 'CF')).toBe('sensitive');
  });

  it('but not ordinary questions beside them', () => {
    for (const code of CODES)
      for (const label of [
        'Avez-vous le permis de conduire ?',
        'Préfecture',
        'Sous-préfecture',
        'Commune',
        'Comment pouvons-nous vous contacter ?',
      ])
        expect(yourselfReason(label, 'fr', code), label).toBeNull();
  });
});

describe('the address', () => {
  it('is asked as each country writes it', () => {
    const gn = addressLayout('GN');
    expect(gn.rows.flat()).toEqual(['street', 'area', 'postalCode', 'city', 'region']);
    expect(gn.labels).toMatchObject({ area: 'neighborhood', region: 'region' });
    expect(gn.regions).toHaveLength(10);
    expect(gn.required).toEqual(['street', 'city']);
    const cf = addressLayout('CF');
    expect(cf.rows.flat()).toEqual(['street', 'area', 'city', 'region']);
    expect(cf.labels).toMatchObject({ area: 'neighborhood', region: 'prefecture' });
    expect(cf.regions).toHaveLength(20);
    const data = {
      ...{ street: 'Rue KA 007', number: '', unit: '', area: 'Boulbinet' },
      ...{ city: 'Conakry', region: '', postalCode: '', country: 'GN' },
    };
    expect(addressLine(data)).toBe('Rue KA 007, Boulbinet, Conakry');
  });

  it('fills the parts Your details keep', () => {
    const gn = profileOf('GN');
    for (const label of ['Adresse', 'Adresse actuelle', 'Adresse complète'])
      expect(fill(label, gn), label).toContain('Rue KA 007');
    expect(fill('Quartier', gn)).toBe('Boulbinet');
    expect(fill('Ville', gn)).toBe('Conakry');
    expect(fill('Pays', gn)).toBe('Guinée');
    expect(fill('Région', gn)).toBe('Conakry');
    expect(fill('Région administrative', gn)).toBe('ask');
    const cf = profileOf('CF');
    expect(fill('Quartier', cf)).toBe('Lakouanga');
    expect(fill('Ville', cf)).toBe('Bangui');
    expect(fill('Pays', cf)).toBe('République centrafricaine');
    for (const label of ['Préfecture', 'PREFECTURE', 'Préfecture de résidence', 'Votre préfecture'])
      expect(fill(label, cf), label).toBe('Bangui');
    expect(fill('Prefecture', { ...cf, language: 'en' })).toBe('Bangui');
  });

  it('chooses a région or préfecture only by its whole name', () => {
    const one = (country: string, region: string, options: string[]) =>
      regionOption(country, region, options);
    expect(one('CF', 'Ouham', ['Ouham-Pendé', 'Ouham-Fafa', 'Ouham'])).toBe('Ouham');
    expect(one('CF', 'Ouham', ['Ouham-Pendé', 'Ouham-Fafa'])).toBeNull();
    expect(one('CF', 'Mambéré', ['Nana-Mambéré', 'Mambéré-Kadéï'])).toBeNull();
    expect(one('CF', "Ombella-M'Poko", ['OMBELLA MPOKO', 'Ouaka'])).toBe('OMBELLA MPOKO');
    expect(one('CF', 'Lobaye', ['Préfecture de la Lobaye'])).toBe('Préfecture de la Lobaye');
    expect(one('GN', "N'Zérékoré", ['Nzerekore', 'Kankan'])).toBe('Nzerekore');
    expect(one('GN', 'Conakry', ['Région de Conakry', 'Région de Kindia'])).toBe(
      'Région de Conakry',
    );
    // Siguiri was a part of Kankan until August 2026: a list with the old régions is asked.
    expect(one('GN', 'Siguiri', ['Kankan', 'Faranah'])).toBeNull();
  });

  it('asks the parts they do not, and no model may place them', () => {
    const shared = [
      'Commune',
      'Commune de résidence',
      'Commune / Quartier',
      'Rue / Quartier',
      'Département',
      'Arrondissement',
      'Sous-préfecture',
      'SOUS PREFECTURE',
      'District',
      'Secteur',
      'Village',
      'Lieu de résidence',
      'Boîte postale',
      'B.P.',
      'Adresse postale',
      'Porte',
      'Province',
      'Canton',
      'Ville souhaitée',
      "Ville d'affectation",
      "Préfecture d'affectation",
      'Région souhaitée',
    ];
    const own = {
      GN: [
        'Préfecture',
        'PREFECTURE',
        'Préfecture de résidence',
        'Région / Préfecture',
        'Commune urbaine',
        'Adresse en Guinée',
      ],
      CF: ['Région', 'Région de résidence', 'Région / Préfecture', 'Adresse en RCA'],
    };
    for (const code of CODES)
      for (const label of [...shared, ...own[code]]) {
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe('ask');
        // A label no list knows may still be placed by a model, marked so at the review.
        if (asksUnkeptPart(label, code))
          expect(mayPlace(label, 'fr', code), `${code} ${label}`).toBe(false);
      }
    for (const label of [...shared.slice(0, 3), ...shared.slice(4, 17), ...own.GN])
      expect(asksUnkeptPart(label, 'GN'), label).toBe(true);
  });

  it('leaves them as they were on forms of released countries', () => {
    for (const country of ['CH', 'BE', 'US', null]) {
      const on = profileOf('GN', country);
      expect(fill('Commune', on), String(country)).toBe('Conakry');
      expect(fill('Salaire', on), String(country)).toBe('8000000');
      expect(countryKey(null, 'Préfecture', country)).toBeNull();
    }
    for (const country of ['CI', 'SN', 'CM', 'GA', 'ML', 'BF', 'CD', 'CG'])
      expect(countryKey(null, 'Préfecture', country), country).toBeNull();
  });
});

describe('names, phones and pay', () => {
  it('fills the names and asks other names', () => {
    expect(fill('Prénoms', profileOf('GN'))).toBe('Mamadou Alpha');
    expect(fill('Prénom', profileOf('CF'))).toBe('Grâce');
    expect(fill('Nom et prénoms', profileOf('GN'))).toBe('Diallo Mamadou Alpha');
    for (const code of CODES)
      for (const label of [
        'Nom marital',
        "Nom d'usage",
        "Nom de l'employeur",
        'Nom du poste',
        'Ville du poste',
        "Adresse de l'entreprise",
        'Nom du référent',
      ])
        expect(['ask', 'yourself'], `${code} ${label}`).toContain(fill(label, profileOf(code)));
  });

  it('fills the email and the first phone, but no landline, second or work phone', () => {
    for (const code of CODES) {
      const on = profileOf(code);
      for (const label of ['Adresse électronique', 'E-mail', 'Courriel'])
        expect(fill(label, on), label).toMatch(/@/);
      for (const label of ['Téléphone', 'Téléphone portable', 'Téléphone n°1'])
        expect(fill(label, on), label).toMatch(/\d{3}/);
      for (const label of ['Téléphone n°2', 'Téléphone fixe', 'Téléphone bureau'])
        expect(fill(label, on), label).toBe('ask');
    }
  });

  it('fills the pay wanted only in the saved currency, and asks the pay now', () => {
    const gn = profileOf('GN');
    for (const label of [
      'Prétentions salariales',
      'Prétentions salariales (GNF)',
      'Prétentions salariales en FG',
      'Prétentions salariales (francs guinéens)',
      'Prétentions salariales (en francs)',
      'Salaire mensuel souhaité',
    ])
      expect(fill(label, gn), label).toBe('8000000');
    for (const label of [
      'Prétentions salariales (FCFA)',
      'Prétentions salariales en euros',
      'Prétentions salariales (USD)',
      'Salaire',
      'Salaire actuel',
      'Prétentions salariales (par an)',
      'Prétentions salariales (en millions de GNF)',
      'Prétentions salariales (K GNF)',
    ])
      expect(fill(label, gn), label).toBe('ask');
    const cf = profileOf('CF');
    for (const label of ['Prétentions salariales', 'Prétentions salariales (FCFA)'])
      expect(fill(label, cf), label).toBe('450000');
    for (const label of ['(GNF)', '(K FCFA)', 'en KFCFA', 'en milliers de FCFA'])
      expect(fill(`Prétentions salariales ${label}`, cf), label).toBe('ask');
  });

  it('takes a label with no currency for the country’s own money', () => {
    for (const label of ['Prétentions salariales', 'Prétentions salariales (en francs)']) {
      for (const saved of ['XOF', 'USD', 'EUR'])
        expect(asksOtherCurrency(label, saved, 'GN'), `${label} ${saved}`).toBe(true);
      expect(asksOtherCurrency(label, 'GNF', 'GN'), label).toBe(false);
      expect(asksOtherCurrency(label, 'GNF', 'CF'), label).toBe(true);
      expect(asksOtherCurrency(label, 'XAF', 'CF'), label).toBe(false);
    }
    expect(asksOtherCurrency('Prétentions salariales en $', 'USD', 'GN')).toBe(false);
    // Where pay is in CFA francs, no other money fills under a bare label; in the DR Congo dollars do.
    for (const code of ['BF', 'BJ', 'CG', 'CI', 'CM', 'GA', 'ML', 'NE', 'SN', 'TD', 'TG']) {
      for (const saved of ['EUR', 'USD', 'NGN', 'GNF'])
        expect(asksOtherCurrency('Prétentions salariales', saved, code), code).toBe(true);
      expect(asksOtherCurrency('Prétentions salariales', 'XOF', code), code).toBe(false);
    }
    expect(asksOtherCurrency('Prétentions salariales', 'USD', 'CD')).toBe(false);
    expect(asksOtherCurrency('Prétentions salariales (en francs)', 'XOF', 'SN')).toBe(false);
    expect(asksOtherCurrency('Prétentions salariales (en francs)', 'GNF', 'SN')).toBe(true);
  });

  it('reads a French form for a job posted in English the same way', () => {
    for (const code of CODES) {
      const on = { ...profileOf(code), language: 'en' as const };
      expect(fill('Quartier', on)).toBe(code === 'GN' ? 'Boulbinet' : 'Lakouanga');
      for (const label of ['Commune', 'Sous-préfecture', 'Salaire actuel'])
        expect(fill(label, on), label).toBe('ask');
      expect(fill('Situation matrimoniale', on)).toBe('yourself');
    }
  });

  it('asks a label in Sango, and clicks no button in it', () => {
    // Words of Sango ("name", "house"), only as text Alex can't read.
    for (const label of ['Iri ti mo', 'Da ti mo', 'Kodoro ti mo'])
      expect(fill(label, profileOf('CF')), label).toBe('ask');
    expect(clickKind({ role: 'button', name: 'Tokua', href: null, filledOnPage: true })).not.toBe(
      'go_on',
    );
  });
});

/** The four Guineas as people write them, in the languages of Alex. */
const WRITTEN: Readonly<Record<'GN' | 'GW' | 'GQ' | 'PG', readonly string[]>> = {
  GN: [
    'Guinea',
    'Guinée',
    'GUINEE',
    'Guiné',
    'Guinée-Conakry',
    'Guinea Conakry',
    'Guinée (Conakry)',
    'République de Guinée',
    'Republic of Guinea',
    'Гвинея',
    'غينيا',
  ],
  GW: [
    'Guinea-Bissau',
    'Guinea Bissau',
    'GUINEA BISSAU',
    'Guinée-Bissau',
    'Guinée Bissau',
    'Guinee Bissau',
    'Guiné-Bissau',
    'Guiné Bissau',
    'Guinée – Bissau',
    'Guinée (Bissau)',
    'République de Guinée-Bissau',
    'República da Guiné-Bissau',
    'Гвинея-Бисау',
    'غينيا بيساو',
    '几内亚比绍',
  ],
  GQ: [
    'Equatorial Guinea',
    'Guinée équatoriale',
    'Guinée Équatoriale',
    'GUINEE EQUATORIALE',
    'Guinea Ecuatorial',
    'Guinea Equatorial',
    'Guiné Equatorial',
    'Äquatorialguinea',
    'Guinée (équatoriale)',
    'Guinea, Equatorial',
    'República de Guinea Ecuatorial',
    'Экваториальная Гвинея',
    'غينيا الاستوائية',
    '赤道几内亚',
  ],
  PG: [
    'Papua New Guinea',
    'Papouasie-Nouvelle-Guinée',
    'Papouasie Nouvelle Guinée',
    'Papúa Nueva Guinea',
    'Papua-Nova Guiné',
    'Papua-Neuguinea',
    'Папуа — Новая Гвинея',
    'بابوا غينيا الجديدة',
    '巴布亚新几内亚',
  ],
};
type Guinea = keyof typeof WRITTEN;
const ALL = Object.entries(WRITTEN).flatMap(([code, names]) =>
  names.map((name) => [name, code as Guinea] as const),
);

describe('Guinea, Guinea-Bissau, Equatorial Guinea and Papua New Guinea', () => {
  it.each(ALL)('%s is one country, wherever it is read', (name, code) => {
    expect(countryCodeOf(name)).toBe(code);
    expect([...namedPlaces(`Work permit: ${name}`).countries]).toEqual([code]);
    expect(at(name)).toBe(code);
    expect(namedOption(code, ['France', name], null)).toBe(name);
  });

  it('knows the Gulf of Guinea and the island of New Guinea for no country', () => {
    for (const name of ['Gulf of Guinea', 'Golfe de Guinée', 'New Guinea', 'Nouvelle-Guinée']) {
      expect(countryCodeOf(name), name).toBeNull();
      expect(at(name), name).toBeNull();
      const { countries, elsewhere } = namedPlaces(`Work in ${name}?`);
      expect([countries.size, elsewhere], name).toEqual([0, true]);
    }
    expect(at('Papua, Indonesia')).toBe('ID');
    expect(at('Jayapura, Papua')).toBe('ID');
    expect(at('Port Moresby, Papua New Guinea')).toBe('PG');
    expect(at('Lae, Papouasie Nouvelle Guinée')).toBe('PG');
  });

  it('leaves other text as it is', () => {
    for (const text of ['Dakar, Sénégal', 'Begin again', 'Москва', 'guineafowl', 'Beguine'])
      expect(guineasApart(text), text).toBe(text);
  });

  it('chooses the country in a list, never one that only holds its name', () => {
    const lists = [
      ['Guinée', 'Guinée équatoriale', 'Guinée-Bissau', 'Papouasie-Nouvelle-Guinée'],
      ['Guinea', 'Guinea-Bissau', 'Equatorial Guinea', 'Papua New Guinea'],
      ['Guinée (+224)', 'Guinée-Bissau (+245)', 'Guinée Équatoriale (+240)', 'Papua New Guinea'],
      ['GN', 'GW', 'GQ', 'PG'],
    ];
    for (const options of lists)
      for (const jobCountry of ['GN', 'CI', 'GW', 'GQ', 'FR', null]) {
        const pick = (country: string) =>
          fill({ label: 'Pays', type: 'select', options }, livesIn(country, jobCountry));
        const [gn, second, third, pg] = options;
        expect(pick('GN')).toBe(gn);
        expect(pick('PG')).toBe(pg);
        expect(new Set([pick('GW'), pick('GQ')])).toEqual(new Set([second, third]));
        expect(pick('GW')).toMatch(/Bissau|GW/);
      }
  });

  it('asks when the list has only another one of them', () => {
    const pick = (country: string, options: string[], jobCountry: string | null = 'GN') =>
      fill({ label: 'Pays', type: 'select', options }, livesIn(country, jobCountry));
    expect(pick('GN', ['Guinée équatoriale', 'France'])).toBe('ask');
    expect(pick('GN', ['Guinée-Bissau', 'France'])).toBe('ask');
    expect(pick('GW', ['Guinée', 'Portugal'])).toBe('ask');
    expect(pick('GQ', ['Guinea', 'España'])).toBe('ask');
    expect(pick('PG', ['Guinea', 'Australia'])).toBe('ask');
    // On a form in Malabo "Guinea" is short for the country there, unless the list names both.
    expect(pick('GN', ['Guinea', 'España'], 'GQ')).toBe('ask');
    expect(pick('GN', ['Guinea', 'Guinea Ecuatorial'], 'GQ')).toBe('Guinea');
  });

  it('answers leave to work only from a permit for that very country', () => {
    const permit = (country: string) =>
      item('authorization', { country, authorized: 'yes', needsSponsorship: 'no' });
    const answer = (name: string, saved: string, job: string | null, language: 'fr' | 'en') =>
      fill(
        {
          label:
            language === 'fr'
              ? `Êtes-vous autorisé(e) à travailler en ${name} ?`
              : `Are you authorized to work in ${name}?`,
          type: 'radio',
          options: language === 'fr' ? ['Oui', 'Non'] : ['Yes', 'No'],
        },
        { ...profileOf('GN', job, [permit(saved)]), language },
      );
    const french = {
      ...{ GN: ['Guinée', 'République de Guinée', 'Guinée-Conakry'] },
      ...{ GW: ['Guinée-Bissau', 'Guinée Bissau'], GQ: ['Guinée équatoriale'] },
      ...{ PG: ['Papouasie-Nouvelle-Guinée', 'Papouasie Nouvelle Guinée'] },
    };
    const english = {
      ...{ GN: ['Guinea', 'the Republic of Guinea'], GW: ['Guinea-Bissau', 'Guinea Bissau'] },
      ...{ GQ: ['Equatorial Guinea'], PG: ['Papua New Guinea'] },
    };
    for (const [language, names] of [
      ['fr', french],
      ['en', english],
    ] as const)
      for (const [asked, all] of Object.entries(names))
        for (const name of all)
          for (const saved of Object.keys(WRITTEN))
            for (const job of ['GN', 'GW', 'GQ', 'PG', 'SN', 'FR', null]) {
              const got = answer(name, saved, job, language);
              const said = `${name}, permit ${saved}, job ${job}`;
              if (saved !== asked) expect(got, said).toBe('ask');
              // "Guinea" on a form of one of the others may be short for it.
              else if (asked === 'GN' && ['GW', 'GQ', 'PG'].includes(job ?? ''))
                expect(got, said).toBe('ask');
              else expect(got, said).toBe(language === 'fr' ? 'Oui' : 'Yes');
            }
    for (const zone of ['zone CEDEAO', 'zone CEMAC'])
      for (const code of CODES) expect(answer(zone, code, code, 'fr'), zone).toBe('ask');
  });

  it('answers a question that names no country only from a permit for the job’s', () => {
    for (const code of CODES)
      for (const saved of ['GN', 'GW', 'GQ', 'CF', 'CD', 'FR']) {
        const permit = item('authorization', {
          country: saved,
          authorized: 'yes',
          needsSponsorship: 'no',
        });
        const got = fill(
          {
            label: 'Êtes-vous autorisé(e) à travailler ?',
            type: 'radio',
            options: ['Oui', 'Non'],
          },
          profileOf(code, code, [permit]),
        );
        expect(got, `${code} ${saved}`).toBe(saved === code ? 'Oui' : 'ask');
      }
  });
});

describe('the Central African Republic by its names', () => {
  it.each([
    'République centrafricaine',
    'Republique centrafricaine',
    'Centrafrique',
    'CENTRAFRIQUE',
    'Rép. centrafricaine',
    'Centrafricaine (République)',
    'Central African Republic',
    'Centrafricaine, République',
  ])('%s', (name) => {
    expect(countryCodeOf(name)).toBe('CF');
    expect(at(name)).toBe('CF');
    const on = profileOf('CF');
    expect(fill({ label: 'Pays', type: 'select', options: ['Tchad', name] }, on)).toBe(name);
  });

  it('is "RCA" in a list and in a question, but not alone in a location', () => {
    const on = profileOf('CF');
    expect(fill({ label: 'Pays', type: 'select', options: ['RDC', 'RCA'] }, on)).toBe('RCA');
    const permit = item('authorization', {
      country: 'CF',
      authorized: 'yes',
      needsSponsorship: 'no',
    });
    const field = {
      label: 'Êtes-vous autorisé(e) à travailler en RCA ?',
      type: 'radio' as const,
      options: ['Oui', 'Non'],
    };
    expect(fill(field, profileOf('CF', 'CF', [permit]))).toBe('Oui');
    expect(at('RCA')).toBeNull();
    // A part of the world is no country.
    for (const text of ['Afrique centrale', 'Central Africa']) {
      expect(countryCodeOf(text), text).toBeNull();
      expect(at(text), text).toBeNull();
    }
  });
});

describe('the country of a job', () => {
  it('is told by its cities, regions and names', () => {
    for (const location of [
      'Conakry',
      'Conakry, Guinée',
      'Conakry, GN',
      'Conakry (GN)',
      'Kaloum, Conakry',
      'Matam, Conakry',
      'Kindia',
      'Labé',
      'Mali, Labé',
      'Mali, Guinée',
      'Mali, GN',
      "N'Zérékoré",
      'N’Zérékoré',
      'Nzérékoré, Guinée forestière',
      'Kamsar, Boké',
      'Siguiri',
      'Haute-Guinée',
      'Remote (Guinea)',
      'Conakry, République de Guinée',
    ])
      expect(at(location), location).toBe('GN');
    for (const location of [
      'Bangui',
      'Bangui, CF',
      'Bangui, RCA',
      'Bangui, R.C.A.',
      'Bangui (République centrafricaine)',
      'Berbérati',
      'Bambari, Ouaka',
      'Bimbo, RCA',
      'Bimbo, CF',
      'Bria, Centrafrique',
      'Carnot, République centrafricaine',
      "Ombella-M'Poko",
      'Remote (Central African Republic)',
    ])
      expect(at(location), location).toBe('CF');
  });

  it('is told between the Guineas by the town beside the name', () => {
    const cases: [string, string | null][] = [
      ['Malabo, Guinea', 'GQ'],
      ['Bata, Guinea', 'GQ'],
      ['Malabo', 'GQ'],
      ['Bata, Guinea Ecuatorial', 'GQ'],
      ['Bissau, Guiné', 'GW'],
      ['Bissau', 'GW'],
      ['Bissau, Guiné-Bissau', 'GW'],
      ['Guinée-Bissau', 'GW'],
      ['Conakry, Guinée-Bissau', null],
      ['Conakry, Guinée équatoriale', null],
      ['Conakry Guinée-Bissau', null],
      ['Conakry / Bissau', null],
      ['Conakry / Malabo', null],
      ['Guinée / Guinée-Bissau', null],
      ['Guinée, Guinée équatoriale', null],
      ['Guinea or Guinea-Bissau', null],
      ['Conakry and Bangui', null],
    ];
    for (const [location, country] of cases) expect(at(location), location).toBe(country);
  });

  it('is unknown for a bare "Guinea" in Spanish or Portuguese, or on a site of the others', () => {
    for (const formLanguage of ['es', 'pt-PT', 'pt'])
      expect(at('Guinea', { formLanguage }), formLanguage).toBeNull();
    for (const tld of ['gw', 'gq', 'pg'])
      expect(at('Guinea', { url: `https://jobs.example.${tld}/1` }), tld).toBeNull();
    expect(at('Conakry, Guinea', { formLanguage: 'es' })).toBe('GN');
    expect(at('Guinée', { formLanguage: 'fr' })).toBe('GN');
  });

  it('is never told by a code alone, nor by names others share', () => {
    for (const location of [
      ...['GN', 'CF', 'Remote, GN', 'Remote - CF', 'Cardiff, CF', 'San Francisco, CF', 'RCA'],
      ...['Pita', 'Lola', 'Bimbo', 'Carnot', 'Nola', 'Obo', 'Fria', 'Timbo', 'Guinea Road'],
    ])
      expect(['GN', 'CF'], location).not.toContain(at(location));
    const cases: [string, string | null][] = [
      ['Mali', 'ML'],
      ['Bamako, Mali', 'ML'],
      ['Matam, Sénégal', 'SN'],
      ['Bangui, Ilocos Norte', 'PH'],
      ['Rue de Guinée, Dakar', 'SN'],
      ['Rue de la République de Guinée, Dakar', 'SN'],
      ['Avenue Centrafrique, Dakar', 'SN'],
      ['Guinea Street, London', 'GB'],
      ['Guinea, VA', 'US'],
      ['Mamou, LA', 'US'],
      ['Mamou, Louisiana', 'US'],
      ['Guinea, Cuba', 'CU'],
    ];
    for (const [location, country] of cases) expect(at(location), location).toBe(country);
  });

  it('is told by the site, but not by .cf, which anyone could have for free', () => {
    expect(at('Remote', { url: 'https://emploi.example.gn/1' })).toBe('GN');
    expect(at('', { url: 'https://finances.gouv.cf/1' })).toBe('CF');
    for (const url of ['https://jobs.example.cf/1', 'https://notgouv.cf/1'])
      expect(at('Remote', { url }), url).toBeNull();
  });
});

describe('long text', () => {
  it('is read fast', () => {
    const long = (words: string) => words.repeat(Math.ceil(30_000 / words.length));
    const timed = (words: string, run: (text: string) => unknown) => {
      const start = performance.now();
      run(long(words));
      expect(performance.now() - start, words).toBeLessThan(within(1000));
    };
    for (const words of [
      ...[
        'guinea ',
        'guinea-',
        'guinée (',
        'république de ',
        'papouasie-',
        'papua new ',
        'gulf of ',
      ],
      ...['equatorial ', 'eq. ', 'rép. de la ', 'guinea, eq', 'гвинея ', 'nouvelle-', '- - - '],
    ]) {
      timed(words, guineasApart);
      timed(words, countryCodeOf);
    }
    for (const words of [
      'préfecture ',
      'sous-préfecture/',
      'région ',
      'adresse e',
      'porte ',
      'canton ',
    ])
      for (const code of CODES)
        timed(words, (label) => {
          asksUnkeptPart(label, code);
          countryKey('region', label, code);
        });
    for (const words of ['francs ', 'francs guiné', 'f.g', 'gnf '])
      timed(words, (label) => asksOtherCurrency(label, 'GNF', 'GN'));
    for (const words of ['guinea ', 'rue de guinée ', 'guinée-bissau ', 'centrafrique '])
      timed(words, (location) => at(location));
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
