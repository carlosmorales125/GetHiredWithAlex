import {
  citizensInArabic,
  citizensOf,
  JO_PS_LB_ARABIC_QUESTIONS,
  JO_PS_LB_NUMBER_NAMES,
  JO_PS_LB_NUMBERS_ALONE,
  JO_PS_LB_NUMBERS_ALONE_IN_ARABIC,
  JO_PS_LB_NUMBERS_IN_ARABIC,
  JO_PS_LB_PAPERS_AT_WORK_IN_ARABIC,
  JO_PS_LB_QUESTIONS,
  JO_PS_LB_WORDS,
  withReleasesAtWork,
} from './ar-jo-ps-lb';
import {
  ACCOUNT_NAMES,
  IDENTITY_AT_WORK_IN_ARABIC,
  NUMBERS_AT_WORK,
  PAPERS,
  SAUDI_YEMENI_ARABIC_QUESTIONS,
  SAUDI_YEMENI_ID_FIELDS,
  SAUDI_YEMENI_QUESTIONS,
} from './ar-sa-ye';
import { ARABIC_ID_FIELDS, ARABIC_QUESTIONS, onlyThere } from './arabic';
import { numbersOf } from './east-africa';
import { ENGLISH_FORM_QUESTIONS } from './en-questions';
import { joinLabels } from './es-questions';
import { FRENCH_FORM_QUESTIONS } from './fr-questions';
import { GULF_QUESTIONS } from './gulf';
import { acrossTheGulf } from './gulf-all';
import type { CountryPack } from './schema';
import { only } from './southern-africa';

type Entry = CountryPack['idFields'][number];
/** French words that count on Lebanese forms only: "Rite" and "Registre" are ordinary ones elsewhere. */
const inFrench = (
  id: string,
  labels: readonly string[],
  more: { exact?: readonly string[]; except?: readonly string[] } = {},
): Entry => ({
  id,
  onlyOn: 'country',
  formOnly: true,
  labels: { fr: [...labels] },
  ...(more.exact && { exact: { fr: [...more.exact] } }),
  ...(more.except && { except: { fr: [...more.except] } }),
});

const numero = (...names: readonly string[]): string[] =>
  names.flatMap((name) =>
    ['Numéro', 'Numéro de', 'Numéro du', 'N°', 'N° de', 'N° du', 'No'].map((no) => `${no} ${name}`),
  );
const ETES_VOUS = [
  'Êtes-vous',
  'Etes-vous',
  'Vous êtes',
  'Avez-vous été',
  'Êtes vous',
  'Etes vous',
];

