import { joinLabels, SPANISH_FORM_QUESTIONS } from './es-questions';
import type { CountryPack } from './schema';

/**
 * Spain (España). "ES" here is the country; `es` is also the language's code, whose shared
 * questions are in `es-questions.ts`.
 *
 * Forms are in Spanish and English. Catalan, Galician and Basque are official in parts of Spain,
 * but they are no form languages of Alex's: no checked field labels or submit words, so on such a
 * form Alex fills less and asks more, and stops on a button it can't read.
 *
 * The Workers' Statute (art. 4.2 c) and 17.1) bars discrimination in access to employment by
 * marital status, age, racial or ethnic origin, social condition, religion or beliefs, political
 * ideas, sexual orientation and identity, union membership, language, disability and sex. Law
 * 15/2022 adds illness, serological status, genetic predisposition and socioeconomic situation, and
 * says an employer may not ask about an applicant's health (art. 9.5). The data protection law
 * (LOPDGDD, art. 9.1) doesn't let consent alone allow data that identify ideology, union
 * membership, religion, sexual orientation, beliefs or racial or ethnic origin. So
 * `SPANISH_FORM_QUESTIONS` and the ones added below are left to the person.
 *
 * ID numbers (guards/private-details.ts):
 * - the DNI (eight digits and a letter, also the NIF of a Spaniard and the number of the driving
 *   licence), the NIE (X, Y or Z, seven digits and a letter) and the K, L and M NIFs: the letter is
 *   the number modulo 23 in "TRWAGMYFPDXBNJZSQVHLCKE". Refused anywhere when the letter is right;
 *   next to their names whatever they hold;
 * - the Social Security number (NUSS, NAF): province, eight digits and two check digits, the ten
 *   before them modulo 97. Two sites describe the check; no official text of it was found, so it is
 *   unverified. Refused by it, whole or as 28/12345678/40, and next to its name whatever it holds;
 * - the old account number (CCC, twenty digits with two mod-11 check digits) and the IBAN;
 * - the passport, only next to its name. Its shape (three letters and six digits) and the driving
 *   licence's number being the DNI's were read only in search results: unverified.
 *
 * Phones (guards/private-details.ts): nine digits, no trunk prefix, +34; mobiles 6 and 7,
 * landlines 8 and 9.
 *
 * The address: "Calle Huertas 18, 4º, C", the number after the street, then the floor and door.
 */
