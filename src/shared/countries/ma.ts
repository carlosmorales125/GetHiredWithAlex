import { MA_DZ_TN_ALL_QUESTIONS, numbersOfCountry, numero } from './ar-ma-dz-tn';
import type { CountryPack } from './schema';

/**
 * Morocco. Forms are in French and in Arabic (right to left), often with both in one label ("الاسم العائلي / Nom"),
 * some in English. No private employer's online form could be read: only forms of public bodies and one open form.
 * Amazigh (Tifinagh too) is no form language of Alex: its labels are asked. Alex names the country as ISO 3166 and
 * the computer do; Western Sahara has a code of its own there (EH) and no pack.
 *
 * The law: the Labour Code (Law 65-99, art. 9) forbids discrimination by race, color, sex, disability, marital
 * status, religion, political opinion, union membership, national ancestry or social origin, in hiring too. Law
 * 09-08 (art. 1(3)) calls racial or ethnic origin, political opinions, religious or philosophical beliefs, union
 * membership and health, genetic data included, sensitive.
 *
 * ID numbers, left to the person (their forms as read; nothing here checks a number):
 * - The national card (CNIE, CIN; بطاقة التعريف الوطنية): one to three letters and about six digits (Wikipedia, which
 *   gives no source for a check digit).
 * - CNSS: seven digits in the one example read (a commercial guide), unverified. رقم التأجير (PPR) is a public
 *   servant's number: no source for its shape.
 * - Bank details: the RIB, twenty-four digits. No IBAN is in use.
 * - ICE (fifteen digits), IF and RC are a company's; a self-employed person may be asked them.
 *
 * Phones: +212 and nine digits, or 0 and nine: 05 landlines, 06 and 07 mobiles.
 *
 * The address: the street with its number first, the quartier, a five-digit postcode before the town (UPU:
 * "20370 CASABLANCA"), and one of the twelve régions since 2015 (`FORM_OVERRIDES.MA`). The province or préfecture
 * (الإقليم، العمالة), the commune, the cercle and a box are asked, never filled with another part (`fill/ma-dz-tn.ts`).
 */
export const MA_PACK: CountryPack = {
  code: 'MA',
  languages: ['fr', 'ar'],
  formLanguages: ['fr', 'ar', 'en'],
  idFields: numbersOfCountry('moroccan', {
    named: {
      en: ['CIN number', 'Moroccan ID', 'AMO number', 'CIMR number', 'PPR number', 'ICE number'],
      fr: [
        ...numero('CNIE', 'AMO', 'CIMR', 'RCAR', 'CMR', 'CNOPS', 'RAMED', 'ICE', 'PPR', 'RSU'),
        ...numero('carte nationale électronique', 'patente', 'IF', 'DOTI', "d'inscription ANAPEC"),
        ...['Identifiant ANAPEC', 'CNIE ou passeport', 'Votre CNIE', 'Scan de la CNIE'],
        ...["Identifiant commun de l'entreprise", 'Numéro de SOM', 'N° de SOM', 'Copie de la CNIE'],
      ],
      ar: [
        ...['رقم التأجير', 'رقم تأجيرك', 'ورقم التأجير', 'رقم البطاقة الوطنية للتعريف'],
        ...['البطاقة الوطنية للتعريف', 'رقم ب.و.ت', 'رقم التغطية الصحية', 'الحامل لبطاقة التعريف'],
        ...['الحامل(ة) لبطاقة التعريف', 'التعريف الموحد للمقاولة', 'رقم السجل الاجتماعي'],
      ],
    },
    bare: {
      latin: ['CNIE', 'AMO', 'CIMR', 'RCAR', 'CNOPS', 'PPR', 'ICE', 'IF', 'RAMED', 'ANAPEC'],
      ar: ['التغطية الصحية', 'البطاقة الوطنية'],
    },
    atWork: {
      fr: ['déclarations AMO', 'dossiers AMO', 'paie et CNSS'],
      ar: ['ورش التغطية الصحية'],
    },
  }),
  sensitiveQuestions: MA_DZ_TN_ALL_QUESTIONS,
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // Two commercial guides: both say a photo is usual; one that the date of birth still is.
  resume: { photo: 'common', dateOfBirth: 'common', pageSize: 'A4' },
  sources: [
    {
      url: 'https://www.dreamjob.ma/wp-content/uploads/2026/05/code-du-travail-maroc-francais.pdf',
      read: '2026-12-29',
      covers:
        'The Labour Code, Law 65-99 (a copy on a job site): art. 9, discrimination, in hiring too',
    },
    {
      url: 'https://www.cndp.ma/images/lois/Loi-09-08-Fr.pdf',
      read: '2026-12-29',
      covers: 'Law 09-08 on personal data: sensitive data (art. 1(3))',
    },
    {
      url: 'https://mjcc.gov.ma/wp-content/uploads/2022/02/tlb_ltrshyh_2.pdf',
      read: '2026-12-29',
      covers:
        'A ministry’s application form in Arabic and French: الاسم العائلي (Nom), الاسم الشخصي (Prénom), تاريخ الازدياد, الحالة العائلية, رقم التأجير, النقال, العنوان الإلكتروني',
    },
    {
      url: 'https://mjcc.gov.ma/wp-content/uploads/2022/02/Dossier_candidature_ar67.pdf',
      read: '2026-12-29',
      covers:
        'Another of its forms: the province or prefecture (عمالة أو إقليم) beside the place of birth',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Regions_of_Morocco',
      read: '2026-12-29',
      covers: 'The twelve régions, in French and Arabic',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/marEn.pdf',
      read: '2026-12-29',
      covers: 'The address (2014): five digits before the town, the number before the street',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Morocco',
      read: '2026-12-29',
      covers: 'Phones: +212, landlines 05, mobiles 06 and 07',
    },
    {
      url: 'https://www.westernunion.com/dk/en/banks-of-morocco-details.html',
      read: '2026-12-29',
      covers: 'The RIB: twenty-four digits, bank by bank',
    },
    {
      url: 'https://lookuptax.com/docs/fr/numero-identification-fiscale/maroc-numero-fiscal',
      read: '2026-12-29',
      covers: 'Company numbers and one example of a CNSS number (a commercial guide)',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Arabic_names_of_calendar_months',
      read: '2026-12-29',
      covers: 'The months: غشت, شتنبر, نونبر, دجنبر',
    },
    {
      url: 'https://www.unicode.org/cldr/charts/42/supplemental/territory_information.html',
      read: '2026-12-28',
      covers: 'Paper: A4',
    },
  ],
  verified: false,
};
