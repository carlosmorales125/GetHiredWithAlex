import { joinLabels, SPANISH_FORM_QUESTIONS } from './es-questions';
import type { CountryPack } from './schema';

/**
 * Chile's own wordings of the personal questions, beside `SPANISH_FORM_QUESTIONS`. The words
 * themselves come from general knowledge of Chilean forms, not from a source: unverified.
 *
 * - Health scheme (Isapre or Fonasa) and pension fund (AFP): no law read names them. Which health
 *   scheme a person is in tells about their income and may tell about their health: the Código del
 *   Trabajo (art. 2) and Ley 20.609 (art. 2) bar distinctions by socioeconomic situation and
 *   illness, and health is sensitive data (Ley 19.628, art. 2 g). An employer needs both only once
 *   it hires. The pension fund goes with it by Alex's own call.
 * - Debts (DICOM): hiring can't depend on having no economic debts (Código del Trabajo, art. 2).
 *
 * All three on forms only: "Fonasa" or "AFP Capital" may be an employer on a resume, and DICOM is
 * also a medical imaging format.
 */
const CHILEAN_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  { id: 'date-of-birth', labels: { es: ['Fecha de nac.', 'Fecha nac.'] } },
  {
    id: 'ethnicity',
    labels: { es: ['Pueblo originario', 'Pueblos originarios', 'Pueblo indígena'] },
  },
  {
    id: 'residence-permit',
    labels: {
      es: [
        'Residencia definitiva',
        'Permanencia definitiva',
        'Residencia temporal',
        'Situación migratoria',
      ],
    },
  },
  { id: 'disability', labels: { es: ['Pensión de invalidez', 'Credencial de discapacidad'] } },
  { id: 'health', labels: { es: ['Preexistencias', 'Enfermedades preexistentes'] } },
  {
    id: 'criminal-record',
    labels: { es: ['Certificado de antecedentes', 'Papel de antecedentes'] },
  },
  { id: 'photo', labels: { es: ['Foto carnet', 'Foto tipo carnet'] } },
  {
    id: 'health-insurance',
    formOnly: true,
    labels: { es: ['Isapre o Fonasa', 'Fonasa o Isapre', 'Isapre/Fonasa', 'Fonasa/Isapre'] },
    exact: {
      es: [
        'Isapre',
        'Fonasa',
        'Salud',
        'Previsión de salud',
        'Sistema de salud',
        'Sistema previsional de salud',
        'Institución de salud',
        'Nombre de la Isapre',
      ],
      en: ['Health insurance'],
    },
  },
  {
    id: 'pension-fund',
    formOnly: true,
    labels: { es: ['AFP actual', 'Nombre de la AFP', 'Nombre AFP', 'Afiliación previsional'] },
    exact: { es: ['AFP', 'Previsión', 'Sistema previsional'], en: ['Pension fund'] },
  },
  {
    id: 'debts',
    formOnly: true,
    labels: {
      es: ['Estás en DICOM', 'Está en DICOM', 'Informe DICOM', 'Deudas comerciales'],
    },
    exact: { es: ['DICOM', 'Situación comercial'] },
  },
];

/**
 * Chile. Forms are in Spanish, sometimes in English.
 *
 * The Código del Trabajo (art. 2) bars discrimination by race, colour, sex, gender, maternity,
 * breastfeeding, age, marital status, union membership, religion, political opinion, nationality,
 * ancestry, socioeconomic situation, language, beliefs, sexual orientation, gender identity,
 * filiation, personal appearance, illness, disability, social origin or any other ground, and job
 * offers that make one a requirement; hiring can't depend on having no debts or never having had
 * cancer. Ley 20.609 (art. 2) covers arbitrary discrimination. Ley 19.628 (art. 2 g, 10) covers
 * sensitive data. Ley 21.719 widens it, but by its own text only from 15 October 2027, so nothing
 * here rests on it. Of a law on "currículum ciego" only a bill of 2021 (Boletín 14606-13) was found
 * and its state isn't confirmed. By Alex's own rule for every country all ID numbers and bank
 * details, and the questions below, are left to the person.
 *
 * ID numbers (guards/private-details.ts): the RUN, which is also a person's RUT, by its check digit
 * when written with it ("12.345.678-5", "12345678-5", "7654321-K"); any seven to nine digits only
 * next to its name, since one bare number in eleven would pass, and Chilean phones have nine digits.
 * No official page on the check digit was found: python-stdnum's rule.
 *
 * The address: "Moneda 1152, Depto. 505", the seven-digit postal code, the comuna or locality, and
 * the region. Forms ask for the comuna apart ("Comuna": Providencia), beside the city (Santiago), so
 * Your details asks for it (`FORM_OVERRIDES.CL`) and "Comuna" fills only from there, for an address
 * in Chile: never from the city and never placed by a model (`fill/country-keys.ts`).
 */
