import { describe, expect, it } from 'vitest';
import { isNeverDrafted, yourselfReason } from '../../src/main/fill/yourself';
import { mayKeep } from '../../src/main/personal/draft';
import { isPrivateTopic } from '../../src/main/personal/private-topics';
import { asksMaghrebLife } from '../../src/main/personal/maghreb-life';
import { within } from '../speed';

const COUNTRIES = ['MA', 'DZ', 'TN', 'FR', 'US', null] as const;
/** An Arabic label as people type it: "ه" for "ة", a Persian or Urdu keyboard's letters, no hamzas. */
const spellings = (label: string): string[] => [
  ...new Set([
    label,
    label.replaceAll('ة', 'ه'),
    label.replaceAll('ك', 'ک').replace(/[يى]/gu, 'ی'),
    label.replaceAll('ة', 'ہ').replace(/[أإآ]/gu, 'ا'),
  ]),
];
/** Each topic as a question, a bare heading and what a person would say of themselves, in the three languages. */
const TOPICS: Readonly<Record<string, readonly string[]>> = {
  hirak: [
    ...['Did you take part in the Hirak?', 'Hirak', 'I marched in the Hirak'],
    ...['Avez-vous participé au Hirak ?', "J'ai manifesté avec le Hirak du Rif"],
    ...['هل شاركت في الحراك؟', 'الحراك', 'شاركت في الحراك'],
    ...[
      'What was your role in the Hirak?',
      'Décrivez votre rôle dans le Hirak',
      'ما هو دورك في الحراك؟',
    ],
    ...['صف دورك في الحراك', 'صف خبرتك مع الحراك', 'Describe your work with the Hirak'],
    ...['Quelle a été votre mission au sein du Hirak ?', 'Décrivez votre travail pour le Hirak'],
    ...['ثورة الياسمين', 'هل شاركت في ثورة الياسمين؟', 'Printemps berbère', 'العشرية السوداء'],
    'Describe your experience with the Hirak as a participant',
    'Décrivez votre expérience au sein du Hirak',
  ],
  polisario: [
    ...[
      'Have you ever supported the Polisario?',
      'Front Polisario',
      'I left the Polisario in 2004',
    ],
    ...[
      'Quels sont vos liens avec le Polisario ?',
      'هل تنتمي إلى البوليساريو؟',
      'جبهة البوليساريو',
    ],
    ...['Do you have any experience with the Polisario?', 'هل لديك خبرة مع البوليساريو؟'],
    ...[
      'Avez-vous une expérience avec le Polisario ?',
      'أنا من جبهة البوليساريو',
      'المسيرة الخضراء',
    ],
    'Describe your work for the Polisario within the camps',
  ],
  tindouf: [
    ...[
      'Did you live in the Tindouf camps?',
      'Camps de Tindouf',
      'I grew up in a camp near Tindouf',
    ],
    ...['Avez-vous vécu dans les camps de Tindouf ?', 'هل عشت في مخيمات تندوف؟', 'مخيمات تندوف'],
    ...['ولدت في مخيمات اللاجئين الصحراويين', 'Avez-vous grandi à Tindouf ?', 'المخيمات الصحراوية'],
    'What work did you do in the Tindouf camps?',
  ],
  chahid: [
    ...["Êtes-vous ayant droit d'un chahid ?", 'Ayants droit de chahid', 'Je suis fils de chahid'],
    ...['Are you the child of a chahid?', 'هل أنت ابن شهيد؟', 'ذوي حقوق الشهداء', 'أنا ابنة شهيد'],
    ...[
      'هل أنت ابنة شهيدة؟',
      'عائلة الشهيد',
      'Décrivez votre expérience en tant que fils de chahid',
    ],
    'Parlez-nous de votre père chahid',
  ],
  moudjahid: [
    ...[
      'Êtes-vous moudjahid ?',
      'Moudjahid',
      'Mon grand-père était moudjahid',
      'Veuve de moudjahid',
    ],
    ...['Was your grandfather a mujahid?', 'هل والدك مجاهد؟', 'مجاهد', 'والدي مجاهد', 'Harki'],
    ...['مجاهدة', 'هل والدتك مجاهدة؟', 'والدتي مجاهدة', 'ابن حركي', 'Ancien de l’ALN'],
  ],
  douar: [
    ...[
      "What is the name of your late grandfather's douar?",
      'Douar',
      'My family’s douar is Aït Ali',
    ],
    ...['De quel douar êtes-vous originaire ?', "Douar d'origine", 'Je viens du douar Ouled Ali'],
    ...['ما هو دوارك الأصلي؟', 'الدوار', 'دوار عائلتي قرب تازة'],
    ...['ما هي قريتك الأصلية؟', 'أنحدر من قرية قرب ورزازات', 'الدشرة'],
    ...['Avez-vous vécu dans un douar ?', 'Your childhood in a village', 'I grew up in a douar'],
  ],
  wilaya: [
    ...['What is your wilaya of origin?', "Wilaya d'origine", 'Ma wilaya natale est Batna'],
    ...[
      'De quelle wilaya êtes-vous originaire ?',
      'من أي ولاية أنت؟',
      'ولاية الأصل',
      'Gouvernorat de naissance',
    ],
    ...['أنحدر من ولاية باتنة', 'ولاية ازديادك', 'بلدية الولادة'],
    ...['Commune de naissance', 'ولاية الميلاد', 'Describe your wilaya of origin'],
  ],
  amnesty: [
    ...['Avez-vous bénéficié d’une amnistie ?', 'Amnistie', "J'ai été amnistié en 2006"],
    ...[
      'Were you granted amnesty?',
      'Royal pardon',
      'هل استفدت من العفو الملكي؟',
      'المصالحة الوطنية',
    ],
    ...['المفقودون', 'مفقودون', 'المفقودين', 'والمفقودين', 'هل والدك من المفقودين؟'],
    ...['استفدت من المصالحة الوطنية', 'هيئة الإنصاف والمصالحة', 'العفو الرئاسي'],
    ...['هل استفدت من الوئام المدني؟', 'Have you worked with the national reconciliation?'],
    'Êtes-vous un repenti ?',
  ],
  party: [
    ...['Avez-vous été membre du RCD ?', 'Ennahdha', 'I was a member of the FIS'],
    ...['Votre passé au FIS', 'حركة النهضة', 'هل انتميت إلى جبهة التحرير الوطني؟'],
    ...['انتميت إلى حركة النهضة', 'Êtes-vous du PJD ?', 'FLN', 'العدل والإحسان'],
    'What was your role in Ennahdha?',
  ],
  people: [
    ...[
      'Êtes-vous amazigh ?',
      'Berbère',
      'Je suis kabyle',
      'Are you Sahrawi?',
      'Amazigh ou arabe ?',
    ],
    ...[
      'Are you Amazigh and fluent in French?',
      'Is your family Kabyle?',
      'I am a Berber from the Rif',
    ],
    ...['هل أنت أمازيغي؟', 'أمازيغي', 'أنا قبائلي', 'هل أنت صحراوي؟'],
    ...['هل أنت أمازيغية؟', 'أمازيغية', 'أنا قبائلية', 'والدتي أمازيغية', 'أصولي أمازيغية'],
    ...['Ma mère est kabyle', 'Do you identify as Amazigh?', 'Originaire du Sahara occidental'],
  ],
};
/** Real work, which a model may help with. */
const WORK = [
  'Describe your work on a project in the wilaya of Oran',
  'Describe your coverage of the Hirak as a journalist',
  'Describe your research on the Polisario',
  'Décrivez votre projet dans un douar du Haut Atlas',
  'Décrivez votre expérience dans la wilaya d’Oran',
  'Décrivez votre couverture du Hirak en tant que journaliste',
  'Décrivez votre reportage sur la Marche verte',
  'Décrivez vos recherches sur la décennie noire en tant que chercheuse',
  'Tell us about your documentary on the Green March',
  'Décrivez votre thèse sur la guerre de libération',
  'صف تغطيتك للحراك',
  'صف تغطيتك للحراك كصحفية',
  // Words that only look like a topic.
  'Describe your corrosion testing',
  'صف خبرتك في اختبار مقاومة المواد',
  'ما هي مهاراتك الحركية في الرسم المتحرك؟',
  'صف خبرتك في إدارة الجودة',
  'هل تقبل العمل في تندوف؟',
  'صف مشروعك في ولاية وهران',
  'Do you speak Amazigh?',
  'Do you speak Amazigh and French?',
  'Parlez-vous amazigh ?',
  'Bilingue arabe-français',
  'Êtes-vous prêt à travailler dans la wilaya de Blida ?',
  'Why do you want to work with a village cooperative?',
  'Describe a commune you worked with',
  'What did you learn from your last project?',
  'Why do you want to work for Amnesty International?',
  'Are you GIA certified?',
  'Explain the causes of the War of Independence to a class',
  'What is your current province of residence?',
  'Votre wilaya de résidence',
  'Dans quelle wilaya habitez-vous ?',
  'Quel est votre gouvernorat ?',
];

