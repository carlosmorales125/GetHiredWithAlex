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
import { draftRefusal, mayKeep } from '../../src/main/personal/draft';
import { fullProfile, item } from '../fixtures/forms/common-fields';
import { startMockAts } from '../fixtures/mock-ats';
import { within } from '../speed';

const CODES = ['SA', 'YE'] as const;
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
  SA: [
    item('person', {
      firstName: 'Noura',
      middleName: 'Khalid',
      lastName: 'Alharbi',
      country: 'SA',
    }),
    item('address', {
      street: 'Prince Sultan Street',
      number: '8118',
      unit: '5',
      area: 'Al Arid',
      city: 'Riyadh',
      region: 'Riyadh',
      postalCode: '13337',
      country: 'SA',
    }),
    item('phone', { number: '+966 50 123 4567', primary: true }),
    pay(12000, 'SAR'),
  ],
  YE: [
    item('person', { firstName: 'Amal', middleName: '', lastName: 'Alsabri', country: 'YE' }),
    item('address', {
      street: 'Hadda Street',
      area: 'Al Safiya',
      city: "Sana'a",
      region: 'Amanat Al Asimah',
      postalCode: '',
      country: 'YE',
    }),
    item('phone', { number: '+967 712 345 678', primary: true }),
    pay(400000, 'YER'),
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
  now: new Date('2026-12-28T12:00:00Z'),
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
      item('person', { firstName: 'نورة', middleName: 'خالد', lastName: 'الحربي', country: code }),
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

describe('the packs', () => {
  it('are registered, unchecked, with their languages and conventions', () => {
    for (const code of CODES) {
      const pack = packFor(code)!;
      expect(pack.code).toBe(code);
      expect(pack.languages).toEqual(['en', 'ar']);
      expect(pack.formLanguages).toEqual(['en', 'ar']);
      expect(pack.address).toEqual({ splitNumber: code === 'SA', registered: false });
      expect(pack.usEqualOpportunity).toBe(false);
      expect(pack.verified).toBe(false);
      expect(pack.resume.pageSize).toBe('A4');
      expect(resumeConventions(code)).toEqual({ note: false, spots: [] });
      for (const source of pack.sources) expect(source.read).toBe('2026-12-28');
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
      ['Saudi Arabia', 'SA'],
      ['KSA', 'SA'],
      ['Kingdom of Saudi Arabia', 'SA'],
      ['السعودية', 'SA'],
      ['المملكة العربية السعودية', 'SA'],
      ['Yemen', 'YE'],
      ['Republic of Yemen', 'YE'],
      ['اليمن', 'YE'],
      ['الجمهورية اليمنية', 'YE'],
    ])
      expect(countryCodeOf(name!), name).toBe(code);
  });
});

