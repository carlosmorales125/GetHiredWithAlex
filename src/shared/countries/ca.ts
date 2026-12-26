import { joinLabels } from './es-questions';
import { FRENCH_FORM_QUESTIONS } from './fr-questions';
import type { CountryPack } from './schema';

/**
 * What Canadian forms ask beyond `FRENCH_FORM_QUESTIONS`, in English and French. Nearly all of
 * these words are on US forms too, where Alex asks them or answers them from the US answers, so
 * they count only on forms for a job in Canada (`onlyOn`). The employment equity questions count
 * where the job's country is unknown too, as the US equal-opportunity ones do: US answers never
 * fill them.
 */
const CANADIAN_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  {
    // The questionnaire itself, and its question of which groups one belongs to.
    id: 'employment-equity',
    onlyOn: 'country-or-unknown',
    formOnly: true,
    labels: {
      en: [
        'Self-identification',
        'Self-identify',
        'Designated group',
        'Designated groups',
        'Employment equity group',
        'Employment equity groups',
        'Employment equity questionnaire',
        'Employment equity survey',
        'Equity-deserving group',
        'Equity-seeking group',
        'Equity group',
        'Equity groups',
      ],
      fr: [
        'Auto-identification',
        'Autodéclaration',
        'Groupe désigné',
        'Groupes désignés',
        'Groupe visé',
        'Groupes visés',
        "Questionnaire d'équité en matière d'emploi",
        "Accès à l'égalité en emploi",
      ],
    },
    exact: { en: ['Employment equity'], fr: ["Équité en matière d'emploi", 'Équité en emploi'] },
  },
  {
    // Indigenous peoples and members of visible minorities. "Experience working with Indigenous
    // communities" is an ordinary question, so a bare name counts only as the whole label.
    id: 'equity-ethnicity',
    onlyOn: 'country-or-unknown',
    formOnly: true,
    labels: {
      en: [
        'Visible minority',
        'Visible minorities',
        'Racialized person',
        'Racialized group',
        'Racialized identity',
        'Racialised group',
        'Are you racialized',
        'Are you Indigenous',
        'Are you an Indigenous',
        'Are you Aboriginal',
        'Are you an Aboriginal',
        'Indigenous status',
        'Indigenous identity',
        'Indigenous ancestry',
        'Aboriginal status',
        'Aboriginal identity',
        'Aboriginal ancestry',
        'Person of colour',
      ],
      fr: [
        'Minorité visible',
        'Minorités visibles',
        'Minorité ethnique',
        'Minorités ethniques',
        'Personne racisée',
        'Groupe racisé',
        'Êtes-vous autochtone',
        'Êtes-vous un autochtone',
        'Êtes-vous une autochtone',
        'Êtes-vous une personne autochtone',
        'Identité autochtone',
        'Statut autochtone',
        'Ascendance autochtone',
        'Personne de couleur',
      ],
    },
    exact: {
      en: [
        'Indigenous',
        'Indigenous person',
        'Indigenous people',
        'Indigenous peoples',
        'Aboriginal',
        'Aboriginal person',
        'Aboriginal people',
        'Aboriginal peoples',
        'First Nations',
        'First Nations, Inuit or Métis',
        'First Nations, Métis or Inuit',
        'Métis',
        'Inuit',
        'Inuk',
        'Racialized',
      ],
      fr: [
        'Autochtone',
        'Autochtones',
        'Personne autochtone',
        'Personnes autochtones',
        'Peuples autochtones',
        'Premières Nations',
        'Métis',
        'Inuit',
        'Inuk',
        'Racisé',
        'Racisée',
      ],
    },
    words: {
      en: [
        ['identify', 'indigenous'],
        ['identify', 'aboriginal'],
        ['identify', 'first nations'],
        ['identify', 'métis'],
        ['identify', 'inuit'],
        ['identify', 'racialized'],
        ['identify', 'racialised'],
        ['consider yourself', 'indigenous'],
        ['consider yourself', 'aboriginal'],
        ...['you are', 'you belong'].flatMap((self) =>
          ['indigenous', 'aboriginal', 'first nations', 'métis', 'inuit', 'racialized'].map(
            (group) => [self, group],
          ),
        ),
      ],
      fr: [
        ['identifiez', 'autochtone'],
        ['identifiez', 'premières nations'],
        ['identifiez', 'métis'],
        ['identifiez', 'inuit'],
        ['identifiez', 'racisée'],
        ['identifiez', 'racisé'],
        ['considérez', 'autochtone'],
        ...['vous êtes', 'vous appartenez'].flatMap((self) =>
          ['autochtone', 'premières nations', 'métis', 'inuit', 'racisé', 'racisée'].map(
            (group) => [self, group],
          ),
        ),
      ],
    },
  },
  {
    id: 'equity-disability',
    onlyOn: 'country-or-unknown',
    formOnly: true,
    labels: {
      en: [
        'Person with disabilities',
        'Do you have disabilities',
        'Your disability',
        'Your disabilities',
        'You have a disability',
        'You are disabled',
      ],
      fr: ['Personne handicapée', 'Limitation fonctionnelle', 'Limitations fonctionnelles'],
    },
    exact: {
      en: ['Persons with disabilities', 'People with disabilities', 'Disabilities'],
      fr: ['Personnes handicapées', 'Handicapé', 'Handicapée'],
    },
    words: {
      en: [['identify', 'disabilities']],
      fr: [
        ['identifiez', 'handicapé'],
        ['identifiez', 'handicapée'],
      ],
    },
  },
  {
    // Women are the fourth designated group. Pronouns tell the gender by another name.
    id: 'equity-gender',
    onlyOn: 'country-or-unknown',
    formOnly: true,
    labels: {
      en: [
        'Are you a woman',
        'Identify as a woman',
        'Identify as female',
        'Gender expression',
        'Transgender',
        'Pronouns',
      ],
      fr: [
        'Êtes-vous une femme',
        'Comme une femme',
        'Comme femme',
        'Identité de genre',
        'Expression de genre',
        'Transgenre',
        'Pronoms',
      ],
    },
    exact: { en: ['Woman', 'Women'], fr: ['Femme', 'Femmes', 'Femme/Homme', 'Homme/Femme'] },
  },
  {
    id: 'equity-orientation',
    onlyOn: 'country',
    formOnly: true,
    labels: { en: ['Two-Spirit'], fr: ['Bispirituel', 'Bispirituelle'] },
    stems: { en: ['lgbt', '2slgbt'], fr: ['lgbt', '2elgbt'] },
  },
  {
    // Human rights commissions: a form may ask whether the person is entitled to work in Canada,
    // never whether by citizenship, permanent residence or a permit.
    id: 'status-in-canada',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: [
        'Canadian citizen',
        'Canadian citizenship',
        'Permanent resident',
        'Permanent residency',
        'Permanent residence',
        'Landed immigrant',
        'Immigration status',
        'Status in Canada',
      ],
      fr: [
        'Citoyen canadien',
        'Citoyenne canadienne',
        'Citoyen(ne) canadien(ne)',
        'Résident permanent',
        'Résidente permanente',
        'Résident(e) permanent(e)',
        'Résidence permanente',
        'Immigrant reçu',
        "Statut d'immigration",
        "Statut d'immigrant",
        'Statut au Canada',
      ],
    },
    except: {
      en: ['Permanent residence address', 'Address of permanent residence'],
      fr: ['Adresse de résidence permanente', 'Adresse de la résidence permanente'],
    },
  },
  {
    // Work authorization by other names on US forms.
    id: 'residency-status',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: ['Citizenship status', 'Residency status'],
      fr: ['Statut de citoyenneté', 'Statut de résidence'],
    },
  },
  {
    id: 'origin',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: ['Place of origin', 'Country of origin', 'Ancestry', 'National origin'],
      fr: ["Lieu d'origine", "Pays d'origine", 'Ascendance', 'Origine nationale'],
    },
  },
  {
    // The first language tells the ethnic origin; which languages a person works in is asked.
    id: 'mother-tongue',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: ['Mother tongue', 'First language learned'],
      fr: ['Langue maternelle', 'Première langue apprise'],
    },
    exact: { en: ['First language'], fr: ['Première langue'] },
  },
  {
    id: 'family-status',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: ['Family status', 'Do you have children', 'Number of dependents', 'Number of dependants'],
      fr: ['Statut familial', 'Statut parental'],
    },
    exact: { en: ['Dependents', 'Dependants', 'Children'] },
  },
  {
    id: 'record-of-offences',
    onlyOn: 'country-or-unknown',
    formOnly: true,
    labels: {
      en: [
        'Convicted',
        'Criminal offence',
        'Criminal conviction',
        'Criminal charges',
        'Record suspension',
      ],
      fr: [
        'Déclaré coupable',
        'Déclarée coupable',
        'Déclaré(e) coupable',
        'Infraction criminelle',
        'Condamnation criminelle',
        'Condamné',
        'Condamnée',
        'Suspension du casier',
        'Antécédents criminels',
      ],
    },
  },
];

