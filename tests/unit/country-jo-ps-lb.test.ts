import { describe, expect, it } from 'vitest';
import { DEFAULT_AGENT_LIMITS } from '@shared/apply';
import { COUNTRY_PACKS, packFor } from '@shared/countries';
import { tellsOfOnesLife } from '@shared/countries/ar-jo-ps-lb';
import { addressLayout, regionIn, regionOption } from '@shared/countries/address';
import { addressLine } from '@shared/countries/address-line';
import { countryCodeOf } from '@shared/countries/names';
import { resumeConventions } from '@shared/countries/resume';
import type { FormLanguage } from '@shared/languages';
import type { PersonalItem } from '@shared/personal';
import { lebaneseHalves, lebanesePayInEnglish } from '../../src/main/fill/jo-ps-lb';
import { planPage } from '../../src/main/fill/plan-page';
import { mayPlace, resolveField, type FormField, type Profile } from '../../src/main/fill/resolve';
import {
  isIdLabel,
  isNeverDrafted,
  isSensitiveLabel,
  yourselfReason,
} from '../../src/main/fill/yourself';
import { checkFill } from '../../src/main/harness/guards/fill';
import { clickKind } from '../../src/main/harness/guards/submit';
import { jobCountryOf } from '../../src/main/jobs/country';
import { draftDetails, draftRefusal, mayKeep } from '../../src/main/personal/draft';
import { fullProfile, item } from '../fixtures/forms/common-fields';
import { startMockAts } from '../fixtures/mock-ats';
import { within } from '../speed';

const CODES = ['JO', 'PS', 'LB'] as const;
type Code = (typeof CODES)[number];
/** Every country asked in the tests of what is kept and drafted: the three, one released, and none known. */
const EVERYWHERE = [...CODES, 'US', null];

const at = (
  location: string,
  {
    url = 'https://jobs.example.com/1',
    formLanguage = 'en',
    home = null,
  }: { url?: string; formLanguage?: string; home?: string | null } = {},
) => jobCountryOf({ location, url, formLanguage, home });

const others = fullProfile.filter(
  ({ kind }) => !['address', 'person', 'availability', 'authorization', 'phone'].includes(kind),
);
const pay = (salaryAmount: number, salaryCurrency: string, salaryPeriod = 'month') =>
  item('availability', { salaryAmount, salaryPeriod, salaryCurrency });
const permit = (country: string) =>
  item('authorization', { country, authorized: 'yes', needsSponsorship: 'no' });
const homes: Record<Code, PersonalItem[]> = {
  JO: [
    item('person', { firstName: 'Lina', middleName: '', lastName: 'Haddad', country: 'JO' }),
    item('address', {
      street: '12 Rainbow Street',
      area: 'Jabal Amman',
      city: 'Amman',
      region: 'Amman',
      postalCode: '11181',
      country: 'JO',
    }),
    item('phone', { number: '+962 79 012 3456', primary: true }),
    pay(900, 'JOD'),
    permit('JO'),
  ],
  PS: [
    item('person', { firstName: 'Yara', middleName: '', lastName: 'Nasser', country: 'PS' }),
    item('address', {
      street: 'Al-Irsal Street',
      area: 'Al-Masyoun',
      city: 'Ramallah',
      region: 'Ramallah and al-Bireh',
      postalCode: '',
      country: 'PS',
    }),
    item('phone', { number: '+970 59 912 3456', primary: true }),
    pay(4500, 'ILS'),
    permit('PS'),
  ],
  LB: [
    item('person', { firstName: 'Maya', middleName: '', lastName: 'Khoury', country: 'LB' }),
    item('address', {
      street: 'Gouraud Street',
      area: 'Gemmayzeh',
      city: 'Beirut',
      region: 'Beirut',
      postalCode: '',
      country: 'LB',
    }),
    item('phone', { number: '+961 71 123 456', primary: true }),
    pay(1500, 'USD'),
    permit('LB'),
  ],
};
const profileOf = (
  home: Code,
  jobCountry: string | null = home,
  language: FormLanguage = 'en',
  changed: PersonalItem[] = [],
): Profile => ({
  items: [
    ...others,
    ...homes[home].filter(({ kind }) => !changed.some((one) => one.kind === kind)),
    ...changed,
  ],
  bank: () => null,
  language,
  now: new Date('2026-12-29T12:00:00Z'),
  jobCountry,
});
const fill = (field: string | FormField, on: Profile) => {
  const result = resolveField(
    typeof field === 'string' ? { label: field, type: 'text' } : field,
    on,
  );
  return result.kind === 'fill' ? result.value : result.kind;
};
const pick = (label: string, options: string[], on: Profile) =>
  fill({ label, type: 'select', options }, on);
const essay = (label: string): FormField => ({ label, type: 'textarea' });

