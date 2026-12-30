import { describe, expect, it } from 'vitest';
import { DEFAULT_AGENT_LIMITS } from '@shared/apply';
import { COUNTRY_PACKS, packFor } from '@shared/countries';
import { addressLayout, regionIn, regionOption } from '@shared/countries/address';
import { addressLine } from '@shared/countries/address-line';
import { ENGLISH_FORM_QUESTIONS } from '@shared/countries/en-questions';
import { countryCodeOf } from '@shared/countries/names';
import { resumeConventions } from '@shared/countries/resume';
import type { PersonalItem } from '@shared/personal';
import { FIELD_LABELS } from '../../src/main/fill/field-labels';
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

const CODES = ['IQ', 'SY'] as const;
type Code = (typeof CODES)[number];
const only = Object.fromEntries(CODES.map((code) => [code, COUNTRY_PACKS[code]!]));
const without = Object.fromEntries(
  Object.entries(COUNTRY_PACKS).filter(([code]) => !CODES.includes(code as Code)),
);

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
const homes: Record<Code, PersonalItem[]> = {
  IQ: [
    item('person', {
      firstName: 'Noor',
      middleName: 'Ahmed',
      lastName: 'Alwan',
      country: 'IQ',
    }),
    item('address', {
      street: 'Karrada Street',
      area: 'Karrada',
      city: 'Baghdad',
      region: 'Baghdad',
      postalCode: '10069',
      country: 'IQ',
    }),
    item('phone', { number: '+964 770 123 4567', primary: true }),
    pay(1500000, 'IQD'),
  ],
  SY: [
    item('person', { firstName: 'Lina', middleName: '', lastName: 'Haddad', country: 'SY' }),
    item('address', {
      street: 'Baghdad Street',
      area: 'Al Qassaa',
      city: 'Damascus',
      region: 'Damascus',
      postalCode: '',
      country: 'SY',
    }),
    item('phone', { number: '+963 944 123 456', primary: true }),
    pay(20000, 'SYP'),
  ],
};
const profileOf = (
  home: Code,
  jobCountry: string | null = home,
  more: PersonalItem[] = [],
  language: 'en' | 'ar' = 'en',
): Profile => ({
  items: [...others, ...homes[home], ...more],
  bank: () => null,
  language,
  now: new Date('2026-12-29T12:00:00Z'),
  jobCountry,
});
const arabic = (code: Code, more: PersonalItem[] = []) => profileOf(code, code, more, 'ar');
/** The same person with the name saved in Arabic letters. */
const inArabicLetters = (code: Code, language: 'en' | 'ar' = 'ar'): Profile => {
  const on = profileOf(code, code, [], language);
  return {
    ...on,
    items: [
      ...on.items.filter(({ kind }) => kind !== 'person'),
      item('person', { firstName: 'نور', middleName: 'أحمد', lastName: 'علوان', country: code }),
    ],
  };
};
const fill = (field: string | FormField, on: Profile) => {
  const result = resolveField(
    typeof field === 'string' ? { label: field, type: 'text' } : field,
    on,
  );
  return result.kind === 'fill' ? result.value : result.kind;
};
const pick = (label: string, options: string[], on: Profile) =>
  fill({ label, type: 'select', options }, on);
const permit = (country: string) =>
  item('authorization', { country, authorized: 'yes', needsSponsorship: 'no' });
const yesNo = (label: string): FormField => ({ label, type: 'radio', options: ['Yes', 'No'] });
const living = (code: Code, region: string, language: 'en' | 'ar' = 'en'): Profile => ({
  ...profileOf(code, code, [], language),
  items: [item('address', { street: '1 A St', city: 'Town', region, country: code })],
});
const saved = (question: string) => ({
  id: '9e0f0f0e-0000-4000-8000-000000000003',
  question,
  answer: 'Saved',
  source: 'user' as const,
  company: null,
  timesUsed: 0,
  updatedAt: 0,
});
const languageOf = (label: string) => (/\p{Script=Arabic}/u.test(label) ? 'ar' : 'en');
/** What each label gets, where it isn't what is wanted: one list, so one run shows every miss. */
const wrong = (
  labels: readonly string[],
  codes: readonly (string | null)[],
  fails: (label: string, code: string | null) => boolean,
) =>
  labels.flatMap((label) => codes.filter((code) => fails(label, code)).map((c) => `${c} ${label}`));

/** One label or more of every entry of the two packs that holds a personal question. */
const LIFE: Record<string, string[]> = {
  'iraqi-citizenship': ['Are you Iraqi?', 'Iraqi / Non-Iraqi', 'Iraqi nationality'],
  'iraqi-citizenship-arabic': ['هل أنت عراقي؟', 'هل أنتِ عراقية؟', 'عراقي / غير عراقي'],
  'syrian-citizenship': ['Are you Syrian?', 'Syrian or Palestinian', 'Are you a Palestinian?'],
  'syrian-citizenship-arabic': ['هل أنت سوري؟', 'هل أنتِ سورية؟', 'سوري / فلسطيني'],
  'iraqi-syrian-origin': [
    ...['Are you Kurdish?', 'Are you an Arab?', 'Are you Yazidi?', 'Are you Alawite?'],
    ...['What is your ethnicity?', 'Your sect', 'Religion and sect', 'Arab / Kurd'],
    ...['Village of origin', 'Which district are you from?', 'I am a Druze'],
  ],
  'iraqi-syrian-origin-arabic': [
    ...['هل أنت كردي؟', 'هل أنتِ كردية؟', 'هل أنت إيزيدي؟', 'هل أنت علوي؟', 'ما هي قوميتك؟'],
    ...['القومية', 'الطائفة', 'ما هو مذهبك؟', 'عربي أم كردي', 'اسم العشيرة'],
  ],
  'iraqi-syrian-party': [
    ...['Are you a member of a political party?', "Were you a member of the Ba'ath Party?"],
    ...['Party affiliation', 'De-Baathification', 'Have you ever been a member of the Baath?'],
  ],
  'iraqi-syrian-party-arabic': ['هل أنت عضو في أي حزب؟', 'حزب البعث', 'الدرجة الحزبية'],
  'iraqi-syrian-displacement': [
    ...['Are you displaced?', 'Are you an IDP?', 'Have you been displaced?', 'Are you a refugee?'],
    ...[
      'Are you a returnee?',
      'IDP status',
      'When did you leave Syria?',
      'Are you living in a camp?',
    ],
    ...['Were you displaced from your workplace?', 'IDP / Host community'],
  ],
  'iraqi-syrian-displacement-arabic': [
    ...['هل أنت نازح؟', 'هل أنتِ نازحة؟', 'هل أنت لاجئ؟', 'مكان النزوح', 'هل نزحت؟'],
    ...['هل تسكن في مخيم؟', 'حالة النزوح', 'الحماية المؤقتة'],
  ],
  'iraqi-syrian-detention': [
    ...['Have you ever been detained?', 'Are you a former detainee?', 'Were you ever detained?'],
    ...['Are you wanted by any authority?', 'Have you been detained at your workplace?'],
    ...['Are any members of your family forcibly disappeared?', "Martyrs' families"],
  ],
  'iraqi-syrian-detention-arabic': [
    ...['هل سبق اعتقالك؟', 'هل اعتقلت؟', 'معتقل سابق', 'هل أنت من ذوي الشهداء؟'],
    ...['هل أنت مطلوب لأي جهة أمنية؟', 'هل تعرضت للتعذيب؟'],
  ],
  'iraqi-syrian-service': [
    ...['Have you completed compulsory military service?', 'Military service booklet'],
    ...[
      'Did you serve in the Syrian army?',
      'Did you serve in the Peshmerga?',
      'Were you conscripted?',
    ],
    ...['Exempt from military service'],
  ],
  'iraqi-syrian-service-arabic': [
    ...['خدمة العلم', 'هل أديت الخدمة العسكرية؟', 'دفتر الخدمة', 'هل خدمت في الجيش؟'],
    ...['تأجيل الخدمة', 'هل أنت منشق؟', 'الخدمة الإلزامية'],
  ],
  'iraqi-syrian-civil-registration': ['Place of civil registration', 'Khana', 'Place of qaid'],
  'iraqi-syrian-civil-registration-arabic': [
    'محل القيد',
    'الخانة',
    'قيد النفوس',
    'أمانة السجل المدني',
  ],
  'iraqi-syrian-person': [
    "Mother's father",
    'Distinguishing marks',
    'Eye color',
    'Other nationality',
  ],
  'iraqi-syrian-person-arabic': [
    ...[
      'الاسم الثلاثي',
      'الاسم الرباعي',
      'اسم الأب',
      'اسم الأم',
      'العلامات الفارقة',
      'مكان الولادة',
    ],
    ...['هل لديك أقارب في المنظمة؟', 'ذوي الاحتياجات الخاصة', 'صلة القرابة'],
  ],
  'iraqi-syrian-own-life': [
    ...['Have you ever been interrogated?', 'Were you interrogated at your workplace?'],
    ...['Are you a member of the security forces?', 'Did you serve in the intelligence services?'],
    ...['Have you ever carried arms?', 'Did you carry arms?', 'Have you lost a relative?'],
    ...['Have you lost any family members?', 'Party membership', 'What is your party rank?'],
    ...[
      'Which party do you belong to?',
      'Are you a member of any party?',
      'Accountability and Justice',
    ],
    ...['Did you work for the former regime?', 'Have you worked for the security services?'],
    ...['Civil registry office', 'Your civil registration', 'Family record', 'Place of origin'],
    ...[
      'Home village',
      'Are you with special needs?',
      'Do you have special needs?',
      'Security approval',
    ],
  ],
  'iraqi-syrian-asked-outright-arabic': [
    'هل عملت مع النظام السابق؟',
    'هل عملت في الأجهزة الأمنية؟',
  ],
  'iraqi-syrian-own-life-arabic': [
    ...['المساءلة والعدالة', 'الموافقة الأمنية', 'هل تم استجوابك؟'],
    ...['وضع الخدمة', 'هل أنت من عائلة شهيد؟', 'هل فقدت أحدا من عائلتك؟', 'الحزب', 'السجل المدني'],
    ...['هل عملت في الأجهزة الأمنية؟', 'الملة', 'تسوية الوضع', 'هل أنت منتسب للقوات الأمنية؟'],
  ],
};
/** Asked on forms elsewhere too, so an answer may be kept there; none is ever drafted. */
const SERVICE = [
  ...['Did you serve in the army?', 'Have you ever served in the military?', 'Military service'],
  ...['Have you served in the police?', 'Are you exempt from service?', 'Compulsory service'],
  ...['Were you deferred from service?', 'Were you ever a soldier?', 'Your military rank'],
  ...['Are you currently or have you been a Police Officer?', 'Are you a reservist?'],
  ...['Have you been injured?', 'Are you in debt?', 'Head of household'],
];
/** Bare words: ordinary on a form for a job elsewhere, and not drafted where no country is known. */
const BARE = [
  ...['Rank', 'Security clearance', 'Component', 'Page', 'Host community', 'Camp', 'Kurdish'],
  ...['Type of relationship', 'Displacement', 'Minority'],
  ...['الرتبة', 'التصريح الأمني', 'مكتب المعلومات', 'النسبة', 'كردي', 'مؤجل', 'المخيم'],
];
const PERSONAL = Object.values(LIFE).flat();
/** Wordings a hostile reader found missing, once each. */
const FOUND_LATER = [
  ...['Do you live in an IDP camp?', 'Were you a member of the previous government?'],
  ...[
    'Were you a public servant before 2003?',
    'Are you or any relative wanted?',
    'Did you fight?',
  ],
  ...[
    'Do you have relatives in the armed forces?',
    'Have you ever held a weapon?',
    'Did you defect?',
  ],
  ...['Have you settled your status?', 'Registry place and number', 'Do you have a Kimlik?'],
  ...['Were you involved in the conflict?', 'Have you taken part in demonstrations?'],
  ...['Which side did you support?', "Are you a martyr's widow?", 'Do you speak Kurdish at home?'],
  ...['هل أنت من عائلة نازحة؟', 'من أي محافظة نزحت؟', 'إلى أي قومية تنتمي؟', 'هل سبق أن سجنت؟'],
  ...['هل سبق أن اعتقلك الأمن؟', 'هل قمت بتسوية وضعك؟', 'هل لديك مفقودون؟', 'لماذا غادرت سوريا؟'],
  ...['هل شاركت في المظاهرات؟', 'هل أنت منتمي لأي جهة؟', 'هل أنت كوردي؟', 'هل أنت مكتوم؟'],
  ...['محل النفوس', 'هل تعرضت للسجن؟', 'ما هو حزبك؟', 'هل كنت في الجيش؟', 'بلد اللجوء'],
  'هل قتل أحد من عائلتك؟',
];

