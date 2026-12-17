import type { CountryPack } from './schema';

/**
 * Brazil. Forms are in Portuguese, sometimes in English. Labels are matched as whole words. A
 * bare word an ordinary question also uses counts only as the whole label: "CNH" alone asks for
 * the licence number, "Possui CNH?" and "Categoria da CNH" ask what the person holds, which Alex
 * answers. Sensitive questions follow LGPD art. 5 II (racial or ethnic origin, religion, health,
 * sex life), plus the questions Brazilian forms ask about family and birth; the spec leaves all
 * of them to the person.
 */
export const BR_PACK: CountryPack = {
  code: 'BR',
  languages: ['pt-BR'],
  formLanguages: ['pt-BR', 'en'],
  idFields: [
    {
      id: 'cpf',
      labels: {
        'pt-BR': ['CPF', 'Número do CPF', 'Nº do CPF', 'Cadastro de Pessoas Físicas'],
        en: ['CPF', 'CPF number', 'Brazilian taxpayer ID'],
      },
    },
    {
      id: 'rg',
      labels: {
        'pt-BR': ['RG', 'Número do RG', 'Nº do RG', 'Registro Geral', 'Carteira de identidade'],
        en: ['RG', 'RG number', 'Brazilian identity card number'],
      },
    },
    {
      // One number under four names (Caixa): PIS for private employment, PASEP for public
      // servants, NIS for social programs, NIT for the self-employed. Never a bare "NIT": on an
      // Indian resume it is a National Institute of Technology ("IIT/NIT: B.Tech").
      id: 'pis',
      labels: {
        'pt-BR': [
          'PIS',
          'PIS/PASEP',
          'PASEP',
          'NIS',
          'Número do PIS',
          'Número do NIS',
          'Número do NIT',
          'PIS/PASEP/NIT',
        ],
        en: ['PIS number', 'PIS/PASEP number', 'NIS number'],
      },
    },
    {
      // The CTPS Digital's number is the CPF (gov.br); an older paper card has its own number
      // and série.
      id: 'ctps',
      labels: {
        'pt-BR': [
          'CTPS',
          'Número da CTPS',
          'Série da CTPS',
          'Carteira de Trabalho e Previdência Social',
          'Número da carteira de trabalho',
        ],
        en: ['CTPS', 'CTPS number', 'Work card number'],
      },
    },
    {
      id: 'voter',
      labels: {
        'pt-BR': ['Título de eleitor', 'Número do título de eleitor'],
        en: ['Voter registration number', 'Voter ID number'],
      },
    },
    {
      id: 'driving-licence',
      // Number forms only, and a bare "CNH" as the whole label: "Possui CNH?" and "Categoria da
      // CNH" are questions Alex answers.
      labels: {
        'pt-BR': [
          'Número da CNH',
          'Nº da CNH',
          'Registro da CNH',
          'Número de registro da CNH',
          'Número da carteira de motorista',
        ],
        en: ['CNH number', "Driver's license number"],
      },
      exact: { 'pt-BR': ['CNH'], en: ['CNH'] },
    },
    {
      id: 'reservist',
      labels: {
        'pt-BR': ['Certificado de reservista', 'Número do certificado de reservista'],
        en: ['Military reservist certificate', 'Reservist certificate number'],
      },
    },
    {
      id: 'passport',
      // Bare only as the whole label: "Possui passaporte válido?" is a yes or no question.
      labels: {
        'pt-BR': ['Número do passaporte', 'Nº do passaporte'],
        en: ['Passport number'],
      },
      exact: { 'pt-BR': ['Passaporte'] },
    },
  ],
  sensitiveQuestions: [
    {
      // IBGE's cor ou raça: branca, preta, amarela, parda, indígena, by self-declaration. The
      // id is the US one, so a US form's "Race/Ethnicity" still fills from the US answers.
      id: 'race',
      labels: {
        'pt-BR': [
          'Cor/raça',
          'Raça/cor',
          'Cor ou raça',
          'Raça ou cor',
          'Raça',
          'Etnia',
          'Raça/etnia',
          'Cor da pele',
          'Autodeclaração racial',
        ],
        en: ['Race/color', 'Color/race', 'Skin color'],
      },
    },
    {
      // Lei 8.213/1991 art. 93's quota; a health detail under LGPD art. 5 II. The US id, as above.
      id: 'disability',
      labels: {
        'pt-BR': [
          'PcD',
          'Pessoa com deficiência',
          'Pessoas com deficiência',
          'Laudo PcD',
          'Deficiência',
          'Tipo de deficiência',
          'Possui deficiência',
        ],
        en: ['Person with disability', 'Person with a disability', 'PwD'],
      },
    },
    {
      // Decreto 8.727/2016: the name a travesti or transgender person is known by. Never filled
      // from the preferred name.
      id: 'social-name',
      labels: {
        'pt-BR': ['Nome social'],
        en: ['Social name'],
      },
    },
    {
      id: 'mother',
      labels: {
        'pt-BR': ['Nome da mãe', 'Nome completo da mãe'],
        en: ["Mother's name", 'Mother name'],
      },
      words: { 'pt-BR': [['nome', 'mãe']] },
      // "Filiação" lists both parents on Brazilian forms; it also means a party or union
      // membership, which LGPD art. 5 II counts as sensitive too.
      exact: { 'pt-BR': ['Filiação'] },
    },
    {
      id: 'father',
      labels: {
        'pt-BR': ['Nome do pai', 'Nome completo do pai'],
        en: ["Father's name", 'Father name'],
      },
      words: { 'pt-BR': [['nome', 'pai']] },
    },
    {
      id: 'marital-status',
      labels: {
        'pt-BR': ['Estado civil'],
        en: ['Marital status'],
      },
    },
    {
      id: 'date-of-birth',
      labels: {
        'pt-BR': ['Data de nascimento'],
        en: ['Date of birth', 'Birth date'],
      },
    },
    {
      // Naturalidade: the city of birth (InfoJobs lists it with the registration data).
      id: 'birthplace',
      labels: {
        'pt-BR': ['Naturalidade', 'Local de nascimento', 'Cidade de nascimento'],
        en: ['Place of birth', 'Birthplace'],
      },
    },
    {
      id: 'nationality',
      labels: {
        'pt-BR': ['Nacionalidade'],
        en: ['Nationality'],
      },
    },
    {
      id: 'religion',
      labels: {
        'pt-BR': ['Religião', 'Crença religiosa'],
        en: ['Religion'],
      },
    },
    {
      // Political opinion and union or party membership (LGPD art. 5 II). The id is Japan's,
      // whose English "Political party" counts too.
      id: 'politics',
      labels: {
        'pt-BR': [
          'Filiação sindical',
          'Filiação partidária',
          'Filiação política',
          'Partido político',
          'Opinião política',
          'Sindicalizado',
        ],
        en: ['Political opinion', 'Political affiliation', 'Union membership'],
      },
    },
    {
      // Gupy and InfoJobs ask for gender identity as optional diversity data. The US id, as above.
      id: 'gender',
      labels: {
        'pt-BR': ['Gênero', 'Sexo', 'Identidade de gênero'],
        en: ['Gender', 'Sex', 'Gender identity'],
      },
    },
    {
      // Sex life under LGPD art. 5 II; Gupy and InfoJobs ask it as optional diversity data.
      id: 'sexual-orientation',
      labels: {
        'pt-BR': ['Orientação sexual'],
        en: ['Sexual orientation'],
      },
    },
  ],
  familyFirstLanguages: [],
  nameReading: false,
  // Forms ask for the número and the complemento apart from the logradouro.
  address: { splitNumber: true, registered: false },
  usEqualOpportunity: false,
  // Minas Gerais' internship guide: no photo unless the posting asks for one, and "Data de
  // nascimento ou idade" among the details to give; Robert Half: a photo isn't needed in Brazil.
  // Vagas.com: no single rule, and a photo may reveal racial origin (LGPD), so avoid it. Paper is
  // A4 (ABNT NBR 14724).
  resume: { photo: 'avoid', dateOfBirth: 'common', pageSize: 'A4' },
  sources: [
    {
      url: 'https://www.gov.br/receitafederal/pt-br/assuntos/meu-cpf',
      read: '2026-12-17',
      covers:
        'Receita Federal: the CPF as the person\'s identity ("Seu CPF é a sua identidade!"), with name, birth date and address on record; eleven digits from search results',
    },
    {
      url: 'https://gov.br/pt-br/servicos/obter-a-carteira-de-trabalho',
      read: '2026-12-17',
      covers:
        'Ministry of Labour service page: the carteira de trabalho is issued digitally first, to anyone with a CPF; that its number is the CPF is from search results (a gov.br leaflet)',
    },
    {
      url: 'https://www.caixa.gov.br/servicos/nis/perguntas-frequentes/Paginas/default.aspx',
      read: '2026-12-17',
      covers:
        'Caixa: PIS and NIS are one number under two names (PIS with employment); PASEP for public servants and NIT for the self-employed; from search results; the page refused automated reads',
    },
    {
      url: 'https://biblioteca.ibge.gov.br/visualizacao/periodicos/3105/cd_2022_etnico_racial.pdf',
      read: '2026-12-17',
      covers:
        'IBGE Censo 2022: the cor ou raça categories branca, preta, amarela, parda and indígena (indígena added in 1991), and self-declaration since 1950',
    },
    {
      url: 'https://www.planalto.gov.br/ccivil_03/leis/l8213cons.htm',
      read: '2026-12-17',
      covers:
        'Lei 8.213/1991 art. 93: companies with 100 or more employees fill 2% to 5% of posts with rehabilitated beneficiaries or people with disabilities',
    },
    {
      url: 'https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2016/decreto/d8727.htm',
      read: '2026-12-17',
      covers:
        'Decreto 8.727/2016: nome social is the name a travesti or transgender person identifies by and is known by; federal bodies must use it on request',
    },
    {
      url: 'https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm',
      read: '2026-12-17',
      covers:
        'LGPD art. 5 II: sensitive personal data are racial or ethnic origin, religious belief, political opinion, union or religious, philosophical or political membership, health or sex life, genetic or biometric data',
    },
    {
      url: 'https://www.gov.br/anpd/pt-br/centrais-de-conteudo/201105-faq-anpd-finalrev.pdf/@@download/file',
      read: '2026-12-17',
      covers:
        "ANPD FAQ, question 5: sensitive data get more protection because they concern the most intimate aspects of a person's personality; the same list as LGPD art. 5 II",
    },
    {
      url: 'https://gupy.io/politica-de-privacidade-candidatos',
      read: '2026-12-17',
      covers:
        "Gupy's notice to candidates: full name and/or nome social, birth date, address, country of origin, CPF; sensitive data (PcD status, gender identity, sexual orientation, race/ethnicity) optional, with consent",
    },
    {
      url: 'https://www.infojobs.com.br/legal/politica-de-privacidade-para-candidatos__15728.aspx',
      read: '2026-12-17',
      covers:
        "InfoJobs' notice to candidates: full name, photo, birth date, CPF, RG, naturalidade, address; salary wish and last salary; optional gender identity, sexual orientation, cor ou raça and disability",
    },
    {
      url: 'https://www.mg.gov.br/estagio/pagina/sobre-curriculo',
      read: '2026-12-17',
      covers:
        'Minas Gerais state internship guide: no photo unless the posting asks; give "Data de nascimento ou idade"; at most two pages',
    },
    {
      url: 'https://www.roberthalf.com/br/pt/insights/buscar-recolocacao/foto-no-curriculo-colocar-ou-nao',
      read: '2026-12-17',
      covers: 'Robert Half Brazil: a photo on a resume is not needed in Brazil',
    },
    {
      url: 'https://www.vagas.com.br/blog/?p=3164',
      read: '2026-12-17',
      covers:
        'Vagas.com: no single rule on photos; under the LGPD a photo may reveal racial or ethnic origin and should be avoided',
    },
    {
      url: 'https://engenhariaedesenvolvimentosustentavel.ufes.br/sites/engenhariaedesenvolvimentosustentavel.ufes.br/files/field/anexo/abnt_nbr_14724.pdf',
      read: '2026-12-17',
      covers:
        'ABNT NBR 14724: white A4 paper (21 cm x 29.7 cm); from search results; the PDF was not read',
    },
  ],
  verified: false,
};
