import { describe, expect, it } from 'vitest';
import { DEFAULT_AGENT_LIMITS } from '@shared/apply';
import { COUNTRY_PACKS, packFor } from '@shared/countries';
import { addressLayout, regionIn, regionOption } from '@shared/countries/address';
import { addressLine } from '@shared/countries/address-line';
import { ENGLISH_FORM_QUESTIONS } from '@shared/countries/en-questions';
import { GULF_QUESTIONS } from '@shared/countries/gulf';
import { countryCodeOf } from '@shared/countries/names';
import { resumeConventions } from '@shared/countries/resume';
import type { PersonalItem } from '@shared/personal';
import { asksUnkeptPart } from '../../src/main/fill/country-keys';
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
import { mayKeep } from '../../src/main/personal/draft';
import { fullProfile, item } from '../fixtures/forms/common-fields';
import { startMockAts } from '../fixtures/mock-ats';
import { within } from '../speed';

const CODES = ['AE', 'QA'] as const;
type Code = (typeof CODES)[number];
const only = Object.fromEntries(CODES.map((code) => [code, COUNTRY_PACKS[code]!]));
const without = Object.fromEntries(
  Object.entries(COUNTRY_PACKS).filter(
    ([code]) =>
      !['SA', 'YE', 'AE', 'QA', 'KW', 'BH', 'OM'].includes(code) &&
      // These hold the seven's questions too (`acrossTheGulf`).
      !['IQ', 'SY', 'JO', 'PS', 'LB'].includes(code),
  ),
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
const homes: Record<Code | 'IN', PersonalItem[]> = {
  AE: [
    item('person', { firstName: 'Priya', middleName: 'Rose', lastName: 'Menon', country: 'AE' }),
    item('address', {
      street: '12 Al Wasl Road',
      area: 'Jumeirah',
      city: 'Dubai',
      region: 'Dubai',
      postalCode: '',
      country: 'AE',
    }),
    item('phone', { number: '+971 50 123 4567', primary: true }),
    pay(15000, 'AED'),
  ],
  QA: [
    item('person', { firstName: 'Omar', middleName: '', lastName: 'Haddad', country: 'QA' }),
    item('address', {
      street: 'Al Sadd Street',
      area: 'Al Sadd',
      city: 'Doha',
      region: '',
      postalCode: '',
      country: 'QA',
    }),
    item('phone', { number: '+974 5512 3456', primary: true }),
    pay(15000, 'QAR'),
  ],
  // Somebody who applies from another country, as most people do.
  IN: [
    item('person', { firstName: 'Anil', middleName: '', lastName: 'Kurian', country: 'IN' }),
    item('address', {
      street: '4 MG Road',
      area: 'Kadavanthra',
      city: 'Kochi',
      region: 'Kerala',
      postalCode: '682016',
      country: 'IN',
    }),
    item('phone', { number: '+91 98460 12345', primary: true }),
    pay(90000, 'INR'),
  ],
};
const profileOf = (
  home: Code | 'IN',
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
const named = (firstName: string, lastName: string, jobCountry: Code): Profile => ({
  ...profileOf(jobCountry),
  items: [item('person', { firstName, middleName: '', lastName, country: jobCountry })],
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
const permit = (country: string) =>
  item('authorization', { country, authorized: 'yes', needsSponsorship: 'no' });
const yesNo = (label: string): FormField => ({ label, type: 'radio', options: ['Yes', 'No'] });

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
      expect(pack.resume).toEqual({ photo: 'common', dateOfBirth: 'common', pageSize: 'A4' });
      expect(resumeConventions(code)).toEqual({ note: true, spots: [] });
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
      for (const { id, labels } of [...ENGLISH_FORM_QUESTIONS, ...GULF_QUESTIONS])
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
      ['UAE', 'AE'],
      ['U.A.E.', 'AE'],
      ['United Arab Emirates (the)', 'AE'],
      ['The United Arab Emirates', 'AE'],
      ['الإمارات', 'AE'],
      ['الإمارات العربية المتحدة', 'AE'],
      ['دولة الإمارات العربية المتحدة', 'AE'],
      ['State of Qatar', 'QA'],
      ['قطر', 'QA'],
      ['دولة قطر', 'QA'],
    ])
      expect(countryCodeOf(name!), name).toBe(code);
  });

  it('find them in a list by any of their names, never a neighbor', () => {
    for (const option of ['UAE', 'U.A.E.', 'Emirates', 'United Arab Emirates (the)', 'الإمارات'])
      expect(pick('Country', ['Qatar', 'Oman', option], profileOf('AE')), option).toBe(option);
    for (const option of ['State of Qatar', 'QATAR', 'قطر', 'دولة قطر'])
      expect(pick('Country', ['UAE', 'Bahrain', option], profileOf('QA')), option).toBe(option);
    for (const code of CODES)
      expect(pick('Country', ['Saudi Arabia', 'Oman', 'Kuwait'], profileOf(code))).toBe('ask');
  });
});

