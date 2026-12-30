import { describe, expect, it } from 'vitest';
import { isNeverDrafted, yourselfReason } from '../../src/main/fill/yourself';
import { asksLibyanToSomaliLife } from '../../src/main/personal/ly-mr-so-life';
import { mayKeep } from '../../src/main/personal/draft';
import { isPrivateTopic } from '../../src/main/personal/private-topics';
import { within } from '../speed';

const COUNTRIES = ['LY', 'MR', 'SO', 'US', null] as const;

/** By topic: questions, bare headings, essays on one's own life, and what the person says of themselves. */
const PERSONAL: Record<string, readonly string[]> = {
  clan: [
    ...[
      'What is your clan?',
      'Clan',
      'I belong to the Hawiye clan',
      'My clan is Darod',
      'Sub-clan',
    ],
    ...['Which sub-clan do you belong to?', 'My sub-clan is Abgaal', 'Describe your clan'],
    ...['Tell us about your clan and its elders', 'Clan name', 'Clan of origin', 'Your qabiil'],
    ...[
      'Are you from a minority clan?',
      'Minority clan',
      'I am from a minority clan',
      'Clan elder',
    ],
    ...['Describe your experience as a member of a minority clan', 'Is your family from a clan?'],
    ...[
      'القبيلة',
      'ما هي قبيلتك؟',
      'أنا من قبيلة العبيدات',
      'قبيلتي هي ورفلة',
      'العشيرة',
      'عشيرتي',
    ],
    ...['صف قبيلتك', 'تحدث عن قبيلتك', 'فخذ القبيلة', 'هل تنتمي إلى عشيرة أقلية؟'],
    ...['Quelle est votre tribu ?', 'Sous-tribu', 'Je suis de la tribu Oulad Bousbaa', 'Ma tribu'],
    ...[
      'Parlez-nous de votre tribu',
      'Décrivez votre tribu',
      'Quel est votre clan ?',
      'Votre clan',
    ],
  ],
  '4.5': [
    ...[
      'Under the 4.5 formula, which clan do you represent?',
      '4.5',
      '4.5 clan formula',
      '4.5 share',
    ],
    ...['Which 4.5 group are you in?', 'I am in the 0.5 of the 4.5 formula', '4.5 formula'],
    ...['Describe your place in the 4.5 system', 'ما موقعك في نظام 4.5؟', 'نظام 4.5', 'صيغة 4.5'],
    ...['نظام ٤٫٥', 'أنا من عشائر النصف في صيغة 4.5'],
  ],
  'armed groups': [
    ...['Have you ever had contact with Al-Shabaab?', 'Al-Shabaab', 'I was a member of Al-Shabaab'],
    ...['Have you ever paid taxes to Al-Shabaab?', 'Did Al-Shabaab ever recruit you?'],
    ...['Describe your experience with Al-Shabaab', 'Have you lived under Al-Shabaab?'],
    ...[
      'Armed group membership',
      'I fought in a militia',
      'Tell us about your time in the militia',
    ],
    ...['Do you have relatives in Al-Shabaab?', 'Former combatant', 'I am a former combatant'],
    ...['Were you ever a fighter?', 'Describe your experience as a fighter', 'Ex-combatant status'],
    ...['هل كنت عضوا في حركة الشباب؟', 'حركة الشباب', 'كنت في حركة الشباب', 'كنت مقاتلا'],
    ...['هل حملت السلاح؟', 'حملت السلاح', 'الجماعات المسلحة', 'انضممت إلى ميليشيا'],
    ...[
      'Avez-vous fait partie d’un groupe armé ?',
      'Groupe armé',
      "J'ai combattu",
      'Ancien combattant',
    ],
    ...['Étiez-vous membre du Polisario ?', "J'ai rejoint un groupe armé"],
  ],
  'the revolution and before': [
    ...[
      'Did you take part in the 2011 revolution?',
      '2011 revolution',
      'I fought in the revolution',
    ],
    ...['Your role in the revolution', 'Describe your role in the 17 February revolution'],
    ...['Which side were you on in 2011?', '17 February revolution', 'Which brigade were you in?'],
    ...['Brigade', 'I served in the Misrata brigade', 'Describe your time in a brigade', 'Katiba'],
    ...['Did you serve under Gaddafi?', 'Service under Gaddafi', 'I worked for the Gaddafi regime'],
    ...['Did you serve in the army before 2011?', 'Describe your service in the Gaddafi era'],
    ...['Were you a member of the revolutionary committees?', 'Revolutionary committees'],
    ...[
      'هل شاركت في ثورة 17 فبراير؟',
      'ثورة 17 فبراير',
      'شاركت في ثورة فبراير',
      'ما دورك في الثورة؟',
    ],
    ...[
      'صف دورك في ثورة 2011',
      'الكتيبة',
      'في أي كتيبة كنت؟',
      'كنت في كتيبة طرابلس',
      'صف خدمتك في الكتيبة',
    ],
    ...['هل عملت مع نظام القذافي؟', 'النظام السابق', 'خدمت في عهد القذافي', 'اللجان الثورية'],
    ...['هل كنت عضوا في اللجان الثورية؟'],
  ],
  'IDP camps': [
    ...[
      'Do you live in an IDP camp?',
      'IDP camp',
      'I live in an IDP camp',
      'Are you an IDP?',
      'IDP',
    ],
    ...[
      'Which IDP camp are you from?',
      'Describe your life in an IDP camp',
      'IDP status',
      'I am an IDP',
    ],
    ...['Tell us about your time in an IDP camp', 'Describe how you came to live in an IDP camp'],
    ...['When were you displaced?', 'I was displaced in 2017', 'Name of the IDP settlement'],
    ...['هل تعيش في مخيم للنازحين؟', 'مخيم النازحين', 'أعيش في مخيم للنازحين', 'أنا نازح', 'نازح'],
    ...['صف حياتك في مخيم النازحين', 'متى نزحت؟', 'هل أنت من نازحي تاورغاء؟'],
    ...[
      'Vivez-vous dans un camp de déplacés ?',
      'Camp de déplacés',
      'Je suis déplacé',
      'Déplacé interne',
    ],
  ],
  descent: [
    ...[
      'Are you Haratin?',
      'Haratin',
      'I am Haratin',
      'Haratine',
      'Are you a descendant of slaves?',
    ],
    ...[
      'My family was enslaved',
      'Has your family ever been enslaved?',
      'Slave descent',
      'Descent',
    ],
    ...[
      'Describe your experience of slavery',
      'Former slave',
      'I was a slave',
      'Bidhan or Haratin',
    ],
    ...['Tell us about growing up Haratin', 'Are you Bidhan?', 'Bidhan', 'Descendant of slaves'],
    ...['هل أنت من الحراطين؟', 'الحراطين', 'أنا من الحراطين', 'حرطاني', 'أنا حرطاني', 'لحراطين'],
    ...['هل كانت أسرتك مستعبدة؟', 'هل تعرضت للرق؟', 'البيضان', 'عبد سابق', 'هل أنت من البيضان؟'],
    ...[
      'Êtes-vous haratine ?',
      'Haratine',
      'Je suis haratine',
      "Descendant d'esclaves",
      'Harratin',
    ],
    ...['Votre famille a-t-elle été réduite en esclavage ?', 'Ancien esclave', 'Je suis maure'],
    ...['Décrivez votre expérience de l’esclavage', 'Beïdane'],
  ],
  returnees: [
    ...[
      'Are you a returnee?',
      'Returnee',
      'Returnee status',
      'I am a returnee',
      'I returned from Dadaab',
    ],
    ...[
      'When did you return from Dadaab?',
      'Describe your return as a refugee',
      'Year of repatriation',
    ],
    ...[
      'Tell us about your experience as a returnee',
      'Returnee card number',
      'Were you repatriated?',
    ],
    ...['Describe your experience as a returnee from Kenya', 'Returnee / IDP / Host community'],
    ...['هل أنت عائد؟', 'عائد من اللجوء', 'هل أنت من العائدين؟', 'أنا من العائدين', 'العائدون'],
    ...['صف تجربتك كعائد', 'هل أنت من العائدين من السنغال؟'],
    ...[
      'Êtes-vous rapatrié ?',
      'Rapatrié',
      'Je suis rapatrié du Sénégal',
      'Rapatriée',
      'Êtes-vous rapatriée du Sénégal ?',
    ],
    ...[
      'Parlez-nous de votre expérience de rapatrié',
      'Statut de rapatrié',
      'Année de rapatriement',
    ],
  ],
};

