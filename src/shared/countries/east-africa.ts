import { askedOfTraits } from './en-questions';
import type { CountryPack } from './schema';

type Labels = CountryPack['idFields'];

/** The words for a number before or after an ID's name: "NSSF number", "NSSF No". */
export const numbersOf = (...names: readonly string[]): string[] =>
  names.flatMap((name) => ['number', 'No', 'num'].map((word) => `${name} ${word}`));

/** Places a family is from, in the forms' own words: "Home county", "County of origin". */
const HOME_PLACES = [
  ...['county', 'sub-county', 'subcounty', 'sub county', 'ward', 'constituency', 'district'],
  ...['division', 'location', 'sub-location', 'village', 'parish', 'region', 'province', 'area'],
];

/**
 * What the forms of Kenya, Uganda and Tanzania ask beyond the shared questions
 * (`ENGLISH_FORM_QUESTIONS`). They count only on forms for a job in one of the three (`onlyOn`) and take
 * no line out of a resume. Elsewhere an answer to one is kept and used as before, but no model drafts one
 * (`PERSONAL_THERE` in `fill/yourself.ts`), so a phrase here asks about the person themselves:
 * "Describe your work with people living with HIV" stays an ordinary question.
 */
export const EAST_AFRICAN_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  {
    // "Home County", "Home Sub-County", "Home Ward" (Kenya's county boards), "Home District" and "Home
    // Village" (Uganda's), the tribe or the place a family is from: they tell the ethnic community, which
    // Kenya's public employers count (National Cohesion and Integration Act, s. 7). Never the address.
    id: 'home-origin',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: [
        ...HOME_PLACES.flatMap((place) => [
          `Home ${place}`,
          `${place} of origin`,
          `${place} of birth`,
          `Ancestral ${place}`,
          `Native ${place}`,
          `${place} do you come from`,
          `${place} do you hail from`,
          `${place} are you from`,
        ]),
        'Where are you from',
        'Where do you come from',
        'Place of origin',
        'Place of domicile',
        'Ancestral home',
        'Your tribe',
        'Your clan',
        'Your sub-tribe',
        'Which tribe',
        'What tribe',
        'Name of tribe',
        'Name of clan',
        'Tribe do you',
        'Tribe/Clan',
        'Clan/Tribe',
        'Tribe or clan',
        'Ethnic community do you',
        'Your ethnic community',
        'What is your mother tongue',
        'What is your vernacular',
        // Kenya's constitution speaks of minorities and marginalised groups; jobs ask about work with them.
        ...['marginalised', 'marginalized', 'minority', 'arid', 'ASAL'].flatMap((group) => [
          `Are you from a ${group}`,
          `Are you from an ${group}`,
          `Do you come from a ${group}`,
          `Do you come from an ${group}`,
          `Do you belong to a ${group}`,
          `Are you a member of a ${group}`,
          `I belong to a ${group}`,
          `I am a member of a ${group}`,
          `I am from a ${group}`,
        ]),
      ],
    },
    exact: {
      en: [
        ...['Tribe', 'Sub-tribe', 'Clan', 'Totem', 'Ethnic community', 'Ethnicity/Tribe'],
        ...['Tribe/Ethnicity', 'Mother tongue', 'Vernacular'],
        ...['First language', 'Minority group', 'Marginalised group', 'Marginalized group'],
        ...['Marginalised community', 'Marginalized community', 'Minority community'],
        // Swahili, on Tanzanian and Kenyan forms; not checked by a speaker.
        ...['Kabila', 'Kabila lako', 'Ukoo', 'Mahali pa kuzaliwa'],
      ],
    },
  },
  {
    // The bare word is the nationality. Which status gives leave to work is asked, never this
    // ("Kenyan citizen or valid work permit").
    id: 'east-african-nationals',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: [
        ...askedOfTraits([
          ...['Kenyan', 'Ugandan', 'Tanzanian', 'Zanzibari', 'East African'],
          ...['Kenyan citizen', 'Ugandan citizen', 'Tanzanian citizen', 'citizen of Kenya'],
          ...['citizen of Uganda', 'citizen of Tanzania', 'EAC citizen', 'East African citizen'],
          ...['Kenyan national', 'Ugandan national', 'Tanzanian national', 'EAC national'],
          ...['East African national', 'citizen of an EAC', 'citizen of an East African'],
          'refugee',
        ]),
        'Nature of citizenship',
        'Citizenship by',
        'Citizen by birth',
        'Citizen by registration',
        'Citizen by naturalization',
        'Citizen by naturalisation',
        'Dual citizenship',
        'Dual citizen',
        'Refugee status',
        'Current citizenship',
      ],
    },
    exact: {
      en: [
        ...['Citizen', 'Refugee', 'Citizenship(s)', 'Uraia', 'Kenyan', 'Ugandan', 'Tanzanian'],
        ...['Kenyan citizen', 'Ugandan citizen', 'Tanzanian citizen', 'EAC citizen'],
      ],
    },
    except: {
      en: [
        ...['Kenyan citizen', 'Ugandan citizen', 'Tanzanian citizen', 'East African citizen'],
        ...['citizen of Kenya', 'citizen of Uganda', 'citizen of Tanzania', 'EAC citizen'],
      ].flatMap((status) =>
        [' or', '/', ' /', ' resident', ' permanent'].map((next) => `${status}${next}`),
      ),
    },
  },
  {
    // All three laws name the HIV status. Never "living with HIV" alone: health jobs ask about work.
    id: 'hiv-status',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: [
        'Your HIV status',
        'Your HIV/AIDS status',
        'Are you HIV',
        'Are you living with HIV',
        'I am living with HIV',
        'Do you have HIV',
        'Your HIV test',
        'Been tested for HIV',
        'Your COVID-19 vaccination',
        'Are you vaccinated',
        'Are you fully vaccinated',
      ],
    },
    exact: { en: ['HIV status', 'HIV/AIDS status', 'HIV', 'Vaccination status', 'Blood group'] },
  },
  {
    // What county boards and hospitals ask beside "Disability", which counts on every form.
    id: 'living-with-disability',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: [
        'Do you suffer from any physical',
        'Do you have any impairment',
        'Do you suffer from',
        'Do you have a chronic',
        'Do you have any chronic',
        'Do you have any underlying',
        'NCPWD registration',
        'Nature of impairment',
        'Registered with NCPWD',
        'National Council for Persons with Disabilities',
        'National Council for People with Disabilities',
        'National Fund for the Disabled',
        ...askedOfTraits(['PWD', 'PLWD', 'person living with disability', 'person with albinism']),
      ],
    },
    exact: { en: ['PWD', 'PLWD', 'PWD status', 'NCPWD', 'Ulemavu', 'Albinism'] },
  },
  {
    // Merged with the shared one: its id makes any wording of a conviction the person's.
    id: 'record-of-offences',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: [
        'Certificate of good conduct',
        'Good conduct certificate',
        'Certificate of police clearance',
        'Subject of a probation order',
        'Subject of probation order',
        'Been placed on probation by a court',
        'Involved in criminal charges',
        'Interpol clearance',
        'Do you have a police case',
        ...['a pending', 'any pending'].flatMap((pending) =>
          ['court', 'case', 'criminal', 'charges', 'police'].map(
            (what) => `Do you have ${pending} ${what}`,
          ),
        ),
        'Any pending court case',
        'Any pending criminal case',
        'Been charged in court',
        'Been charged in a court',
        'Been charged with',
      ],
    },
  },
  {
    // Loans, debts and clearances that public employers ask for (Kenya's "Chapter Six" papers): Alex's
    // own call, after Kenya's law on data protection, which names property details, and Uganda's and
    // Tanzania's, which name financial information.
    id: 'clearances-and-loans',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: [
        'HELB clearance',
        'HELB certificate',
        'HELB compliance',
        'HELB loan',
        'HESLB loan',
        'HESLB clearance',
        'CRB clearance',
        'CRB certificate',
        'CRB status',
        'Listed with CRB',
        'Listed by CRB',
        'Listed by the Credit Reference Bureau',
        'Credit Reference Bureau clearance',
        'EACC clearance',
        'Ethics and Anti-Corruption Commission clearance',
        'KRA clearance',
        'Your tax compliance certificate',
        'Do you have any loans',
        'Do you have any outstanding loans',
        'Do you have any debts',
        'Are you bankrupt',
        'Declared bankrupt',
        'Adjudged bankrupt',
      ],
    },
    exact: {
      en: [
        ...['HELB', 'HESLB', 'CRB', 'Tax compliance certificate', 'Tax compliance'],
        ...['Student loan', 'Bankruptcy', 'Chapter Six clearance'],
      ],
    },
  },
  {
    // The Electoral Commission of Uganda asks the parents' names, "alive or dead", and the spouse's; the
    // Education Service Commission "Father/Guardian".
    id: 'parents-names',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: [
        ...[
          'Father',
          'Mother',
          'Guardian',
          'Husband',
          'Wife',
          'Spouse',
          'Parent',
          'Grandfather',
        ].flatMap((who) => [
          `${who}'s name`,
          `${who}'s names`,
          `${who}'s full name`,
          `Name of ${who}`,
          `Names of ${who}`,
          `Name of your ${who}`,
        ]),
        "Parents' names",
        'Names of parents',
        'Names of children',
        'Name of children',
        'Names and ages of children',
        'Ages of children',
        'Number of wives',
        'Father/Guardian',
        'Alive or dead',
        'Alive/dead',
        'Living or deceased',
        'Name of husband/wife',
      ],
    },
    exact: {
      en: ['Father', 'Mother', 'Husband', 'Wife', 'Spouse', 'Guardian', 'Siblings', 'Parents'],
    },
  },
  {
    id: 'person-to-contact',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: [
        'Alternative contact person',
        'Alternate contact person',
        'Relationship with applicant',
        'Relationship to next of kin',
      ],
    },
    exact: { en: ['NOK', 'Kin'] },
  },
  {
    // Bare words that ask about the person only on these countries' forms: elsewhere a box labelled "Community"
    // is an essay, kept and drafted as before (`yourself.ts`).
    id: 'east-african-bare-words',
    onlyOn: 'country',
    formOnly: true,
    labels: { en: ['Contact person'] },
    exact: { en: ['Community', 'Domicile', 'Origin', 'Loans', 'Relationship'] },
  },
  {
    id: 'honorific',
    onlyOn: 'country',
    formOnly: true,
    labels: {},
    exact: {
      en: [
        ...['Salutation', 'Honorific', 'Prof/Dr/Mr/Mrs/Miss/Ms', 'Prof/Dr/Mr/Mrs/Miss/Ms/Rev'],
        ...['Dr/Mr/Mrs/Miss', 'Mr./Mrs./Ms.', 'Mr./Mrs./Miss', 'Title Prof/Dr/Mr/Mrs/Miss/Ms/Rev'],
      ],
    },
  },
  {
    // Swahili words for questions of the shared list. Swahili is no form language of Alex: these only leave
    // more to the person. Not checked by a speaker.
    id: 'swahili-questions',
    onlyOn: 'country',
    formOnly: true,
    labels: {},
    exact: {
      en: [
        ...['Jinsia', 'Jinsi', 'Dini', 'Umri', 'Hali ya ndoa', 'Tarehe ya kuzaliwa', 'Utaifa'],
        ...['Picha', 'Watoto', 'Idadi ya watoto', 'Hali ya afya'],
      ],
    },
  },
];

