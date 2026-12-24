import { joinLabels, SPANISH_FORM_QUESTIONS } from './es-questions';
import type { CountryPack } from './schema';

/**
 * Mexico (México). Forms are in Spanish and English.
 *
 * The Federal Labour Law (art. 3 and 133 I) bars conditions of employment that discriminate, and
 * refusing a worker, by ethnic or national origin, gender, age, disability, social condition,
 * health, religion, opinions, sexual preferences or marital status. The federal law against
 * discrimination (LFPED, art. 1 III and 9 III) adds skin colour, appearance, pregnancy, language,
 * migration status, politics, family situation and criminal record, and bars restricting access to
 * employment by them. The personal data law of 20 March 2025 (LFPDPPP) calls ethnic origin,
 * health, genetic data, religious and moral beliefs, political opinions and sexual preference
 * sensitive. The printed "solicitud de empleo" still asks many of these, so
 * `SPANISH_FORM_QUESTIONS` and the ones added below are left to the person.
 *
 * ID numbers (guards/private-details.ts):
 * - the CURP (eighteen characters): refused by its shape anywhere, with a calendar date in it;
 * - the RFC of a person (four letters, the birth date YYMMDD and a three-character homoclave):
 *   refused by its shape anywhere; without the homoclave only next to its name. Its check digit is
 *   wrong in some issued numbers (python-stdnum), so it isn't used. A company's (three letters) is
 *   no person's;
 * - the voter's key (clave de elector, eighteen characters): refused by its shape anywhere;
 * - the Social Security number (NSS, eleven digits), only next to its name: sites agree on a
 *   Luhn check, but the IMSS doesn't publish it, and one in ten eleven-digit phones (a US one
 *   with its 1) would pass it;
 * - the CLABE (eighteen digits), by its check digit; card numbers already are, in every country;
 * - the passport, military card (cartilla) and driving licence numbers, only next to their names:
 *   no source on their shapes was found. The INE credential's other numbers (CIC, OCR) too.
 *
 * Phones (guards/private-details.ts): ten digits, +52, with the 1 once written after it for
 * mobiles, and the old 01, 044 and 045 at home.
 *
 * The address: "Urión 30", the colonia, and the postcode before the town. The bundled layout asks
 * the colonia as the neighborhood. "Municipio" and "Alcaldía" are asked, never filled with the
 * city: their names often differ (Cancún is in the municipio of Benito Juárez).
 */