/** What Lebanese forms in French ask beyond the shared French questions. "Rite" is a university's own form. */
const LEBANESE_FRENCH_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  inFrench(
    'lebanese-person-french',
    [
      ...['Votre rite', 'Votre confession', 'Votre communauté', 'Communauté religieuse'],
      ...['Appartenance confessionnelle', 'Appartenance communautaire', 'Appartenance religieuse'],
      ...['Rite ou confession', 'Rite / Confession', 'Religion / Rite', 'Confession / Rite'],
      ...numero('registre', "registre d'état civil", 'registre civil', 'registre familial'),
      ...[
        'Numéro et lieu de registre',
        'Lieu de registre',
        'Lieu du registre',
        'Lieu et numéro de registre',
      ],
      ...[
        'Lieu et numéro du registre',
        "Registre d'état civil",
        "Extrait d'état civil",
        'Extrait individuel',
      ],
      ...["Extrait de l'état civil", 'Extrait familial', "Fiche d'état civil"],
      ...[
        'Prénom du père',
        'Prénom de la mère',
        'Nom du père',
        'Nom de la mère',
        'Prénom de votre père',
      ],
      ...['Prénom de votre mère', 'Nom de jeune fille de la mère', 'Nom et prénom du père'],
      ...[
        'Profession du père',
        'Profession de la mère',
        'Profession du conjoint',
        'Métier du père',
      ],
      ...["Village d'origine", "Localité d'origine", "Caza d'origine"],
      ...["Ville d'origine", "Région d'origine", 'Votre origine'],
      ...ETES_VOUS.flatMap((you) =>
        [
          ...['libanais', 'libanaise', 'libanais(e)', 'maronite', 'druze', 'sunnite', 'chiite'],
          ...[
            'chrétien',
            'chrétienne',
            'musulman',
            'musulmane',
            'orthodoxe',
            'catholique',
            'alaouite',
          ],
          ...[
            'réfugié',
            'réfugiée',
            'réfugié(e)',
            'déplacé',
            'déplacée',
            'apatride',
            'palestinien',
          ],
          ...['palestinienne', 'syrien', 'syrienne', 'marié', 'mariée', 'marié(e)', 'célibataire'],
          ...['enceinte', 'croyant', 'croyante', 'pratiquant', 'pratiquante', 'voilée'],
        ].map((what) => `${you} ${what}`),
      ),
      ...[
        'Libanais / Non libanais',
        'Libanais ou étranger',
        'Libanais / Étranger',
        'Portez-vous le voile',
      ],
      ...['Libanais depuis plus de dix ans'],
    ],
    {
      exact: ['Livret de famille'],
      except: ['gestion de communauté', 'animation de communauté'],
    },
  ),
  inFrench(
    'lebanese-status-french',
    [
      ...['Statut de réfugié', 'Carte de réfugié', 'Enregistré auprès de', 'Enregistrée auprès de'],
      ...[
        "Enregistré auprès de l'UNRWA",
        "Enregistré à l'UNRWA",
        "Carte de l'UNRWA",
        'Carte UNRWA',
      ],
      ...['Numéro UNRWA', 'N° UNRWA', 'Inscrit au HCR', 'Inscrite au HCR', 'Attestation du HCR'],
      ...['Nom du camp', 'Dans un camp de réfugiés habitez', 'Vivez-vous dans un camp'],
      ...['Habitez-vous dans un camp', 'Habitez-vous un camp', 'Avez-vous vécu dans un camp'],
      ...["Membre d'un parti", 'Affiliation politique'],
      ...['Appartenance politique', 'Appartenez-vous à un parti', 'Affiliation partisane'],
      ...['Avez-vous été détenu', 'Avez-vous été détenue'],
      ...['Avez-vous été emprisonné', 'Avez-vous été emprisonnée', 'Avez-vous été incarcéré'],
      ...['Avez-vous déjà été détenu', 'Avez-vous déjà été emprisonné'],
      ...['Avez-vous fait de la prison', 'Période de détention'],
      ...['Ancien détenu', 'Ancien prisonnier', 'Votre détention', 'Votre emprisonnement'],
      ...['Votre incarcération', 'Votre arrestation', 'Vie de réfugié', 'Vie de réfugiée'],
      ...['En tant que réfugié', 'En tant que réfugiée'],
      ...['Votre déplacement forcé', 'Avez-vous été déplacé', 'Avez-vous été déplacée'],
    ],
    { exact: ['Réfugié', 'Réfugiée', 'Réfugié(e)', 'UNRWA', 'HCR', 'Parti politique'] },
  ),
  // Asked on forms in French elsewhere too, which keep an answer as before; no model drafts one.
  inFrench(
    'lebanese-papers-french',
    [
      ...['Avez-vous été arrêté', 'Avez-vous été arrêtée', 'Avez-vous déjà été arrêté'],
      ...['Casier judiciaire', 'Extrait judiciaire', 'Avez-vous déjà été condamné'],
      ...['Service militaire', 'Service du drapeau', 'Obligations militaires'],
      ...['Situation militaire', 'Livret militaire', 'Permis de séjour', 'Titre de séjour'],
      ...['Carte de séjour', 'Permis de travail', 'Votre visa', 'Avez-vous un visa', 'Kafala'],
      ...['Votre garant', 'Votre nationalité', 'Vos nationalités', 'Double nationalité'],
      ...['Date de naturalisation'],
      ...['Vos enfants', 'Votre conjoint', 'Votre épouse', 'Votre mari'],
      ...['Date de mariage', 'Date du mariage'],
    ],
    {
      exact: [
        ...['Visa', 'Religion', 'Marié', 'Mariée', 'Marié(e)', 'Célibataire', "Nombre d'enfants"],
        ...['Conjoint', 'Conjointe', 'Époux', 'Épouse', 'Enfants'],
        ...['Rite', 'Confession', 'Détention', 'Père', 'Mère', 'Mari', 'Femme'],
        ...['Libanais', 'Non libanais', 'Étranger'],
        ...['Service national', "Pays d'origine", 'Personnes à charge'],
        'Groupe sanguin',
      ],
    },
  ),
  // Bare words, ordinary on other countries' forms: no model drafts them where the country is unknown.
  inFrench('lebanese-words-french', ['Lieu de registre'], {
    exact: ['Communauté', 'Registre', 'Origine', 'Camp', 'Parti', 'Garant'],
  }),
];

