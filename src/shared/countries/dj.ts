import { ARABIC_ID_FIELDS, ARABIC_QUESTIONS, onlyThere } from './arabic';
import { joinLabels } from './es-questions';
import {
  FRENCH_AFRICAN_ID_FIELDS,
  FRENCH_AFRICAN_QUESTIONS,
  FRENCH_CENTRAL_AFRICAN_QUESTIONS,
  numberOf,
} from './fr-africa';
import type { CountryPack } from './schema';

/** What Djiboutian forms may ask in French beyond `FRENCH_AFRICAN_QUESTIONS`. */
const DJIBOUTIAN_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  // Alex's own call: no form read asks them.
  {
    id: 'marital-status',
    labels: { fr: ['État matrimonial', 'Régime matrimonial', "Nombre d'épouses"] },
  },
  // Alex's own call, on Djiboutian forms only: words for the origin that the constitution names.
  {
    id: 'djibouti-origin',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      fr: ["Région d'origine", "Village d'origine", "District d'origine", "Localité d'origine"],
      en: ['Region of origin', 'Village of origin', 'District of origin'],
    },
    exact: { fr: ['Clan', 'Tribu'], en: ['Clan', 'Tribe'] },
  },
];

/**
 * Djibouti, whose capital has the country's name. Arabic and French are both official (the constitution,
 * art. 1), so forms come in French, in Arabic (right to left), or with both in one label; `fill/arabic.ts`
 * reads the Arabic ones. The one form read is in French. Somali and Afar, which most people speak
 * first, are no form languages of Alex, so their labels are asked. "DJ" alone is no sign of Djibouti:
 * it is also a disc jockey, and `.dj` sites belong to them too.
 *
 * The law: the Labour Code (Loi 133/AN/05/5ème L, art. 3) forbids employers to take into account sex,
 * age, race, colour, social origin, nationality or national ancestry, union membership or activity, and
 * opinions, above all religious and political ones, in hiring; art. 117 forbids discrimination by
 * disability. There is a Code du numérique since 2025 (Loi 019/AN/23) with a part on personal data; its
 * text couldn't be read, so its list of sensitive data isn't given here. The questions below are left
 * to the person.
 *
 * ID numbers. No source for the shape of any of them was found, and no check digit rule:
 * - The carte nationale d'identité, a digital card.
 * - The CNSS number (social security) and the NIF (tax). Bare "CNSS" counts on Djiboutian forms only,
 *   since the CNSS is an employer.
 * - The ANEFIP's job seeker number. That it is left to the person is Alex's own call; the ANEFIP is
 *   an employer too.
 *
 * Phones: +253 and eight digits; mobiles start with 77, landlines with 21 (the capital) and 27 (the
 * regions).
 *
 * The address: the quartier (the area), a five-digit postcode before the town ("77101 DJIBOUTI
 * VILLE"), which few people use, so it may stay empty, and one of the five régions or the city of
 * Djibouti (`FORM_OVERRIDES.DJ`). The commune (Ras-Dika, Boulaos and Balbala in the capital), the
 * arrondissement, the sous-préfecture and the cité aren't in Your details, so they are asked, never
 * filled with another part (`fill/country-keys.ts`).
 */