describe('other countries’ forms', () => {
  const COUNTRIES = ['US', 'GB', 'CA', 'SG', 'IN', 'PK', 'PH', 'AU', 'ZA', 'FR', 'EG', 'SD', null];
  const ORDINARY = [
    ...['QA', 'QA certification', 'QA lead', 'QA/QC', 'NOC', 'NOC experience', 'APO/FPO'],
    ...['Port of entry', 'Date of entry', 'Court case', 'Kinship', 'Sponsor', 'Sponsored by'],
    ...['Visa status', 'National service', 'Transferable', 'Local hire', 'RP', 'POD', 'UAE ID'],
    ...['Family book', 'Special needs', 'Health card', 'Loans', 'Origin', 'Release', 'EID'],
  ];
  const QUESTIONS = [
    ...['Are you a UAE national?', 'Are you Qatari?', 'Do you have a valid UAE family book?'],
    ...['Can you provide an NOC?', 'Are you a person of determination?', 'What is your sect?'],
    ...['Have you ever been deported?', 'Who is your sponsor?', 'الجنسية الحالية', 'نوع الكفالة'],
  ];

  it('stay as they were for the words of these two', () => {
    for (const label of [...ORDINARY, ...QUESTIONS])
      for (const country of COUNTRIES) {
        // An ID counts where the job's country is unknown too.
        // The seven countries' own words for what a person is count there too (`saudi-yemeni-traits`).
        if (country === null && yourselfReason(label, 'en', 'SA') !== null) continue;
        if (
          country === null &&
          (['RP', 'UAE ID', 'Health card', 'EID'].includes(label) || /family book/iu.test(label))
        )
          continue;
        expect(yourselfReason(label, 'en', country), `${label} ${country}`).toBe(
          yourselfReason(label, 'en', country, { packs: without }),
        );
      }
  });

  it('keep an answer to an ordinary word, never one to a personal question or a number', () => {
    for (const label of [
      ...['QA certification', 'Port of entry', 'Local hire', 'File number', 'Hire type'],
      ...['Security clearance status', 'Alias', 'NOC experience', 'Bank name'],
    ])
      expect(mayKeep(label, 'Some words'), label).toBe(true);
    for (const label of [
      ...['Are you a UAE national?', 'Are you Qatari?', 'Can you provide an NOC?', 'Sponsored by'],
      ...['Whose sponsorship are you under?', 'Are you a person of determination?', 'Kinship'],
      ...['Do you have a travel ban?', 'Do you have a release letter?', 'Doctrine'],
      ...['Do you wear a hijab?', 'Is your mother Emirati?'],
    ])
      expect(mayKeep(label, 'Yes'), label).toBe(false);
    for (const label of [
      ...['Emirates ID', 'Emirates ID number', 'EID', 'UID number', 'Unified number', 'QID'],
      ...['QID No.', 'Qatar ID', 'Labour card number', 'MOHRE person code', 'Visa number'],
      ...['Residence permit number', 'IBAN', 'Passport expiry date', 'Hamad card number'],
      ...['Do you have a valid Emirates ID?', 'Do you have a QID?', 'Family book number'],
      ...['رقم الهوية الإماراتية', 'الرقم الموحد', 'الرقم الشخصي', 'رقم البطاقة الشخصية'],
      ...['رقم الإقامة', 'رقم خلاصة القيد'],
    ])
      expect(mayKeep(label, 'Some words'), label).toBe(false);
  });

  it('never draft a personal question, but still essays about work', () => {
    for (const label of [
      ...['Are you an Emirati?', 'I am a UAE national', 'Is your mother a Qatari?'],
      ...['What is your visa status?', 'Under whose sponsorship are you?'],
      ...['Do you have an NOC from your sponsor?', 'Are you a UAE resident?', 'Sect', 'NOC'],
      ...['Have you ever been denied a work visa?', 'Do you have a bank loan?', 'Doctrine'],
      ...['Do you hold a People of Determination card?', 'Have you completed national service?'],
      ...['ما جنسيتك؟', 'هل أنت مواطن إماراتي؟', 'هل أنت قطري؟', 'اسم الكفيل', 'نوع إقامتك'],
    ])
      expect(isNeverDrafted(label), label).toBe(true);
    for (const label of [
      'Describe your experience with visa processing',
      'Describe your experience with Emiratisation reporting',
      'Describe your work with People of Determination',
      'Describe your experience in a NOC (network operations center)',
      'Describe your experience working on port of entry inspections',
      'Tell us about a court case you worked on',
      'Describe your QA experience',
      'Why do you want to work in Dubai?',
      'Why do you want to work in Qatar?',
    ])
      for (const country of ['US', 'GB', 'AE', 'QA'])
        expect(
          resolveField({ label, type: 'textarea' }, profileOf('AE', country)).kind,
          `${label} ${country}`,
        ).toBe('draft');
  });

  it(
    'hold for every word of the two packs that no shared list has',
    () => {
      const shared = new Set(
        Object.values(without).flatMap(({ idFields, sensitiveQuestions }) =>
          [...idFields, ...sensitiveQuestions].map(({ id }) => id),
        ),
      );
      const own = CODES.flatMap((code) => {
        const { idFields, sensitiveQuestions } = packFor(code)!;
        return [
          ...idFields.map((entry) => ({ ...entry, number: true })),
          ...sensitiveQuestions.map((entry) => ({ ...entry, number: false })),
        ];
      }).filter(({ id }) => !shared.has(id));
      expect(own.length).toBeGreaterThan(20);
      let count = 0;
      for (const { id, labels, exact, number } of own)
        for (const language of ['en', 'ar'] as const)
          for (const label of [...(labels[language] ?? []), ...(exact?.[language] ?? [])]) {
            // The words of one country's forms are ordinary elsewhere: `ONLY_THERE`.
            if (/^(?:emirati-names|qatari-names|ae-qa-traits|ae-qa-words(?:-arabic)?)$/.test(id))
              continue;
            // The coordinator takes tribe and sect out of the shared list's kept answers.
            // Forms elsewhere ask these too, and use a saved answer again.
            const usedElsewhere =
              /^(?:ae-qa-(?:visa|spouse|record|national-service)|(?:kw-bh-om|saudi-yemeni)-.*)$/.test(
                id,
              );
            if (!id.startsWith('gulf-') && !usedElsewhere)
              expect(mayKeep(label, 'Some words'), `${id}: ${label}`).toBe(false);
            if (!number && !/^(?:kw-bh-om|saudi-yemeni)-/.test(id))
              expect(isNeverDrafted(label), `${id}: ${label}`).toBe(true);
            // One saved before this version is used on no form either.
            if (!/^gulf-/.test(id) && !usedElsewhere && language === 'en' && ++count % 25 === 0)
              for (const country of ['US', 'IN', null, ...CODES])
                expect(
                  resolveField(
                    { label, type: 'textarea' },
                    {
                      ...profileOf('AE', country),
                      items: [],
                      bank: (question) => ({
                        ...{ id: '1', question, answer: 'Some words', source: 'user' as const },
                        ...{ company: null, timesUsed: 0, updatedAt: 0 },
                      }),
                    },
                  ).kind,
                  `${id}: ${label} ${country}`,
                ).toMatch(/^(?:yourself|ask)$/);
          }
    },
    within(90_000),
  );

  it('read places, names and pay by their own rules', () => {
    for (const country of ['US', null]) {
      for (const label of ['Zone', 'Villa', 'P.O. Box', 'Permanent address'])
        expect(asksUnkeptPart(label, country), label).toBe(false);
      expect(fill('Permanent address', profileOf('AE', country))).toBe('12 Al Wasl Road');
      expect(fill('Name in Arabic', profileOf('AE', country))).toBe('Priya Rose Menon');
    }
    expect(fill('Expected monthly salary (Dhs)', profileOf('AE', 'US'))).toBe('15000');
    // Sudan's Arabic forms read the same words as before.
    expect(fill('الإمارة', profileOf('AE', 'SD', [], 'ar'))).toBe('ask');
  });
});