/** ID numbers and accounts in French. */
const LEBANESE_FRENCH_NUMBERS: Entry = inFrench(
  'lebanese-numbers-french',
  [
    ...numero(
      'CNSS',
      "carte d'identité",
      'passeport',
      'carte de séjour',
      'permis de séjour',
      'CIN',
    ),
    ...numero(
      'sécurité sociale',
      'contribuable',
      "d'identité",
      "d'identification",
      'compte',
      'visa',
    ),
    ...numero('permis de conduire', 'permis de travail', "d'extrait d'état civil", 'MOF'),
    ...[
      "Numéro d'identité",
      "N° d'identité",
      'Numéro fiscal',
      'N° fiscal',
      "Numéro d'identification fiscale",
    ],
    ...["Carte d'identité", 'Passeport', 'Coordonnées bancaires', 'Compte bancaire', 'IBAN', 'RIB'],
    ...['Numéro personnel (Ministère des Finances)', 'Numéro au Ministère des Finances'],
  ],
  {
    exact: ['CNSS', 'CIN', "Pièce d'identité", 'Banque', 'Nom de la banque', 'Tel. CNSS'],
    except: ['déclarations CNSS', 'déclaration CNSS', 'contrôle des passeports'],
  },
);

/**
 * Lebanon. Forms are in English, in Arabic (right to left) and in French, often with two of them in one label ("Nom /
 * Surname"). Read: a school's online form in English and Arabic, a university's form in French and English and
 * another of its forms in French, and a third university's job application form in Arabic.
 *
 * The law: article 26 of the Labour Code forbids discrimination by sex (the World Bank and the Norwegian Refugee
 * Council); neither found a rule on marital status or age in hiring. Law 81 of 2018 protects health, genetic and sex
 * life data (articles 91 and 97, only from search results).
 *
 * ID numbers (the shapes are for the guard; `ids-jo-ps-lb` lists them):
 * - The identity card: twelve digits or letters (Wikipedia). The civil register (القيد, "Registre"): a number and a place, which
 *   tell where a family is from.
 * - The Ministry of Finance's number (الرقم المالي), the National Social Security Fund's (NSSF, CNSS), passport and
 *   driving licence: no source for their shape.
 *
 * Phones: +961; mobiles 03 and six digits, or 70, 71, 76, 78, 79 and 81 and six; landlines 01 and 04 to 09 and six.
 *
 * The address: the building and floor, the street or area, then the town (UPU, 2020: no postcode). Your details ask
 * one of the nine governorates (المحافظة, mohafazat; `FORM_OVERRIDES.LB`), found in lists by its English, Arabic or
 * French name. The caza (القضاء), a village, a building, a floor and a box are asked (`fill/jo-ps-lb.ts`). Pay is offered
 * in Lebanese pounds and dollars, so a label must say which.
 */