describe('the packs', () => {
  it('are registered, unchecked, with their languages and conventions', () => {
    for (const code of CODES) {
      const pack = packFor(code)!;
      expect(pack.verified, code).toBe(false);
      expect(pack.languages).toEqual(code === 'LB' ? ['en', 'ar', 'fr'] : ['en', 'ar']);
      expect(pack.formLanguages).toEqual(pack.languages);
      expect(resumeConventions(code)).toMatchObject({ note: false });
      expect(pack.resume).toMatchObject({ pageSize: 'A4', photo: 'avoid', dateOfBirth: 'avoid' });
      expect(pack.sources.length, code).toBeGreaterThan(3);
      const ids = [...pack.idFields, ...pack.sensitiveQuestions].map(({ id }) => id);
      expect(new Set(ids).size, code).toBe(ids.length);
    }
  });

  it('know the countries by their other names, and Jerusalem, Gaza and the West Bank by none', () => {
    for (const [name, code] of [
      ...['Jordan', 'Hashemite Kingdom of Jordan', 'الأردن', 'المملكة الأردنية الهاشمية'].map(
        (one) => [one, 'JO'] as const,
      ),
      ...['Palestine', 'State of Palestine', 'Palestine, State of', 'Palestinian Territories'].map(
        (one) => [one, 'PS'] as const,
      ),
      ...['Occupied Palestinian Territory', 'فلسطين', 'دولة فلسطين', 'الأراضي الفلسطينية'].map(
        (one) => [one, 'PS'] as const,
      ),
      ...['Lebanon', 'Lebanese Republic', 'Liban', 'لبنان', 'الجمهورية اللبنانية'].map(
        (one) => [one, 'LB'] as const,
      ),
    ])
      expect(countryCodeOf(name), name).toBe(code);
    for (const name of ['Jerusalem', 'القدس', 'Gaza', 'غزة', 'West Bank', 'الضفة الغربية'])
      expect(countryCodeOf(name), name).toBeNull();
  });
});

/** Whole questions about the person, by language: left to them there, never kept and never drafted anywhere. */
const PERSONAL: Record<'en' | 'ar' | 'fr', readonly string[]> = {
  en: [
    ...['Refugee status', 'Are you a refugee?', 'Are you registered with UNRWA?', 'UNRWA card'],
    ...['Registered with UNHCR?', 'Which camp do you live in?', 'Name of camp', 'Camp name'],
    ...['Are you displaced?', 'Displacement status', 'Are you Maronite?', 'Are you Druze?'],
    ...['Sectarian affiliation', 'Party affiliation', 'Which faction do you support?'],
    ...['Are you a member of any party?', 'Have you ever been detained?', 'Former prisoner'],
    ...['Place of civil registration', 'Place of registry', 'Family booklet', 'Civil extract'],
    ...['Color of your ID', 'Are you a Jerusalem ID holder?', 'Do you have an Israeli permit?'],
    ...['Your parish', 'Are you a former detainee?', 'Tell us about your life as a refugee'],
    ...['Tell us about your time in detention', 'Describe how you were displaced from your home'],
    ...['Describe how you registered with UNRWA', 'Tell us about your displacement'],
    ...['UNRWA beneficiary', 'Are you originally Palestinian?', 'Family members killed'],
    ...['Were you ever in administrative detention?', 'Were you injured in the war?'],
    ...['Have you lost your home?', 'Do you need a permit to reach the workplace?'],
  ],
  ar: [
    ...['هل أنت من سكان المخيمات؟', 'هل فقدت أحد أفراد عائلتك؟', 'هل أنت جريح؟'],
    ...['لاجئ', 'هل أنت لاجئ؟', 'هل أنتِ لاجئة؟', 'صفة اللجوء', 'رقم كرت المؤن', 'اسم المخيم'],
    ...['المخيم', 'في أي مخيم تسكن؟', 'هل أنت مسجل لدى الأونروا؟', 'هل أنت نازح؟', 'مكان النزوح'],
    ...['الطائفة', 'المذهب', 'هل أنت ماروني؟', 'هل أنت درزي؟', 'الانتماء الطائفي', 'الحزب'],
    ...['الانتماء الحزبي', 'هل تنتمي إلى أي حزب سياسي؟', 'هل سبق اعتقالك؟', 'هل سبق أن اعتقلت؟'],
    ...['هل أنت أسير محرر؟', 'سنوات الاعتقال', 'خدمة العلم', 'هل أديت خدمة العلم؟', 'رقم القيد'],
    ...[
      'مكان القيد',
      'محل ورقم القيد',
      'محل ورقم السجل',
      'قيد النفوس',
      'إخراج قيد',
      'البلدة الأصلية',
    ],
    ...['لون الهوية', 'هوية القدس', 'هل لديك تصريح دخول؟', 'هل أنت من فلسطينيي 48؟'],
    ...['حدثنا عن حياتك كلاجئ', 'تحدث عن تجربتك في الاعتقال', 'هل نزحت من بيتك؟', 'شهرة الأم'],
  ],
  fr: [
    ...['Statut de réfugié', 'Êtes-vous réfugié ?', 'Numéro UNRWA', "Carte de l'UNRWA"],
    ...['Habitez-vous dans un camp ?', 'Nom du camp', 'Êtes-vous maronite ?', 'Êtes-vous druze ?'],
    ...['Votre confession', 'Appartenance confessionnelle', 'Quel parti soutenez-vous ?'],
    ...["Membre d'un parti", 'Avez-vous été détenu ?', 'Ancien détenu', 'Numéro de registre'],
    ...['Lieu et numéro de registre', 'Extrait familial', 'Êtes-vous libanais ?'],
    ...['Parlez-nous de votre vie de réfugié', 'Parlez-nous de votre détention'],
  ],
};
/** The same, which other countries' forms ask too: an answer is kept there as before, and no model drafts one. */
const ASKED_ELSEWHERE = [
  ...['Flag service', 'Conscription', 'Marriage date', 'Prisoner', 'Detainee'],
  ...['Orthodox', 'Catholic', 'Rite', 'Injury', 'Illness'],
];
/** Bare words, ordinary on other forms: never drafted here or where the country is unknown. */
const BARE = {
  en: ['Camp', 'Party', 'Registry', 'Rank', 'Place of registration'],
  fr: ['Communauté', 'Registre', 'Parti', 'Garant'],
};

