import { joinLabels, SPANISH_FORM_QUESTIONS } from './es-questions';
import type { CountryPack } from './schema';

/**
 * What Costa Rican forms ask beyond `SPANISH_FORM_QUESTIONS`. Questions whose words are ordinary
 * resume entries too ("Diseño según la Ley 7600") are `formOnly`, so they never take a line out of a
 * resume.
 */
const COSTA_RICAN_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  {
    // The criminal record certificate, by its everyday name.
    id: 'criminal-record',
    labels: {
      es: ['Hoja de delincuencia', 'Certificación de antecedentes penales'],
      en: ['Criminal record certificate'],
    },
  },
  {
    // Ley 7600 is the law on equal opportunities for people with disabilities.
    id: 'disability-support',
    formOnly: true,
    labels: {
      es: ['Ley 7600', 'Ley N.º 7600', 'CONAPDIS', 'Requiere algún apoyo'],
      en: ['Disability certificate'],
    },
  },
  {
    id: 'birthplace',
    labels: {
      es: ['Cantón de nacimiento', 'Distrito de nacimiento'],
      en: ['Canton of birth'],
    },
  },
  {
    // Not "Vencimiento" alone: a certificate expires too.
    id: 'document-issue',
    formOnly: true,
    labels: {
      es: ['Vencimiento de la cédula', 'Vencimiento de cédula', 'Vencimiento del DIMEX'],
      en: ['ID card expiry date'],
    },
  },
];

/**
 * Costa Rica. Forms in Spanish, some in English.
 *
 * The law: the Código de Trabajo bars all discrimination at work by age, ethnicity, sex, religion,
 * race, sexual orientation, marital status, political opinion, national or social origin, parentage,
 * health, disability, union membership or economic situation (art. 404), age in choosing a worker (art. 407), and gives
 * everyone the same chance to get a job (art. 408). Ley 8968 calls sensitive the data on racial
 * origin, politics, religion, socioeconomic condition, genetics, sex life and orientation, and says
 * nobody has to give them (art. 3 and 9).
 *
 * ID numbers (guards/private-details.ts). None has a check digit (Hacienda), so each is refused only
 * with its name near:
 * - The cédula de identidad: nine digits, 1-1234-5678, the first the province. It is grouped as some
 *   phones are, so away from its name nothing tells them apart.
 * - The DIMEX of foreign residents: eleven or twelve digits. The NITE: ten digits, 3120 or 3130 first.
 *   A company's cédula jurídica: ten digits, 3-101-123456.
 * - The insured person's number of the CCSS, the passport and the driving licence: no source on their
 *   shapes was found.
 * The IBAN (CR and twenty digits) is refused anywhere by its check.
 *
 * Phones: eight digits, +506; mobiles 5 to 8, landlines 2, internet phones 4.
 *
 * The address: provincia, cantón and distrito are the region, the city and the area (`address.ts`), and
 * "Otras señas", which says how to get there, is the street line (`fill/country-keys.ts`).
 */