describe('personal and ID words inside a longer question', () => {
  const reasonOn = (label: string, code: Code) =>
    yourselfReason(label, /\p{Script=Arabic}/u.test(label) ? 'ar' : 'en', code);
  it('count anywhere in it, in English and Arabic', () => {
    const unread: string[] = [];
    for (const label of [
      'Enter Emirates ID',
      'Applicant QID',
      'Please enter your QID below',
      'Enter your EID here',
      'Your UID as shown on the visa',
      'Do you have an EID card?',
      'Scan of Emirates ID (front)',
      'Attach passport',
      'Upload your ID',
      'Enter ID',
      'Applicant passport',
      'Bank details for salary transfer',
      'Enter IBAN',
      'Will you observe Ramadan?',
      'Do you fast during Ramadan?',
      'Are you subject to a travel ban?',
      'Is there a travel ban against you?',
      'Any labour ban on you?',
      'Are you Muslim?',
      'Are you a Muslim teacher?',
      'Are you a Muslim or non-Muslim?',
      'Muslim / Non-Muslim',
      'Are you Shia or Sunni?',
      'Which sect do you belong to, Sunni or Shia?',
      'Are you a Christian nurse?',
      'Are you married or single?',
      'Are you currently married?',
      'Are you divorced?',
      'Are you a divorced or widowed applicant?',
      'Are you a single mother?',
      'Are you pregnant?',
      'Will you be single status or family status?',
      'What is your marital and family status?',
      'Are you an Emirati engineer?',
      'Any UAE national in your family?',
      'Are you a female Emirati graduate?',
      'Are you a Qatari engineer?',
      'Is your current sponsorship transferable?',
      'Is it transferable?',
      'Is a NOC available?',
      'Will you be able to give NOC?',
      'NOC available? Yes/No',
      'Do you need a NOC to join?',
      'Please state your kinship to any employee',
      'Which doctrine do you follow?',
      'Applicant photo',
      'Please attach your photo',
      'Is your origin Arab?',
      'What is your origin?',
      'Place of origin',
      'What is your social status?',
      'Any other relatives in the company?',
      'Do any relatives of yours work here?',
      'Do you have special needs?',
      'Are you POD?',
      'Please state your health status',
      'Any medical history we should know about?',
      'Please describe any medical condition',
      'Are you medically fit for this job?',
      'Have you served the national service?',
      'When did you do your national service?',
      'Your military status',
      'What is your immigration status in the country?',
      'Are there loans in your name?',
      'Do you have any police case against you?',
      'Is there any police case?',
      'Details of any court case',
      'Any legal restrictions on leaving your employer?',
      'Bounced cheques in the last 5 years?',
      'Do you hold a family book?',
      'Attach family book',
      'Are you registered in Nafis?',
      'Emiratisation category (if applicable)',
      'Is your mother an Emirati citizen?',
      'What passport do you hold?',
      'Which passports do you hold?',
      'Do you hold a valid entry permit?',
      'Date of your last entry to the country',
      'Your port of entry',
      'Do you have an alias?',
      'Hire type: local or overseas',
      'Are you a local or overseas hire?',
      'Names of family and friends in the company',
      'Who is in your family?',
      'Vehicle plate number',
      'What caste are you?',
      'Which tribe are you from?',
      'Are you stateless?',
      'Are you a Bidoon?',
      'Are you a refugee?',
      'Are you an Arab?',
      'Are you an Arab national teacher?',
      'Bachelor or family accommodation?',
      'Health card',
      'Enter health card number',
      'Residence permit',
      'Your RP expiry',
      'أدخل رقم الهوية',
      'أدخل الهوية الإماراتية',
      'البطاقة الشخصية للمتقدم',
      'الرجاء إرفاق جواز السفر',
      'أرفق صورة الجواز',
      'هل ستصوم رمضان؟',
      'هل أنت ممنوع من السفر؟',
      'هل صدر بحقك منع سفر؟',
      'هل أنت مسلم؟',
      'هل أنت معلم مسلم؟',
      'هل أنت سني أم شيعي؟',
      'هل أنت مسيحي؟',
      'هل أنت متزوج أم أعزب؟',
      'هل أنتِ مطلقة؟',
      'هل أنت مطلق أو أرمل؟',
      'متزوج أو أعزب',
      'هل أنت حامل؟',
      'هل أنت مواطن قطري؟',
      'هل أنت مهندس إماراتي؟',
      'هل أنت قطري؟',
      'هل والدتك قطرية؟',
      'ما هو مذهبك؟',
      'ما هي ديانتك؟',
      'ما هي قبيلتك؟',
      'ما أصلك؟',
      'هل أنت من البدون؟',
      'هل أنت لاجئ؟',
      'اسم الكفيل الحالي',
      'من هو الكفيل؟',
      'هل الكفيل موافق على النقل؟',
      'هل أديت الخدمة العسكرية؟',
      'متى أنهيت الخدمة الوطنية؟',
      'ما صلة قرابتك بالموظف؟',
      'هل لديك أقارب يعملون لدينا؟',
      'هل أنت مسجل في نافس؟',
      'هل أنت من أصحاب الهمم؟',
      'هل لديك بطاقة العمل؟',
      'هل لديك إعاقة؟',
      'اسم الزوجة',
      'عدد الأبناء',
      'كم عدد أولادك؟',
    ])
      for (const code of CODES) {
        const language = /\p{Script=Arabic}/u.test(label) ? 'ar' : 'en';
        // A number of the other country's is left too, by what Alex never keeps.
        const { kind } = resolveField(
          { label, type: 'textarea' },
          { ...profileOf(code, code, [], language), items: [] },
        );
        if (!reasonOn(label, code) && kind !== 'yourself') unread.push(`${code} ${label}`);
      }
    expect(unread).toEqual([]);
  });

  it('are let off in a clear question about work', () => {
    const left: string[] = [];
    for (const label of [
      'Describe your experience teaching Islamic studies to Muslim students',
      'Describe your transferable skills',
      'Tell us about your transferable skills',
      'Describe your experience processing Emirates ID applications',
      'How would you integrate Emirates ID readers?',
      'Describe your experience with visa processing',
      'Describe a sponsorship deal you closed',
      'Describe your NOC experience',
      'Have you worked in a NOC (network operations center)?',
      'Describe your experience with Emiratisation reporting',
      'How would you support Emiratisation at our company?',
      'Describe your work with People of Determination',
      'Describe your experience with QID system integration',
      'Describe a court case you worked on',
      'Describe your experience at a port of entry',
      'How do you manage family and friends offers?',
      'Describe your experience with loans',
      'How do you assess loans?',
      'Describe your experience in a family business',
      'Describe your experience in origin tracking',
      'What is the origin of your interest in this role?',
      'Describe your experience with single sign-on',
      'Are you a single point of contact for vendors?',
      'Tell us about marketing campaigns for Ramadan',
      'How do you verify user ID data?',
      'Describe a time you worked with Emirati clients',
      'Describe your experience in Qatari companies',
      'Describe your work with families with special needs',
      'Describe your experience in teaching students with special needs',
      'Describe your photo editing experience',
      'Describe your experience in photo retouching',
      'Describe your experience hiring local and overseas staff',
      'Describe your experience with Arab clients',
      'Any other relevant licenses',
      'هل أنت مسلم للمهام في الوقت المحدد؟',
      'صف خبرتك في معالجة التأشيرات',
      'صف خبرتك مع أصحاب الهمم',
      'صف خبرتك في حملات رمضان',
      'صف خبرتك في التوطين',
      'صف خبرتك في تدريس التربية الإسلامية',
      'صف خبرتك في إصدار جوازات السفر',
    ])
      for (const code of CODES) if (reasonOn(label, code)) left.push(`${code} ${label}`);
    expect(left).toEqual([]);
  });

  it('are never kept on any form where nothing else is meant', () => {
    for (const label of [
      'Are you Shia or Sunni?',
      'Will you observe Ramadan?',
      'Are you stateless?',
      'Which tribe are you from?',
      'Which doctrine do you follow?',
      'Is a NOC available?',
      'Enter Emirates ID',
      'Applicant QID',
      'Enter your EID here',
      'هل أنت معلم مسلم؟',
      'هل أنت سني أم شيعي؟',
      'من هو الكفيل؟',
    ])
      expect(mayKeep(label, 'Some words'), label).toBe(false);
  });
});

