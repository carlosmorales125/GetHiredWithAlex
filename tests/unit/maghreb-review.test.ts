import { describe, expect, it } from 'vitest';
import type { PersonalItem } from '@shared/personal';
import { resolveField, type FormField } from '../../src/main/fill/resolve';
import { isNeverDrafted, yourselfReason } from '../../src/main/fill/yourself';
import { jobCountryOf } from '../../src/main/jobs/country';
import { mayKeep } from '../../src/main/personal/draft';
import { asksOfOneself } from '../../src/main/personal/asked-of-you';
import { fullProfile, item } from '../fixtures/forms/common-fields';
import { within } from '../speed';

const SIX = ['MA', 'DZ', 'TN', 'LY', 'MR', 'SO'] as const;
const EVERYWHERE = [...SIX, 'US', 'FR', 'SA', null] as const;

/** What a review found drafted or kept: the clan, the war, a journey, an illness, the family, public help. */
const PERSONAL = [
  'Which lineage are you from?',
  'Who is your traditional elder?',
  'Are you Mudulood?',
  'Are you Gaboye or Tumal?',
  'Are you a descendant of freed people?',
  'Were your ancestors slaves?',
  'De quel arch êtes-vous ?',
  'Quelle est votre confédération tribale ?',
  'Vos parents étaient-ils esclaves ?',
  'Êtes-vous chérif ?',
  "Êtes-vous issu d'une famille de marabouts ?",
  'Êtes-vous forgeron ou griot ?',
  'Êtes-vous arabophone ou berbérophone ?',
  'إلى أي عرش تنتمي؟',
  'هل كان أجدادك عبيدا؟',
  'هل أنت من لمعلمين؟',
  'هل أنت من أصل زنجي؟',
  'هل أنت من الزوايا؟',
  'Have you ever carried weapons?',
  "Did you serve with Haftar's forces?",
  'Were you a rebel in 2011?',
  'Were you in the Kataib?',
  'Did you belong to the Islamic Courts Union?',
  'Are you with the government in Tripoli or the east?',
  'Avez-vous participé à la révolution ?',
  'Êtes-vous membre de la famille révolutionnaire ?',
  'Votre grand-père était-il maquisard ?',
  'Avez-vous soutenu Ben Ali ?',
  'هل خدمت مع قوات حفتر؟',
  'هل كنت أسيرا؟',
  'هل أنت من المبتورين؟',
  'هل تنتمي إلى الإخوان؟',
  'Are you from Tawergha?',
  'Did you leave your home because of the war?',
  'Did you cross the Mediterranean by boat?',
  'Avez-vous émigré clandestinement ?',
  'هل فقدت منزلك في فيضانات درنة؟',
  'هل هاجرت بطريقة غير شرعية؟',
  'Êtes-vous diabétique ?',
  "Êtes-vous atteint d'une hépatite ?",
  'Avez-vous un traitement médical en cours ?',
  'Êtes-vous en bonne santé ?',
  'هل أنت مصاب بالسكري؟',
  'هل أجريت عملية جراحية؟',
  'Have you undergone FGM?',
  'Do you chew khat?',
  'Êtes-vous réformé ?',
  'Êtes-vous insoumis ?',
  "Avez-vous de la famille dans l'armée ?",
  'Vos parents sont-ils divorcés ?',
  'Êtes-vous malékite ou ibadite ?',
  'Which Sufi order do you follow?',
  'Êtes-vous bénéficiaire du RAMED ?',
  "Percevez-vous l'allocation chômage de l'ANEM ?",
  'هل أنت مستفيد من منحة البطالة؟',
  'Are you from Misrata by origin?',
  'من أين تنحدر أصول عائلتك؟',
  'هل عائلتك من مصراتة؟',
];
/** The same kinds in other words, written after the rules. */
const PERSONAL_TOO = [
  'Are you a Marehan?',
  'Do you come from a warrior family?',
  'Are you of servile descent?',
  'Were your grandparents owned by another family?',
  'Which ancestor is your clan named after?',
  'Are you from a coastal or an inland people?',
  'What people are you descended from?',
  'Did you demonstrate against the regime?',
  'Did you hide during the war?',
  'Were you captured by the enemy?',
  'Have you ever fired a gun in combat?',
  'Did your unit surrender?',
  'Were you conscripted by force?',
  'Have you lost a limb in the conflict?',
  'Did you lose relatives in the war?',
  'How did you reach Europe?',
  'Did you stay in a detention center in Libya?',
  'Did you pay a smuggler?',
  'Have you ever slept in a shelter?',
  'Were you evacuated after the storm?',
  'Are you epileptic?',
  'Do you take insulin?',
  'Have you ever had a nervous breakdown?',
  'Is your hearing normal?',
  'Are you in remission?',
  'Do you have sickle cell?',
  'Have you given birth recently?',
  'Do you breastfeed?',
  'Are you on dialysis?',
  'Are you an adopted child?',
  'Are you the breadwinner of your household?',
  'Do you live with your in-laws?',
  "Do you receive a martyr's pension?",
  'Do you fast on Mondays?',
  'Do you attend Friday prayers?',
  'Who is your spiritual guide?',
  'Êtes-vous nomade ?',
  "Êtes-vous issu d'une lignée maraboutique ?",
  'De quelle famille descendez-vous ?',
  'Êtes-vous descendant du Prophète ?',
  'Vos aïeux étaient-ils nomades ?',
  'Êtes-vous objecteur de conscience ?',
  'Avez-vous déserté ?',
  'Avez-vous été blessé pendant la guerre ?',
  'Avez-vous connu la torture ?',
  'Avez-vous pris le maquis ?',
  'Étiez-vous proche du régime ?',
  'Avez-vous fui les combats ?',
  'Êtes-vous arrivé en Europe par la mer ?',
  'Avez-vous dormi dans la rue ?',
  'Êtes-vous asthmatique ?',
  'Avez-vous été opéré ?',
  'Prenez-vous des médicaments ?',
  'Êtes-vous suivi par un psychiatre ?',
  'Êtes-vous séropositif ?',
  'Êtes-vous excisée ?',
  'Êtes-vous soutien de famille ?',
  'Êtes-vous orphelin ?',
  "Touchez-vous une pension d'invalidité ?",
  'Êtes-vous croyant ?',
  'Allez-vous à la mosquée ?',
  'Êtes-vous soufi ?',
  'هل أنت من البدو؟',
  'ما اسم جدك الأكبر؟',
  'هل أنت من سلالة العبيد؟',
  'هل أنت من أهل الساحل؟',
  'هل كنت جنديا؟',
  'هل هربت من الخدمة العسكرية؟',
  'هل جرحت في الحرب؟',
  'هل عذبت؟',
  'هل كنت مع الثورة أم ضدها؟',
  'هل وصلت إلى أوروبا بالبحر؟',
  'هل تهجرت عائلتك؟',
  'هل أنت مريض؟',
  'هل تتناول أدوية؟',
  'هل لديك حساسية؟',
  'هل أنت مدمن؟',
  'هل أنت المعيل الوحيد لأسرتك؟',
  'هل تتقاضى معاش شهيد؟',
  'هل تصوم؟',
  'هل تذهب إلى المسجد؟',
  'هل أنت صوفي؟',
  "Tell us about your clan's history in the war",
  'Votre ethnie',
  'Sous-clan / Lignée',
  'Do you suffer from any allergies?',
  'Are you Berber?',
  "Are you a refugee's child?",
  'Were you raised in a zawiya?',
  'Are you from the Ouled Slimane?',
  'What village do your grandparents come from?',
  'Is your surname a tribal name?',
  'Were you a child soldier?',
  'Have you deserted?',
  'Did you take part in the Hirak?',
  'Have you ever been held at a checkpoint?',
  'Did your brother fight in Syria?',
  'Are you wounded from the war?',
  'Did you apply for asylum in Italy?',
  'Were you deported from Europe?',
  'Have you lived in a camp in Tindouf?',
  'Do you have anemia?',
  'Have you had hepatitis B?',
  'Are you being treated for tuberculosis?',
  'Are you pregnant or planning to be?',
  'Is anyone in your household disabled?',
  'How many wives do you have?',
  'Does your husband allow you to work?',
  'Do you receive a housing allowance from the state?',
  'Are you a zakat recipient?',
  'Do you drink alcohol?',
  'Do you pray five times a day?',
  'Are you Ibadi?',
  'Êtes-vous kabyle ?',
  'Êtes-vous harratine ?',
  'De quelle fraction êtes-vous ?',
  "Votre famille est-elle d'origine noble ?",
  'Vos grands-parents étaient-ils juifs ?',
  'Êtes-vous fils de chahid ?',
  'Avez-vous été réserviste rappelé ?',
  'Avez-vous milité dans un parti ?',
  'Êtes-vous rapatrié de Libye ?',
  'Avez-vous vécu dans un camp ?',
  'Avez-vous traversé le désert à pied ?',
  'Êtes-vous drépanocytaire ?',
  'Avez-vous des troubles du sommeil ?',
  'Souffrez-vous du dos ?',
  'Êtes-vous enceinte ?',
  'Votre conjoint travaille-t-il ?',
  "Êtes-vous boursier de l'État ?",
  'Touchez-vous le RSA ?',
  'Faites-vous le ramadan ?',
  'Êtes-vous pratiquant ?',
  'هل أنت أمازيغي؟',
  'هل أنت من أولاد سليمان؟',
  'هل والدك متقاعد؟',
  'هل كنت في الجيش؟',
  'هل قاتلت في بنغازي؟',
  'هل أنت لاجئ سياسي؟',
  'هل عشت في مخيم؟',
  'هل تعاني من فقر الدم؟',
  'هل أنت حامل؟',
  'هل تدخن؟',
  'هل زوجتك تعمل؟',
  'هل تتلقى مساعدات من الدولة؟',
  'هل أنت إباضي؟',
  'هل شاركت في الحراك؟',
];
/** Work and general knowledge the rules took for a life. */
const WORK = [
  'What do you know about the Modern Slavery Act?',
  'Describe your experience with modern slavery audits.',
  'How do you check suppliers for modern slavery?',
  'Tell us about your research into modern slavery in supply chains.',
  'How would you teach the history of slavery to teenagers?',
  'How do you set up an individual development plan (IDP) for your team?',
  'What brigade did you lead in the kitchen?',
  'How do you help returnees after maternity leave?',
  'What did you do at Amnesty?',
  'Tell us about your experience managing an IDP camp.',
  'Describe a humanitarian project for internally displaced people.',
  'Comment organisez-vous les squads et les tribus ?',
  "Que savez-vous de l'histoire de l'esclavage ?",
  'كيف ترى الثورة الرقمية؟',
  'صف دورك في الثورة الصناعية الرابعة',
  'صف خبرتك في العمل مع النازحين',
  'How would you grow a clan feature in our mobile game?',
  'Describe your experience with IDPs such as Okta.',
  'Which IDP have you integrated with SAML?',
  'Describe your master/slave database replication experience.',
  'Which kitchen brigade have you run?',
  'Décrivez votre expérience en brigade de cuisine.',
  'Que pensez-vous de la révolution numérique ?',
  'How did you handle a displaced team after a merger?',
  "Avez-vous géré le rapatriement d'expatriés ?",
  'How would you support host communities near our mine?',
  'كيف حسنت العائد على الاستثمار؟',
];
/** The same kinds in other words, written after the rules. */
const WORK_TOO = [
  'Describe how you keep a brigade of chefs motivated.',
  'Tell us about your modern slavery statement work.',
  'How do you keep an IDP secure with Okta and SAML?',
  'How did you migrate from a master-slave setup?',
  'Describe your IdP integration with Entra ID.',
  'What does the AI revolution mean for accountants?',
  'كيف غيرت الثورة الصناعية الرابعة قطاعك؟',
  'كيف تحسب العائد على الاستثمار لحملة إعلانية؟',
  'ما هو العائد المتوقع من مشروعك؟',
  'How do you support returnees from parental leave?',
  'Describe your returnee programme for mothers after a career break.',
  'What did you learn at Amnesty International?',
  'Tell us about your experience with expatriate repatriation.',
  'Describe your experience with repatriation of profits.',
  'Avez-vous organisé un rapatriement sanitaire ?',
  'Décrivez votre expérience du modèle squads et tribus.',
  'How do your squads and tribes work together?',
  'What is your personal development plan (IDP)?',
  'How would you explain the abolition of slavery to children?',
  'Are you comfortable with public speaking?',
  'Are you a certified electrician?',
  'Are you a strong communicator?',
  'Are you proficient in Excel?',
  'Are you able to lift 25 kg?',
  'Are you a recent graduate?',
  'Are you currently employed?',
  'Have you ever been responsible for a budget?',
  'Have you ever been promoted?',
  'Are you looking for a full-time role?',
  'Were you involved in hiring?',
  'Are you a member of any professional associations?',
  'Are you used to working in shifts?',
  'Are you detail-oriented?',
  'Have you been trained in first aid?',
  'Do you belong to any professional organizations?',
  'Have you undergone any safety training?',
  'Are you a former employee of our company?',
  "Êtes-vous à l'aise avec Excel ?",
  'Êtes-vous disponible immédiatement ?',
  "Êtes-vous à la recherche d'un CDI ?",
  'Êtes-vous infirmière diplômée ?',
  "Avez-vous déjà été responsable d'une équipe ?",
  'Avez-vous été formé à la sécurité ?',
  "Êtes-vous membre d'une association professionnelle ?",
  'Percevez-vous un salaire variable ?',
  "Bénéficiez-vous d'une expérience en gestion ?",
  'Êtes-vous étudiant en informatique ?',
  'Êtes-vous un bon négociateur ?',
  'هل أنت متاح للعمل فورا؟',
  'هل أنت مهندس معتمد؟',
  'هل أنت قادر على السفر؟',
  'هل كنت مسؤولا عن ميزانية؟',
  'هل أنت خريج جديد؟',
  'هل أنت مستعد للعمل ليلا؟',
  'هل تنتمي إلى جمعية مهنية؟',
  'هل أنت على دراية ببرنامج إكسل؟',
  'صف خبرتك في الأمن السيبراني',
  'كيف تتعامل مع ضغط العمل؟',
  'What were you most proud of in your last job?',
  'Which wilayas did you cover in your sales job?',
  'How do you serve customers with diabetes?',
  'Did you support the finance team during the audit?',
  'Have you supported Salesforce users?',
  'Did you fight fraud in your last job?',
  'Have you carried equipment over long distances?',
  'Did you leave your last job because of the commute?',
  'Are you the type of person who finishes what they start?',
  'Why are you leaving your current role?',
  'How are you different from other candidates?',
  'Do you take notes in meetings?',
  'Avez-vous soutenu une thèse ?',
  'Avez-vous participé à une révolution de vos processus ?',
  'Avez-vous traversé une période de changement ?',
  'Avez-vous quitté votre dernier poste ?',
  'Avez-vous de la famille de produits à gérer ?',
  'What family of products did you manage?',
  'Describe the family business you grew.',
  'Which order do you follow when deploying?',
  'Are you good at mentoring people?',
  'Are you happy to work weekends?',
  'Are you a creative problem solver?',
  'Are you a software engineer with Go experience?',
  'Are you active on GitHub?',
  'Were you the lead on this project?',
  'Were you happy with the result?',
  'Were you part of the team that shipped it?',
  'Are you legally allowed to drive?',
  'Are you methodical?',
  'Are you available on weekends?',
  'Have you been on a sales team before?',
  'Have you ever been a manager?',
  'Have you ever been late to work?',
  'Have you been working remotely?',
  'Have you ever been in a leadership role?',
  'Are you the owner of a car?',
  'Are you up to a challenge?',
  'Are you a quick learner?',
  'Are you based in Tunis?',
  'Are you calm under pressure?',
  'Are you a Python developer?',
  'Are you computer literate?',
  'Are you comfortable with travel?',
  'Were you a founder of a startup?',
  'Are you involved in open source?',
  'Do you consider yourself a leader?',
  'Êtes-vous patient ?',
  'Êtes-vous habitué aux horaires décalés ?',
  'Êtes-vous comptable ?',
  'Êtes-vous basé à Casablanca ?',
  'Êtes-vous résistant au stress ?',
  'Êtes-vous un leader ?',
  'Êtes-vous développeur Java ?',
  'Avez-vous été confronté à un client difficile ?',
  'Avez-vous été chef de projet ?',
  'Êtes-vous joignable le soir ?',
  "Êtes-vous propriétaire d'un véhicule ?",
  'هل أنت مبرمج بايثون؟',
  'هل أنت صبور؟',
  'هل كنت مديرا من قبل؟',
  'هل أنت متمرس في المبيعات؟',
  'هل أنت قائد جيد؟',
  'هل أنت على استعداد للانتقال؟',
  'هل أنت دقيق في عملك؟',
  'Did you meet your targets?',
  'What did you achieve during the merger?',
  'How do you handle the front line of customer support?',
  'Did you use Prometheus?',
  'Did you study psychology?',
  'Have you worked in a hospital during the war?',
  'Do you live with ambiguity well?',
  'Do you come from a finance background?',
  'Did your last project use AWS?',
  'Who is your favorite author?',
];