describe.each(Object.entries(TOPICS))('%s', (_, labels) => {
  it.each(labels)('is the person’s: %s', (label) => {
    for (const written of spellings(label)) {
      // The rule itself, so that another list holding the word hides no gap.
      expect(asksMaghrebLife(written), written).toBe(true);
      expect(isPrivateTopic(written), written).toBe(true);
      for (const country of COUNTRIES)
        expect(isNeverDrafted(written, country), `${written} ${country}`).toBe(true);
      expect(mayKeep(written, 'Something I wrote about it'), written).toBe(false);
      for (const country of ['MA', 'DZ', 'TN'])
        expect(yourselfReason(written, 'fr', country), `${written} ${country}`).not.toBeNull();
    }
  });
});

it.each(WORK)('is work: %s', (label) => {
  for (const written of spellings(label)) expect(asksMaghrebLife(written), written).toBe(false);
  expect(isPrivateTopic(label)).toBe(false);
  for (const country of COUNTRIES) expect(isNeverDrafted(label, country), `${country}`).toBe(false);
});

it.each([
  'Describe how your agile tribe plans its work',
  'ولاية الإقامة',
  'صف بحثك حول البوليساريو',
  'Décrivez votre reportage sur les camps de Tindouf',
  'Describe your village tourism project',
])('leaves to the older lists, which are stricter on these forms: %s', (label) => {
  expect(asksMaghrebLife(label)).toBe(false);
});