describe('what is left to the person', () => {
  const everyone = (labels: string[], reason: string, codes: readonly Code[] = CODES) => {
    for (const code of codes)
      for (const label of labels) {
        const language = /\p{Script=Arabic}/u.test(label) ? 'ar' : 'en';
        expect(yourselfReason(label, language, code), `${code} ${label}`).toBe(reason);
        expect(fill(label, profileOf(code, code, [], language)), `${code} ${label}`).toBe(
          'yourself',
        );
      }
  };

  it('ID numbers and accounts', () => {
    everyone(
      [
        ...['Passport number', 'Passport No.', 'Passport expiry date', 'Driving licence number'],
        ...['IBAN', 'Bank account number', 'Visa number', 'Residence permit number', 'ID number'],
        ...['Labour card number', 'Family book number', 'Entry permit number', 'Dossier number'],
        ...['رقم جواز السفر', 'رقم الهوية', 'رقم الإقامة', 'رقم التأشيرة', 'رقم الحساب'],
      ],
      'id',
    );
    everyone(
      [
        ...['Emirates ID', 'Emirates ID number', 'Emirates ID No.', 'EID', 'EID number', 'UID'],
        ...['Do you have a valid Emirates ID?', 'UAE ID number', 'Unified number', 'UID No'],
        ...['MOHRE person code', 'Uniform number', 'رقم الهوية الإماراتية', 'الرقم الموحد'],
        ...['هوية الإمارات', 'رقم بطاقة العمل', 'رقم خلاصة القيد'],
      ],
      'id',
      ['AE'],
    );
    everyone(
      [
        ...['QID', 'QID No.', 'QID number', 'Qatar ID', 'Qatari ID number', 'RP number', 'RP'],
        ...['Do you have a valid QID?', 'QID / Passport number', 'Health card number'],
        ...['الرقم الشخصي', 'رقم البطاقة الشخصية', 'رقم البطاقة القطرية', 'البطاقة الصحية'],
      ],
      'id',
      ['QA'],
    );
  });

  it('the visa, the sponsor and the letter of no objection', () => {
    everyone(
      [
        ...['Visa status', 'Current visa status', 'Type of visa', 'What visa are you on?'],
        ...['Are you on a spouse visa?', 'Are you on your husband’s visa?', 'Visa expiry date'],
        ...['Do you hold a valid residence visa?', 'Is your visa transferable?', 'Sponsored by'],
        ...[
          'Sponsor name',
          'Name of current sponsor',
          'Who is your sponsor?',
          'Relationship to sponsor',
        ],
        ...['Under whose sponsorship are you?', 'Are you under your father’s sponsorship?'],
        ...['NOC', 'NOC available', 'Can you provide an NOC?', 'Do you have an NOC?'],
        ...['Can you provide NOC from your current employer?', 'NOC / Release letter'],
        ...['Can you provide No Objection Letter from your current sponsor?', 'Date of entry'],
        ...['Have you ever been denied a visa?', 'Have you ever been deported?', 'Local hire'],
        ...['Are you a UAE resident?', 'Are you a resident of Qatar?', 'Do you have a visa?'],
        ...['Do you hold UAE residency?', 'Is your current employer willing to release you?'],
        ...['نوع الإقامة', 'نوع الاقامة', 'حالة الإقامة', 'التأشيرة الحالية', 'اسم الكفيل'],
        ...[
          'على كفالة من؟',
          'هل لديك شهادة عدم ممانعة؟',
          'وكفيلك',
          'نوع تأشيرتك',
          'من كفيلك؟',
          'تاريخ الدخول',
          'نوع إقامتك',
        ],
      ],
      'sensitive',
    );
  });

  it('nationality and citizenship, however the form puts them', () => {
    everyone(
      [
        ...['Nationality', 'What is your nationality?', 'Present nationality', 'Citizenship'],
        ...['Nationality at birth', 'Do you hold any other nationalities?', 'Dual nationality'],
        ...[
          'Are you a GCC national?',
          'Country of birth',
          'Place of birth',
          'Mother’s nationality',
        ],
        ...[
          'الجنسية',
          'ما جنسيتك؟',
          'جنسيتك الحالية',
          'والجنسية',
          'جنسيتکم',
          'جنسیتك',
          'جنسيّتك',
          'الجنســية',
          'لجنسيته',
          'الجنسية الحالية',
          'جنسية الأم',
        ],
      ],
      'sensitive',
    );
    everyone(
      [
        ...['Are you a UAE national?', 'Are you an Emirati?', 'I am a UAE national', 'Emirati'],
        ...['UAE national / Expat', 'Is your mother Emirati?'],
        ...['Are you registered with Nafis?', 'هل أنت إماراتي؟', 'هل أنت مواطن إماراتي؟'],
        ...['خلاصة القيد', 'هل لديك خلاصة قيد؟'],
      ],
      'sensitive',
      ['AE'],
    );
    everyone(
      [
        'Are you a UAE National with a valid family book?',
        'Do you currently hold a valid UAE Family Book?',
      ],
      'id',
    );
    everyone(
      [
        ...['Are you Qatari?', 'Are you a Qatari national?', 'Qatari / Non-Qatari', 'Qatari'],
        ...['Were you born in Qatar?', 'Is your mother Qatari?', 'هل أنت قطري؟', 'مواطن قطري'],
      ],
      'sensitive',
      ['QA'],
    );
    // Not the same question: a citizen, or anybody with leave to work.
    for (const label of [
      'Are you a UAE citizen or resident?',
      'Are you a UAE citizen or do you hold a valid work permit?',
    ])
      expect(fill(yesNo(label), profileOf('AE', 'AE', [permit('AE')])), label).not.toBe('Yes');
  });

  it('religion, family, health, courts and service', () => {
    everyone(
      [
        ...['Religion', 'Sect', 'Doctrine', 'Marital status', 'Social status', 'Gender', 'Age'],
        ...['Date of birth', 'Number of dependents', 'Number of children', 'Photo', 'Blood group'],
        ...['Father’s name', 'Mother’s name', 'Grandfather’s name', 'Spouse name', 'Tribe'],
        ...[
          'Will your spouse accompany you?',
          'Is your family with you in Qatar?',
          'Are you single?',
          'Do you wear hijab?',
          'Do you have pending police cases?',
          'Kinship',
          'Do you have a disability?',
        ],
        ...['Are you a person of determination?', 'People of Determination card'],
        ...['Do you have any medical conditions?', 'Police Clearance Certificate'],
        ...['Are you under any travel ban, legal restriction, or court case?', 'National service'],
        ...['Have you completed your national service?', 'Have you ever been convicted?'],
        ...['الديانة', 'المذهب', 'الحالة الاجتماعية', 'النوع', 'الجنس ذكر/أنثى', 'العمر'],
        ...[
          'تاريخ الميلاد',
          'اسم الأب',
          'اسم الجد',
          'وديانتك',
          'هل أنتِ متزوجة؟',
          'هل انت متزوجه',
          'قبيلتكم',
          'القبيلة',
          'الخدمة الوطنية',
        ],
        ...['أصحاب الهمم', 'شهادة حسن السيرة والسلوك', 'الاسم الرباعي', 'الاسم الثلاثي'],
      ],
      'sensitive',
    );
  });

  it('but asks what is about work, a licence or a language', () => {
    for (const code of CODES)
      for (const label of [
        ...[
          'Do you have a UAE driving licence?',
          'Do you hold a DHA license?',
          'Do you speak Arabic?',
        ],
        ...['Are you willing to relocate to Dubai?', 'Are you based in Doha?', 'QA certification'],
        ...['Have you managed labour card renewals?', 'Have you worked for us before?'],
        ...['Do you have experience teaching students of determination?'],
      ])
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe('ask');
  });
});

