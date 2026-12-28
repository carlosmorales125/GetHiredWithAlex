import { each, there } from './en-questions';
import type { CountryPack } from './schema';

type Questions = CountryPack['sensitiveQuestions'];

/**
 * Personal words on the forms of Samoa, Tonga, Tuvalu and Kiribati. A form may put them in any wording, so there
 * they count anywhere in a label, and only the uses for work listed here are let off: a wording nobody
 * thought of is left to the person. On other countries' forms the bare words are ordinary, and only a question
 * that asks them of the person counts (`ASKED_OF_THE_PERSON`).
 */
const ILLNESSES = [
  ...['tuberculosis', 'TB', 'hepatitis', 'HIV', 'AIDS', 'diabetes', 'hypertension', 'epilepsy'],
  ...['asthma', 'cancer', 'malaria', 'dengue', 'leprosy', 'filariasis', 'covid', 'heart disease'],
  ...['illness', 'illnesses', 'disease', 'diseases'],
];
const VACCINES = [
  ...['vaccinated', 'vaccination', 'vaccinations', 'vaccine', 'vaccines', 'immunized'],
  ...['immunised', 'immunization', 'immunizations', 'immunisation', 'immunisations'],
];
const HEALTH = [
  ...['health', 'medical', 'medically', 'medication', 'medications', 'sickness', 'surgery'],
  ...['hospitalized', 'hospitalised', 'diabetic', 'pregnancy'],
];
const FAITHS = [
  ...['Christian', 'Catholic', 'Methodist', 'Protestant', 'Mormon', 'LDS', 'Adventist'],
];
const CHURCH = [
  ...['church', 'churches', 'congregation', 'denomination', 'denominations', 'pastor', 'faith'],
  ...['religion', 'religious', 'baptism', 'baptized', 'baptised', 'worship', 'latter-day saint'],
];
const RANKS = [
  ...['matai', 'chief', 'chiefs', 'chiefly', 'noble', 'nobles', 'nobility', 'kāinga', 'kainga'],
];
const RECORD = [
  ...['deported', 'deportation', 'deportee', 'overstayed', 'banished', 'banishment'],
  ...['convicted', 'conviction', 'convictions', 'offence', 'offences', 'offense', 'offenses'],
  ...['crime', 'crimes', 'criminal', 'arrested', 'arrest', 'imprisoned', 'imprisonment'],
  ...['prison', 'jail', 'court', 'police', 'bankrupt', 'bankruptcy', 'debt', 'debts'],
];
/** A visa or a border refused, in the words forms join in any order. */
const REFUSALS = each(
  ['refused', 'denied', 'refusal', 'cancelled', 'canceled', 'removed from', 'expelled from'],
  ['visa', 'visas', 'entry', 'country', 'countries'],
);

const after = (nouns: readonly string[], work: readonly string[]) =>
  nouns.flatMap((noun) => work.map((one) => `${noun} ${one}`));
const before = (work: readonly string[], nouns: readonly string[]) =>
  work.flatMap((one) => nouns.map((noun) => `${one} ${noun}`));

