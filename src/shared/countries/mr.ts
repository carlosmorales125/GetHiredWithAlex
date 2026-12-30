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
  LY_MR_SO_ARABIC_QUESTIONS,
  LY_MR_SO_QUESTIONS,
  MAURITANIAN_FRENCH_QUESTIONS,
} from './ar-ly-mr-so';
import {
  ACCOUNT_NAMES,
  IDENTITY_AT_WORK_IN_ARABIC,
  NUMBERS_AT_WORK,
  PAPERS,
  SAUDI_YEMENI_ARABIC_QUESTIONS,
  SAUDI_YEMENI_QUESTIONS,
} from './ar-sa-ye';
import { ARABIC_ID_FIELDS, ARABIC_QUESTIONS, onlyThere } from './arabic';
import { numbersOf } from './east-africa';
import { ENGLISH_FORM_QUESTIONS } from './en-questions';
import { joinLabels } from './es-questions';
import {
  FRENCH_AFRICAN_ID_FIELDS,
  FRENCH_AFRICAN_QUESTIONS,
  FRENCH_CENTRAL_AFRICAN_QUESTIONS,
  numberOf,
} from './fr-africa';
import { GULF_QUESTIONS } from './gulf';
import { acrossTheGulf } from './gulf-all';
import { withNorthAfricanHome } from './north-african-home';
import type { CountryPack } from './schema';
import { only } from './southern-africa';

/**
 * Mauritania (MR), which is not Mauritius (MU). Forms are in French and in Arabic (right to left), or with both in one
 * label. The employment agency Techghil's form was seen only in a search summary (Nom et prénom, NNI, Date de naissance,
 * Genre, Téléphone, Situation familiale), and an internal form of it in Arabic was read; no private employer's was found.
 *
 * The law: article 395 of the Labour Code (Loi 2004-017) gives equal access to employment without distinction by race,
 * national extraction, color, sex, religion, political opinion or social origin. The data protection law (Loi 2017-020,
 * a badly scanned copy) names religious, philosophical, political and union opinions and sexual life. Leaving the tribe,
 * descent, a former slave's status and return from Senegal to the person is Alex's own call from "social origin".
 *
 * ID numbers (read by their labels only: no guard in `harness/guards` knows their shapes yet):
 * - The national identification number (NNI, الرقم الوطني للتعريف): ten digits in an official list; no check rule found.
 * - The NIF (tax): eight digits by one private site. CNSS, CNAM, passport and driving licence: no source for their shape.
 *
 * Phones: +222 and eight digits, mobiles from 2, 3 and 4.
 *
 * The address: a box and the town ("B.P. 35 / NOUAKCHOTT", UPU), no postcode. Your details ask the quartier and one of
 * the fifteen wilayas (الولاية; `FORM_OVERRIDES.MR`). The moughataa (المقاطعة), the commune, a lot or îlot and a box are
 * asked (`fill/ly-mr-so.ts`). Ten old ouguiyas (MRO) are a new one (MRU), and people still count in the old
 * ones, so pay fills only where the label says MRU or another saved money by name.
 */
