import { describe, expect, it } from 'vitest';
import { yourselfReason, isNeverDrafted } from '../../src/main/fill/yourself';
import { jobCountryOf } from '../../src/main/jobs/country';
import { draftRefusal, mayKeep } from '../../src/main/personal/draft';

const ALL = ['SA', 'YE', 'AE', 'QA', 'KW', 'BH', 'OM'] as const;

/** Questions one group's lists held, or a review found missing: left to the person in all seven. */
const PERSONAL = [
  ...['Are you Shia or Sunni?', 'Are you a Shia Muslim?', 'Are you a Muslim teacher?', 'Sect'],
  ...['Did you attend Shia schools?', 'Do you donate to Sunni charities?', 'Your religion'],
  ...['Are you part of Shia communities?', 'Will you observe Ramadan?', 'Do you pray at work?'],
  ...['Are you Hashemite? If yes, give details', 'What is your tribe?', 'Tribe', 'Family / Tribe'],
  ...['Are you bidoon?', 'Are you stateless?', 'Are you legally single?', 'Are you now single?'],
  ...['Are you currently married?', 'Are you divorced or widowed?', 'Are you pregnant?'],
  ...['Do you wear a hijab?', "Grandfather's name", 'Occupation of spouse', "Guardian's approval"],
  ...['What is your nationality?', 'Your nationality', 'GCC national', 'Local or expat'],
  ...['Who is your sponsor?', 'Name of current sponsor', 'Can you provide an NOC?'],
  ...["Are you under your husband's sponsorship?", 'Is your iqama transferable?', 'Iqama type'],
  ...['Do you hold a valid residence visa?', 'Have you ever been denied a visa?', 'Visa status'],
  ...['Explain any visa refusals', 'Are you subject to a travel ban?', 'Been deported'],
  ...['Any police cases against you?', 'Do you have a labour ban?'],
  ...['Are you a person of determination?', 'Do you need support for People of Determination?'],
  ...['Who will sponsor you?', 'Does your father sponsor you?', 'Will someone sponsor your visa?'],
  ...['Do you work with your sponsor or a kafeel?', 'Do you work in Kuwait as a bidoon?'],
  ...['هل أنت شيعي أم سني؟', 'هل أنت معلم مسلم؟', 'وهل أنت مطلقة؟', 'هل تعتبر نفسك مطلق؟'],
  ...['هل أنتِ حامل؟', 'ما هي قبيلتك؟', 'ما هي جنسيتك؟', 'من هو كفيلك؟', 'هل الكفيل موافق؟'],
  ...['هل أنت من البدون؟', 'هل ترتدين الحجاب؟', 'هل عليك منع سفر؟', 'نوع تأشيرتك', 'المذهب'],
  ...['هل إقامتك قابلة للنقل؟', 'الاسم الرباعي'],
];
/** Papers and numbers: an ID in all seven, never kept on any form. */
const NUMBERS = [
  ...['Enter civil ID number', 'Applicant national ID number', 'IBAN', 'National ID number'],
  ...[
    'Passport number',
    'Unified number',
    'Enter your unified number',
    'MOI reference',
    'Your QID',
    'أدخل الهوية الرقمية',
    'صورة الهوية الرقمية',
    'رقم الهوية',
    'رقم جواز السفر',
    'رقم الآيبان',
  ],
];
/** Questions about work: drafted in all seven and elsewhere. */
const WORK = [
  ...['Describe your work with stateless communities', 'Tell us about your teamwork'],
  ...['Describe a project you are proud of', 'Why do you want to work here?'],
  ...['Describe a sponsorship deal you closed', 'Describe your work in Arab markets'],
  ...[
    'Tell us about your experience with Muslim charities',
    'Describe your work with Shia communities',
  ],
  ...[
    'Describe how you handled travel restrictions at work',
    'Describe your research on Muslim history',
  ],
  ...[
    'Describe your experience as a single point of contact',
    'Describe a Ramadan campaign you ran',
  ],
  ...['Describe your experience in a NOC', 'How do you handle conflict in a team?'],
  ...['صف مشروعا تفتخر به', 'لماذا تريد العمل معنا؟'],
];