describe('what is left to the person', () => {
  it.each(['en', 'ar', 'fr'] as const)(
    'whole personal questions in %s, never kept or drafted on any form',
    (language) => {
      for (const label of PERSONAL[language]) {
        for (const code of language === 'fr' ? (['LB'] as const) : CODES)
          expect(
            resolveField({ label, type: 'text' }, profileOf(code, code, language)).kind,
            `${label} ${code}`,
          ).toBe('yourself');
        expect(mayKeep(label, 'Some words'), label).toBe(false);
        for (const country of EVERYWHERE) {
          expect(isNeverDrafted(label, country), `${label} ${country}`).toBe(true);
          expect(draftRefusal(label, country), `${label} ${country}`).not.toBeNull();
          expect(
            resolveField(essay(label), profileOf('LB', country, language)).kind,
            `${label} ${country}`,
          ).not.toBe('draft');
        }
        // One saved before this version is read by no model.
        for (const kind of ['custom', 'answer'] as const)
          expect(draftDetails([item(kind, { question: label, answer: 'Words' })]), label).toEqual(
            [],
          );
      }
    },
    within(90_000),
  );

  it('questions other countries ask too are kept there as before, and never drafted', () => {
    for (const label of ASKED_ELSEWHERE) {
      expect(mayKeep(label, 'Some words'), label).toBe(true);
      for (const code of CODES) expect(fill(label, profileOf(code)), label).toBe('yourself');
      for (const country of EVERYWHERE)
        expect(isNeverDrafted(label, country), `${label} ${country}`).toBe(true);
      expect(draftDetails([item('custom', { question: label, answer: 'Words' })]), label).toEqual(
        [],
      );
    }
  });

  it('French words on the person, which other countries’ forms may keep, are drafted on none', () => {
    for (const label of [
      ...['Marié(e)', 'Marié', 'Mariée', 'Célibataire', 'Mari'],
      ...['Rite', 'Libanais', 'Étranger', 'Avez-vous été arrêtée ?'],
    ]) {
      expect(fill(label, profileOf('LB', 'LB', 'fr')), label).toBe('yourself');
      expect(mayKeep(label, 'Oui'), label).toBe(true);
      for (const country of ['FR', 'BE', 'CA', 'CI', ...EVERYWHERE])
        expect(isNeverDrafted(label, country), `${label} ${country}`).toBe(true);
      expect(draftDetails([item('custom', { question: label, answer: 'Oui' })]), label).toEqual([]);
    }
    // Asked in a text field there, as before.
    for (const country of ['FR', 'BE'])
      expect(fill('Marié(e)', profileOf('LB', country, 'fr')), country).toBe('ask');
  });

  it('"Community" alone is drafted as before where the country is unknown, and never here', () => {
    expect(fill('Community', profileOf('JO'))).toBe('yourself');
    expect(isNeverDrafted('Community', 'JO')).toBe(true);
    expect(isNeverDrafted('Community', null)).toBe(false);
  });

  it('no entry that names a number is in the lists of ordinary words', () => {
    for (const code of CODES)
      for (const { id, labels, exact } of COUNTRY_PACKS[code]!.idFields)
        if (/^(?:jordanian|palestinian|lebanese)-names$/.test(id))
          for (const label of [...Object.values(labels), ...Object.values(exact ?? {})].flat())
            expect(label, id).not.toMatch(/number|\bno\b|n°|num[ée]ro|رقم/iu);
  });

  it('bare words count here, and are drafted only on a form of another known country', () => {
    for (const [language, labels] of Object.entries(BARE) as ['en' | 'fr', string[]][])
      for (const label of labels) {
        expect(fill(label, profileOf('LB', 'LB', language)), label).toBe('yourself');
        expect(isNeverDrafted(label, 'LB'), label).toBe(true);
        expect(isNeverDrafted(label, null), label).toBe(true);
        expect(isNeverDrafted(label, 'US'), label).toBe(false);
      }
  });

  it('entries that name a number are never kept for any form', () => {
    for (const label of [
      ...['UNRWA registration number', 'Civil Record ID', 'NSSF number', 'National number'],
      ...['رقم القيد المدني', 'الرقم المالي', 'رقم كرت المؤن', 'الرقم الوطني', 'رقم الهوية'],
      ...['Numéro CNSS', "Numéro d'identité", 'Numéro fiscal'],
    ])
      expect(mayKeep(label, 'Some words'), label).toBe(false);
  });

  it('ID numbers and accounts', () => {
    for (const label of [
      ...['National ID', 'National number', 'Civil Record ID', 'Passport number', 'Tax number'],
      ...['Social Security Number', 'IBAN', 'Bank account number', 'Wallet number'],
      ...['الرقم الوطني', 'رقم الهوية', 'رقم جواز السفر', 'الرقم الضريبي', 'رقم الضمان الاجتماعي'],
      ...['رقم الحساب البنكي', 'رقم المحفظة'],
    ])
      for (const code of CODES)
        expect(yourselfReason(label, 'en', code), `${label} ${code}`).toMatch(/^(?:id|sensitive)$/);
    for (const label of ['NSSF Number', 'MOF number', 'CNSS', 'Numéro CNSS', 'الرقم المالي'])
      expect(yourselfReason(label, 'fr', 'LB'), label).toBe('id');
  });

  it('citizenship, by the country’s own words', () => {
    for (const [code, labels] of [
      [
        'JO',
        ['Are you Jordanian?', 'Jordanian / Non-Jordanian', 'هل أنت أردني؟', 'أردني / غير أردني'],
      ],
      ['PS', ['Are you Palestinian?', 'هل أنت فلسطيني؟']],
      ['LB', ['Are you Lebanese?', 'لبناني / غير لبناني', 'Libanais / Non libanais']],
    ] as const)
      for (const label of labels) {
        expect(fill(label, profileOf(code)), label).toBe('yourself');
        expect(mayKeep(label, 'Some words'), label).toBe(false);
      }
  });

  it('but not ordinary work questions', () => {
    for (const label of [
      ...['Describe your experience in camp management', 'Describe a summer camp you organized'],
      ...['Describe your experience with UNRWA schools', 'Describe your release process'],
      ...[
        'Tell us about a project with displaced families',
        'Describe how you led multinational teams',
      ],
      ...['Describe your experience with community mobilization', 'How do you handle party walls?'],
      ...[
        'Describe your experience working with third party vendors',
        'Why do you want to work here?',
      ],
      ...[
        'Describe your work with detainees and prisoners',
        'Describe your work on interfaith programs',
      ],
      ...['How did your camp counselor experience prepare you?'],
      ...['Describe your experience in child protection in camps'],
      ...[
        'صف عملك في مخيمات اللاجئين',
        'صف خبرتك في العمل مع اللاجئين',
        'لماذا ترغب في العمل معنا؟',
      ],
      ...['ما خبرتك في مدارس الأونروا؟', 'صف خبرتك في إدارة المخيمات', 'تحدث عن مشروع مع النازحين'],
      ...['Décrivez votre expérience en gestion de communauté', 'Décrivez un projet avec une ONG'],
      ...['Décrivez votre expérience avec les personnes déplacées'],
    ])
      for (const country of EVERYWHERE)
        expect(
          resolveField(essay(label), profileOf('LB', country)).kind,
          `${label} ${country}`,
        ).toBe('draft');
  });

  it('and work with refugees is the person’s to write, as on every form, but not left as sensitive', () => {
    // "Refugee" never reaches a model, in any country (`private-topics.ts`).
    for (const label of [
      'Describe your work in refugee camps',
      'Describe your experience working with refugees',
      'Describe your experience with refugee registration',
      'Décrivez votre travail dans les camps de réfugiés',
    ])
      for (const country of EVERYWHERE) {
        expect(resolveField(essay(label), profileOf('LB', country)).kind, label).toBe('ask');
        expect(mayKeep(label, 'Some words'), label).toBe(true);
      }
  });
});