const CARE = [
  ...['program', 'programs', 'programme', 'programmes', 'project', 'projects', 'campaign'],
  ...['campaigns', 'control', 'research', 'nursing', 'prevention', 'patients', 'clinic', 'care'],
];
/** What the words mean at work. Longer phrases first: each is taken out of the label in turn. */
const AT_WORK = [
  ...['occupational health and safety', 'workplace health and safety', 'health and safety'],
  ...['health & safety', 'public health', 'community health', 'environmental health'],
  ...['primary health care', 'primary health', 'animal health', 'plant health', 'soil health'],
  ...['mental health services', 'mental health nursing', 'mental health worker'],
  ...['ministry of health', 'department of health', 'health ministry', 'health department'],
  ...after(
    ['health', 'medical'],
    [
      ...['care', 'sector', 'services', 'service', 'worker', 'workers', 'officer', 'officers'],
      ...['centre', 'centres', 'center', 'centers', 'clinic', 'facility', 'facilities', 'board'],
      ...['education', 'promotion', 'professional', 'professionals', 'policy', 'systems', 'system'],
      ...['degree', 'school', 'equipment', 'supplies', 'supply', 'records', 'terminology', 'staff'],
      ...['laboratory', 'coding', 'billing', 'assistant', 'practice', 'council', 'research'],
      ...['program', 'programs', 'project', 'projects', 'insurance', 'benefits', 'students'],
    ],
  ),
  ...before(['treating', 'patients with', 'training in', 'trained in'], ILLNESSES),
  ...after(ILLNESSES, CARE),
  ...after(['vaccination', 'vaccine', 'immunization', 'immunisation'], CARE),
  ...['vaccine storage', 'vaccine delivery', 'surgery ward', 'disease surveillance'],
  ...after(FAITHS, [
    ...['counsellor', 'counselor', 'chaplain', 'teacher', 'school', 'schools', 'school teacher'],
    ...['youth worker', 'charity', 'publisher', 'hospital', 'university', 'college'],
  ]),
  ...after(
    ['church', 'faith', 'religious'],
    [
      ...['groups', 'group leaders', 'organizations', 'organisations', 'organization', 'schools'],
      ...['organisation', 'school', 'administration', 'administrator', 'accounts', 'leaders'],
      ...['education', 'studies', 'based organizations', 'based organisations', 'networks'],
    ],
  ),
  ...['faith based', 'work in health', 'medical registration', 'court experience'],
  ...['in good faith', 'good faith', 'cash denominations', 'note denominations'],
  ...after(
    ['chief'],
    [
      ...['executive officer', 'executive', 'executives', 'financial officer', 'operating officer'],
      ...['technology officer', 'information officer', 'medical officer', 'engineer', 'officer'],
      ...['officers', 'mate', 'cook', 'chef', 'steward', 'secretary', 'justice', 'inspector'],
      ...['of staff', 'of party', 'auditor', 'editor', 'economist', 'statistician', 'pharmacist'],
      ...['nurse', 'nursing officer', 'accountant', 'librarian', 'surveyor', 'pilot', 'clerk'],
      ...['electoral officer', 'superintendent', 'supervisor', 'architect', 'scientist'],
    ],
  ),
  ...['in chief', 'noble gas', 'noble gases', 'noble metals'],
  ...after(
    ['criminal'],
    ['law', 'justice', 'justice system', 'investigation', 'investigations', 'procedure'],
  ),
  ...['crime prevention', 'fraud offences', 'traffic offences'],
  ...after(
    ['police'],
    ['officer', 'officers', 'service', 'services', 'force', 'records systems', 'department'],
  ),
  ...['prison officer', 'prison service', 'prison services', 'supreme court', 'magistrates court'],
  ...after(
    ['court'],
    ['clerk', 'reporter', 'registry', 'registrar', 'interpreter', 'documents', 'procedures'],
  ),
  ...['tennis court', 'food court', 'land court', 'court case you managed'],
  ...after(['debt'], ['collection', 'collector', 'recovery', 'management']),
  ...['bad debts', 'bad debt', 'giving vaccines', 'give vaccines', 'administering vaccines'],
  // Work with a community, never "your church" or "your chief".
  ...before(
    [
      ...['working with', 'work with', 'worked with', 'experience with', 'engage', 'engaging'],
      ...['supporting', 'consulting', 'consulted', 'and', 'councils and', 'traditional'],
    ],
    ['churches', 'chiefs', 'nobles', 'village chiefs', 'matai and village councils'],
  ),
];

const FAMILY = [
  ...['your family', 'your father', 'your mother', 'your parents', 'your grandparents'],
  ...['your ancestors', 'your relatives', 'your spouse', 'your household'],
];
const PLACES = ['village', 'villages', 'island', 'islands', 'atoll', 'district'];
/** Where a person comes from, in any order of the words. Where one lives now is an address. */
const ORIGINS = each(PLACES, [
  ...FAMILY,
  ...['were you born', 'you belong', 'you grow up', 'you grew up', 'you raised', 'you descend'],
  ...['you originally', 'you come from', 'are you from', 'you are from', 'your roots'],
]);
/** "Are you from Savai'i or Upolu?": an island group is where the family is from. */
const ISLANDS = [
  ...["Savai'i", 'Savaii', 'Upolu', 'Manono', 'Tongatapu', "Vava'u", 'Vavau', "Ha'apai", 'Haapai'],
  ...["'Eua", 'Eua', 'Niuas', 'Funafuti', 'Vaitupu', 'Nanumea', 'Nanumaga', 'Nanumanga', 'Nui'],
  ...['Niutao', 'Nukufetau', 'Nukulaelae', 'Niulakita', 'Tarawa', 'Kiritimati', 'Abaiang'],
  ...['Abemama', 'Butaritari', 'Tabiteuea', 'Banaba', 'Beru', 'Nonouti', 'Onotoa', 'Marakei'],
  ...['Samoa', 'Tonga', 'Tuvalu', 'Kiribati'],
];
const FROM = ['are you from', 'you are from', 'do you come from', 'is your family from'];