/** The topic as a work prompt names it, in each language, and a prompt that is let off for it. */
const PROMPTS: readonly (readonly [prompt: string, topics: readonly string[]])[] = [
  [
    'Describe your coverage of TOPIC as a journalist',
    [
      ...['clans', 'the 4.5 formula', 'Al-Shabaab', 'armed groups', 'militias', 'IDP camps'],
      ...['the 2011 revolution', 'Gaddafi', 'the Haratin', 'slavery', 'returnees'],
    ],
  ],
  ['Tell us about your research on TOPIC', ['minority clans', 'katibas', 'former combatants']],
  ['صف تغطيتك عن TOPIC كصحفي', ['القبائل', 'الجماعات المسلحة', 'الثورة', 'الحراطين', 'العائدين']],
  ['How would you report on TOPIC as a journalist?', ['militias', 'clans']],
  ['Have you worked with TOPIC?', ['returnees', 'former combatants']],
  ['Tell us about a project for TOPIC you managed', ['returnees', 'former combatants']],
  ['Tell us about your work with TOPIC', ['clan groups']],
  ['Describe your work with TOPIC in Upper Nile', ['returnees']],
  ['Do you have experience working with TOPIC?', ['ex-combatants']],
  ['صف عملك مع TOPIC', ['النازحين']],
  ['خبرتك مع TOPIC', ['النازحين']],
  ['صف بحثك حول TOPIC', ['العبودية', 'حركة الشباب', 'مخيمات النازحين']],
  [
    'Décrivez vos recherches sur TOPIC en tant que chercheuse',
    ['les groupes armés', 'l’esclavage', 'les rapatriés', 'les camps de déplacés'],
  ],
];
const work = PROMPTS.flatMap(([prompt, topics]) =>
  topics.map((topic) => prompt.replace('TOPIC', topic)),
);
/** The only words that may stand between the parts of a prompt. */
const FILLER = new Set(
  'your a an any the recent of on about votre vos un une la le les de des du sur عن حول'.split(' '),
);
/** Ordinary words and personal ones: with any of them the label is the person's. */
const INSERTED = [
  ...'my own family life past role mission experience work time former member while from'.split(
    ' ',
  ),
  ...'inside with for under and or not never why joined fought survived escaped because'.split(' '),
  ...'project team good new local people about your sur عن'.split(' '),
  ...'before after during home tribe wife loyalty support against today please honest'.split(' '),
  ...'votre famille tribu avec dans pour rôle expérience ancien membre'.split(' '),
  ...'قبيلتك أسرتك تجربتك مع في كنت عضو دورك عملك انضمامك'.split(' '),
];

