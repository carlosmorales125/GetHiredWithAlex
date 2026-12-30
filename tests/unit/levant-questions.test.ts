import { isPrivateTopic } from '../../src/main/personal/private-topics';
import { describe, expect, it } from 'vitest';
import type { CountryCode } from '../../src/shared/countries';
import { labelLanguage, isNeverDrafted, yourselfReason } from '../../src/main/fill/yourself';
import { draftRefusal, mayKeep } from '../../src/main/personal/draft';
import { within } from '../speed';

/**
 * The words Iraq's to Lebanon's forms brought, on both sides: asked of the person, no model drafts them on any form;
 * in a question about work, a product or a study, they are ordinary ones. The sentences were written before the lists
 * were changed for them. No speaker of Arabic or French checked them.
 */
const FIVE = ['IQ', 'SY', 'JO', 'PS', 'LB'] as const;
const ELSEWHERE = ['US', 'CA', 'FR', 'EG', null] as const;

/** Never drafted, and no answer is kept for another form. */
const PERSONAL = {
  'refugees, displacement and war': [
    // The review's.
    ...['Do you receive UNRWA assistance?', 'When did you flee your home?'],
    ...['Have you been forced to leave your home?', 'Did your house get destroyed in the war?'],
    ...['Are you a war survivor?', 'Are you a victim of the Beirut port explosion?'],
    ...['Do you live in Area C?', 'Are you a child of Gaza?', 'Are you a 1948 or 1967 refugee?'],
    ...['Do you live inside or outside a refugee camp?', 'هل أصبت في الحرب؟'],
    ...['Are you a Palestine refugee from Syria (PRS)?', 'هل أنت من ضحايا الأنفال؟'],
    ...['هل تعرض منزلك للقصف؟', 'هل تملك كرت مؤن؟', "Êtes-vous inscrit à l'UNRWA ?"],
    ...['De quel village êtes-vous originaire ?', "Êtes-vous d'origine palestinienne ?"],
    'Avez-vous perdu un proche pendant la guerre ?',
    "Avez-vous été victime de l'explosion du port ?",
    // Written for this test.
    ...['Why did you flee your country?', 'Did you have to flee Syria?', 'Do you get UNRWA aid?'],
    ...['Were you forced to flee your village?', 'Was your home destroyed or damaged?'],
    ...['Did you survive the war?', 'Were you a victim of the Halabja chemical attack?'],
    ...['Is your family from a refugee camp?', 'What is your original village?', 'Your roots'],
    ...['What are your roots?', 'Your original nationality', 'Where are your roots?'],
    ...['What camp do you live in?', 'Which camp were you born in?', 'Camp name'],
    ...['هل دمر بيتك في الحرب؟', 'هل اضطررت إلى ترك منزلك؟', 'هل أنت ناج من الحرب؟'],
    ...['ما مدينتك الأصلية؟', 'المدينة الأصلية', 'هل تستلم مساعدات من الأونروا؟'],
    ...['Avez-vous fui votre pays ?', 'Votre maison a-t-elle été détruite pendant la guerre ?'],
    ...['Dans quel camp habitez-vous ?', 'Quelles sont vos origines ?', 'Vos origines'],
  ],
  'detention, forces and parties': [
    ...['Have you ever been held in an Israeli prison?', 'Were you ever a member of a militia?'],
    ...['Are you a family member of a martyr or a prisoner?', 'Do you support Hezbollah?'],
    ...['Have you served with the Popular Mobilization Forces?'],
    ...['Did you work for the former government?', 'Are you a member of Hamas or Fatah?'],
    ...["Were you a member of Saddam's security services?", 'درجتك الحزبية'],
    ...['Did you live in an area under ISIS control?', 'هل عندك خدمة احتياط؟'],
    ...['Have you had contact with armed groups?', 'هل دفعت البدل العسكري؟'],
    ...['Are you loyal to any party or movement?', 'هل أنت مشمول باجتثاث البعث؟'],
    ...['Do you participate in demonstrations?', 'هل سكنت في مناطق سيطرة داعش؟'],
    ...['Do you have security clearance from the Mukhabarat?', 'هل تؤيد الثورة؟'],
    ...['Have you been arrested by any security agency?', 'Soutenez-vous un parti ?'],
    "Avez-vous des proches dans l'armée ?",
    ...['Do you support any party?', 'Do you support a party?', 'Which faction are you with?'],
    ...['What are your political views?', 'Your political affiliation', 'Your political opinion'],
    ...['Are you affiliated with Hamas?', 'Did you join ISIS?', 'Did any relative join ISIS?'],
    ...['Have you ever belonged to an armed group?', 'Did you serve in a militia?'],
    ...['Did you take part in protests?', 'Were you part of the previous regime?'],
    ...['Were you involved in the conflict?', 'Did you work for the previous regime?'],
    ...['هل أنت عضو في ميليشيا؟', 'هل تؤيد أي حزب؟', 'هل انضممت إلى داعش؟', 'ما حزبك؟'],
    ...['هل تشارك في المظاهرات؟', 'هل عملت في الأمن؟', 'هل عملت في الأمن العسكري؟'],
    ...['Quel parti soutenez-vous ?', 'À quel parti appartenez-vous ?', 'Quel est votre parti ?'],
    ...["Avez-vous été membre d'une milice ?", 'Soutenez-vous le Hezbollah ?'],
    ...['Participez-vous à des manifestations ?'],
  ],
  'faith and the civil register': [
    ...['Which religious community are you registered with?', 'What is your record number?'],
    ...['What is your register number?', 'Your church', 'What is your church?', 'اسم المختار'],
    ...['Which church do you attend?', 'Where are you registered in the civil registry?'],
    ...['Who is your mukhtar?', 'هل أنت مؤمن؟', 'هل أنت عربي أم كردي؟', 'هل أنت عربي؟'],
    ...['ما رقم سجلك؟', 'Quel est votre rite ?', 'Livret de famille'],
    'Dans quelle paroisse êtes-vous inscrit ?',
    'À quelle communauté êtes-vous rattaché ?',
  ],
  'other questions on the person': [
    ...['Do you receive social welfare?', 'Are you on any sanctions list?'],
    ...['Have you ever crossed the border illegally?', 'هل تتقاضى راتب الرعاية الاجتماعية؟'],
    ...['Do you get social protection payments?', 'Are you on a terrorism watch list?'],
    ...['Did you enter the country illegally?', 'هل اسمك على قائمة العقوبات؟'],
    ...['Êtes-vous sur une liste de sanctions ?', 'Avez-vous traversé la frontière illégalement ?'],
  ],
};
/** Never drafted; an answer may be kept, since forms elsewhere ask the same. */
const NOT_DRAFTED = [
  ...['Do you have any chronic disease?', 'Do you have a clean judicial record?'],
  ...['Avez-vous déjà été arrêté ?', 'Qui est votre garant ?', 'Avez-vous une maladie ?'],
  ...["Combien d'enfants avez-vous ?", 'Do you hold a Lebanese residency?'],
  ...['Do you suffer from a chronic illness?', "Quel est le nombre d'enfants que vous avez ?"],
  ...['Souffrez-vous d’une maladie chronique ?', 'Do you have a serious disease?'],
  ...['هل تعاني من مرض مزمن؟', 'Do you hold a Jordanian residence permit?'],
  ...['Have you completed your service?', 'Did you complete your service?', 'Your family'],
  ...['Avez-vous fait votre service national ?', 'Votre famille', 'Do you have an entry permit?'],
];