describe('the address', () => {
  it('keeps the emirate in the Emirates and no region in Qatar, and no postcode', () => {
    const emirates = addressLayout('AE');
    expect(emirates.rows.flat()).toEqual(
      expect.arrayContaining(['street', 'area', 'city', 'region']),
    );
    expect(emirates.labels.region).toBe('emirate');
    expect(emirates.labels.area).toBe('neighborhood');
    expect(emirates.regions.map(({ names }) => names[0])).toEqual([
      ...['Abu Dhabi', 'Dubai', 'Sharjah', 'Ajman', 'Umm Al Quwain', 'Ras Al Khaimah', 'Fujairah'],
    ]);
    expect(addressLayout('QA').rows.flat()).not.toContain('region');
    for (const code of CODES) {
      expect(addressLayout(code).rows.flat(), code).not.toContain('postalCode');
      expect(addressLayout(code).required, code).toEqual(['street', 'city']);
    }
  });

  it('is one line in documents, the emirate only where the city isn’t its name', () => {
    const line = (more: Record<string, string>) =>
      addressLine(
        (item('address', { city: '', region: '', ...more }) as never as { data: never }).data,
      );
    const wasl = { street: '12 Al Wasl Road', area: 'Jumeirah', city: 'Dubai', country: 'AE' };
    expect(line({ ...wasl, region: 'Dubai' })).toBe('12 Al Wasl Road, Jumeirah, Dubai');
    expect(
      line({ street: '3 Zayed Street', city: 'Al Ain', region: 'Abu Dhabi', country: 'AE' }),
    ).toBe('3 Zayed Street, Al Ain, Abu Dhabi');
    expect(line({ street: 'Al Sadd Street', area: 'Al Sadd', city: 'Doha', country: 'QA' })).toBe(
      'Al Sadd Street, Al Sadd, Doha',
    );
  });

  it('fills each part Your details keep', () => {
    for (const [label, value] of [
      ['Address', '12 Al Wasl Road'],
      ['Current address', '12 Al Wasl Road'],
      ['Home address', '12 Al Wasl Road'],
      ['Street', '12 Al Wasl Road'],
      ['Residential area', 'Jumeirah'],
      ['Neighborhood', 'Jumeirah'],
      ['City', 'Dubai'],
      ['Emirate', 'Dubai'],
      ['Emirate of residence', 'Dubai'],
      ['Which emirate do you live in?', 'Dubai'],
      ['Emirate / State', 'Dubai'],
      ['State/Province', 'Dubai'],
      ['Country of residence', 'United Arab Emirates'],
    ])
      expect(fill(label!, profileOf('AE')), label).toBe(value);
    for (const [label, value] of [
      ['Address', 'Al Sadd Street'],
      ['Residential area', 'Al Sadd'],
      ['City', 'Doha'],
      ['Country of residence', 'Qatar'],
    ])
      expect(fill(label!, profileOf('QA')), label).toBe(value);
  });

  it('asks what it doesn’t keep, or which address, and no model places it', () => {
    for (const code of CODES)
      for (const label of [
        ...['P.O. Box', 'PO Box No.', 'Makani number', 'Villa', 'Villa / Building name', 'Zone'],
        ...['Building number', 'Street number', 'Tower name', 'Plot number', 'Compound', 'Sector'],
        ...['Permanent address', 'Postal address', 'Mailing address', 'UAE address'],
        ...['Address in Qatar', 'Address in home country', 'Home country address', 'Region'],
        ...['Local address', 'Overseas address', 'City / Emirate', 'Emirate of birth of father'],
        ...['Emirate of visa issuance', 'Preferred emirate', 'Work emirate', 'Municipality'],
        ...['Sponsor’s address', 'Employer address', 'Nearest airport', 'Current location'],
      ]) {
        expect(fill(label, profileOf(code)), `${code} ${label}`).toMatch(/^(?:ask|yourself)$/);
        expect(mayPlace(label, 'en', code), `${code} ${label}`).toBe(false);
      }
    expect(fill('Emirate', profileOf('QA'))).toBe('ask');
    expect(fill('State', profileOf('QA'))).toBe('ask');
  });

  it('finds the emirate in a list by any of its names, and only its own', () => {
    const living = (region: string, city = 'Town'): Profile => ({
      ...profileOf('AE'),
      items: [item('address', { street: '1 A St', city, region, country: 'AE' })],
    });
    for (const [region, option] of [
      ['Abu Dhabi', 'AUH'],
      ['Ras Al Khaimah', 'RAK'],
      ['Umm Al Quwain', 'UAQ'],
      ['Ras Al Khaimah', 'Ras Al-Khaimah'],
      ['Fujairah', 'Al Fujairah'],
      ['Sharjah', 'Emirate of Sharjah'],
      ['Dubai', 'دبي'],
      ['Abu Dhabi', 'أبوظبي'],
      ['Abu Dhabi', 'إمارة أبوظبي'],
    ])
      expect(pick('Emirate', ['Ajman', option!, 'Other'], living(region!)), option).toBe(option);
    expect(pick('Emirate', ['Abu Dhabi', 'Sharjah'], living('Dubai'))).toBe('ask');
    expect(regionOption('AE', 'Dubai', ['Dubai South', 'Sharjah'])).toBe(null);
    // A list with Al Ain beside the seven: whoever lives there chooses.
    const list = ['Abu Dhabi', 'Al Ain', 'Dubai'];
    expect(pick('Emirate', list, living('Abu Dhabi', 'Al Ain'))).toBe('ask');
    expect(pick('Emirate', list, living('Abu Dhabi', 'Abu Dhabi'))).toBe('Abu Dhabi');
    expect(regionIn('AE', 'Dubai', 'ar')).toBe('دبي');
  });

  it('never gives a region of another country, for people who apply from abroad', () => {
    for (const code of CODES)
      for (const label of ['Emirate', 'State', 'State/Province', 'Region'])
        expect(fill(label, profileOf('IN', code)), `${code} ${label}`).toBe('ask');
    expect(fill('Emirate', profileOf('AE', 'QA'))).toBe('ask');
    expect(pick('Emirate', ['Dubai', 'Sharjah'], profileOf('IN', 'AE'))).toBe('ask');
    // Where they live now is still theirs to give.
    expect(fill('City of residence', profileOf('IN', 'AE'))).toBe('Kochi');
    expect(fill('Country of residence', profileOf('IN', 'QA'))).toBe('India');
    expect(fill('Mobile number', profileOf('IN', 'AE'))).toBe('+91 98460 12345');
    expect(fill('Mobile number in UAE', profileOf('IN', 'AE'))).toBe('ask');
  });
});

