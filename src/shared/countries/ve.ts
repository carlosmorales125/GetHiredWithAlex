import { joinLabels, SPANISH_FORM_QUESTIONS } from './es-questions';
import type { CountryPack } from './schema';

/**
 * What Venezuelan forms ask beyond `SPANISH_FORM_QUESTIONS`. Questions whose words are ordinary
 * resume entries too ("IVSS: enfermera", the public hospitals' employer) are `formOnly`.
 */
const VENEZUELAN_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  {
    id: 'marital-status',
    labels: { es: ['Edo. Civil', 'Carga familiar'], en: ['Family dependants'] },
  },
  {
    // The government's "homeland card", used to follow its holders' votes and benefits (Acceso a la
    // Justicia): whether one has it says something of one's politics, and its number is an ID.
    // An id of its own: joined with the shared `politics`, it would not stay form-only.
    id: 'homeland-card',
    formOnly: true,
    labels: { es: ['Carnet de la Patria', 'Carné de la Patria'], en: ['Homeland card'] },
  },
  {
    // The social security institute and the housing fund: seen on no form that was read.
    id: 'social-security',
    formOnly: true,
    labels: {
      es: [
        'Inscrito en el IVSS',
        'Inscrita en el IVSS',
        'Cotiza al IVSS',
        'Cuenta individual IVSS',
      ],
      en: ['Registered with IVSS'],
    },
    exact: { es: ['IVSS', 'I.V.S.S.', 'FAOV'], en: ['IVSS'] },
  },
  {
    id: 'military-service',
    formOnly: true,
    labels: { es: ['Inscripción militar', 'Registro militar'], en: ['Military registration'] },
  },
];

/**
 * Venezuela. Forms in Spanish, some in English.
 *
 * The law: the labour law (LOTTT, art. 21) bans any distinction in access to work by race, sex,
 * age, marital status, union membership, religion, political opinion, nationality, sexual
 * orientation, disability or social origin, says so for job applications too, and says nobody may
 * be discriminated against for a criminal record. There is no general data protection law: the
 * Constitution gives access to one's data (art. 28) and protects private life (art. 60).
 *
 * ID numbers (the scan is in guards/private-details.ts):
 * - The cédula de identidad: V (Venezuelan) or E (foreigner) and a number, "V-12.345.678". No
 *   official text on its length or a check digit was found; it fits the RIF's eight digits.
 * - The RIF: a letter (V, E, J, P, G; C for communal councils), eight digits and a check digit. A
 *   person's holds the cédula, with zeros before it. The check digit's rule comes from an
 *   open-source library, which doesn't know C; no official text was read.
 * - Bank accounts: twenty digits, the bank's four first, two of them check digits whose rule no
 *   source gives.
 * - The passport and driving licence: no source for their shapes.
 *
 * Phones: +58 and ten digits, 0 before them at home: mobiles 412, 414, 416, 422, 424, 426,
 * landlines 2. "Teléfono habitación" is the one at home, which Your details doesn't keep.
 *
 * The address: street, building and apartment, urbanización or sector (the area), city, a
 * four-digit "Zona postal" and estado (the region). Your details keeps no municipio (Caracas lies in
 * several) or parroquia, so those are asked (`fill/country-keys.ts`).
 */
