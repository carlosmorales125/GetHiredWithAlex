import type { CountryPack } from './schema';

/**
 * The personal questions forms in European Portuguese ask, which Alex leaves to the person: the
 * same in Portugal and the other countries where Portuguese is official outside Brazil (Angola,
 * Mozambique, Cape Verde, Guinea-Bissau, São Tomé and Príncipe, Timor-Leste), whose packs add
 * their own ID numbers. Each pack's sources say why for its country; here, Portugal's Labour Code
 * (art. 17 and 24) and the GDPR (Art. 9). Labels are in pt-PT and English, with the spellings from
 * before the 1990 spelling agreement (`actual`, `electrónico`) that Angolan and Mozambican forms
 * still use. Labels are matched as whole words.
 */
export const PORTUGUESE_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  {
    id: 'date-of-birth',
    labels: {
      'pt-PT': ['Data de nascimento', 'Ano de nascimento', 'Data nascimento'],
      en: ['Date of Birth', 'Birth Date'],
    },
    exact: { en: ['DOB'] },
  },
  {
    // Naturalidade, "natural de": the place of birth.
    id: 'birthplace',
    labels: {
      'pt-PT': [
        'Naturalidade',
        'Natural de',
        'Local de nascimento',
        'Concelho de naturalidade',
        'Freguesia de naturalidade',
        // Angolan and Mozambican forms name the province or municipality of birth.
        'Província de nascimento',
        'Município de nascimento',
        'País de nascimento',
      ],
      en: ['Place of Birth', 'Birthplace', 'Country of birth'],
    },
  },
  {
    id: 'age',
    labels: { 'pt-PT': ['Qual a sua idade', 'A sua idade'], en: ['How old are you'] },
    exact: { 'pt-PT': ['Idade'], en: ['Age'] },
  },
  {
    // The US id, so a US form's "Gender" still fills from the US answers there.
    id: 'gender',
    labels: { 'pt-PT': ['Sexo', 'Género', 'Identidade de género'], en: ['Gender', 'Sex'] },
  },
  {
    // "Tratamento" (Sr., Sra., Exmo., Exma., Dr., Dra.): the gender by another name.
    id: 'salutation',
    labels: {
      'pt-PT': ['Tratamento', 'Forma de tratamento', 'Título de tratamento'],
      en: ['Salutation', 'Form of address'],
    },
    exact: {
      'pt-PT': ['Sr./Sra.', 'Sra./Sr.', 'Exmo./Exma.', 'Exma./Exmo.', 'Senhor/Senhora'],
    },
  },
  {
    // Marital status, children and the household (agregado familiar).
    id: 'marital-status',
    labels: {
      'pt-PT': [
        'Estado civil',
        'Número de filhos',
        'N.º de filhos',
        'Tem filhos',
        'Agregado familiar',
        'Composição do agregado familiar',
        'Situação familiar',
        'Dependentes',
      ],
      en: ['Marital Status', 'Number of Children', 'Household'],
    },
    exact: { 'pt-PT': ['Filhos'] },
  },
  {
    // "Filiação" names both parents on Portuguese forms; it also means a party or union
    // membership, sensitive too.
    id: 'mother',
    labels: {
      'pt-PT': ['Nome da mãe', 'Nome completo da mãe'],
      en: ["Mother's name", 'Mother name'],
    },
    words: { 'pt-PT': [['nome', 'mãe']] },
    exact: { 'pt-PT': ['Filiação'] },
  },
  {
    id: 'father',
    labels: {
      'pt-PT': ['Nome do pai', 'Nome completo do pai'],
      en: ["Father's name", 'Father name'],
    },
    words: { 'pt-PT': [['nome', 'pai']] },
  },
  {
    id: 'citizenship',
    labels: { 'pt-PT': ['Nacionalidade', 'Cidadania'], en: ['Nationality'] },
    exact: { en: ['Citizenship'] },
  },
  {
    // The residence title and visa, which tell the holder's nationality and status. Not
    // "Autorização de trabalho": the work permission question, answered from Your details.
    id: 'residence-permit',
    labels: {
      'pt-PT': [
        'Título de residência',
        'Autorização de residência',
        'Cartão de residência',
        'Visto de residência',
        'Tipo de visto',
        'Visto de trabalho',
        'Manifestação de interesse',
      ],
      en: ['Residence permit', 'Residence card', 'Visa type'],
    },
  },
  {
    // The US id, as above.
    id: 'ethnicity',
    labels: {
      'pt-PT': ['Origem étnica', 'Etnia', 'Raça', 'Origem racial', 'Ascendência'],
      en: ['Ethnicity', 'Ethnic origin', 'Race'],
    },
  },
  {
    id: 'religion',
    labels: {
      'pt-PT': ['Religião', 'Confissão religiosa', 'Crença religiosa', 'Convicções religiosas'],
      en: ['Religion'],
    },
  },
  {
    id: 'politics',
    labels: {
      'pt-PT': [
        'Filiação partidária',
        'Filiação sindical',
        'Filiação política',
        'Partido político',
        'Opinião política',
        'Convicções políticas',
        'Convicções ideológicas',
        'Sindicalizado',
        'Sindicato',
      ],
      en: ['Political opinion', 'Political affiliation', 'Union membership'],
    },
  },
  {
    // The US id, as above. "Grau de incapacidade" is the degree of disability on Portugal's
    // multipurpose disability certificate.
    id: 'disability',
    labels: {
      'pt-PT': [
        'Deficiência',
        'Pessoa com deficiência',
        'Grau de incapacidade',
        'Incapacidade',
        'Atestado multiusos',
        'Tipo de deficiência',
      ],
      en: ['Degree of disability', 'Person with disability'],
    },
  },
  {
    id: 'health',
    labels: {
      'pt-PT': [
        'Estado de saúde',
        'Doença crónica',
        'Doenças crónicas',
        'Problemas de saúde',
        'Gravidez',
        'Está grávida',
        'Grupo sanguíneo',
      ],
      en: ['Health status', 'Medical history', 'Pregnancy'],
    },
    exact: { 'pt-PT': ['Altura', 'Peso'] },
  },
  {
    id: 'sexual-orientation',
    labels: { 'pt-PT': ['Orientação sexual'], en: ['Sexual orientation'] },
  },
  {
    id: 'criminal-record',
    labels: {
      'pt-PT': [
        'Registo criminal',
        'Certificado de registo criminal',
        'Antecedentes criminais',
        'Cadastro criminal',
      ],
      en: ['Criminal record'],
    },
  },
  {
    // Military service, which only men owed in most of these countries.
    id: 'military-service',
    // A resume's "Serviço militar: Exército, 2004–2005" is experience: never taken out.
    formOnly: true,
    labels: {
      'pt-PT': ['Serviço militar', 'Situação militar', 'Cumprimento do serviço militar'],
      en: ['Military service status', 'Military status'],
    },
  },
  {
    id: 'photo',
    labels: {
      'pt-PT': ['Fotografia', 'Fotografia tipo passe', 'Carregar fotografia'],
      en: ['Upload photo'],
    },
    exact: { 'pt-PT': ['Foto'], en: ['Photo', 'Photograph'] },
  },
  {
    id: 'emergency-contact',
    labels: {
      'pt-PT': [
        'Contacto de emergência',
        'Contato de emergência',
        'Pessoa a contactar em caso de emergência',
        'Contacto em caso de urgência',
      ],
      en: ['Emergency Contact'],
    },
  },
];