describe('names, phones, pay and experience', () => {
  it('fills the names as these forms ask them', () => {
    for (const [label, value] of [
      ['Full name', 'Priya Rose Menon'],
      ['Full names', 'Priya Rose Menon'],
      ['Name', 'Priya Rose Menon'],
      ['First name', 'Priya'],
      ['Surname', 'Menon'],
      ['Full name (English)', 'Priya Rose Menon'],
      ['Name in English', 'Priya Rose Menon'],
    ])
      expect(fill(label!, profileOf('AE')), label).toBe(value);
    for (const label of [
      ...['Name as in passport', 'Full name as per passport', 'First name (as per passport)'],
      ...['Name on Emirates ID', 'Name as per QID', 'Second name', 'Third name', 'Nick name'],
      ...['Name of reference', 'Recruiter name', 'Agency name', 'Manager’s name', 'Friend’s name'],
    ])
      for (const code of CODES)
        expect(fill(label, profileOf(code)), `${code} ${label}`).toMatch(/^(?:ask|yourself)$/);
  });

  it('gives the name in Arabic only from one in Arabic, and in English only from a Latin one', () => {
    for (const code of CODES) {
      const arabic = named('عمر', 'حداد', code);
      const latin = named('Omar', 'Haddad', code);
      for (const label of ['Name in Arabic', 'Full Name (Arabic)', 'Arabic name']) {
        expect(fill(label, arabic), label).toBe('عمر حداد');
        expect(fill(label, latin), label).toBe('ask');
      }
      for (const label of ['Name in English', 'Full Name (English)']) {
        expect(fill(label, latin), label).toBe('Omar Haddad');
        expect(fill(label, arabic), label).toBe('ask');
      }
    }
  });

  it('fills the first phone, but none of a certain country, second or somebody else’s', () => {
    for (const label of ['Mobile number', 'Contact number', 'Phone', 'Mobile No.'])
      expect(fill(label, profileOf('AE')), label).toBe('+971 50 123 4567');
    for (const label of [
      ...['UAE mobile number', 'Mobile number in Qatar', 'Home country phone number', 'WhatsApp'],
      ...['Alternate mobile number', 'Work phone', 'Sponsor’s phone number', 'Emergency contact'],
      ...['International contact number', 'Landline', 'Reference phone number'],
    ])
      for (const code of CODES)
        expect(fill(label, profileOf(code)), `${code} ${label}`).toMatch(/^(?:ask|yourself)$/);
  });

  it('fills the pay wanted only by the month, in the country’s money and as a plain figure', () => {
    for (const label of [
      ...['Expected monthly salary (AED)', 'Expected salary per month in Dhs'],
      ...['What is your expected monthly salary in dirhams?', 'Expected monthly salary'],
    ])
      expect(fill(label, profileOf('AE')), label).toBe('15000');
    for (const label of [
      ...['Expected monthly salary (QAR)', 'Expected monthly salary (QR)'],
      ...['Expected monthly salary in riyals', 'Expected monthly salary'],
    ])
      expect(fill(label, profileOf('QA')), label).toBe('15000');
    for (const label of [
      ...['Expected salary', 'Expected annual salary', 'Expected monthly basic salary'],
      ...['Expected monthly package', 'Expected monthly salary including housing'],
      ...['Expected monthly salary (SAR)', 'Expected monthly salary (USD)', 'Expected CTC'],
      ...[
        'Expected monthly salary (KWD)',
        'Expected monthly salary (INR)',
        'Current monthly salary',
      ],
      ...['Expected monthly salary in Saudi riyals', 'Expected monthly salary in local currency'],
    ])
      for (const code of CODES)
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe('ask');
    expect(fill('Expected monthly salary in riyals', profileOf('AE'))).toBe('ask');
    expect(fill('Expected monthly salary (AED)', profileOf('IN', 'AE'))).toBe('ask');
    expect(fill('Expected monthly salary (AED)', profileOf('QA', 'QA'))).toBe('ask');
  });

  it('fills all the years of experience, never those in one place', () => {
    for (const code of CODES) {
      expect(fill('Total years of experience', profileOf(code))).toBe('9');
      for (const label of [
        ...['Years of GCC experience', 'Years of experience in the UAE', 'Gulf experience (years)'],
        ...['Total years of experience in Qatar', 'How many years of Middle East experience?'],
        ...[
          'Years of local experience',
          'Years of UAE experience',
          'Years of QA experience',
          'Years of experience as a QA engineer',
        ],
      ])
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe('ask');
    }
  });
});