export const LB_PACK: CountryPack = {
  code: 'LB',
  languages: ['en', 'ar', 'fr'],
  formLanguages: ['en', 'ar', 'fr'],
  idFields: [
    ...SAUDI_YEMENI_ID_FIELDS,
    only(
      'lebanese-number-names',
      [
        ...JO_PS_LB_NUMBER_NAMES,
        ...numbersOf('Lebanese ID', 'NSSF', 'CNSS', 'MOF', 'Ministry of Finance', 'Financial'),
        ...[
          'Lebanese ID',
          'NSSF registration',
          'Whish account',
          'OMT account',
          'Whish Money number',
        ],
        ...['MOF registration', 'Ministry of Finance registration'],
      ],
      {
        exact: [...JO_PS_LB_NUMBERS_ALONE, 'Whish', 'Whish Money'],
        except: [...NUMBERS_AT_WORK, 'NSSF number registrations'],
      },
    ),
    only('lebanese-names', [...PAPERS, 'Social security'], {
      exact: [...ACCOUNT_NAMES, 'NSSF', 'CNSS', 'MOF', 'OMT'],
      except: [
        ...NUMBERS_AT_WORK,
        ...['social security law', 'social security declarations', 'social security contributions'],
      ],
    }),
    LEBANESE_FRENCH_NUMBERS,
    {
      ...onlyThere(
        'lebanese-numbers-arabic',
        [
          ...JO_PS_LB_NUMBERS_IN_ARABIC,
          ...['صندوق التعويضات', 'رقم التسجيل لدى وزارة المالية', 'رقم التسجيل في وزارة المالية'],
          ...['رقم المالية', 'رقم الصندوق الوطني للضمان', 'ويش ماني'],
        ],
        [
          ...JO_PS_LB_NUMBERS_ALONE_IN_ARABIC,
          'البطاقة',
          'الهوية',
          'البنك',
          'المصرف',
          'الهوية الشخصية',
          'هوية',
          'المحفظة',
          'الضمان',
        ],
      ),
      except: { ar: [...IDENTITY_AT_WORK_IN_ARABIC, ...JO_PS_LB_PAPERS_AT_WORK_IN_ARABIC] },
    },
    ...ARABIC_ID_FIELDS,
  ],
  sensitiveQuestions: withReleasesAtWork(
    acrossTheGulf([
      ...joinLabels(
        FRENCH_FORM_QUESTIONS,
        ENGLISH_FORM_QUESTIONS,
        SAUDI_YEMENI_QUESTIONS,
        JO_PS_LB_QUESTIONS,
      ),
      ...JO_PS_LB_WORDS,
      citizensOf('lebanese-citizenship', 'Lebanese', 'Lebanon'),
      ...LEBANESE_FRENCH_QUESTIONS,
      ...GULF_QUESTIONS,
      ...SAUDI_YEMENI_ARABIC_QUESTIONS,
      ...JO_PS_LB_ARABIC_QUESTIONS,
      citizensInArabic('lebanese-citizenship-arabic', 'لبناني', [
        ...['لبناني منذ أكثر من عشر سنوات', 'تاريخ التجنس'],
      ]),
      ...ARABIC_QUESTIONS,
    ]),
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // No guide to Lebanese resumes was found that could be checked, so no note is shown. A4 by CLDR.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://www.worldbank.org/content/dam/sites/wbl/documents/pilot/2024-nov-14/WBL24_2-0_Lebanon.pdf',
      read: '2026-12-29',
      covers:
        'The World Bank’s reading of the Labour Code (art. 26): discrimination by gender is forbidden; nothing on marital status or age in hiring',
    },
    {
      url: 'https://www.nrc.no/globalassets/pdf/guidelines/guide-to-employment-rights/lebanon-employment-rights-guide---english.pdf',
      read: '2026-12-29',
      covers: 'The Norwegian Refugee Council’s guide to the Labour Code',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Lebanese_identity_card',
      read: '2026-12-29',
      covers: 'The identity card: a number of twelve digits or letters, and what the card shows',
    },
    {
      url: 'https://irb-cisr.gc.ca/en/country-information/rir/Pages/index.aspx?doc=456616',
      read: '2026-12-29',
      covers: 'The civil extract: the register’s number and place, and the religion',
    },
    {
      url: 'https://lookuptax.com/docs/tax-identification-number/lebanon-tax-id-guide',
      read: '2026-12-29',
      covers: 'The Ministry of Finance’s number: digits, no published length',
    },
    {
      url: 'https://form.jotform.com/211076865745059',
      read: '2026-12-29',
      covers:
        'A school’s job application form in Arabic and English: اسم الأم وشهرتها, المحافظة, القضاء, الهاتف الخلوي, الراتب المقترح',
    },
    {
      url: 'https://www.usj.edu.lb/emploi/form-cand-ens.pdf',
      read: '2026-12-29',
      covers: 'A university’s application form with French and English in each label',
    },
    {
      url: 'https://www.usj.edu.lb/e-doors/masters/pdf/mbaip-d.pdf',
      read: '2026-12-29',
      covers: 'Another of its forms in French: Prénom du père, Numéro Registre, Rite, CNSS',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/lbnEn.pdf',
      read: '2026-12-29',
      covers: 'The address (2020): no postcode, the caza after the town if given',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Lebanon',
      read: '2026-12-29',
      covers: 'Phones: mobiles 03, 70, 71, 76, 78, 79 and 81, landlines 01 and 04 to 09, +961',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Governorates_of_Lebanon',
      read: '2026-12-29',
      covers: 'The nine governorates, in English and Arabic',
    },
    {
      url: 'https://www.iban.com/structure',
      read: '2026-12-29',
      covers: 'The IBAN: LB, twenty-eight characters',
    },
    {
      url: 'https://www.unicode.org/cldr/charts/42/supplemental/territory_information.html',
      read: '2026-12-28',
      covers: 'Paper: A4',
    },
  ],
  verified: false,
};
