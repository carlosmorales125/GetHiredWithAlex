import { joinLabels, SPANISH_FORM_QUESTIONS } from './es-questions';
import type { CountryPack } from './schema';

/**
 * What Guatemalan forms ask beyond `SPANISH_FORM_QUESTIONS`. Questions whose words are ordinary
 * resume entries too ("Proyecto con el pueblo maya") are `formOnly`, so they never take a line out
 * of a resume.
 */
const GUATEMALAN_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  {
    // Maya, Xinka, Garífuna, Ladino or mestizo, and the language community.
    id: 'people',
    formOnly: true,
    labels: {
      es: [
        'Pueblo de pertenencia',
        'Pueblo al que pertenece',
        'Pueblo al que perteneces',
        'A qué pueblo pertenece',
        'A qué pueblo perteneces',
        'Pueblo maya',
        'Es usted indígena',
        'Comunidad lingüística',
        'Comunidad étnica',
      ],
      en: ['Indigenous people', 'Linguistic community'],
    },
  },
  {
    id: 'criminal-record',
    labels: {
      es: [
        'Antecedentes policíacos',
        'Antecedentes penales y policíacos',
        'Carencia de antecedentes',
      ],
      en: ['Police record'],
    },
  },
  {
    // The questions on personal habits and illnesses of a printed solicitud de empleo.
    id: 'habits',
    formOnly: true,
    labels: {
      es: [
        'Consume alcohol',
        'Ingiere bebidas alcohólicas',
        'Consume bebidas alcohólicas',
        'Tiene tatuajes',
        'Tienes tatuajes',
        'Ha sido operado',
        'Ha sido operada',
        'Intervenido quirúrgicamente',
        'Enfermedades ha padecido',
        'Enfermedades que ha padecido',
        'Es alérgico',
        'Es alérgica',
      ],
      en: ['Do you smoke', 'Do you drink alcohol'],
    },
    exact: { es: ['Bebe', 'Tatuajes'] },
  },
  {
    // Where the DPI was issued. Keeps "Municipio de extensión" from getting the person's town.
    id: 'document-issue',
    formOnly: true,
    labels: {
      es: [
        'Lugar de extensión',
        'Municipio de extensión',
        'Departamento de extensión',
        'Fecha de extensión',
        'Extendido en',
        'Extendida en',
      ],
      en: ['Place of issue'],
    },
  },
  {
    // Where the person was born, beside the shared questions: never the town they live in.
    id: 'birthplace',
    labels: {
      es: ['Municipio de nacimiento', 'Departamento de nacimiento'],
      en: ['Municipality of birth'],
    },
  },
];

/**
 * Guatemala. Forms in Spanish, some in English.
 *
 * The law: the Código de Trabajo (Decreto 1441) bars discrimination by race, religion, political
 * creed and economic situation (art. 14 bis), and by sex, race, religion, political creed or
 * economic situation in getting a job (art. 137 bis); employers may not advertise jobs that ask for a sex,
 * race, ethnicity or marital status, unless the job needs it and it is authorised (art. 151). There
 * is no general data protection law; the Ley de Acceso a la Información Pública (Decreto 57-2008,
 * art. 9), written for public bodies, calls sensitive the data on physical and moral traits, habits,
 * origin, politics, religion, health, sex life and family.
 *
 * ID numbers (guards/private-details.ts):
 * - The DPI holds the CUI: eight digits, a check digit, two for the department and two for the
 *   municipality of birth (RENAP). RENAP doesn't publish how the check digit is made; an open-source
 *   library does (weights 2 to 9, modulo 11), so without its name a number is refused only when it is
 *   written as a CUI is, passes that check and names a department (unverified). Next to its name
 *   ("DPI", "CUI") any thirteen digits are.
 * - The NIT ends in a check character that can be K. No official text of its rule was found, so it is
 *   refused only next to its name, as are the IGSS and IRTRA numbers (no source on their shapes was
 *   found), the passport (fifteen digits, the last nine the CUI's) and the driving licence.
 *
 * Phones: eight digits, +502; mobiles 3, 4 and 5, landlines 2, 6 and 7.
 *
 * The address: "5a. avenida 10-20, zona 10" is one line, never split, so a "Zona" of its own is
 * asked. "Municipio" is the city and "Departamento" the region, never the apartment
 * (`fill/resolve.ts`).
 */