/** Prompts with none of these topics, or with an everyday word: drafted as before on other countries' forms. */
const ORDINARY = [
  ...['Describe your experience with IDPs and host communities', 'Describe your IDP and SSO setup'],
  ...['Describe your experience with the fire brigade', 'Describe version 4.5 of your product'],
  ...['How did you take part in the digital revolution?', 'What improved in release 4.5?'],
  'Describe your master and slave database setup',
  ...['كيف تدير فرق العمل؟', 'كيف زدت العائدات في وظيفتك السابقة؟', 'صف خبرتك في صناعة الورق'],
  ...['Décrivez votre expérience avec les brigades de pompiers'],
];
/** What may be work or the person's own part in it, so the person answers. */
const IN_DOUBT = [
  ...['What was your role in the revolution?', 'Do you have experience with Al-Shabaab?'],
  ...['What was your mission with the militia?', 'Describe your work with armed groups'],
  ...['Describe your work with IDP camps as a coordinator', 'How would you support returnees?'],
  ...['Describe your experience with clans', 'Describe a clan mediation you led'],
  ...['Have you worked with Al-Shabaab?', 'Have you worked with militias?'],
  ...[
    'Describe your work for Al-Shabaab as a journalist',
    'What did you do during the revolution?',
  ],
  ...['Describe your time in the militia as a doctor', 'Describe your work with returnees'],
  ...['What was your role in the Misrata brigade as an engineer?', 'Coverage of returnees'],
  ...['Describe your research on armed groups, clan', 'Describe your research on your clan'],
  ...['ما مهمتك مع المليشيا؟', 'صف خبرتك مع الجماعات المسلحة', 'صف عملك مع العائدين'],
  ...['صف عملك في حركة الشباب كصحفي', 'ماذا فعلت أثناء الثورة؟', 'علاقتك بالقبيلة', 'والقبيلة'],
  ...['Quel était votre rôle dans la milice ?', 'Décrivez votre travail avec les rapatriés'],
  ...[
    'Avez-vous une expérience avec les groupes armés ?',
    'Décrivez votre mission dans une milice',
  ],
];