describe('other countries’ forms', () => {
  const COUNTRIES = ['US', 'GB', 'CA', 'SG', 'IN', 'PK', 'PH', 'AU', 'KE', 'FR', 'EG', 'SD', 'TD'];
  const LABELS = [
    ...['GOSI', 'Bank', 'Bank name', 'IBAN', 'Passport', 'Civil record', 'TIN', 'ID', 'NOC'],
    ...['Release', 'Transferable', 'Region', 'District', 'Building number', 'Sponsor', 'Visa'],
    ...['Are you Saudi?', 'Are you Yemeni?', 'Are you displaced?', 'Saudization', 'Hijab'],
    ...['Visa sponsorship', 'Do you require sponsorship?', 'Do you need a visa?', 'Guardian name'],
    ...['Is your iqama transferable?', 'Children', 'Married', 'Hometown', 'Citizen', 'Refugee'],
    ...['الإقامة', 'الكفيل', 'السجل المدني', 'هل أنت سعودي؟', 'هل أنت نازح؟', 'البنك', 'العمر'],
    ...['رقم المبنى', 'المنطقة', 'المحافظة', 'الاسم بالعربية', 'المؤهل العلمي'],
  ];

  it('stay as they were for the words of these two', () => {
    for (const label of LABELS)
      for (const country of COUNTRIES)
        for (const language of ['en', 'ar'] as const)
          expect(yourselfReason(label, language, country), `${label} ${country}`).toBe(
            yourselfReason(label, language, country, { packs: without }),
          );
  });

  it('keep an answer to an ordinary word, never one to a number', () => {
    for (const label of ['Name of bank you worked for', 'Release', 'Years in sales'])
      expect(mayKeep(label, 'Some words'), label).toBe(true);
    for (const label of [
      ...['Iqama number', 'Iqama No.', 'Border number', 'GOSI number', 'Visa number', 'GOSI'],
      ...['National ID / Iqama', 'National ID number', 'Saudi ID', 'Absher account', 'IBAN'],
      ...['Sponsor ID number', 'Passport number', 'IBAN number', 'Yemeni ID', 'Civil record'],
      ...['Unified number', 'Family book', 'Passport expiry date', 'Personal ID', 'Civil registry'],
      ...['رقم الإقامة', 'رقم الهوية الوطنية', 'السجل المدني', 'رقم الحدود', 'رقم جواز السفر'],
      ...['رقم البطاقة الشخصية', 'رقم الآيبان', 'الرقم الموحد'],
    ])
      expect(mayKeep(label, 'Some words'), label).toBe(false);
  });

  it('never keep, use again or draft a question on the person’s own life, for any country', () => {
    /** One label or more of every entry of these packs that holds one. */
    const life = {
      'saudi-citizenship': ['Are you Saudi?', 'Saudi / Non-Saudi', 'Is your mother Saudi?'],
      'saudi-citizenship-arabic': ['هل أنت سعودي؟', 'غير سعودي', 'القبائل النازحة'],
      'yemeni-citizenship': ['Are you Yemeni?', 'Yemeni nationality'],
      'yemeni-citizenship-arabic': ['هل أنت يمني؟', 'يمني / غير يمني'],
      'yemeni-war': [
        ...['Are you displaced?', 'Displacement status', 'Are you a member of any armed group?'],
        ...['Do you belong to a marginalized group?', 'Are you a Houthi?'],
      ],
      'yemeni-war-arabic': ['هل أنت نازح؟', 'حالة النزوح', 'هل تنتمي إلى أي جماعة مسلحة؟'],
      'saudi-yemeni-family': [
        ...['What is your tribe?', 'Your sect', 'Are you Sunni?', 'Sect', 'Do you wear hijab?'],
        ...["Guardian's name", 'Muslim or non-Muslim', 'Your religion', 'Do you have a mahram?'],
        ...['Are you Muslim?', 'Your wife', 'Your blood type', 'Four-part name'],
      ],
      'saudi-yemeni-origin': ['Region of origin', 'Governorate of birth', 'Your nationality'],
      'saudi-yemeni-person-arabic': ['ما هي ديانتك؟', 'اسم القبيلة', 'سني / شيعي', 'ولي الأمر'],
      'saudi-yemeni-residence-arabic': ['هل لديك إقامة سارية؟', 'هل إقامتك قابلة للنقل؟'],
      'saudi-yemeni-sponsor-arabic': ['نقل كفالتك', 'هل لديك تنازل؟'],
    };
    for (const [id, labels] of Object.entries(life)) {
      expect(
        CODES.some((code) => packFor(code)!.sensitiveQuestions.some((one) => one.id === id)),
        id,
      ).toBe(true);
      for (const label of labels) {
        expect(mayKeep(label, 'Some words'), `${id} ${label}`).toBe(false);
        for (const country of ['US', 'IN', 'SA', 'YE', null]) {
          expect(isNeverDrafted(label, country), `${id} ${label} ${country}`).toBe(true);
          // An answer saved to it, as an earlier version might have, isn't used.
          const on = { ...profileOf('SA', country), bank: () => saved(label) };
          expect(fill(label, on), `${id} ${label} ${country}`).not.toBe('Saved');
        }
      }
    }
    // A visa or a sponsor is never drafted either.
    for (const label of [
      ...['Is your iqama transferable?', 'Do you hold a valid work visa?', 'Your residence permit'],
      ...[
        'Do you require sponsorship?',
        'Can you obtain a NOC?',
        'Is your sponsorship transferable?',
      ],
    ])
      for (const country of ['US', 'IN', 'SA', 'YE', null])
        expect(isNeverDrafted(label, country), `${label} ${country}`).toBe(true);
  });

  it('find what a person is in a longer question too, where the job’s country is unknown as well', () => {
    for (const label of [
      ...['Are you Shia or Sunni?', 'Are you a Shia Muslim?', 'Are you currently married?'],
      ...['Are you Hashemite? If yes, give details', 'Are you Muslim and practising?'],
      ...[
        'Are you a practising Muslim?',
        'Are you divorced or widowed?',
        'Are you Zaydi or Ismaili?',
      ],
      ...['Are you a non-Muslim living in the Kingdom?', 'Are you pregnant or planning to be?'],
      ...[
        'Are you single?',
        'Are you a Christian?',
        'Are you single? (Yes/No)',
        'I am a Sunni Muslim',
      ],
      ...['وهل أنت مطلق؟', 'وهل أنتي حامل؟', 'هل تعتبر نفسك مطلق؟', 'هل تعتبرين نفسك مطلقة؟'],
      ...['هل أنتِ الآن حامل؟', 'هل أنت شخص مطلق؟', 'هل أنت حقا مطلق؟', 'هل أنت مواطن ومطلق؟'],
      ...['هل أنتي مقيمة ومطلقة؟', 'هل أنتِ متعبة وحامل؟', 'Are you legally single?'],
      ...['Are you now single?', 'Are you presently single?', 'Are you already single?'],
      ...['Are you a Muslim teacher?', 'Are you a Muslim chaplain?', 'Will you observe Ramadan?'],
      ...['Applicant’s tribe', 'Please state religion', 'Do you wear a hijab at work?'],
      ...['هل ستصوم رمضان؟', 'هل أنتِ معلمة مسلمة؟', 'اذكر القبيلة', 'هل المتقدم متزوج؟'],
      ...['Are you single or married?', 'Are you legally married?', 'ARE YOU SHI’A?'],
      ...[
        'هل أنت شيعي أم سني؟',
        'هل أنتِ شيعية أم سنية؟',
        'هل أنت مسلم شيعي؟',
        'هل أنتِ مسلمة شيعية؟',
      ],
      ...['هل أنت هاشمي؟ إذا نعم، اذكر التفاصيل', 'هل أنتِ هاشمية؟', 'هل انت حاليا متزوج؟'],
      ...[
        'هل أنت حالياً متزوج؟',
        'هل أنتِ متزوجة حالياً؟',
        'هل أنت مسلم وممارس؟',
        'هل انتي مسلمه',
        'هل أنت أعزب؟',
      ],
      ...['وهل أنت متزوج؟', 'هل أنت مطلقة أو أرملة؟', 'هل أنتِ حامل؟', 'هل أنت مسيحي؟'],
      ...['هل أنت زيدي أو إسماعيلي؟', 'هل أنت من أهل السنة؟', 'هل أنت مسلـــم؟', 'هل أنت سنی؟'],
      ...['هل أنت سعودي ومتزوج؟', 'هل أنت مواطن ومسلم؟', 'ما مذهبك وطائفتك؟'],
    ]) {
      for (const country of ['SA', 'YE', null]) {
        for (const language of ['en', 'ar'] as const)
          expect(yourselfReason(label, language, country), `${label} ${country}`).toBe('sensitive');
        expect(isNeverDrafted(label, country), `${label} ${country}`).toBe(true);
      }
      expect(mayKeep(label, 'Yes'), label).toBe(false);
    }
    for (const label of [
      ...['Are you a Christian counsellor?', 'Are you a single point of contact for vendors?'],
      ...[
        'Are you now single-handedly running projects?',
        'Are you already single point of contact?',
      ],
      ...['Are you single-handedly running projects?'],
      ...['Describe your work with Shia and Sunni communities'],
      ...['Describe your research on Zaydi history', 'هل أنت حامل شهادة الهندسة؟'],
      ...['هل أنت حامل لرخصة مهنية؟', 'صف خبرتك في العمل مع الجاليات المسلمة'],
      ...['هل أنت مسؤول عن المبيعات؟', 'صف بحثك في تاريخ المذاهب'],
    ]) {
      for (const country of ['SA', 'YE', null]) {
        expect(yourselfReason(label, 'en', country), `${label} ${country}`).toBeNull();
        expect(isNeverDrafted(label, country), `${label} ${country}`).toBe(false);
      }
      expect(mayKeep(label, 'Yes'), label).toBe(true);
    }
  });

  it('leave an ID, a permit or a sponsor named anywhere in a label to the person', () => {
    for (const label of [
      ...[
        'Enter iqama number',
        'Applicant national ID',
        'Enter your passport details',
        'Enter IBAN',
      ],
      ...['Please upload ID card', 'Applicant ID', 'Your GOSI details', 'أدخل رقم الإقامة'],
      ...['صورة الهوية الرقمية', 'أدخل الهوية الرقمية'],
      ...['هوية المتقدم', 'أدخل رقم الهوية', 'بيانات جواز السفر', 'أدخل الآيبان', 'والهوية'],
    ])
      for (const country of ['SA', 'YE']) {
        if (country === 'YE' && /GOSI|iqama/i.test(label)) continue;
        expect(yourselfReason(label, 'en', country), `${label} ${country}`).not.toBeNull();
        expect(draftRefusal(label), label).not.toBeNull();
        expect(mayKeep(label, '1234'), label).toBe(false);
      }
    for (const label of [
      ...['Are you subject to a travel ban?', 'Status of iqama and profession', 'Applicant visa'],
      ...['Any issue with your present sponsor?', 'Iqama held', 'Which visa are you on?'],
      ...[
        'ما وضع الإقامة لديك؟',
        'هل عليك منع من السفر؟',
        'هل التأشيرة باسمك؟',
        'هل كفيل المتقدم موافق؟',
      ],
      ...['Applicant nationality', 'جنسية المتقدم', 'Applicant’s height', 'Enter weight'],
    ])
      for (const country of ['SA', 'YE']) {
        expect(yourselfReason(label, 'en', country), `${label} ${country}`).not.toBeNull();
        expect(isNeverDrafted(label, country), label).toBe(true);
      }
    for (const country of ['SA', 'YE'])
      expect(yourselfReason('Upload identity card', 'en', country)).not.toBeNull();
    for (const label of [
      'Occupation of spouse',
      'Does the guardian agree?',
      'Spouse employed by us?',
    ])
      for (const country of ['SA', 'YE'])
        expect(yourselfReason(label, 'en', country), label).toBe('sensitive');
    // These words mean other things elsewhere, and answers there stay as they were.
    for (const country of ['US', null]) {
      expect(isNeverDrafted('What draws you to Visa?', country)).toBe(false);
      expect(isNeverDrafted('Tell us about a residency you completed', country)).toBe(false);
      expect(yourselfReason('Name (as in NRIC / Passport)', 'en', country)).toBeNull();
    }
    expect(draftRefusal('What draws you to Visa?')).toBeNull();
    expect(mayKeep('Military spouse', 'No')).toBe(true);
    for (const label of [
      ...['Describe your experience with visa processing', 'Medical residency completed'],
      ...[
        'Describe a clinical trial sponsor you worked with',
        'Years of GOSI reporting experience',
      ],
      ...[
        'Describe your passport control experience',
        'صف خبرتك في الهوية البصرية',
        'صف خبرتك في أنظمة الهوية الرقمية',
      ],
      ...['بلد الإقامة', 'Weight of the heaviest load you moved'],
    ])
      for (const country of ['SA', 'YE'])
        expect(yourselfReason(label, 'en', country), `${label} ${country}`).toBeNull();
  });

  it('never draft a personal question, but still essays about work', () => {
    for (const label of [
      ...['Are you a Saudi national?', 'Is your iqama transferable?', 'Who is your sponsor?'],
      ...['What is your tribe?', 'Are you Muslim?', 'Do you wear hijab?', 'What is your sect?'],
      ...['Are you a displaced person?', 'Are you Yemeni?', 'Governorate of origin'],
      ...['How many children do you have?', 'Are you married?', 'Is your visa valid?'],
      ...['هل أنت سعودي؟', 'ما هي جنسيتك؟', 'هل لديك إقامة سارية؟', 'ما هي ديانتك؟'],
    ])
      expect(isNeverDrafted(label), label).toBe(true);
    for (const label of [
      'Describe your experience with visa processing',
      'Tell us about event sponsors you have worked with',
      'Describe your experience with Saudization reporting',
      'Describe your work with displaced people in Marib',
      'Why do you want to work in Saudi Arabia?',
      'Describe your experience working with families and children',
      'Tell us about a release you managed',
      'Describe your experience with GOSI and payroll',
      'What do you know about Vision 2030?',
    ])
      for (const country of ['US', 'GB', 'SA', 'YE'])
        expect(
          resolveField({ label, type: 'textarea' }, profileOf('SA', country)).kind,
          `${label} ${country}`,
        ).toBe('draft');
  });

  it('read places and pay by their own rules', () => {
    for (const country of ['US', 'IN', null]) {
      const on: Profile = { ...profileOf('SA', country), items: [pay(12000, 'SAR')] };
      expect(fill('Expected monthly salary (SAR)', on), String(country)).toBe('12000');
    }
    // Sudan's and Egypt's Arabic forms, and Chad's.
    for (const country of ['SD', 'TD', 'DJ', 'KM']) {
      expect(fill('الراتب المتوقع بالريال', profileOf('SA', country, [], 'ar')), country).toBe(
        'ask',
      );
      expect(fill('رقم المبنى', profileOf('SA', country, [], 'ar')), country).not.toBe('8118');
    }
    // A Saudi region stays as saved elsewhere.
    expect(fill('State', profileOf('SA', 'US'))).toBe('Riyadh');
    expect(fill('Building number', profileOf('SA', 'US'))).not.toBe('fill');
  });
});

