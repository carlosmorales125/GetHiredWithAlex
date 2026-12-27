import { ARABIC_ID_FIELDS, ARABIC_QUESTIONS } from './arabic';
import { joinLabels } from './es-questions';
import {
  FRENCH_AFRICAN_ID_FIELDS,
  FRENCH_AFRICAN_QUESTIONS,
  FRENCH_CENTRAL_AFRICAN_QUESTIONS,
  numberOf,
} from './fr-africa';
import type { CountryPack } from './schema';

/** What Chadian forms may ask in French beyond `FRENCH_AFRICAN_QUESTIONS`. */
const CHADIAN_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  // Alex's own call: no form read asks them. The census asks the "Situation matrimoniale".
  {
    id: 'marital-status',
    labels: { fr: ['État matrimonial', 'Régime matrimonial', "Nombre d'épouses"] },
  },
  // Alex's own call, on Chadian forms only: words for the origin that the constitution names.
  {
    id: 'chad-origin',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      fr: ["Province d'origine", "Région d'origine", "Village d'origine", "Canton d'origine"],
      en: ['Province of origin', 'Region of origin', 'Village of origin'],
    },
    exact: { fr: ['Clan', 'Tribu'], en: ['Clan', 'Tribe'] },
  },
];

/**
 * Chad. French and Arabic are both official (the constitution of 2023, art. 10), so forms come in
 * French, in Arabic (right to left), or with both in one label ("Nom / اللقب"): `fill/chad.ts` reads
 * the Arabic ones. "TD" alone is no sign of Chad: it is also a bank.
 *
 * The law: the constitution (art. 15) forbids distinctions by origin, race, sex, religion, political
 * opinion or social position. The Labour Code (Loi 038/PR/96, read in a copy of a law publisher's
 * edition) forbids them in hiring by sex, age and nationality (art. 6), and union membership, origin
 * and opinions, above all religious and political ones (art. 7). The data protection law
 * (Loi 007/PR/2015) counts religious, philosophical, political and union opinions or activities,
 * sexual or racial life, health, social measures, prosecutions and sanctions as sensitive data. The
 * questions below are left to the person.
 *
 * ID numbers. No source for the shape of any of them was found, and no check digit rule:
 * - The NNI (numéro national d'identification, الرقم الوطني), on the identity card.
 * - The CNPS number (social security); the CNPS is an employer too, and other packs already hold it
 *   on every country's forms.
 * - The NIF (tax) and the ONAPE's job seeker number. That the last is left to the person is Alex's own
 *   call; the ONAPE is an employer too, so its bare name counts on Chadian forms only.
 *
 * Phones: +235 and eight digits; mobiles start with 6, 7 or 9, landlines with 22.
 *
 * The address: no postcode; mail goes to PO boxes ("BP 4148 / NDJAMENA"). Your details ask the quartier
 * (the area) and one of the twenty-three provinces (`FORM_OVERRIDES.TD`), which the French law calls
 * provinces and Arabic ولاية. The département (محافظة), the commune (بلدية), the arrondissement, the
 * canton and N'Djamena's carré aren't in Your details, so they are asked, never filled with another
 * part (`fill/country-keys.ts`, `fill/chad.ts`). المحافظة is Egypt's governorate, and is not Chad's
 * province.
 */