/** Accounts and papers the forms of all three ask for. Labels that name the number are never kept anywhere. */
export const EAST_AFRICAN_ID_FIELDS: Labels = [
  {
    id: 'passport',
    labels: { en: ['Passport number', 'Passport No'] },
  },
  {
    id: 'driving-licence',
    onlyOn: 'country',
    formOnly: true,
    labels: { en: numbersOf('Driving licence', 'Driving license', 'Driving permit') },
  },
  {
    // Shared with `rw.ts`: only on forms, since elsewhere it is a project's or an ordinary word. An
    // answer to one is never kept.
    id: 'bare-names',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: [
        'ID number',
        'ID No',
        'ID card number',
        'ID card No',
        'National ID',
        'National identity card',
        'National identity number',
        'National identification',
        'Identification number',
        'Identification No',
        'Identity number',
        'Identity card number',
        'Identity card No',
        'ID or passport',
        'ID/passport',
        'Passport or ID',
        'Passport/ID',
        'Alien ID',
        'Alien card number',
        'Refugee ID',
        'Birth certificate number',
        'Birth certificate No',
        'Birth certificate entry number',
        'Tax identification number',
        'Taxpayer identification number',
        'Social security number',
        'Work permit number',
        'Work permit No',
        'Foreigner certificate',
        'Copy of ID',
        'Copy of your ID',
        'ID copy',
        'Scanned ID',
      ],
    },
  },
  {
    id: 'bank-account',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: [
        'Bank account number',
        'Bank account details',
        'Bank details',
        'Account number',
        'Account No',
        'Bank branch',
        'Branch code',
      ],
    },
    exact: { en: ['Bank account', 'A/C No'] },
  },
  {
    // The account goes by the phone: "Telephone contact" is asked as a phone, an account never.
    id: 'mobile-money',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: [
        'Registered on M-Pesa',
        'Registered for M-Pesa',
        'Registered on mobile money',
        'Registered for mobile money',
        ...numbersOf(
          ...['M-Pesa', 'MPesa', 'M Pesa', 'Mobile money', 'Airtel Money', 'MTN MoMo', 'MoMo'],
          ...['Tigo Pesa', 'TigoPesa', 'Mixx by Yas', 'HaloPesa', 'T-Kash', 'Till', 'Paybill'],
        ),
      ],
    },
  },
  {
    // Public servants' payroll and file numbers, and the number of an exam, by which its results are
    // found ("Form IV Index Number", "KCSE Index Number"): Alex's own call.
    id: 'payroll-and-exam-numbers',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: [
        ...numbersOf('Personal', 'Employment', 'Personal/Employment', 'Payroll', 'IPPD', 'IPPS'),
        ...numbersOf('Personal file', 'PF', 'P/F', 'Computer', 'Check', 'Cheque'),
        ...numbersOf('Index', 'KCSE index', 'KCPE index', 'UCE index', 'UACE index', 'CSEE index'),
        ...numbersOf('Form IV index', 'Form four index', 'Form VI index', 'Form six index'),
        ...numbersOf('Certificate of good conduct', 'Good conduct', 'HELB', 'HESLB', 'NCPWD'),
      ],
    },
  },
];