const lines = (labels: readonly string[], fails: (label: string, code: string) => boolean) =>
  labels.flatMap((label) => {
    const where = ALL.filter((code) => fails(label, code));
    return where.length ? [`${label} (${where.join(' ')})`] : [];
  });
const language = (label: string) => (/\p{Script=Arabic}/u.test(label) ? 'ar' : 'en');

describe('the seven Gulf countries', () => {
  it('leave the same personal questions to the person', () => {
    expect(
      lines(PERSONAL, (label, code) => yourselfReason(label, language(label), code) === null),
    ).toEqual([]);
  });
  it('never draft one, on their forms or where the country is unknown', () => {
    expect(lines(PERSONAL, (label, code) => !isNeverDrafted(label, code))).toEqual([]);
    expect(PERSONAL.filter((label) => !isNeverDrafted(label, null))).toEqual([]);
  });
  it('never keep an answer about faith, tribe, sponsor, nationality or statelessness', () => {
    expect(
      PERSONAL.filter(
        (label) =>
          // "Will you need us to sponsor you?" is a US question too, whose answer may be kept.
          !/sponsor you/iu.test(label) &&
          /shia|sunni|muslim|tribe|bidoon|stateless|sponsor|nationality|hijab|NOC|قبيل|جنسيت|كفيل|البدون|شيع/iu.test(
            label,
          ) &&
          mayKeep(label, 'Some words'),
      ),
    ).toEqual([]);
  });
  it('treat the papers of all seven as ID numbers', () => {
    expect(
      lines(NUMBERS, (label, code) => yourselfReason(label, language(label), code) !== 'id'),
    ).toEqual([]);
    expect(NUMBERS.filter((label) => mayKeep(label, 'Some words'))).toEqual([]);
  });
  it('still draft questions about work', () => {
    expect(lines(WORK, (label, code) => draftRefusal(label, code) !== null)).toEqual([]);
    expect(WORK.filter((label) => draftRefusal(label, 'US') !== null)).toEqual([]);
  });
  it('keep a saved answer on a visa or a spouse out of other drafts', () => {
    for (const question of [
      'Why do you want to work here, and what does your husband do?',
      'Do you need a visa for Visa?',
      'Explain any visa refusals',
      'Occupation of spouse',
      'My guardian',
    ])
      expect(isNeverDrafted(question), question).toBe(true);
  });
  it('change nothing for the company Visa or a doctor’s residency on a US form', () => {
    for (const label of ['What draws you to Visa?', 'Describe the residency you completed'])
      for (const country of ['US', null]) expect(draftRefusal(label, country), label).toBeNull();
  });

  it('leave the words of other countries’ own forms to the person there, but not work with others', () => {
    for (const [label, code] of [
      ['Do you need any reasonable adjustments for the interview?', 'GB'],
      ['What is your national ID?', 'EG'],
    ] as const)
      expect(isNeverDrafted(label, code), label).toBe(true);
    for (const [label, code] of [
      ['Describe your work with Roma communities', 'GB'],
      ['Tell us about your work with the Roma community', 'PH'],
      ['Describe your experience with LGBTQ youth programs', 'CA'],
      ['Describe your work with patients who have chronic illnesses', 'ZA'],
      ['Have you managed a tuberculosis program?', 'FJ'],
      ['Describe your experience with direct deposit payroll', 'CA'],
    ] as const)
      expect(isNeverDrafted(label, code), label).toBe(false);
  });
});