export const TD_PACK: CountryPack = {
  code: 'TD',
  languages: ['fr', 'ar'],
  // French first: a Latin label on a job posted in Arabic is read in the first Latin language.
  formLanguages: ['fr', 'ar', 'en'],
  idFields: [
    ...FRENCH_AFRICAN_ID_FIELDS,
    {
      id: 'nni',
      labels: {
        fr: [
          ...numberOf('NNI'),
          "Numéro national d'identification",
          "Numéro d'identification nationale",
        ],
        en: ['NNI number', 'National identification number'],
      },
      exact: { fr: ['NNI'], en: ['NNI'] },
    },
    {
      id: 'social-security-number',
      labels: {
        fr: [
          ...numberOf('CNPS'),
          'Matricule CNPS',
          'Numéro de sécurité sociale',
          'N° de sécurité sociale',
        ],
        en: ['CNPS number', 'Social security number'],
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
      // The number of the ONAPE's card; the ONAPE is an employer too, so its bare name is below.
      id: 'job-seeker-number',
      labels: {
        fr: [...numberOf('ONAPE'), ...numberOf('carte ONAPE'), 'Matricule ONAPE'],
        en: ['ONAPE number'],
      },
      exact: { fr: ['Carte ONAPE'] },
    },
    {
      // On Chadian forms only: the CNPS and the ONAPE are employers too.
      id: 'bare-names',
      onlyOn: 'country',
      formOnly: true,
      labels: {},
      exact: {
        fr: ['CNPS', 'ONAPE'],
        en: ['CNPS', 'ONAPE'],
      },
    },
    ...ARABIC_ID_FIELDS,
  ],
  sensitiveQuestions: [
    ...joinLabels(FRENCH_AFRICAN_QUESTIONS, CHADIAN_FORM_QUESTIONS),
    // The name at birth and the person to contact, on Chadian forms only.
    ...FRENCH_CENTRAL_AFRICAN_QUESTIONS,
    ...ARABIC_QUESTIONS,
  ],
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // One commercial guide says to leave both out unless the employer asks.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://mjp.univ-perp.fr/constit/td2023.htm',
      read: '2026-12-27',
      covers:
        'The constitution of 2023: French and Arabic are official (art. 10); no distinction by origin, race, sex, religion, political opinion or social position (art. 15)',
    },
    {
      url: 'https://media.base44.com/files/public/6a08348d35cec0f8388447ff/409f5786a_Tchad_-_Code_du_travail.pdf',
      read: '2026-12-27',
      covers:
        "The Labour Code, Loi 038/PR/96 (a copy of Droit-Afrique's edition): art. 6, sex, age and nationality in hiring; art. 7, union membership, origin and opinions",
    },
    {
      url: 'https://arcep.td/sites/default/files/Loi-N%C2%B007-PR-2015.pdf',
      read: '2026-12-27',
      covers:
        'Loi 007/PR/2015 on personal data, in French and Arabic: the definitions of sensitive and health data',
    },
    {
      url: 'https://assets.publishing.service.gov.uk/media/6502d32897d3960014482e73/Chad_Toponymic_Factfile.pdf',
      read: '2026-12-27',
      covers:
        'PCGN: the twenty-three provinces and their capitals in French and Arabic; province is ولاية, département محافظة and commune بلدية',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Provinces_of_Chad',
      read: '2026-12-27',
      covers: 'The provinces, régions until 2018, and their capitals',
    },
    {
      url: 'https://www.alwihdainfo.com/tshkyl-dry-jdyd-t-yyn-mhfzyn-wmswwlyn-dryyn-b-d-mqt-t/',
      read: '2026-12-27',
      covers:
        'A Chadian news site in Arabic, November 2026: مقاطعة beside ولاية for the province, so only الولاية is read as it',
    },
    {
      url: 'https://users.pop.umn.edu/~rmccaa/IPUMSI/CensusForms/Africa/td2009ef_chad_enumeration_forms.fr.pdf',
      read: '2026-12-27',
      covers:
        "The census form of 2009: Département, Sous-préfecture or Arrondissement, Canton, Commune, Quartier, Village or Carré (N'Djamena); Nationalité, Ethnie, Religion, Situation matrimoniale",
    },
    {
      url: 'https://tchad.campusfrance.org/system/files/medias/documents/2024-12/FORMULAIRE_Appel%20de%20bourses%20.pdf',
      read: '2026-12-27',
      covers:
        "The French embassy's scholarship form: Nom, Prénom, Mme or M., Date de naissance, Lieu de naissance, E-mail, Téléphone",
    },
    {
      url: 'https://www.itu.int/dms_pub/itu-t/oth/02/02/T02020000290003PDFS.pdf',
      read: '2026-12-27',
      covers: 'The numbering plan: eight digits, landlines 22, mobiles 6, 7 and 9, services 8',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/tcdEn.pdf',
      read: '2026-12-27',
      covers: 'Address format (2004): "BP 4148 / NDJAMENA", with no postcode',
    },
    {
      url: 'https://www.iban.com/structure',
      read: '2026-12-27',
      covers: 'The IBAN: 27 characters, with an example',
    },
    {
      url: 'https://africarrieres.com/tchad/fr/guide/pratique/rediger-cv',
      read: '2026-12-27',
      covers:
        'Resumes: no photo or date of birth unless the employer asks; A4 (a commercial guide)',
    },
  ],
  verified: false,
};