describe('forms in Arabic', () => {
  const on = (code: Code, more: PersonalItem[] = []) => profileOf(code, code, more, 'ar');

  it('fill the whole labels Alex knows, the emirate by its Arabic name', () => {
    for (const [label, value] of [
      ['الاسم الكامل', 'Priya Rose Menon'],
      ['Full Name / الاسم الكامل', 'Priya Rose Menon'],
      ['رقم الهاتف المتحرك', '+971 50 123 4567'],
      ['رقم الجوال', '+971 50 123 4567'],
      ['المنطقة السكنية', 'Jumeirah'],
      ['المدينة', 'Dubai'],
      ['الإمارة', 'دبي'],
      ['الامارة', 'دبي'],
      ['إمارة الإقامة', 'دبي'],
      ['دولة الإقامة', 'الإمارات العربية المتحدة'],
    ])
      expect(fill(label!, on('AE')), label).toBe(value);
    expect(fill('المدينة', on('QA'))).toBe('Doha');
    expect(pick('الإمارة', ['أبوظبي', 'دبي', 'الشارقة'], on('AE'))).toBe('دبي');
    expect(pick('الدولة', ['قطر', 'الإمارات العربية المتحدة'], on('AE'))).toBe(
      'الإمارات العربية المتحدة',
    );
  });

  it('ask the zone, the municipality, a post box and anything else, never placed by a model', () => {
    for (const code of CODES)
      for (const label of [
        ...['المنطقة', 'البلدية', 'صندوق البريد', 'رقم المبنى', 'رقم الشارع', 'مكان الإقامة'],
        ...['الاسم بالعربية', 'رقم الواتساب', 'هاتف المنزل', 'الراتب الحالي', 'العنوان الدائم'],
      ]) {
        expect(fill(label, on(code)), `${code} ${label}`).toBe('ask');
        expect(mayPlace(label, 'ar', code), `${code} ${label}`).toBe(false);
      }
    expect(fill('الإمارة', on('QA'))).toBe('ask');
  });

  it('fill the pay wanted only by the month and in the country’s money', () => {
    expect(fill('الراتب الشهري المتوقع', on('AE'))).toBe('15000');
    expect(fill('الراتب الشهري المتوقع بالدرهم', on('AE'))).toBe('15000');
    expect(fill('الراتب الشهري المتوقع بالريال القطري', on('QA'))).toBe('15000');
    for (const code of CODES)
      for (const label of [
        'الراتب المتوقع',
        'الراتب السنوي المتوقع',
        'الراتب الشهري المتوقع بالدولار',
      ])
        expect(fill(label, on(code)), `${code} ${label}`).toBe('ask');
    expect(fill('الراتب الشهري المتوقع بالدرهم', on('QA'))).toBe('ask');
    expect(fill('الراتب الشهري المتوقع بالريال', on('AE'))).toBe('ask');
  });

  it('answer about leave to work only for the country itself', () => {
    const question = (label: string): FormField => ({
      label,
      type: 'radio',
      options: ['نعم', 'لا'],
    });
    const inEmirates = question('هل يحق لك العمل في الإمارات؟');
    const inQatar = question('هل يحق لك العمل في قطر؟');
    expect(fill(inEmirates, on('AE', [permit('AE')]))).toBe('نعم');
    expect(fill(inQatar, on('QA', [permit('QA')]))).toBe('نعم');
    expect(fill(inQatar, on('AE', [permit('AE')]))).toBe('ask');
    expect(fill(question('هل يحق لك العمل في دول الخليج؟'), on('AE', [permit('AE')]))).toBe('ask');
  });
});

describe('leave to work', () => {
  it('answers only from a permit for that very country', () => {
    for (const [code, place] of [
      ['AE', 'the UAE'],
      ['AE', 'the United Arab Emirates'],
      ['AE', 'Dubai'],
      ['QA', 'Qatar'],
      ['QA', 'the State of Qatar'],
    ] as [Code, string][]) {
      const label = yesNo(`Are you legally authorized to work in ${place}?`);
      expect(fill(label, profileOf(code, code, [permit(code)])), place).toBe('Yes');
      expect(fill(label, profileOf(code, code, [permit('SA')])), place).toBe('ask');
      expect(fill(label, profileOf(code, code, [permit('US')])), place).toBe('ask');
      expect(fill(label, profileOf('IN', code, [permit('IN')])), place).toBe('ask');
    }
    expect(
      fill(yesNo('Are you authorized to work in Qatar?'), profileOf('AE', 'AE', [permit('AE')])),
    ).toBe('ask');
  });

  it('never answers about the Gulf, several countries, a free zone or a visa held', () => {
    for (const code of CODES)
      for (const label of [
        ...['Are you authorized to work in the GCC?', 'Are you eligible to work in the Gulf?'],
        ...['Are you eligible to work in the Middle East?', 'Are you authorized to work in MENA?'],
        ...['Are you authorized to work in the UAE or Qatar?'],
        ...['Are you authorized to work in a free zone?', 'Do you hold a valid work visa?'],
        ...['Do you require a work permit or visa sponsorship to work here?'],
      ])
        expect(
          fill(yesNo(label), profileOf(code, code, [permit(code)])),
          `${code} ${label}`,
        ).toMatch(/^(?:ask|yourself)$/);
  });

  it('doesn’t take a US permit for Dubai on a US form', () => {
    const label = yesNo('Are you authorized to work in Dubai?');
    expect(fill(label, profileOf('AE', 'US', [permit('US')]))).toBe('ask');
    expect(
      fill(yesNo('Are you authorized to work in the US?'), profileOf('AE', 'US', [permit('US')])),
    ).toBe('Yes');
  });
});