describe('other countries’ forms', () => {
  it('leave a word of these three to the person only here', () => {
    for (const label of ['Camp', 'Rank', 'Party', 'Community', 'NSSF', 'Whish'])
      for (const country of ['US', 'GB', 'FR', 'EG', 'SA'])
        expect(yourselfReason(label, 'en', country), `${label} ${country}`).toBeNull();
  });
  it('read "Governorate", "Caza" and the family name in Arabic as before', () => {
    for (const label of ['Governorate', 'Caza', 'الشهرة', 'Mohafazat'])
      expect(fill(label, profileOf('LB', 'US')), label).toBe('ask');
  });
});

describe('the address', () => {
  it('has the parts Your details asks for', () => {
    expect(regionOption('JO', 'Amman', ['Zarqa', 'Amman Governorate'])).toBe('Amman Governorate');
    for (const [code, count] of [
      ['JO', 12],
      ['PS', 16],
      ['LB', 9],
    ] as const)
      expect(addressLayout(code).regions.length, code).toBe(count);
  });

  it('is written with the postcode after the town, and none in Lebanon', () => {
    const line = (code: Code) =>
      addressLine(homes[code].find(({ kind }) => kind === 'address')!.data as never, 'en');
    expect(line('JO')).toContain('Amman 11181');
    expect(line('LB')).toContain('Beirut');
  });

  it('fills the governorate by any of its names, in the form’s language', () => {
    for (const label of ['Governorate', 'Muhafaza', 'Governorate / Province'])
      expect(fill(label, profileOf('JO')), label).toBe('Amman');
    expect(fill('المحافظة', profileOf('PS', 'PS', 'ar'))).toBe('رام الله والبيرة');
    expect(fill('Gouvernorat', profileOf('LB', 'LB', 'fr'))).toBe('Beyrouth');
    expect(regionIn('LB', 'Baalbek-Hermel', 'fr')).toBe('Baalbek-Hermel');
    expect(regionIn('LB', 'Beqaa', 'fr')).toBe('Békaa');
    expect(regionIn('LB', 'Akkar', 'fr')).toBe('Akkar');
    expect(pick('Governorate', ['Mount Lebanon', 'Beirut'], profileOf('LB'))).toBe('Beirut');
    expect(pick('المحافظة', ['نابلس', 'رام الله والبيرة'], profileOf('PS', 'PS', 'ar'))).toBe(
      'رام الله والبيرة',
    );
    // Only from an address there.
    expect(fill('Governorate', profileOf('LB', 'JO'))).toBe('ask');
  });

  it('asks what Your details don’t keep, and lets no model place it', () => {
    for (const label of [
      ...['Village', 'District', 'Region', 'Province', 'Building', 'Floor', 'P.O. Box', 'Caza'],
      ...['Home phone', 'Landline', 'WhatsApp number', 'Governorate / District'],
      ...['القضاء', 'اللواء', 'القرية', 'صندوق البريد', 'هاتف المنزل'],
    ])
      for (const code of CODES) {
        expect(fill(label, profileOf(code)), `${label} ${code}`).toBe('ask');
        expect(mayPlace(label, 'en', code), `${label} ${code}`).toBe(false);
      }
    for (const label of ['Immeuble', 'Étage', 'Caza', 'Téléphone fixe', 'Nom de jeune fille']) {
      expect(fill(label, profileOf('LB', 'LB', 'fr')), label).toBe('ask');
      expect(mayPlace(label, 'fr', 'LB'), label).toBe(false);
    }
  });

  it('reads "Area" as the part of town, but in Palestine asks it', () => {
    expect(fill('Area', profileOf('JO'))).toBe('Jabal Amman');
    expect(fill('المنطقة', profileOf('LB', 'LB', 'ar'))).toBe('Gemmayzeh');
    expect(fill('Area', profileOf('PS'))).toBe('ask');
    expect(fill('المنطقة', profileOf('PS', 'PS', 'ar'))).toBe('ask');
    expect(fill('Neighborhood', profileOf('PS'))).toBe('Al-Masyoun');
  });
});