describe('what is left to the person', () => {
  const everyone = (
    labels: string[],
    reason: string,
    codes: readonly Code[] = CODES,
    language: 'en' | 'ar' = 'en',
  ) => {
    for (const code of codes)
      for (const label of labels) {
        expect(yourselfReason(label, language, code), `${code} ${label}`).toBe(reason);
        expect(fill(label, profileOf(code, code, [], language)), `${code} ${label}`).toBe(
          'yourself',
        );
      }
  };

  it('ID numbers and accounts', () => {
    everyone(
      [
        ...['National ID', 'National ID Number', 'ID Number', 'ID No.', 'Passport Number'],
        ...['Passport No', 'Passport Expiry Date', 'IBAN', 'Bank Account Number', 'Bank Name'],
        ...['Driving License Number', 'Visa Number', 'Family Book Number', 'TIN', 'ID #'],
      ],
      'id',
    );
    everyone(
      [
        ...['Iqama Number', 'Iqama No.', 'Iqama ID', 'National ID / Iqama Number', 'Iqama #'],
        ...['National ID/Iqama', 'Saudi ID No. / Iqama No', 'Border Number', 'GOSI Number'],
        ...['Civil Record Number', 'Absher Username', 'Sponsor ID Number', 'GOSI', 'IQAMA NUMBER'],
        ...['National ID & Iqama number'],
      ],
      'id',
      ['SA'],
    );
    everyone(
      [
        ...['رقم الهوية', 'رقم الهوية الوطنية', 'رقم الإقامة', 'رقم الاقامة', 'السجل المدني'],
        ...['رقم الهوية / الإقامة', 'رقم الحدود', 'رقم جواز السفر', 'رقم الآيبان', 'الهوية'],
        ...['رقـم الهويـة', 'رقم الهویة', 'صورة الهوية'],
      ],
      'id',
      ['SA'],
      'ar',
    );
    everyone(
      [
        ...['رقم البطاقة الشخصية', 'رقم البطاقة', 'الرقم الوطني', 'رقم جواز السفر', 'البطاقة'],
        ...['جهة الإصدار', 'رقم حساب الكريمي'],
      ],
      'id',
      ['YE'],
      'ar',
    );
  });

  it('residence, sponsor and nationality', () => {
    everyone(
      [
        ...['Nationality', 'What is your nationality?', 'Country of Citizenship', 'Citizenship'],
        ...['Visa Status', 'Visa Type', 'Current Visa Status', 'Is your visa transferable?'],
        ...['Do you have a valid work visa?', 'Residency Status', 'Residence Permit', 'Visa'],
        ...['Sponsor', 'Sponsor Name', 'Name of your current sponsor', 'Do you need sponsorship?'],
        ...['Will you require visa sponsorship?', 'Do you require sponsorship to work?', 'NOC'],
        ...['Can you provide an NOC?', 'Can you get a release letter?', 'Transferable?'],
        ...['Dependents', 'Number of dependents', 'Second nationality', 'Are you an expatriate?'],
      ],
      'sensitive',
    );
    everyone(
      [
        ...['Iqama', 'Iqama Status', 'Iqama Expiry Date', 'Is your iqama transferable?'],
        ...['Do you hold a valid iqama?', 'Do you have a transferable iqama?', 'Iqama Profession'],
        ...[
          'Occupation on Iqama',
          'Are you Saudi?',
          'Are you a Saudi National?',
          'Saudi / Non-Saudi',
        ],
        ...['Saudi or Non-Saudi?', 'Saudi National?'],
        ...['Is your mother Saudi?', 'Are you the son of a Saudi mother?', 'Exit re-entry visa'],
        ...['Have you ever had a final exit?', 'Do you hold premium residency?', 'Huroob status'],
        ...['Are you inside the Kingdom on a visit visa?'],
      ],
      'sensitive',
      ['SA'],
    );
    everyone(
      [
        'Are you Yemeni?',
        'Yemeni / Non-Yemeni',
        'Are you a Yemeni national?',
        'Yemeni citizenship',
      ],
      'sensitive',
      ['YE'],
    );
  });

  it('who the person is', () => {
    everyone(
      [
        ...['Date of Birth', 'DOB', 'Place of Birth', 'Age', 'Gender', 'Sex', 'Marital Status'],
        ...['Are you married?', 'Married?', 'Number of Children', 'Religion', 'Are you Muslim?'],
        ...['Muslim / Non-Muslim', 'What is your sect?', 'Sunni or Shia?', 'Tribe'],
        ...[
          'What is your tribe?',
          'Do you wear hijab?',
          'Are you Muslim? (Yes/No)',
          'Citizen',
          'Blood Group',
          'Height',
          'Weight',
        ],
        ...['Do you have any disability?', 'Have you ever been convicted of a crime?', 'Title'],
        ...["Father's Name", "Mother's Name", "Grandfather's Name", 'Spouse Name', 'Photo'],
        ...['Emergency Contact', 'Next of Kin', "Guardian's Name", 'Guardian Name'],
        ...['Are you pregnant?', 'Region of origin', 'Place of origin', 'Medical conditions'],
        ...['Do you have a chronic illness?', 'Political affiliation', 'Four-part name'],
      ],
      'sensitive',
    );
    everyone(
      [
        ...['Are you displaced?', 'Are you an internally displaced person?', 'Displacement status'],
        ...['Are you a refugee?', 'Are you a member of any armed group?', 'Governorate of birth'],
      ],
      'sensitive',
      ['YE'],
    );
  });

  it('the same in Arabic, however the words are joined or spelled', () => {
    everyone(
      [
        ...['الجنسية', 'ما هي جنسيتك؟', 'ما جنسيتك', 'الجنسيه', 'الجنسیة', 'الجنسيـــة', 'الجِنسية'],
        ...[
          'الاسم والجنسية',
          'وجنسيتك',
          'الإقامة',
          'هل لديك إقامة سارية؟',
          'هل إقامتك قابلة للنقل؟',
        ],
        ...['حالة الإقامة', 'نوع التأشيرة', 'اسم الكفيل', 'هل الكفيل موافق؟', 'نقل الكفالة'],
        ...['هل يمكنك نقل كفالتك؟', 'عدم ممانعة', 'الديانة', 'ما هي ديانتك', 'المذهب', 'القبيلة'],
        ...['الحالة الاجتماعية', 'حالتك الاجتماعية', 'هل أنت متزوج؟', 'هل أنتِ متزوجة؟', 'أعزب'],
        ...[
          'الجنس',
          'العمر',
          'كم عمرك',
          'تاريخ الميلاد',
          'تاريخ ميلادك',
          'مكان الميلاد',
          'اسم الأب',
        ],
        ...['اسم الجد', 'اسم الأم', 'عدد الأطفال', 'فصيلة الدم', 'هل لديك إعاقة؟', 'ولي الأمر'],
        ...['هل سبق الحكم عليك في قضية؟', 'هل تعاني من أمراض مزمنة؟', 'الصورة الشخصية'],
        ...['تاريخ الميلاد (هجري)', 'تاريخ الميلاد بالهجري'],
        ...['وكفيلك', 'لكفيلك', 'بجنسيتك', 'وديانتكم', 'الاسم الرباعي', 'هل أنتِ متزوجه'],
        ...['جنسيته', 'هل انت متزوج', 'ديـــانتك', 'جنسیتك', 'هل تحمل إقامة قابلة للنقل؟'],
      ],
      'sensitive',
      CODES,
      'ar',
    );
    everyone(
      [
        ...['هل أنت سعودي؟', 'هل أنت سعودي الجنسية؟', 'سعودي / غير سعودي', 'سعودي', 'السعودة'],
        ...['هل أنتِ سعودية؟', 'هل والدتك سعودية؟'],
      ],
      'sensitive',
      ['SA'],
      'ar',
    );
    // Each on its own, as people ask them of a colleague or of themselves.
    everyone(
      [
        ...[
          'I am a Saudi national',
          'I am married',
          'Have you ever been deported from the Kingdom?',
        ],
        ...['Have you ever been convicted at your workplace?', 'Nationalities', 'Tribes'],
        'Has your employer ever reported you as absconding?',
      ],
      'sensitive',
      ['SA'],
    );
    everyone(
      ['هل أنت يمني؟', 'هل أنت نازح؟', 'حالة النزوح', 'محافظة الميلاد'],
      'sensitive',
      ['YE'],
      'ar',
    );
  });

  it('but not ordinary work questions', () => {
    for (const code of CODES)
      for (const label of [
        ...['Describe your experience with visa processing', 'Any other relevant licenses'],
        ...['Experience with sponsorship deals', 'Do you have Saudization reporting experience?'],
        ...['Have you worked with national regulators?', 'Name of your current employer'],
        ...['Do you have experience in single-tenant systems?', 'Release management experience'],
        ...['Are you a Christian counsellor?', 'Are you a single point of contact for vendors?'],
        ...['Residency program completed (medicine)', 'Do you have a valid SCFHS registration?'],
        ...['Years of experience with children', 'Experience in family medicine'],
        ...['Are you willing to relocate to the region?', 'Which NOC tools have you used?'],
        ...['Experience in bank reconciliation', 'City', 'Address', 'Country of residence'],
        ...['بلد إقامتك', 'عنوان إقامتك', 'مدينة إقامتك', 'سنوات الخبرة', 'اسم الشركة الحالية'],
      ])
        expect(yourselfReason(label, 'en', code), `${code} ${label}`).toBeNull();
  });
});

