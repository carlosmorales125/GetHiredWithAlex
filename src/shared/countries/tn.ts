import { MA_DZ_TN_ALL_QUESTIONS, numbersOfCountry, numero } from './ar-ma-dz-tn';
import type { CountryPack } from './schema';

/**
 * Tunisia. Forms are in French and in Arabic (right to left), often with both in one label; "اللقب" is the family name
 * and "الاسم واللقب" is "Nom et Prénom" (a ministry's form). No private employer's form could be read, nor one that
 * asks the gouvernorat.
 *
 * The law: the Labour Code (art. 5 bis) names only men and women, and WageIndicator found no rule on discrimination
 * in hiring beyond the constitution. Organic law 2018-50 is against racial discrimination and organic law 2004-63 on
 * personal data (a bill to replace it was before parliament in 2025): neither text could be read, so the list of
 * what is left to the person there is Alex's own call.
 *
 * ID numbers, left to the person (their forms as read; nothing here checks a number):
 * - The identity card (CIN; بطاقة التعريف الوطنية): eight digits, only from a search result.
 * - CNSS, CNRPS and CNAM numbers and a public servant's المعرف الوحيد: no source for their shape.
 * - Matricule fiscal: seven digits, a letter, two more letters and three digits (a library).
 * - Bank details: the RIB of twenty digits, and the IBAN (TN59 and the RIB).
 *
 * Phones: +216 and eight digits: mobiles from 2, 4, 5 and 9, landlines from 7.
 *
 * The address: the street with its number first, the cité or quartier, a four-digit postcode before the town (UPU:
 * "8170 BOU SALEM") and one of the twenty-four gouvernorats (الولاية; `FORM_OVERRIDES.TN`). The délégation (المعتمدية),
 * the municipalité and the secteur (العمادة) are asked, never filled with another part (`fill/ma-dz-tn.ts`).
 */
export const TN_PACK: CountryPack = {
  code: 'TN',
  languages: ['fr', 'ar'],
  formLanguages: ['fr', 'ar', 'en'],
  idFields: numbersOfCountry('tunisian', {
    named: {
      en: ['Tunisian ID', 'CNRPS number', 'CNAM number', 'Unique identifier', 'ANETI number'],
      fr: [
        ...numero('CNRPS', 'CNAM', 'ANETI', 'matricule fiscal', 'carte CNAM', 'registre national'),
        ...['Matricule fiscal', 'Matricule CNSS', 'Matricule CNRPS', 'Identifiant unique'],
        ...["Identifiant unique de l'agent", 'Compte e-Dinar', 'Carte e-Dinar', 'Compte D17'],
        ...["Numéro d'inscription au bureau d'emploi", "Bureau d'emploi (n°", 'Compte postal'],
      ],
      ar: [
        ...['المعرف الوحيد', 'والمعرف الوحيد', 'معرفك الوحيد', 'رقم المعرف الوحيد', 'رقم المنخرط'],
        ...['المعرف الاجتماعي', 'رقم الانخراط بالصندوق', 'الترسيم بمكتب التشغيل', 'رقم الترسيم'],
        ...['رقم الحساب الجاري', 'الحساب الجاري', 'رقم العون'],
      ],
    },
    bare: {
      latin: ['CNRPS', 'CNAM', 'ANETI', 'IBAN', 'e-Dinar', 'D17', 'Identifiant'],
      ar: ['المعرف', 'مكتب التشغيل'],
    },
    atWork: { fr: ['déclarations CNRPS', 'gestion des matricules fiscaux'], ar: [] },
  }),
  sensitiveQuestions: MA_DZ_TN_ALL_QUESTIONS,
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // Commercial guides: one calls the photo a must and expects the age, the other calls both usual.
  resume: { photo: 'common', dateOfBirth: 'common', pageSize: 'A4' },
  sources: [
    {
      url: 'https://wageindicator.org/fr-tn/travail-en-tunisie/droit-du-travail/traitement-equitable',
      read: '2026-12-29',
      covers:
        'WageIndicator on the Labour Code (art. 5 bis) and the constitution: no direct rule on hiring',
    },
    {
      url: 'https://www.finances.gov.tn/sites/default/files/2026-10/demande.pdf',
      read: '2026-12-29',
      covers:
        'A ministry’s application form in Arabic and French: الإسم واللقب (Nom et Prénom), اللقب العائلي بعد الزواج, المعرف الوحيد',
    },
    {
      url: 'https://documents1.worldbank.org/curated/en/149991601962913423/pdf/Diagnostic-of-ID-Systems-in-Tunisia.pdf',
      read: '2026-12-29',
      covers:
        'The identity card and other registers, and the planned unique number of eleven digits',
    },
    {
      url: 'https://raw.githubusercontent.com/arthurdejong/python-stdnum/master/stdnum/tn/mf.py',
      read: '2026-12-29',
      covers: 'The matricule fiscal (a library)',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Governorates_of_Tunisia',
      read: '2026-12-29',
      covers: 'The twenty-four gouvernorats, in French and Arabic',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/tunEn.pdf',
      read: '2026-12-29',
      covers: 'The address (2014): four digits before the town',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Tunisia',
      read: '2026-12-29',
      covers: 'Phones: +216 and eight digits',
    },
    {
      url: 'https://africarrieres.com/tunisie/fr/guide/pratique/rediger-cv',
      read: '2026-12-29',
      covers:
        'Resumes: a photo, the age, the marital status and the nationality (a commercial guide)',
    },
    {
      url: 'https://www.unicode.org/cldr/charts/42/supplemental/territory_information.html',
      read: '2026-12-28',
      covers: 'Paper: A4',
    },
  ],
  verified: false,
};