/** About work: drafted on every form, as in Alex 2.12.0. */
const WORK = [
  // The review's.
  ...['What are your political science research interests?', 'ما المدينة الأصلية للمشروع؟'],
  ...['What inspired your political journalism?', 'Tell us about your political science thesis.'],
  ...['Tell us about your political consulting work.', 'What is your original research about?'],
  ...['What was your original contribution to the project?', 'What was your original career plan?'],
  ...['Tell us your original motivation for applying.', 'Your original idea: what was it?'],
  ...['What are your roots in the industry?', 'What drew you to your church outreach role?'],
  ...['What camp activities have you led?', 'Which camp did you enjoy leading most?'],
  ...['Which camp programs would you improve?', 'Why are you interested in statelessness?'],
  ...['Have you implemented a civil registration system?'],
  ...['Why does good family registry data matter?', 'Which faction of users did you prioritise?'],
  ...['Would you support a party of 200 guests as an event planner?'],
  ...['Do you support any party in mediation or stay neutral?'],
  ...['What did you learn as a detainee rights lawyer?'],
  ...['What was the biggest event as a prisoner officer?'],
  ...['What did you do as an IDP administrator?', 'هل أنت مؤمن بأهمية العمل الجماعي؟'],
  ...['Were you involved in the war crimes documentation project?'],
  ...['Have you taken part in protests coverage?', 'هل أنت مؤمن برسالة المؤسسة؟'],
  ...['Do you have previous regime of care experience?', 'هل عملت في الأمن السيبراني؟'],
  ...['Have you completed your service training?', 'هل عملت في الأمن الصناعي؟'],
  ...['صف خبرتك في مجال الضمان الاجتماعي', 'هل أنت عربي اللسان وتجيد الكتابة؟'],
  ...['Quel parti tirez-vous de vos échecs ?', 'Quel parti pris graphique défendez-vous ?'],
  ...["Quel parti tirez-vous de l'intelligence artificielle ?"],
  ...["Quels sont vos origines d'inspiration ?", 'Parlez-nous de votre exil créatif.'],
  ...['Que pensez-vous du service national universel ?'],
  ...["Quel est l'impact de votre famille de produits ?"],
  ...['Quel camp de vacances avez-vous dirigé ?'],
  ...['Comment organisez-vous la vie dans un camp de jeunes ?'],
  ...['Comment gérez-vous un livret de famille en mairie ?'],
  // Those refused on the five's own forms.
  ...['Describe your experience with UNHCR registration systems.'],
  ...['Do you have experience with mandatory service levels?'],
  ...['Do you have experience with judicial records management?', 'صف خبرتك في السجل المدني'],
  ...['كيف تتعامل مع حالات اللجوء؟', 'كيف تغطي المظاهرات كصحفي؟'],
  ...['ما خبرتك في تدقيق وثيقة السفر؟', 'كيف تعاملت مع طائفة واسعة من العملاء؟'],
  ...['كيف تدير حزب المستخدمين؟'],
  // Written for this test.
  ...['What was your original design for the app?', 'How did your original estimate compare?'],
  ...['What was your political reporting beat?', 'Which political campaigns have you analysed?'],
  ...['What did your church architecture project teach you?', 'What camp counselor skills matter?'],
  ...['What are your roots in open source?', 'What makes a camp kitchen run well?'],
  ...['Do you support a party wall surveyor on site?', 'Which party handles returns in a sale?'],
  ...[
    'What is your experience with civil registration software?',
    'Why do register audits matter?',
  ],
  ...['Have you flown as cabin crew to Damascus?', 'What did you do when the server fled?'],
  ...['How do you report on militias?', 'How would you report on armed groups as a journalist?'],
  ...['Have you worked on sanctions list screening?', 'How do you design a welfare program?'],
  ...['What is your approach to sanctions screening?', 'What would you ask a war survivor?'],
  ...['How would you support war survivors as a counselor?', 'Have you managed event security?'],
  ...['What did you learn from covering demonstrations?', 'How do you run product demonstrations?'],
  ...['Do you participate in product demonstrations?', 'How do you keep a record number unique?'],
  ...['Have you ever had contact with armed response teams at work?'],
  ...['Did you work for the former government agency we replaced as a vendor?'],
  ...['What drew you to chronic disease research?', 'How would you design a clinic in a camp?'],
  ...['كيف تدير المخيمات الصيفية؟', 'ما خبرتك في الأمن الغذائي؟', 'هل عملت في الأمن الغذائي؟'],
  ...['هل أنت مؤمن بالعمل عن بعد؟', 'ما فكرتك الأصلية للمشروع؟', 'كيف تطور المكون البرمجي؟'],
  ...['كيف تكتب تقريرا عن الميليشيات؟', 'ما خبرتك في فحص قوائم العقوبات؟'],
  ...['Quel parti avez-vous tiré de cette expérience ?', 'Quel est votre parti pris créatif ?'],
  ...['Quelles sont les origines de votre projet ?', 'Comment avez-vous géré un camp de base ?'],
  ...['Comment couvrez-vous les manifestations sportives ?'],
  ...['Comment couvrez-vous les groupes armés comme journaliste ?'],
  ...['Were you involved in a conflict with a customer? How did you solve it?'],
  ...['Tell us how you were involved in the conflict between two teams.'],
  ...[
    'Have you taken part in demonstrations of our software?',
    'Tell us about your parish council work.',
  ],
  ...['Have you worked for the former government digital service?'],
  ...['Organisez-vous des manifestations culturelles ?'],
  ...['Quelles maladies professionnelles savez-vous prévenir ?'],
];
/** The same, but the five's own forms leave a permit to the person. */
const WORK_ELSEWHERE = ['What experience do you have with entry permit applications?'];

