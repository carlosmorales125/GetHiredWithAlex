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
import { arabicFormKey, arabicPayFits, holdsArabic } from '../../src/main/fill/arabic';
import { asksOtherCurrency } from '../../src/main/fill/congo';
import { asksUnkeptPart, countryKey } from '../../src/main/fill/country-keys';
import { FIELD_LABELS } from '../../src/main/fill/field-labels';
import {
  mayPlace,
  resolveField,
  type FormField,
  type PageParts,
  type Profile,
} from '../../src/main/fill/resolve';
import {
  isIdLabel,
  isSensitiveLabel,
  labelLanguage,
  yourselfReason,
} from '../../src/main/fill/yourself';
import { checkFill } from '../../src/main/harness/guards/fill';
import { removeForbidden } from '../../src/main/harness/guards/private-details';
import { clickKind } from '../../src/main/harness/guards/submit';
import { jobCountryOf } from '../../src/main/jobs/country';
import { mayKeep } from '../../src/main/personal/draft';
import { fullProfile, item } from '../fixtures/forms/common-fields';
import { within } from '../speed';

const CODES = ['DJ', 'KM'] as const;
type Code = (typeof CODES)[number];
const only = { DJ: COUNTRY_PACKS.DJ!, KM: COUNTRY_PACKS.KM! };
const LANGUAGES = ['fr', 'ar', 'en'] as const;

const at = (location: string, url = '') =>
  jobCountryOf({ location, url, formLanguage: 'fr', home: null });