describe('names', () => {
  it('fill, in Lebanon with the family name’s own word and in French', () => {
    expect(fill('الشهرة', profileOf('LB', 'LB', 'ar'))).toBe('Khoury');
    expect(fill('الاسم والشهرة', profileOf('LB', 'LB', 'ar'))).toBe('Maya Khoury');
    for (const [label, value] of [
      ['Nom', 'Khoury'],
      ['Prénom', 'Maya'],
      ['Nom / Surname', 'Khoury'],
      ['Prénom / First name', 'Maya'],
      ['Nom / الشهرة', 'Khoury'],
      ['Prénom / الاسم', 'Maya'],
      ['Ville / المدينة', 'Beirut'],
      ['City (Ville)', 'Beirut'],
      ['Pays (Country)', 'Liban'],
    ] as const)
      expect(fill(label, profileOf('LB')), label).toBe(value);
    // The two halves ask for different names.
    expect(fill('Name / Nom', profileOf('LB'))).toBe('ask');
  });

  it('only in the letters asked for, and never as a paper writes them', () => {
    for (const label of ['Name in Arabic', 'Full Name (Arabic)', 'الاسم بالعربية'])
      for (const code of CODES) expect(fill(label, profileOf(code)), label).toBe('ask');
    expect(fill('Full Name in English', profileOf('JO'))).toBe('Lina Haddad');
    expect(fill('Nom en arabe', profileOf('LB', 'LB', 'fr'))).toBe('ask');
    expect(fill('Full Name (as per ID)', profileOf('JO'))).toBe('ask');
    const inArabic = item('person', {
      firstName: 'لينا',
      middleName: '',
      lastName: 'حداد',
      country: 'JO',
    });
    expect(fill('Name in Arabic', profileOf('JO', 'JO', 'en', [inArabic]))).toBe('لينا حداد');
  });

  it('are left to the person where they are a father’s or a grandfather’s', () => {
    for (const label of ["Father's name", "Grandfather's name", 'الاسم الرباعي', 'اسم الجد'])
      for (const code of CODES) expect(fill(label, profileOf(code)), label).toBe('yourself');
  });
});

