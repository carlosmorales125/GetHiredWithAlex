import { askedOfTraits, monitoring, there } from './en-questions';
import type { CountryPack } from './schema';

type Questions = CountryPack['sensitiveQuestions'];

/** Parts of Liberia, Sierra Leone and The Gambia a family is from, which tell the tribe. */
const PLACES_OF_A_FAMILY = [
  ...['County', 'Chiefdom', 'Section', 'Settlement', 'Clan', 'Province', 'Division', 'Quarter'],
  ...['Ward', 'District', 'Town', 'Village', 'Region'],
];

/**
 * What forms in Liberia, Sierra Leone and The Gambia ask beyond the questions shared with Nigeria and
 * Ghana (`en-ng-gh-ph.ts`): the county, chiefdom or settlement a family is from, the societies people are
 * initiated into there, and what the wars and Ebola did to them. No form that asks the last two was read:
 * they are here since the laws of Liberia and The Gambia name the health and the beliefs. They count only
 * on forms for a job in one of the three (`onlyOn`) and take no line out of a resume.
 */
export const WEST_AFRICAN_QUESTIONS: Questions = [
  monitoring(
    'west-african-origin',
    [
      ...PLACES_OF_A_FAMILY.flatMap((place) => [
        `${place} of origin`,
        `${place} of birth`,
        `Home ${place}`,
        `Native ${place}`,
        `Ancestral ${place}`,
        `${place} are you from`,
        `${place} do you come from`,
        `${place} do you hail from`,
        `${place} were you born`,
      ]),
      'Name of paramount chief',
      'Name of town chief',
      'Paramount chief of',
      'Your ruling house',
      'Where are you from',
      'Your dialect',
    ],
    {
      nouns: ['Chiefdom', 'Paramount chief', 'Town chief', 'Section chief', 'Alkalo'],
      exact: [
        'Clan',
        'Dialect',
        'Dialects',
        'Tribe/dialect',
        'Home chiefdom',
        'Chiefdom/district',
        'District/chiefdom',
      ],
    },
  ),
  monitoring(
    'secret-society',
    [
      'Member of a secret society',
      'Member of any secret society',
      'Initiated into a secret',
      'Initiated into a traditional',
      'Initiated into any',
      'Initiated into a society',
      'Initiated into the society',
      'Initiated into Poro',
      'Initiated into Sande',
      'Initiated into Bondo',
      'Been initiated into',
      'Have you ever been initiated',
      'Were you initiated',
      'Were you ever initiated',
      'Your initiation',
      'Are you initiated',
      'Have you been initiated',
      'Have you been circumcised',
      'Have you ever been circumcised',
      'Were you circumcised',
      'Are you circumcised',
      ...['Poro', 'Sande', 'Bondo'].flatMap((society) => [
        `Member of the ${society}`,
        `Member of ${society}`,
        `Belong to the ${society}`,
      ]),
    ],
    { exact: ['Secret society', 'Poro', 'Sande', 'Bondo'] },
  ),
  monitoring(
    'war-and-ebola',
    [
      'Were you a combatant',
      'Were you a child soldier',
      'Were you a member of a fighting force',
      'Were you a member of an armed',
      'Were you associated with a fighting force',
      'Did you take part in the war',
      'Have you ever been a combatant',
      'Have you ever been a member of a fighting force',
      'Have you ever been a member of an armed',
      'Did you fight in the',
      'Have you ever had Ebola',
      'Have you had Ebola',
      'Did you have Ebola',
      'Did you ever have Ebola',
      'Have you had Lassa',
      'Have you ever had Lassa',
    ],
    {
      traits: [
        ...['ex-combatant', 'former combatant', 'war victim', 'war affected', 'war wounded'],
        ...['amputee', 'Ebola survivor', 'Ebola orphan'],
      ],
    },
  ),
];

/**
 * Names of the parents and cases in court, in words the lists of `en-ng-gh-ph.ts` leave out. Merged with
 * theirs by the id. "How many pending court cases do you handle?" is a lawyer's work.
 */
export const PARENTS_AND_CASES: Questions = [
  there('family-details', [
    ...['Father', 'Mother', 'Guardian', 'Husband', 'Wife', 'Spouse', 'Parent'].flatMap((who) => [
      `${who}'s name`,
      `${who}'s full name`,
      `Name of ${who}`,
      `Name of your ${who}`,
    ]),
    "Parents' names",
    'Names of parents',
    'Names of children',
  ]),
  there(
    'court-outcomes',
    [
      ...['court', 'criminal', 'police'].flatMap((kind) => [
        `Do you have any pending ${kind}`,
        `Do you have a pending ${kind}`,
        `Any pending ${kind} case`,
        `Have any ${kind} case`,
        `Have you any pending ${kind}`,
        `Your pending ${kind}`,
        `Are you facing any ${kind}`,
      ]),
    ],
    {
      exact: ['Pending court cases', 'Pending court case', 'Pending criminal cases', 'Court cases'],
    },
  ),
];

/** How a citizenship of one of the four is asked, beside `citizenship` (`en-ng-gh-ph.ts`). */
export const WAYS_TO_BE_A_CITIZEN = [
  'Citizen by birth',
  'Citizenship by birth',
  'Citizen by naturalization',
  'Citizen by naturalisation',
  'Citizen by registration',
  'Citizenship by',
  'Nationality at birth',
  'Dual citizenship',
  'Dual nationality',
  'Dual citizen',
  'Dual national',
  'Which country are you a citizen',
  'What country are you a citizen',
  'Which country or countries are you a citizen',
  'What country or countries are you a citizen',
  'Which countries are you a citizen',
];

/** The same as a status the person ticks: "ECOWAS citizen", "Non-Liberian". */
export const bareStatuses = (id: string, exact: readonly string[]): Questions => [
  there(id, askedOfTraits(['refugee', 'asylum seeker']), {
    exact: ['Citizen', 'Non-citizen', 'Alien', 'Foreigner', 'Refugee', ...exact],
  }),
];

/**
 * Longer ways a form asks for a document or a number: "Your identity card", "Maltese identity card",
 * "Identity card/passport", "NIN details". The bare names alone stand in `bareNames`, since other countries'
 * forms keep them. Each is a whole label, so "Your NI team" and work with such papers stay ordinary; only
 * "your identity card" counts inside any label (`yourCards`).
 */
export const askedInFull = (people: string, ...names: readonly string[]): string[] =>
  names.flatMap((name) => [
    ...[
      ...['Your', "Applicant's", 'Applicant', 'Valid', 'Current', 'Enter', 'Enter your', 'Provide'],
      ...[
        'Provide your',
        'Please enter',
        'Please enter your',
        'Please provide',
        'Please provide your',
      ],
      ...['Copy of', 'Copy of your', 'Scan of', 'Upload', 'Upload your', 'National', people],
      ...[`${people} national`, `Valid ${people}`],
    ].map((before) => `${before} ${name}`),
    ...['details', 'detail', 'information', 'info', 'copy', 'reference', 'ref', 'expiry date'].map(
      (after) => `${name} ${after}`,
    ),
    ...['passport', 'passport number', 'passport no', 'residence permit', 'NIN'].flatMap((other) =>
      ['/', ' / ', ' or ', ' and '].flatMap((between) => [
        `${name}${between}${other}`,
        `${other}${between}${name}`,
      ]),
    ),
  ]);
/** "What is your identity card?", "Please state your ID card": the person's own, in any label. */
export const yourCards = (...names: readonly string[]): string[] =>
  names.map((name) => `Your ${name}`);