export const ES_PACK: CountryPack = {
  code: 'ES',
  languages: ['es'],
  formLanguages: ['es', 'en'],
  idFields: [
    {
      // "NIE" only as the whole label or in one of these: "nie" is German for "never".
      id: 'dni',
      labels: {
        es: [
          'DNI',
          'Documento Nacional de Identidad',
          'Número de identidad de extranjero',
          'Número de identificación de extranjero',
          'Número de NIE',
          'N.º de NIE',
          'NIE o pasaporte',
          'NIE/Pasaporte',
          'Pasaporte/NIE',
          'NIF/NIE',
          'Tu NIE',
          'Su NIE',
        ],
        en: ['DNI', 'NIE number', 'Spanish ID number', 'Foreigner identity number'],
      },
      exact: { es: ['NIE'], en: ['NIE'] },
    },
    {
      id: 'nif',
      labels: {
        es: ['NIF', 'Número de Identificación Fiscal'],
        en: ['NIF', 'Tax identification number'],
      },
    },
    {
      // "NAF" only as the whole label.
      id: 'nuss',
      labels: {
        es: [
          'NUSS',
          'Número de Seguridad Social',
          'Número de la Seguridad Social',
          'N.º de la Seguridad Social',
          'N.º de Seguridad Social',
          'N.º Seguridad Social',
          'Número de afiliación a la Seguridad Social',
          'N.º de afiliación a la Seguridad Social',
          'Número de afiliación',
        ],
        en: ['NUSS', 'Spanish Social Security number'],
      },
      exact: { es: ['NAF', 'Seguridad Social'] },
    },
    {
      // Bare only as the whole label: "¿Tiene pasaporte?" is a yes or no question.
      id: 'passport',
      labels: {
        es: ['Número de pasaporte', 'N.º de pasaporte', 'Número del pasaporte'],
        en: ['Passport number'],
      },
      exact: { es: ['Pasaporte'] },
    },
    {
      // The number only: "¿Tienes carné de conducir?" is asked.
      id: 'driving-licence',
      labels: {
        es: [
          'Número del permiso de conducir',
          'Número de permiso de conducir',
          'Número del carné de conducir',
          'Número de carné de conducir',
          'Número del carnet de conducir',
          'Número de carnet de conducir',
        ],
        en: ['Driving licence number', "Driver's license number"],
      },
    },
    {
      // Payment details (rule 4g).
      id: 'bank-account',
      labels: {
        es: [
          'IBAN',
          'Número de cuenta',
          'Cuenta bancaria',
          'Código cuenta cliente',
          'Datos bancarios',
        ],
        en: ['IBAN', 'Bank account', 'Bank details', 'Account number'],
      },
      exact: { es: ['Cuenta corriente', 'CCC'] },
    },
  ],
  sensitiveQuestions: joinLabels(SPANISH_FORM_QUESTIONS, [
    {
      // The foreigner's card (TIE) and the residence authorization, which tell the holder's status.
      id: 'residence-permit',
      labels: {
        es: ['Autorización de residencia', 'Tarjeta de identidad de extranjero'],
        en: ['Foreigner identity card'],
      },
      exact: { es: ['TIE'] },
    },
    { id: 'marital-status', labels: { es: ['Familia numerosa', 'Hijos a cargo'] } },
    {
      // Law 15/2022, art. 2.1 and 9.5.
      id: 'health',
      labels: { es: ['Condiciones de salud', 'Padeces alguna enfermedad'] },
    },
    {
      // LOPDGDD, art. 9.1.
      id: 'politics',
      labels: { es: ['Ideología', 'Afiliado a un sindicato', 'Ideas políticas'] },
    },
  ]),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: true, registered: false },
  usEqualOpportunity: false,
  // The photo is still usual. Sources disagree on the date of birth (UCM's 2013 guide gives it,
  // unless the age doesn't fit; Jobseeker says to leave it out), so 'avoid'.
  resume: { photo: 'common', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430',
      read: '2026-12-24',
      covers:
        "Estatuto de los Trabajadores (Real Decreto Legislativo 2/2015): art. 4.2 c) no direct or indirect discrimination for employment by marital status, age, racial or ethnic origin, social condition, religion or beliefs, political ideas, sexual orientation or identity, union membership, language, disability or sex; art. 4.2 e) privacy; art. 17.1 such decisions of the employer's are void",
    },
    {
      url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2022-11589',
      read: '2026-12-24',
      covers:
        'Ley 15/2022 for equal treatment: the grounds in art. 2.1 (birth, racial or ethnic origin, sex, religion, conviction, age, disability, sexual orientation or identity, gender expression, illness, serological status, genetic predisposition, language, socioeconomic situation), and art. 9.5: an employer may not ask about the health of an applicant',
    },
    {
      url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2018-16673',
      read: '2026-12-24',
      covers:
        'Ley Orgánica 3/2018 (LOPDGDD), art. 9.1: under Article 9 GDPR consent alone does not allow processing whose main purpose is to identify ideology, union membership, religion, sexual orientation, beliefs or racial or ethnic origin',
    },
    {
      url: 'https://es.wikipedia.org/wiki/N%C3%BAmero_de_identificaci%C3%B3n_fiscal',
      read: '2026-12-24',
      covers:
        "The DNI's control letter (the number modulo 23 in TRWAGMYFPDXBNJZSQVHLCKE), the NIE (X, Y, Z read as 0, 1, 2), and the K, L and M NIFs",
    },
    {
      url: 'https://raw.githubusercontent.com/arthurdejong/python-stdnum/master/stdnum/es/dni.py',
      read: '2026-12-24',
      covers:
        "python-stdnum's DNI check, the same letters, with a valid example (its nie.py, nif.py and ccc.py: the NIE, the K, L and M NIFs over seven digits, and the account number's two mod-11 check digits)",
    },
    {
      url: 'https://intervia.com/doc/validar-numeros-de-la-seguridad-social/',
      read: '2026-12-24',
      covers:
        'The Social Security number: province (2), number (8) and control (2), the ten digits modulo 97, and for a number under 10,000,000 the province times 10,000,000 plus the number; example 28/12345678/40. A software company, not the Social Security: unverified',
    },
    {
      url: 'https://www.letranif.com/formula-para-calcular-nuss-naf/',
      read: '2026-12-24',
      covers: 'The same Social Security check and example, from a second site',
    },
    {
      url: 'https://learn.microsoft.com/en-gb/Purview/sit-defn-spain-social-security-number',
      read: '2026-12-24',
      covers:
        "The Social Security number's shape: two digits, seven or eight digits and two digits, with optional slashes, and that it has a checksum",
    },
    {
      url: 'https://es.wikipedia.org/wiki/C%C3%B3digo_cuenta_cliente',
      read: '2026-12-24',
      covers:
        'The CCC account number: bank (4), office (4), two check digits, account (10); weights 1, 2, 4, 8, 5, 10, 9, 7, 3, 6, modulo 11',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Spain',
      read: '2026-12-24',
      covers:
        "Spain's numbers: nine digits, +34, no trunk prefix; mobiles 6 and 7, landlines 8 and 9",
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/espEn.pdf',
      read: '2026-12-24',
      covers:
        'Spanish addresses: the number follows the street ("Calle Huertas 18, 4º, C"), staircase, floor and door after a comma, a five-digit postcode before the town, and the province',
    },
    {
      url: 'https://www.jobseeker.com/es/curriculum-vitae/articulos/foto-curriculum',
      read: '2026-12-24',
      covers: 'A photo on the CV is still very usual in Spain',
    },
    {
      url: 'https://www.ucm.es/data/cont/docs/541-2013-10-16-I%2010%20curriculum%20vitae.pdf',
      read: '2026-12-24',
      covers:
        "Universidad Complutense de Madrid's 2013 CV guide: a passport-size photo is recommended; the date of birth is given, or left out when the age does not fit the post",
    },
    {
      url: 'https://en.wikipedia.org/wiki/Letter_(paper_size)',
      read: '2026-12-24',
      covers: 'Letter is the paper of North America and parts of Latin America; others use A4',
    },
  ],
  verified: false,
};
