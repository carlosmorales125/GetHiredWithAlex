import { each, there } from './en-questions';
import type { CountryPack } from './schema';

type Questions = CountryPack['sensitiveQuestions'];

const ILLNESSES = [
  ...['tuberculosis', 'TB', 'hepatitis', 'HIV', 'AIDS', 'diabetes', 'hypertension', 'epilepsy'],
  ...['asthma', 'cancer', 'malaria', 'dengue', 'leprosy', 'filariasis', 'covid', 'heart disease'],
  ...['illness', 'illnesses', 'disease', 'diseases'],
];
const FAITHS = [
  ...['Christian', 'Catholic', 'Methodist', 'Protestant', 'Mormon', 'LDS', 'Adventist'],
];
const PEOPLES = [
  ...['Samoan', 'Tongan', 'Tuvaluan', 'I-Kiribati', 'Gilbertese', 'Banaban', 'Polynesian'],
  ...['Micronesian', 'Melanesian', 'Fijian', 'Tokelauan', 'Niuean', 'Pacific Islander'],
];
const FAMILY = [
  ...['your family', 'your father', 'your mother', 'your parents', 'your grandparents'],
  ...['your ancestors', 'your relatives', 'your spouse', 'your household'],
];
/** Names of jobs that hold a rank or a faith. */
const JOB_NAMES = [
  ...['executive officer', 'executive', 'financial officer', 'engineer', 'officer', 'mate']
    .concat(['cook', 'steward', 'secretary', 'accountant', 'of staff'])
    .map((job) => `chief ${job}`),
  ...FAITHS.flatMap((faith) =>
    ['counsellor', 'counselor', 'chaplain', 'hospital experience'].map(
      (work) => `${faith} ${work}`,
    ),
  ),
];
/** A visa or a border refused, in the words forms join in any order. */
const REFUSALS = each(
  ['refused', 'denied', 'refusal', 'cancelled', 'canceled', 'removed from', 'expelled from'],
  ['visa', 'visas', 'entry', 'country', 'countries'],
);
/** Where a person comes from, in any order of the words. Where one lives now is an address. */
const ORIGINS = each(
  ['village', 'villages', 'island', 'islands', 'atoll', 'district'],
  [
    ...FAMILY,
    ...['were you born', 'you belong', 'you grow up', 'you grew up', 'you raised', 'you descend'],
    ...['you originally', 'you come from', 'are you from', 'you are from', 'your roots'],
  ],
);
/** "Are you from Savai'i or Upolu?": an island is where the family is from. */
const FROM_AN_ISLAND = each(
  ['are you from', 'you are from', 'do you come from', 'is your family from'],
  [
    ...["Savai'i", 'Savaii', 'Upolu', 'Manono', 'Tongatapu', "Vava'u", 'Vavau', "Ha'apai"],
    ...['Haapai', "'Eua", 'Eua', 'Niuas', 'Funafuti', 'Vaitupu', 'Nanumea', 'Nanumaga', 'Nui'],
    ...['Nanumanga', 'Niutao', 'Nukufetau', 'Nukulaelae', 'Niulakita', 'Tarawa', 'Kiritimati'],
    ...['Abaiang', 'Abemama', 'Butaritari', 'Tabiteuea', 'Banaba', 'Beru', 'Nonouti', 'Onotoa'],
    ...['Marakei', 'Samoa', 'Tonga', 'Tuvalu', 'Kiribati'],
  ],
);

/**
 * Personal words on the forms of Samoa, Tonga, Tuvalu and Kiribati. A form may put them in any wording, so
 * there they count anywhere in a label. The one way out is a label that starts as a question about work and
 * says nothing of the person after it (`asksOnlyAboutWork` in `fill/pacific-questions.ts`): a work question left to the
 * person costs them a moment, and a personal one drafted or kept can't be taken back. Only names of jobs
 * and offices that hold such a word are cut out (`except`). On other countries' forms the bare
 * words are ordinary.
 */