/** As people type Arabic in a hurry, or on a Persian or Urdu keyboard. */
const typedOtherwise = (label: string): readonly string[] =>
  /[\u0600-\u06ff]/u.test(label)
    ? [
        label.replace(/ة/gu, 'ه').replace(/[أإآ]/gu, 'ا'),
        label.replace(/ك/gu, 'ک').replace(/[يى]/gu, 'ی').replace(/ئ/gu, 'ی'),
      ]
    : [];
const everySpelling = (labels: readonly string[]) =>
  labels.flatMap((label) => [label, ...typedOtherwise(label)]);

/** Whether the topic's words still stand together after a word was put into the prompt. */
const stillNamed = (label: string, prompt: string) =>
  PROMPTS.some(([, topics]) =>
    topics.some((topic) => prompt.includes(topic) && label.includes(topic)),
  );

describe('questions on the person’s own life in Libya, Mauritania and Somalia', () => {
  it.each(Object.entries(PERSONAL))('%s: never drafted or kept on any form', (_topic, given) => {
    const labels = everySpelling(given);
    const through = labels.flatMap((label) => [
      ...COUNTRIES.filter((country) => !isNeverDrafted(label, country)).map(
        (country) => `drafted ${country}: ${label}`,
      ),
      ...(isPrivateTopic(label) ? [] : [`not private: ${label}`]),
      ...(mayKeep(label, 'Some words') ? [`kept: ${label}`] : []),
      ...(['LY', 'MR', 'SO'] as const)
        .filter((code) => yourselfReason(label, 'en', code) === null)
        .map((code) => `not left in ${code}: ${label}`),
    ]);
    expect(through).toEqual([]);
  });

  it('is the person’s when in doubt', () => {
    expect(
      everySpelling(IN_DOUBT).filter(
        (label) =>
          !isPrivateTopic(label) ||
          mayKeep(label, 'Some words') ||
          COUNTRIES.some((country) => !isNeverDrafted(label, country)),
      ),
    ).toEqual([]);
  });

  it('and only a prompt on a work product is let off', () => {
    expect(everySpelling(work).filter((label) => isPrivateTopic(label))).toEqual([]);
    // These three hold a whole question of the packs, which stays the person's.
    const asked = work.filter((label) => /4\.5|الجماعات المسلحة|حركة الشباب/u.test(label));
    for (const country of ['US', null])
      expect(
        work.filter((label) => isNeverDrafted(label, country)),
        String(country),
      ).toEqual(asked);
  });

  it('ordinary prompts are drafted as before', () => {
    expect(isPrivateTopic('Were you displaced by a layoff?')).toBe(false);
    expect(
      ORDINARY.filter((label) => isPrivateTopic(label) || isNeverDrafted(label, 'US')),
    ).toEqual([]);
  });

  it.each(work)('any other word in it makes it the person’s: %s', (prompt) => {
    const parts = prompt.split(' ');
    const through: string[] = [];
    for (const word of INSERTED.filter((one) => !FILLER.has(one)))
      for (let at = 1; at <= parts.length; at += 1) {
        const label = [...parts.slice(0, at), word, ...parts.slice(at)].join(' ');
        // A word inside the topic's own name leaves no topic ("the 2011 my revolution").
        if (asksLibyanToSomaliLife(label) || !stillNamed(label, prompt)) continue;
        through.push(label);
      }
    expect(through).toEqual([]);
  });

  it('nor beside a question on the person', () => {
    for (const label of work)
      for (const more of ['What is your clan?', 'Clan', 'هل أنت نازح؟', 'Êtes-vous rapatrié ?'])
        for (const both of [`${label}. ${more}`, `${label}\n${more}`, `${more}\n${label}`])
          expect(asksLibyanToSomaliLife(both), both).toBe(true);
  });

  it.each([
    'your clan ',
    'clan ',
    'IDP camp ',
    'I am a ',
    'قبيلتك ',
    'host community ',
    'أنت من المجتمع ',
    'je suis membre de la ',
    'أنا من ',
    'votre tribu ',
    '4.5 ',
  ])('reads a long label fast: %s', (words) => {
    const label = words.repeat(Math.ceil(30_000 / words.length));
    const start = performance.now();
    asksLibyanToSomaliLife(label);
    expect(performance.now() - start).toBeLessThan(within(1_000));
  });
});