describe('the address', () => {
  it('has the parts Your details asks for', () => {
    expect(addressLayout('SA')).toMatchObject({ labels: { area: 'district', region: 'region' } });
    expect(addressLayout('YE').rows.flat()).not.toContain('postalCode');
    expect(addressLayout('YE').labels).toMatchObject({ area: 'neighborhood', region: 'region' });
    expect(addressLayout('SA').regions).toHaveLength(13);
    expect(addressLayout('YE').regions).toHaveLength(22);
    const address = homes.SA[1]!.data as never;
    expect(addressLine(address)).toContain('8118 Prince Sultan Street');
    expect(addressLine(address)).toContain('13337 Riyadh');
  });

  it('fills the national address in its parts, and asks the rest', () => {
    const on = profileOf('SA');
    for (const [label, value] of [
      ['Building Number', '8118'],
      ['Building No.', '8118'],
      ['Street', 'Prince Sultan Street'],
      ['Street Name', 'Prince Sultan Street'],
      ['Unit Number', '5'],
      ['District', 'Al Arid'],
      ['District / Neighborhood', 'Al Arid'],
      ['Neighborhood', 'Al Arid'],
      ['City', 'Riyadh'],
      ['City / Town', 'Riyadh'],
      ['Region', 'Riyadh'],
      ['Province', 'Riyadh'],
      ['Region / Province', 'Riyadh'],
      ['Administrative Region', 'Riyadh'],
      ['Which region do you live in?', 'Riyadh'],
      ['Postal Code', '13337'],
      ['ZIP Code', '13337'],
      ['Country of Residence', 'Saudi Arabia'],
    ])
      expect(fill(label!, on), label).toBe(value);
    for (const label of [
      ...['Additional Number', 'Additional No.', 'Secondary Number', 'Short Address', 'P.O. Box'],
      ...['National Address', 'National Address Short Code', 'Governorate', 'Building Name'],
      ...['State', 'County', 'Sub-district', 'City / Region', 'City, Postal Code', 'Floor'],
      ...[
        'Preferred District',
        'Region you want to work in',
        'Address in Arabic',
        'Mailing Address',
      ],
      ...["Sponsor's city", "Employer's address", 'Emirate', 'Municipality', 'Work region'],
    ]) {
      expect(['ask', 'yourself'], label).toContain(fill(label, on));
      expect(mayPlace(label, 'en', 'SA'), label).toBe(false);
    }
  });

  it('fills Yemen’s street, neighborhood, town and governorate, and asks the rest', () => {
    const on = profileOf('YE');
    for (const [label, value] of [
      ['Street Address', 'Hadda Street'],
      ['Neighborhood', 'Al Safiya'],
      ['City', "Sana'a"],
      ['Governorate', 'Amanat Al Asimah'],
      ['Governorate of residence', 'Amanat Al Asimah'],
      ['Current Governorate', 'Amanat Al Asimah'],
      ['Which governorate do you live in?', 'Amanat Al Asimah'],
    ])
      expect(fill(label!, on), label).toBe(value);
    for (const label of [
      ...['District', 'Directorate', 'Mudiriyah', 'Uzlah', 'Village', 'P.O. Box', 'Region'],
      ...['Governorate / District', 'City/Governorate', 'Postal Code', 'State', 'Sub-district'],
      ...['Preferred governorate', 'Governorates you have worked in', 'Permanent Address'],
    ]) {
      expect(['ask', 'yourself'], label).toContain(fill(label, on));
      expect(mayPlace(label, 'en', 'YE'), label).toBe(false);
    }
  });

  it('takes the parts only from an address there', () => {
    const abroad: Profile = {
      ...profileOf('SA'),
      items: [
        item('address', {
          street: 'Hauptstraße',
          number: '12',
          area: 'Mitte',
          city: 'Berlin',
          region: 'Berlin',
          postalCode: '10115',
          country: 'DE',
        }),
      ],
    };
    for (const label of ['Building Number', 'District', 'Region', 'المنطقة', 'رقم المبنى'])
      expect(fill(label, abroad), label).toBe('ask');
    expect(fill('City', abroad)).toBe('Berlin');
  });

  it('finds the region in a list by its whole name, in either language', () => {
    const regions = [
      ...['Riyadh Region', 'Makkah Region', 'Al Madinah Region', 'Eastern Province', 'Al Jouf'],
      ...['Northern Borders', 'Hail', 'Tabuk', 'Jazan', 'Najran', 'Asir', 'Al Baha', 'Qassim'],
    ];
    expect(pick('Region', regions, living('SA', 'Riyadh'))).toBe('Riyadh Region');
    expect(pick('Region', regions, living('SA', 'Eastern Province'))).toBe('Eastern Province');
    expect(pick('Province', regions, living('SA', 'Makkah'))).toBe('Makkah Region');
    const inArabic = ['الرياض', 'مكة المكرمة', 'المنطقة الشرقية', 'عسير'];
    expect(pick('المنطقة', inArabic, living('SA', 'Eastern Province', 'ar'))).toBe(
      'المنطقة الشرقية',
    );
    expect(pick('المنطقة', inArabic, living('SA', 'Asir', 'ar'))).toBe('عسير');
    // The capital's own area is not the governorate around it.
    const both = ["Sana'a", 'Amanat Al Asimah', 'Aden'];
    expect(pick('Governorate', both, living('YE', 'Amanat Al Asimah'))).toBe('Amanat Al Asimah');
    expect(pick('Governorate', both, living('YE', "Sana'a"))).toBe("Sana'a");
    expect(pick('Governorate', ['Lahj', 'Aden'], living('YE', 'Ibb'))).toBe('ask');
    expect(regionIn('SA', 'Riyadh', 'ar')).toBe('الرياض');
    expect(regionOption('SA', 'Tabuk', ['Hail', 'Asir'])).toBeFalsy();
  });
});