const ANY_MENTION: Questions[number] = {
  ...there(
    'pacific-personal-words',
    [
      ...ILLNESSES,
      ...['vaccinated', 'vaccination', 'vaccinations', 'vaccine', 'vaccines', 'immunized'],
      ...['immunised', 'immunization', 'immunizations', 'immunisation', 'immunisations'],
      ...['health', 'medical', 'medically', 'medication', 'medications', 'sickness', 'surgery'],
      ...['hospitalized', 'hospitalised', 'diabetic', 'pregnancy'],
      ...FAITHS,
      ...['church', 'churches', 'congregation', 'denomination', 'denominations', 'pastor'],
      ...['faith', 'religion', 'religious', 'baptism', 'baptized', 'baptised', 'worship'],
      'latter-day saint',
      ...['matai', 'chief', 'chiefs', 'chiefly', 'noble', 'nobles', 'nobility', 'kāinga'],
      'kainga',
      ...['deported', 'deportation', 'deportee', 'overstayed', 'banished', 'banishment'],
      ...['convicted', 'conviction', 'convictions', 'offence', 'offences', 'offense'],
      ...['offenses', 'crime', 'crimes', 'criminal', 'arrested', 'arrest', 'imprisoned'],
      ...['imprisonment', 'prison', 'jail', 'court', 'police', 'bankrupt', 'bankruptcy'],
      ...['debt', 'debts'],
    ],
    {
      words: [
        ...REFUSALS,
        ...ORIGINS,
        ...FROM_AN_ISLAND,
        ...each(['are you', 'you are', 'i am', "i'm", 'part', ...FAMILY], PEOPLES),
      ],
    },
  ),
  except: {
    en: [
      ...['health and safety', 'health & safety', 'ministry of health', 'department of health'],
      ...['in good faith', 'criminal law'],
      ...JOB_NAMES,
    ],
  },
};

/**
 * Questions that ask such things of the person outright: never drafted or kept, on any country's form, and
 * never let off. A closed list, since on other forms these words are mostly about work.
 */
const ASKED_OF_THE_PERSON: Questions[number] = {
  ...there(
    'pacific-asked-of-you',
    [
      ...['your matai', 'your vaccinations', 'are you vaccinated', 'have you been vaccinated'],
      ...['your medical records', 'do you need medical care', 'are you taking medication'],
      ...['do you take any medication', 'do you take medication', 'your congregation'],
      ...['faith were you raised', 'in any church groups', 'under criminal investigation'],
      ...['do you have any traffic offences', 'do you have bad debts', 'do you have any debts'],
      ...['a debt management plan', 'illnesses have you had', 'court ever ordered you'],
      ...FAITHS.map((faith) => `are you ${faith}`),
      ...[
        'or a chief',
        'or a noble',
        'your debts',
        'your illness',
        'your illnesses',
        'any illness',
      ],
      ...['any illnesses', 'past illness', 'past illnesses', 'previous illnesses'],
      ...['any health condition', 'any health conditions', 'your health conditions'],
      ...['any medical condition', 'any medical conditions', 'your medical conditions'],
      ...['any vaccination', 'any vaccinations', 'vaccines missing', 'your church post'],
      ...['do you belong to a village', 'you were a patient'],
      ...FAITHS.map((faith) => `or a ${faith}`),
      ...ILLNESSES.map((illness) => `do you have ${illness}`),
    ],
    {
      words: [
        ...REFUSALS.flatMap((set) => ['have you', 'were you'].map((who) => [...set, who])),
        ...each(
          ['have you', 'were you', 'has anyone', 'you or'],
          ['deported', 'overstayed', 'banished'],
        ),
        ...each(
          [
            ...['have you ever had', 'have you had', 'suffer from', 'suffered from', 'treated for'],
            ...['diagnosed with', 'are you receiving', 'are you enrolled', 'do you live with'],
          ],
          ILLNESSES,
        ),
        ...each(['did you have'], ILLNESSES),
        ...each(['health reason', 'health reasons'], ['you', 'your']),
        ...each(
          ['do you attend', 'as a member', 'attendance', 'baptism', 'your personal experience'],
          ['church'],
        ),
        ...each(['vouch for you'], ['chief', 'noble', 'matai', 'pastor']),
        ['matai', 'pastor'],
        ...each(['of your own', 'are you still managing'], ['debt', 'debts']),
        ['are you', 'dealing with', 'court case'],
        ...each(['are you', 'has anyone', ...FAMILY], ['matai']),
        ...each(FAMILY, ['chief', 'noble', ...PEOPLES]),
        ...each(['are you part', 'are you half'], PEOPLES),
        ...each(
          ['you identify as', "i'm", 'i am', 'a practising', 'a practicing', 'raised'],
          FAITHS,
        ),
        ...each(
          ['are you managing', 'are you currently managing', 'against you'],
          ['debt', 'debts', 'court case', 'court cases', 'criminal investigation'],
        ),
        ...ORIGINS.filter(([, whose]) => whose!.startsWith('your')),
        ...FROM_AN_ISLAND,
      ],
    },
  ),
  except: {
    en: [
      ...JOB_NAMES,
      ...['campaign', 'campaigns', 'program', 'programs', 'project', 'projects'].map(
        (work) => `any vaccination ${work}`,
      ),
      // "Do you have cancer research experience?" is about work.
      ...ILLNESSES.flatMap((illness) =>
        ['research', 'nursing', 'care experience', 'control', 'program', 'counselling']
          .concat(['counseling', 'training', 'testing', 'prevention', 'management experience'])
          .map((work) => `do you have ${illness} ${work}`),
      ),
    ],
  },
};

export const PACIFIC_WORDS: Questions = [ANY_MENTION, ASKED_OF_THE_PERSON];