/**
 * Portugal. Forms are in European Portuguese, sometimes in English.
 *
 * The Labour Code forbids asking a candidate about private life unless strictly necessary and
 * relevant, and about health or pregnancy unless the work requires it (art. 17), and lists the
 * grounds of discrimination: ancestry, age, sex, sexual orientation, gender identity, marital
 * status, family situation, economic situation, education, social origin, genetic heritage,
 * reduced work capacity, disability, chronic illness, nationality, ethnic origin or race, territory
 * of origin, language, religion, political or ideological beliefs and union membership (art. 24).
 * The GDPR (Art. 9) lists the special categories. By Alex's own rule for every country all ID
 * numbers and bank details, and the questions in `PORTUGUESE_FORM_QUESTIONS`, are left to the
 * person.
 *
 * The NIF (número de contribuinte) is nine digits, the last a check digit (guards/
 * private-details.ts); the Cartão de Cidadão's document number is the civil ID number, its check
 * digit, a two-character version and a check digit ("00000000 0 ZZ4"), by AMA's published check.
 *
 * The address is written street, door number (n.º de porta) and floor (andar), then a postal code
 * "1000-001" and the town (UPU, for CTT). The postal address names no district, but application
 * forms often ask it ("Distrito"): Your details asks it as the region.
 */