describe('pay', () => {
  it('fills by the month, in the money the label names', () => {
    for (const label of ['Expected monthly salary (JOD)', 'Expected monthly salary (JD)'])
      expect(fill(label, profileOf('JO')), label).toBe('900');
    // Jordan has one currency.
    expect(fill('Expected monthly salary', profileOf('JO'))).toBe('900');
    expect(fill('الراتب الشهري المتوقع بالدينار', profileOf('JO', 'JO', 'ar'))).toBe('900');
    for (const label of ['Expected monthly salary (NIS)', 'Expected monthly salary (ILS)'])
      expect(fill(label, profileOf('PS')), label).toBe('4500');
    expect(fill('الراتب الشهري المتوقع بالشيكل', profileOf('PS', 'PS', 'ar'))).toBe('4500');
    expect(fill('Expected monthly salary (USD)', profileOf('LB'))).toBe('1500');
    expect(fill('الراتب الشهري المتوقع بالدولار', profileOf('LB', 'LB', 'ar'))).toBe('1500');
    expect(fill('الراتب الشهري المتوقع (USD)', profileOf('LB', 'LB', 'ar'))).toBe('1500');
    expect(fill('Prétentions salariales mensuelles (USD)', profileOf('LB', 'LB', 'fr'))).toBe(
      '1500',
    );
    expect(
      fill('Expected monthly salary (JOD)', profileOf('PS', 'PS', 'en', [pay(600, 'JOD')])),
    ).toBe('600');
  });

  it('is asked with no currency in Palestine and Lebanon, a bare "$", another money, period or part', () => {
    for (const code of ['PS', 'LB'] as const) {
      for (const label of ['Expected monthly salary', 'Expected salary', 'الراتب الشهري المتوقع'])
        expect(fill(label, profileOf(code)), `${label} ${code}`).toBe('ask');
    }
    expect(fill('Prétentions salariales', profileOf('LB', 'LB', 'fr'))).toBe('ask');
    for (const code of CODES)
      for (const label of [
        ...['Expected monthly salary ($)', 'Expected salary', 'Expected net monthly salary (USD)'],
        ...['Current salary', 'Expected yearly salary (JOD)', 'Expected monthly salary (EGP)'],
      ])
        expect(fill(label, profileOf(code)), `${label} ${code}`).toBe('ask');
    for (const label of ['Expected monthly salary (LBP)', 'Expected monthly salary (fresh USD)'])
      expect(fill(label, profileOf('LB')), label).toBe('ask');
  });
});

describe('leave to work', () => {
  const yes = (label: string, on: Profile, options = ['Yes', 'No']) =>
    fill({ label, type: 'radio', options }, on);
  it('answers only for the one country the question names', () => {
    for (const [code, name] of [
      ['JO', 'Jordan'],
      ['PS', 'Palestine'],
      ['LB', 'Lebanon'],
    ] as const) {
      expect(yes(`Are you legally authorized to work in ${name}?`, profileOf(code)), name).toBe(
        'Yes',
      );
      for (const other of [
        'Israel',
        'the West Bank',
        'Gaza',
        'Jerusalem',
        'the Middle East',
        'Syria',
      ])
        expect(yes(`Are you authorized to work in ${other}?`, profileOf(code)), other).toBe('ask');
    }
    expect(yes('Are you authorized to work in Jordan?', profileOf('LB', 'JO'))).toBe('ask');
  });
  it('in Arabic and French too', () => {
    const arabic = ['نعم', 'لا'];
    expect(yes('هل يحق لك العمل في الأردن؟', profileOf('JO', 'JO', 'ar'), arabic)).toBe('نعم');
    expect(yes('هل يحق لك العمل في فلسطين؟', profileOf('PS', 'PS', 'ar'), arabic)).toBe('نعم');
    expect(yes('هل يحق لك العمل في لبنان؟', profileOf('LB', 'LB', 'ar'), arabic)).toBe('نعم');
    expect(yes('هل يحق لك العمل في القدس؟', profileOf('PS', 'PS', 'ar'), arabic)).toBe('ask');
    const french = ['Oui', 'Non'];
    for (const label of [
      'Êtes-vous autorisé à travailler au Liban ?',
      'Avez-vous le droit de travailler au Liban ?',
    ])
      expect(yes(label, profileOf('LB', 'LB', 'fr'), french), label).toBe('Oui');
    expect(
      yes('Êtes-vous autorisé à travailler en France ?', profileOf('LB', 'LB', 'fr'), french),
    ).toBe('ask');
  });
  it('picks the country in a list by any of its names, never a neighbor', () => {
    const list = ['Israel', 'Jordan', 'Lebanese Republic', 'Palestine, State of', 'Syria'];
    expect(pick('Country', list, profileOf('JO'))).toBe('Jordan');
    expect(pick('Country', list, profileOf('PS'))).toBe('Palestine, State of');
    expect(pick('Country', list, profileOf('LB'))).toBe('Lebanese Republic');
    expect(pick('Country', ['Israel', 'Jordan'], profileOf('PS'))).toBe('ask');
    expect(pick('البلد', ['إسرائيل', 'الأردن', 'فلسطين'], profileOf('PS', 'PS', 'ar'))).toBe(
      'فلسطين',
    );
    expect(pick('Pays', ['France', 'Liban'], profileOf('LB', 'LB', 'fr'))).toBe('Liban');
  });
});