const others = fullProfile.filter(
  ({ kind }) =>
    kind !== 'address' && kind !== 'person' && kind !== 'availability' && kind !== 'authorization',
);
const homes: Record<Code, PersonalItem[]> = {
  DJ: [
    item('person', {
      firstName: 'Hodan',
      middleName: 'Fathia',
      lastName: 'Abdillahi',
      country: 'DJ',
    }),
    item('address', {
      street: 'Rue de Bender',
      area: 'Einguela',
      city: 'Djibouti',
      region: 'Djibouti',
      postalCode: '77103',
      country: 'DJ',
    }),
  ],
  KM: [
    item('person', {
      firstName: 'Zaïnaba',
      middleName: 'Echata',
      lastName: 'Soilihi',
      country: 'KM',
    }),
    item('address', {
      street: 'Rue de la Corniche',
      area: 'Badjanani',
      city: 'Moroni',
      region: 'Grande Comore',
      country: 'KM',
    }),
  ],
};
const profileOf = (
  home: Code,
  language: Profile['language'] = 'fr',
  more: PersonalItem[] = [],
  jobCountry: string | null = home,
): Profile => ({
  items: [
    ...others,
    item('availability', {
      salaryAmount: 250000,
      salaryPeriod: 'month',
      salaryCurrency: home === 'DJ' ? 'DJF' : 'KMF',
    }),
    ...homes[home],
    ...more,
  ],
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
const select = (label: string, options: string[]) => ({ label, type: 'select' as const, options });
const placeable = (label: string, code: string, language: Profile['language'] = 'fr') =>
  mayPlace(label, labelLanguage(label, language, code), code);

describe('the packs', () => {
  it('are registered, unchecked, with their languages and conventions', () => {
    for (const code of CODES) {
      const pack = packFor(code)!;
      expect(pack.code).toBe(code);
      expect(pack.languages).toEqual(['fr', 'ar']);
      expect(pack.formLanguages).toEqual(['fr', 'ar', 'en']);
      expect(pack.address).toEqual({ splitNumber: false, registered: false });
      expect(pack.usEqualOpportunity).toBe(false);
      expect(pack.verified).toBe(false);
      expect(pack.sources.length).toBeGreaterThanOrEqual(10);
    }
    expect(resumeConventions('DJ')).toEqual({ note: true, spots: [] });
    expect(resumeConventions('KM')).toEqual({ note: false, spots: [] });
  });

  it('hold every shared French question once, with labels in French and English', () => {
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
      for (const { id, labels, exact } of [...pack.idFields, ...pack.sensitiveQuestions])
        for (const language of id.startsWith('arabic-')
          ? (['ar'] as const)
          : (['fr', 'en'] as const))
          expect(
            (labels[language]?.length ?? 0) + (exact?.[language]?.length ?? 0),
            `${code} ${id} ${language}`,
          ).toBeGreaterThan(0);
    }
  });

  it("hold Chad's Arabic entries as they are, and one of their own", () => {
    const arabic = (code: string) =>
      [...packFor(code)!.idFields, ...packFor(code)!.sensitiveQuestions].filter(({ id }) =>
        id.startsWith('arabic-'),
      );
    for (const code of CODES) {
      expect(arabic(code).filter(({ id }) => id !== 'arabic-home-region')).toEqual(arabic('TD'));
      expect(arabic(code)).toHaveLength(arabic('TD').length + 1);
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

  it('count names of employers and ordinary words only on their own forms', () => {
    for (const label of ['ANEFIP', 'D-Money', 'Waafi', 'CNSPS', 'CPS', 'N° CPS', 'MVola', 'Holo'])
      for (const country of ['FR', 'CI', 'US'])
        expect(yourselfReason(label, 'fr', country), `${country} ${label}`).toBeNull();
    for (const label of ['Clan', "Île d'origine"])
      expect(yourselfReason(label, 'fr', 'FR'), label).toBeNull();
    for (const label of ["Expérience à l'ANEFIP", 'Années à la CNSS'])
      expect(yourselfReason(label, 'fr', 'DJ'), label).toBeNull();
  });
});

describe('what is left to the person', () => {
  it('the ID numbers and bank details, by their labels', () => {
    const shared = [
      'CNI',
      'N° CNI',
      "N° de pièce d'identité",
      "Carte nationale d'identité",
      "Carte d'identité nationale",
      'Passeport',
      'N° de passeport',
      'Numéro de permis de conduire',
      'RIB',
      'IBAN',
      'Mobile Money',
      'Numéro de sécurité sociale',
      'NIF',
      'N° NIF',
      "N° d'identification fiscale",
      'الرقم الوطني',
      'رقم الهوية',
      'رقم بطاقة الهوية',
      'بطاقة التعريف الوطنية',
      'رقم جواز السفر',
      'الرقم الضريبي',
      'رقم الضمان الاجتماعي',
      'رقم الحساب البنكي',
      'N° de passeport / رقم جواز السفر',
      "Carte d'identité / بطاقة الهوية",
    ];
    const own = {
      DJ: [
        'CNSS',
        'N° CNSS',
        'Matricule CNSS',
        'ANEFIP',
        'N° ANEFIP',
        'N° de la carte ANEFIP',
        'D-Money',
        'Compte Waafi',
      ],
      KM: [
        "Numéro national d'identité",
        "Numéro d'identification personnel",
        'NIP',
        'N° NIP',
        'CNSPS',
        'N° CNSPS',
        'CPS',
        'N° CPS',
        'Huri Money',
        'Compte MVola',
        'Numéro Holo',
      ],
    };
    for (const code of CODES)
      for (const label of [...shared, ...own[code]]) {
        for (const language of LANGUAGES)
          expect(yourselfReason(label, language, code), `${code} ${language} ${label}`).toBe('id');
        expect(mayKeep(label, 'X'), label).toBe(false);
      }
  });

  it('the personal questions in French', () => {
    for (const code of CODES)
      for (const label of [
        'Date de naissance',
        'Né(e) le',
        'Lieu de naissance',
        'Âge',
        'Sexe',
        'Genre',
        'Situation de famille',
        'Situation matrimoniale',
        'État matrimonial',
        "Nombre d'épouses",
        "Nombre d'enfants",
        'Enfants à charge',
        'Nationalité',
        'Nationalités',
        'Double nationalité',
        'Ethnie',
        'Clan',
        'Tribu',
        'Religion',
        'Origine sociale',
        'Opinions politiques',
        'Syndicat',
        'Handicap',
        'VIH',
        'Statut sérologique',
        'Groupe sanguin',
        'Casier judiciaire',
        'Nom et prénoms du père',
        'Nom de la mère',
        'Nom de jeune fille',
        'Personne à contacter',
        "Personne à contacter en cas d'urgence",
        'Photo',
        'Service militaire',
        "Région d'origine",
        "Village d'origine",
      ])
        expect(yourselfReason(label, 'fr', code), `${code} ${label}`).toBe('sensitive');
    for (const label of ["Île d'origine", 'Île natale', 'Island of origin'])
      expect(yourselfReason(label, 'fr', 'KM'), label).toBe('sensitive');
  });

  it('the personal questions in Arabic, and in both languages', () => {
    for (const code of CODES)
      for (const label of [
        'تاريخ الميلاد',
        'مكان الميلاد',
        'السن',
        'الجنس',
        'الجنسية',
        'الديانة',
        'الحالة الاجتماعية',
        'الوضع العائلي',
        'عدد الأطفال',
        'القبيلة',
        'العرق',
        'مسقط الرأس',
        'الانتماء السياسي',
        'الانتماء النقابي',
        'الحالة الصحية',
        'فصيلة الدم',
        'الإعاقة',
        'السوابق العدلية',
        'اسم الأب',
        'اسم الزوج',
        'رقم هاتف شخص للاتصال في حالة الطوارئ',
        'صورة شخصية',
        'Date de naissance / تاريخ الميلاد',
        'الجنسية / Nationalité',
        ...(code === 'DJ' ? ['الإقليم الأصلي'] : ['الجزيرة الأصلية']),
      ])
        for (const language of LANGUAGES) {
          expect(
            yourselfReason(label, labelLanguage(label, language, code), code),
            `${code} ${language} ${label}`,
          ).toBe('sensitive');
          expect(fill(label, profileOf(code, language)), label).toBe('yourself');
          expect(placeable(label, code, language), label).toBe(false);
        }
  });

  it('but not ordinary questions beside them', () => {
    for (const code of CODES) {
      for (const label of ['Avez-vous le permis de conduire ?', 'Commune', 'Île', 'Région'])
        expect(yourselfReason(label, 'fr', code), label).toBeNull();
      for (const label of [
        'الاسم الكامل',
        'العنوان',
        'الجزيرة',
        'الإقليم',
        'الراتب المتوقع',
        'سنوات الخبرة',
        'رقم الهاتف',
        'لماذا ترغب في العمل معنا؟',
      ])
        expect(yourselfReason(label, 'ar', code), label).toBeNull();
    }
  });
});

describe('the address', () => {
  it('is asked as each country writes it', () => {
    const dj = addressLayout('DJ');
    expect(dj.rows.flat()).toEqual(['street', 'area', 'postalCode', 'city', 'region']);
    expect(dj.labels).toMatchObject({ area: 'neighborhood', region: 'region' });
    expect(dj.regions).toHaveLength(6);
    expect(dj.required).toEqual(['street', 'city']);
    expect(dj.postalPattern?.test('77101')).toBe(true);
    const km = addressLayout('KM');
    expect(km.rows.flat()).toEqual(['street', 'area', 'city', 'region']);
    expect(km.labels).toMatchObject({ area: 'neighborhood', region: 'island' });
    // Mayotte has its own code and is no island of an address in the Comoros.
    expect(km.regions.map(({ key }) => key)).toEqual(['Grande Comore', 'Anjouan', 'Mohéli']);
    for (const { regions } of [dj, km]) {
      expect(regions.every(({ names }) => names.some(holdsArabic))).toBe(true);
      const all = regions.flatMap(({ names }) => names);
      expect(new Set(all).size).toBe(all.length);
    }
  });

  it('is one line, the quartier in it', () => {
    const { data } = homes.DJ[1]! as { data: Parameters<typeof addressLine>[0] };
    expect(addressLine(data)).toContain('Rue de Bender, Einguela, 77103 Djibouti');
    const km = homes.KM[1]! as { data: Parameters<typeof addressLine>[0] };
    expect(addressLine(km.data)).toContain('Rue de la Corniche, Badjanani, Moroni, Grande Comore');
  });

  it('fills the parts Your details keep', () => {
    const dj = profileOf('DJ');
    for (const [label, value] of [
      ['Adresse', 'Rue de Bender'],
      ['Quartier', 'Einguela'],
      ['Ville', 'Djibouti'],
      ['Région', 'Djibouti'],
      ['Région de résidence', 'Djibouti'],
      ['Code postal', '77103'],
      ['Pays', 'Djibouti'],
    ] as const)
      expect(fill(label, dj), label).toBe(value);
    const km = profileOf('KM');
    for (const [label, value] of [
      ['Adresse', 'Rue de la Corniche'],
      ['Quartier', 'Badjanani'],
      ['Ville', 'Moroni'],
      ['Île', 'Grande Comore'],
      ['ILE', 'Grande Comore'],
      ['Île de résidence', 'Grande Comore'],
      ['Votre île', 'Grande Comore'],
      ['Île autonome', 'Grande Comore'],
      ['Island', 'Grande Comore'],
      ['Pays de résidence', 'Comores'],
      ['Code postal', 'ask'],
    ] as const)
      expect(fill(label, km), label).toBe(value);
  });

  it('finds the country in a list, never its neighbour', () => {
    expect(fill(select('Pays', ['Éthiopie', 'Djibouti']), profileOf('DJ'))).toBe('Djibouti');
    expect(fill(select('Pays', ['Éthiopie', 'Somalie']), profileOf('DJ'))).toBe('ask');
    const km = profileOf('KM');
    for (const name of ['Comores', 'Union des Comores', 'Comoros'])
      expect(fill(select('Pays', ['Madagascar', 'Mayotte', name]), km), name).toBe(name);
    expect(fill(select('Pays', ['Madagascar', 'Mayotte']), km)).toBe('ask');
  });

  it('finds a région or an island by any of its names, only when whole', () => {
    for (const option of ['Djibouti-ville', 'Ville de Djibouti', 'جيبوتي', 'إقليم جيبوتي'])
      expect(regionOption('DJ', 'Djibouti', ['Ali Sabieh', option]), option).toBe(option);
    for (const option of ["Région d'Arta", 'Région d’Arta', 'عرتا', 'إقليم عرتا'])
      expect(regionOption('DJ', 'Arta', ['Dikhil', option]), option).toBe(option);
    for (const option of ['Tadjoura', 'Région de Tadjourah', 'تاجورة', 'إقليم تجرة'])
      expect(regionOption('DJ', 'Tadjourah', ['Obock', option]), option).toBe(option);
    for (const option of [
      'Ngazidja',
      'NGAZIDJA',
      'Grande Comore (Ngazidja)',
      'Île de Grande Comore',
      'Île autonome de la Grande Comore',
      'القمر الكبرى',
    ])
      expect(regionOption('KM', 'Grande Comore', ['Anjouan', option]), option).toBe(option);
    for (const option of ["Île d'Anjouan", 'Anjouan / Ndzuwani', 'جزيرة أنجوان'])
      expect(regionOption('KM', 'Anjouan', ['Mohéli', option]), option).toBe(option);
    expect(regionOption('KM', 'Mohéli', ['Ngazidja', 'Mayotte'])).toBeNull();
    expect(regionOption('KM', 'Mohéli', ['Anjouan et Mohéli'])).toBeNull();
    expect(regionIn('DJ', 'Tadjourah', 'ar')).toBe('تاجورة');
    expect(regionIn('KM', 'Ngazidja', 'ar')).toBe('القمر الكبرى');
    expect(regionIn('KM', 'موهيلي', 'fr')).toBe('Mohéli');
    expect(regionIn('KM', 'Somewhere', 'ar')).toBe('Somewhere');
  });

  it('asks the parts they do not, and no model may place them', () => {
    const shared = [
      'Commune',
      'Commune de résidence',
      'Province',
      'Préfecture',
      'Département',
      'Arrondissement',
      'Canton',
      'Village',
      'Cité',
      'Lieu de résidence',
      'Boîte postale',
      'B.P.',
      'Adresse postale',
      'Lot',
      'Parcelle',
      'Porte',
      'Ville souhaitée',
      "Ville d'affectation",
      "Ville d'origine",
      'Ville et quartier',
      'Ville et région',
    ];
    const own = {
      DJ: ['Sous-préfecture', 'District', 'Adresse à Djibouti', "Région d'affectation", 'Île'],
      KM: [
        'Région',
        'Île souhaitée',
        "Île d'affectation",
        'Île et ville',
        'Ville / Île',
        'Adresse aux Comores',
        'Région / Île',
      ],
    };
    for (const code of CODES)
      for (const label of [...shared, ...own[code]]) {
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe('ask');
        // Djibouti has no word for "Île", so a model may place it, marked; it is not a part there.
        if (code === 'DJ' && label === 'Île') continue;
        expect(placeable(label, code), `${code} ${label}`).toBe(false);
      }
  });
});

describe('names, phones and pay in French', () => {
  it('fills every given name for "Prénoms", and the whole name in the order of the label', () => {
    expect(fill('Prénoms', profileOf('KM'))).toBe('Zaïnaba Echata');
    expect(fill('Prénom', profileOf('DJ'))).toBe('Hodan');
    expect(fill('Nom et prénoms', profileOf('DJ'))).toBe('Abdillahi Hodan Fathia');
    for (const label of ['Nom', 'Nom de famille'])
      expect(fill(label, profileOf('KM')), label).toBe('Soilihi');
  });

  it('never fills the name, town or phone of something or somebody else', () => {
    for (const code of CODES)
      for (const label of [
        'Nom de naissance',
        'Nom marital',
        "Nom d'usage",
        "Nom de l'employeur",
        'Nom du supérieur hiérarchique',
        'Ville du poste',
        "Adresse de l'entreprise",
        'Téléphone fixe',
        'Téléphone bureau',
        'Autre téléphone',
        'Téléphone du garant',
        'Prénoms du conjoint',
      ])
        expect(['ask', 'yourself'], `${code} ${label}`).toContain(fill(label, profileOf(code)));
  });

  it("fills the pay wanted, only in its period and the country's own francs", () => {
    const own = {
      DJ: ['en DJF', 'en FDJ', '(FD)', 'en francs', 'en francs djiboutiens', 'en francs Djibouti'],
      KM: ['en KMF', 'en FC', '(F.C.)', 'en francs', 'en francs comoriens'],
    };
    for (const code of CODES) {
      const on = profileOf(code);
      for (const label of [
        'Prétentions salariales',
        'Salaire mensuel souhaité',
        ...own[code]
          .filter((one) => !one.endsWith('francs Djibouti'))
          .map((one) => `Prétentions salariales ${one}`),
      ])
        expect(fill(label, on), `${code} ${label}`).toBe('250000');
      for (const label of [
        'Salaire',
        'Salaire actuel',
        'Dernier salaire',
        'Prétentions salariales (par an)',
        'Prétentions salariales en euros',
        'Prétentions salariales en dollars',
        'Prétentions salariales en FCFA',
        'Prétentions salariales en F.C.F.A.',
        'Prétentions salariales en milliers',
        'Prétentions salariales (K DJF)',
        'Prétentions salariales (K FD)',
        'Prétentions salariales (K KMF)',
        'Prétentions salariales en millions de francs',
        `Prétentions salariales en ${code === 'DJ' ? 'KMF' : 'DJF'}`,
      ])
        expect(fill(label, on), `${code} ${label}`).toBe('ask');
    }
    // Pay kept in another currency is never the country's francs.
    for (const [code, saved] of [
      ['DJ', 'USD'],
      ['DJ', 'XOF'],
      ['KM', 'EUR'],
      ['KM', 'CDF'],
    ] as const)
      for (const label of ['Prétentions salariales', 'Prétentions salariales en francs'])
        expect(asksOtherCurrency(label, saved, code), `${code} ${saved} ${label}`).toBe(true);
    // "FC" stays the Congolese franc there.
    expect(asksOtherCurrency('Prétentions salariales en FC', 'CDF', 'CD')).toBe(false);
    expect(asksOtherCurrency('Prétentions salariales en FC', 'KMF', 'CD')).toBe(true);
  });

  it('answers leave to work only from a permit for that country, never for a zone', () => {
    const permit = (country: string) =>
      item('authorization', { country, authorized: 'yes', needsSponsorship: 'no' });
    const question = { type: 'radio' as const, options: ['Oui', 'Non'] };
    for (const [code, names, other] of [
      ['DJ', ['à Djibouti', 'en République de Djibouti'], 'ET'],
      ['KM', ['aux Comores', 'en Union des Comores', 'à Moroni', 'à Anjouan'], 'YT'],
    ] as const) {
      const on = (label: string, country: string) =>
        fill({ ...question, label }, profileOf(code, 'fr', [permit(country)]));
      for (const label of [
        ...names.map((name) => `Êtes-vous autorisé(e) à travailler ${name} ?`),
        'Êtes-vous autorisé(e) à travailler ?',
      ]) {
        expect(on(label, other), `${code} ${label}`).toBe('ask');
        expect(on(label, code), `${code} ${label}`).toBe('Oui');
      }
      for (const label of [
        'Êtes-vous autorisé(e) à travailler dans la zone COMESA ?',
        'Êtes-vous autorisé(e) à travailler (COMESA) ?',
        'Êtes-vous autorisé(e) à travailler, IGAD ?',
        'Êtes-vous autorisé(e) à travailler – SADC ?',
        "Êtes-vous autorisé(e) à travailler dans l'EAC ?",
        "Êtes-vous autorisé(e) à travailler dans l'océan Indien ?",
        'Êtes-vous autorisé(e) à travailler en Éthiopie ?',
        'Êtes-vous autorisé(e) à travailler à Mayotte ?',
        'Êtes-vous autorisé(e) à travailler en France ?',
      ])
        expect(on(label, code), `${code} ${label}`).toBe('ask');
    }
  });
});

describe('forms in Arabic', () => {
  it('fill the names, contact details and address, whatever language the posting is in', () => {
    for (const language of LANGUAGES) {
      const dj = profileOf('DJ', language);
      const km = profileOf('KM', language);
      for (const on of [dj, km]) {
        expect(fill('البريد الإلكتروني', on)).toMatch(/@/);
        expect(fill('رقم الهاتف', on)).toBe(fill('Téléphone', profileOf('DJ')));
        expect(fill('الراتب المتوقع', on)).toBe('250000');
      }
      expect(fill('الاسم الأول', dj)).toBe('Hodan');
      expect(fill('اسم العائلة', dj)).toBe('Abdillahi');
      expect(fill('العنوان', dj)).toBe('Rue de Bender');
      expect(fill('الحي', dj)).toBe('Einguela');
      expect(fill('المدينة', dj)).toBe('Djibouti');
      expect(fill('الإقليم', dj)).toBe('جيبوتي');
      expect(fill('إقليم الإقامة (إلزامي)', dj)).toBe('جيبوتي');
      expect(fill('الرمز البريدي', dj)).toBe('77103');
      expect(fill('بلد الإقامة', dj)).toBe('جيبوتي');
      expect(fill('الجزيرة', km)).toBe('القمر الكبرى');
      expect(fill('الجزيرة التي تقيم فيها', km)).toBe('القمر الكبرى');
      expect(fill('المدينة', km)).toBe('Moroni');
      expect(fill('البلد', km)).toBe('جزر القمر');
    }
  });

  it("ask another country's word for a part, and every label that only holds a known word", () => {
    const shared = [
      'الولاية',
      'المحافظة',
      'المقاطعة',
      'المنطقة',
      'البلدية',
      'القرية',
      'صندوق البريد',
      'العنوان البريدي',
      'عنوان الشركة',
      'المدينة المرغوبة',
      'بلد العمل',
      'اللقب',
      'اسم الشركة',
      'اسم الكفيل',
      'هاتف العمل',
      'الهاتف الثابت',
      'الراتب',
      'الراتب الحالي',
      'الراتب المتوقع بالدولار',
      'الراتب المتوقع بالفرنك الأفريقي',
      'تصريح العمل',
    ];
    const own = {
      DJ: ['الجزيرة', 'إقليم العمل', 'العنوان في جيبوتي', 'الراتب المتوقع بالفرنك القمري'],
      KM: ['الإقليم', 'جزيرة العمل', 'العنوان في جزر القمر', 'الراتب المتوقع بالفرنك الجيبوتي'],
    };
    for (const code of CODES)
      for (const label of [...shared, ...own[code]])
        for (const language of LANGUAGES) {
          expect(fill(label, profileOf(code, language)), `${code} ${language} ${label}`).toBe(
            'ask',
          );
          expect(placeable(label, code, language), `${code} ${language} ${label}`).toBe(false);
        }
  });

  it('ask a bare "الاسم" beside a field for the family name', () => {
    const page = (arabicSurname: boolean): PageParts => ({
      streetNumber: false,
      unit: false,
      arabicSurname,
    });
    for (const code of CODES) {
      const on = profileOf(code, 'ar');
      expect(fill('الاسم', { ...on, page: page(true) })).toBe('ask');
      expect(fill('الاسم', { ...on, page: page(false) })).toBe(fill('الاسم الكامل', on));
    }
  });

  it('fill the pay wanted only in its period and currency', () => {
    expect(fill('الراتب المتوقع بالفرنك الجيبوتي', profileOf('DJ', 'ar'))).toBe('250000');
    expect(fill('الراتب الشهري المتوقع بالفرنك القمري', profileOf('KM', 'ar'))).toBe('250000');
    for (const code of CODES)
      expect(fill('الراتب السنوي المتوقع', profileOf(code, 'ar'))).toBe('ask');
    const pay = { salaryAmount: 900, salaryPeriod: 'month', salaryCurrency: 'XAF' } as never;
    for (const code of CODES)
      expect(arabicPayFits('الراتب المتوقع بالفرنك', pay, code), code).toBe(false);
    expect(arabicPayFits('الراتب المتوقع بالفرنك', pay, 'TD')).toBe(true);
  });

  it('answer leave to work only for the country, from a permission saved for it', () => {
    const radio = (label: string) => ({ label, type: 'radio' as const, options: ['نعم', 'لا'] });
    const permit = (country: string) =>
      item('authorization', { country, authorized: 'yes', needsSponsorship: 'no' });
    for (const [code, places] of [
      ['DJ', ['في جيبوتي', 'بجيبوتي', 'في جمهورية جيبوتي']],
      ['KM', ['في جزر القمر', 'بجزر القمر', 'في الاتحاد القمري']],
    ] as const) {
      const on = (label: string, country: string) =>
        fill(radio(label), profileOf(code, 'ar', [permit(country)]));
      for (const label of [
        'هل يحق لك العمل؟',
        ...places.map((place) => `هل يحق لك العمل ${place}؟`),
      ]) {
        expect(on(label, code), label).toBe('نعم');
        expect(on(label, 'TD'), label).toBe('ask');
      }
      for (const label of [
        'هل يحق لك العمل في تشاد؟',
        'هل يحق لك العمل في فرنسا؟',
        'هل يحق لك العمل في دول الكوميسا؟',
        'هل لديك تصريح عمل؟',
      ])
        expect(on(label, code), label).toBe('ask');
    }
  });

  it('find the option in a list in either language', () => {
    const dj = profileOf('DJ', 'ar');
    expect(fill(select('الإقليم', ['عرتا', 'إقليم جيبوتي']), dj)).toBe('إقليم جيبوتي');
    expect(fill(select('الإقليم', ['Arta', 'Djibouti']), dj)).toBe('Djibouti');
    expect(fill(select('Pays', ['إثيوبيا', 'جيبوتي']), profileOf('DJ', 'fr'))).toBe('جيبوتي');
    const km = profileOf('KM', 'ar');
    expect(fill(select('الجزيرة', ['أنجوان', 'القمر الكبرى']), km)).toBe('القمر الكبرى');
    expect(fill(select('الجزيرة', ['Ndzuwani', 'Ngazidja']), km)).toBe('Ngazidja');
    expect(fill(select('الجزيرة', ['أنجوان', 'موهيلي']), km)).toBe('ask');
  });
});

describe('labels in French and Arabic', () => {
  const SAME = {
    DJ: [
      ['Nom / اللقب', 'Abdillahi'],
      ['Prénom / الاسم', 'Hodan'],
      ['Nom et prénoms / الاسم الكامل', 'Abdillahi Hodan Fathia'],
      ['Quartier / الحي', 'Einguela'],
      ['Région / الإقليم', 'Djibouti'],
      ['Région / المنطقة', 'Djibouti'],
      ['الإقليم / Région', 'جيبوتي'],
      ['Pays / البلد', 'Djibouti'],
      ['Prétentions salariales (FDJ) / الراتب المتوقع', '250000'],
    ],
    KM: [
      ['Nom / الاسم', 'Soilihi'],
      ['Prénoms (الاسم)', 'Zaïnaba Echata'],
      ['Ville / المدينة', 'Moroni'],
      ['Île / الجزيرة', 'Grande Comore'],
      ['الجزيرة / Île', 'القمر الكبرى'],
      ['البلد (Pays)', 'جزر القمر'],
      ['Prétentions salariales (KMF) / الراتب المتوقع', '250000'],
    ],
  } as const;

  it('fill when both halves ask for the same field', () => {
    for (const code of CODES)
      for (const language of LANGUAGES)
        for (const [label, value] of SAME[code])
          expect(fill(label, profileOf(code, language)), `${code} ${language} ${label}`).toBe(
            value,
          );
  });

  it('ask when they differ, or either half asks for something else', () => {
    for (const code of CODES)
      for (const label of [
        'Prénom / اللقب',
        'Ville / الإقليم',
        'Commune / البلدية',
        'Région / الولاية',
        'Ville / الجزيرة',
        'Téléphone fixe / الهاتف',
        'Salaire / الراتب',
        "Nom de l'employeur / الاسم",
        'Nomالاسم',
      ])
        for (const language of LANGUAGES) {
          expect(fill(label, profileOf(code, language)), `${code} ${label}`).toBe('ask');
          expect(placeable(label, code, language), `${code} ${label}`).toBe(false);
        }
  });

  it('pass the guard with the value the planner found, and no other', () => {
    for (const code of CODES)
      for (const language of LANGUAGES)
        for (const label of [
          ...SAME[code].map(([one]) => one),
          'الاسم الكامل',
          'المدينة',
          'رقم الهاتف',
          ...(code === 'DJ' ? ['الإقليم', 'Région'] : ['الجزيرة', 'Île']),
        ]) {
          const field: FormField = { label, type: 'text' };
          const on = profileOf(code, language);
          const found = resolveField(field, on);
          if (found.kind !== 'fill') throw new Error(`${language} ${label}: ${found.kind}`);
          const check = (value: string) =>
            checkFill(
              { field, value, source: found.source },
              { items: on.items, answers: [], language, jobCountry: code },
            );
          expect(check(found.value), `${language} ${label}`).toEqual({ ok: true });
          expect(check('Someone else').ok, label).toBe(false);
        }
  });
});

describe('labels in Arabic that Alex can not read', () => {
  // Two of no known field, one of a part that isn't kept, one of somebody else, one in two languages.
  const UNKNOWN = ['كلمة مجهولة', 'المؤهل المطلوب', 'المحافظة', 'هاتف الكفيل', 'Bidule / كلمة'];

  it('are never placed by a model in Djibouti or the Comoros, as in Chad', () => {
    for (const country of ['DJ', 'KM', 'TD'])
      for (const label of UNKNOWN) {
        expect(asksUnkeptPart(label, country), `${country} ${label}`).toBe(true);
        for (const language of LANGUAGES)
          expect(placeable(label, country, language), `${country} ${language} ${label}`).toBe(
            false,
          );
      }
  });

  it('may still be placed in Egypt', () => {
    for (const label of ['كلمة مجهولة', 'المؤهل المطلوب', 'المحافظة'])
      expect(asksUnkeptPart(label, 'EG'), label).toBe(false);
    expect(mayPlace('كلمة مجهولة', 'ar', 'EG')).toBe(true);
  });
});

describe('released countries', () => {
  it("keep Chad's own words for its parts and its money", () => {
    const read = (label: string) => countryKey(null, label, 'TD');
    expect(read('الولاية')).toBe('region');
    for (const label of ['الإقليم', 'الجزيرة', 'المنطقة', 'هل يحق لك العمل في جيبوتي؟'])
      expect(read(label), label).toBeNull();
    expect(read('Province / الإقليم')).toBe('region');
    expect(read('الراتب المتوقع بالفرنك الجيبوتي')).toBeNull();
    expect(regionOption('TD', 'Kanem', ['إقليم كانم', 'Lac'])).toBeNull();
  });

  it('read an island and "FC" as before', () => {
    for (const country of ['CI', 'TD', 'FR', 'CV', null])
      expect(countryKey(null, 'Île', country), String(country)).toBeNull();
    for (const country of ['CI', 'SN', 'CM'])
      for (const label of ['Cité', 'Province', 'Île'])
        expect(asksUnkeptPart(label, country), `${country} ${label}`).toBe(false);
    expect(asksOtherCurrency('Prétentions salariales en francs', 'XOF', 'CI')).toBe(false);
    expect(asksOtherCurrency('Prétentions salariales (FCFA)', 'XAF', 'TD')).toBe(false);
  });
});

describe('a resume', () => {
  it('loses an ID by its name, in any country', () => {
    for (const name of ['N° ANEFIP', 'N° CNSPS', 'N° CNSS', "Numéro national d'identité", 'N° NIP'])
      for (const line of [`${name}: 1234567890`, `${name}:\n1234567890`])
        expect(removeForbidden(line).trim(), line).toBe('');
  });

  it('keeps ordinary lines with the same words', () => {
    for (const line of [
      'ANEFIP : conseillère, 2015-2018',
      'CNSS : 2016-2020',
      'NIP : déploiement du projet, 2023-2024',
      'CNSPS : gestionnaire de comptes, 2014-2019',
      'D-Money : chef de produit, 2020-2023',
      'MVola : 45 agents formés',
      'Livraison de 350 km par jour',
      'DJ résident, 2012-2016',
      'Clan : jeu de plateau, 2019',
    ])
      expect(removeForbidden(line), line).toBe(line);
  });
});

describe('long texts', () => {
  it('are read fast', () => {
    const timed = (words: string, run: (text: string) => unknown) => {
      const text = words.repeat(Math.ceil(30_000 / words.length));
      const start = performance.now();
      run(text);
      expect(performance.now() - start, words).toBeLessThan(within(1000));
    };
    for (const code of CODES)
      for (const words of [
        'île ',
        'île autonome de ',
        'votre île',
        'région ',
        'cité ',
        'adresse a',
        'الاسم ',
        'nom / الاسم ',
        'fdj ',
        'ا-',
        'هل يحق لك ',
      ])
        timed(words, (label) => {
          asksUnkeptPart(label, code);
          countryKey('region', label, code);
          arabicFormKey(label, code, (key) => key);
        });
    for (const words of ['f', 'f.', 'f ', 'fc', 'f c ', 'fd ', 'f.c. ', 'f c .', 'francs ', 'k '])
      for (const code of CODES) timed(words, (label) => asksOtherCurrency(label, 'KMF', code));
    for (const words of ['mayotte ', 'moroni, ', 'dj ', 'rue de djibouti ', 'gouv.dj', 'km '])
      timed(words, (location) => at(location, `https://${words.trim()}.dj/`));
  });
});

describe('the country of a job', () => {
  it('has names in French, English and Arabic', () => {
    for (const name of [
      'Djibouti',
      'République de Djibouti',
      'Republic of Djibouti',
      'جيبوتي',
      'جمهورية جيبوتي',
    ])
      expect(countryCodeOf(name), name).toBe('DJ');
    for (const name of [
      'Comores',
      'Les Comores',
      'Union des Comores',
      'Comoros',
      'Union of the Comoros',
      'جزر القمر',
      'الاتحاد القمري',
    ])
      expect(countryCodeOf(name), name).toBe('KM');
    expect(countryCodeOf('Mayotte')).toBe('YT');
    expect(countryCodeOf('القمر')).toBeNull();
  });
});

describe('the submit blocker', () => {
  it('never goes on with a button that sends, once the form is filled', () => {
    for (const name of ['Envoyer ma candidature', 'Postuler', 'إرسال الطلب', 'Envoyer / إرسال'])
      expect(clickKind({ role: 'button', name, href: null, filledOnPage: true }), name).not.toBe(
        'go_on',
      );
    // Somali, Afar and Comorian aren't form languages: such a button is unknown, never clicked.
    for (const name of ['Dir codsiga', 'Uendelea', 'Haku'])
      expect(clickKind({ role: 'button', name, href: null, filledOnPage: true }), name).toBe(
        'unknown',
      );
  });
});