export const PT_PACK: CountryPack = {
  code: 'PT',
  languages: ['pt-PT'],
  formLanguages: ['pt-PT', 'en'],
  idFields: [
    {
      id: 'nif',
      labels: {
        'pt-PT': [
          'NIF',
          'Número de contribuinte',
          'N.º de contribuinte',
          'Nº de contribuinte',
          'Nº contribuinte',
          'Contribuinte n.º',
          'Número de identificação fiscal',
          'Número fiscal',
        ],
        en: ['NIF', 'Portuguese tax number', 'Taxpayer number', 'Tax identification number'],
      },
      exact: { 'pt-PT': ['Contribuinte'] },
    },
    {
      // The Cartão de Cidadão and the old Bilhete de Identidade: the civil ID number. Bare "CC"
      // and "BI" only as the whole label (Business Intelligence, carbon copy).
      id: 'citizen-card',
      labels: {
        'pt-PT': [
          'Cartão de Cidadão',
          'Número do Cartão de Cidadão',
          'N.º do Cartão de Cidadão',
          'Nº do CC',
          'N.º do CC',
          'Número do CC',
          'Bilhete de Identidade',
          'N.º do BI',
          'Nº do BI',
          'Número do BI',
          'Número de identificação civil',
          'Documento de identificação',
          'N.º do documento de identificação',
          'Número do documento de identificação',
        ],
        en: ['Citizen card number', 'Citizen Card', 'ID card number', 'Identity card number'],
      },
      exact: { 'pt-PT': ['CC', 'BI', 'CC/BI', 'BI/CC'] },
    },
    {
      id: 'niss',
      labels: {
        'pt-PT': [
          'NISS',
          'Número de Segurança Social',
          'N.º de Segurança Social',
          'Nº de Segurança Social',
          'Número de identificação de Segurança Social',
        ],
        en: ['NISS', 'Social security number'],
      },
    },
    {
      // The SNS (National Health Service) user number.
      id: 'utente',
      labels: {
        'pt-PT': [
          'Número de utente',
          'N.º de utente',
          'Nº de utente',
          'Utente do SNS',
          'Número de utente do SNS',
          'Número do SNS',
        ],
        en: ['SNS number', 'National Health Service number'],
      },
    },
    {
      // Bare only as the whole label: "Possui passaporte válido?" is a yes or no question.
      id: 'passport',
      labels: {
        'pt-PT': ['Número do passaporte', 'N.º do passaporte', 'Nº do passaporte'],
        en: ['Passport number'],
      },
      exact: { 'pt-PT': ['Passaporte'] },
    },
    {
      // The number only: "Possui carta de condução?" and its categories are asked.
      id: 'driving-licence',
      labels: {
        'pt-PT': [
          'N.º da carta de condução',
          'Nº da carta de condução',
          'Número da carta de condução',
          'Número da licença de condução',
        ],
        en: ['Driving licence number', 'Driver license number', "Driver's license number"],
      },
    },
    {
      // Payment details (rule 4g). NIB: the old national bank account number.
      id: 'bank-account',
      labels: {
        'pt-PT': [
          'IBAN',
          'NIB',
          'BIC',
          'SWIFT',
          'Número de conta',
          'Conta bancária',
          'Dados bancários',
          'Coordenadas bancárias',
        ],
        en: ['IBAN', 'BIC', 'Bank account', 'Bank details', 'Account number'],
      },
    },
  ],
  sensitiveQuestions: PORTUGUESE_FORM_QUESTIONS,
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: true, registered: false },
  usEqualOpportunity: false,
  // Europass in Portuguese says to add a suitable photo. No reputable source was found on the date
  // of birth (IEFP and Europass say nothing; the Labour Code lists age as a ground of
  // discrimination), so it stays 'avoid'.
  resume: { photo: 'common', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://www.pgdlisboa.pt/leis/lei_mostra_articulado.php?nid=1047&tabela=leis&so_miolo=',
      read: '2026-12-19',
      covers:
        'Código do Trabalho art. 17 (no questions to a candidate about private life, health or pregnancy unless strictly needed), art. 19 (medical tests) and art. 24 (equal access to employment: ancestry, age, sex, sexual orientation, gender identity, marital status, family situation, nationality, ethnic origin or race, religion, political or ideological beliefs, union membership, disability, chronic illness)',
    },
    {
      url: 'https://dsgvo-gesetz.de/art-9-dsgvo/',
      read: '2026-12-19',
      covers:
        'GDPR Art. 9(1): racial or ethnic origin, political opinions, religious or philosophical beliefs, union membership, health and sex life are special categories',
    },
    {
      url: 'https://info.portaldasfinancas.gov.pt/pt/destaques/Paginas/Atribuicao_Nova_Gama_de_NIF_a_Pessoas_Singulares.aspx',
      read: '2026-12-19',
      covers:
        'Autoridade Tributária: the NIF has nine digits, the first eight sequential and the ninth a check digit; individuals in range 2, and range 3 since 2019',
    },
    {
      url: 'https://raw.githubusercontent.com/arthurdejong/python-stdnum/master/stdnum/pt/nif.py',
      read: '2026-12-19',
      covers:
        "python-stdnum pt.nif: the NIF's check digit, the first eight digits weighed 9 to 2, 11 less the sum modulo 11, 10 and 11 written 0 (the AT doesn't publish it)",
    },
    {
      url: 'https://web.archive.org/web/20220319162219/https://www.autenticacao.gov.pt/documents/20126/115760/Valida%C3%A7%C3%A3o+de+N%C3%BAmero+de+Documento+do+Cart%C3%A3o+de+Cidad%C3%A3o.pdf/bdc4eb37-7316-3ff4-164a-f869382b7053',
      read: '2026-12-19',
      covers:
        "AMA, 'Validação de Número de Documento do Cartão de Cidadão' v1.0 (26 January 2009, archived copy; the cited address returns 404): DDDDDDDD C AAT, the civil ID number, its check digit, a version (A to Z, 0 to 9) and a check digit; letters as 10 to 35, every second value from the right doubled (less 9 from 10 up), the sum modulo 10 is 0; example 00000000 0 ZZ4",
    },
    {
      url: 'https://europass.europa.eu/pt/create-europass-cv',
      read: '2026-12-19',
      covers: "Europass in Portuguese: 'acrescente uma fotografia sua que seja adequada'",
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/prtEn.pdf',
      read: '2026-12-19',
      covers:
        "UPU, Portugal (CTT, 10/2024): the street with the door number and floor on one line ('R. LEAL DA CÂMARA 31 RC ESQ'), then the postcode of seven digits with a dash after the fourth and the locality ('2725-079 MEM MARTINS'); no district line",
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Portugal',
      read: '2026-12-19',
      covers:
        "Portugal's numbers: nine digits, no trunk prefix; landlines start 2 (Lisbon 21), mobiles 91, 92, 93 and 96; +351",
    },
  ],
  verified: false,
};