export const CL_PACK: CountryPack = {
  code: 'CL',
  languages: ['es'],
  formLanguages: ['es', 'en'],
  idFields: [
    {
      id: 'rut',
      labels: {
        es: [
          'RUT',
          'R.U.T.',
          'RUT/RUN',
          'RUN/RUT',
          'RUT o RUN',
          'Número de RUN',
          'Rol Único Nacional',
          'Rol Único Tributario',
          'Cédula de identidad',
          'Carnet de identidad',
          'Carné de identidad',
          'Número de documento',
          'N° de documento',
          'Nº de documento',
          'Número de serie de la cédula',
          'Documento de identidad',
        ],
        en: ['RUT', 'Chilean ID', 'National ID number'],
      },
      // "Run" is an English word. Not "R.U.N.": "N.º" after its dots reads as a number sign.
      exact: { es: ['RUN'], en: ['RUN'] },
    },
    {
      id: 'passport',
      labels: {
        es: ['Número de pasaporte', 'N° de pasaporte', 'Nº de pasaporte'],
        en: ['Passport number'],
      },
      exact: { es: ['Pasaporte'] },
    },
    {
      // The number only: "¿Tienes licencia de conducir clase B?" is asked.
      id: 'driving-licence',
      labels: {
        es: ['Número de licencia de conducir', 'N° de licencia de conducir'],
        en: ['Driving licence number', "Driver's license number"],
      },
    },
    {
      // Payment details (rule 4g).
      id: 'bank-account',
      labels: {
        es: [
          'Número de cuenta',
          'N° de cuenta',
          'Cuenta bancaria',
          'Cuenta corriente',
          'Cuenta vista',
          'Cuenta RUT',
          'CuentaRUT',
          'Datos bancarios',
        ],
        en: ['Bank account', 'Bank details', 'Account number'],
      },
    },
  ],
  sensitiveQuestions: joinLabels(SPANISH_FORM_QUESTIONS, CHILEAN_FORM_QUESTIONS),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: true, registered: false },
  usEqualOpportunity: false,
  // Photo: BioBioChile and Adecco advise against it. Date of birth: Antofagasta's employment office
  // lists it in the header, Adecco says it isn't needed any more, so the sources differ.
  resume: { photo: 'avoid', dateOfBirth: 'common', pageSize: 'Letter' },
  sources: [
    {
      url: 'https://www.bcn.cl/leychile/navegar?idNorma=207436',
      read: '2026-12-24',
      covers:
        'Código del Trabajo, art. 2: the barred grounds; job offers naming one as a requirement are discriminatory; hiring can depend neither on having no debts nor on never having had cancer (read as the page’s XML)',
    },
    {
      url: 'https://nuevo.leychile.cl/servicios/Navegar/get_norma_json?idNorma=1042092&tipoVersion=&cve=&agr=',
      read: '2026-12-24',
      covers: 'Ley 20.609, art. 2: arbitrary discrimination and its grounds',
    },
    {
      url: 'https://www.bcn.cl/leychile/navegar?idNorma=141599',
      read: '2026-12-24',
      covers:
        'Ley 19.628 on private life: art. 2 g (sensitive data: physical or moral characteristics, private life, racial origin, opinions, beliefs, health, sexual life) and art. 10 (read as the page’s XML)',
    },
    {
      url: 'https://www.bcn.cl/leychile/navegar?idNorma=1209272',
      read: '2026-12-24',
      covers:
        'Ley 21.719, which widens sensitive data (union membership, socioeconomic situation, biometrics, gender identity); its amendments come into force on 15 October 2027 (read as the page’s XML)',
    },
    {
      url: 'https://raw.githubusercontent.com/arthurdejong/python-stdnum/master/stdnum/cl/rut.py',
      read: '2026-12-24',
      covers:
        'The RUT, also called RUN: seven or eight digits and a mod-11 check digit, 0 to 9 or K, with valid examples',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Chile',
      read: '2026-12-24',
      covers: 'Nine-digit numbers, +56, no trunk prefix',
    },
    {
      url: 'https://www.itu.int/dms_pub/itu-t/oth/02/02/T020200002A0002MSWS.docx',
      read: '2026-12-24',
      covers:
        "Subtel's notices to the ITU: +56 YXX XXX XXX, Y from 2 to 9, for landlines and mobiles alike since September 2016; 9 was mobile telephony in the plan of August 2013",
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/chlEn.pdf',
      read: '2026-12-24',
      covers:
        'UPU: "Avenida Palena 1084, Depto. 505, Piso 5", then the seven-digit postcode with the commune or locality, then the region',
    },
    {
      url: 'https://www.omil.municipalidadantofagasta.cl/images/CV%20infograf%C3%ADa.pdf',
      read: '2026-12-24',
      covers:
        "Antofagasta's municipal employment office: a photo isn't required; the header gives the name, RUT, date of birth and contact details",
    },
    {
      url: 'https://www.adecco.com/es-cl/blog/como-hacer-cv-que-funcione',
      read: '2026-12-24',
      covers:
        "Adecco Chile: RUT, date of birth, marital status, children, religion and photo aren't needed unless asked for",
    },
    {
      url: 'https://www.biobiochile.cl/noticias/servicios/explicado/2023/11/29/sin-foto-y-al-grano-5-consejos-para-un-curriculum-ganador.shtml',
      read: '2026-12-24',
      covers: 'BioBioChile: photos are less usual in Chile than elsewhere in Latin America',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Letter_(paper_size)',
      read: '2026-12-24',
      covers: 'Chile among the countries whose usual paper is Letter',
    },
  ],
  verified: false,
};