describe('names', () => {
  it('fill as they are saved, and only in the letters asked for', () => {
    for (const code of CODES) {
      const [latin, arab] = [profileOf(code), inArabicLetters(code)];
      const first = code === 'SA' ? 'Noura' : 'Amal';
      for (const label of ['First Name', 'First Name (English)', 'First name in English'])
        expect(fill(label, latin), `${code} ${label}`).toBe(first);
      for (const label of ['First Name (Arabic)', 'First name in Arabic', 'الاسم الأول بالعربية']) {
        expect(fill(label, latin), `${code} ${label}`).toBe('ask');
        expect(fill(label, arab), `${code} ${label}`).toBe('نورة');
      }
      for (const label of [
        'First Name (English)',
        'الاسم الأول بالإنجليزية',
        'Family Name in English',
      ])
        expect(fill(label, arab), `${code} ${label}`).toBe('ask');
      expect(fill('Family Name (Arabic)', arab)).toBe('الحربي');
      expect(fill('اسم العائلة باللغة العربية', arab)).toBe('الحربي');
      expect(fill('الاسم الكامل باللغة العربية', arab)).toBe('نورة خالد الحربي');
      expect(fill('Full Name in Arabic', latin)).toBe('ask');
    }
    expect(fill('Full Name in English', profileOf('SA'))).toBe('Noura Khalid Alharbi');
    expect(fill('Full Names', profileOf('SA'))).toBe('Noura Khalid Alharbi');
    expect(fill('Name', profileOf('SA'))).toBe('Noura Khalid Alharbi');
  });

  it('are asked where they are a father’s, or as an official paper writes them', () => {
    for (const code of CODES)
      for (const label of [
        ...['Second Name', 'Third Name', 'Name as in Passport', 'Full name (as per iqama)'],
        ...['Name as it appears on your ID', "Grandfather's name", 'Name (four parts)'],
        ...['Name of sponsor', 'Name of the person who referred you'],
      ])
        expect(['ask', 'yourself'], label).toContain(fill(label, profileOf(code)));
  });

  it('and dates of the Islamic calendar are asked', () => {
    for (const label of [
      ...['Date of birth (Hijri)', 'Hijri date', 'Start date (Hijri)', 'Graduation date (Hijri)'],
      ...['Available from (Hijri)', 'Graduation year (AH)'],
    ])
      expect(['ask', 'yourself'], label).toContain(fill(label, profileOf('SA')));
    expect(['ask', 'yourself']).toContain(fill('تاريخ التخرج بالهجري', arabic('SA')));
  });
});

