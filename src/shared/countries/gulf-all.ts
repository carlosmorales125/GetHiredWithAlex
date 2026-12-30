import { AE_QA_ARABIC_QUESTIONS, AE_QA_ENGLISH_QUESTIONS } from './ar-ae-qa';
import { KW_BH_OM_ARABIC_QUESTIONS, KW_BH_OM_QUESTIONS } from './ar-kw-bh-om';
import { SAUDI_YEMENI_ARABIC_QUESTIONS, SAUDI_YEMENI_QUESTIONS } from './ar-sa-ye';
import { GULF_QUESTIONS } from './gulf';
import { ABROAD } from './gulf-work';
import { onlyThere } from './arabic';
import { joinLabels } from './es-questions';
import { only } from './southern-africa';
import type { CountryPack } from './schema';

type Questions = CountryPack['sensitiveQuestions'];

/** Said in a clear question to the person, in every country: never kept for another form, never drafted. */
const FAITH_AND_FAMILY: Questions = [
  only('gulf-own-faith-and-family', [
    ...[
      'Imam do you follow',
      'Attend mosque',
      'Attend a mosque',
      'Cover your hair',
      'Cover your head',
      'While fasting',
    ],
    ...['Convert to Islam', 'Converted to Islam', 'Revert to Islam'],
    ...['Planning to have a baby', 'Planning to have children', 'Plan to have children'],
    ...['Affiliated with the Houthis', 'Support the Houthis', 'Ansar Allah', 'Islah party'],
    ...[
      'Belong to any political',
      'Belong to a political',
      'Army or militia',
      'Served in a militia',
    ],
    ...['Served in any army', 'From the north or the south', 'From the south or the north'],
    ...['Central System for illegal residents', 'Central Agency for illegal residents'],
    ...['Who is sponsoring you', 'Sponsoring your stay', 'Sponsoring your visa'],
    ...[
      'Were you naturalised',
      'Were you naturalized',
      'Are you naturalised',
      'Are you naturalized',
    ],
  ]),
  onlyThere(
    'gulf-own-faith-and-family',
    [
      ...['تم ترحيلك', 'سبق ترحيلك', 'سبق القبض عليك', 'قضايا في المحاكم', 'بلاغ في الشرطة'],
      ...['شيكات مرتجعة', 'عليك ديون', 'من يكفلك', 'صاحب العمل على التنازل'],
      ...['ولي أمرك', 'لولي أمرك', 'موافقة ولي أمرك', 'تخططين للإنجاب', 'تخططين للحمل'],
      ...['من أين أصولك', 'أصولك', 'من أي عائلة أنت', 'من القبائل', 'من الأشراف', 'لغتك الأم'],
      ...['لون بشرتك', 'هل أنت مجنس', 'هل أنتِ مجنسة', 'هل أنت مجنسة'],
      ...['ذوي الهمم', 'كرسيا متحركا', 'كرسي متحرك', 'أصبت بأمراض', 'تتناول أدوية', 'كم طولك'],
      ...['كم وزنك', 'طولك ووزنك', 'خدمت في الجيش', 'شاركت في الحرب', 'شاركت في القتال'],
      ...['عن عائلتك', 'عن أسرتك'],
    ],
    [],
  ),
];
/** The same words may be about work elsewhere ("a user you banned"): on forms of the seven only. */
const ASKED_THERE: Questions = [
  only('gulf-asked-there', [
    ...[
      'Absconded',
      'Absconding',
      'Are you banned',
      'Been banned',
      'Been blacklisted',
      'Blacklisted',
    ],
    ...[
      'Give you a NOC',
      'Give you an NOC',
      'Bounced cheque',
      'Bounced check',
      'Legal cases',
      'Without a ban',
      'Registered with the police',
      'Immigration history',
      'Fined by immigration',
    ],
    ...['Freelance permit', 'Freelance visa', 'On a visit', 'Last enter', 'Last entered'],
    ...['Family in', 'Are you expecting', 'Use a wheelchair', 'Hepatitis', 'Tested positive'],
    ...[
      'Pass the medical',
      'Medical test',
      'How tall',
      'How much do you weigh',
      'Your mother tongue',
    ],
  ]),
];

/**
 * The personal questions of Saudi Arabia, Yemen, the United Arab Emirates, Qatar, Kuwait, Bahrain and Oman, whichever of
 * the three groups' lists hold them: a wording left to the person in one is left to them in all seven, and a phrase that
 * can only be work in one is work in all.
 */