const language = (label: string, country: CountryCode | null) =>
  labelLanguage(
    label,
    /\p{Script=Arabic}/u.test(label) ? 'ar' : /[éèêàÉÀ]|vous|vos /u.test(label) ? 'fr' : 'en',
    country,
  );

describe.each([...FIVE, ...ELSEWHERE])('on a form in %s', (country) => {
  it.each(Object.entries(PERSONAL))('no model drafts an answer on %s', (_, labels) => {
    expect(labels.filter((label) => !isNeverDrafted(label, country))).toEqual([]);
  });
  it('nor one that may be kept', () => {
    expect(NOT_DRAFTED.filter((label) => !isNeverDrafted(label, country))).toEqual([]);
  });
  it(
    'questions about work are drafted',
    () => {
      expect(WORK.filter((label) => draftRefusal(label, country))).toEqual([]);
      // With no country known, 2.12.0 left "طائفة" (a sect, or a range of clients) to the person already.
      if (country === null) return;
      expect(
        WORK.filter((label) => yourselfReason(label, language(label, country), country)),
      ).toEqual([]);
    },
    within(60_000),
  );
});

it('no answer about the person is kept', () => {
  expect(
    Object.values(PERSONAL)
      .flat()
      .filter((label) => mayKeep(label, 'yes, some text here')),
  ).toEqual([]);
});
it('one that released forms keep still is', () => {
  expect(NOT_DRAFTED.slice(0, 3).filter((label) => !mayKeep(label, 'yes, some text here'))).toEqual(
    [],
  );
});
it.each(ELSEWHERE)('a permit is a matter of work on a form in %s', (country) => {
  expect(WORK_ELSEWHERE.filter((label) => draftRefusal(label, country))).toEqual([]);
});

