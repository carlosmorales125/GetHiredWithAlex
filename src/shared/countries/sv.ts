import { joinLabels, SPANISH_FORM_QUESTIONS } from './es-questions';
import type { CountryPack } from './schema';

/**
 * What Salvadoran forms ask beyond `SPANISH_FORM_QUESTIONS`. Questions whose words are ordinary
 * resume entries too ("AFP, 2015-2019", an employer) are `formOnly`.
 */
const SALVADORAN_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  {
    // "Estado familiar", as the family register calls the marital status.
    id: 'marital-status',
    labels: {
      es: ['Estado familiar', 'Nombre del cónyuge', 'Nombre de su cónyuge'],
      en: ["Spouse's name"],
    },
  },
  {
    // Where the person was born, beside the shared questions: never the town they live in.
    id: 'birthplace',
    labels: {
      es: ['Municipio de nacimiento', 'Distrito de nacimiento', 'Departamento de nacimiento'],
      en: ['Municipality of birth'],
    },
  },
  {
    // The clearance of the police (PNC). That employers ask for it was seen in search results only.
    id: 'criminal-record',
    labels: {
      es: ['Solvencia policial', 'Solvencia de la PNC', 'Solvencia de antecedentes'],
      en: ['Police clearance'],
    },
  },
  {
    // The Código de Trabajo (art. 30, ord. 16) bars asking for it as a condition to be hired.
    id: 'credit-record',
    formOnly: true,
    labels: {
      es: ['Historial crediticio', 'Récord crediticio', 'Buró de crédito'],
      en: ['Credit history'],
    },
  },
  {
    // The pension fund: a private AFP or a public institute.
    id: 'social-security',
    formOnly: true,
    labels: {
      es: [
        'AFP a la que',
        'AFP en la que',
        'Nombre de la AFP',
        'Institución previsional',
        'Sistema de pensiones',
        'Fondo de pensiones',
      ],
      en: ['Pension fund'],
    },
    exact: { es: ['AFP'] },
  },
  {
    // Where and when the DUI was issued, so none is filled with the person's own town.
    id: 'document-issue',
    formOnly: true,
    labels: {
      es: [
        'Lugar de expedición del DUI',
        'Fecha de expedición del DUI',
        'Vencimiento del DUI',
        'Vencimiento de DUI',
        'Municipio de expedición',
        'Departamento de expedición',
      ],
      en: ['DUI expiry date'],
    },
  },
];

/**
 * El Salvador. Forms in Spanish, some in English.
 *
 * The law: the Código de Trabajo (art. 30) bars employers from any distinction by race, colour,
 * sex, religion, political opinion or social origin (ord. 12), from asking women who apply for a
 * pregnancy test (13), from asking for an HIV test (14) and from using the credit history to
 * decide on hiring (16); read only through a newspaper's guide and a law firm, since no copy of the
 * code could be opened. The data protection law (Decreto 144, November 2024, art. 4(g)) counts as
 * sensitive, among others, religion, ethnic origin, political and union membership, sexual
 * preferences and health, and nobody can be made to give such data (art. 37).
 *
 * ID numbers. Alex's ID scan (guards/private-details.ts) reads numbers; here are only the labels:
 * - The DUI: eight digits and a check digit, "04567890-3". The issuer doesn't publish how the check
 *   digit is made; an open-source library has a rule (weights 9 to 2, modulo 10; unverified). It has
 *   taken the place of Salvadorans' own NIT.
 * - The NIT: fourteen digits, 0614-050707-104-8, the middle six a person's date of birth. Foreigners,
 *   minors and companies still have one, and old ones stay on people's papers. Its check digit
 *   comes from python-stdnum (unverified).
 * - The ISSS number (nine digits), the NUP of the pension system (twelve), the carné de residente
 *   and de minoridad. No source from the issuers on the shapes of the passport
 *   and driving licence numbers was found.
 *
 * Phones: eight digits, +503; mobiles 6 and 7, landlines 2.
 *
 * The address: since May 2024 the 262 old municipios are "distritos" of 44 larger municipios (Santa
 * Tecla is a distrito of La Libertad Sur). The town a person writes as their city is the distrito,
 * so "Distrito" gets the city. "Municipio" gets it too, since many forms still use the old names,
 * but not beside a "Distrito" of its own, where it is the new municipio (`fill/resolve.ts`).
 * "Departamento" is the region.
 */