/**
 * Canada. Forms in English and in French (most of Quebec's), often both at once ("First name /
 * Prénom"), and often on the same application sites as US forms (Greenhouse, Lever, Workday).
 * Quebec's law and the federal one differ by province; this pack holds what they share.
 *
 * The law: human rights codes forbid asking for their grounds on an application form (Ontario's
 * Code s. 23(2): race, ancestry, place of origin, colour, ethnic origin, citizenship, creed, sex,
 * sexual orientation, record of offences, age, marital and family status, disability). Ontario's
 * and Quebec's commissions name the photo, date of birth, form of address, permanent residency,
 * birthplace, mother tongue and SIN. "Are you legally entitled to work in Canada?" and "Are you 18
 * or older?" are allowed, and Alex answers them from Your details.
 *
 * Employment equity: employers under the Employment Equity Act survey their staff, and many forms
 * ask applicants, whether they are women, Indigenous (Aboriginal peoples in the Act), persons with
 * disabilities or members of visible minorities. The answers are voluntary, and the groups aren't
 * the US ones: they are always left to the person, never filled from the US equal-opportunity
 * answers.
 *
 * ID numbers (guards/private-details.ts): the SIN (numéro d'assurance sociale) is nine digits,
 * 123 456 789. The Code of Practice says not to ask for it on an application. No official text of
 * a check digit was read. "SIN" and "NAS" count only as the whole label on a form: "sin" is Spanish
 * for "without" and a NAS is network storage.
 *
 * The address: number and street, town, province or territory, "A1A 1A1". Provinces have French
 * names on French forms (`CANADIAN_PROVINCES`). Quebec's région administrative isn't the province
 * and isn't kept: asked (`fill/country-keys.ts`).
 *
 * "CA" after a comma is California, never Canada, unless a Canadian place stands before it
 * (`jobs/country.ts`).
 */