describe('the country of a job', () => {
  const all = (code: string | null, places: string[], options = {}) => {
    for (const place of places) expect(at(place, options), place).toBe(code);
  };

  it('is the United Arab Emirates', () => {
    all('AE', [
      ...['Dubai, United Arab Emirates', 'Dubai, UAE', 'Dubai', 'Dubai, AE', 'UAE', 'U.A.E.'],
      ...['Abu Dhabi, United Arab Emirates', 'Sharjah', 'Al Ain, UAE', 'Al Ain, Abu Dhabi'],
      ...['Remote - UAE', 'Dubai / Abu Dhabi', 'DIFC, Dubai', 'Ras Al Khaimah', 'Jebel Ali'],
      ...['Dubai United Arab Emirates', 'Dubai, United Arab Emirates; EMEA; Remote Roles - EMEA'],
      ...['دبي، الإمارات العربية المتحدة', 'أبوظبي', 'الإمارات', 'الشارقة'],
    ]);
  });

  it('is Qatar', () => {
    all('QA', [
      ...['Doha, Qatar', 'Doha', 'Qatar', 'Doha, QA', 'Lusail', 'Al Rayyan, Qatar', 'Ras Laffan'],
      ...['Hybrid - Doha', 'Al Khor, Qatar', 'الدوحة، قطر', 'الدوحة', 'قطر'],
    ]);
  });

  it('is never read from the American soldiers’ mail or quality assurance', () => {
    all(null, [
      ...['APO, AE 09012', 'APO AE', 'FPO, AE 09499', 'AE', 'QA', 'Remote, AE', 'Remote - QA'],
      ...['QA Engineer', 'Remote QA', 'Landstuhl, AE'],
    ]);
    all('US', ['QA/QC Inspector, Houston, TX', 'QA Lead - Austin, TX', 'Dubai, TX']);
  });

  it('is none for several countries, a region or a name others share', () => {
    all(null, [
      ...['Doha, Qatar ; Dubai, UAE', 'Dubai, London, Paris, Hong Kong, Sydney', 'Dubai or Riyadh'],
      ...['Riyadh Saudi Arabia, Dubai United Arab Emirates', 'Jordan; United Arab Emirates'],
      ...['Riyadh, KSA / Dubai, UAE', 'Bangalore / Dubai', 'Dubai, India', 'United States; Dubai'],
      ...['GCC', 'Middle East', 'Gulf', 'EMEA', 'Al Ain', 'Al Rayyan', 'Dibba', 'Emirates'],
    ]);
    all('GB', ['Emirates Stadium, London', 'Doha Road, London', 'Qatar Airways, London']);
    all('US', ['Gulf Coast, FL', 'Medina, OH']);
  });

  it('takes a shared name on the country’s own site, and a remote job by site or tag', () => {
    all('AE', ['Ruwais', 'Al Ain', 'AE', 'Remote'], { url: 'https://jobs.example.ae/1' });
    all('QA', ['Ruwais', 'Al Rayyan', 'QA', 'Remote'], { url: 'https://jobs.example.com.qa/1' });
    for (const code of CODES)
      for (const language of ['en', 'ar'])
        expect(at('Remote', { formLanguage: `${language}-${code}`, home: 'US' })).toBe(code);
    expect(at('Remote', { formLanguage: 'ar', home: null })).toBe(null);
  });

  it('reads long locations fast', () => {
    const start = performance.now();
    for (const text of [
      'Dubai, ',
      'Doha or ',
      'Dubai United Arab Emirates ',
      'APO, AE ',
      'riyadh ',
    ])
      at(text.repeat(Math.ceil(30_000 / text.length)));
    expect(performance.now() - start).toBeLessThan(within(5000));
  });
});

describe('long labels', () => {
  it(
    'are read fast',
    () => {
      for (const text of [
        ...['Are you a UAE national or ', 'emirate of ', 'expected aed ', 'noc from your '],
        ...['الراتب الشهري المتوقع ', 'name in arabic ', 'sponsor ', 'which emirate do you '],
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
      ...[
        'Submit application',
        'Send application',
        'Apply now',
        'Submit',
        'Submit CV',
        'Easy apply',
      ],
      ...['إرسال', 'إرسال الطلب', 'تقديم الطلب', 'قدم الآن', 'تقديم', 'أرسل السيرة الذاتية'],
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

  it('the United Arab Emirates’ in English', async () => {
    const { filled, yourself } = await planned('AE');
    expect(filled).toEqual({
      firstName: 'Priya',
      lastName: 'Menon',
      email,
      mobile: '+971 50 123 4567',
      street: '12 Al Wasl Road',
      area: 'Jumeirah',
      city: 'Dubai',
      emirate: 'Dubai',
      authorized: 'Yes',
      expected: '15000',
    });
    expect(yourself).toEqual([
      'Nationality',
      'Date of Birth',
      'Marital Status',
      'Emirates ID Number',
      'Current Visa Status',
      'Can you provide an NOC from your current employer?',
      'Are you a UAE National with a valid family book?',
    ]);
  });

  it('the United Arab Emirates’ in Arabic', async () => {
    const { filled, yourself } = await planned('AE', 'aear', 'ar');
    expect(filled).toEqual({
      fullName: 'Priya Rose Menon',
      email,
      phone: '+971 50 123 4567',
      address: '12 Al Wasl Road',
      area: 'Jumeirah',
      city: 'Dubai',
      emirate: 'دبي',
      pay: '15000',
    });
    expect(yourself).toEqual([
      'الاسم الرباعي',
      'الجنسية / Nationality',
      'رقم الهوية الإماراتية',
      'نوع الاقامة',
      'الخدمة الوطنية',
    ]);
  });

  it('Qatar’s', async () => {
    const { filled, yourself } = await planned('QA');
    expect(filled).toEqual({
      fullName: 'Omar Haddad',
      email,
      mobile: '+974 5512 3456',
      street: 'Al Sadd Street',
      city: 'Doha',
      country: 'Qatar',
      authorized: 'Yes',
      expected: '15000',
    });
    expect(yourself).toEqual([
      'QID No.',
      'Nationality',
      'Date of Birth',
      'Religion',
      'Name of current Sponsor',
      'Can you provide a No Objection Letter from your current sponsor?',
      'Will your spouse accompany you?',
    ]);
  });
});