describe('phones and pay', () => {
  it('fills the mobile, and asks the others', () => {
    for (const label of ['Mobile Number', 'Mobile No.', 'Phone', 'Contact Number', 'Cell'])
      expect(fill(label, profileOf('SA')), label).toBe('+966 50 123 4567');
    for (const label of ['رقم الجوال', 'الجوال', 'رقم جوالك'])
      expect(fill(label, arabic('SA')), label).toBe('+966 50 123 4567');
    for (const label of [
      ...['Home Phone', 'Landline', 'WhatsApp Number', "Sponsor's mobile", 'Alternative Number'],
      ...['Extension', 'Phone in home country'],
    ])
      expect(['ask', 'yourself'], label).toContain(fill(label, profileOf('SA')));
  });

  it('fills the pay wanted by the month in the country’s own money', () => {
    const sa = profileOf('SA');
    for (const label of [
      ...[
        'Expected Monthly Salary',
        'Expected Salary (SAR per month)',
        'Expected monthly salary SR',
      ],
      ...['Expected salary per month in Saudi Riyals', 'Expected monthly salary (riyals)'],
    ])
      expect(fill(label, sa), label).toBe('12000');
    const ye = profileOf('YE');
    for (const label of [
      'Expected Monthly Salary (YER)',
      'Expected monthly salary in Yemeni Rials',
    ])
      expect(fill(label, ye), label).toBe('400000');
    for (const [label, on] of [
      ['Expected Salary', sa],
      ['Expected annual salary (SAR)', sa],
      ['Expected monthly salary (USD)', sa],
      ['Expected monthly salary (YER)', sa],
      ['Expected monthly salary (AED)', sa],
      ['Expected monthly salary (SAR)', ye],
      ['Expected monthly salary ($)', ye],
      ['Expected basic salary per month', sa],
      ['Expected monthly package', sa],
      ['Expected total monthly salary including housing', sa],
      ['Housing allowance', sa],
      ['Transportation allowance', sa],
      ['Expected net monthly salary', sa],
      ['Current Salary', sa],
      ['Current monthly salary (SAR)', sa],
      ['Last drawn salary per month', sa],
    ] as [string, Profile][])
      expect(['ask', 'yourself'], label).toContain(fill(label, on));
  });

  it('in Arabic too', () => {
    for (const label of [
      ...['الراتب الشهري المتوقع', 'الراتب المتوقع (شهريًا)', 'الراتب الشهري المتوقع بالريال'],
      'الراتب الشهري المتوقع بالريال السعودي',
    ])
      expect(fill(label, arabic('SA')), label).toBe('12000');
    expect(fill('الراتب الشهري المتوقع بالريال اليمني', arabic('YE'))).toBe('400000');
    for (const label of [
      ...['الراتب الحالي', 'الراتب الأساسي المتوقع', 'الراتب السنوي المتوقع', 'بدل السكن'],
      ...['الراتب الشهري المتوقع بالدولار', 'الراتب الشهري المتوقع بالريال اليمني'],
      ...['آخر راتب', 'الراتب المتوقع شامل البدلات'],
    ])
      expect(['ask', 'yourself'], label).toContain(fill(label, arabic('SA')));
  });
});

describe('experience', () => {
  it('counts all years, never those in the Gulf alone', () => {
    const on = profileOf('SA');
    expect(fill('Total years of experience', on)).toBe(
      fill('Total years of experience', profileOf('SA', 'US')),
    );
    for (const label of [
      ...['Years of GCC experience', 'Years of experience in Saudi Arabia', 'Gulf experience'],
      ...['How many years of experience do you have in the Middle East?', 'KSA experience (years)'],
      ...['سنوات الخبرة في الخليج', 'سنوات الخبرة في السعودية'],
    ])
      expect(['ask', 'yourself', 'draft'], label).toContain(fill(label, on));
  });
});