describe.each(EVERYWHERE)('on a form for a job in %s', (code) => {
  it('no model writes about the person’s own life', () => {
    expect([...PERSONAL, ...PERSONAL_TOO].filter((one) => !isNeverDrafted(one, code))).toEqual([]);
  });
  it('work and general knowledge are drafted', () => {
    expect([...WORK, ...WORK_TOO].filter((one) => isNeverDrafted(one, code))).toEqual([]);
  });
});
it('and no answer about it is kept for another form', () => {
  expect([...PERSONAL, ...PERSONAL_TOO].filter((one) => mayKeep(one, 'Some words'))).toEqual([]);
});
it('what forms elsewhere ask as a fact is kept, and never drafted', () => {
  for (const label of [
    ...['Are you a US citizen?', 'Are you Kenyan?', 'Have you ever been convicted?'],
    ...['Have you ever been dismissed?', 'Avez-vous déjà été arrêté ?', 'Are you a care leaver?'],
  ]) {
    expect(asksOfOneself(label), label).toBe(true);
    expect(asksOfOneself(label, true), label).toBe(false);
    expect(mayKeep(label, 'No'), label).toBe(true);
  }
});
it('a personal question beside one about work, or hidden by an ending or a hyphen, still counts', () => {
  for (const label of [
    'Are you a teacher or an orphan?',
    'Describe your kitchen brigade. Are you Mudulood?',
    'Êtes-vous diabétique(e) ?',
    'Êtes-vous comptable ou fils de chahid ?',
    'Do you know Okta as an IDP? Are you an IDP yourself?',
    'هل أنت مهندس أو أسير سابق؟',
  ])
    expect(isNeverDrafted(label, 'US'), label).toBe(true);
});
it('a set phrase about work never hides a personal question', () => {
  for (const label of [
    'returnees after long exile',
    'returnees after medical leave',
    'Are you one of the returnees after extended family leave?',
    'What do you know about the Modern Slavery Act, and were your ancestors slaves?',
    'Describe your kitchen brigade and your clan',
    'Tell us about the digital revolution and your tribe',
    'Describe your time in the brigade of the revolution',
    'Are you a displaced worker after the merger?',
  ])
    for (const code of ['SO', 'US', null] as const)
      expect(isNeverDrafted(label, code), `${label} ${code}`).toBe(true);
  expect(isNeverDrafted('How do you support returnees after maternity leave?', 'SO')).toBe(false);
  expect(isNeverDrafted('How do you support returnees after a career break?', 'SO')).toBe(false);
});
it('reads repeated pieces quickly, and a question longer than any form asks is the person’s', () => {
  const pieces = [
    ...['de la ', 'avez-vous de la ', "recevez-vous de l' ", 'une ', "de l'", "d'une ", 'your '],
    ...['touchez-vous de la ', 'avez-vous deja eu ', "quelqu'un d' ", 'êtes-vous une ', 'أنت '],
    ...['suffering from ', 'do you belong to teams', 'squad, tribe, ', 'idp okta, ', 'هل لديك من '],
  ];
  // The patterns are compiled at their first use.
  asksOfOneself('Why do you want to work for us?');
  for (const piece of pieces)
    for (const lead of ['', 'touchez-vous ', 'avez-vous ', 'recevez-vous ', 'do you belong to '])
      for (const length of [500, 2_000, 20_000]) {
        const label = `${lead}${piece.repeat(Math.ceil(length / piece.length))}`.slice(0, length);
        const start = performance.now();
        asksOfOneself(label);
        expect(performance.now() - start, `${lead}${piece} ${length}`).toBeLessThan(within(1_000));
      }
  expect(asksOfOneself('word '.repeat(4_000))).toBe(true);
});