export const DJ_PACK: CountryPack = {
  code: 'DJ',
  languages: ['fr', 'ar'],
  // French first: a Latin label on a job posted in Arabic is read in the first Latin language.
  formLanguages: ['fr', 'ar', 'en'],
  idFields: [
    ...FRENCH_AFRICAN_ID_FIELDS,
    {
      id: 'social-security-number',
      labels: {
        fr: [
          ...numberOf('CNSS'),
          'Matricule CNSS',
          'Numéro de sécurité sociale',
          'N° de sécurité sociale',
          'N° sécurité sociale',
        ],
        en: ['CNSS number', 'Social security number'],
      },
    },
    {
      id: 'nif',
      labels: {
        fr: [...numberOf('NIF'), "Numéro d'identification fiscale", "N° d'identification fiscale"],
        en: ['NIF number', 'Tax identification number'],
      },
      exact: { fr: ['NIF'], en: ['NIF'] },
    },
    {
      // The ANEFIP is an employer too, so its bare name is below.
      id: 'job-seeker-number',
      labels: {
        fr: [...numberOf('ANEFIP'), ...numberOf('carte ANEFIP'), 'Matricule ANEFIP'],
        en: ['ANEFIP number'],
      },
      exact: { fr: ['Carte ANEFIP'] },
    },
    {
      // On Djiboutian forms only: the CNSS, the ANEFIP and the mobile money services are employers too.
      id: 'bare-names',
      onlyOn: 'country',
      formOnly: true,
      labels: {
        fr: ['Compte D-Money', 'Numéro D-Money', 'Compte Waafi', 'Numéro Waafi'],
        en: ['D-Money account', 'D-Money number', 'Waafi account', 'Waafi number'],
      },
      exact: {
        fr: ['CNSS', 'ANEFIP', 'D-Money', 'Waafi'],
        en: ['CNSS', 'ANEFIP', 'D-Money', 'Waafi'],
      },
    },
    ...ARABIC_ID_FIELDS,
  ],
  sensitiveQuestions: [
    ...joinLabels(FRENCH_AFRICAN_QUESTIONS, DJIBOUTIAN_FORM_QUESTIONS),
    // The name at birth and the person to contact, on Djiboutian forms only.
    ...FRENCH_CENTRAL_AFRICAN_QUESTIONS,
    ...ARABIC_QUESTIONS,
    onlyThere('arabic-home-region', ['الإقليم الأصلي', 'إقليم الأصل']),
  ],
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // One commercial guide. The one form read calls the photo optional and asks the date of birth.
  resume: { photo: 'common', dateOfBirth: 'common', pageSize: 'A4' },
  sources: [
    {
      url: 'https://mjp.univ-perp.fr/constit/dj2010.htm',
      read: '2026-12-27',
      covers:
        'The constitution as changed in 2010: Arabic and French are official; equality without distinction by language, origin, race, sex or religion (art. 1)',
    },
    {
      url: 'https://www.icnl.org/wp-content/uploads/Djibouti_labcode.pdf',
      read: '2026-12-27',
      covers:
        'The Labour Code, Loi 133/AN/05/5ème L: art. 3, what an employer may not take into account in hiring; art. 117 and 118, disability',
    },
    {
      url: 'https://www.techhiveadvisory.africa/insights/review-of-djiboutis-data-protection-law',
      read: '2026-12-27',
      covers:
        "A law firm's review of the Code du numérique of 2025: a data protection commission, and its leave needed for the national identification number, biometric data and convictions; no list of sensitive data",
    },
    {
      url: 'https://assets.publishing.service.gov.uk/media/6634e9dbcf3b5081b14f315e/Djibouti_Toponymic_Factfile.pdf',
      read: '2026-12-27',
      covers:
        'PCGN: French and Arabic as the official languages, Somali and Afar as first languages, and the five régions and the city of Djibouti',
    },
    {
      url: 'https://fr.wikipedia.org/wiki/Subdivision_de_Djibouti',
      read: '2026-12-27',
      covers:
        'The régions, their sous-préfectures, and the communes and arrondissements of the capital; most Arabic names of the régions, each called إقليم',
    },
    {
      url: 'https://ar.wikipedia.org/wiki/أقاليم_جيبوتي',
      read: '2026-12-27',
      covers: 'The régions in Arabic, some spelled otherwise (تجرة, أبخ)',
    },
    {
      url: 'https://lfdjibouti.org/wp-content/uploads/2026/01/2026_dossier_candidature.pdf',
      read: '2026-12-27',
      covers:
        "A French school's application form for 2026: Nom d'usage, Nom de famille, Prénoms, Sexe, Né(e) le, Nationalité, Double nationalité, Situation de famille, Adresse (N°, voie), Code postal, Ville, Téléphone fixe, Mobile, an optional photo, the spouse and children",
    },
    {
      url: 'https://www.itu.int/dms_pub/itu-t/oth/02/02/T020200003A0001MSWF.docx',
      read: '2026-12-27',
      covers:
        'The numbering plan since 1 March 2012: eight digits, mobiles 77, landlines 21 and 27',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/djiEn.pdf',
      read: '2026-12-27',
      covers:
        'Address format (2020): "BP 1663", a five-digit postcode before the town ("77101 DJIBOUTI VILLE"), and the list of postcodes',
    },
    {
      url: 'https://www.iban.com/structure',
      read: '2026-12-27',
      covers: 'The IBAN: 27 characters, with an example',
    },
    {
      url: 'https://migrantmoney.uncdf.org/wp-content/uploads/2023/04/Djibouti-Diagnostic-Report-FR.pdf',
      read: '2026-12-27',
      covers:
        'Mobile money: D-Money (Djibouti Telecom, 2020) and Waafi; who issues the carte nationale d’identité',
    },
    {
      url: 'https://africarrieres.com/djibouti/fr/guide/pratique/rediger-cv',
      read: '2026-12-27',
      covers: 'Resumes: a photo and the date of birth (a commercial guide)',
    },
  ],
  verified: false,
};