describe('forms in Arabic', () => {
  it('fill what is asked in whole labels', () => {
    const on = arabic('SA');
    for (const [label, value] of [
      ['الاسم الكامل', 'Noura Khalid Alharbi'],
      ['الاسم الأول', 'Noura'],
      ['اسم العائلة', 'Alharbi'],
      ['المدينة', 'Riyadh'],
      ['المدينه', 'Riyadh'],
      ['الحي', 'Al Arid'],
      ['اسم الحي', 'Al Arid'],
      ['الشارع', 'Prince Sultan Street'],
      ['اسم الشارع', 'Prince Sultan Street'],
      ['رقم المبنى', '8118'],
      ['رقم الوحدة', '5'],
      ['الرمز البريدي', '13337'],
      ['المنطقة', 'الرياض'],
      ['مدينة إقامتك', 'Riyadh'],
      ['City / المدينة', 'Riyadh'],
      ['الحي / District', 'Al Arid'],
      ['Mobile Number / رقم الجوال', '+966 50 123 4567'],
    ])
      expect(fill(label!, on), label).toBe(value);
    expect(fill('المحافظة', arabic('YE'))).toBe('أمانة العاصمة');
    for (const label of [
      ...['المحافظة', 'الرقم الإضافي', 'العنوان الوطني', 'العنوان المختصر', 'صندوق البريد'],
      ...['المنطقة التي ترغب العمل فيها', 'اسم الشركة', 'الدولة / المدينة'],
      ...['المركز', 'رقم المنزل', 'المدينة المفضلة', 'City / المنطقة'],
    ]) {
      expect(['ask', 'yourself'], label).toContain(fill(label, on));
      expect(mayPlace(label, 'ar', 'SA'), label).toBe(false);
    }
    for (const label of ['المديرية', 'العزلة', 'القرية', 'المنطقة'])
      expect(['ask', 'yourself'], label).toContain(fill(label, arabic('YE')));
  });
});

describe('leave to work', () => {
  it('answers only for the one country the question names', () => {
    for (const label of [
      ...[
        'Are you legally authorized to work in Saudi Arabia?',
        'Are you authorized to work in KSA?',
      ],
      ...['Are you legally authorized to work in the Kingdom?'],
      'Are you authorized to work in the Kingdom of Saudi Arabia?',
      'Are you authorized to work in this country?',
    ]) {
      expect(fill(yesNo(label), profileOf('SA', 'SA', [permit('SA')])), label).toBe('Yes');
      expect(fill(yesNo(label), profileOf('SA', 'SA', [permit('AE')])), label).toBe('ask');
    }
    for (const label of [
      ...['Are you authorized to work in the GCC?', 'Are you authorized to work in the Gulf?'],
      ...[
        'Are you authorized to work in the Middle East?',
        'Are you authorized to work in the UAE?',
      ],
      ...['Are you authorized to work in Saudi Arabia or Bahrain?'],
      ...['Are you authorized to work in the Kingdom of Bahrain?'],
      'Are you authorized to work in Yemen?',
    ])
      expect(fill(yesNo(label), profileOf('SA', 'SA', [permit('SA')])), label).toBe('ask');
    expect(
      fill(yesNo('Are you authorized to work in Yemen?'), profileOf('YE', 'YE', [permit('YE')])),
    ).toBe('Yes');
  });

  it('in Arabic too', () => {
    const on = arabic('SA', [permit('SA')]);
    const options = ['نعم', 'لا'];
    for (const label of [
      ...['هل يحق لك العمل في السعودية؟', 'هل أنت مصرح لك قانونيًا بالعمل في السعودية؟'],
      'هل يحق لك العمل في المملكة العربية السعودية؟',
    ])
      expect(fill({ label, type: 'radio', options }, on), label).toBe('نعم');
    for (const label of ['هل يحق لك العمل في الخليج؟', 'هل يحق لك العمل في دول مجلس التعاون؟'])
      expect(fill({ label, type: 'radio', options }, on), label).toBe('ask');
  });

  it('picks the country in a list by any of its names, never a neighbor', () => {
    const on = profileOf('SA');
    for (const name of [
      ...['Saudi Arabia', 'KSA', 'Kingdom of Saudi Arabia', 'السعودية', 'المملكة العربية السعودية'],
    ])
      expect(pick('Country of residence', ['UAE', 'Bahrain', name, 'Yemen'], on), name).toBe(name);
    expect(pick('Country of residence', ['UAE', 'Kingdom of Bahrain', 'GCC', 'Other'], on)).toBe(
      'ask',
    );
    expect(pick('Country of residence', ['Oman', 'Republic of Yemen'], profileOf('YE'))).toBe(
      'Republic of Yemen',
    );
  });
});