export const VE_PACK: CountryPack = {
  code: 'VE',
  languages: ['es'],
  formLanguages: ['es', 'en'],
  idFields: [
    {
      id: 'cedula-identidad',
      labels: {
        es: [
          // The whole phrases too: a resume's label is read whole, not by the words in it.
          'Cédula de identidad',
          'Número de cédula',
          'N.º de cédula',
          'Nro. de cédula',
          'Nro. cédula',
          'Número de C.I.',
          'N.º de C.I.',
          'Nro. de C.I.',
          'Nro. C.I.',
          'C.I. (V o E)',
          'Documento de identidad',
          'Número de documento',
          'N.º de documento',
          'Nro. de documento',
          'Tipo de documento',
        ],
        en: ['Identity card number', 'National ID', 'Document number', 'Document type'],
      },
      exact: { es: ['Cédula'] },
    },
    {
      // Also continuous integration on a resume ("CI: Jenkins").
      id: 'cedula-identidad-short',
      formOnly: true,
      labels: {},
      exact: {
        es: ['C.I.', 'CI', 'C.I. N.º', 'C.I. Nº', 'C.I. Nro.', 'C.I. No.'],
        en: ['C.I.', 'CI'],
      },
    },
    {
      id: 'rif',
      labels: {
        es: [
          'Número de RIF',
          'N.º de RIF',
          'Nro. de RIF',
          'Nro. RIF',
          'RIF personal',
          'Registro de Información Fiscal',
          'Registro Único de Información Fiscal',
        ],
        en: ['RIF number', 'Tax identification number'],
      },
    },
    {
      // Also a reduction in force on a US resume.
      id: 'rif-short',
      formOnly: true,
      labels: {},
      exact: { es: ['RIF', 'R.I.F.'], en: ['RIF'] },
    },
    {
      id: 'insured-number',
      labels: {
        es: [
          'Número de asegurado',
          'N.º de asegurado',
          'Nro. de asegurado',
          'Número de IVSS',
          'N.º de IVSS',
          'Nro. de IVSS',
        ],
        en: ['Insured number'],
      },
    },
    {
      // Bare only as the whole label: "¿Tiene pasaporte vigente?" is a yes or no question.
      id: 'passport',
      labels: {
        es: ['Número de pasaporte', 'N.º de pasaporte', 'Nro. de pasaporte'],
        en: ['Passport number'],
      },
      exact: { es: ['Pasaporte'] },
    },
    {
      // The number only: "¿Tiene licencia de conducir?" is asked.
      id: 'driving-licence',
      labels: {
        es: ['Número de licencia de conducir', 'Nro. de licencia de conducir'],
        en: ['Driving licence number', "Driver's license number"],
      },
    },
    {
      // Payment details (rule 4g).
      id: 'bank-account',
      labels: {
        es: [
          'Número de cuenta',
          'N.º de cuenta',
          'Nro. de cuenta',
          'Cuenta bancaria',
          'Cuenta nómina',
          'Datos bancarios',
        ],
        en: ['Bank account', 'Bank details', 'Account number'],
      },
    },
    {
      // Money sent to a phone, by its number, the cédula and the bank. On a resume, a product
      // someone worked on.
      id: 'pago-movil',
      formOnly: true,
      labels: { es: ['Pago móvil'], en: ['Mobile payment details'] },
    },
  ],
  sensitiveQuestions: joinLabels(SPANISH_FORM_QUESTIONS, VENEZUELAN_FORM_QUESTIONS),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // One university's own job application asks for both, and wants the photo sent with the CV; no
  // guide on what employers expect was found, so the review only says they are often given.
  resume: { photo: 'common', dateOfBirth: 'common', pageSize: 'Letter' },
  sources: [
    {
      url: 'https://mronline.org/wp-content/uploads/2018/12/lott_tabloideminciweb.pdf',
      read: '2026-12-25',
      covers:
        "The labour law (LOTTT) of 2012 in the information ministry's print, art. 21: no discrimination in access to work or in job applications, on which grounds, nor for a criminal record",
    },
    {
      url: 'https://pdba.georgetown.edu/Constitutions/Venezuela/ven1999.html',
      read: '2026-12-25',
      covers: 'The Constitution of 1999: art. 28 (access to one’s data) and 60 (private life)',
    },
    {
      url: 'https://iapp.org/news/a/venezuela-data-breach-highlights-scattered-privacy-regulation',
      read: '2026-12-25',
      covers:
        'No general data protection law; the principles the Supreme Tribunal set out from articles 28 and 60',
    },
    {
      url: 'http://login.unica.edu.ve/descargas/p_solicitud_empleo.pdf',
      read: '2026-12-25',
      covers:
        "The Universidad Católica Cecilio Acosta's job application: C.I. (V o E), Edo. Civil, age, date of birth, nationality, Teléfono Habitación, Sueldo al que aspira, and an ID photo with the CV",
    },
    {
      url: 'https://www.human.ula.ve/doctocshumanas-humanic/documentos/cv_fonacit.pdf',
      read: '2026-12-25',
      covers:
        "The science fund's CV format: cédula, place and date of birth, nationality, marital status, handed in on Letter paper (tamaño carta)",
    },
    {
      url: 'https://www.rankia.co/blog/inversion-finanzas-venezuela/7564797-consultar-rif-seniat',
      read: '2026-12-25',
      covers:
        "The RIF: a letter (V, E, P, J, G, C), eight digits and a check digit; a person's holds the cédula, with zeros before it",
    },
    {
      url: 'https://raw.githubusercontent.com/arthurdejong/python-stdnum/master/stdnum/ve/rif.py',
      read: '2026-12-25',
      covers:
        "The RIF's check digit (V 4, E 8, J 12, P 16, G 20; weights 3 2 7 6 5 4 3 2, modulo 11); no official text of the rule was read",
    },
    {
      url: 'https://irb-cisr.gc.ca/en/country-information/rir/Pages/index.aspx?doc=457138',
      read: '2026-12-25',
      covers: 'The E before a cédula means a foreigner (extranjero)',
    },
    {
      url: 'https://elyex.com/como-saber-mi-numero-de-cuenta-banesco-en-venezuela/',
      read: '2026-12-25',
      covers:
        'Bank accounts of twenty digits: bank (4), branch (4), check digits (2) and account (10); no rule for the check digits',
    },
    {
      url: 'https://accesoalajusticia.org/glossary/carnet-de-la-patria/',
      read: '2026-12-25',
      covers: 'The Carnet de la Patria: an electronic identity document of 2017, and its uses',
    },
    {
      url: 'https://accesoalajusticia.org/regimen-institucionalizo-carnet-patria-para-intimidar-discriminar-poblacion/',
      read: '2026-12-25',
      covers: 'The Carnet de la Patria used to follow how people vote',
    },
    {
      url: 'https://es.wikipedia.org/wiki/Organizaci%C3%B3n_territorial_de_Venezuela',
      read: '2026-12-25',
      covers:
        'The 23 states, the Distrito Capital and the Dependencias Federales; municipios and parroquias',
    },
    {
      url: 'https://es.wikipedia.org/wiki/La_Guaira_(estado)',
      read: '2026-12-25',
      covers: 'The state of Vargas is called La Guaira since 2019',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Venezuela',
      read: '2026-12-25',
      covers:
        '+58, a three-digit code and seven digits, trunk prefix 0; mobiles 412, 414, 416, 422, 424 and 426; landline codes',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/venEn.pdf',
      read: '2026-12-25',
      covers:
        'Address format: street, building, floor and apartment, parroquia, municipio, "CARACAS 1010, D.C."; a four-digit postcode after the town, then the state',
    },
    {
      url: 'https://raw.githubusercontent.com/unicode-org/cldr/main/common/supplemental/supplementalData.xml',
      read: '2026-12-25',
      covers: "CLDR's list of countries that use Letter, with Venezuela",
    },
  ],
  verified: false,
};