export const MX_PACK: CountryPack = {
  code: 'MX',
  languages: ['es'],
  formLanguages: ['es', 'en'],
  idFields: [
    {
      id: 'curp',
      labels: {
        es: ['CURP', 'Clave Única de Registro de Población'],
        en: ['CURP', 'Unique Population Registry Code'],
      },
    },
    {
      // Bare "RFC" only as the whole label: "Have you written an RFC?" is an engineer's question.
      id: 'rfc',
      labels: {
        es: [
          'Registro Federal de Contribuyentes',
          'RFC con homoclave',
          'Número de RFC',
          'Clave del RFC',
          'Tu RFC',
          'Su RFC',
          'CURP/RFC',
          'RFC/CURP',
        ],
        en: ['RFC number', 'Mexican tax ID'],
      },
      exact: { es: ['RFC'], en: ['RFC'] },
    },
    {
      // Bare "NSS" and "IMSS" only as the whole label.
      id: 'nss',
      labels: {
        es: [
          'Número de Seguridad Social',
          'Número de Seguro Social',
          'Número del Seguro Social',
          'Número de IMSS',
          'Número del IMSS',
          'Número de afiliación al IMSS',
          'Número de NSS',
          'Tu NSS',
          'Su NSS',
        ],
        en: ['NSS number', 'IMSS number', 'Mexican Social Security number'],
      },
      exact: { es: ['NSS', 'IMSS', 'Seguro Social'], en: ['NSS'] },
    },
    {
      // Bare "INE" only as the whole label.
      id: 'ine',
      labels: {
        es: [
          'Clave de elector',
          'Credencial de elector',
          'Credencial para votar',
          'Número de INE',
          'Número del INE',
          'Folio del INE',
          'Folio de INE',
          'Credencial INE',
          'INE/IFE',
          'IFE/INE',
        ],
        en: ['Voter ID', "Voter's key", 'INE number'],
      },
      exact: { es: ['INE', 'IFE'], en: ['INE'] },
    },
    {
      // The military service card and its number; whether the service was done is a sensitive
      // question below.
      id: 'cartilla-militar',
      labels: {
        es: [
          'Número de cartilla',
          'Número de la cartilla',
          'Número de cartilla militar',
          'Matrícula de la cartilla',
          'Matrícula del servicio militar',
        ],
        en: ['Military service card number'],
      },
      exact: {
        es: [
          'Cartilla',
          'Cartilla militar',
          'Cartilla del Servicio Militar',
          'Cartilla del Servicio Militar Nacional',
          'Cartilla SMN',
        ],
      },
    },
    {
      // Bare only as the whole label: "¿Tiene pasaporte?" is a yes or no question.
      id: 'passport',
      labels: {
        es: ['Número de pasaporte', 'N.º de pasaporte', 'No. de pasaporte'],
        en: ['Passport number'],
      },
      exact: { es: ['Pasaporte'] },
    },
    {
      // The number only: "¿Cuenta con licencia de manejo?" is asked.
      id: 'driving-licence',
      labels: {
        es: [
          'Número de licencia de manejo',
          'Número de licencia de conducir',
          'No. de licencia de manejo',
          'No. de licencia de conducir',
          'Folio de licencia de manejo',
        ],
        en: ["Driver's license number", 'Driving licence number'],
      },
    },
    {
      // Payment details (rule 4g).
      id: 'bank-account',
      labels: {
        es: [
          'CLABE',
          'Clave Bancaria Estandarizada',
          'Número de cuenta',
          'Cuenta bancaria',
          'Datos bancarios',
          'Número de tarjeta',
        ],
        en: ['CLABE', 'Bank account', 'Bank details', 'Account number', 'Card number'],
      },
    },
  ],
  sensitiveQuestions: joinLabels(SPANISH_FORM_QUESTIONS, [
    {
      id: 'birthplace',
      labels: {
        es: [
          'Estado de nacimiento',
          'Entidad de nacimiento',
          'Entidad federativa de nacimiento',
          'Municipio de nacimiento',
          'Acta de nacimiento',
        ],
        en: ['State of birth', 'Birth certificate'],
      },
    },
    {
      id: 'marital-status',
      labels: {
        es: [
          'Dependientes económicos',
          'Número de dependientes',
          'Personas que dependen de',
          'Con quién vive',
          'Régimen matrimonial',
        ],
        en: ['Number of dependents'],
      },
      exact: { es: ['Vive con', 'Dependientes'] },
    },
    {
      // The migration status and its papers.
      id: 'residence-permit',
      labels: {
        es: ['Condición migratoria', 'Condición de estancia', 'Forma migratoria'],
        en: ['Migration status'],
      },
    },
    {
      // The US id, as in the shared list.
      id: 'ethnicity',
      labels: {
        es: ['Se considera indígena', 'Pueblo indígena', 'Comunidad indígena', 'Color de piel'],
        en: ['Skin colour'],
      },
    },
    {
      id: 'health',
      labels: {
        es: [
          'Padece alguna enfermedad',
          'Condiciones de salud',
          'Tipo de sangre',
          'Está embarazada',
        ],
        en: ['Blood type'],
      },
    },
    { id: 'sexual-orientation', labels: { es: ['Preferencia sexual', 'Preferencias sexuales'] } },
    { id: 'criminal-record', labels: { es: ['Carta de no antecedentes penales'] } },
    {
      // Only men owe it, and the card is asked of them.
      id: 'military-service',
      formOnly: true,
      labels: { es: ['Cartilla militar liberada', 'Cartilla liberada'] },
    },
  ]),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: true, registered: false },
  usEqualOpportunity: false,
  // The solicitud de empleo asks for a photo and the age; a CV leaves them out (sources below).
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'Letter' },
  sources: [
    {
      url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LFT.pdf',
      read: '2026-12-24',
      covers:
        'Ley Federal del Trabajo: art. 3 (no conditions that discriminate by ethnic or national origin, gender, age, disability, social condition, health, religion, migration condition, opinions, sexual preferences or marital status) and art. 133 I (employers may not refuse workers for them)',
    },
    {
      url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPED.pdf',
      read: '2026-12-24',
      covers:
        'Ley Federal para Prevenir y Eliminar la Discriminación: art. 1 III (the grounds, with skin colour, appearance, pregnancy, politics, family situation and criminal record) and art. 9 III (restricting access to employment is discrimination)',
    },
    {
      url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPDPPP.pdf',
      read: '2026-12-24',
      covers:
        'Ley Federal de Protección de Datos Personales en Posesión de los Particulares, the new law of 20 March 2025 (last reform 14 November 2025): sensitive data are ethnic origin, health, genetic data, religious, philosophical and moral beliefs, political opinions and sexual preference',
    },
    {
      url: 'https://es.wikipedia.org/wiki/Clave_%C3%9Anica_de_Registro_de_Poblaci%C3%B3n',
      read: '2026-12-24',
      covers:
        "The CURP's eighteen characters: four letters, the birth date YYMMDD, sex (H, M or X), the state, three consonants, a digit or letter for homonyms and a check digit",
    },
    {
      url: 'https://dof.gob.mx/nota_detalle_popup.php?codigo=5526717',
      read: '2026-12-24',
      covers:
        'The official instructions for the CURP (Diario Oficial): made from the name, sex and date and place of birth; character 17 tells homonyms apart and 18 is a check digit',
    },
    {
      url: 'https://raw.githubusercontent.com/arthurdejong/python-stdnum/master/stdnum/mx/rfc.py',
      read: '2026-12-24',
      covers:
        "The RFC: a person's is four letters, a date YYMMDD and a three-character homoclave, a company's has three letters; the check digit is wrong in about 1.5% of numbers (its curp.py: the CURP's shape)",
    },
    {
      url: 'https://learn.sayari.com/?p=1131',
      read: '2026-12-24',
      covers:
        'The clave de elector: six letters, the birth date YYMMDD, a two-digit state, H or M and three digits, with an example (La Razón, read the same day, gives the same parts)',
    },
    {
      url: 'https://es.wikipedia.org/wiki/CLABE',
      read: '2026-12-24',
      covers:
        'The CLABE: bank (3), branch (3), account (11) and a check digit, weights 3, 7, 1, the last digit of each product; example 032180000118359719',
    },
    {
      url: 'https://www.numerosegurosocial.com.mx/validar-nss',
      read: '2026-12-24',
      covers:
        "The NSS's last digit as a Luhn check, on a site that is not the IMSS's (asesordenomina.com gives the same): unverified and not used",
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Mexico',
      read: '2026-12-24',
      covers:
        "Mexico's numbers: ten digits, +52; the 1 after 52 for mobiles and the prefixes 01, 044 and 045 are no longer used since August 2019",
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/mexEn.pdf',
      read: '2026-12-24',
      covers:
        'Mexican addresses: the number after the street ("Urión 30"), the colonia, a five-digit postcode before the town and the state\'s abbreviation',
    },
    {
      url: 'https://novoresume.com/es/recursos/solicitud-de-empleo',
      read: '2026-12-24',
      covers:
        'The printed "solicitud de empleo" and its fields: birth date and place, nationality, age, sex, marital status, dependants, calle y número, colonia, municipio o alcaldía, CURP, RFC con homoclave, NSS, licencia, cartilla, health, and a photo only if asked; the CURP, RFC, NSS, marital status and age do not go in a CV',
    },
    {
      url: 'https://expansion.mx/carrera/2024/11/08/datos-pueden-solicitar-ingresar-trabajo',
      read: '2026-12-24',
      covers:
        'What Mexican employers ask for: birth certificate, voter ID, CURP, Social Security number and RFC, and less often a photo, the military card, a medical certificate, licence and passport',
    },
    {
      url: 'https://www.jobseeker.com/es/curriculum-vitae/articulos/curriculum-mexicano',
      read: '2026-12-24',
      covers:
        'Mexican CVs: photos are less usual and may not be asked for in the public sector; personal data are kept to name, email, phone and address',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Letter_(paper_size)',
      read: '2026-12-24',
      covers: 'Mexico is among the countries where Letter is the usual paper',
    },
  ],
  verified: false,
};