export const GT_PACK: CountryPack = {
  code: 'GT',
  languages: ['es'],
  formLanguages: ['es', 'en'],
  idFields: [
    {
      // Bare "DPI" and "CUI" are below, in `bare-names`.
      id: 'dpi',
      labels: {
        es: [
          'Documento Personal de Identificación',
          'Código Único de Identificación',
          'Número de DPI',
          'N.º de DPI',
          'No. de DPI',
          'No. DPI',
          'Su DPI',
          'Tu DPI',
          'DPI o pasaporte',
          'Número de CUI',
          'No. de CUI',
          'Cédula de vecindad',
        ],
        en: ['DPI number', 'Personal Identification Document', 'Unique Identification Code'],
      },
      exact: { es: ['DPI (CUI)', 'DPI / CUI', 'CUI / DPI'] },
    },
    {
      id: 'nit',
      labels: {
        es: ['Número de NIT', 'No. de NIT', 'Número de Identificación Tributaria'],
        en: ['NIT number', 'Tax identification number'],
      },
      exact: { es: ['NIT'], en: ['NIT'] },
    },
    {
      id: 'igss',
      labels: {
        es: [
          'Afiliación al IGSS',
          'Afiliación IGSS',
          'Afiliación del IGSS',
          'Número de IGSS',
          'No. de IGSS',
          'No. IGSS',
          'Carné del IGSS',
          'Carné de IGSS',
          'Número de afiliación',
          'No. de afiliación',
        ],
        en: ['IGSS number', 'Social security number'],
      },
    },
    {
      id: 'irtra',
      labels: {
        es: ['Carné del IRTRA', 'Carné de IRTRA', 'Número de IRTRA', 'No. de IRTRA'],
        en: ['IRTRA number'],
      },
    },
    {
      // Bare, only on forms: the IGSS and IRTRA are employers ("IGSS, 03/2019 - 07/2023"), DPI is
      // also dots per inch, and CUI a kind of US government information. Their numbers are found by `idLines`.
      id: 'bare-names',
      formOnly: true,
      labels: {},
      exact: { es: ['DPI', 'CUI', 'IGSS', 'IRTRA'], en: ['DPI', 'CUI', 'IGSS', 'IRTRA'] },
    },
    {
      // Bare only as the whole label: "¿Tiene pasaporte vigente?" is a yes or no question.
      id: 'passport',
      labels: {
        es: ['Número de pasaporte', 'N.º de pasaporte', 'No. de pasaporte'],
        en: ['Passport number'],
      },
      exact: { es: ['Pasaporte'] },
    },
    {
      // The number only: "¿Tiene licencia de conducir?" and its type are asked.
      id: 'driving-licence',
      labels: {
        es: ['Número de licencia de conducir', 'No. de licencia de conducir'],
        en: ['Driving licence number', "Driver's license number"],
      },
    },
    {
      // Payment details (rule 4g).
      id: 'bank-account',
      labels: {
        es: [
          'Número de cuenta',
          'No. de cuenta',
          'Cuenta bancaria',
          'Cuenta monetaria',
          'Cuenta de ahorro',
          'Cuenta de depósitos monetarios',
          'Datos bancarios',
          'Tipo de cuenta',
        ],
        en: ['Bank account', 'Bank details', 'Account number'],
      },
    },
  ],
  sensitiveQuestions: joinLabels(SPANISH_FORM_QUESTIONS, GUATEMALAN_FORM_QUESTIONS),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  resume: { photo: 'common', dateOfBirth: 'common', pageSize: 'Letter' },
  sources: [
    {
      url: 'https://www.icnl.org/wp-content/uploads/codtrabajo.pdf',
      read: '2026-12-24',
      covers:
        'Código de Trabajo (Decreto 1441), art. 14 bis, 137 bis and 151: no discrimination in getting a job, and no job ads that ask for a sex, race, ethnicity or marital status',
    },
    {
      url: 'https://acceso.svet.gob.gt/wpsvet/wp-content/uploads/2026/02/DECRETO-57-2008-LEY-DE-ACCESO-A-LA-INFORMACION-PUBLICA.pdf',
      read: '2026-12-24',
      covers: 'Decreto 57-2008, art. 9: what sensitive personal data are',
    },
    {
      url: 'https://www.renap.gob.gt/sites/default/files/boletines-publicaciones/inforenap_163_-_08042021_-_que_es_el_cui.pdf',
      read: '2026-12-24',
      covers:
        'RENAP: the CUI has thirteen digits: eight, a check digit, and two each for the department and municipality of birth',
    },
    {
      url: 'https://www.renap.gob.gt/sites/default/files/boletines-publicaciones/boletin_inforenap_085_-_03042020_-_que_es_el_numero_de_dpi.pdf',
      read: '2026-12-24',
      covers: "RENAP: the DPI's number is the CUI, used on other documents too",
    },
    {
      url: 'https://lu1tr0n.github.io/nationid/documents/gt.html',
      read: '2026-12-24',
      covers:
        "An open-source library's rule for the CUI's check digit and its writing 0000 00000 0000 (it calls its own confidence moderate)",
    },
    {
      url: 'https://raw.githubusercontent.com/arthurdejong/python-stdnum/master/stdnum/gt/nit.py',
      read: '2026-12-24',
      covers: "python-stdnum's NIT: up to eleven digits and a check character, 0 to 9 or K",
    },
    {
      url: 'https://lahora.gt/nacionales/ypena/2024/05/23/migracion-pasaporte-conformado-por-15-digitos-unidos-o-separados-no-afecta-autenticidad/',
      read: '2026-12-24',
      covers: 'La Hora: the migration institute says a passport number has fifteen digits',
    },
    {
      url: 'https://cc.gob.gt/wp-content/uploads/2025/01/DRH-FOR-03-Solicitud-de-Empleo-v.4.pdf',
      read: '2026-12-24',
      covers:
        "The Constitutional Court's job application: DPI, NIT, IGSS, domicilio, zona, municipio, departamento, etnia, blood type, illnesses, housing",
    },
    {
      url: 'https://www.prensalibre.com/economia/comercializar-datos-de-aspirantes-es-ilegal/',
      read: '2026-12-24',
      covers:
        'Prensa Libre: the labour ministry says applicants may not be made to sign away their data to firms that sell it',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Guatemala',
      read: '2026-12-24',
      covers: 'Eight digits, +502: 2 and 6 in the capital, 7 elsewhere, 3, 4 and 5 mobiles',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/gtmEn.pdf',
      read: '2026-12-24',
      covers: 'Address format with the zona, five-digit postcodes and the 22 departments',
    },
    {
      url: 'https://raw.githubusercontent.com/unicode-org/cldr-json/main/cldr-json/cldr-core/supplemental/measurementData.json',
      read: '2026-12-24',
      covers: 'CLDR paper sizes: US Letter in Guatemala',
    },
    {
      url: 'https://www.prensalibre.com/economia/herramienta-indispensable-para-encontrar-trabajo/',
      read: '2026-12-24',
      covers:
        "Prensa Libre, the labour ministry's employment service: a currículum gives the date of birth (2016)",
    },
    {
      url: 'https://www.prensalibre.com/?p=17406195',
      read: '2026-12-24',
      covers: 'Prensa Libre, a recruiter: a formal photo in the CV, and no home address',
    },
  ],
  verified: false,
};