export const MR_PACK: CountryPack = {
  code: 'MR',
  languages: ['ar', 'fr'],
  formLanguages: ['fr', 'ar', 'en'],
  idFields: [
    ...FRENCH_AFRICAN_ID_FIELDS,
    // Named in full, so an answer to one is never kept anywhere.
    {
      id: 'mauritanian-number-names-french',
      onlyOn: 'country',
      formOnly: true,
      labels: {
        fr: [
          ...numberOf('NNI'),
          ...["Numéro national d'identification", "N° national d'identification"],
          ...["Numéro national d'identité", 'Numéro national', "Carte d'identification"],
          ...["Numéro d'identification national", "Numéro d'identification", "N° d'identification"],
          ...numberOf('CNSS'),
          ...numberOf('CNAM'),
          ...numberOf('NIF'),
          ...['Matricule CNSS', 'Matricule CNAM', 'Numéro de sécurité sociale'],
          ...['Numéro fiscal', "Numéro d'identification fiscale", 'Numéro de contribuable'],
          ...["Numéro d'enrôlement", "N° d'enrôlement", 'Numéro de carte de séjour'],
          ...['Numéro de carte de réfugié', 'Compte Bankily', 'Numéro Bankily', 'Compte Masrvi'],
          ...['Numéro Masrvi', 'Compte Sedad', 'Numéro Sedad', 'Numéro de portefeuille'],
        ],
      },
    },
    // Bankily, Masrvi and Sedad are payment apps known from general knowledge only. The funds are employers too.
    {
      id: 'mauritanian-names-french',
      onlyOn: 'country',
      formOnly: true,
      labels: { fr: ['Date de délivrance', "Date d'expiration de la carte", 'Lieu de délivrance'] },
      exact: {
        fr: [
          ...['NNI', 'CNSS', 'CNAM', 'NIF', 'Bankily', 'Masrvi', 'Sedad', 'Banque', 'Matricule'],
          ...['Nom de la banque', 'Permis de conduire', 'Portefeuille électronique', 'Passeport'],
        ],
      },
    },
    only(
      'mauritanian-number-names',
      [
        ...JO_PS_LB_NUMBER_NAMES,
        ...numbersOf('NNI', 'Mauritanian ID', 'CNSS', 'CNAM', 'NIF'),
        'Mauritanian ID',
      ],
      { exact: [...JO_PS_LB_NUMBERS_ALONE], except: NUMBERS_AT_WORK },
    ),
    only('mauritanian-names', [...PAPERS, 'Social security'], {
      exact: [...ACCOUNT_NAMES, 'NNI', 'CNSS', 'CNAM', 'NIF'],
      except: NUMBERS_AT_WORK,
    }),
    {
      ...onlyThere(
        'mauritanian-numbers-arabic',
        [
          ...JO_PS_LB_NUMBERS_IN_ARABIC,
          ...['الرقم الوطني للتعريف', 'رقم التعريف الوطني', 'رقم بطاقة التعريف', 'بطاقة التعريف'],
          ...['رقم التعريف', 'رقم الإحصاء', 'رقم التقييد', 'رقم الانتساب', 'بنكيلي', 'مصرفي'],
          ...['رقم الصندوق الوطني للضمان', 'رقم التأمين الصحي', 'الرقم الجبائي'],
        ],
        [
          ...JO_PS_LB_NUMBERS_ALONE_IN_ARABIC,
          ...[
            'البطاقة',
            'الهوية',
            'البنك',
            'المصرف',
            'الهوية الشخصية',
            'هوية',
            'المحفظة',
            'السداد',
          ],
        ],
      ),
      except: { ar: [...IDENTITY_AT_WORK_IN_ARABIC, ...JO_PS_LB_PAPERS_AT_WORK_IN_ARABIC] },
    },
    ...ARABIC_ID_FIELDS,
  ],
  sensitiveQuestions: withNorthAfricanHome(
    withReleasesAtWork(
      acrossTheGulf([
        ...joinLabels(
          FRENCH_AFRICAN_QUESTIONS,
          FRENCH_CENTRAL_AFRICAN_QUESTIONS,
          ENGLISH_FORM_QUESTIONS,
          SAUDI_YEMENI_QUESTIONS,
          JO_PS_LB_QUESTIONS,
        ),
        ...MAURITANIAN_FRENCH_QUESTIONS,
        ...LY_MR_SO_QUESTIONS,
        ...JO_PS_LB_WORDS,
        citizensOf('mauritanian-citizenship', 'Mauritanian', 'Mauritania'),
        ...GULF_QUESTIONS,
        ...SAUDI_YEMENI_ARABIC_QUESTIONS,
        ...JO_PS_LB_ARABIC_QUESTIONS,
        ...LY_MR_SO_ARABIC_QUESTIONS,
        citizensInArabic('mauritanian-citizenship-arabic', 'موريتاني', ['من أم موريتانية']),
        ...ARABIC_QUESTIONS,
      ]),
    ),
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // No guide to Mauritanian resumes was found that could be checked, so no note is shown. A4: not among CLDR's Letter
  // countries.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://finances.gov.mr/Recueil_des_textes_relatifs_a_la_mission_du_Ministere/TEXTES/EMPLOI/Loi%202004-017%20C%20Trav.pdf',
      read: '2026-12-29',
      covers: 'The Labour Code (Loi 2004-017) in French: art. 395, equal access to employment',
    },
    {
      url: 'https://www.apd.mr/fr/wp-content/uploads/2023/10/Loi-2017-020-sur-la-protection-des-donnees-a-caractere-personnel.pdf',
      read: '2026-12-29',
      covers: 'The data protection law (Loi 2017-020), a scan only partly readable: sensitive data',
    },
    {
      url: 'https://citizenshiprightsafrica.org/wp-content/uploads/2022/12/Mauritanie-Decret-2021-138-du-03-aout-2021-carte-nationale-didentite.pdf',
      read: '2026-12-29',
      covers: 'Decree 2021-138: the identity card and the national identification number (NNI)',
    },
    {
      url: 'https://lookuptax.com/validate/mauritania/nif',
      read: '2026-12-29',
      covers: 'The NIF: eight digits, no published format (a private site)',
    },
    {
      url: 'https://en.wikipedia.org/wiki/ISO_3166-2:MR',
      read: '2026-12-29',
      covers: 'The fifteen wilayas; their Arabic names from the Arabic Wikipedia',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Mauritanian_ouguiya',
      read: '2026-12-29',
      covers: 'The ouguiya: since 1 January 2018 one MRU for ten MRO',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/mrtEn.pdf',
      read: '2026-12-29',
      covers: 'The address (2005): a box and the town, no postcode',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Mauritania',
      read: '2026-12-29',
      covers: 'Phones: +222 and eight digits',
    },
    {
      url: 'https://www.iban.com/structure',
      read: '2026-12-29',
      covers: 'The IBAN: MR, twenty-seven characters',
    },
  ],
  verified: false,
};
