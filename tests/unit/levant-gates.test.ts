import { describe, expect, it } from 'vitest';
import {
  BUILT_BY_LEVANT,
  COUNTRY_PACKS,
  LEVANT_ENTRIES,
  type CountryCode,
} from '@shared/countries';
import {
  GULF,
  isArabEntry,
  isGulfEntry,
  isLevantEntry,
  isNeverDrafted,
  yourselfReason,
} from '../../src/main/fill/yourself';

/**
 * The packs `levant` builds hold each other's personal questions, so every rule on keeping, reusing and drafting an
 * answer must know them all. A new country is covered by being built that way: these tests fail when one isn't.
 */
const EVERYWHERE_ELSE = new Set(
  Object.values(COUNTRY_PACKS)
    .filter(({ code }) => !BUILT_BY_LEVANT.has(code))
    .flatMap(({ sensitiveQuestions, idFields }) => [...sensitiveQuestions, ...idFields])
    .map(({ id }) => id),
);

it('the packs that hold these questions are the ones built so', () => {
  const holding = Object.values(COUNTRY_PACKS)
    .filter(({ sensitiveQuestions }) =>
      sensitiveQuestions.some(({ id }) => id === 'jo-ps-lb-registered'),
    )
    .map(({ code }) => code);
  expect(holding.sort()).toEqual([...BUILT_BY_LEVANT].sort());
  expect(holding).toEqual(
    expect.arrayContaining(['DZ', 'IQ', 'JO', 'LB', 'LY', 'MA', 'MR', 'PS', 'SO', 'SY', 'TN']),
  );
});

describe.each([...BUILT_BY_LEVANT])('%s', (code) => {
  const { sensitiveQuestions, idFields } = COUNTRY_PACKS[code]!;
  const own = (entries: typeof idFields) => entries.filter(({ id }) => !EVERYWHERE_ELSE.has(id));

  it('is read with the shared rules for one’s own life', () => {
    expect(GULF.has(code)).toBe(true);
    // Held by no pack: only the rule for all of these countries knows it (`personal/levant-life.ts`).
    const label = 'Did your family have to flee?';
    expect(yourselfReason(label, 'en', code)).toBe('sensitive');
    expect(yourselfReason(label, 'en', 'FR')).toBeNull();
  });

  it('has every entry of its own in every rule', () => {
    const questions = own(sensitiveQuestions).map(({ id }) => id);
    expect(questions.length).toBeGreaterThan(5);
    expect(questions.filter((id) => !LEVANT_ENTRIES.has(id) || !isArabEntry(id))).toEqual([]);
    expect(questions.filter((id) => !isGulfEntry(id) && !id.includes('asked-outright'))).toEqual(
      [],
    );
    // Iraq's and Syria's were written before this rule and tell a life's words apart themselves.
    expect(questions.filter((id) => !isLevantEntry(id) && !/^(?:iraqi|syrian)-/.test(id))).toEqual(
      [],
    );
    const numbers = own(idFields).map(({ id }) => id);
    expect(numbers.filter((id) => !LEVANT_ENTRIES.has(id))).toEqual([]);
    // The name of a number is never let off as work.
    expect(numbers.filter((id) => id.includes('-num') && isGulfEntry(id))).toEqual([]);
  });
});

it('a pack’s own questions are never drafted, whatever the job’s country', () => {
  for (const country of [...BUILT_BY_LEVANT, 'US', 'FR', null] as const)
    for (const label of [
      'What is your clan?',
      'Are you Moroccan?',
      'Êtes-vous kabyle ?',
      'Are you Somali?',
      'Votre tribu',
      'Are you a refugee?',
    ])
      expect(isNeverDrafted(label, country), `${label} ${country}`).toBe(true);
});

it('a language is let off only as a whole phrase, never the nationality or the people beside it', () => {
  for (const label of [
    'Are you Moroccan and over 18?',
    'Are you Moroccan and fluent in French?',
    'Are you Amazigh and which tribe are you from?',
    'Are you Amazigh?',
    'Are you fluent in Moroccan Arabic and are you Moroccan?',
  ])
    expect(yourselfReason(label, 'en', 'MA'), label).toBe('sensitive');
  for (const label of [
    'Are you fluent in Moroccan Arabic?',
    'Do you speak Amazigh?',
    'Do you speak Amazigh and Arabic?',
    'Written and spoken Arabic and French',
  ])
    expect(yourselfReason(label, 'en', 'MA'), label).toBeNull();
});