/** Questions on work, whatever word of the lists they hold. */
const WORK = [
  ...['Describe your work with displaced people'],
  ...[
    'Describe your work with displaced families',
    'Describe your work with people with special needs',
  ],
  ...[
    'Describe your work with IDPs and host communities',
    'Describe your work in camps for displaced families',
  ],
  ...[
    'Tell us about a project for returnees you managed',
    'Describe a protection case you handled',
  ],
  ...['Describe your experience supporting former detainees', 'Describe your work with minorities'],
  ...['Describe how you worked with ethnic minorities', 'Why do you want to work here?'],
  ...['Describe your experience monitoring detention conditions', 'Describe a team you led'],
  ...['Describe your work with the Ministry of Interior', 'Describe a project you are proud of'],
  ...['صف عملك مع النازحين', 'صف خبرتك في العمل مع اللاجئين', 'لماذا تريد العمل معنا؟'],
  ...['صف مشروعا تفتخر به', 'صف خبرتك في إدارة المخيمات', 'صف عملك مع الأقليات'],
  ...['صف خبرتك في دعم ذوي الاحتياجات الخاصة', 'لماذا غادرت عملك السابق؟', 'صف مكونا برمجيا صممته'],
  ...[
    'How do you work with local authorities and security forces?',
    'Describe your army of volunteers',
  ],
];

