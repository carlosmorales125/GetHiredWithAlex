import { joinLabels } from './es-questions';
import {
  FRENCH_AFRICAN_ID_FIELDS,
  FRENCH_AFRICAN_QUESTIONS,
  FRENCH_CENTRAL_AFRICAN_QUESTIONS,
  numberOf,
} from './fr-africa';
import type { CountryPack } from './schema';

/** What Nigerien forms may ask beyond `FRENCH_AFRICAN_QUESTIONS`. */
const NIGERIEN_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  // Alex's own call: no form read asks them.
  {
    id: 'marital-status',
    labels: { fr: ['État matrimonial', 'Régime matrimonial', "Nombre d'épouses"] },
  },
  {
    // "Certificat médical" is the EU delegation's form in Niamey; sickle cell disease is named by the
    // decree. On Nigerien forms only, so no other country's form changes.
    id: 'niger-health',
    onlyOn: 'country',
    formOnly: true,
    labels: { fr: ['Drépanocytose', 'Drépanocytaire'], en: ['Sickle cell'] },
    exact: { fr: ['Certificat médical'], en: ['Medical certificate'] },
  },
  // The name at birth and the person to contact, on Nigerien forms only.
  ...FRENCH_CENTRAL_AFRICAN_QUESTIONS,
];

/**
 * Niger, never Nigeria or its Niger State. Forms in French, some in English. "NE" alone is no sign of
 * Niger: it is Nebraska's code, and Alex's own call is that it counts only after a place of Niger.
 *
 * Languages: Hausa has been the only official language since 2025, and French a working language, still
 * widely used in schools and government (PCGN). The charter of March 2025 itself wasn't read. Hausa is no form language of Alex, so its labels are asked.
 *
 * The law: the decree that applies the Labour Code (Décret 2017-682, art. 4, on art. 5 of Loi 2012-45)
 * forbids any distinction in employment by race, colour, sex, age, religion, political opinion, national
 * ancestry, social origin, disability, sickle cell disease, HIV or AIDS, or union membership. There is
 * a data protection law (Loi 2022-59 of December 2022, changed in 2023); its list of sensitive data
 * wasn't read. The questions below are left to the person.
 *
 * ID numbers. No official text on the shape of any of them was found, and no check digit rule:
 * - The carte nationale d'identité: a seven-figure number on the older card (a note of 1999). The
 *   biometric card of the Alliance of Sahel States was launched in March 2026; its number's shape
 *   wasn't found.
 * - The CNSS number (social security): no source for its shape. Bare "CNSS" counts on Nigerien forms
 *   only, since the CNSS is an employer.
 * - The NIF (tax) and the ANPE's job seeker number: no source for their shape. That the ANPE number is
 *   left to the person is Alex's own call; "ANPE" is an employer too.
 *
 * Phones: +227 and eight digits; mobiles start with 9, landlines with 20 and wireless ones with 21
 * (ITU, 2006). Mobiles that start with 7 or 8 are only in private guides.
 *
 * The address: the quartier (the area), a four-digit postcode before the town ("8001 NIAMEY"), which few
 * people use, so it may stay empty, and one of the seven régions or Niamey (`FORM_OVERRIDES.NE`). The
 * département, the commune and the arrondissement (Niamey's five) aren't in Your details, so they are
 * asked, never filled with the région or the quartier (`fill/country-keys.ts`).
 */