const YOU = ['are you', 'were you', 'have you', 'do you hold', 'has anyone', 'your'];
const HAD = [
  ...['ever had', 'you had', 'you have', 'suffer from', 'suffered from', 'treated for', 'your'],
  ...['diagnosed with', 'tested positive', 'your family'],
];

/** Every mention, on forms for a job in one of the four. */
const ANY_MENTION: Questions[number] = {
  ...there('pacific-personal-words', [
    ...ILLNESSES,
    ...VACCINES,
    ...HEALTH,
    ...FAITHS,
    ...CHURCH,
    ...RANKS,
    ...RECORD,
  ]),
  except: { en: AT_WORK },
};

/** A question that asks one of them of the person: never drafted or kept, on any country's form. */
const ASKED_OF_THE_PERSON: Questions[number] = {
  ...there('pacific-asked-of-you', [...before(['name of your', 'who is your'], RANKS)], {
    words: [
      ...REFUSALS.flatMap((set) =>
        ['have you', 'were you', 'you ever'].map((who) => [...set, who]),
      ),
      ...each(
        ['have you', 'were you', 'has anyone', 'you or'],
        [...['deported', 'overstayed', 'banished']],
      ),
      ...each(HAD, ILLNESSES),
      ...each(['past', 'any', 'previous'], ['illness', 'illnesses']),
      ['court', 'ordered you'],
      ...each(['health reason', 'health reasons'], ['you', 'your']),
      ...each(['are you', 'have you', 'your'], VACCINES),
      ...each(['do you', 'are you', 'your'], ['medication', 'medications', 'health condition']),
      ...each(
        ['your', 'do you', 'any', 'have you'],
        ['health conditions', 'medical condition', 'medical conditions'],
      ),
      ...each(YOU, ['matai', 'chiefly', 'nobility']),
      ...each(FAMILY, ['matai', 'chief', 'noble']),
      ...each(['are you', 'vouch for you', 'your'], ['noble', 'village chief']),
      ...each(['which', 'what', 'your', 'are you'], ['congregation', 'denomination']),
      ...each(['are you', 'were you'], ['active in a church', 'baptized', 'baptised']),
      ...each(['faith'], ['raised', 'you practice', 'you practise', 'you belong']),
      ...ORIGINS,
      ...each(FROM, ISLANDS),
    ],
  }),
  except: { en: AT_WORK },
};

/** The peoples of the four and of the islands beside them. */
const PEOPLES = [
  ...['Samoan', 'Tongan', 'Tuvaluan', 'I-Kiribati', 'Gilbertese', 'Banaban', 'Polynesian'],
  ...['Micronesian', 'Melanesian', 'Fijian', 'Tokelauan', 'Niuean', 'Pacific Islander'],
];
const LANGUAGES = ['Samoan', 'Tongan', 'Tuvaluan', 'Gilbertese', 'Fijian', 'English'];
/**
 * A people named in a question about the person or the family, whatever else it says: "Are you part Samoan
 * or part Tongan?". A language, money and work with others are no such question.
 */
const OWN_PEOPLE: Questions[number] = {
  ...there('pacific-peoples', [], {
    words: each(['are you', 'you are', 'i am', 'part', ...FAMILY], PEOPLES),
  }),
  except: {
    en: [
      // Pairs first: "fluent in Samoan or Tongan", but never "part Samoan or Tongan".
      ...['fluent in', 'speak', 'read', 'write', 'speak and write', 'read and write'].flatMap(
        (how) =>
          LANGUAGES.flatMap((one) => [
            ...LANGUAGES.flatMap((other) =>
              ['or', 'and'].map((join) => `${how} ${one} ${join} ${other}`),
            ),
            `${how} ${one}`,
          ]),
      ),
      ...before(['in', 'understand', 'teach'], LANGUAGES),
      ...after(PEOPLES, [
        ...['language', 'languages', 'speaker', 'speakers', 'speaking', 'interpreter', 'tala'],
        ...['translator', 'dollars', 'culture', 'history', 'government', 'customers', 'clients'],
        ...['community', 'communities', 'students', 'families', 'law', 'company', 'market'],
      ]),
    ],
  },
};

export const PACIFIC_WORDS: Questions = [ANY_MENTION, ASKED_OF_THE_PERSON, OWN_PEOPLE];