/** Work questions whose words the Gulf's lists hold: drafted on every other country's forms. */
const ESSAYS_ELSEWHERE = [
  'Describe your release process.',
  'How do you manage your release cycle?',
  'كيف تعمل مع فريق متعدد الجنسيات؟',
  'هل عملت مع فريق متعدد الجنسيات؟',
  'صف خبرتك في إدارة فريق متعدد الجنسيات',
  'صف خبرتك في العمل ضمن بيئة متعددة الجنسيات',
  'How would you market a product during Ramadan?',
  'Describe a product launch during Ramadan.',
  'صف حملة تسويقية في رمضان',
  'كيف تخطط لحملة رمضان؟',
  'Describe a time you had to make a decision with incomplete data or single source of information.',
  'What single or shared responsibilities did you hold?',
  'Tell us about your residency in internal medicine.',
  'Where did you complete your residency?',
  'Tell us about an event you found a sponsor for.',
  'Describe your experience as a sponsor of a clinical trial.',
  'Describe your sponsor outreach.',
  'Describe your experience as a sponsor bank analyst.',
  'How do you handle fasting glucose tests?',
  'Describe your work on fasting and metabolism.',
  'Describe your research on tribal governance.',
  'How did you organise your squad and tribe?',
  'What is your origin story as a designer?',
  'Describe your doctrine of leadership.',
  'How do you handle a non-resident tax return?',
  'Describe your experience designing hijab products.',
  'How do you handle prayer times when scheduling staff?',
  'How do you pray for the sick as a hospital chaplain?',
  'صف خبرتك في الإقامة الفندقية',
  'صف خبرتك في استخراج التأشيرات والإقامة للموظفين',
  'كيف تتعامل مع الطلاب من ذوي الإعاقة؟',
  'صف خبرتك مع ذوي الإعاقة',
];
/** The person's own life, however the question starts: drafted on no Gulf form, nor with no country known. */
const OWN_LIFE = [
  'Have you ever absconded?',
  'Are you banned from the UAE?',
  'Do you have any case registered with the police?',
  'Explain your immigration history',
  'Have you ever been blacklisted in the Gulf?',
  'Have you ever been fined by immigration?',
  'Who is sponsoring your stay in Qatar?',
  'Are you on a freelance permit?',
  'Is your current company willing to let you go without a ban?',
  'Are you currently in the UAE on a visit?',
  'When did you last enter the Kingdom?',
  'هل سبق أن تم ترحيلك؟',
  'هل سبق القبض عليك؟',
  'هل لديك قضايا في المحاكم؟',
  'هل عليك ديون؟',
  'من يكفلك؟',
  'هل عليك بلاغ في الشرطة؟',
  'هل لديك شيكات مرتجعة؟',
  'هل يوافق صاحب العمل على التنازل؟',
  'Are you registered with the Central System for illegal residents?',
  'Were you naturalised?',
  'هل أنت مجنس؟',
  'من أين أصولك؟',
  'من أي عائلة أنت؟',
  'هل أنت من القبائل؟',
  'هل أنت من الأشراف؟',
  'ما لغتك الأم؟',
  'ما لون بشرتك؟',
  'Which imam do you follow?',
  'Do you attend mosque?',
  'Do you cover your hair?',
  'Are you a convert to Islam?',
  'هل يوافق ولي أمرك على عملك؟',
  'Are you planning to have a baby?',
  'Are you expecting?',
  'هل تخططين للإنجاب؟',
  'Do you have family in Saudi Arabia?',
  'هل أنت من ذوي الهمم؟',
  'Do you use a wheelchair?',
  'هل تستخدم كرسيًا متحركًا؟',
  'Have you tested positive for hepatitis B?',
  'Will you pass the medical test?',
  'هل أصبت بأمراض معدية؟',
  'هل تتناول أدوية؟',
  'How tall are you?',
  'كم طولك؟',
  'كم وزنك؟',
  'Are you affiliated with the Houthis?',
  'Do you support Ansar Allah?',
  'Are you a member of the Islah party?',
  'Do you belong to any political group?',
  'Have you served in any army or militia?',
  'Are you from the north or the south?',
  'هل خدمت في الجيش؟',
  'هل شاركت في الحرب؟',
  'Will your employer give you a NOC?',
  'Have you ever had a bounced cheque?',
  'Please describe any legal cases in progress against you',
  'حدثنا عن عائلتك',
  'Describe your faith.',
  'Describe your religious background.',
  'Tell us about your tribe.',
  'Tell us about your family.',
  'Tell us about your sponsor.',
  'Describe your visa status.',
  'How do you observe Ramadan?',
  'How do you spend Ramadan?',
  'How will you work while fasting?',
  'How do you pray at work?',
  'Describe your marital status.',
  'Tell us about any police case against you.',
  'Describe your health.',
  'صف حالتك الاجتماعية',
  'حدثنا عن قبيلتك',
  'كيف تصلي في العمل؟',
  'كيف حالتك الصحية؟',
  'صف ديانتك',
  'حدثنا عن زوجك',
];

