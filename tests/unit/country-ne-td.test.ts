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

const CODES = ['NE', 'TD'] as const;
type Code = (typeof CODES)[number];
const only = { NE: COUNTRY_PACKS.NE!, TD: COUNTRY_PACKS.TD! };

const at = (location: string, url = 'https://jobs.example.com/1') =>
  jobCountryOf({ location, url, formLanguage: 'en', home: null });

const others = fullProfile.filter(
  ({ kind }) =>
    kind !== 'address' && kind !== 'person' && kind !== 'availability' && kind !== 'authorization',
);
const homes: Record<Code, PersonalItem[]> = {
  NE: [
    item('person', {
      firstName: 'Rahila',
      middleName: 'Zeinabou',
      lastName: 'Issoufou',
      country: 'NE',
    }),
    item('address', {
      street: '12, rue du Sahel',
      area: 'Plateau',
      city: 'Niamey',
      region: 'Niamey',
      postalCode: '8001',
      country: 'NE',
    }),
  ],
  TD: [
    item('person', {
      firstName: 'Achta',
      middleName: 'Mariam',
      lastName: 'Mahamat',
      country: 'TD',
    }),
    item('address', {
      street: 'Avenue Mobutu',
      area: 'Moursal',
      city: 'Moundou',
      region: 'Logone Occidental',
      country: 'TD',
    }),
  ],
};
const profileOf = (
  home: Code,
  jobCountry: string | null = home,
  more: PersonalItem[] = [],
  language: Profile['language'] = 'fr',
): Profile => ({
  items: [
    ...others,
    item('availability', {
      salaryAmount: 750000,
      salaryPeriod: 'month',
      salaryCurrency: home === 'NE' ? 'XOF' : 'XAF',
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
/** Chad's own, on a posting in Arabic unless told otherwise. */
const chad = (language: Profile['language'] = 'ar', more: PersonalItem[] = []) =>
  profileOf('TD', 'TD', more, language);
const LANGUAGES = ['fr', 'ar', 'en'] as const;
/** A label as the planner and the guard read it on a Chadian form posted in `language`. */
const read = (label: string, language: Profile['language']) => labelLanguage(label, language, 'TD');
const mayPlaceInChad = (label: string, language: Profile['language']) =>
  mayPlace(label, read(label, language), 'TD');

describe('the packs', () => {
  it('are registered, unchecked, with their languages and conventions', () => {
    for (const code of CODES) {
      const pack = packFor(code)!;
      expect(pack.code).toBe(code);
      expect(pack.address).toEqual({ splitNumber: false, registered: false });
      expect(pack.usEqualOpportunity).toBe(false);
      expect(pack.verified).toBe(false);
      expect(pack.sources.length).toBeGreaterThanOrEqual(10);
    }
    expect(packFor('NE')!.languages).toEqual(['fr']);
    expect(packFor('NE')!.formLanguages).toEqual(['fr', 'en']);
    expect(packFor('TD')!.languages).toEqual(['fr', 'ar']);
    expect(packFor('TD')!.formLanguages).toEqual(['fr', 'ar', 'en']);
    expect(resumeConventions('NE')).toEqual({ note: true, spots: [] });
    expect(resumeConventions('TD')).toEqual({ note: false, spots: [] });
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

  it('count names of employers and ordinary words only on Chadian or Nigerien forms', () => {
    // One rule for both: what never takes a line out of a resume is no other country's label.
    for (const code of CODES)
      for (const { id, onlyOn, formOnly } of [
        ...packFor(code)!.idFields,
        ...packFor(code)!.sensitiveQuestions,
      ])
        if (id.startsWith('arabic-') || id === 'bare-names')
          expect(onlyOn, id).toBe(formOnly ? 'country' : undefined);
    for (const label of ['ONAPE', 'ANPE'])
      for (const country of ['FR', 'CI', 'US'])
        expect(yourselfReason(label, 'fr', country), `${country} ${label}`).toBeNull();
    for (const label of ['Années à la CNSS', "Expérience à l'ANPE", "Expérience à l'ONAPE"])
      for (const code of CODES) expect(yourselfReason(label, 'fr', code), label).toBeNull();
  });
});

describe('what is left to the person', () => {
  it('the ID numbers and bank details, by their labels', () => {
    const shared = [
      'CNI',
      'N° CNI',
      "N° de pièce d'identité",
      "Carte nationale d'identité",
      'Passeport',
      'N° de passeport',
      'Numéro de permis de conduire',
      'RIB',
      'IBAN',
      'Airtel Money',
      'Numéro de sécurité sociale',
      'NIF',
      'N° NIF',
      "N° d'identification fiscale",
    ];
    const own = {
      NE: [
        'CNSS',
        'N° CNSS',
        'Matricule CNSS',
        'ANPE',
        'N° ANPE',
        'N° de la carte ANPE',
        'CIB-AES',
      ],
      TD: [
        'NNI',
        'N° NNI',
        "Numéro national d'identification",
        'CNPS',
        'N° CNPS',
        'Matricule CNPS',
        'ONAPE',
        'N° de la carte ONAPE',
        'الرقم الوطني',
        'الرقم الوطني (NNI)',
        'رقم الهوية',
        'رقم بطاقة الهوية',
        'بطاقة التعريف الوطنية',
        'رقم جواز السفر',
        'الرقم الضريبي',
        'رقم الضمان الاجتماعي',
        'رقم الحساب البنكي',
        'رقم رخصة القيادة',
        'N° de passeport / رقم جواز السفر',
        "Carte d'identité / بطاقة الهوية",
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
        'Lieu de naissance',
        'Âge',
        'Sexe',
        'Situation matrimoniale',
        'État matrimonial',
        "Nombre d'épouses",
        "Nombre d'enfants",
        'Nationalité',
        'Ethnie',
        'Religion',
        'Origine sociale',
        'Handicap',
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
      ])
        expect(yourselfReason(label, 'fr', code), `${code} ${label}`).toBe('sensitive');
    for (const label of ['Drépanocytose', 'Certificat médical'])
      expect(yourselfReason(label, 'fr', 'NE'), label).toBe('sensitive');
    for (const label of ["Province d'origine", "Village d'origine", 'Clan', 'Tribu'])
      expect(yourselfReason(label, 'fr', 'TD'), label).toBe('sensitive');
  });

  it('the personal questions in Arabic, and in both languages', () => {
    for (const label of [
      'تاريخ الميلاد',
      'تاريخ ومكان الميلاد',
      'مكان الميلاد',
      'السن',
      'الجنس',
      'الجنسية',
      'الديانة',
      'الحالة الاجتماعية',
      'الحالة العائلية',
      'الوضع العائلي',
      'عدد الأطفال',
      'عدد الزوجات',
      'القبيلة',
      'الإثنية',
      'العرق',
      'الأصل العرقي',
      'الولاية الأصلية',
      'مسقط الرأس',
      'الانتماء السياسي',
      'الانتماء النقابي',
      'الحالة الصحية',
      'فصيلة الدم',
      'الإعاقة',
      'السوابق العدلية',
      'السجل العدلي',
      'الخدمة العسكرية',
      'اسم الأب',
      'اسم الأم',
      'اسم الجد',
      'اسم الزوج',
      'الاسم قبل الزواج',
      'شخص للاتصال به',
      'رقم هاتف شخص للاتصال في حالة الطوارئ',
      'تصريح الإقامة',
      'صورة شخصية',
      'الطول',
      'Date de naissance / تاريخ الميلاد',
      'Situation matrimoniale / الحالة الاجتماعية',
      'الجنسية / Nationalité',
      'Ethnie / القبيلة',
    ])
      for (const language of LANGUAGES) {
        expect(yourselfReason(label, read(label, language), 'TD'), `${language} ${label}`).toBe(
          'sensitive',
        );
        expect(fill(label, chad(language)), label).toBe('yourself');
        expect(mayPlaceInChad(label, language), label).toBe(false);
      }
  });

  it('but not ordinary questions beside them', () => {
    for (const code of CODES)
      for (const label of ['Avez-vous le permis de conduire ?', 'Commune', 'Département', 'Canton'])
        expect(yourselfReason(label, 'fr', code), label).toBeNull();
    for (const label of [
      'الاسم الكامل',
      'العنوان',
      'الولاية',
      'المحافظة',
      'الراتب المتوقع',
      'سنوات الخبرة',
      'رقم الهاتف',
      'هل عمرك 18 سنة أو أكثر؟',
      'لماذا ترغب في العمل معنا؟',
    ])
      expect(yourselfReason(label, 'ar', 'TD'), label).toBeNull();
  });
});

describe('the address', () => {
  it('is asked as each country writes it', () => {
    const ne = addressLayout('NE');
    expect(ne.rows.flat()).toEqual(['street', 'area', 'postalCode', 'city', 'region']);
    expect(ne.labels).toMatchObject({ area: 'neighborhood', region: 'region' });
    expect(ne.regions).toHaveLength(8);
    expect(ne.required).not.toContain('postalCode');
    const td = addressLayout('TD');
    expect(td.rows.flat()).toEqual(['street', 'area', 'city', 'region']);
    expect(td.labels).toMatchObject({ area: 'neighborhood', region: 'province' });
    expect(td.regions).toHaveLength(23);
    // Every province in Arabic too, none twice.
    expect(td.regions.every(({ names }) => names.some(holdsArabic))).toBe(true);
    const all = td.regions.flatMap(({ names }) => names);
    expect(new Set(all).size).toBe(all.length);
  });

  it('is one line, the quartier in it', () => {
    const { data } = homes.NE[1]! as { data: Parameters<typeof addressLine>[0] };
    expect(addressLine(data)).toContain('12, rue du Sahel, Plateau');
    expect(addressLine(data)).toContain('8001 Niamey');
  });

  it('fills the parts Your details keep', () => {
    const ne = profileOf('NE');
    expect(fill('Adresse', ne)).toBe('12, rue du Sahel');
    expect(fill('Quartier', ne)).toBe('Plateau');
    expect(fill('Ville', ne)).toBe('Niamey');
    expect(fill('Région', ne)).toBe('Niamey');
    expect(fill('Code postal', ne)).toBe('8001');
    expect(fill('Pays de résidence', ne)).toBe('Niger');
    // Never its neighbour in a list.
    expect(fill({ label: 'Pays', type: 'select', options: ['Nigeria', 'Mali'] }, ne)).toBe('ask');
    expect(fill({ label: 'Pays', type: 'select', options: ['Nigeria', 'Niger'] }, ne)).toBe(
      'Niger',
    );
    const td = profileOf('TD');
    expect(fill('Adresse', td)).toBe('Avenue Mobutu');
    expect(fill('Quartier', td)).toBe('Moursal');
    expect(fill('Ville', td)).toBe('Moundou');
    expect(fill('Province', td)).toBe('Logone Occidental');
    expect(fill('Région', td)).toBe('Logone Occidental');
    expect(fill('Pays', td)).toBe('Tchad');
    expect(fill('Code postal', td)).toBe('ask');
  });

  it("finds a province only by its whole name, in either of Chad's languages", () => {
    const options = ['Logone Oriental', 'Logone Occidental', 'Mayo-Kebbi Est'];
    expect(regionOption('TD', 'Logone Occidental', options)).toBe('Logone Occidental');
    expect(regionOption('TD', 'Ennedi-Est', options)).toBeNull();
    expect(regionOption('TD', 'Logone Occidental', ['لوغون الشرقي', 'ولاية لوغون الغربي'])).toBe(
      'ولاية لوغون الغربي',
    );
    expect(regionOption('TD', 'Logone Occidental', ['لوقون الغربي / Logone Occidental'])).toBe(
      'لوقون الغربي / Logone Occidental',
    );
    expect(regionIn('TD', 'Ouaddaï', 'ar')).toBe('ودّاي');
    expect(regionIn('TD', 'كانم', 'fr')).toBe('Kanem');
    expect(regionIn('TD', "N'Djamena", 'en')).toBe("N'Djamena");
    expect(regionIn('TD', 'Somewhere', 'ar')).toBe('Somewhere');
  });

  it('asks the parts they do not, and no model may place them', () => {
    const shared = [
      'Commune',
      'COMMUNE',
      'Commune de résidence',
      'Département',
      'Arrondissement',
      'Canton',
      'Village',
      'Lieu de résidence',
      'Boîte postale',
      'B.P.',
      'Adresse postale',
      'Porte',
      'N° de porte',
      'Concession',
      'Lot',
      'Ville souhaitée',
      "Ville d'affectation",
      "Ville d'origine",
    ];
    const own = {
      NE: [
        'Province',
        'Communauté urbaine',
        'Adresse au Niger',
        'Arrondissement communal',
        "Région d'origine",
      ],
      TD: ['Carré', 'CARRE', 'Sous-préfecture', 'Adresse au Tchad', 'Adresse à N’Djamena'],
    };
    for (const code of CODES)
      for (const label of [...shared, ...own[code]]) {
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe('ask');
        expect(mayPlace(label, 'fr', code), `${code} ${label}`).toBe(false);
      }
  });
});

describe('names, phones and pay in French', () => {
  it('fills every given name for "Prénoms", and the whole name in the order of the label', () => {
    expect(fill('Prénoms', profileOf('NE'))).toBe('Rahila Zeinabou');
    expect(fill('Prénom', profileOf('TD'))).toBe('Achta');
    expect(fill('Nom et prénoms', profileOf('TD'))).toBe('Mahamat Achta Mariam');
    for (const label of ['Nom', 'NOM', 'Nom de famille', 'Nom de famille (en majuscule)'])
      expect(fill(label, profileOf('NE')), label).toBe('Issoufou');
  });

  it('never fills the name, town or phone of something or somebody else', () => {
    for (const code of CODES)
      for (const label of [
        'Nom de naissance',
        'Nom marital',
        "Nom d'usage",
        "Nom de l'employeur",
        'Nom du référent',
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

  it('fills the pay wanted, only in its period and currency', () => {
    for (const code of CODES) {
      const on = profileOf(code);
      for (const label of ['Prétentions salariales', 'Salaire mensuel souhaité'])
        expect(fill(label, on), label).toBe('750000');
      for (const label of [
        'Salaire',
        'Salaire actuel',
        'Dernier salaire',
        'Prétentions salariales (par an)',
        'Prétentions salariales en euros',
      ])
        expect(fill(label, on), label).toBe('ask');
    }
  });

  it('answers leave to work only from a permit for that country, never for a zone', () => {
    const permit = (country: string) =>
      item('authorization', { country, authorized: 'yes', needsSponsorship: 'no' });
    const question = { label: '', type: 'radio' as const, options: ['Oui', 'Non'] };
    for (const [code, name, other] of [
      ['NE', 'au Niger', 'NG'],
      ['TD', 'au Tchad', 'CM'],
    ] as const) {
      const on = (label: string, country: string) =>
        fill({ ...question, label }, profileOf(code, code, [permit(country)]));
      for (const label of [
        `Êtes-vous autorisé(e) à travailler ${name} ?`,
        'Êtes-vous autorisé(e) à travailler ?',
      ]) {
        expect(on(label, other), `${code} ${label}`).toBe('ask');
        expect(on(label, code), `${code} ${label}`).toBe('Oui');
      }
      for (const zone of [
        'dans la zone CEMAC',
        "dans l'espace UEMOA",
        'dans la CEDEAO',
        "dans l'AES",
      ])
        expect(on(`Êtes-vous autorisé(e) à travailler ${zone} ?`, code), zone).toBe('ask');
    }
    expect(
      fill(
        { ...question, label: 'Êtes-vous autorisé à travailler au Nigeria ?' },
        profileOf('NE', 'NE', [permit('NE')]),
      ),
    ).toBe('ask');
  });
});

describe('Chadian forms in Arabic', () => {
  it('fill the names, contact details and address, whatever language the posting is in', () => {
    for (const language of LANGUAGES) {
      const on = chad(language);
      expect(fill('الاسم الكامل', on)).toBe(fill('Full name', { ...on, language: 'en' }));
      expect(fill('الاسم الأول', on)).toBe('Achta');
      expect(fill('اسم العائلة', on)).toBe('Mahamat');
      expect(fill('البريد الإلكتروني', on)).toMatch(/@/);
      expect(fill('رقم الهاتف', on)).toBe(fill('Téléphone', profileOf('TD')));
      expect(fill('الهاتف المحمول', on)).toBe(fill('Téléphone', profileOf('TD')));
      expect(fill('العنوان', on)).toBe('Avenue Mobutu');
      expect(fill('الحي', on)).toBe('Moursal');
      expect(fill('المدينة', on)).toBe('Moundou');
      expect(fill('الولاية', on)).toBe('لوغون الغربي');
      expect(fill('بلد الإقامة', on)).toBe('تشاد');
      expect(fill('الراتب المتوقع', on)).toBe('750000');
      // Notes change nothing.
      expect(fill('الولاية *', on)).toBe('لوغون الغربي');
      expect(fill('المدينة (إلزامي)', on)).toBe('Moundou');
      expect(fill('يرجى إدخال المدينة', on)).toBe('Moundou');
    }
  });

  it('ask every other label that only holds one of those words, and never let a model place it', () => {
    for (const label of [
      'المحافظة',
      'المقاطعة',
      'الإقليم',
      'المنطقة',
      'الدائرة',
      'البلدية',
      'القرية',
      'الكانتون',
      'المربع',
      'محل الإقامة',
      'مكان السكن',
      'صندوق البريد',
      'ص.ب',
      'العنوان البريدي',
      'العنوان الدائم',
      'العنوان في تشاد',
      'عنوان الشركة',
      'المدينة والولاية',
      'مدينة العمل',
      'المدينة المرغوبة',
      'ولاية العمل',
      'بلد العمل',
      'اللقب',
      'الكنية',
      'الاسم الشخصي',
      'الاسم العائلي',
      'اللقب والاسم',
      'اسم الشركة',
      'اسم المستخدم',
      'اسم الكفيل',
      'اسم المرجع',
      'هاتف العمل',
      'هاتف المنزل',
      'الهاتف الثابت',
      'رقم هاتف آخر',
      'هاتف المرجع',
      'رقم الواتساب',
      'الراتب',
      'الراتب الحالي',
      'آخر راتب',
      'الراتب اليومي المتوقع',
      'الراتب المتوقع بالدولار',
      'الراتب المتوقع باليورو',
      'الموقع',
      'تصريح العمل',
    ])
      for (const language of LANGUAGES) {
        expect(fill(label, chad(language)), `${language} ${label}`).toBe('ask');
        expect(mayPlaceInChad(label, language), `${language} ${label}`).toBe(false);
      }
  });

  it('ask a bare "الاسم" beside a field for the family name', () => {
    const page = (arabicSurname: boolean): PageParts => ({
      streetNumber: false,
      unit: false,
      arabicSurname,
    });
    expect(fill('الاسم', { ...chad(), page: page(true) })).toBe('ask');
    expect(fill('الاسم', { ...chad(), page: page(false) })).toBe(fill('الاسم الكامل', chad()));
    // The French beside it settles it.
    expect(fill('Nom / الاسم', { ...chad(), page: page(true) })).toBe('Mahamat');
  });

  it('fill the pay wanted only in its period and currency', () => {
    expect(fill('الراتب الشهري المتوقع', chad())).toBe('750000');
    expect(fill('الراتب المتوقع بالفرنك الأفريقي', chad())).toBe('750000');
    expect(fill('الراتب السنوي المتوقع', chad())).toBe('ask');
    const pay = { salaryAmount: 900, salaryPeriod: 'month', salaryCurrency: 'USD' } as never;
    expect(arabicPayFits('الراتب المتوقع بالفرنك', pay, 'TD')).toBe(false);
    expect(arabicPayFits('الراتب المتوقع', pay, 'TD')).toBe(true);
  });

  it('answer leave to work only for Chad, from a permission saved for it', () => {
    const permit = (country: string) =>
      item('authorization', { country, authorized: 'yes', needsSponsorship: 'no' });
    const radio = (label: string, options = ['نعم', 'لا']) => ({
      label,
      type: 'radio' as const,
      options,
    });
    for (const label of [
      'هل يحق لك العمل في تشاد؟',
      'هل أنت مصرح لك بالعمل بتشاد؟',
      'هل يحق لك العمل؟',
    ]) {
      expect(fill(radio(label), chad('ar', [permit('TD')])), label).toBe('نعم');
      expect(fill(radio(label, ['Oui', 'Non']), chad('ar', [permit('TD')])), label).toBe('Oui');
      expect(fill(radio(label), chad('ar', [permit('CM')])), label).toBe('ask');
    }
    for (const label of [
      'هل يحق لك العمل في الكاميرون؟',
      'هل يحق لك العمل في منطقة السيماك؟',
      'هل يحق لك العمل دون تصريح؟',
      'هل لديك تصريح عمل؟',
      'هل تحتاج إلى كفالة؟',
    ])
      expect(fill(radio(label), chad('ar', [permit('TD')])), label).toBe('ask');
  });

  it('find the option in a list in either language', () => {
    const list = (label: string, options: string[]) => ({
      label,
      type: 'select' as const,
      options,
    });
    expect(fill(list('الولاية', ['لوغون الشرقي', 'لوغون الغربي']), chad())).toBe('لوغون الغربي');
    expect(fill(list('الولاية', ['Logone Oriental', 'Logone Occidental']), chad())).toBe(
      'Logone Occidental',
    );
    expect(fill(list('البلد', ['Cameroun', 'Tchad']), chad())).toBe('Tchad');
    expect(fill(list('Pays', ['الكاميرون', 'تشاد']), chad('fr'))).toBe('تشاد');
    expect(fill(list('الولاية', ['كانم', 'ماندول']), chad())).toBe('ask');
  });
});

describe('Chadian labels in French and Arabic', () => {
  it('fill when both halves ask for the same field, in the language of the first', () => {
    for (const language of LANGUAGES) {
      const on = chad(language);
      for (const [label, value] of [
        ['Nom / اللقب', 'Mahamat'],
        ['Nom / الاسم', 'Mahamat'],
        ['اللقب / Nom', 'Mahamat'],
        ['Prénom / الاسم', 'Achta'],
        ['Prénom الاسم الشخصي', 'Achta'],
        ['Prénoms (الاسم)', 'Achta Mariam'],
        ['Nom et prénoms / الاسم الكامل', 'Mahamat Achta Mariam'],
        ['الاسم الكامل / Nom et prénoms', 'Mahamat Achta Mariam'],
        ['Quartier / الحي', 'Moursal'],
        ['Ville / المدينة', 'Moundou'],
        ['Adresse / العنوان *', 'Avenue Mobutu'],
        ['Province / الولاية', 'Logone Occidental'],
        ['Province / المقاطعة', 'Logone Occidental'],
        ['الولاية / Province', 'لوغون الغربي'],
        ['Pays / البلد', 'Tchad'],
        ['البلد (Pays)', 'تشاد'],
        ['Prétentions salariales / الراتب المتوقع', '750000'],
        ['Prétentions salariales (FCFA) / الراتب المتوقع', '750000'],
      ] as const)
        expect(fill(label, on), `${language} ${label}`).toBe(value);
      expect(fill('E-mail / البريد الإلكتروني', on)).toMatch(/@/);
      expect(fill('Téléphone / الهاتف', on)).toMatch(/\d/);
    }
  });

  it('ask when they differ, or either half asks for something else', () => {
    for (const label of [
      'Prénom / اللقب',
      'Ville / الولاية',
      'Commune / البلدية',
      'Département / المحافظة',
      'Ville / المحافظة',
      'Téléphone fixe / الهاتف',
      'Téléphone / هاتف العمل',
      "Nom de l'employeur / الاسم",
      'Salaire actuel / الراتب',
      'Salaire / الراتب',
      'Adresse postale / العنوان',
      'Prétentions salariales (par an) / الراتب المتوقع',
      'رقم الهاتف (WhatsApp)',
      // Two scripts in one word, which once had no end.
      'Nomالاسم',
      'Pays (البلدBLD)',
    ])
      for (const language of LANGUAGES) {
        expect(fill(label, chad(language)), `${language} ${label}`).toBe('ask');
        expect(mayPlaceInChad(label, language), `${language} ${label}`).toBe(false);
      }
  });

  it('pass the guard with the value the planner found', () => {
    for (const language of LANGUAGES)
      for (const label of [
        'Nom / اللقب',
        'الاسم الكامل',
        'الاسم',
        'الولاية / Province',
        'Province / الولاية',
        'الولاية',
        'البلد (Pays)',
        'الحي',
        'رقم الهاتف',
        'الراتب المتوقع',
      ]) {
        const field: FormField = { label, type: 'text' };
        const on = chad(language);
        const found = resolveField(field, on);
        if (found.kind !== 'fill') throw new Error(`${language} ${label}: ${found.kind}`);
        const check = (value: string) =>
          checkFill(
            { field, value, source: found.source },
            {
              items: on.items,
              answers: [],
              language,
              jobCountry: 'TD',
            },
          );
        expect(check(found.value), `${language} ${label}`).toEqual({ ok: true });
        expect(check('Someone else').ok, label).toBe(false);
      }
  });
});

describe('released countries', () => {
  const eg: Profile = {
    ...profileOf('TD', 'EG', [], 'ar'),
    items: [
      ...others,
      item('availability', { salaryAmount: 750000, salaryPeriod: 'month', salaryCurrency: 'EGP' }),
      item('person', { firstName: 'Achta', lastName: 'Mahamat', country: 'EG' }),
      item('address', {
        street: '15 شارع التحرير',
        city: 'الدقي',
        region: 'الجيزة',
        country: 'EG',
      }),
    ],
  };

  it("fill Egypt's Arabic forms as before", () => {
    const on = eg;
    // These are read by any word in the label, and the governorate is المحافظة.
    expect(fill('المحافظة', on)).toBe('الجيزة');
    expect(fill('المنطقة', on)).toBe('الجيزة');
    expect(fill('الراتب', on)).toBe('750000');
    expect(fill('الكنية', on)).toBe('Mahamat');
    expect(fill('العنوان في القاهرة', on)).toBe('15 شارع التحرير');
    expect(
      fill('الاسم', { ...on, page: { streetNumber: false, unit: false, arabicSurname: true } }),
    ).toBe('Achta Mahamat');
    for (const label of ['الرقم القومي', 'رقم البطاقة'])
      expect(yourselfReason(label, 'ar', 'EG'), label).toBe('id');
  });

  it('leave only what can be nothing but an ID or a personal detail to the person', () => {
    const { idFields, sensitiveQuestions, ...rest } = packFor('TD')!;
    const scoped = {
      TD: {
        ...rest,
        idFields: idFields.filter(({ onlyOn }) => onlyOn),
        sensitiveQuestions: sensitiveQuestions.filter(({ onlyOn }) => onlyOn),
      },
    };
    const words = [...scoped.TD.idFields, ...scoped.TD.sensitiveQuestions]
      .filter(({ id }) => id.startsWith('arabic-') && !id.includes('birth'))
      .flatMap(({ labels, exact }) => [...(labels.ar ?? []), ...(exact?.ar ?? [])]);
    expect(words).toContain('البيانات المصرفية');
    for (const label of words) {
      expect(isIdLabel(label, scoped, undefined, 'fill'), label).toBe(false);
      for (const country of ['EG', 'US', 'FR'])
        expect(yourselfReason(label, 'ar', country, { packs: scoped }), label).not.toBe('id');
    }
    // A US form's equal-opportunity question in Arabic, answered from the person's own answer.
    expect(isSensitiveLabel('الأصل العرقي', COUNTRY_PACKS, 'fill')).toBe(false);
    expect(yourselfReason('الأصل العرقي', 'ar', 'TD')).toBe('sensitive');
    // Refused on any form in Arabic, wherever the job is.
    for (const country of ['EG', 'US', 'TD', null])
      for (const label of ['الرقم الوطني', 'رقم التعريف الوطني', 'الرقم الضريبي', 'رقم الحساب'])
        expect(yourselfReason(label, 'ar', country), `${country} ${label}`).toBe('id');
  });

  it('fill French forms as before', () => {
    for (const country of ['CH', 'BE', 'US', null]) {
      const on = profileOf('NE', country);
      expect(fill('Province', on), String(country)).toBe('Niamey');
      expect(fill('Commune', on), String(country)).toBe('Niamey');
      expect(fill('Salaire', on), String(country)).toBe('750000');
    }
    for (const country of ['CI', 'SN'])
      for (const label of ['Province', 'Concession', 'Lot'])
        expect(asksUnkeptPart(label, country), `${country} ${label}`).toBe(false);
  });
});

describe('a resume', () => {
  it('loses an ID, an account or a personal detail by its name, in any country', () => {
    for (const name of [
      'الرقم الوطني',
      'رقم التعريف الوطني',
      'رقم بطاقة التعريف',
      'بطاقة الهوية',
      'الرقم الضريبي',
      'الرقم الجبائي',
      'رقم الضمان الاجتماعي',
      'رقم الحساب',
      'الآيبان',
      'N° ONAPE',
      'N° ANPE',
      'CIB-AES',
      "N° d'identification fiscale",
    ])
      for (const line of [
        `${name}: 1234567890`,
        `${name} : ١٢٣٤٥٦٧٨٩٠`,
        `${name}:\n1234567890`,
        `${name}:\n١٢٣٤٥٦٧٨٩٠`,
      ])
        expect(removeForbidden(line).trim(), line).toBe('');
    for (const line of [
      'الانتماء العرقي: قرعان',
      'القبيلة: سارا',
      'مسقط الرأس: موندو',
      'الوضع العائلي: متزوج',
      'فصيلة الدم: O+',
      'الانتماء السياسي: مستقل',
    ])
      expect(removeForbidden(line).trim(), line).toBe('');
  });

  it('keeps ordinary lines with the same words', () => {
    for (const line of [
      'تحليل البيانات المصرفية: تقارير شهرية',
      'فتح الحساب البنكي للعملاء: 300 عميل',
      'تصميم الهوية البصرية: 12 علامة تجارية',
      'الهوية الوطنية: رسالة ماجستير، 2015',
      'مشروع بطاقة الهوية الوطنية: تسجيل 45000 شخص',
      'تطوير محفظة إلكترونية: 3 تطبيقات',
      'موبايل موني: وكيل مبيعات، 2019-2021',
      'عدد الأطفال: 25 في القسم',
      'الفئة العمرية: 6-12 سنة',
      'الحالة المدنية: كاتب، بلدية أنجمينا، 2015-2018',
      'استخراج تصريح الإقامة للموظفين: 40 ملفا',
      'تحديد فصيلة الدم للمتبرعين: 300 عينة',
      'متابعة الحالة الصحية للمرضى: 20 سريرا',
      'CNPS : 2016-2020',
      'ANPE : conseiller, 2015-2018',
    ])
      expect(removeForbidden(line), line).toBe(line);
  });
});

describe('long texts', () => {
  it('are read fast', () => {
    const long = (words: string) => words.repeat(Math.ceil(30_000 / words.length));
    const timed = (words: string, run: (text: string) => unknown) => {
      const start = performance.now();
      run(long(words));
      expect(performance.now() - start, words).toBeLessThan(within(1000));
    };
    for (const code of CODES)
      for (const words of ['canton ', 'carré/', 'lot ', 'adresse a', 'n° de la ', 'province '])
        timed(words, (label) => {
          asksUnkeptPart(label, code);
          countryKey('region', label, code);
        });
    for (const words of [
      'الاسم ',
      'الراتب المتوقع ',
      'هل يحق لك ',
      'nom / الاسم ',
      'ا',
      'fcfa ',
      'يرجى إدخال ',
      '/ ',
      'ا-',
    ])
      timed(words, (label) => {
        arabicFormKey(label, 'TD', (key) => key);
        countryKey('region', label, 'TD');
        arabicPayFits(label, { salaryCurrency: 'XAF' } as never, 'TD');
      });
    for (const words of ['niger ', 'minna, ', 'lac ', 'n ', "n'", 'delta du ', 'rue du tchad '])
      timed(words, (location) => at(location));
  });
});

describe('the country of a job', () => {
  it('has names in French, English and Arabic', () => {
    for (const name of ['Niger', 'République du Niger', 'Republic of Niger', 'النيجر', 'NE'])
      expect(countryCodeOf(name), name).toBe('NE');
    for (const name of [
      'Tchad',
      'Chad',
      'République du Tchad',
      'Republic of Chad',
      'تشاد',
      'جمهورية تشاد',
    ])
      expect(countryCodeOf(name), name).toBe('TD');
    expect(countryCodeOf('Nigeria')).toBe('NG');
    expect(countryCodeOf('نيجيريا')).toBe('NG');
  });
});

describe('the submit blocker', () => {
  it('never goes on with a French or Arabic button that sends, once the form is filled', () => {
    for (const name of [
      'Envoyer ma candidature',
      'Postuler',
      'Valider',
      'إرسال الطلب',
      'إرسال',
      'تقديم الطلب',
      'Envoyer / إرسال',
      'Postuler / تقديم الطلب',
    ])
      expect(clickKind({ role: 'button', name, href: null, filledOnPage: true }), name).not.toBe(
        'go_on',
      );
  });
});