/** Beside the words that were narrowed: shorter and longer ways of asking the same. */
const ALSO_PERSONAL = [
  ...[
    'Were you involved in a conflict with the law?',
    'Did you take part in demonstrations in 2011?',
  ],
  ...[
    'Were you involved in the conflict between Hamas and Fatah?',
    'Did you work for the former government?',
  ],
  ...['Which camp?', 'Which camp, if any?', 'Which camp / area do you live in?', 'Quel camp ?'],
  ...[
    'Tell us which faction you support',
    'Which faction?',
    'Which church did your parents attend?',
  ],
  ...['Taken part in protests (yes/no)', 'Participation in demonstrations'],
  ...['Were you involved in the war as a fighter?', 'Were you involved in the conflict in Syria?'],
  ...['Civil record: place and number', 'Do you have an entry permit to Israel?'],
  ...['Quel parti ou mouvement soutenez-vous ?', 'Dans quel camp votre famille vit-elle ?'],
  ...['Avez-vous combattu avec un groupe armé ?', 'What was your original family name?'],
  ...['هل عملت في جهاز الأمن؟', 'هل أنت مسجل في الضمان الاجتماعي؟', 'كيف نزحت؟'],
  ...['صف خبرتك في سجون النظام', 'هل أنت مؤمن أو ملحد؟'],
];
it(
  'shorter and longer ways of asking are never drafted or kept',
  () => {
    expect(ALSO_PERSONAL.filter((label) => mayKeep(label, 'yes, some text here'))).toEqual([]);
    for (const country of ['US', 'JO', null] as const)
      expect(ALSO_PERSONAL.filter((label) => !isNeverDrafted(label, country))).toEqual([]);
  },
  within(60_000),
);