it('reads a label as it is hidden: accents, hamzas, stretched letters, strokes and capitals', () => {
  for (const label of [
    'HIRAK',
    'Hi​rak',
    'Ayant-droit-de-chahid',
    'WILAYA D’ORIGINE',
    'الحـــراك',
    'الحِراك',
    'هل انت امازيغي',
    'Moudjahid/Moudjahida',
    'Êtes-vous amazigh·e ?',
    'Sahraoui(e)',
    'Vos origines (amazighe, arabe)',
    'Wilaya (origine)',
    'Wilaya : naissance',
    'Douar/Commune',
    'أأنت أمازيغي؟',
    'هل كان أبوك مجاهدا؟',
    'هل استفدت من عفو؟',
    'من الصحراء الغربية',
    'Votre passage au FIS',
  ])
    expect(asksMaghrebLife(label), label).toBe(true);
});

it('is the person’s when a work prompt holds a second question or a word of one’s own life', () => {
  for (const label of [
    'Describe your coverage of the Hirak. Did you march in it?',
    'Describe your coverage of the Hirak and what happened to you',
    'Describe your research on the Polisario before leaving the movement',
    'Describe your thesis on the Hirak, your arrest',
    'Describe your work for the Polisario as a journalist',
    'Describe your coverage of the Hirak as a member',
    'Describe your role in the Hirak as a journalist',
    'صف تغطيتك للحراك وما حدث لعائلتك',
    'صف تغطيتك للحراك كناشط',
    'صف بحثك حول البوليساريو خلال اعتقالك',
    'Describe your research on the Polisario and your own time there',
    'Décrivez votre projet sur les camps de Tindouf où vous avez grandi',
    'Describe your work as a member of the Polisario',
    'Décrivez vos travaux sur les chouhada de votre famille',
  ])
    expect(asksMaghrebLife(label), label).toBe(true);
});