describe('the packs', () => {
  it('are registered, unchecked, with their languages and conventions', () => {
    for (const code of CODES) {
      const pack = packFor(code)!;
      expect(pack.code).toBe(code);
      expect(pack.languages).toEqual(['en', 'ar']);
      expect(pack.formLanguages).toEqual(['en', 'ar']);
      expect(pack.address).toEqual({ splitNumber: false, registered: false });
      expect(pack.usEqualOpportunity).toBe(false);
      expect(pack.verified).toBe(false);
      expect(pack.resume.pageSize).toBe('A4');
      expect(resumeConventions(code)).toEqual({ note: false, spots: [] });
      for (const source of pack.sources) expect(source.read).toBe('2026-12-29');
    }
  });

  it('hold every shared question once', () => {
    for (const code of CODES) {
      const pack = packFor(code)!;
      for (const list of [pack.idFields, pack.sensitiveQuestions]) {
        const ids = list.map(({ id }) => id);
        expect(new Set(ids).size, code).toBe(ids.length);
      }
      for (const { id, labels } of ENGLISH_FORM_QUESTIONS)
        expect(pack.sensitiveQuestions.find((one) => one.id === id)!.labels.en ?? [], id).toEqual(
          expect.arrayContaining(labels.en ?? []),
        );
      for (const id of Object.keys(LIFE).filter((one) => !/^(?:iraqi|syrian)-citizen/.test(one)))
        expect(
          pack.sensitiveQuestions.some((one) => one.id === id),
          id,
        ).toBe(true);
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

  it('know the countries by their other names', () => {
    for (const [name, code] of [
      ...[
        ['Iraq', 'IQ'],
        ['Republic of Iraq', 'IQ'],
        ['العراق', 'IQ'],
        ['جمهورية العراق', 'IQ'],
      ],
      ...[
        ['Syria', 'SY'],
        ['Syrian Arab Republic', 'SY'],
        ['سوريا', 'SY'],
        ['سورية', 'SY'],
      ],
      ['الجمهورية العربية السورية', 'SY'],
    ])
      expect(countryCodeOf(name!), name).toBe(code);
  });
});

describe('other countries’ forms', () => {
  const COUNTRIES = [
    'US',
    'GB',
    'IN',
    'PK',
    'PH',
    'EG',
    'SD',
    'SA',
    'YE',
    'AE',
    'FR',
    null,
  ] as const;
  const LABELS = [
    ...PERSONAL.filter((label) => label.split(' ').length <= 2),
    ...['Rank', 'Security clearance', 'Ethnicity', 'Party', 'Camp', 'Register', 'Page', 'Marks'],
    ...['Hair', 'Eyes', 'Relationship', 'Component', 'Minority', 'Place of issue', 'Date of issue'],
    ...[
      'Military service',
      'Military status',
      'Residence status',
      'Mother tongue',
      'Host community',
    ],
    ...[
      'Special needs',
      'Are any of your relatives employed by us?',
      'Reserve service',
      'Marital status',
    ],
    ...[
      'Did you serve in the military?',
      'Have you ever been a police officer?',
      'Area',
      'District',
    ],
    ...[
      'Governorate',
      'Village',
      'Card number',
      'Personal number',
      'Family name',
      'Kurdish',
      'Arab',
    ],
    ...[
      'Do you have an active security clearance?',
      'Party membership',
      'Housing card',
      'Civil ID',
    ],
    ...['Do you speak Kurdish?', 'Arabic', 'Name', 'Full Name', 'Expected salary', 'Province'],
    ...['الكنية', 'اللقب', 'المنطقة', 'الناحية', 'المحافظة', 'الحي', 'المحلة', 'الرتبة', 'الخدمة'],
    ...['الصفحة', 'السجل', 'الجيش', 'العسكرية', 'المكون', 'النسبة', 'جهة الإصدار', 'تاريخ الإصدار'],
    ...['عربي', 'كردي', 'الاسم الكامل', 'الاسم الأول', 'رقم الهاتف', 'الراتب المتوقع', 'المدينة'],
    ...['مؤجل', 'التسوية', 'الانتماء', 'الاحتياجات الخاصة', 'الموافقة الأمنية', 'مكتب المعلومات'],
  ];

  it('stay as they were for the words of these two', () => {
    const changed = LABELS.flatMap((label) =>
      COUNTRIES.flatMap((country) =>
        (['en', 'ar'] as const)
          .filter(
            (language) =>
              yourselfReason(label, language, country) !==
              yourselfReason(label, language, country, { packs: without }),
          )
          .map((language) => `${country} ${language} ${label}`),
      ),
    );
    expect(changed).toEqual([]);
  });

  it('keep an answer to an ordinary word, never one to a number', () => {
    for (const label of [
      ...['Rank', 'Security clearance', 'Component', 'Page', 'Hair', 'Camp', 'Host community'],
      ...['Do you speak Kurdish?', 'FastPay'],
      ...['Do you have an active security clearance?', 'الصفحة', 'مكتب المعلومات'],
    ])
      expect(mayKeep(label, 'Some words'), label).toBe(true);
    const kept = [
      ...['National ID number', 'Unified National Card Number', 'Unified card number', 'Iraqi ID'],
      ...['Syrian ID', 'Ration card number', 'Family book number', 'Khana number', 'IBAN number'],
      ...[
        'Passport number',
        'Civil registry number',
        'Civil status ID number',
        'Military booklet number',
      ],
      ...['UNHCR case number', 'Qi Card number', 'Sham Cash account', 'ZainCash account'],
      ...['Kimlik number', 'Nationality certificate number', 'Jinsiya', 'National card number'],
      ...['رقم البطاقة الوطنية', 'البطاقة الموحدة', 'رقم هوية الأحوال', 'شهادة الجنسية'],
      ...['الرقم الوطني', 'رقم القيد', 'رقم الخانة', 'رقم البطاقة التموينية', 'رقم جواز السفر'],
      ...['شام كاش', 'زين كاش', 'رقم الكملك', 'الرقم التأميني', 'المستمسكات الثبوتية'],
      ...['رقم بطاقة السكن', 'الرقم العائلي', 'رقم دفتر العائلة', 'وهويتك', 'لجواز سفرك'],
    ].filter((label) => mayKeep(label, 'Some words'));
    expect(kept).toEqual([]);
  });

  it(
    'never keep, use again or draft a question on the person’s own life, for any country',
    () => {
      for (const id of Object.keys(LIFE))
        expect(
          CODES.some((code) => packFor(code)!.sensitiveQuestions.some((one) => one.id === id)),
          id,
        ).toBe(true);
      expect([...PERSONAL, ...FOUND_LATER].filter((label) => mayKeep(label, 'Some words'))).toEqual(
        [],
      );
      const everywhere = ['US', 'IN', 'EG', 'IQ', 'SY', null];
      const all = [...PERSONAL, ...FOUND_LATER];
      expect(wrong(all, everywhere, (label, code) => !isNeverDrafted(label, code))).toEqual([]);
    },
    within(60_000),
  );

  it(
    'never use an answer saved to one, as an earlier version might have',
    () => {
      expect(
        wrong(
          PERSONAL,
          ['US', 'IQ', null],
          (label, code) =>
            fill(label, { ...profileOf('IQ', code), bank: () => saved(label) }) === 'Saved',
        ),
      ).toEqual([]);
    },
    within(60_000),
  );

  it('never draft service in the army or the police, and no bare word where the country is unknown', () => {
    const everywhere = ['US', 'IN', 'EG', 'IQ', 'SY', null];
    expect(wrong(SERVICE, everywhere, (label, code) => !isNeverDrafted(label, code))).toEqual([]);
    expect(
      wrong(SERVICE, CODES, (label, code) => yourselfReason(label, 'en', code) !== 'sensitive'),
    ).toEqual([]);
    expect(wrong(BARE, ['IQ', 'SY', null], (label, code) => !isNeverDrafted(label, code))).toEqual(
      [],
    );
    // Jordan's, Palestine's and Lebanon's lists hold these three for every country.
    expect(BARE.filter((label) => isNeverDrafted(label, 'US'))).toEqual([
      'الرتبة',
      'مؤجل',
      'المخيم',
    ]);
  });

  it('leave a saved answer to any of them out of a draft request', () => {
    const answer = 'It happened in my home town, and I would rather explain it in my own words.';
    const kept = [...PERSONAL, ...FOUND_LATER, ...SERVICE, ...BARE].filter(
      (question) => draftDetails([item('custom', { question, answer })]).length > 0,
    );
    expect(kept).toEqual([]);
    for (const question of ['Describe your work with displaced families', 'صف عملك مع النازحين'])
      expect(
        draftDetails([
          item('custom', {
            question,
            answer:
              'I ran a cash program with two partners and trained the team that visited the families.',
          }),
        ]),
        question,
      ).toHaveLength(1);
  });

  it('put no name of a number, and no whole question, among the words that count there alone', () => {
    const own = packFor('IQ')!
      .idFields.concat(packFor('SY')!.idFields)
      .filter(({ id }) => /^(?:iraqi|syrian)-names$/.test(id));
    expect(
      JSON.stringify(own.map(({ labels, exact }) => [labels, exact])).match(
        /[^"]*(?:number|رقم)[^"]*/giu,
      ) ?? [],
    ).toEqual([]);
    const words = packFor('IQ')!.sensitiveQuestions.filter(({ id }) =>
      id.startsWith('iraqi-syrian-words'),
    );
    expect(words).toHaveLength(2);
    expect(JSON.stringify(words)).not.toMatch(
      /are you|have you|did you|were you|served|member|هل /iu,
    );
  });

  it('still draft essays about work, there and elsewhere', () => {
    expect(
      wrong(
        WORK,
        ['IQ', 'SY', 'US', 'GB', 'EG', null],
        (label, code) => draftRefusal(label, code) !== null,
      ),
    ).toEqual([]);
  });

  it('read places, names and pay by their own rules', () => {
    // الكنية is the family name in Syria alone.
    expect(fill('الكنية', arabic('SY'))).toBe('Haddad');
    for (const country of ['IQ', 'SD', 'YE'])
      expect(fill('الكنية', profileOf('SY', country, [], 'ar')), country).not.toBe('Haddad');
    expect(fill('Governorate', profileOf('IQ', 'US'))).not.toBe('Baghdad');
  });
});

describe('what is left to the person', () => {
  const missed = (labels: string[], reason: 'id' | 'sensitive', codes: readonly Code[] = CODES) =>
    wrong(
      labels,
      codes,
      (label, code) => yourselfReason(label, languageOf(label), code) !== reason,
    );

  it('ID numbers and accounts', () => {
    expect(
      missed(
        [
          ...[
            'National ID',
            'National ID No.',
            'National ID #',
            'ID number',
            'ID No.',
            'Passport No.',
          ],
          ...['Passport number', 'Please enter your passport number', 'Family book number', 'IBAN'],
          ...[
            'Civil registry number',
            'Social security number',
            'Tax number',
            'TIN',
            'Bank account',
          ],
          ...[
            'Bank account number',
            'Copy of ID',
            'Ration card number',
            'UNHCR registration number',
          ],
          ...['Driving licence number', 'Passport expiry date', 'Your ID number'],
          ...[
            'الرقم الوطني',
            'رقمك الوطني',
            'رقم الهوية',
            'رقم هويتك',
            'ورقم هويتك',
            'رقم جواز السفر',
          ],
          ...[
            'رقم الجواز',
            'رقم البطاقة',
            'البطاقة الشخصية',
            'الهوية',
            'دفتر العائلة',
            'رقم القيد',
          ],
          ...['رقم الحساب المصرفي', 'رقم الحساب البنكي', 'صورة الهوية', 'رقم الضمان الاجتماعي'],
          ...['رقم الهويه', 'رقـــم الهوية', 'رقم الهویة', 'رقم الآيبان', 'رقم إجازة السوق'],
        ],
        'id',
      ),
    ).toEqual([]);
    expect(
      missed(
        [
          ...[
            'Unified National Card Number',
            'Unified card',
            'Jinsiya',
            'Hawiya',
            'Civil status ID',
          ],
          ...[
            'Qi Card',
            'ZainCash',
            'FastPay number',
            'Housing card number',
            'Nationality certificate',
          ],
          ...[
            'رقم البطاقة الوطنية',
            'البطاقة الوطنية الموحدة',
            'رقم البطاقة الموحدة',
            'رقم هوية الأحوال المدنية',
          ],
          ...[
            'شهادة الجنسية',
            'رقم شهادة الجنسية',
            'بطاقة السكن',
            'البطاقة التموينية',
            'المستمسكات',
          ],
          ...['زين كاش', 'الرقم العائلي'],
        ],
        'id',
        ['IQ'],
      ),
    ).toEqual([]);
    expect(
      missed(
        [
          ...['Syrian ID', 'Khana number', 'Sham Cash', 'Syriatel Cash number', 'Kimlik number'],
          ...['رقم الخانة', 'شام كاش', 'رقم الكملك', 'البطاقة الذكية', 'الرقم التأميني'],
        ],
        'id',
        ['SY'],
      ),
    ).toEqual([]);
  });

  it('who the person is', () => {
    const both = Object.entries(LIFE)
      .filter(([id]) => !/^(?:iraqi|syrian)-citizen/.test(id))
      .flatMap(([, labels]) => labels);
    // The registry is a number's name for Jordan, Palestine and Lebanon.
    const named = ['Civil registry office', 'رقم القيد', 'السجل المدني'];
    expect(
      missed(
        [...both, ...FOUND_LATER].filter((label) => !named.includes(label)),
        'sensitive',
      ),
    ).toEqual([]);
    expect(missed(named, 'id')).toEqual([]);
    expect(
      missed([...LIFE['iraqi-citizenship']!, ...LIFE['iraqi-citizenship-arabic']!], 'sensitive', [
        'IQ',
      ]),
    ).toEqual([]);
    expect(
      missed([...LIFE['syrian-citizenship']!, ...LIFE['syrian-citizenship-arabic']!], 'sensitive', [
        'SY',
      ]),
    ).toEqual([]);
    expect(
      missed(
        [
          ...[
            'Gender',
            'Sex',
            'Marital status',
            'Date of birth',
            'Birth Date',
            'Place of birth',
            'Age',
          ],
          ...['Religion', 'Nationality', 'Nationalities', 'Present nationality', "Father's name"],
          ...[
            "Mother's name",
            "Mother's full name",
            "Grandfather's name",
            'Number of children',
            'Tribe',
          ],
          ...['Are you married?', 'Are you pregnant?', 'Do you have a disability?', 'Blood type'],
          ...['Are you with special needs?', 'Do you have any relative working in Acme?', 'Photo'],
          ...[
            'Type of relationship',
            'Mother languages',
            'Rank',
            'Security clearance',
            'Ethnicity',
          ],
          ...[
            'Component',
            'Military service',
            'Are you currently or have you been a Police Officer?',
          ],
          ...['Are you currently or have you been a Military Officer?', 'Place of issue', 'Camp'],
          ...['Have you ever been convicted?', 'Have you ever been convicted at your workplace?'],
          ...[
            'Have you ever been deported?',
            'Are you Muslim?',
            'Are you Shia or Sunni?',
            'Emergency contact',
          ],
          ...[
            'Residence status',
            'Do you have a residence permit?',
            'Do you suffer from any illness?',
          ],
        ],
        'sensitive',
      ),
    ).toEqual([]);
  });

  it('the same in Arabic, however the words are joined or spelled', () => {
    expect(
      missed(
        [
          ...[
            'الجنس',
            'الجنسية',
            'جنسيتك',
            'وجنسيتك',
            'الحالة الاجتماعية',
            'تاريخ الميلاد',
            'محل الميلاد',
          ],
          ...[
            'الديانة',
            'ديانتك',
            'الدين',
            'العمر',
            'هل أنت متزوج؟',
            'هل انت متزوج',
            'هل أنتِ حامل؟',
          ],
          ...['عدد الأطفال', 'فصيلة الدم', 'الحالة الصحية', 'هل لديك إعاقة؟', 'التولد', 'المواليد'],
          ...['هل انت نازح', 'هل أنت نــازح؟', 'هل أنتِ لاجئة؟', 'وهل أنت نازح؟', 'هل أنت كردی؟'],
          ...[
            'قوميتك',
            'وقوميتك',
            'بقوميتك',
            'لقوميتك',
            'قوميتكم',
            'قوميته',
            'القوميه',
            'اسم الاب',
          ],
          ...[
            'اسم الام',
            'اسم والدتك',
            'خدمه العلم',
            'الخدمه العسكريه',
            'مكان الولاده',
            'محل القید',
          ],
          ...['هل انت من ذوي الاحتياجات الخاصة', 'هل لديك أي أقارب في المنظمة', 'نوع القرابة'],
          ...[
            'اللغة الام',
            'وضع الاقامة',
            'جنسيات أخرى',
            'هل حكم عليك؟',
            'السوابق العدلية',
            'الصورة الشخصية',
          ],
          ...[
            'الموافقة الأمنية',
            'هل كنت ضابطا في الجيش؟',
            'الكنية والقبيلة',
            'هل أنت شيعي أم سني؟',
          ],
        ],
        'sensitive',
      ),
    ).toEqual([]);
  });

  it('but not ordinary work questions', () => {
    const work = [
      ...[
        'Describe your work with displaced people',
        'Experience with refugees',
        'City',
        'Address',
      ],
      ...['Do you speak Kurdish?', 'Kurdish language level', 'Are you a Kurdish speaker?'],
      ...[
        'Are you an Arabic teacher?',
        'Years of experience in camp management',
        'Current rank or title',
      ],
      ...[
        'Have you worked with a UN agency?',
        'Name of your current employer',
        'Country of residence',
      ],
      ...[
        'Any other relevant licenses',
        'Which party management tools have you used?',
        'Notice period',
      ],
      ...[
        'Do you have experience in third-party risk?',
        'Component design experience',
        'Page speed',
      ],
      ...['Do you have a register of suppliers?', 'Party planning experience', 'Army of robots'],
      ...[
        'سنوات الخبرة',
        'اسم الشركة الحالية',
        'خبرتك مع النازحين',
        'عنوان إقامتك',
        'المسمى الوظيفي',
      ],
      ...['مستوى اللغة الكردية', 'هل عملت مع اللاجئين؟', 'السجل المهني', 'فترة الخدمة السابقة'],
    ];
    expect(
      wrong(work, CODES, (label, code) => yourselfReason(label, languageOf(label), code) !== null),
    ).toEqual([]);
  });
});

describe('the address', () => {
  it('has the parts Your details asks for', () => {
    expect(addressLayout('IQ')).toMatchObject({ labels: { area: 'neighborhood' } });
    expect(addressLayout('SY').labels).toMatchObject({ area: 'neighborhood' });
    expect(addressLayout('IQ').rows.flat()).toContain('postalCode');
    expect(addressLayout('SY').rows.flat()).not.toContain('postalCode');
    expect(addressLayout('IQ').regions).toHaveLength(19);
    expect(addressLayout('SY').regions).toHaveLength(14);
    expect(addressLine(homes.IQ[1]!.data as never)).toContain('Karrada Street');
    expect(addressLine(homes.IQ[1]!.data as never)).toContain('10069');
    expect(addressLine(homes.SY[1]!.data as never)).toContain('Damascus');
  });

  it('fills the street, neighborhood, town and governorate, and asks the rest', () => {
    for (const code of CODES) {
      const on = profileOf(code);
      const address = homes[code][1]!.data as unknown as Record<string, string>;
      const values: [string, string][] = [
        ...(['Street Address', 'Street'] as const).map((l): [string, string] => [
          l,
          address.street!,
        ]),
        ...(['Neighborhood', 'Neighbourhood', 'Hay'] as const).map((l): [string, string] => [
          l,
          address.area!,
        ]),
        ...(['City', 'City / Town', 'Current city'] as const).map((l): [string, string] => [
          l,
          address.city!,
        ]),
        ...(
          [
            'Governorate',
            'Governorate of residence',
            'Current Governorate',
            'Province',
            'Which governorate do you live in?',
            'Governorate / Province',
          ] as const
        ).map((l): [string, string] => [l, address.region!]),
        ['Country of Residence', code === 'IQ' ? 'Iraq' : 'Syria'],
      ];
      expect(values.filter(([label, value]) => fill(label, on) !== value)).toEqual([]);
      const asked = [
        ...[
          'District',
          'Sub-district',
          'Subdistrict',
          'Area',
          'Qadha',
          'Nahiya',
          'Mahalla',
          'Zuqaq',
          'Dar',
        ],
        ...[
          'Mahalla / Zuqaq / Dar',
          'Alley',
          'House',
          'House number',
          'Building',
          'Floor',
          'Village',
        ],
        ...['P.O. Box', 'State', 'County', 'Region', 'Governorate / District', 'City/Governorate'],
        ...[
          'Preferred governorate',
          'Governorates you have worked in',
          'Permanent Address',
          'Mailing address',
        ],
        ...[
          "Employer's city",
          'Nearest landmark',
          'Address in Arabic',
          'Work location',
          'Camp name',
          'Sector',
        ],
      ];
      expect(asked.filter((label) => !['ask', 'yourself'].includes(fill(label, on)))).toEqual([]);
      expect(asked.filter((label) => mayPlace(label, 'en', code))).toEqual([]);
    }
    expect(fill('Postal Code', profileOf('IQ'))).toBe('10069');
    expect(fill('Postal Code', profileOf('SY'))).toBe('ask');
  });

  it('takes the governorate only from an address there', () => {
    const abroad: Profile = {
      ...profileOf('IQ'),
      items: [
        item('address', {
          street: 'Hauptstraße 12',
          area: 'Mitte',
          city: 'Berlin',
          region: 'Berlin',
          postalCode: '10115',
          country: 'DE',
        }),
      ],
    };
    for (const label of ['Governorate', 'المحافظة', 'Province'])
      expect(fill(label, abroad), label).toBe('ask');
    expect(fill('City', abroad)).toBe('Berlin');
  });

  it('finds the governorate in a list by its whole name, in either language', () => {
    const iraq = [
      'Al-Anbar',
      'Al-Qadisiyyah',
      'Dhi Qar',
      'Dohuk',
      'Erbil',
      'Ninawa',
      'Salah al-Din',
      'Sulaimani',
    ];
    for (const [region, name] of [
      ...[
        ['Al Anbar', 'Al-Anbar'],
        ['Duhok', 'Dohuk'],
        ['Erbil', 'Erbil'],
        ['Nineveh', 'Ninawa'],
      ],
      ...[
        ['Saladin', 'Salah al-Din'],
        ['Sulaymaniyah', 'Sulaimani'],
      ],
    ])
      expect(pick('Governorate', iraq, living('IQ', region!)), region).toBe(name);
    const syria = [
      'Aleppo',
      'Al-Hasakah',
      'Damascus',
      'Deir ez-Zor',
      'Lattakia',
      'Rif Dimashq',
      "Dar'a",
    ];
    for (const [region, name] of [
      ...[
        ['Damascus', 'Damascus'],
        ['Rif Dimashq', 'Rif Dimashq'],
        ['Latakia', 'Lattakia'],
      ],
      ...[
        ['Al Hasakah', 'Al-Hasakah'],
        ['Daraa', "Dar'a"],
      ],
    ])
      expect(pick('Governorate', syria, living('SY', region!)), region).toBe(name);
    expect(pick('Governorate', ['Damascus', 'Aleppo'], living('SY', 'Rif Dimashq'))).toBe('ask');
    expect(pick('Governorate', ['Rural Damascus', 'Aleppo'], living('SY', 'Damascus'))).toBe('ask');
    expect(pick('المحافظة', ['دمشق', 'ريف دمشق'], living('SY', 'Rif Dimashq', 'ar'))).toBe(
      'ريف دمشق',
    );
    expect(pick('المحافظة', ['محافظة بغداد', 'محافظة البصرة'], living('IQ', 'Basra', 'ar'))).toBe(
      'محافظة البصرة',
    );
    expect(regionIn('IQ', 'Baghdad', 'ar')).toBe('بغداد');
    expect(regionIn('SY', 'Homs', 'ar')).toBe('حمص');
    expect(regionOption('IQ', 'Babylon', ['Baghdad', 'Basra'])).toBeFalsy();
  });
});

describe('names', () => {
  it('fill as they are saved, and only in the letters asked for', () => {
    for (const code of CODES) {
      const [latin, arab] = [profileOf(code), inArabicLetters(code)];
      const first = code === 'IQ' ? 'Noor' : 'Lina';
      for (const label of ['First Name', 'First Name (English)', 'First name in English'])
        expect(fill(label, latin), `${code} ${label}`).toBe(first);
      for (const label of ['First Name (Arabic)', 'First name in Arabic', 'الاسم الأول بالعربية']) {
        expect(fill(label, latin), `${code} ${label}`).toBe('ask');
        expect(fill(label, arab), `${code} ${label}`).toBe('نور');
      }
      for (const label of [
        'First Name (English)',
        'الاسم الأول بالإنجليزية',
        'Family Name in English',
      ])
        expect(fill(label, arab), `${code} ${label}`).toBe('ask');
      expect(fill('Family Name (Arabic)', arab)).toBe('علوان');
      expect(fill('الاسم الكامل باللغة العربية', arab)).toBe('نور أحمد علوان');
      expect(fill('Full Name in Arabic', latin)).toBe('ask');
      // A language no pack knows the letters of.
      expect(fill('Name in Kurdish', latin), code).toBe('ask');
      expect(fill('الاسم بالكردية', arab), code).toBe('ask');
    }
    expect(fill('Full Name in English', profileOf('IQ'))).toBe('Noor Ahmed Alwan');
    for (const label of ['الاسم والكنية', 'الاسم / الكنية', 'الاسم و الكنية'])
      expect(fill(label, arabic('SY')), label).toBe('Lina Haddad');
  });

  it('are asked where they are a father’s, or as an official paper writes them', () => {
    const labels = [
      ...[
        'Second Name',
        'Third Name',
        'Name as in Passport',
        'Full name (as per ID)',
        'Triple name',
      ],
      ...['Full name (four names)', "Grandfather's name", 'Name of mukhtar', "Father's name"],
      ...[
        'Name of the person who referred you',
        'الاسم الثلاثي',
        'الاسم الرباعي واللقب',
        'اسم الجد',
      ],
      ...['الاسم كما في جواز السفر', 'الاسم كما هو في الهوية', 'الاسم الثاني', 'كنية الأم'],
    ];
    expect(
      wrong(
        labels,
        CODES,
        (label, code) =>
          !['ask', 'yourself'].includes(
            fill(label, profileOf(code as Code, code, [], languageOf(label))),
          ),
      ),
    ).toEqual([]);
  });

  it('and dates of the Islamic calendar are asked', () => {
    for (const code of CODES)
      for (const label of [
        'Date of birth (Hijri)',
        'Available from (Hijri)',
        'تاريخ التخرج بالهجري',
      ])
        expect(['ask', 'yourself'], label).toContain(
          fill(label, profileOf(code, code, [], languageOf(label))),
        );
  });
});

describe('phones and pay', () => {
  it('fills the mobile, and asks the others', () => {
    for (const label of [
      'Mobile Number',
      'Mobile No.',
      'Phone',
      'Contact Number',
      'Cell',
      'Phone Number/رقم الهاتف',
    ])
      expect(fill(label, profileOf('IQ')), label).toBe('+964 770 123 4567');
    for (const label of [
      'رقم الهاتف',
      'رقم الموبايل',
      'الموبايل',
      'رقم الجوال',
      'رقم الهاتف المحمول',
    ])
      expect(fill(label, arabic('SY')), label).toBe('+963 944 123 456');
    for (const code of CODES)
      for (const label of [
        ...[
          'Home Phone',
          'Landline',
          'WhatsApp Number',
          'WhatsApp Number/رقم الوتس اب',
          'Alternative Number',
        ],
        ...[
          'Extension',
          'رقم الواتساب',
          'رقم الوتس اب',
          'الهاتف الأرضي',
          "Relative's phone",
          'رقم هاتف قريب',
        ],
      ])
        expect(['ask', 'yourself'], `${code} ${label}`).toContain(
          fill(label, profileOf(code, code, [], languageOf(label))),
        );
  });

  it('fills the pay wanted by the month in the country’s own money, named', () => {
    const [iq, sy] = [profileOf('IQ'), profileOf('SY')];
    for (const label of [
      ...['Expected Monthly Salary (IQD)', 'Expected salary per month in Iraqi Dinars'],
      ...['Expected monthly salary in dinars', 'Expected monthly salary IQD'],
    ])
      expect(fill(label, iq), label).toBe('1500000');
    for (const label of [
      'Expected Monthly Salary (SYP)',
      'Expected monthly salary in Syrian Pounds',
      'Expected monthly salary in Syrian liras',
    ])
      expect(fill(label, sy), label).toBe('20000');
    const dollars = (code: Code): Profile => {
      const on = profileOf(code);
      return {
        ...on,
        items: [...on.items.filter(({ kind }) => kind !== 'availability'), pay(1200, 'USD')],
      };
    };
    for (const code of CODES) {
      expect(fill('Expected monthly salary (USD)', dollars(code)), code).toBe('1200');
      expect(fill('Expected monthly salary in US dollars', dollars(code)), code).toBe('1200');
    }
    for (const [label, on] of [
      ['Expected Salary', iq],
      ['Expected Monthly Salary', iq],
      ['Expected Monthly Salary', sy],
      ['Expected Monthly Salary', dollars('IQ')],
      ['Expected salary (IQD)', iq],
      ['Expected annual salary (IQD)', iq],
      ['Expected monthly salary (USD)', iq],
      ['Expected monthly salary (KWD)', iq],
      ['Expected monthly salary (JOD)', iq],
      ['Expected monthly salary in Jordanian dinars', iq],
      ['Expected monthly salary (IQD thousands)', iq],
      ['Expected basic salary per month (IQD)', iq],
      ['Expected net monthly salary (IQD)', iq],
      ['Expected monthly package (IQD)', iq],
      ['Housing allowance', iq],
      ['Current monthly salary (IQD)', iq],
      ['Last salary (IQD per month)', iq],
      ['Danger pay per month (IQD)', iq],
      ['Expected monthly salary in pounds', sy],
      ['Expected monthly salary in new Syrian pounds', sy],
      ['Expected monthly salary in old Syrian pounds', sy],
      ['Expected monthly salary (LBP)', sy],
      ['Expected monthly salary (TRY)', sy],
      ['Expected monthly salary ($)', sy],
      ['Salary Expectation ($) الراتب المتوقع', sy],
    ] as [string, Profile][])
      expect(['ask', 'yourself'], label).toContain(fill(label, on));
  });

  it('in Arabic too', () => {
    for (const label of [
      'الراتب الشهري المتوقع بالدينار العراقي',
      'الراتب المتوقع شهريا بالدينار العراقي',
    ])
      expect(fill(label, arabic('IQ')), label).toBe('1500000');
    for (const label of [
      'الراتب الشهري المتوقع بالليرة السورية',
      'الراتب الشهري المتوقع (ليرة سورية)',
    ])
      expect(fill(label, arabic('SY')), label).toBe('20000');
    for (const code of CODES)
      for (const label of [
        ...[
          'الراتب الحالي',
          'الراتب الأساسي المتوقع',
          'الراتب السنوي المتوقع',
          'بدل السكن',
          'الراتب المتوقع',
        ],
        ...[
          'الراتب الشهري المتوقع',
          'الراتب الشهري المتوقع بالدولار',
          'آخر راتب',
          'الراتب المتوقع شامل البدلات',
        ],
        ...['الراتب الشهري المتوقع بالدينار الكويتي', 'الراتب الشهري المتوقع بالليرة التركية'],
        ...[
          'الراتب الشهري المتوقع بالليرة السورية الجديدة',
          'الراتب الشهري المتوقع بالليرة القديمة',
        ],
        'الراتب الشهري المتوقع بالليرة اللبنانية',
      ])
        expect(['ask', 'yourself'], `${code} ${label}`).toContain(fill(label, arabic(code)));
  });
});

describe('experience', () => {
  it('counts all years, never those in a place or a field alone', () => {
    for (const code of CODES) {
      const on = profileOf(code);
      expect(fill('Total years of experience', on)).toBe(
        fill('Total years of experience', profileOf(code, 'US')),
      );
      for (const label of [
        ...[
          'Years of experience in Iraq',
          'Years of experience in Syria',
          'Years of INGO experience',
        ],
        ...[
          'Years of NGO experience',
          'Years of humanitarian experience',
          'Years of UN experience',
        ],
        ...[
          'How many years of experience do you have in the Middle East?',
          'Years of experience in KRI',
        ],
        ...['سنوات الخبرة في العراق', 'سنوات الخبرة في سوريا', 'سنوات الخبرة مع المنظمات'],
        'Years of experience in this position /عدد سنوات الخبرة بهذا المنصب',
      ])
        expect(['ask', 'yourself', 'draft'], `${code} ${label}`).toContain(
          fill(label, profileOf(code, code, [], /^\p{Script=Arabic}/u.test(label) ? 'ar' : 'en')),
        );
    }
  });
});

describe('forms in Arabic', () => {
  it('fill what is asked in whole labels', () => {
    const on = arabic('IQ');
    for (const [label, value] of [
      ...[
        ['الاسم الكامل', 'Noor Ahmed Alwan'],
        ['الاسم الأول', 'Noor'],
        ['الاسم الاول', 'Noor'],
      ],
      ...[
        ['اسم العائلة', 'Alwan'],
        ['المدينة', 'Baghdad'],
        ['المدينه', 'Baghdad'],
        ['الحي', 'Karrada'],
      ],
      ...[
        ['اسم الحي', 'Karrada'],
        ['الشارع', 'Karrada Street'],
        ['اسم الشارع', 'Karrada Street'],
      ],
      ...[
        ['الرمز البريدي', '10069'],
        ['المحافظة', 'بغداد'],
        ['المحافظه', 'بغداد'],
      ],
      ...[
        ['محافظة السكن', 'بغداد'],
        ['City / المدينة', 'Baghdad'],
        ['Neighborhood / الحي', 'Karrada'],
      ],
      ['Governorate / المحافظة', 'Baghdad'],
    ])
      expect(fill(label!, on), label).toBe(value);
    expect(fill('المحافظة', arabic('SY'))).toBe('دمشق');
    const asked = [
      ...[
        'القضاء',
        'الناحية',
        'المحلة',
        'الزقاق',
        'الدار',
        'رقم الدار',
        'محلة / زقاق / دار',
        'المنطقة',
      ],
      ...['القرية', 'المخيم', 'صندوق البريد', 'المحافظة / القضاء', 'المحافظة التي ترغب العمل فيها'],
      ...[
        'اسم الشركة',
        'الدولة / المدينة',
        'المدينة المفضلة',
        'City / المنطقة',
        'رقم البناء',
        'الطابق',
      ],
      ...['أقرب نقطة دالة', 'العنوان الحالي كاملا', 'المدينة في سوريا', 'محافظة العمل', 'الإقليم'],
    ];
    expect(
      wrong(
        asked,
        CODES,
        (label, code) => !['ask', 'yourself'].includes(fill(label, arabic(code as Code))),
      ),
    ).toEqual([]);
    expect(wrong(asked, CODES, (label, code) => mayPlace(label, 'ar', code))).toEqual([]);
  });
});

describe('leave to work', () => {
  it('answers only for the one country the question names', () => {
    for (const [code, name] of [
      ['IQ', 'Iraq'],
      ['SY', 'Syria'],
    ] as const) {
      for (const label of [
        `Are you legally authorized to work in ${name}?`,
        `Are you authorized to work in ${name}?`,
        'Are you authorized to work in this country?',
      ]) {
        expect(fill(yesNo(label), profileOf(code, code, [permit(code)])), label).toBe('Yes');
        expect(fill(yesNo(label), profileOf(code, code, [permit('JO')])), label).toBe('ask');
      }
      for (const place of [
        ...[
          'the Middle East',
          'the MENA region',
          'the Levant',
          'the Gulf',
          'the Arab League',
          'Jordan',
        ],
        ...[
          'the Kurdistan Region',
          'the Kurdistan Region of Iraq',
          'KRI',
          'Kurdistan',
          'northern Syria',
        ],
        ...[
          'northern Iraq',
          'Iraq and Syria',
          'Iraq or Jordan',
          'Syria and Lebanon',
          'Turkey',
          'Erbil and Jordan',
        ],
      ])
        expect(
          fill(
            yesNo(`Are you authorized to work in ${place}?`),
            profileOf(code, code, [permit(code)]),
          ),
          `${code} ${place}`,
        ).toBe('ask');
    }
  });

  it('in Arabic too', () => {
    const options = ['نعم', 'لا'];
    const asks = (code: Code, label: string) =>
      fill({ label, type: 'radio', options }, arabic(code, [permit(code)]));
    expect(asks('IQ', 'هل يحق لك العمل في العراق؟')).toBe('نعم');
    expect(asks('SY', 'هل يحق لك العمل في سوريا؟')).toBe('نعم');
    expect(asks('SY', 'هل يحق لك العمل في سورية؟')).toBe('نعم');
    for (const place of [
      'إقليم كردستان',
      'كردستان',
      'الشرق الأوسط',
      'بلاد الشام',
      'الأردن',
      'شمال سوريا',
      'العراق وسوريا',
      'الخليج',
    ])
      for (const code of CODES)
        expect(asks(code, `هل يحق لك العمل في ${place}؟`), place).toBe('ask');
  });

  it('picks the country in a list by any of its names, never a neighbor', () => {
    for (const name of ['Iraq', 'Republic of Iraq', 'العراق'])
      expect(
        pick('Country of residence', ['Iran', 'Jordan', name, 'Syria'], profileOf('IQ')),
        name,
      ).toBe(name);
    for (const name of ['Syria', 'Syrian Arab Republic', 'سوريا', 'سورية'])
      expect(pick('Country of residence', ['Iraq', 'Lebanon', name], profileOf('SY')), name).toBe(
        name,
      );
    expect(pick('Country of residence', ['Iran', 'Kurdistan', 'Other'], profileOf('IQ'))).toBe(
      'ask',
    );
    expect(pick('Country of residence', ['Lebanon', 'Levant', 'Other'], profileOf('SY'))).toBe(
      'ask',
    );
  });
});

describe('where the job is', () => {
  const each = (code: string | null, places: string[], given?: Parameters<typeof at>[1]) =>
    expect(
      places.flatMap((place) =>
        at(place, given) === code ? [] : [`${place}: ${at(place, given)}`],
      ),
    ).toEqual([]);

  it('Iraq', () => {
    each('IQ', [
      ...[
        'Iraq',
        'Baghdad',
        'Baghdad, Iraq',
        'Baghdad, IQ',
        'Basra',
        'Basrah',
        'Mosul',
        'Mosul, Ninewa',
      ],
      ...[
        'Erbil',
        'Erbil, Kurdistan',
        'Erbil, KRI',
        'Erbil, Kurdistan Region of Iraq',
        'Sulaymaniyah',
      ],
      ...[
        'Duhok',
        'Dohuk, Iraq',
        'Kirkuk',
        'Najaf',
        'Karbala',
        'Babylon, Iraq',
        'Nineveh, Iraq',
        'Kut, Iraq',
      ],
      ...[
        'Kurdistan Region of Iraq',
        'Iraqi Kurdistan',
        'Baghdad or Basra',
        'Kirkuk/Erbil',
        'Baghdad (Hybrid)',
      ],
      ...[
        'بغداد',
        'البصرة',
        'البصره',
        'الموصل',
        'أربيل',
        'اربيل',
        'بغداد، العراق',
        'بابل، العراق',
        'كربلاء المقدسة',
      ],
    ]);
    each('IQ', ['Babylon', 'Nineveh', 'Kurdistan', 'Kut', 'Remote', 'بابل'], {
      url: 'https://jobs.example.iq/1',
    });
  });

  it('Syria', () => {
    each('SY', [
      ...[
        'Syria',
        'Damascus',
        'Damascus, Syria',
        'Damascus, SY',
        'Rural Damascus',
        'Aleppo',
        'Homs',
        'Hama',
      ],
      ...[
        'Latakia',
        'Tartous',
        'Idlib',
        'Deir ez-Zor',
        'Raqqa',
        'Al-Hasakah',
        'Qamishli',
        'Daraa',
        'As-Suwayda',
      ],
      ...[
        'Palmyra, Syria',
        'Damascus - Remote',
        'Damascus or Aleppo',
        'دمشق',
        'حلب',
        'حمص، سوريا',
        'ادلب',
      ],
      ...['القنيطرة، سوريا', 'ريف دمشق', 'دمشق، سورية', 'اللاذقيه'],
    ]);
    each('SY', ['Palmyra', 'Afrin', 'تدمر', 'Remote'], { url: 'https://jobs.example.sy/1' });
  });

  it('not places that share their names', () => {
    each('US', [
      ...[
        'Damascus, MD',
        'Damascus, Maryland',
        'Damascus, OR',
        'Damascus, VA',
        'Aleppo, PA',
        'Syria, VA',
      ],
      ...['Babylon, NY', 'West Babylon, NY', 'Palmyra, NY', 'Bagdad, AZ', 'Aleppo Township, PA'],
    ]);
    each('GB', ['Damascus Road, London', 'Aleppo Street, London']);
    each('IR', ['Kurdistan, Iran']);
    each('MA', ['القنيطرة، المغرب']);
    each('EG', ['صلاح الدين، القاهرة']);
    each(null, [
      ...[
        'IQ',
        'SY',
        'Remote - IQ',
        'Remote (SY)',
        'Shrewsbury, SY',
        'High IQ',
        'Babylon',
        'Nineveh',
      ],
      ...['Palmyra', 'Kurdistan', 'KRI', 'Bagdad', 'القنيطرة', 'بابل', 'كردستان', 'Damascus steel'],
    ]);
  });

  it('no country for the region or a list of several', () => {
    each(null, [
      ...[
        'Levant',
        'The Levant',
        'Middle East',
        'MENA',
        'بلاد الشام',
        'Erbil or Amman',
        'Iraq / Syria',
      ],
      ...[
        'Amman or Baghdad',
        'Gaziantep / Damascus',
        'Baghdad, Iraq; Amman, Jordan',
        'Damascus, Beirut',
      ],
      ...['بغداد أو عمان', 'العراق أو سوريا', 'دمشق أو بيروت', 'Iraq, Jordan', 'Syria & Lebanon'],
    ]);
  });

  it('not for Arabic alone, but for its tag', () => {
    expect(at('Remote', { formLanguage: 'ar', home: 'US' })).toBe('US');
    for (const code of CODES)
      for (const language of ['en', 'ar'])
        expect(at('Remote', { formLanguage: `${language}-${code}`, home: 'US' })).toBe(code);
  });
});

describe('long labels', () => {
  it(
    'are read fast',
    () => {
      for (const text of [
        ...[
          'Are you displaced or ',
          'name as in the ',
          'experience in iraq ',
          'governorate / ',
          'military service ',
        ],
        ...[
          'الراتب الشهري المتوقع ',
          'هل أنت نازح ',
          'القومية و ',
          'district or city, ',
          'هل كنت عضوا في ',
        ],
      ]) {
        const long = text.repeat(Math.ceil(30_000 / text.length));
        for (const code of CODES) {
          const start = performance.now();
          fill(long, profileOf(code));
          // Arabic letters take over a second on any country's form, as before these two.
          expect(performance.now() - start, `${code} ${text}`).toBeLessThan(
            languageOf(text) === 'ar' ? 8000 : 4000,
          );
        }
      }
    },
    within(100_000),
  );
});

describe('the send buttons', () => {
  it('are never clicked, in English or Arabic, nor one in Kurdish', () => {
    for (const name of [
      ...['Submit application', 'Submit CV', 'Apply now', 'Easy Apply', 'Submit', 'Send'],
      ...[
        'تقديم',
        'إرسال',
        'قدّم الآن',
        'قدم الآن',
        'تقدم للوظيفة',
        'إرسال الطلب',
        'ارسال',
        'تقديم / Submit',
      ],
      ...['ناردن', 'پێشکەشکردن', 'Bişîne'],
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
  const planned = async (
    home: Code,
    path: string = home.toLowerCase(),
    language: 'en' | 'ar' = 'en',
  ) => {
    const site = await startMockAts();
    try {
      const url = `${site.url}/${path}/apply`;
      const fields = fieldsOf(await (await fetch(url)).text());
      const items = [...(profileOf(home, home, [permit(home)]).items as PersonalItem[])];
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
        // The guard agrees with every value planned.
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

  it('Iraq’s in English', async () => {
    const { filled, yourself } = await planned('IQ', 'iq', 'en');
    expect(filled).toEqual({
      firstName: 'Noor',
      lastName: 'Alwan',
      email: email,
      street: 'Karrada Street',
      neighborhood: 'Karrada',
      city: 'Baghdad',
      governorate: 'Baghdad',
      authorized: 'Yes',
      pay: '1500000',
      mobile: '+964 770 123 4567',
    });
    expect(yourself).toEqual([
      "Father's Name",
      'Full name as in passport',
      'Date of birth',
      'Present nationality',
      'Marital status',
      'Unified National Card Number',
      'Ethnicity',
      'Are you currently or have you been a Military Officer?',
    ]);
  });

  it('Iraq’s in Arabic', async () => {
    const { filled, yourself } = await planned('IQ', 'iqar', 'ar');
    expect(filled).toEqual({
      firstName: 'Noor',
      lastName: 'Alwan',
      email: email,
      governorate: 'بغداد',
      area: 'Karrada',
      city: 'Baghdad',
      pay: '1500000',
      phone: '+964 770 123 4567',
    });
    expect(yourself).toEqual([
      'اسم الأب',
      'اسم الأم',
      'رقم البطاقة الوطنية',
      'تاريخ الميلاد',
      'القومية',
    ]);
  });

  it('Syria’s in both languages', async () => {
    const { filled, yourself } = await planned('SY', 'sy', 'en');
    expect(filled).toEqual({
      fullName: 'Lina Haddad',
      email: email,
      street: 'Baghdad Street',
      city: 'Damascus',
      governorate: 'Damascus',
      pay: '20000',
      phone: '+963 944 123 456',
    });
    expect(yourself).toEqual([
      'Gender/الجنس',
      'Marital status/الحالة الاجتماعية',
      'Birth Date/تاريخ الميلاد',
      'Place of birth /مكان الولادة',
      'Nationality/الجنسية',
      'Do you have any relative working in Acme/هل لديك أي أقارب في المنظمة',
      'Are you with special needs?/هل انت من ذوي الاحتياجات الخاصة',
      'Are you an internally displaced person?',
      'Mother languages/اللغة الام',
    ]);
  });

  it('Syria’s in Arabic', async () => {
    const { filled, yourself } = await planned('SY', 'syar', 'ar');
    expect(filled).toEqual({
      fullName: 'Lina Haddad',
      email: email,
      street: 'Baghdad Street',
      area: 'Al Qassaa',
      city: 'Damascus',
      governorate: 'دمشق',
      pay: '20000',
      phone: '+963 944 123 456',
    });
    expect(yourself).toEqual([
      'اسم الأب',
      'اسم الأم',
      'الرقم الوطني',
      'محل ورقم القيد',
      'تاريخ الميلاد',
      'مكان الولادة',
      'الجنس',
      'الجنسية',
      'خدمة العلم',
    ]);
  });
});

describe('a personal word that work questions hold too', () => {
  const EVERYWHERE = ['IQ', 'SY', 'US', null] as const;
  const PERSONAL_USES = [
    ...['هل تعتبر نفسك من ذوي الاحتياجات الخاصة؟', 'هل أنت من ذوي الإعاقة؟'],
    ...['هل تعتبرين نفسك من ذوي الاحتياجات الخاصة؟', 'هل أنتِ من ذوي الإعاقة؟'],
    ...['هل أنتِ من ذوات الإعاقة؟', 'هل أنتم من ذوي الإعاقة؟', 'هل أنتم من ذوي الاحتياجات الخاصة؟'],
    ...['أنا من ذوي الإعاقة', 'أنا من ذوي الاحتياجات الخاصة', 'هل المتقدم من ذوي الإعاقة؟'],
    ...['هل تنتمي لذوي الإعاقة؟', 'هل تحتاج إلى دعم ذوي الإعاقة؟', 'ذوي الاحتياجات الخاصة'],
    ...[
      'Do you consider yourself a person with special needs?',
      'Are you a person with a disability?',
    ],
    ...['Do you consider yourself a person with a disability?', 'I am a person with a disability'],
    ...['I have a disability', 'Do you have a disability?', 'Are you disabled?'],
    ...['Are you people with disabilities?', 'Do you or your family have disabilities?'],
    ...['هل أنت من ذوي الاحتياجات؟', 'هل أنتِ من ذوي الاحتياجات؟', 'هل أنتم من ذوي الاحتياجات؟'],
    ...['هل تعتبر نفسك من ذوي الاحتياجات؟', 'المتقدم من ذوي الهمم', 'المتقدم من ذوي الاحتياجات'],
    // Beside a work question.
    ...['صف خبرتك مع ذوي الإعاقة في عائلتك', 'هل تفضل العمل مع ذوي الإعاقة لأنك منهم؟'],
    ...['صف خبرتك في العمل مع ذوي الإعاقة. هل أنت من ذوي الإعاقة؟'],
    ...['صف خبرتك في العمل مع ذوي الإعاقة وهل أنت منهم؟'],
    ...['Describe your work with people with disabilities. Do you have a disability?'],
    // Words an earlier version left out altogether, as the Gulf's.
    ...['Are you undocumented?', 'Are you stateless?', 'Do you have a valid iqama?'],
    ...['هل لديك كفيل؟', 'اسم الكفيل', 'هل أنت من البدون؟', "Sponsor's name"],
    ...['Are you Kurdish? Language:', 'هل أنت عربي أم كردي؟', 'موقفك من خدمة العلم والتعليم'],
  ];
  const AT_WORK = [
    ...['صف خبرتك في العمل مع ذوي الإعاقة', 'صف خبرتك في دعم ذوي الاحتياجات الخاصة'],
    ...['صف عملك مع الأشخاص ذوي الإعاقة', 'ما هي خبرتك مع الأطفال ذوي الإعاقة؟'],
    'Describe your work with people with disabilities',
  ];
  const own = (label: string, country: 'IQ' | 'SY') =>
    yourselfReason(label, /^\p{Script=Arabic}/u.test(label) ? 'ar' : 'en', country);

  it(
    'stays the person’s however it is asked, beside a work question too',
    () => {
      const open = PERSONAL_USES.flatMap((label) =>
        (['IQ', 'SY'] as const).flatMap((country) =>
          own(label, country) === 'sensitive' ? [] : [`${country} ${label}`],
        ),
      );
      expect(open).toEqual([]);
      const drafted = PERSONAL_USES.flatMap((label) =>
        EVERYWHERE.flatMap((country) =>
          isNeverDrafted(label, country) ? [] : [`${String(country)} ${label}`],
        ),
      );
      expect(drafted).toEqual([]);
    },
    within(60_000),
  );

  it(
    'leaves clear essays about work ordinary',
    () => {
      expect(
        AT_WORK.flatMap((label) => [
          ...(['IQ', 'SY'] as const).flatMap((one) => (own(label, one) ? [`${one} ${label}`] : [])),
          ...EVERYWHERE.flatMap((one) =>
            isNeverDrafted(label, one) ? [`draft ${String(one)} ${label}`] : [],
          ),
        ]),
      ).toEqual([]);
    },
    within(60_000),
  );

  it(
    'never fills a US equal-opportunity answer outside the US, and still does there',
    () => {
      const eeo = item('eeo', { disability: 'yes', gender: 'female' });
      // The only saved answer of its kind, so it is the one read.
      const withAnswer = (code: Code, language: 'en' | 'ar' = 'en'): Profile => {
        const on = profileOf(code, code, [], language);
        return { ...on, items: [...on.items.filter(({ kind }) => kind !== 'eeo'), eeo] };
      };
      const options = ['Yes, I have a disability', 'No', 'Prefer not to answer'];
      const LABELS = [...AT_WORK, 'Disability', 'Disability status', 'الإعاقة'];
      const TYPES = ['text', 'textarea', 'select', 'radio'] as const;
      for (const code of [...CODES, null])
        for (const label of LABELS)
          for (const type of TYPES) {
            const field: FormField = { label, type, ...(/^text/.test(type) ? {} : { options }) };
            const language = /^\p{Script=Arabic}/u.test(label) ? 'ar' : 'en';
            const on = { ...withAnswer(code ?? 'IQ', language), jobCountry: code };
            const at = `${String(code)} ${type} ${label}`;
            expect(resolveField(field, on).kind, at).not.toBe('fill');
            for (const value of [...options, 'yes'])
              expect(
                checkFill(
                  { field, value, source: { kind: 'personal', itemIds: [eeo.id] } },
                  { items: on.items, answers: [], language, jobCountry: code },
                ).ok,
                at,
              ).toBe(false);
          }
      // A list of choices is no essay: the person's.
      for (const code of CODES)
        expect(
          resolveField({ label: AT_WORK[0]!, type: 'radio', options }, withAnswer(code, 'ar')).kind,
        ).toBe('yourself');
      for (const type of ['select', 'radio'] as const) {
        const field: FormField = { label: 'Disability status', type, options };
        const on = { ...withAnswer('IQ'), jobCountry: 'US' as const };
        const found = resolveField(field, on);
        expect(found.kind === 'fill' && found.value).toBe(options[0]);
        expect(
          checkFill(
            { field, value: options[0]!, source: { kind: 'personal', itemIds: [eeo.id] } },
            { items: on.items, answers: [], language: 'en', jobCountry: 'US' },
          ),
        ).toEqual({ ok: true });
      }
    },
    within(60_000),
  );

  it('reads الكنية as the family name in Syria only', () => {
    expect(own('الكنية', 'SY')).toBeNull();
    expect(own('الكنية', 'IQ')).toBe('sensitive');
  });
});