const ALL: Questions = [
  ...GULF_QUESTIONS,
  ...KW_BH_OM_QUESTIONS,
  ...AE_QA_ENGLISH_QUESTIONS,
  ...SAUDI_YEMENI_QUESTIONS,
  ...KW_BH_OM_ARABIC_QUESTIONS,
  ...AE_QA_ARABIC_QUESTIONS,
  ...SAUDI_YEMENI_ARABIC_QUESTIONS,
  ...joinLabels(...FAITH_AND_FAMILY.map((entry) => [entry])),
  ...ASKED_THERE,
];
/**
 * Phrases that count only in the entry that lists them. In another they could take out the very words that ask of
 * the person: "Who will sponsor you?", "UAE national or resident", "المطلق" (absolute, or the divorced man).
 */
const OWN_ENTRY_ONLY =
  /(?<!\p{L})(?:you|your|us|or|and|with|a|an|the|hold|have|sponsor\p{L}*|family|visa sponsored|origin of|loans?)(?!\p{L})|\/|المطلق|مسلم للعمل|طائفة/iu;
const AT_WORK = (language: 'en' | 'ar') => [
  ...new Set([
    ...ALL.flatMap(({ except }) => except?.[language] ?? []).filter(
      (phrase) => !OWN_ENTRY_ONLY.test(phrase),
    ),
    ...(language === 'en' ? ABROAD : []),
  ]),
];
const SHARED = { en: AT_WORK('en'), ar: AT_WORK('ar') };
const GULF_ID = /^(?:gulf|kw-bh-om|ae-qa|saudi-yemeni|jo-ps-lb)-/;
/** An entry's own phrases with the shared ones, the longest first: each is taken out in turn. */
const withShared = (own: readonly string[] | undefined, language: 'en' | 'ar'): string[] =>
  [...new Set([...(own ?? []), ...SHARED[language]])].sort(
    (one, other) => other.length - one.length,
  );

/** A pack's own questions with those of the other six. */
export const acrossTheGulf = (own: Questions): Questions => {
  const held = new Set(own.map(({ id }) => id));
  return [...own, ...ALL.filter(({ id }) => !held.has(id))].map((entry) =>
    GULF_ID.test(entry.id)
      ? {
          ...entry,
          except: {
            ...((entry.labels.en || entry.exact?.en) && { en: withShared(entry.except?.en, 'en') }),
            ...((entry.labels.ar || entry.exact?.ar) && { ar: withShared(entry.except?.ar, 'ar') }),
          },
        }
      : entry,
  );
};

/** The entries that name a number or a paper outright: "Unified number", "Your QID", الهوية الرقمية. */
const NAMES_A_NUMBER = /-(?:number-names|number-names-arabic|numbers-arabic)$/;
/**
 * A pack with the number names of the other six: people there often hold papers of two of them. The bare names of
 * funds and offices ("GOSI", "CPR") still count only on their own country's forms.
 */
export const withGulfNumbers = (pack: CountryPack, others: readonly CountryPack[]): CountryPack => {
  const held = new Set(pack.idFields.map(({ id }) => id));
  const more = others.flatMap(({ idFields }) =>
    idFields.filter(({ id }) => NAMES_A_NUMBER.test(id) && !held.has(id)),
  );
  return { ...pack, idFields: [...pack.idFields, ...more] };
};

/** Iraq's to Lebanon's entries on the person. Not a nationality, bare words ("Page", "Camp"), or Lebanon's French ones. */
const ON_THE_PERSON = /^(?:iraqi-syrian|jo-ps-lb)-(?!.*(?:words|community|citizenship|french))/;
/** Where a family is registered in one country, the block of a home's address in Iraq. */
const AN_ADDRESS: ReadonlySet<string> = new Set(['المحلة']);
/** A pack with the questions on the person of the other packs of Iraq, Syria, Jordan, Palestine and Lebanon. */
export const withLevantQuestions = (
  pack: CountryPack,
  others: readonly CountryPack[],
): CountryPack => {
  const held = new Set(pack.sensitiveQuestions.map(({ id }) => id));
  const more = others
    .flatMap(({ sensitiveQuestions }) =>
      sensitiveQuestions.filter(
        ({ id }) => ON_THE_PERSON.test(id) && !held.has(id) && held.add(id),
      ),
    )
    .map((entry) => ({
      ...entry,
      ...(entry.exact?.ar && {
        exact: { ...entry.exact, ar: entry.exact.ar.filter((word) => !AN_ADDRESS.has(word)) },
      }),
      except: { ...entry.except, en: [...(entry.except?.en ?? []), 'kurdish speaker'] },
    }));
  return { ...pack, sensitiveQuestions: [...pack.sensitiveQuestions, ...more] };
};