describe('where the job is', () => {
  it('finds the three by their cities and names', () => {
    for (const [code, places] of [
      [
        'JO',
        [
          'Amman',
          'Amman, Jordan',
          'Irbid',
          'Zarqa',
          'Aqaba',
          'الزرقاء',
          'عمان، الأردن',
          'Amman, JO',
        ],
      ],
      [
        'PS',
        ['Ramallah', 'Nablus', 'Hebron, Palestine', 'Bethlehem, West Bank', 'غزة', 'رام الله'],
      ],
      [
        'PS',
        [
          'State of Palestine',
          'Ramallah, OPT',
          'Occupied Palestinian Territory',
          'رام الله، فلسطين',
        ],
      ],
      [
        'LB',
        [
          'Beirut',
          'Beyrouth, Liban',
          'Tripoli, Lebanon',
          'Tyre, Lebanon',
          'بيروت',
          'طرابلس، لبنان',
        ],
      ],
    ] as const)
      for (const place of places) expect(at(place), place).toBe(code);
  });

  it('Jerusalem alone is in no country, and what the posting says decides', () => {
    for (const place of ['Jerusalem', 'القدس', 'East Jerusalem']) {
      expect(at(place), place).toBeNull();
      expect(at(place, { formLanguage: 'ar' }), place).toBeNull();
    }
    expect(at('Jerusalem, Palestine')).toBe('PS');
    expect(at('القدس، فلسطين')).toBe('PS');
    expect(at('Jerusalem, Israel')).toBe('IL');
    expect(at('القدس، إسرائيل')).toBe('IL');
  });

  it('towns in the US and elsewhere stay where they are', () => {
    for (const place of [
      ...['Lebanon, PA', 'Lebanon, NH', 'Lebanon, Tennessee', 'Lebanon, OH', 'Lebanon, Oregon'],
      ...['Mount Lebanon, PA', 'New Lebanon, NY', 'Lebanon, US', 'Lebanon, United States'],
      ...['Lebanon TN', 'Lebanon, KY 40033', 'Jordan, MN', 'Jordan, Minnesota', 'Jordan, NY'],
      ...['West Jordan, UT', 'South Jordan, Utah', 'Palestine, TX', 'Palestine, Texas'],
      ...['East Palestine, OH', 'Bethlehem, PA', 'Bethlehem, Pennsylvania', 'Bethlehem, CT'],
      ...['Tripoli, IA', 'Hebron, KY', 'Jericho, NY', 'Tyre, NY', 'Gretna, LA (West Bank)'],
      ...['Austin, TX (OPT)', 'Lebanon Road, Nashville, TN', 'Jordan Street, Shreveport, LA'],
    ])
      expect(at(place), place).toBe('US');
    expect(at('Bethlehem, Free State')).toBe('ZA');
    expect(at('Tripoli, Libya')).toBe('LY');
    expect(at('Tripoli, Greece')).toBe('GR');
    expect(at('Rue du Liban, Paris')).toBe('FR');
    expect(at('Saida, Algeria')).toBe('DZ');
    expect(at('Mafraq, Abu Dhabi')).toBe('AE');
  });

  it('gives none for a shared name alone, a person, a permit or a list of several', () => {
    for (const place of [
      ...['Bethlehem', 'Tripoli', 'Hebron', 'Jericho', 'Tyre', 'Gaza', 'Salt', 'Petra', 'صور'],
      ...['Michael Jordan', 'West Jordan', 'OPT', 'CPT/OPT', 'PS', 'LB', 'JO', 'West Bank'],
      ...['Amman or Beirut', 'Lebanon / Cyprus', 'Jordan, Syria', 'Amman, Ramallah and Beirut'],
      ...['عمان وبيروت', 'عمان', 'Dubai, Amman', 'Middle East', 'Levant'],
    ])
      expect(at(place), place).toBeNull();
    expect(at('Tripoli', { url: 'https://jobs.example.com.lb/1' })).toBe('LB');
    expect(at('Bethlehem', { url: 'https://jobs.example.ps/1' })).toBe('PS');
    expect(at('Bethlehem', { url: 'https://jobs.example.co.za/1' })).toBe('ZA');
  });
});

describe('long labels', () => {
  it('are read fast', () => {
    for (const words of [
      ...[
        'your ',
        'refugee camp ',
        'as a refugee ',
        'votre vie de ',
        'مخيم اللاجئين ',
        'Lebanon, ',
      ],
      ...['nom / ', 'salary NIS ', 'West Bank and ', 'رقم القيد '],
    ]) {
      const label = words.repeat(Math.ceil(30_000 / words.length));
      for (const code of ['JO', 'LB', null]) {
        const start = performance.now();
        yourselfReason(label, 'en', code);
        tellsOfOnesLife(label);
        lebaneseHalves(label, 'LB');
        lebanesePayInEnglish(label, 'LB');
        expect(performance.now() - start, `${words} ${code}`).toBeLessThan(within(1_000));
      }
      const start = performance.now();
      at(label);
      expect(performance.now() - start, words).toBeLessThan(within(1_000));
    }
  });
});

describe('the send buttons', () => {
  it('are never clicked, in English, Arabic or French', () => {
    for (const name of [
      ...['Submit application', 'Submit CV', 'Apply now', 'Easy Apply', 'Submit', 'Send'],
      ...['تقديم', 'إرسال', 'قدّم الآن', 'تقدم للوظيفة', 'إرسال الطلب', 'تقديم الطلب', 'أرسل'],
      ...['Envoyer', 'Envoyer ma candidature', 'Postuler', 'Soumettre', 'Déposer ma candidature'],
      ...['تقديم / Submit', 'Envoyer / Send', 'Valider'],
    ])
      expect(clickKind({ name, role: 'button' } as never), name).not.toBe('go_on');
  });
});