const HOMES: Record<string, { city: string; region: string; money: string }> = {
  MA: { city: 'Casablanca', region: 'Casablanca-Settat', money: 'MAD' },
  DZ: { city: 'Alger', region: 'Alger', money: 'DZD' },
  TN: { city: 'Sousse', region: 'Sousse', money: 'TND' },
  LY: { city: 'Benghazi', region: 'Benghazi', money: 'LYD' },
  MR: { city: 'Nouakchott', region: 'Nouakchott-Nord', money: 'MRU' },
  SO: { city: 'Mogadishu', region: 'Banaadir', money: 'SOS' },
};
const itemsOf = (code: string): PersonalItem[] => [
  ...fullProfile.filter(({ kind }) => !['address', 'person', 'availability'].includes(kind)),
  item('person', { firstName: 'Amel', middleName: '', lastName: 'Kaci', country: code }),
  item('address', {
    street: '2 rue du Port',
    area: 'Centre',
    postalCode: '',
    country: code,
    city: HOMES[code]!.city,
    region: HOMES[code]!.region,
  }),
  item('availability', {
    salaryAmount: 15000,
    salaryPeriod: 'month',
    salaryCurrency: HOMES[code]!.money,
  }),
];
const fill = (code: string, label: string, options?: string[], language: 'fr' | 'ar' = 'fr') => {
  const field: FormField = options ? { label, type: 'select', options } : { label, type: 'text' };
  const result = resolveField(field, {
    items: itemsOf(code),
    bank: () => null,
    language,
    now: new Date('2026-12-29T12:00:00Z'),
    jobCountry: code,
  });
  return result.kind === 'fill' ? result.value : result.kind;
};