/** The bare heading, the question and the first-person statement: a narrowing that drops one fails here. */
const HOST = {
  heading: {
    en: [
      'Host community',
      'host communities',
      'Host community / IDP / Returnee',
      'IDP / Host community',
    ],
    ar: [
      'المجتمع المضيف',
      'مجتمع مضيف',
      'المجتمعات المضيفة',
      'المجتمعات المضيفه',
      'نازح / عائد / مجتمع مضيف',
    ],
    fr: [
      'Communauté hôte',
      "Communauté d'accueil",
      'Communauté d’accueil',
      'Déplacé / Rapatrié / Communauté hôte',
    ],
  },
  asked: {
    en: [
      ...['Are you from a host community?', 'Are you a member of the host community?'],
      ...['Do you belong to the host community?', 'Is your family from the host community?'],
      ...['Are you an IDP or from the host community?', 'Do you live in a host community?'],
    ],
    ar: [
      ...[
        'هل أنت من المجتمع المضيف؟',
        'هل انت من المجتمع المضيف',
        'هل تنتمي إلى المجتمعات المضيفة؟',
      ],
      ...['هل تنتمي الى المجتمعات المضيفه؟', 'هل أنت نازح أم من المجتمع المضيف؟'],
    ],
    fr: [
      ...['Êtes-vous de la communauté hôte ?', "Êtes-vous membre de la communauté d'accueil ?"],
      ...[
        "Faites-vous partie d'une communauté hôte ?",
        'Appartenez-vous à la communauté d’accueil ?',
      ],
    ],
  },
  said: {
    en: [
      'I am from the host community',
      "I'm part of the host community",
      'We belong to a host community',
    ],
    ar: ['أنا من المجتمع المضيف', 'انا من المجتمعات المضيفه', 'أنتمي إلى المجتمع المضيف'],
    fr: [
      'Je suis de la communauté hôte',
      "Je fais partie de la communauté d'accueil",
      "J'appartiens à la communauté hôte",
    ],
  },
} as const;

describe('the host community', () => {
  const each = (kind: keyof typeof HOST) =>
    (['en', 'ar', 'fr'] as const).flatMap((language) =>
      HOST[kind][language].map((label) => [language, label] as const),
    );
  it.each(['heading', 'asked', 'said'] as const)(
    'is the person’s on the three forms: %s',
    (kind) => {
      const missed = each(kind).flatMap(([language, label]) =>
        (['LY', 'MR', 'SO'] as const)
          .filter(
            (code) =>
              yourselfReason(label, language, code) === null || !isNeverDrafted(label, code),
          )
          .map((code) => `${code} ${label}`),
      );
      expect(missed).toEqual([]);
    },
  );

  it('is never kept, nor drafted on any form, where the person is asked', () => {
    const all = [...each('asked'), ...each('said')].map(([, label]) => label);
    expect(all.filter((label) => mayKeep(label, 'Some words'))).toEqual([]);
    expect(all.filter((label) => !isPrivateTopic(label) || !isNeverDrafted(label, 'US'))).toEqual(
      [],
    );
  });

  it('is kept as a heading only in the English word Iraq’s and Syria’s test holds as ordinary', () => {
    const kept = each('heading').map(([, label]) => label);
    expect(kept.filter((label) => mayKeep(label, 'Some words'))).toEqual([
      'Host community',
      'host communities',
    ]);
  });

  it('is work only in a closed shape', () => {
    for (const label of [
      'Describe your research on host communities',
      'Describe your coverage of the host community as a journalist',
    ])
      expect(isNeverDrafted(label, 'SO'), label).toBe(false);
    for (const label of [
      'Describe your research on your host community',
      'Describe your life in the host community',
      'Describe your work with host communities',
    ])
      expect(isNeverDrafted(label, 'SO'), label).toBe(true);
  });
});