export const SV_PACK: CountryPack = {
  code: 'SV',
  languages: ['es'],
  formLanguages: ['es', 'en'],
  idFields: [
    {
      // Bare "DUI" is below, in `bare-names`.
      id: 'dui',
      labels: {
        es: [
          'Documento Único de Identidad',
          'Número de DUI',
          'N.º de DUI',
          'No. de DUI',
          'No. DUI',
          'Nro. de DUI',
          'Su DUI',
          'Tu DUI',
          'DUI o pasaporte',
          'DUI homologado',
          'Documento de identidad',
          'Número de documento',
          'Tipo de documento',
        ],
        en: ['DUI number', 'Identity document', 'Document number', 'Document type'],
      },
      exact: { es: ['DUI/NIT', 'DUI / NIT', 'NIT / DUI', 'DUI y NIT'] },
    },
    {
      id: 'nit',
      labels: {
        es: [
          'Número de NIT',
          'N.º de NIT',
          'No. de NIT',
          'NIT homologado',
          'Número de Identificación Tributaria',
        ],
        en: ['NIT number', 'Tax identification number'],
      },
      exact: { es: ['NIT'], en: ['NIT'] },
    },
    {
      id: 'isss',
      labels: {
        es: [
          'Número de ISSS',
          'No. de ISSS',
          'No. ISSS',
          'Afiliación al ISSS',
          'Afiliación ISSS',
          'Afiliación del ISSS',
          'Carné del ISSS',
          'Carné de ISSS',
          'Tarjeta del ISSS',
          'Número de afiliación',
        ],
        en: ['ISSS number', 'Social security number'],
      },
    },
    {
      id: 'nup',
      labels: {
        es: ['Número de NUP', 'No. de NUP', 'Número Único Previsional'],
        en: ['NUP number', 'Pension number'],
      },
    },
    {
      // Bare, only on forms: the ISSS is an employer ("ISSS, 03/2019 - 07/2023"), and DUI is also an
      // offence in English ("DUI defense").
      id: 'bare-names',
      formOnly: true,
      labels: {},
      exact: { es: ['DUI', 'ISSS', 'NUP', 'NUP AFP'], en: ['DUI', 'ISSS', 'NUP'] },
    },
    {
      id: 'residence-card',
      labels: {
        es: [
          'Carné de residente',
          'Carnet de residente',
          'Número de carné de residente',
          'Carné de minoridad',
          'Carnet de minoridad',
        ],
        en: ['Resident card number'],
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
        es: [
          'Número de licencia de conducir',
          'No. de licencia de conducir',
          'Número de licencia de manejo',
        ],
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
          'Cuenta de ahorro',
          'Cuenta corriente',
          'Datos bancarios',
          'Tipo de cuenta',
          'Cuenta IBAN',
        ],
        en: ['Bank account', 'Bank details', 'Account number'],
      },
    },
  ],
  sensitiveQuestions: joinLabels(SPANISH_FORM_QUESTIONS, SALVADORAN_FORM_QUESTIONS),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // No Salvadoran source says that employers expect a photo or a date of birth in a currículum
  // (the government's job site asks the date in its form): 'avoid', so the review adds no note.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'Letter' },
  sources: [
    {
      url: 'https://www.eldiariodehoy.com/?p=90576',
      read: '2026-12-25',
      covers:
        "El Diario de Hoy's guide to the Código de Trabajo, art. 30, ord. 12 to 16: no distinction by race, colour, sex, religion, political opinion or social origin, no pregnancy or HIV test, no credit history to decide on hiring",
    },
    {
      url: 'https://consortiumlegal.com/2022/09/19/el-salvador-la-discriminacion-laboral-en-el-marco-legal-salvadoreno/',
      read: '2026-12-25',
      covers:
        'A law firm on ILO Convention 111, which covers hiring, and the bans on pregnancy and HIV tests and on using the credit history',
    },
    {
      url: 'https://www.icnl.org/wp-content/uploads/Ley-para-la-proteccion-de-datos-personales.pdf',
      read: '2026-12-25',
      covers:
        'The data protection law of November 2024: what sensitive data are (art. 4(g)) and that nobody can be made to give them (art. 37)',
    },
    {
      url: 'https://www.csj.gob.sv/wp-content/uploads/2022/03/09.03.2022-Indicaciones-relativas-a-la-homologacion-del-DUI-y-NIT-boletin-01.pdf',
      read: '2026-12-25',
      covers:
        "The Supreme Court's notaries section: the DUI took the place of Salvadorans' NIT; companies, minors and foreigners keep the NIT",
    },
    {
      url: 'https://lu1tr0n.github.io/nationid/documents/sv.html',
      read: '2026-12-25',
      covers:
        "An open-source library's rule for the DUI's check digit and its writing 00000000-0 (it calls its own confidence moderate)",
    },
    {
      url: 'https://raw.githubusercontent.com/arthurdejong/python-stdnum/master/stdnum/sv/nit.py',
      read: '2026-12-25',
      covers:
        "python-stdnum's NIT: fourteen digits, 0614-050707-104-8, with the date of birth, and two rules for its check digit",
    },
    {
      url: 'https://ssf.gob.sv/wp-content/uploads/2024/01/Manual-UsuarioSPU-30012024.pdf',
      read: '2026-12-25',
      covers:
        "The financial regulator's payroll manual: the ISSS number has nine digits, and the document types DUI, passport, carné de minoridad and carné de residente",
    },
    {
      url: 'https://ssf.gob.sv/wp-content/uploads//ssf2018/normativa-tecnica-marco-legal/sistema-previsional/Instructivos%20SAP/SAP%2006-1999.pdf',
      read: '2026-12-25',
      covers: 'The pension regulator, 1999: the NUP has twelve characters',
    },
    {
      url: 'https://www.iban.com/structure',
      read: '2026-12-25',
      covers: "El Salvador's IBAN: SV and 28 characters in all",
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_El_Salvador',
      read: '2026-12-25',
      covers: 'Eight digits, +503: 2 landlines, 6 and 7 mobiles',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/slvEn.pdf',
      read: '2026-12-25',
      covers: 'Address format: street, colonia, a four-digit postcode, the town and the department',
    },
    {
      url: 'https://diario.elmundo.sv/politica/los-44-municipios-de-el-salvador-a-partir-del-1-de-mayo-de-2024',
      read: '2026-12-25',
      covers: 'The 44 municipios since 1 May 2024 and the distritos (the old municipios) in each',
    },
    {
      url: 'https://www.elsalvador.com/?p=1280824',
      read: '2026-12-25',
      covers:
        "The government job site's application form: names, apellido de casada, phone, departamento, distrito, email, DUI and date of birth",
    },
    {
      url: 'https://raw.githubusercontent.com/unicode-org/cldr-json/main/cldr-json/cldr-core/supplemental/measurementData.json',
      read: '2026-12-25',
      covers: 'CLDR paper sizes: US Letter in El Salvador',
    },
  ],
  verified: false,
};