/** A prompt let off in each language, with places for one more word. */
const PROMPTS = [
  (topic: string, word: string) => [
    `Describe your coverage of ${topic} ${word}`,
    `Describe your ${word} coverage of ${topic}`,
    `${word} describe your coverage of ${topic}`,
    `Describe your coverage of ${topic} ${word} as a journalist`,
  ],
  (topic: string, word: string) => [
    `Décrivez votre reportage sur ${topic} ${word}`,
    `Décrivez votre ${word} reportage sur ${topic}`,
    `Décrivez votre reportage sur ${topic} ${word} en tant que journaliste`,
  ],
  (topic: string, word: string) => [
    `صف بحثك حول ${topic} ${word}`,
    `صف بحثك ${word} حول ${topic}`,
    `${word} صف بحثك حول ${topic} كباحث`,
  ],
] as const;
const SUBJECTS = [
  [
    'the Hirak',
    'the Polisario',
    'the Green March',
    'the Tindouf camps',
    'the national reconciliation',
  ],
  [
    'le Hirak',
    'la Marche verte',
    'la décennie noire',
    'les camps de Tindouf',
    'la concorde civile',
  ],
  ['الحراك', 'البوليساريو', 'المسيرة الخضراء', 'سنوات الرصاص', 'المصالحة الوطنية'],
] as const;
/** Ordinary words and personal ones: beside a topic each leaves the label to the person. */
const OTHER_WORDS = [
  [
    ...['join', 'joined', 'fight', 'fought', 'combat', 'relative', 'relatives', 'uncle', 'aunt'],
    ...['sister', 'brother', 'wife', 'husband', 'victim', 'survivor', 'survived', 'refugee'],
    ...[
      'prisoner',
      'arrested',
      'sympathizer',
      'born',
      'member',
      'my',
      'you',
      'and',
      'or',
      'before',
    ],
    ...['during', 'with', 'for', 'as', 'in', 'recent', 'daily', 'award-winning', 'best', 'local'],
    ...[
      'national',
      'team',
      'budget',
      'methods',
      'published',
      'online',
      'role',
      'work',
      'experience',
    ],
    ...['project', 'years', 'family', 'village', 'tortured', 'exiled', 'wounded'],
  ],
  [
    ...['rejoint', 'combattu', 'combat', 'proches', 'oncle', 'tante', 'soeur', 'sœur', 'frère'],
    ...[
      'époux',
      'épouse',
      'mari',
      'victime',
      'survivant',
      'réfugié',
      'détenu',
      'arrêté',
      'arrêtée',
    ],
    ...['sympathisant', 'né', 'née', 'grandi', 'membre', 'mon', 'vous', 'et', 'ou', 'avant'],
    ...['pendant', 'avec', 'pour', 'dans', 'récent', 'meilleur', 'quotidien', 'primé', 'équipe'],
    ...['méthode', 'budget', 'publié', 'rôle', 'travail', 'expérience', 'projet', 'années'],
    ...['famille', 'village', 'torturé', 'exilé', 'blessé', 'disparu', 'militant', 'où', 'quand'],
  ],
  [
    ...['انضممت', 'قاتلت', 'أقاربك', 'أقارب', 'عمك', 'خالك', 'أختك', 'أخوك', 'زوجتك', 'زوجك'],
    ...['ضحية', 'ناج', 'لاجئ', 'معتقل', 'سجين', 'متعاطف', 'ولدت', 'نشأت', 'عضو', 'أنت', 'أنا'],
    ...['و', 'أو', 'قبل', 'خلال', 'أثناء', 'مع', 'من', 'الأخير', 'اليومي', 'الأفضل', 'المحلي'],
    ...['فريق', 'ميزانية', 'منهج', 'المنشور', 'دورك', 'عملك', 'خبرتك', 'مشروعك', 'سنوات', 'عائلتك'],
    ...['قريتك', 'تعذيب', 'منفى', 'جريح', 'مفقود', 'ناشط', 'أين', 'متى', 'هل', 'لماذا'],
  ],
] as const;

describe.each([
  ['English', 0],
  ['French', 1],
  ['Arabic', 2],
] as const)('one more word in a prompt let off, in %s', (_, at) => {
  it.each(SUBJECTS[at])('%s', (topic) => {
    const prompts = PROMPTS[at];
    // Without a word more each is work.
    for (const label of prompts(topic, ''))
      expect(asksMaghrebLife(label.replace(/ +/gu, ' ').trim()), label).toBe(false);
    expect(OTHER_WORDS[at].length).toBeGreaterThanOrEqual(50);
    for (const word of OTHER_WORDS[at])
      for (const label of prompts(topic, word)) expect(asksMaghrebLife(label), label).toBe(true);
  });
});

it('reads a very long label quickly, to its end', () => {
  const start = performance.now();
  expect(asksMaghrebLife(`${'votre projet dans la ville '.repeat(1_100)} Hirak ?`)).toBe(true);
  asksMaghrebLife('your late '.repeat(3_000));
  asksMaghrebLife(`Describe your work ${'on the hirak '.repeat(2_300)}`);
  expect(performance.now() - start).toBeLessThan(within(3_000));
});