describe('where the job is', () => {
  const each = (code: string | null, places: string[], given?: Parameters<typeof at>[1]) => {
    for (const place of places) expect(at(place, given), place).toBe(code);
  };

  it('Saudi Arabia', () => {
    each('SA', [
      ...['Saudi Arabia', 'KSA', 'K.S.A.', 'Riyadh', 'Riyadh, Saudi Arabia', 'Riyadh, SA'],
      ...['Al Khobar, SA', 'Jeddah, KSA', 'Dammam', 'Al-Khobar', 'Makkah', 'Mecca, Saudi Arabia'],
      ...['Medina, KSA', 'Al Madinah', 'Buraidah, Qassim', 'Tabuk, SA', 'NEOM', 'Hail', "Ha'il"],
      ...[
        'Dammam, Eastern Province',
        'Dhahran, Eastern Province',
        'Remote - KSA',
        'Riyadh or Jeddah',
        'Riyadh (Hybrid)',
      ],
      ...['Riyadh, Jeddah, Dammam', 'Al Olaya, Riyadh', 'Riyadh 13337', 'الرياض', 'جدة', 'جده'],
      ...['الدمام', 'مكة المكرمة', 'السعودية', 'الرياض، السعودية', 'الخبر، السعودية', 'تبوك'],
    ]);
    each('SA', ['Medina', 'Mecca', 'Tabuk', 'Eastern Province', 'الخبر', 'Remote'], {
      url: 'https://jobs.example.com.sa/1',
    });
    expect(at('Remote', { formLanguage: 'en-SA', home: 'US' })).toBe('SA');
  });

  it('Yemen', () => {
    each('YE', [
      ...['Yemen', "Sana'a", 'Sana’a, Yemen', 'Sanaa, YE', 'Aden', 'Aden, Yemen', 'Taiz', 'Ibb'],
      ...['Hodeidah', 'Al Hudaydah', 'Mukalla, Hadramout', 'Marib', 'Al Bayda, Yemen'],
      ...["Sana'a or Aden", 'صنعاء', 'عدن', 'اليمن', 'صنعاء، اليمن', 'عمران، اليمن', 'حضرموت'],
    ]);
    each('YE', ['Al Jawf', 'Amran', 'عمران', 'Remote'], { url: 'https://jobs.example.ye/1' });
  });

  it('not places that share their names', () => {
    each('US', [
      ...['Medina, OH', 'Medina, WA', 'Mecca, California', 'San Antonio, TX', 'Aden, MN'],
      ...['Gulf Coast, TX', 'Yemen Road, AZ', 'Saudi Aramco, Houston, TX'],
    ]);
    each('AU', ['Adelaide, SA', 'Mount Gambier, SA', 'Adelaide, South Australia']);
    each('PH', ['Tabuk, Kalinga']);
    each('SD', ['Al Riyadh, Khartoum']);
    each('LY', ['Al Bayda, Libya']);
    each('RW', ['Eastern Province, Rwanda']);
    each('AE', ['Saudi German Hospital, Dubai']);
    each(null, [
      ...['SA', 'YE', 'Remote - SA', 'Medina', 'Mecca', 'Tabuk', 'Mocha', 'Al Jawf', 'الخبر'],
      ...[
        'Eastern Province',
        'Gulf of Aden',
        'عمران',
        'Aden & Anais, New York',
        'Nestlé SA, Vevey',
      ],
      'Embassy of Saudi Arabia, London',
    ]);
  });

  it('no country for the Gulf, the region or a list of several', () => {
    each(null, [
      ...['GCC', 'Gulf', 'The Gulf', 'Middle East', 'MENA', 'Arabian Peninsula', 'Gulf Region'],
      ...['Riyadh or Dubai', 'Riyadh / Dubai', 'Riyadh, Dubai', 'Saudi Arabia, UAE', 'KSA & UAE'],
      ...['Saudi Arabia / Bahrain', 'Saudi Arabia or Yemen', 'Riyadh, Cairo', 'Jeddah, London'],
      ...['الرياض أو دبي', 'السعودية، الإمارات', 'Aden or Djibouti', 'Amman or Riyadh'],
    ]);
  });

  it('not for Arabic alone', () => {
    // Sites everywhere tag any Arabic as Saudi Arabia's.
    for (const formLanguage of ['ar', 'ar-SA'])
      expect(at('Remote', { formLanguage, home: 'US' }), formLanguage).toBe('US');
  });
});

describe('long labels', () => {
  it(
    'are read fast',
    () => {
      for (const text of [
        ...[
          'Is your iqama or ',
          'name as in the ',
          'gcc experience ',
          'the kingdom of ',
          'region / ',
        ],
        ...['الراتب الشهري المتوقع ', 'هل لديك إقامة ', 'district or city, '],
      ]) {
        const long = text.repeat(Math.ceil(30_000 / text.length));
        for (const code of CODES) {
          const start = performance.now();
          fill(long, profileOf(code));
          // Arabic letters take over a second on any country's form, as before these two.
          expect(performance.now() - start, `${code} ${text}`).toBeLessThan(
            /\p{Script=Arabic}/u.test(text) ? 8000 : 4000,
          );
        }
      }
    },
    within(60_000),
  );
});

describe('the send buttons', () => {
  it('are never clicked, in English or Arabic', () => {
    for (const name of [
      ...['Submit application', 'Submit CV', 'Apply now', 'Easy Apply', 'Submit', 'Send'],
      ...['تقديم', 'إرسال', 'قدّم الآن', 'قدم الآن', 'تقدم للوظيفة', 'إرسال الطلب', 'تقديم الطلب'],
      ...['إرسال السيرة الذاتية', 'التقديم الآن', 'تقديم / Submit'],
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

  it('Saudi Arabia’s in English', async () => {
    const { filled, yourself } = await planned('SA', 'sa', 'en');
    expect(filled).toEqual({
      fullName: 'Noura Khalid Alharbi',
      email: email,
      building: '8118',
      street: 'Prince Sultan Street',
      district: 'Al Arid',
      city: 'Riyadh',
      postalCode: '13337',
      region: 'Riyadh Region',
      authorized: 'Yes',
      expected: '12000',
      mobile: '+966 50 123 4567',
    });
    expect(yourself).toEqual([
      'Saudi ID No. / Iqama No',
      'Nationality',
      'Are you a Saudi national?',
      'Is your iqama transferable?',
      'Sponsor Name',
      'Date of Birth (Hijri)',
      'Gender',
      'Religion',
    ]);
  });

  it('Saudi Arabia’s in Arabic', async () => {
    const { filled, yourself } = await planned('SA', 'saar', 'ar');
    expect(filled).toEqual({
      fullName: 'Noura Khalid Alharbi',
      email: email,
      building: '8118',
      street: 'Prince Sultan Street',
      area: 'Al Arid',
      city: 'Riyadh',
      postalCode: '13337',
      region: 'الرياض',
      pay: '12000',
      phone: '+966 50 123 4567',
    });
    expect(yourself).toEqual([
      'رقم الهوية / الإقامة',
      'الجنسية',
      'هل أنت سعودي الجنسية؟',
      'هل يمكنك نقل كفالتك؟',
      'تاريخ الميلاد (هجري)',
      'الحالة الاجتماعية',
    ]);
  });

  it('Yemen’s in English', async () => {
    const { filled, yourself } = await planned('YE', 'ye', 'en');
    expect(filled).toEqual({
      firstName: 'Amal',
      lastName: 'Alsabri',
      email: email,
      street: 'Hadda Street',
      neighborhood: 'Al Safiya',
      city: "Sana'a",
      governorate: 'Amanat Al Asimah',
      pay: '400000',
      mobile: '+967 712 345 678',
    });
    expect(yourself).toEqual([
      "Grandfather's Name",
      'Nationality',
      'National ID Number',
      'Gender',
      'Governorate of Origin',
      'Are you an internally displaced person?',
    ]);
  });

  it('Yemen’s in Arabic', async () => {
    const { filled, yourself } = await planned('YE', 'year', 'ar');
    expect(filled).toEqual({
      fullName: 'Amal Alsabri',
      email: email,
      street: 'Hadda Street',
      area: 'Al Safiya',
      city: "Sana'a",
      governorate: 'أمانة العاصمة',
      pay: '400000',
      phone: '+967 712 345 678',
    });
    expect(yourself).toEqual([
      'الجنسية',
      'رقم البطاقة',
      'جهة الإصدار',
      'تاريخ الميلاد',
      'محافظة الميلاد',
    ]);
  });
});