const PEOPLE_OR_LANGUAGE = {
  person: {
    en: [
      ...['Are you Somali and over 18?', 'Are you Somali and which clan are you from?'],
      ...['Are you Somali and Italian?', 'Are you Somali?', 'Are you Somali and English?'],
      ...['Are you Somali and English-speaking?', 'Somali and Arabic?', 'Somali and English'],
      ...['Are you English and Somali?', 'Are you fluent in Somali and are you Somali?'],
      ...['Somali', 'Are you Arab?', 'Are you Arab and Amazigh?', 'Are you Tuareg or Tebu?'],
      ...['Arab', 'Amazigh', 'Tebu', 'Tuareg', 'Arab / Amazigh', 'Tuareg or Tebu?', 'Wolof'],
      ...['Are you Wolof and French?', 'Are you Pulaar?', 'Are you Soninke and Arab?'],
    ],
    fr: [
      ...['Êtes-vous arabe et français ?', 'Êtes-vous wolof ?', 'Êtes-vous pulaar et arabe ?'],
      ...['Êtes-vous soninké ?', 'Êtes-vous hassanophone ?'],
      ...['Wolof', 'Pulaar', 'Soninké', 'Arabe / Pulaar', 'Pulaar, Soninké ou Wolof', 'Peul'],
      ...['Wolof et français', 'Langue maternelle', 'Votre langue maternelle'],
    ],
    ar: [
      'عربي',
      'أمازيغي',
      'عربي وأمازيغي',
      'طارقي أو تباوي',
      'ولوفي',
      'هل أنت عربي؟',
      'هل أنت أمازيغي وعربي؟',
      'هل أنت صومالي وعربي؟',
      'هل أنت طارقي؟',
    ],
  },
  language: {
    en: [
      ...['Are you fluent in Somali and English?', 'Do you speak Somali?', 'Do you speak Arabic?'],
      ...['Do you speak Somali and Arabic?', 'Written and spoken Somali and Swahili'],
      ...['Somali and English language skills', 'Are you a Somali speaker?', 'Do you speak Wolof?'],
      ...['Are you fluent in Pulaar and Soninke?', 'Do you speak Tamazight and Arabic?'],
      ...['Arabic', 'Arabic and English', 'Level of Somali', 'Fluent in English and Somali'],
    ],
    fr: [
      ...['Parlez-vous arabe et wolof ?', 'Parlez-vous le hassaniya ?', 'Maîtrise du pulaar'],
      ...['Parlez-vous couramment le soninké et le français ?', 'Langues : arabe, français, wolof'],
      ...['Niveau en pulaar', 'Arabe et français (lu, écrit, parlé)'],
    ],
    ar: [
      'هل تتحدث الصومالية والعربية؟',
      'هل تتقن اللغة العربية؟',
      'مستوى اللغة الأمازيغية',
      'العربية',
      'الصومالية والعربية',
    ],
  },
} as const;
const formsIn = { en: ['LY', 'SO'], fr: ['MR'], ar: ['LY', 'MR', 'SO'] } as const;

it('a word for a people and a language is let off only in a phrase on the language', () => {
  const left = (kind: 'person' | 'language') =>
    (['en', 'fr', 'ar'] as const).flatMap((language) =>
      PEOPLE_OR_LANGUAGE[kind][language].flatMap((label) =>
        (formsIn[language] as readonly CountryCode[])
          // "Somali" is a citizenship on Somalia's forms only.
          .filter((code) => code === 'SO' || !/somali|صومالي/iu.test(label))
          .filter(
            (code) => (yourselfReason(label, language, code) === null) === (kind === 'person'),
          )
          .map((code) => `${code}: ${label}`),
      ),
    );
  expect(left('person')).toEqual([]);
  expect(left('language')).toEqual([]);
});