export const NE_PACK: CountryPack = {
  code: 'NE',
  languages: ['fr'],
  formLanguages: ['fr', 'en'],
  idFields: [
    ...FRENCH_AFRICAN_ID_FIELDS,
    {
      id: 'aes-card',
      labels: {
        fr: [...numberOf('CIB-AES'), 'Numéro de la carte AES', 'N° de la carte AES'],
        en: ['AES card number'],
      },
      exact: {
        fr: ["Carte d'identité nigérienne", "Carte d'identité biométrique", 'CIB-AES'],
        en: ['CIB-AES'],
      },
    },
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
      // The number of the ANPE's card; the ANPE is an employer too, so its bare name is below.
      id: 'job-seeker-number',
      labels: {
        fr: [...numberOf('ANPE'), ...numberOf('carte ANPE'), 'Matricule ANPE'],
        en: ['ANPE number'],
      },
      exact: { fr: ['Carte ANPE'] },
    },
    {
      // On Nigerien forms only: "CNSS" and "ANPE" are employers too (the ANPE was also France's), and
      // "Carte AES" may be an encryption card.
      id: 'bare-names',
      onlyOn: 'country',
      formOnly: true,
      labels: {},
      exact: {
        fr: ['CNSS', 'ANPE', 'Carte AES'],
        en: ['CNSS', 'ANPE'],
      },
    },
  ],
  sensitiveQuestions: joinLabels(FRENCH_AFRICAN_QUESTIONS, NIGERIEN_FORM_QUESTIONS),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // One commercial guide.
  resume: { photo: 'common', dateOfBirth: 'common', pageSize: 'A4' },
  sources: [
    {
      url: 'https://faolex.fao.org/docs/pdf/Ner184162.pdf',
      read: '2026-12-27',
      covers:
        'Décret 2017-682/PRN/MET/PS of 10 August 2017, art. 4, applying art. 5 of the Labour Code (Loi 2012-45): no discrimination by race, colour, sex, age, religion, political opinion, national ancestry, social origin, disability, sickle cell disease, HIV or AIDS, or union membership',
    },
    {
      url: 'https://assets.publishing.service.gov.uk/media/690dd8ca43f8a163237298bd/Niger_Toponymic_Factfile.pdf',
      read: '2026-12-27',
      covers:
        'PCGN: Hausa as the official language, the seven régions and the urban community of Niamey, and the départements below them; French is a working language, and nine more languages are national ones',
    },
    {
      url: 'https://fr.allafrica.com/stories/202504080079.html',
      read: '2026-12-27',
      covers:
        'The headline only: Hausa as the national language and French as a working language since the charter of March 2025',
    },
    {
      url: 'https://www.ecoi.net/en/document/188147',
      read: '2026-12-27',
      covers:
        "The older carte nationale d'identité (Canada's Immigration and Refugee Board, 1999): \"Carte nationale d'identité\" and a seven-figure number; Nom, Prénom, Né le, Fils de, Domicile, Taille",
    },
    {
      url: 'https://learn.idtechwire.com/cards/niger-aes-biometric-national-identity-card-2026-03-30',
      read: '2026-12-27',
      covers: 'The biometric identity card of the Alliance of Sahel States, launched in March 2026',
    },
    {
      url: 'https://itu.int/itudoc/itu-t/number/n/ner/72014_ww9-fr.doc',
      read: '2026-12-27',
      covers:
        'The numbering plan since 30 June 2006: eight digits, 20 wired and 21 wireless landlines, mobiles from 9',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/nerEn.pdf',
      read: '2026-12-27',
      covers:
        'Address format (2005): "BP 502", a four-digit postcode before the town ("8001 NIAMEY")',
    },
    {
      url: 'https://www.iban.com/structure',
      read: '2026-12-27',
      covers: 'The IBAN: 28 characters, with an example',
    },
    {
      url: 'https://www.myjoyonline.com/ecowas-officially-withdraws-mali-niger-and-burkina-faso/',
      read: '2026-12-27',
      covers: 'Niger left the ECOWAS on 29 January 2025',
    },
    {
      url: 'https://www.eeas.europa.eu/sites/default/files/documents/2023/Niger_Formulaire%20de%20candidature%20pour%20stage%20subven.docx',
      read: '2026-12-27',
      covers:
        'The application form for a stage at the EU delegation in Niamey: Nom de famille (en majuscule), Prénom(s), Date de naissance, Nationalité, extrait du casier judiciaire, certificat médical',
    },
    {
      url: 'https://africarrieres.com/niger/fr/guide/pratique/rediger-cv',
      read: '2026-12-27',
      covers: 'Resumes: a photo and the date of birth; A4 (a commercial guide)',
    },
  ],
  verified: false,
};