export const CR_PACK: CountryPack = {
  code: 'CR',
  languages: ['es'],
  formLanguages: ['es', 'en'],
  idFields: [
    {
      id: 'cedula',
      labels: {
        es: [
          'Cédula de identidad',
          'Cédula física',
          'Cédula de residencia',
          'Número de cédula',
          'N.º de cédula',
          'No. de cédula',
          'Su cédula',
          'Tu cédula',
          'Cédula o',
          'O cédula',
          'Documento de identidad',
          'Documento de identificación',
          'Número de identificación',
          'Tipo de identificación',
        ],
        en: ['Identity card number', 'Identity document', 'ID card number'],
      },
      exact: { es: ['Cédula', 'Identificación', 'Cédula / DIMEX'] },
    },
    {
      id: 'dimex',
      labels: {
        es: ['DIMEX', 'Documento de identidad migratorio para extranjeros', 'Número de residencia'],
        en: ['DIMEX', 'Foreign resident ID number'],
      },
    },
    {
      id: 'tax-id',
      labels: {
        es: [
          'Número de Identificación Tributario Especial',
          'Número de NITE',
          'Cédula jurídica',
          'Número de cédula jurídica',
        ],
        en: ['Tax identification number'],
      },
      exact: { es: ['NITE'] },
    },
    {
      id: 'insured-number',
      labels: {
        es: [
          'Número de asegurado',
          'Número de asegurada',
          'No. de asegurado',
          'Número de seguro social',
          'Número de la CCSS',
        ],
        en: ['Insured number', 'Social security number'],
      },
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
          'Cuenta bancaria',
          'Cuenta IBAN',
          'Cuenta cliente',
          'Datos bancarios',
          'Tipo de cuenta',
        ],
        en: ['Bank account', 'Bank details', 'Account number', 'IBAN'],
      },
      exact: { es: ['IBAN'] },
    },
  ],
  sensitiveQuestions: joinLabels(SPANISH_FORM_QUESTIONS, COSTA_RICAN_FORM_QUESTIONS),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'Letter' },
  sources: [
    {
      url: 'https://www.mtss.go.cr/elministerio/marco-legal/documentos/Codigo_Trabajo_RPL.pdf',
      read: '2026-12-24',
      covers:
        'Código de Trabajo, art. 404, 407 and 408: the grounds of discrimination barred at work, in choosing a worker and in getting a job',
    },
    {
      url: 'https://www.micitt.go.cr/sites/default/files/marco_juridico_legal/08.%20Ley%20n.%C2%B0%208968%20Ley%20de%20Protecci%C3%B3n%20de%20la%20Persona%20frente%20al%20tratamiento%20de%20sus%20datos%20personales..pdf',
      read: '2026-12-24',
      covers: 'Ley 8968, art. 3 and 9: sensitive data, which nobody has to give',
    },
    {
      url: 'https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/Costa-Rica-TIN.pdf',
      read: '2026-12-24',
      covers:
        'Hacienda, for the OECD: the cédula (nine digits), cédula jurídica (ten), DIMEX (eleven or twelve) and NITE (ten), with no check digit',
    },
    {
      url: 'https://raw.githubusercontent.com/arthurdejong/python-stdnum/master/stdnum/cr/cpf.py',
      read: '2026-12-24',
      covers: "python-stdnum's cédula: also written with a leading zero",
    },
    {
      url: 'https://raw.githubusercontent.com/arthurdejong/python-stdnum/master/stdnum/cr/cr.py',
      read: '2026-12-24',
      covers: "python-stdnum's DIMEX: starts with 1",
    },
    {
      url: 'https://en.wikipedia.org/wiki/International_Bank_Account_Number',
      read: '2026-12-24',
      covers: 'The Costa Rican IBAN: CR and twenty digits',
    },
    {
      url: 'https://tse.go.cr/pdf/concursos/externos/2022/1-2022-E/F06-v04-RH-P003%20Oferta%20de%20Servicios.pdf',
      read: '2026-12-24',
      covers:
        "The electoral court's job application: two surnames, cédula, parents' names, birth, gender, marital status, nationality, dirección exacta, photo",
    },
    {
      url: 'https://sutel.go.cr/sites/default/files/concursos/rh-f-15_formato_oferta_de_servicio.pdf',
      read: '2026-12-24',
      covers:
        "The telecoms regulator's job application: pretensión salarial, cédula, nationality, licence type, support under Ley 7600",
    },
    {
      url: 'https://qcostarica.com/costa-rica-proposes-eliminating-criminal-record-after-sentence-served',
      read: '2026-12-24',
      covers: 'Q Costa Rica: most employers ask for the hoja de delincuencia',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Costa_Rica',
      read: '2026-12-24',
      covers: 'Eight digits, +506: 2 landlines, 4 internet phones, 5 to 8 mobiles',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/criEn.pdf',
      read: '2026-12-24',
      covers: 'Address format: provincia, cantón, distrito and a five-digit postcode',
    },
    {
      url: 'https://raw.githubusercontent.com/unicode-org/cldr-json/main/cldr-json/cldr-core/supplemental/measurementData.json',
      read: '2026-12-24',
      covers: 'CLDR paper sizes: US Letter in Costa Rica',
    },
    {
      url: 'https://www.nacion.com/el-pais/busca-empleo-asi-se-prepara-una-entrevista/EUPMXE2UVNBE7HK3GXFRQOTZF4/story/',
      read: '2026-12-24',
      covers:
        'La Nación: marital status, children, home address and photo are not needed in a currículum',
    },
  ],
  verified: false,
};
