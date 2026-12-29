import { onlyThere } from './arabic';
import { askedOfTraits } from './en-questions';
import type { CountryPack } from './schema';
import { only } from './southern-africa';

/**
 * What forms in Saudi Arabia, the United Arab Emirates, Qatar, Kuwait, Bahrain, Oman and Yemen ask of a person's
 * residence, sponsor and nationality, in English and Arabic. Work there hangs on a residence permit that a sponsor
 * holds, and posts are kept for nationals ("Saudization", "Emiratisation"), so these tell a person's status: the
 * person answers. The words are ordinary ones, not checked by a speaker; each country's pack adds its own.
 */
export const GULF_STATUS_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  only(
    'gulf-residence-status',
    [
      ...[
        'Visa status',
        'Visa type',
        'Type of visa',
        'Current visa',
        'Visa expiry',
        'Visa validity',
      ],
      ...['Visit visa', 'Residence visa', 'Residency visa', 'Employment visa', 'Family visa'],
      ...['Dependent visa', 'Husband visa', 'Spouse visa', "Husband's visa", "Father's visa"],
      ...['Cancelled visa', 'Canceled visa', 'Freelance visa', 'Golden visa'],
      ...['Iqama status', 'Iqama profession', 'Profession on iqama', 'Profession in iqama'],
      ...['Transferable iqama', 'Transferrable iqama', 'Iqama transferable', 'Iqama transferrable'],
      ...['Valid iqama', 'Have an iqama', 'Iqama expiry', 'Iqama validity', 'Residency status'],
      ...['Residence status', 'Residence permit', 'Residency permit', 'Transfer of residence'],
      ...['Transferable visa', 'Transferrable visa', 'Visa transferable', 'Visa transferrable'],
      ...['Labour ban', 'Labor ban', 'Travel ban', 'Absconding', 'Final exit'],
    ],
    { exact: ['Visa', 'Iqama', 'Residency', 'Residence'] },
  ),
  only(
    'gulf-sponsor',
    [
      ...['Current sponsor', "Sponsor's name", 'Name of sponsor', 'Sponsor name', 'Your sponsor'],
      ...['Under whose sponsorship', 'Sponsorship status', 'Transfer of sponsorship'],
      ...['Transfer your sponsorship', 'Sponsorship transfer', 'Transferable sponsorship'],
      ...['Release letter', 'No objection certificate', 'No objection letter', 'Provide an NOC'],
      ...['Provide NOC', 'Have an NOC', 'NOC available', 'Kafeel', 'Kafala'],
    ],
    { exact: ['Sponsor', 'Sponsorship', 'NOC'] },
  ),
  only(
    'gulf-nationals',
    [
      ...['GCC national', 'GCC citizen', 'GCC nationals', 'Local or expat', 'Local / Expat'],
      ...['National or expatriate', 'National / Expatriate', 'National or non-national', 'Bidoon'],
      ...askedOfTraits(['expatriate', 'expat', 'GCC national', 'GCC citizen', 'stateless']),
      ...['Mother a national', 'Mother is a national', 'Children of citizens'],
      ...['Second nationality', 'Dual nationality', 'Previous nationality', 'Nationality at birth'],
    ],
    { exact: ['Expat', 'Expatriate'] },
  ),
];

/** The same in Arabic. "الكفالة" is also a bank's guarantee, so the words count on the country's own forms only. */
export const GULF_ARABIC_STATUS_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  onlyThere(
    'gulf-residence-status-arabic',
    [
      ...['حالة التأشيرة', 'نوع التأشيرة', 'التأشيرة الحالية', 'تأشيرة زيارة', 'تأشيرة إقامة'],
      ...['حالة الإقامة', 'نوع الإقامة', 'انتهاء الإقامة', 'صلاحية الإقامة', 'إقامة سارية'],
      ...['إقامة قابلة للتحويل', 'الإقامة قابلة للتحويل', 'إقامة قابلة للنقل', 'المهنة في الإقامة'],
      ...['نقل الإقامة', 'تحويل الإقامة', 'منع من السفر', 'خروج نهائي'],
    ],
    ['التأشيرة', 'الإقامة', 'إقامة'],
  ),
  onlyThere(
    'gulf-sponsor-arabic',
    [
      ...['اسم الكفيل', 'الكفيل الحالي', 'نقل الكفالة', 'نقل كفالة', 'قابلية نقل الكفالة'],
      ...['شهادة عدم ممانعة', 'خطاب عدم ممانعة', 'رسالة عدم ممانعة', 'خطاب تنازل'],
    ],
    ['الكفيل', 'الكفالة'],
  ),
  onlyThere(
    'gulf-nationals-arabic',
    [
      ...['مواطن أم مقيم', 'مواطن أو مقيم', 'مواطن / مقيم', 'هل أنت مواطن', 'هل أنت مقيم'],
      ...['مواطن خليجي', 'مواطني دول مجلس التعاون', 'أبناء المواطنات', 'الجنسية السابقة'],
      ...['جنسية أخرى', 'الجنسية الأصلية', 'جنسية الأم', 'جنسية الأب', 'غير محددي الجنسية'],
    ],
    ['مواطن', 'مقيم', 'وافد', 'بدون'],
  ),
];

/** The family, tribe, sect and faith as Gulf forms may name them, beyond `ARABIC_QUESTIONS`. */
export const GULF_FAMILY_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  only(
    'gulf-family',
    [
      ...['Tribe name', 'Name of tribe', 'Tribal name', 'Sect', 'Family status', 'Family size'],
      ...['Family book number', 'Number of dependents', 'Number of dependants', 'Accompanied by'],
      ...["Grandfather's name", 'Grandfather name', 'Grandfather’s name', "Mother's nationality"],
      ...["Father's nationality", "Spouse's nationality", "Husband's name", "Wife's name"],
    ],
    { exact: ['Tribe', 'Family name of mother', 'Dependents', 'Dependants', 'Religion/Sect'] },
  ),
  onlyThere(
    'gulf-family-arabic',
    [
      'الاسم الرباعي',
      'رقم دفتر العائلة',
      'سجل الأسرة',
      'عدد المرافقين',
      'جنسية الزوج',
      'جنسية الزوجة',
    ],
    ['المذهب', 'الطائفة', 'المرافقون', 'سجل الأسرة'],
  ),
];

/** All of them, for a pack's `sensitiveQuestions`. */
export const GULF_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  ...GULF_STATUS_QUESTIONS,
  ...GULF_ARABIC_STATUS_QUESTIONS,
  ...GULF_FAMILY_QUESTIONS,
];