export const CA_PACK: CountryPack = {
  code: 'CA',
  languages: ['en', 'fr'],
  formLanguages: ['en', 'fr'],
  idFields: [
    {
      id: 'sin',
      labels: {
        en: ['Social Insurance Number', 'Social Insurance No.', 'SIN number', 'SIN card'],
        fr: [
          "Numéro d'assurance sociale",
          "N° d'assurance sociale",
          "No d'assurance sociale",
          "Carte d'assurance sociale",
          'Numéro de NAS',
        ],
      },
    },
    {
      // Bare, only as the whole label of a field, and never in a resume ("NAS: Synology").
      id: 'bare-names',
      formOnly: true,
      labels: {},
      exact: { en: ['SIN', 'S.I.N.'], fr: ['NAS', 'N.A.S.'] },
    },
    {
      id: 'health-card',
      labels: {
        en: ['Health card number', 'OHIP number'],
        fr: [
          "Numéro d'assurance maladie",
          "Carte d'assurance maladie",
          'Numéro de carte santé',
          'Numéro RAMQ',
        ],
      },
    },
    {
      // The number only: "Do you have a valid driver's licence?" is asked.
      id: 'driving-licence',
      labels: {
        en: ["Driver's licence number", 'Driver licence number', 'Driving licence number'],
        fr: [
          'Numéro de permis de conduire',
          'Numéro du permis de conduire',
          'No de permis de conduire',
        ],
      },
    },
    {
      id: 'passport',
      labels: { en: ['Passport number'], fr: ['Numéro de passeport', 'Numéro du passeport'] },
    },
    {
      id: 'immigration-documents',
      labels: {
        en: [
          'Permanent resident card number',
          'PR card number',
          'Work permit number',
          'Study permit number',
          'Unique client identifier',
          'UCI number',
        ],
        fr: [
          'Numéro de carte de résident permanent',
          'Numéro de permis de travail',
          'Numéro du permis de travail',
          "Numéro de permis d'études",
          'Identificateur unique de client',
        ],
      },
    },
    {
      // Payment details (rule 4g).
      id: 'bank-account',
      labels: {
        en: ['Bank account number', 'Account number', 'Bank details'],
        fr: ['Numéro de compte', 'Compte bancaire', 'Coordonnées bancaires'],
      },
    },
    {
      // The same, by names that a school, a transport company or a US form has too.
      id: 'direct-deposit',
      onlyOn: 'country',
      formOnly: true,
      labels: {
        en: ['Transit number', 'Institution number', 'Direct deposit', 'Void cheque'],
        fr: [
          'Numéro de transit',
          "Numéro d'institution",
          "Numéro d'établissement financier",
          'Dépôt direct',
          'Spécimen de chèque',
        ],
      },
      exact: { en: ['UCI'], fr: ['IUC'] },
    },
  ],
  sensitiveQuestions: joinLabels(FRENCH_FORM_QUESTIONS, CANADIAN_FORM_QUESTIONS),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // Job Bank: no photo ("not the norm in Canada"), and leave out the age.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'Letter' },
  sources: [
    {
      url: 'https://www.ohrc.on.ca/en/iv-human-rights-issues-all-stages-employment/4-designing-application-forms',
      read: '2026-12-26',
      covers:
        "Ontario Human Rights Commission: the grounds a form must not ask about (Code s. 23(2)); no photo, date of birth, birthplace, permanent residency, SIN, form of address or emergency contact; 'legally entitled to work in Canada', 18 or older, and unpardoned offences may be asked",
    },
    {
      url: 'https://www.cdpdj.qc.ca/storage/app/media/publications/formulaire_emploi.pdf',
      read: '2026-12-26',
      covers:
        "Quebec's human rights commission on application forms, in French: no photo, M./Mme/Mlle, date of birth, health insurance or driver's licence number, citizenship or permit, NAS before hiring, pregnancy or mother tongue",
    },
    {
      url: 'https://www.canada.ca/en/employment-social-development/corporate/portfolio/labour/programs/employment-equity/tools-resources/workfore-survey-template.html',
      read: '2026-12-26',
      covers:
        'The federal workforce survey template (English, with its French page): its four questions, on women, Aboriginal persons, persons with a disability and members of a visible minority',
    },
    {
      url: 'https://www.ville.vaudreuil-dorion.qc.ca/uploads/sections/La_Ville/Administration_municipale/Emplois/Questionnaire_auto-identification_LAEE.pdf',
      read: '2026-12-26',
      covers:
        "A Quebec town's self-identification form for applicants (Loi sur l'accès à l'égalité en emploi): women, persons with disabilities, autochtones, visible and ethnic minorities; voluntary and confidential",
    },
    {
      url: 'https://www.chrc-ccdp.gc.ca/individuals/human-rights/about-discrimination',
      read: '2026-12-26',
      covers:
        'The grounds of the Canadian Human Rights Act, genetic characteristics and pardoned convictions included',
    },
    {
      url: 'https://www.priv.gc.ca/en/privacy-topics/privacy-laws-in-canada/the-personal-information-protection-and-electronic-documents-act-pipeda/pipeda_brief/',
      read: '2026-12-26',
      covers:
        'PIPEDA: what is personal information, and that it covers employees of federally regulated organizations; nothing on applicants',
    },
    {
      url: 'https://www.canada.ca/en/employment-social-development/services/sin/reports/code-of-practice.html',
      read: '2026-12-26',
      covers:
        "The SIN Code of Practice: 'Don't ask for the SIN on a job application or during an interview'",
    },
    {
      url: 'https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/canada-tin.pdf',
      read: '2026-12-26',
      covers: 'The SIN and the business number have nine digits; no check digit is given',
    },
    {
      url: 'https://www.jobbank.gc.ca/findajob/resources/write-good-resume',
      read: '2026-12-26',
      covers:
        "The government's Job Bank on resumes: never the SIN, no photo, no age, weight, height, marital status, religion or politics; two pages at most",
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/canEn.pdf',
      read: '2026-12-26',
      covers:
        "UPU, Canada: '10-123 1/2 MAIN STREET NW, MONTREAL QC H3Z 2Y7', and the symbols of the provinces and territories",
    },
    {
      url: 'https://raw.githubusercontent.com/unicode-org/cldr/main/common/supplemental/supplementalData.xml',
      read: '2026-12-26',
      covers: "CLDR's paper sizes: Canada uses US Letter",
    },
  ],
  verified: false,
};