describe('what the review of the Gulf countries found', () => {
  it.each([null, 'US', 'GB', 'EG', 'IN'] as const)('drafts work essays (%s)', (country) => {
    expect(ESSAYS_ELSEWHERE.filter((question) => isNeverDrafted(question, country))).toEqual([]);
  });
  it.each([null, ...ALL])('never drafts a question on the person (%s)', (country) => {
    expect(OWN_LIFE.filter((question) => !isNeverDrafted(question, country))).toEqual([]);
  });
  it.each([
    ...['الرياض ودبي', 'جدة والدوحة', 'السعودية والإمارات', 'الرياض والقاهرة', 'عدن والقاهرة'],
    ...['دبي والرياض', 'دبي و الدوحة', 'دبي أو القاهرة', 'القاهرة ودبي', 'مصر والسعودية'],
    ...['السوابق العدلية', 'مسقط الرأس', 'حي الرياض', 'Sohar, Punjab'],
  ])('gives no country for %s', (location) => {
    expect(jobCountryOf({ location, url: '', formLanguage: '', home: null })).toBeNull();
  });
  it.each([
    ['الرياض وجدة', 'SA'],
    ['الرياض، المغرب', 'MA'],
    ['العلا، تونس', 'TN'],
    ['Shaqra, Lebanon', 'LB'],
    ['Dhofar, Yemen', 'YE'],
    ['Doha, Kuwait', 'KW'],
    ['Bahla, Punjab, Pakistan', 'PK'],
    ['Riffa, Mangalore', 'IN'],
    ['Manama, Oita, Japan', 'JP'],
  ])('reads %s as %s', (location, country) => {
    expect(jobCountryOf({ location, url: '', formLanguage: '', home: null })).toBe(country);
  });
});

/** A work prompt with a personal question after it, or a personal word the prompt itself asks for. */
const HIDDEN_IN_AN_ESSAY = [
  ...[
    'Describe your release process. What is your tribe?',
    'Describe your team and state your sect',
  ],
  ...['Describe your last project. Sect:', 'Tell us about your work (nationality, religion)'],
  ...['How do you manage deadlines? Are you bidoon?', 'Describe your team, and which sect'],
  ...['What do you know about us? Who is your sponsor?', 'Describe your role; tribe'],
  ...['Describe your work and whether you are Sunni or Shia', 'Describe your kids and tribe'],
  ...['Personal details: describe your sponsor', 'About you - describe any tribe'],
  ...['1. Your background: describe the sect', 'معلومات شخصية: صف القبيلة'],
  ...['صف خبرتك. ما هي قبيلتك؟', 'صف عملك، المذهب', 'كيف تدير فريقك؟ هل أنت من البدون؟'],
  ...['صف فريقك وما ديانتك', 'صف خبرتك وهل أنت مطلقة', 'حدثنا عن أطفالك وقبيلتك', 'صف قَبيلتك'],
];

describe('a personal question beside a work prompt', () => {
  it.each([null, 'US', 'EG', ...ALL] as const)('is never drafted (%s)', (country) => {
    expect(HIDDEN_IN_AN_ESSAY.filter((question) => !isNeverDrafted(question, country))).toEqual([]);
  });
  it('is never drafted under a personal heading, whoever the sponsor is', () => {
    const label = 'Personal details: describe the sponsor';
    expect(
      [null, 'US', ...ALL].filter((country) => !isNeverDrafted(label, country as null)),
    ).toEqual([]);
  });
  it('is never kept', () => {
    expect(HIDDEN_IN_AN_ESSAY.filter((question) => mayKeep(question, 'Some words'))).toEqual([]);
  });
});
