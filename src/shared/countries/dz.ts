import { MA_DZ_TN_ALL_QUESTIONS, numbersOfCountry, numero } from './ar-ma-dz-tn';
import type { CountryPack } from './schema';

/**
 * Algeria. Forms are in French and in Arabic (right to left), often the same form in both; "اللقب" is the family name
 * there and "الاسم" beside it the given one (a hiring competition's sheet in Arabic, read in a public file that isn't
 * linked here because it names a person). No private employer's form and none of the employment agency's could be
 * read. Amazigh is no form language of Alex: its labels are asked.
 *
 * The law: Law 90-11 (art. 17) voids any clause that discriminates by age, sex, social or marital status, family
 * ties, political convictions or union membership (the text of 1997). Law 18-07 on personal data (art. 3) calls
 * racial or ethnic origin, political opinions, religious or philosophical beliefs, union membership and health
 * sensitive; Law 25-11 of 24 July 2025 changed it, and that text wasn't read.
 *
 * ID numbers, left to the person (their forms as read; nothing here checks a number):
 * - The NIN (رقم التعريف الوطني): eighteen digits with the sex and the year and place of birth, and a control key
 *   whose rule isn't given (a decree of September 2023, as a newspaper gives it).
 * - The social security number on the Chifa card (CNAS, CASNOS): twelve digits, unverified.
 * - NIF: fifteen digits, sometimes twenty (a library). RIB and the post office's RIP: twenty digits, unverified.
 *
 * Phones: +213 and nine digits: 05, 06 and 07 mobiles; landlines 0 and eight digits.
 *
 * The address: the street with its number first, the quartier or cité, a five-digit postcode before the town (UPU:
 * "16027 ALGIERS") and the wilaya (الولاية; `FORM_OVERRIDES.DZ`): sixty-nine since the law of 4 April 2026, forty-eight
 * until 2019 and fifty-eight between them, so a list may hold fewer; a wilaya it lacks is asked. The commune and the
 * daïra are asked, never filled with the wilaya or the town (`fill/ma-dz-tn.ts`).
 */
export const DZ_PACK: CountryPack = {
  code: 'DZ',
  languages: ['fr', 'ar'],
  formLanguages: ['fr', 'ar', 'en'],
  idFields: numbersOfCountry('algerian', {
    named: {
      en: ['NIN number', 'Algerian ID', 'CNAS number', 'CASNOS number', 'CCP number', 'RIP number'],
      fr: [
        ...numero('NIN', 'CNAS', 'CASNOS', 'CNR', 'CCP', 'RIP', 'ANEM', 'Chifa', 'carte Chifa'),
        ...numero(
          'identification national unique',
          'carte nationale biométrique',
          'registre de commerce',
        ),
        ...['Carte Chifa', "Carte d'inscription ANEM", 'Carte ANEM', 'Fiche ANEM', 'Compte CCP'],
        ...[
          "Numéro d'identification national",
          'Référence du document',
          'Clé CCP',
          'Carte Edahabia',
        ],
        ...['Compte BaridiMob', 'Compte postal', 'Compte courant postal', 'Votre NIN', 'Votre CCP'],
      ],
      ar: [
        ...[
          'رقم التعريف الوطني الوحيد',
          'الرقم التعريفي الوطني',
          'بطاقة الشفاء',
          'رقم بطاقة الشفاء',
        ],
        ...['رقم التسجيل في الوكالة', 'بطاقة طالب الشغل', 'رقم الحساب الجاري', 'الحساب الجاري'],
        ...['البطاقة الذهبية', 'بريدي موب', 'مرجع الوثيقة', 'رقم الوثيقة', 'رقم السجل التجاري'],
      ],
    },
    bare: {
      latin: [
        'NIN',
        'CNAS',
        'CASNOS',
        'CNR',
        'CCP',
        'RIP',
        'ANEM',
        'Chifa',
        'Edahabia',
        'BaridiMob',
      ],
      ar: ['الوكالة الوطنية للتشغيل', 'الشفاء'],
    },
    atWork: { fr: ['déclarations CNAS', 'déclaration CNAS', 'dossiers CNAS'], ar: [] },
  }),
  sensitiveQuestions: MA_DZ_TN_ALL_QUESTIONS,
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // Commercial guides: the date of birth is usual in both; the photo in one, and only if asked in the other.
  resume: { photo: 'common', dateOfBirth: 'common', pageSize: 'A4' },
  sources: [
    {
      url: 'https://www.wipo.int/wipolex/edocs/lexdocs/laws/fr/dz/dz039fr.html',
      read: '2026-12-29',
      covers: 'Law 90-11 on work relations (as of 1997): art. 17, discrimination',
    },
    {
      url: 'https://fhc.univ-boumerdes.dz/wp-content/uploads/2026/07/loi_18-07_fr.pdf',
      read: '2026-12-29',
      covers: 'Law 18-07 on personal data: sensitive data (art. 3, 18)',
    },
    {
      url: 'https://univ-bejaia.dz/doc/2025/imprime%20concours%20sur%20titre%20francais.pdf',
      read: '2026-12-29',
      covers:
        'The information sheet of a university’s hiring competition: Commune, Wilaya, Situation vis à vis du service national, ayants droit de chahid',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Provinces_of_Algeria',
      read: '2026-12-29',
      covers: 'The sixty-nine wilayas, in French and Arabic',
    },
    {
      url: 'https://algerie-eco.com/2026/06/05/algerie-les-noms-et-les-numeros-des-nouvelles-wilayas-fixes/',
      read: '2026-12-29',
      covers: 'The names and numbers of the new wilayas of 2026 (a newspaper)',
    },
    {
      url: 'https://algerie-eco.com/?p=176249',
      read: '2026-12-29',
      covers: 'The NIN’s eighteen digits and what they say (a newspaper on the decree of 2023)',
    },
    {
      url: 'https://raw.githubusercontent.com/arthurdejong/python-stdnum/master/stdnum/dz/nif.py',
      read: '2026-12-29',
      covers: 'The NIF: fifteen or twenty digits, no check digit known (a library)',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/dzaEn.pdf',
      read: '2026-12-29',
      covers: 'The address (2002): five digits before the town',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Algeria',
      read: '2026-12-29',
      covers: 'Phones: +213, mobiles 05, 06 and 07, landlines',
    },
    {
      url: 'https://africarrieres.com/algeria/fr/guide/pratique/writing-cv',
      read: '2026-12-29',
      covers:
        'Resumes: a photo, the date and place of birth and the marital status (a commercial guide)',
    },
    {
      url: 'https://www.algerie360.com/comment-rediger-son-cv/',
      read: '2026-12-29',
      covers: 'Resumes: the date of birth and the national service; a photo only if asked',
    },
    {
      url: 'https://www.unicode.org/cldr/charts/42/supplemental/territory_information.html',
      read: '2026-12-28',
      covers: 'Paper: A4',
    },
  ],
  verified: false,
};