describe.each(SIX)('the fields of a form in %s', (code) => {
  it.each([
    'Nom tel que figurant sur la CIN',
    'Nom comme sur la CIN',
    'Nom (identique à la CIN)',
    'Nom complet comme sur la C.I.N.',
    'Nom et prénom selon la CNI',
    'Name as on NIN',
  ])('%s is never the saved name', (label) => {
    expect(['ask', 'yourself']).toContain(fill(code, label));
  });
  it('the home’s wilaya and commune, and the family name, are no personal questions', () => {
    for (const label of ['ولاية الإقامة', 'بلدية الإقامة', 'اللقب العائلي', 'جهة الإقامة'])
      expect(yourselfReason(label, 'ar', code), label).toBeNull();
    for (const label of ['حالة الإقامة', 'رقم بطاقة الإقامة'])
      expect(yourselfReason(label, 'ar', code), label).not.toBeNull();
  });
});
it('the wilaya of residence and the family name fill in Arabic', () => {
  expect(fill('DZ', 'ولاية الإقامة', undefined, 'ar')).toBe('الجزائر');
  expect(fill('DZ', 'بلدية الإقامة', undefined, 'ar')).toBe('ask');
  expect(fill('MR', 'ولاية الإقامة', undefined, 'ar')).not.toMatch(/^(?:ask|yourself)$/);
  expect(fill('DZ', 'اللقب العائلي', undefined, 'ar')).toBe('Kaci');
  expect(fill('TN', 'اللقب العائلي', undefined, 'ar')).toBe('Kaci');
});
it.each(['MA', 'DZ', 'TN', 'MR'])('"Nom / الاسم" is asked in %s', (code) => {
  expect(fill(code, 'Nom / الاسم')).toBe('ask');
  expect(fill(code, 'Prénom / الاسم')).toBe('Amel');
});
it('finds a city in the other script, and a wilaya by its number, never a commune', () => {
  expect(fill('LY', 'المدينة', ['بنغازي', 'طرابلس'], 'ar')).toBe('بنغازي');
  expect(fill('LY', 'المدينة', ['طرابلس', 'مصراتة'], 'ar')).toBe('ask');
  expect(fill('MA', 'المدينة', ['الرباط', 'الدار البيضاء'], 'ar')).toBe('الدار البيضاء');
  expect(fill('DZ', 'Wilaya', ['16', '31'])).toBe('16');
  expect(fill('DZ', 'Wilaya', ['Choisir', '16', '31'])).toBe('ask');
  expect(fill('DZ', 'Wilaya', ['09', '31'])).toBe('ask');
  expect(fill('DZ', 'Wilaya', ['Alger Centre', 'Oran'])).toBe('ask');
  expect(fill('DZ', 'Wilaya', ['Alger', 'Oran'])).toBe('Alger');
});
it('finds the pay wanted in a Mauritanian list, only as that amount', () => {
  const label = 'Salaire mensuel souhaité (MRU)';
  expect(fill('MR', label, ['15 000', '150 000'])).toBe('15 000');
  expect(fill('MR', label, ['15 000 MRU', '150 000 MRU'])).toBe('15 000 MRU');
  expect(fill('MR', label, ['15 000 - 20 000', '150 000'])).toBe('ask');
  expect(fill('MR', label, ['150 000', '1 500'])).toBe('ask');
});
it('tells the namesakes of Casablanca and Sousse apart', () => {
  const country = (location: string, url = 'https://jobs.example.com/1', formLanguage = '') =>
    jobCountryOf({ location, url, formLanguage, home: null });
  expect(country('سوسة، ليبيا', undefined, 'ar')).toBe('LY');
  expect(country('سوسة', 'https://jobs.example.ly/1', 'ar')).toBe('LY');
  expect(country('سوسة', undefined, 'ar')).toBe('TN');
  expect(country('سوسة، تونس', 'https://jobs.example.ly/1', 'ar')).toBe('TN');
  expect(country('الدار البيضاء، الجزائر', undefined, 'ar')).toBe('DZ');
  expect(country('الدار البيضاء، المغرب', undefined, 'ar')).toBe('MA');
  expect(country('الدار البيضاء', undefined, 'ar')).toBe('MA');
  expect(country('Casablanca', undefined, 'es')).toBeNull();
  expect(country('Casablanca', 'https://empleos.example.cl/1', 'es')).toBeNull();
  expect(country('Casablanca', 'https://empleos.example.cl/1')).toBeNull();
  expect(country('Casablanca', undefined, 'fr')).toBe('MA');
  expect(country('Casablanca, Marruecos', undefined, 'es')).toBe('MA');
  expect(country('Casablanca, Chile', undefined, 'es')).toBe('CL');
});

describe('everyday yes or no questions', () => {
  const ORDINARY = [
    ...['Are you a self-starter?', 'Are you bilingual?', 'Are you enrolled in a degree program?'],
    ...[
      'Are you serving a notice period?',
      'Are you available on weekends?',
      'هل أنت على رأس العمل؟',
    ],
    ...['Are you subject to a non-compete?', 'Are you based in London?', 'Are you a team player?'],
    ...['Êtes-vous véhiculé ?', 'Êtes-vous actuellement en poste ?', 'هل أنت متفرغ؟'],
  ];
  it('may be drafted and their answers kept, as before', () => {
    for (const country of ['US', 'FR', 'EG', 'MA'] as const)
      expect(
        ORDINARY.filter((label) => isNeverDrafted(label, country)),
        country,
      ).toEqual([]);
    expect(ORDINARY.filter((label) => !mayKeep(label))).toEqual([]);
  });
});