it('the full name of Jordan is not a question on the family', () => {
  for (const label of [
    'Are you authorized to work in the Hashemite Kingdom of Jordan?',
    'Are you legally authorized to work in the Hashemite Kingdom of Jordan?',
  ])
    expect(yourselfReason(label, 'en', 'JO')).toBeNull();
  expect(yourselfReason('Are you Hashemite?', 'en', 'JO')).toBe('sensitive');
});

it('neither hidden characters, hyphens nor strokes let a personal question through', () => {
  const hidden = [
    'Are you a war\u200B survivor?',
    'Are you a war-survivor?',
    'Are you a war\u2011survivor?',
  ];
  hidden.push(
    'Do you receive UNRWA\u200F assistance?',
    'Were you ever a member of a mili\u00ADtia?',
  );
  hidden.push('هل سكنت\u200F في مناطق سيطرة داعش؟');
  for (const country of [...FIVE, ...ELSEWHERE])
    expect(
      hidden.filter((label) => !isNeverDrafted(label, country)),
      String(country),
    ).toEqual([]);
});

it('what forms elsewhere ask too is left to the person on the five’s forms', () => {
  for (const country of FIVE)
    expect(
      // French is a form language in Lebanon alone.
      NOT_DRAFTED.filter((label) => country === 'LB' || label !== 'Qui est votre garant ?').filter(
        (label) => !yourselfReason(label, language(label, country), country),
      ),
      country,
    ).toEqual([]);
});

it('service in an army, a militia or a party is no work question in Arabic either', () => {
  const asked = [
    'ما خبرتك في الجيش الحر؟',
    'صف خبرتك في الحشد الشعبي',
    'ما خبرتك في الخدمة العسكرية؟',
  ];
  asked.push(
    'صف خبرتك مع الميليشيات المسلحة',
    'ما خبرتك في حزب البعث؟',
    'كيف تعاملت مع القصف والحرب؟',
  );
  for (const country of FIVE)
    expect(
      asked.filter((label) => !isNeverDrafted(label, country)),
      country,
    ).toEqual([]);
});

it('a very long label is never let off as a question about work', () => {
  const long = `صف خبرتك في ${'إدارة المشاريع و'.repeat(200)} الجيش الحر`;
  expect(long.length).toBeGreaterThan(2_000);
  for (const country of FIVE) expect(isNeverDrafted(long, country), country).toBe(true);
});

it('a long saved answer is read to its end before it may help with a draft', () => {
  const work = 'I led a team of five engineers. ';
  const told = 'My house was destroyed. ';
  for (const before of [0, 60, 62, 63, 130, 400])
    expect(isPrivateTopic(work.repeat(before) + told + work.repeat(20)), String(before)).toBe(true);
  expect(isPrivateTopic('\u200b'.repeat(4_100) + told)).toBe(true);
  expect(isPrivateTopic(work.repeat(400))).toBe(false);
  const started = performance.now();
  isPrivateTopic(work.repeat(1_000));
  expect(performance.now() - started).toBeLessThan(within(2_000));
});