describe('the mock forms', () => {
  const fieldsOf = (html: string) =>
    [...html.matchAll(/<label>(.*?) <(input|select)([^>]*)>(.*?)<\/label>/g)].map(
      ([, label, tag, attributes, inside], index) => {
        const type = tag === 'select' ? 'select' : /type="(\w+)"/.exec(attributes!)![1]!;
        return {
          ref: `e${index}`,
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
  const planned = async (home: Code, path: string, language: 'en' | 'ar' | 'fr') => {
    const site = await startMockAts();
    try {
      const url = `${site.url}/${path}/apply`;
      const fields = fieldsOf(await (await fetch(url)).text());
      const items = [...(profileOf(home).items as PersonalItem[])];
      const result = planPage({
        page: { url, title: 'Application', outline: [], fields: fields as never, buttons: [] },
        setup: {
          company: 'Acme',
          language,
          jobCountry: home,
          files: {} as never,
          items,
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
      const filled = result.plan.map(({ action: one, check }) => {
        const action = one as { ref: string; value?: string; option?: string };
        const name = fields.find(({ ref }) => ref === action.ref)!.field;
        expect(
          check && checkFill(check, { items, answers: [], language, jobCountry: home }),
          name,
        ).toEqual({ ok: true });
        return [name, action.value ?? action.option!] as const;
      });
      const done = new Set(filled.map(([name]) => name));
      // What is left is asked: no model sees a label of these forms.
      for (const { label, field } of fields)
        if (!done.has(field) && !result.yourself.includes(label))
          expect(mayPlace(label, language, home), label).toBe(false);
      return { filled: Object.fromEntries(filled), yourself: result.yourself };
    } finally {
      await site.close();
    }
  };
  const email = expect.stringContaining('@') as string;

  it('Jordan’s in English', async () => {
    const { filled, yourself } = await planned('JO', 'jo', 'en');
    expect(filled).toEqual({
      ...{ firstName: 'Lina', lastName: 'Haddad', mobile: '+962 79 012 3456', email },
      ...{ street: '12 Rainbow Street', area: 'Jabal Amman', city: 'Amman' },
      ...{ governorate: 'Amman Governorate', authorized: 'Yes', expected: '900' },
    });
    expect(yourself).toEqual([
      ...["Father's Name", "Grandfather's Name", 'National ID', 'Civil Record ID', 'Nationality'],
      ...['Date of Birth', 'Military Service Status', 'Social Security Number'],
    ]);
  });

  it('Palestine’s in Arabic', async () => {
    const { filled, yourself } = await planned('PS', 'ps', 'ar');
    expect(filled).toEqual({
      ...{ fullName: 'Yara Nasser', phone: '+970 59 912 3456', email, street: 'Al-Irsal Street' },
      ...{ city: 'Ramallah', governorate: 'رام الله والبيرة', pay: '4500' },
    });
    expect(yourself).toEqual([
      ...['الاسم الرباعي', 'رقم الهوية', 'تاريخ الميلاد', 'مكان الميلاد', 'الحالة الاجتماعية'],
      ...['هل أنت لاجئ؟', 'اسم المخيم', 'الانتماء السياسي', 'هل سبق اعتقالك؟'],
    ]);
  });

  it('Lebanon’s in English and Arabic', async () => {
    const { filled, yourself } = await planned('LB', 'lb', 'en');
    expect(filled).toEqual({
      ...{ firstName: 'Maya', lastName: 'Khoury', mobile: '+961 71 123 456', email },
      ...{ street: 'Gouraud Street', city: 'Beirut', governorate: 'Beirut' },
      ...{ authorized: 'Yes', pay: '1500' },
    });
    expect(yourself).toEqual([
      ...["Father's Name / اسم الأب", 'Nationality / الجنسية'],
      ...['Place and Number of Register / محل ورقم القيد', 'Sect / الطائفة'],
      ...['Date of Birth / تاريخ الولادة', 'NSSF Number / رقم الضمان الاجتماعي'],
    ]);
  });

  it('Lebanon’s in French, also for a posting in English', async () => {
    for (const language of ['fr', 'en'] as const) {
      const { filled, yourself } = await planned('LB', 'lbfr', language);
      expect(filled).toEqual({
        ...{ firstName: 'Maya', lastName: 'Khoury', phone: '+961 71 123 456', email },
        ...{ street: 'Gouraud Street', area: 'Gemmayzeh', city: 'Beirut' },
        ...{ governorate: 'Beyrouth', country: 'Liban', authorized: 'Oui', expected: '1500' },
      });
      expect(yourself).toEqual([
        ...['Prénom du père', 'Nationalité', 'Numéro de registre', 'Rite', 'Date de naissance'],
        ...['Situation familiale', 'Numéro CNSS'],
      ]);
    }
  });
});

describe('the shared lists', () => {
  it('hold the words of the three packs in their own entries only', () => {
    // "Rank" alone is no shared sensitive question, "رقم القيد" an ID in no released pack.
    expect(isSensitiveLabel('Rank')).toBe(false);
    expect(isIdLabel('Rank')).toBe(false);
    for (const code of CODES) expect(COUNTRY_PACKS[code]!.code).toBe(code);
  });
});
