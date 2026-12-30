import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import type { Page } from '@playwright/test';
import JSZip from 'jszip';
import { clickKind } from '../../src/main/harness/guards/submit';
import { findBrowser } from '../../src/main/mcp/browsers';
import { startModelServer, type ChatRequest, type ModelServer } from '../fixtures/local-server';
import { startMockAts } from '../fixtures/mock-ats';
import { readPdfRuns } from '../fixtures/pdf-text';
import { expect, root, test } from './app';
import { showTheme, violationsOn } from './layout';
import { acmeJob, developer, fits, tailored, acmeLetter as letter } from './sample';

// One row per country: its form at `/<code>/apply` on the mock site, filled in a real browser.
test.setTimeout(240_000);

let models: ModelServer;
let site: Awaited<ReturnType<typeof startMockAts>>;
test.beforeEach(async () => {
  models = await startModelServer();
  site = await startMockAts();
});
test.afterEach(async () => {
  await models.close();
  await site.close();
});

const env = () => ({
  ALEX_OLLAMA_URL: models.url,
  ALEX_PRIVATE_PAGES: '1',
  ALEX_AGENT_HEADLESS: '1',
});

/** Someone in Tokyo, with the name's reading, who once saved US equal-opportunity answers. */
const japaneseProfile = [
  {
    kind: 'person',
    data: {
      firstName: '花子',
      lastName: '山田',
      firstNameReading: 'ハナコ',
      lastNameReading: 'ヤマダ',
    },
  },
  { kind: 'email', data: { address: 'hanako.yamada@example.com', primary: true } },
  { kind: 'phone', data: { number: '+81 90-1234-5678', primary: true } },
  {
    kind: 'address',
    data: {
      street: '千代田',
      number: '1-1',
      unit: '千代田ハイツ101',
      city: '千代田区',
      region: '東京都',
      postalCode: '100-0001',
      country: 'JP',
    },
  },
  { kind: 'eeo', data: { gender: 'female', ethnicity: 'asian' } },
];

const japaneseJob = JSON.stringify({
  ...JSON.parse(acmeJob),
  company: 'Acme Japan',
  location: 'Tokyo',
});

/** Someone in São Paulo with a house number and complement, who once saved US equal-opportunity answers. */
const brazilianProfile = [
  { kind: 'person', data: { firstName: 'Ana', lastName: 'Souza' } },
  { kind: 'email', data: { address: 'ana.souza@example.com', primary: true } },
  { kind: 'phone', data: { number: '+55 11 91234-5678', primary: true } },
  {
    kind: 'address',
    data: {
      street: 'Avenida Paulista',
      number: '123',
      unit: 'apto 45',
      area: 'Bela Vista',
      city: 'São Paulo',
      region: 'São Paulo',
      postalCode: '01310-100',
      country: 'BR',
    },
  },
  {
    kind: 'availability',
    data: { salaryAmount: 15000, salaryCurrency: 'BRL', salaryPeriod: 'month' },
  },
  { kind: 'eeo', data: { gender: 'female', ethnicity: 'hispanic_latino' } },
];

const brazilianJob = JSON.stringify({
  ...JSON.parse(acmeJob),
  company: 'Acme Brasil',
  location: 'São Paulo',
});

/** Someone in Cairo, with an Arabic name and address, who once saved US equal-opportunity answers. */
const egyptianProfile = [
  { kind: 'person', data: { firstName: 'منى', lastName: 'حسن' } },
  { kind: 'email', data: { address: 'mona.hassan@example.com', primary: true } },
  { kind: 'phone', data: { number: '+20 10 1234 5678', primary: true } },
  {
    kind: 'address',
    data: {
      street: '15 شارع التحرير',
      city: 'الدقي',
      region: 'الجيزة',
      postalCode: '12611',
      country: 'EG',
    },
  },
  { kind: 'eeo', data: { gender: 'female', ethnicity: 'white' } },
];

const egyptianJob = JSON.stringify({
  ...JSON.parse(acmeJob),
  company: 'Acme Egypt',
  location: 'Cairo',
});

/**
 * Someone in Jakarta whose KTP still holds an address in Bandung. The registered address comes
 * first in Your details, so a form field that took the first address would show the mix-up.
 */
const indonesianProfile = [
  { kind: 'person', data: { firstName: 'Siti', lastName: 'Rahayu' } },
  { kind: 'email', data: { address: 'siti.rahayu@example.com', primary: true } },
  { kind: 'phone', data: { number: '+62 812-3456-7890', primary: true } },
  {
    kind: 'address',
    data: {
      street: 'Jl. Merdeka No. 5',
      city: 'Bandung',
      region: 'Jawa Barat',
      postalCode: '40111',
      country: 'ID',
      registered: true,
    },
  },
  {
    kind: 'address',
    data: {
      street: 'Jl. Jenderal Sudirman No. 10',
      city: 'Jakarta Selatan',
      region: 'DKI Jakarta',
      postalCode: '12190',
      country: 'ID',
    },
  },
  { kind: 'eeo', data: { gender: 'female', ethnicity: 'asian' } },
];

const indonesianJob = JSON.stringify({
  ...JSON.parse(acmeJob),
  company: 'Acme Indonesia',
  location: 'Jakarta',
});

/**
 * Someone in Hanoi whose permanent registered residence (thường trú) is still in Vinh. The given
 * names hold the middle name, so a full name the Western way round ("Văn An Nguyễn") would show.
 * The registered address comes first, so a field that took the first address would show the
 * mix-up.
 */
const vietnameseProfile = [
  { kind: 'person', data: { firstName: 'Văn An', lastName: 'Nguyễn' } },
  { kind: 'email', data: { address: 'nguyen.van.an@example.com', primary: true } },
  { kind: 'phone', data: { number: '+84 912 345 678', primary: true } },
  {
    kind: 'address',
    data: {
      street: '45 Đường Lê Lợi',
      area: 'Phường Thành Vinh',
      city: 'Vinh',
      region: 'Nghệ An',
      country: 'VN',
      registered: true,
    },
  },
  {
    kind: 'address',
    data: {
      street: '12 Phố Huế',
      area: 'Phường Hai Bà Trưng',
      city: 'Hà Nội',
      region: 'Hà Nội',
      country: 'VN',
    },
  },
  { kind: 'eeo', data: { gender: 'male', ethnicity: 'asian' } },
];

const vietnameseJob = JSON.stringify({
  ...JSON.parse(acmeJob),
  company: 'Acme Vietnam',
  location: 'Hanoi',
});

/**
 * Someone in Lahore whose CNIC still holds an address in Multan. The registered address comes
 * first in Your details, so a field that took the first address would show the mix-up. The
 * present address's province is typed in Your details by the test.
 */
const pakistaniProfile = [
  { kind: 'person', data: { firstName: 'Ayesha', lastName: 'Khan' } },
  { kind: 'email', data: { address: 'ayesha.khan@example.com', primary: true } },
  { kind: 'phone', data: { number: '+92 300 1234567', primary: true } },
  {
    kind: 'address',
    data: {
      street: '45 Hussain Agahi Road',
      city: 'Multan',
      region: 'Punjab',
      postalCode: '60000',
      country: 'PK',
      registered: true,
    },
  },
  {
    kind: 'address',
    data: {
      street: '12 Main Boulevard, Gulberg III',
      city: 'Lahore',
      postalCode: '54660',
      country: 'PK',
    },
  },
  { kind: 'eeo', data: { gender: 'female', ethnicity: 'asian' } },
];

const pakistaniJob = JSON.stringify({
  ...JSON.parse(acmeJob),
  company: 'Acme Pakistan',
  location: 'Lahore',
});

/**
 * Someone in Dhaka whose NID holds an address in Sylhet. The registered address comes first in
 * Your details, so a field that took the first address would show the mix-up. The present
 * address's district is typed in Your details by the test.
 */
const bangladeshiProfile = [
  { kind: 'person', data: { firstName: 'Nusrat', lastName: 'Jahan' } },
  { kind: 'email', data: { address: 'nusrat.jahan@example.com', primary: true } },
  { kind: 'phone', data: { number: '+880 1712-345678', primary: true } },
  {
    kind: 'address',
    data: {
      street: 'Zindabazar Road 7',
      city: 'Sylhet',
      region: 'Sylhet',
      postalCode: '3100',
      country: 'BD',
      registered: true,
    },
  },
  {
    kind: 'address',
    data: {
      street: 'House 12, Road 5, Dhanmondi',
      city: 'Dhaka',
      postalCode: '1205',
      country: 'BD',
    },
  },
  { kind: 'eeo', data: { gender: 'female', ethnicity: 'asian' } },
];

const bangladeshiJob = JSON.stringify({
  ...JSON.parse(acmeJob),
  company: 'Acme Bangladesh',
  location: 'Dhaka',
});

/**
 * Someone in Shanghai whose hukou (household registration) is in Hangzhou. The registered address
 * comes first in Your details, so a field that took the first address would show the mix-up. The
 * name is in Han characters, so a full name the Western way round ("小明 王") would show.
 */
const chineseProfile = [
  { kind: 'person', data: { firstName: '小明', lastName: '王' } },
  { kind: 'email', data: { address: 'xiaoming.wang@example.com', primary: true } },
  { kind: 'phone', data: { number: '+86 138 0013 8000', primary: true } },
  {
    kind: 'address',
    data: {
      street: '西湖区文三路100号',
      city: '杭州市',
      region: '浙江省',
      postalCode: '310012',
      country: 'CN',
      registered: true,
    },
  },
  {
    kind: 'address',
    data: {
      street: '浦东新区世纪大道200号',
      city: '上海市',
      region: '上海市',
      postalCode: '200120',
      country: 'CN',
    },
  },
  {
    kind: 'availability',
    data: { salaryAmount: 30000, salaryCurrency: 'CNY', salaryPeriod: 'month' },
  },
  { kind: 'eeo', data: { gender: 'male', ethnicity: 'asian' } },
];

const chineseJob = JSON.stringify({
  ...JSON.parse(acmeJob),
  company: 'Acme China',
  location: 'Shanghai',
});

/**
 * Someone in Tampines with a block number, street, unit and postal code, a Singapore mobile, the
 * pay wanted, and US equal-opportunity answers once saved, which a Singapore form never gets.
 */
const singaporeanProfile = [
  { kind: 'person', data: { firstName: 'Wei Ming', lastName: 'Tan' } },
  { kind: 'email', data: { address: 'weiming.tan@example.com', primary: true } },
  { kind: 'phone', data: { number: '+65 9123 4567', primary: true } },
  {
    kind: 'address',
    data: {
      street: 'Tampines Street 11',
      number: '123',
      unit: '#05-123',
      postalCode: '521123',
      country: 'SG',
    },
  },
  {
    kind: 'availability',
    data: { salaryAmount: 7000, salaryCurrency: 'SGD', salaryPeriod: 'month' },
  },
  { kind: 'eeo', data: { gender: 'male', ethnicity: 'asian' } },
];

const singaporeanJob = JSON.stringify({
  ...JSON.parse(acmeJob),
  company: 'Acme Singapore',
  location: 'Singapore',
});

/**
 * Someone living in Berlin with a house number such as "12a", an academic title and a salary
 * wish. The street and the number are saved apart, as Your details keeps them.
 */
const germanProfile = [
  { kind: 'person', data: { firstName: 'Max', lastName: 'Mustermann' } },
  { kind: 'email', data: { address: 'max.mustermann@example.com', primary: true } },
  { kind: 'phone', data: { number: '+49 170 7314121', primary: true } },
  {
    kind: 'address',
    data: {
      street: 'Musterstraße',
      number: '12a',
      city: 'Berlin',
      region: 'Berlin',
      postalCode: '10115',
      country: 'DE',
    },
  },
  {
    kind: 'availability',
    data: { salaryAmount: 65000, salaryCurrency: 'EUR', salaryPeriod: 'year' },
  },
];

const germanJob = JSON.stringify({
  ...JSON.parse(acmeJob),
  company: 'Acme Germany',
  location: 'Berlin',
});

/**
 * Five people in the other German-speaking countries, each with a street and a house number saved
 * apart, a salary wish and, for Belgium, a box number (the flat part of the address).
 */
const dachProfile = (
  person: { firstName: string; lastName: string },
  address: Record<string, string>,
  currency: string,
) => [
  { kind: 'person', data: person },
  {
    kind: 'email',
    data: {
      address: `${person.firstName}.${person.lastName}@example.com`.toLowerCase(),
      primary: true,
    },
  },
  { kind: 'phone', data: { number: '+43 664 1234567', primary: true } },
  { kind: 'address', data: address },
  {
    kind: 'availability',
    data: { salaryAmount: 70000, salaryCurrency: currency, salaryPeriod: 'year' },
  },
];
const jobIn = (company: string, location: string) =>
  JSON.stringify({ ...JSON.parse(acmeJob), company, location });

const austrianProfile = dachProfile(
  { firstName: 'Maria', lastName: 'Gruber' },
  {
    street: 'Mariahilfer Straße',
    number: '12',
    city: 'Wien',
    region: 'Wien',
    postalCode: '1060',
    country: 'AT',
  },
  'EUR',
);
const swissProfile = dachProfile(
  { firstName: 'Camille', lastName: 'Dupont' },
  {
    street: 'Rue du Rhône',
    number: '42',
    city: 'Genève',
    region: 'Genève',
    postalCode: '1204',
    country: 'CH',
  },
  'CHF',
);
const liechtensteinProfile = dachProfile(
  { firstName: 'Anna', lastName: 'Frick' },
  {
    street: 'Städtle',
    number: '7b',
    city: 'Vaduz',
    postalCode: '9490',
    country: 'LI',
  },
  'CHF',
);
const luxembourgProfile = dachProfile(
  { firstName: 'Luc', lastName: 'Weber' },
  {
    street: 'Route de Thionville',
    number: '71',
    city: 'Luxembourg',
    postalCode: '2610',
    country: 'LU',
  },
  'EUR',
);
const belgianProfile = dachProfile(
  { firstName: 'Jan', lastName: 'Peeters' },
  {
    street: 'Volklorenlaan',
    number: '81',
    unit: '15',
    city: 'Antwerpen',
    region: 'Antwerpen',
    postalCode: '2000',
    country: 'BE',
  },
  'EUR',
);
/**
 * Someone in Lisbon with two family names (Apelidos), a door number and a floor saved apart, and
 * the district kept as the region, who once saved US equal-opportunity answers.
 */
const portugueseProfile = [
  { kind: 'person', data: { firstName: 'Joana', lastName: 'Silva Santos' } },
  { kind: 'email', data: { address: 'joana.santos@example.com', primary: true } },
  { kind: 'phone', data: { number: '+351 912 345 678', primary: true } },
  {
    kind: 'address',
    data: {
      street: 'Rua Augusta',
      number: '100',
      unit: '2.º Esq.',
      city: 'Lisboa',
      region: 'Lisboa',
      postalCode: '1000-001',
      country: 'PT',
    },
  },
  {
    kind: 'availability',
    data: { salaryAmount: 40000, salaryCurrency: 'EUR', salaryPeriod: 'year' },
  },
  { kind: 'eeo', data: { gender: 'female', ethnicity: 'white' } },
];
const portugueseJob = jobIn('Acme Portugal', 'Lisboa');

/**
 * Someone in one of the other countries where European Portuguese is spoken, or in Equatorial
 * Guinea: the street with its number in one line (none of these splits it), a salary wish, and US
 * equal-opportunity answers once saved, which never reach these forms.
 */
const lusophoneProfile = (
  person: { firstName: string; lastName: string },
  phone: string,
  address: Record<string, string>,
  currency: string,
  salaryAmount: number,
  salaryPeriod: 'year' | 'month' = 'year',
) => [
  { kind: 'person', data: person },
  {
    kind: 'email',
    data: {
      address: `${person.firstName}.${person.lastName.split(' ')[0]}@example.com`
        .normalize('NFD')
        .replace(/\p{M}/gu, '')
        .toLowerCase(),
      primary: true,
    },
  },
  { kind: 'phone', data: { number: phone, primary: true } },
  { kind: 'address', data: address },
  { kind: 'availability', data: { salaryAmount, salaryCurrency: currency, salaryPeriod } },
  { kind: 'eeo', data: { gender: 'female', ethnicity: 'black' } },
];
const angolanProfile = lusophoneProfile(
  { firstName: 'Ana', lastName: 'Lopes Neto' },
  '+244 923 123 456',
  {
    street: 'Rua Rainha Ginga, 29',
    area: 'Ingombota',
    city: 'Luanda',
    region: 'Luanda',
    country: 'AO',
  },
  'AOA',
  24000000,
);
const mozambicanProfile = lusophoneProfile(
  { firstName: 'Inês', lastName: 'Machava' },
  '+258 84 123 4567',
  {
    street: 'Avenida Julius Nyerere, 1200',
    city: 'Maputo',
    region: 'Maputo',
    postalCode: '1100',
    country: 'MZ',
  },
  'MZN',
  1500000,
);
const capeVerdeanProfile = lusophoneProfile(
  { firstName: 'Carla', lastName: 'Tavares' },
  '+238 991 12 34',
  {
    street: 'Avenida Cidade de Lisboa, 15',
    city: 'Praia',
    region: 'Santiago',
    postalCode: '7600',
    country: 'CV',
  },
  'CVE',
  1800000,
);
const bissauGuineanProfile = lusophoneProfile(
  { firstName: 'Fátima', lastName: 'Có' },
  '+245 955 012 345',
  { street: 'Avenida Amílcar Cabral, 10', city: 'Bissau', postalCode: '1000', country: 'GW' },
  'XOF',
  9000000,
);
const saoTomeanProfile = lusophoneProfile(
  { firstName: 'Lúcia', lastName: 'Pires' },
  '+239 981 2345',
  {
    street: 'Avenida Marginal 12 de Julho, 5',
    city: 'São Tomé',
    region: 'Água Grande',
    country: 'ST',
  },
  'STN',
  300000,
);
const timoreseProfile = lusophoneProfile(
  { firstName: 'Rosa', lastName: 'Soares' },
  '+670 7721 2345',
  { street: 'Rua de Coimbra, 8', city: 'Díli', region: 'Díli', country: 'TL' },
  'USD',
  24000,
);
const equatoguineanProfile = lusophoneProfile(
  { firstName: 'María', lastName: 'Nchama Obiang' },
  '+240 222 123 456',
  { street: 'Calle de Argelia, 4', city: 'Malabo', region: 'Bioko Norte', country: 'GQ' },
  'XAF',
  12000000,
);
const argentineProfile = lusophoneProfile(
  { firstName: 'Lucía', lastName: 'Fernández' },
  '+54 9 11 4321 5678',
  {
    street: 'Avenida San Martín',
    number: '230',
    unit: 'Piso 4, Depto. A',
    city: 'Rosario',
    region: 'Santa Fe',
    postalCode: 'S2000ABC',
    country: 'AR',
  },
  'ARS',
  36000000,
);
const chileanProfile = lusophoneProfile(
  { firstName: 'Camila', lastName: 'Rojas Soto' },
  '+56 9 8765 4321',
  {
    street: 'Moneda',
    number: '1152',
    unit: 'Depto. 505',
    area: 'Providencia',
    city: 'Santiago',
    region: 'Región Metropolitana',
    postalCode: '7500000',
    country: 'CL',
  },
  'CLP',
  24000000,
);
const colombianProfile = lusophoneProfile(
  { firstName: 'Laura', lastName: 'Restrepo Gómez' },
  '+57 300 123 4567',
  {
    street: 'Calle 10 # 43-21, Apto 502',
    area: 'El Poblado',
    city: 'Medellín',
    region: 'Antioquia',
    postalCode: '050021',
    country: 'CO',
  },
  'COP',
  96000000,
);
const peruvianProfile = lusophoneProfile(
  { firstName: 'Rosa', lastName: 'Quispe Huamán' },
  '+51 987 654 321',
  {
    street: 'Av. Larco 1301',
    area: 'Miraflores',
    city: 'Lima',
    region: 'Lima',
    postalCode: '15074',
    country: 'PE',
  },
  'PEN',
  84000,
);
const guatemalanProfile = lusophoneProfile(
  { firstName: 'Ixchel', lastName: 'Morales Tzul' },
  '+502 5123 4567',
  {
    street: '5a. avenida 10-20, zona 10',
    city: 'Mixco',
    region: 'Guatemala',
    postalCode: '01057',
    country: 'GT',
  },
  'GTQ',
  180000,
);
const nicaraguanProfile = lusophoneProfile(
  { firstName: 'Xochitl', lastName: 'Mendoza Ruiz' },
  '+505 8123 4567',
  {
    street: 'De la iglesia 1c al este, 1/2c al norte',
    area: 'Barrio Santa Ana Sur',
    city: 'Nindirí',
    region: 'Masaya',
    postalCode: '42000',
    country: 'NI',
  },
  'NIO',
  480000,
);
const panamanianProfile = lusophoneProfile(
  { firstName: 'Itzel', lastName: 'Batista Ríos' },
  '+507 6123 4567',
  {
    street: 'Calle 6ta, casa 12',
    area: 'Villa Lucre',
    city: 'Ciudad de Panamá',
    region: 'Panamá',
    country: 'PA',
  },
  'USD',
  24000,
);
const costaRicanProfile = lusophoneProfile(
  { firstName: 'Mariana', lastName: 'Vargas Solís' },
  '+506 8765 4321',
  {
    street: 'De la iglesia, 200 m norte, casa 15',
    area: 'San Rafael',
    city: 'Escazú',
    region: 'San José',
    postalCode: '10203',
    country: 'CR',
  },
  'CRC',
  14400000,
);
const salvadoranProfile = lusophoneProfile(
  { firstName: 'Karla', lastName: 'Menjívar Cruz' },
  '+503 7123 4567',
  {
    street: 'Pasaje 7, casa 23',
    area: 'Colonia Utila',
    city: 'Santa Tecla',
    region: 'La Libertad',
    postalCode: '1501',
    country: 'SV',
  },
  'USD',
  14400,
);
const honduranProfile = lusophoneProfile(
  { firstName: 'Marlen', lastName: 'Zelaya Pineda' },
  '+504 9876 5432',
  {
    street: 'Bloque 5, casa 12',
    area: 'Colonia Kennedy',
    city: 'Tegucigalpa',
    region: 'Francisco Morazán',
    postalCode: '11101',
    country: 'HN',
  },
  'HNL',
  360000,
);
const bolivianProfile = lusophoneProfile(
  { firstName: 'Carla', lastName: 'Mamani Flores' },
  '+591 71234567',
  {
    street: 'Calle Azurduy 158',
    area: 'Queru Queru',
    city: 'Cochabamba',
    region: 'Cochabamba',
    country: 'BO',
  },
  'BOB',
  96000,
);
const dominicanProfile = lusophoneProfile(
  { firstName: 'Rafael', lastName: 'Peña Rosario' },
  '+1 809 555 1234',
  {
    street: 'C/45 # 33',
    area: 'Los Minas',
    city: 'Santo Domingo Este',
    region: 'Santo Domingo',
    postalCode: '11903',
    country: 'DO',
  },
  'DOP',
  960000,
);
const ecuadorianProfile = lusophoneProfile(
  { firstName: 'Gabriela', lastName: 'Cevallos Mora' },
  '+593 99 123 4567',
  {
    street: 'Av. Amazonas N34-451',
    area: 'La Carolina',
    city: 'Quito',
    region: 'Pichincha',
    postalCode: '170507',
    country: 'EC',
  },
  'USD',
  18000,
);
const uruguayanProfile = lusophoneProfile(
  { firstName: 'Valentina', lastName: 'Pereyra Olivera' },
  '+598 99 123 456',
  {
    street: 'Chaná',
    number: '1215',
    unit: 'Apto. 152',
    area: 'Cordón',
    city: 'Montevideo',
    region: 'Montevideo',
    postalCode: '11200',
    country: 'UY',
  },
  'UYU',
  960000,
);
const paraguayanProfile = lusophoneProfile(
  { firstName: 'Lourdes', lastName: 'Benítez Ayala' },
  '+595 981 234 567',
  {
    street: 'Avda. España 1245',
    area: 'Las Mercedes',
    city: 'Asunción',
    region: 'Asunción',
    postalCode: '001409',
    country: 'PY',
  },
  'PYG',
  96000000,
);
const venezuelanProfile = lusophoneProfile(
  { firstName: 'Andreína', lastName: 'Rondón Pérez' },
  '+58 412 555 1234',
  {
    street: 'Av. San Juan Bosco, Edif. Roraima, piso 5',
    area: 'Altamira',
    city: 'Caracas',
    region: 'Miranda',
    postalCode: '1060',
    country: 'VE',
  },
  'USD',
  9600,
);
const ivorianProfile = lusophoneProfile(
  { firstName: 'Aya', lastName: 'Kouassi' },
  '+225 05 04 03 02 01',
  {
    street: 'Rue des Jardins, villa 12',
    area: 'Riviera 2',
    city: 'Abidjan',
    country: 'CI',
  },
  'XOF',
  9000000,
);
const senegaleseProfile = lusophoneProfile(
  { firstName: 'Awa', lastName: 'Diop' },
  '+221 77 123 45 67',
  {
    street: '12 avenue Cheikh Anta Diop',
    area: 'Fann',
    city: 'Dakar',
    region: 'Dakar',
    postalCode: '10700',
    country: 'SN',
  },
  'XOF',
  9000000,
);
/** The région is kept by its French name, so an English list shows whether it is found there. */
const cameroonianProfile = lusophoneProfile(
  { firstName: 'Brenda', lastName: 'Tabi' },
  '+237 6 71 23 45 67',
  {
    street: 'Commercial Avenue',
    area: 'Nkwen',
    city: 'Bamenda',
    region: 'Nord-Ouest',
    country: 'CM',
  },
  'XAF',
  6000000,
);
const francophoneCameroonianProfile = lusophoneProfile(
  { firstName: 'Serge', lastName: 'Mbarga' },
  '+237 6 77 12 34 56',
  {
    street: 'Rue Njo-Njo',
    area: 'Bonapriso',
    city: 'Douala',
    region: 'Littoral',
    country: 'CM',
  },
  'XAF',
  6000000,
);
const gaboneseProfile = lusophoneProfile(
  { firstName: 'Paul', lastName: 'Ndong' },
  '+241 77 28 01 50',
  {
    street: 'Boulevard Triomphal',
    area: 'Louis',
    city: 'Libreville',
    region: 'Estuaire',
    country: 'GA',
  },
  'XAF',
  7200000,
);
const malianProfile = lusophoneProfile(
  { firstName: 'Aminata', lastName: 'Traoré' },
  '+223 76 12 34 56',
  {
    street: 'Rue 406, porte 39',
    area: 'Magnambougou',
    city: 'Bamako',
    region: 'Bamako',
    country: 'ML',
  },
  'XOF',
  9000000,
);
const burkinabeProfile = lusophoneProfile(
  { firstName: 'Salif', lastName: 'Ouédraogo' },
  '+226 70 12 34 56',
  {
    street: '566 avenue de la Nation',
    area: 'Dapoya',
    city: 'Ouagadougou',
    region: 'Kadiogo',
    country: 'BF',
  },
  'XOF',
  9000000,
);
const benineseProfile = lusophoneProfile(
  { firstName: 'Afi', lastName: 'Hounkpatin' },
  '+229 01 95 12 34 56',
  {
    street: 'Lot 111, rue 12.345',
    area: 'Fidjrossè',
    city: 'Cotonou',
    region: 'Littoral',
    country: 'BJ',
  },
  'XOF',
  7500000,
);
const togoleseProfile = lusophoneProfile(
  { firstName: 'Kossi', lastName: 'Amegah' },
  '+228 90 12 34 56',
  {
    street: '4638 boulevard Eyadema',
    area: 'Tokoin',
    city: 'Lomé',
    region: 'Grand Lomé',
    country: 'TG',
  },
  'XOF',
  7500000,
);
const malagasyProfile = lusophoneProfile(
  { firstName: 'Voahangy', lastName: 'Rakotomalala' },
  '+261 34 12 345 67',
  {
    street: 'Lot IVL 41 Ter B',
    area: 'Andohatapenaka',
    city: 'Antananarivo',
    region: 'Analamanga',
    postalCode: '101',
    country: 'MG',
  },
  'MGA',
  18000000,
);
/** The district is kept with its accent, so a list without it shows whether it is found there. */
const seychelloisProfile = lusophoneProfile(
  { firstName: 'Marie', lastName: 'Hoareau' },
  '+248 2 512 345',
  {
    street: '207 Lari Vavang',
    area: 'Roche Caïman',
    city: 'Victoria',
    region: 'Mahé',
    country: 'SC',
  },
  'SCR',
  216000,
);
const australianProfile = lusophoneProfile(
  { firstName: 'Olivia', lastName: 'Nguyen' },
  '+61 412 345 678',
  {
    street: '18 King Street',
    unit: 'Unit 4',
    city: 'Newtown',
    region: 'NSW',
    postalCode: '2042',
    country: 'AU',
  },
  'AUD',
  95000,
);
const newZealandProfile = lusophoneProfile(
  { firstName: 'Aroha', lastName: 'Walker' },
  '+64 21 123 4567',
  {
    street: '236 Majoribanks Street',
    area: 'Mount Victoria',
    city: 'Wellington',
    postalCode: '6011',
    country: 'NZ',
  },
  'NZD',
  85000,
);
const southAfricanProfile = lusophoneProfile(
  { firstName: 'Thandi', lastName: 'Nkosi' },
  '+27 82 123 4567',
  {
    street: '14 Oak Avenue',
    unit: 'Unit 5',
    area: 'Morningside',
    city: 'Durban',
    region: 'KwaZulu-Natal',
    postalCode: '4001',
    country: 'ZA',
  },
  'ZAR',
  540000,
);
const namibianProfile = lusophoneProfile(
  { firstName: 'Ndapewa', lastName: 'Shikongo' },
  '+264 81 123 4567',
  {
    street: '289 Frankie Fredericks Street',
    area: 'Olympia',
    city: 'Windhoek',
    region: 'Khomas',
    postalCode: '12056',
    country: 'NA',
  },
  'NAD',
  420000,
);
const botswananProfile = lusophoneProfile(
  { firstName: 'Kagiso', lastName: 'Molefe' },
  '+267 71 234 567',
  {
    street: 'Plot 1234, Nelson Mandela Drive',
    area: 'Broadhurst',
    city: 'Gaborone',
    country: 'BW',
  },
  'BWP',
  240000,
);
const nigerianProfile = [
  ...lusophoneProfile(
    { firstName: 'Chidinma', lastName: 'Okafor' },
    '+234 803 123 4567',
    {
      street: '34 Alayande Close',
      area: 'Garki',
      city: 'Abuja',
      region: 'Federal Capital Territory',
      postalCode: '900001',
      country: 'NG',
    },
    'NGN',
    450000,
    'month',
  ),
  { kind: 'authorization', data: { country: 'NG', authorized: 'yes', needsSponsorship: 'no' } },
];
const ghanaianProfile = [
  ...lusophoneProfile(
    { firstName: 'Kwame', lastName: 'Mensah' },
    '+233 24 123 4567',
    {
      street: '7 Asafoatse Nettey Road',
      area: 'East Legon',
      city: 'Accra',
      region: 'Greater Accra',
      postalCode: 'GA-183-8164',
      country: 'GH',
    },
    'GHS',
    6000,
    'month',
  ),
  { kind: 'authorization', data: { country: 'GH', authorized: 'yes', needsSponsorship: 'no' } },
];
const philippineProfile = [
  ...lusophoneProfile(
    { firstName: 'Maria', lastName: 'Dela Cruz' },
    '+63 917 123 4567',
    {
      street: '7117 Kundiman Street',
      area: 'Sampaloc',
      city: 'Manila',
      region: 'Metro Manila',
      postalCode: '1008',
      country: 'PH',
    },
    'PHP',
    45000,
    'month',
  ),
  { kind: 'authorization', data: { country: 'PH', authorized: 'yes', needsSponsorship: 'no' } },
];
const kenyanProfile = lusophoneProfile(
  { firstName: 'Wanjiru', lastName: 'Kamau' },
  '+254 712 345678',
  {
    street: '14 Ngong Road',
    city: 'Nairobi',
    region: 'Nairobi',
    postalCode: '00100',
    country: 'KE',
  },
  'KES',
  1800000,
);
const zambianProfile = lusophoneProfile(
  { firstName: 'Mwansa', lastName: 'Phiri' },
  '+260 977 123456',
  { street: '21 Independence Avenue', city: 'Lusaka', region: 'Lusaka', country: 'ZM' },
  'ZMW',
  240000,
);
const zimbabweanProfile = lusophoneProfile(
  { firstName: 'Rudo', lastName: 'Moyo' },
  '+263 77 212 3456',
  {
    street: '34 Lucie Lane',
    area: 'Avondale',
    city: 'Harare',
    region: 'Harare',
    country: 'ZW',
  },
  'USD',
  18000,
);
const malawianProfile = lusophoneProfile(
  { firstName: 'Chikondi', lastName: 'Banda' },
  '+265 991 23 45 67',
  {
    street: '12 Kamuzu Highway',
    area: 'Area 47',
    city: 'Lilongwe',
    region: 'Lilongwe',
    postalCode: '207233',
    country: 'MW',
  },
  'MWK',
  18000000,
);
const mauritianProfile = lusophoneProfile(
  { firstName: 'Priya', lastName: 'Ramgoolam' },
  '+230 5 712 3456',
  {
    street: '10 Royal Road',
    area: 'Floréal',
    city: 'Curepipe',
    postalCode: '74101',
    country: 'MU',
  },
  'MUR',
  600000,
);
const ugandanProfile = lusophoneProfile(
  { firstName: 'Apio', lastName: 'Okello' },
  '+256 772 123456',
  {
    street: '22 Siad Barre Avenue',
    city: 'Kampala',
    region: 'Kampala',
    postalCode: '10000',
    country: 'UG',
  },
  'UGX',
  36000000,
);
const tanzanianProfile = lusophoneProfile(
  { firstName: 'Neema', lastName: 'Mushi' },
  '+255 712 345678',
  {
    street: '22 Samora Avenue',
    city: 'Dar es Salaam',
    region: 'Dar es Salaam',
    postalCode: '11101',
    country: 'TZ',
  },
  'TZS',
  24000000,
);
const basothoProfile = lusophoneProfile(
  { firstName: 'Lineo', lastName: 'Mokoena' },
  '+266 5812 3456',
  {
    street: '14 Kingsway',
    city: 'Maseru',
    region: 'Maseru',
    postalCode: '100',
    country: 'LS',
  },
  'LSL',
  12000,
  'month',
);
const swaziProfile = lusophoneProfile(
  { firstName: 'Nomcebo', lastName: 'Dlamini' },
  '+268 7612 3456',
  {
    street: '14 Gwamile Street',
    city: 'Mbabane',
    region: 'Hhohho',
    postalCode: 'H100',
    country: 'SZ',
  },
  'SZL',
  12000,
  'month',
);
const southSudaneseProfile = [
  ...lusophoneProfile(
    { firstName: 'Achol', lastName: 'Deng' },
    '+211 921 234 567',
    {
      street: 'Airport Road',
      area: 'Hai Cinema',
      city: 'Juba',
      region: 'Central Equatoria',
      postalCode: '',
      country: 'SS',
    },
    'SSP',
    900000,
    'month',
  ),
  { kind: 'authorization', data: { country: 'SS', authorized: 'yes', needsSponsorship: 'no' } },
];
const sudaneseProfile = lusophoneProfile(
  { firstName: 'Amna', lastName: 'Osman' },
  '+249 91 234 5678',
  {
    street: 'Al Mak Nimir Street',
    area: 'Al Riyadh',
    city: 'Khartoum',
    region: 'Khartoum',
    postalCode: '11111',
    country: 'SD',
  },
  'SDG',
  600000,
  'month',
);
const kuwaitiProfile = [
  ...lusophoneProfile(
    { firstName: 'Noor', lastName: 'Haddad' },
    '+965 5123 4567',
    {
      street: 'Block 4, Street 12, House 9',
      area: 'Salmiya',
      city: 'Salmiya',
      region: 'Hawalli',
      postalCode: '22010',
      country: 'KW',
    },
    'KWD',
    1250,
    'month',
  ),
  { kind: 'authorization', data: { country: 'KW', authorized: 'yes', needsSponsorship: 'no' } },
];
const bahrainiProfile = [
  ...lusophoneProfile(
    { firstName: 'Noor', lastName: 'Haddad' },
    '+973 3612 3456',
    {
      street: 'House 888, Road 1702',
      area: 'Adliya',
      city: 'Manama',
      region: 'Capital',
      postalCode: '317',
      country: 'BH',
    },
    'BHD',
    1250,
    'month',
  ),
  { kind: 'authorization', data: { country: 'BH', authorized: 'yes', needsSponsorship: 'no' } },
];
const omaniProfile = [
  ...lusophoneProfile(
    { firstName: 'Noor', lastName: 'Haddad' },
    '+968 9212 3456',
    {
      street: 'Way 3015, Building 12',
      area: 'Al Khuwair',
      city: 'Muscat',
      region: 'Muscat',
      postalCode: '133',
      country: 'OM',
    },
    'OMR',
    1250,
    'month',
  ),
  { kind: 'authorization', data: { country: 'OM', authorized: 'yes', needsSponsorship: 'no' } },
];
const emiratiProfile = [
  ...lusophoneProfile(
    { firstName: 'Priya', lastName: 'Menon' },
    '+971 50 123 4567',
    {
      street: '12 Al Wasl Road',
      area: 'Jumeirah',
      city: 'Dubai',
      region: 'Dubai',
      postalCode: '',
      country: 'AE',
    },
    'AED',
    15000,
    'month',
  ),
  { kind: 'authorization', data: { country: 'AE', authorized: 'yes', needsSponsorship: 'no' } },
];
const qatariProfile = [
  ...lusophoneProfile(
    { firstName: 'Omar', lastName: 'Haddad' },
    '+974 5512 3456',
    {
      street: 'Al Sadd Street',
      area: 'Al Sadd',
      city: 'Doha',
      region: '',
      postalCode: '',
      country: 'QA',
    },
    'QAR',
    15000,
    'month',
  ),
  { kind: 'authorization', data: { country: 'QA', authorized: 'yes', needsSponsorship: 'no' } },
];
const saudiProfile = [
  ...lusophoneProfile(
    { firstName: 'Noura', lastName: 'Alharbi' },
    '+966 50 123 4567',
    {
      street: 'Prince Sultan Street',
      number: '8118',
      area: 'Al Arid',
      city: 'Riyadh',
      region: 'Riyadh',
      postalCode: '13337',
      country: 'SA',
    },
    'SAR',
    12000,
    'month',
  ),
  { kind: 'authorization', data: { country: 'SA', authorized: 'yes', needsSponsorship: 'no' } },
];
const yemeniProfile = lusophoneProfile(
  { firstName: 'Amal', lastName: 'Alsabri' },
  '+967 712 345 678',
  {
    street: 'Hadda Street',
    area: 'Al Safiya',
    city: "Sana'a",
    region: 'Amanat Al Asimah',
    postalCode: '',
    country: 'YE',
  },
  'YER',
  400000,
  'month',
);
const iraqiProfile = [
  ...lusophoneProfile(
    { firstName: 'Noor', lastName: 'Alwan' },
    '+964 770 123 4567',
    {
      street: 'Karrada Street',
      area: 'Karrada',
      city: 'Baghdad',
      region: 'Baghdad',
      postalCode: '10069',
      country: 'IQ',
    },
    'IQD',
    1500000,
    'month',
  ),
  { kind: 'authorization', data: { country: 'IQ', authorized: 'yes', needsSponsorship: 'no' } },
];
const syrianProfile = lusophoneProfile(
  { firstName: 'Lina', lastName: 'Haddad' },
  '+963 944 123 456',
  {
    street: 'Baghdad Street',
    area: 'Al Qassaa',
    city: 'Damascus',
    region: 'Damascus',
    postalCode: '',
    country: 'SY',
  },
  'SYP',
  20000,
  'month',
);
const jordanianProfile = [
  ...lusophoneProfile(
    { firstName: 'Lina', lastName: 'Haddad' },
    '+962 79 012 3456',
    {
      street: '12 Rainbow Street',
      area: 'Jabal Amman',
      city: 'Amman',
      region: 'Amman',
      postalCode: '11181',
      country: 'JO',
    },
    'JOD',
    900,
    'month',
  ),
  { kind: 'authorization', data: { country: 'JO', authorized: 'yes', needsSponsorship: 'no' } },
];
const palestinianProfile = lusophoneProfile(
  { firstName: 'Yara', lastName: 'Nasser' },
  '+970 59 912 3456',
  {
    street: 'Al-Irsal Street',
    area: 'Al-Masyoun',
    city: 'Ramallah',
    region: 'Ramallah and al-Bireh',
    postalCode: '',
    country: 'PS',
  },
  'ILS',
  4500,
  'month',
);
const lebaneseProfile = [
  ...lusophoneProfile(
    { firstName: 'Maya', lastName: 'Khoury' },
    '+961 71 123 456',
    {
      street: 'Gouraud Street',
      area: 'Gemmayzeh',
      city: 'Beirut',
      region: 'Beirut',
      postalCode: '',
      country: 'LB',
    },
    'USD',
    1500,
    'month',
  ),
  { kind: 'authorization', data: { country: 'LB', authorized: 'yes', needsSponsorship: 'no' } },
];
const libyanProfile = [
  ...lusophoneProfile(
    { firstName: 'Salma', lastName: 'Zwai' },
    '+218 91 234 5678',
    {
      street: '14 Dubai Street',
      area: 'Al-Fuwayhat',
      city: 'Benghazi',
      region: 'Benghazi',
      postalCode: '',
      country: 'LY',
    },
    'LYD',
    4200,
    'month',
  ),
  { kind: 'authorization', data: { country: 'LY', authorized: 'yes', needsSponsorship: 'no' } },
];
const mauritanianProfile = [
  ...lusophoneProfile(
    { firstName: 'Mariem', lastName: 'Salem' },
    '+222 36 12 34 56',
    {
      street: '25 rue de l’Ambassade du Sénégal',
      area: 'Ilot K',
      city: 'Nouakchott',
      region: 'Nouakchott Ouest',
      postalCode: '',
      country: 'MR',
    },
    'MRU',
    18000,
    'month',
  ),
  { kind: 'authorization', data: { country: 'MR', authorized: 'yes', needsSponsorship: 'no' } },
];
const somaliProfile = [
  ...lusophoneProfile(
    { firstName: 'Hodan', lastName: 'Warsame' },
    '+252 61 234 5678',
    {
      street: 'Maka al-Mukarama Road',
      area: 'Hodan',
      city: 'Mogadishu',
      region: 'Banadir',
      postalCode: '',
      country: 'SO',
    },
    'USD',
    1100,
    'month',
  ),
  { kind: 'authorization', data: { country: 'SO', authorized: 'yes', needsSponsorship: 'no' } },
];
const liberianProfile = lusophoneProfile(
  { firstName: 'Hawa', lastName: 'Kollie' },
  '+231 770 554 538',
  {
    street: '15 Broad Street',
    area: 'Sinkor',
    city: 'Monrovia',
    region: 'Montserrado',
    postalCode: '1000',
    country: 'LR',
  },
  'USD',
  900,
  'month',
);
const sierraLeoneanProfile = lusophoneProfile(
  { firstName: 'Fatmata', lastName: 'Kamara' },
  '+232 76 123456',
  { street: '7A Ross Road', city: 'Freetown', region: 'Western Area Urban', country: 'SL' },
  'SLE',
  9000,
  'month',
);
const gambianProfile = lusophoneProfile(
  { firstName: 'Isatou', lastName: 'Ceesay' },
  '+220 301 2345',
  { street: '21 Liberation Avenue', city: 'Bakau', region: 'Kanifing', country: 'GM' },
  'GMD',
  25000,
  'month',
);
const malteseProfile = lusophoneProfile(
  { firstName: 'Maria', lastName: 'Borg' },
  '+356 7912 3456',
  { street: '38 Triq it-Tempji Neolitici', city: 'Hamrun', postalCode: 'HMR 1428', country: 'MT' },
  'EUR',
  28000,
);
const jamaicanProfile = lusophoneProfile(
  { firstName: 'Shanice', lastName: 'Bailey' },
  '+1 876 555 0134',
  { street: '15 Molynes Road', city: 'Kingston 10', region: 'St. Andrew', country: 'JM' },
  'JMD',
  250000,
  'month',
);
const bahamianProfile = lusophoneProfile(
  { firstName: 'Deandra', lastName: 'Rolle' },
  '+1 242 555 0134',
  { street: '12 Shirley Street', city: 'Nassau', region: 'New Providence', country: 'BS' },
  'BSD',
  48000,
);
const belizeanProfile = lusophoneProfile(
  { firstName: 'Kareem', lastName: 'Castillo' },
  '+501 610 1234',
  {
    street: '2 C Street',
    area: 'Kings Park',
    city: 'Belize City',
    region: 'Belize',
    country: 'BZ',
  },
  'BZD',
  36000,
);
const guyaneseProfile = lusophoneProfile(
  { firstName: 'Anjali', lastName: 'Persaud' },
  '+592 609 1234',
  {
    street: '45 Robb Street',
    area: 'Lacytown',
    city: 'Georgetown',
    region: 'Region 4 (Demerara-Mahaica)',
    postalCode: '4130106',
    country: 'GY',
  },
  'GYD',
  300000,
  'month',
);
const trinidadianProfile = lusophoneProfile(
  { firstName: 'Anjali', lastName: 'Mohammed' },
  '+1 868 555 0142',
  {
    street: '135 Southern Main Road',
    area: 'Longdenville',
    city: 'Chaguanas',
    postalCode: '500234',
    country: 'TT',
  },
  'TTD',
  14000,
  'month',
);
const barbadianProfile = lusophoneProfile(
  { firstName: 'Shanice', lastName: 'Brathwaite' },
  '+1 246 555 0142',
  {
    street: '64 Seclusion Terrace',
    city: 'Bridgetown',
    region: 'Saint Michael',
    postalCode: 'BB11000',
    country: 'BB',
  },
  'BBD',
  90000,
  'year',
);
const grenadianProfile = lusophoneProfile(
  { firstName: 'Kerlyn', lastName: 'Charles' },
  '+1 473 555 0142',
  { street: '12 Church Street', city: 'Grenville', region: 'Saint Andrew', country: 'GD' },
  'XCD',
  5200,
  'month',
);
const vincentianProfile = lusophoneProfile(
  { firstName: 'Jenelle', lastName: 'Browne' },
  '+1 784 555 0142',
  { street: '8 Halifax Street', city: 'Kingstown', postalCode: 'VC0120', country: 'VC' },
  'XCD',
  4800,
  'month',
);
const antiguanProfile = lusophoneProfile(
  { firstName: 'Asha', lastName: 'Joseph' },
  '+1 268 464 1234',
  { street: '14 Factory Road', city: "St. John's", region: 'Saint John', country: 'AG' },
  'XCD',
  4200,
  'month',
);
const dominicaProfile = lusophoneProfile(
  { firstName: 'Kellan', lastName: 'Baptiste' },
  '+1 767 275 1234',
  { street: '9 Bath Road', city: 'Roseau', region: 'Saint George', country: 'DM' },
  'XCD',
  3600,
  'month',
);
const kittitianProfile = lusophoneProfile(
  { firstName: 'Tameka', lastName: 'Browne' },
  '+1 869 662 1234',
  {
    street: '2 Fern Street',
    city: 'Basseterre',
    region: 'St. Kitts',
    postalCode: 'KN0101',
    country: 'KN',
  },
  'XCD',
  3900,
  'month',
);
const saintLucianProfile = lusophoneProfile(
  { firstName: 'Marcus', lastName: 'Charlemagne' },
  '+1 758 484 1234',
  {
    street: '7 Bridge Street',
    city: 'Castries',
    region: 'Castries',
    postalCode: 'LC04 101',
    country: 'LC',
  },
  'XCD',
  4500,
  'month',
);
const fijianProfile = lusophoneProfile(
  { firstName: 'Mere', lastName: 'Vakatawa' },
  '+679 912 3456',
  { street: '14 Viria Street', area: 'Vatuwaqa', city: 'Suva', country: 'FJ' },
  'FJD',
  2800,
  'month',
);
const papuaNewGuineanProfile = lusophoneProfile(
  { firstName: 'Michael', lastName: 'Kaupa' },
  '+675 7123 4567',
  {
    street: '22 Angau Drive',
    area: 'Boroko',
    city: 'Port Moresby',
    region: 'National Capital District',
    postalCode: '111',
    country: 'PG',
  },
  'PGK',
  5200,
  'month',
);
const solomonIslandsProfile = lusophoneProfile(
  { firstName: 'Grace', lastName: 'Tuhanuku' },
  '+677 741 2345',
  { street: '5 Mendana Avenue', area: 'Kukum', city: 'Honiara', region: 'Honiara', country: 'SB' },
  'SBD',
  6400,
  'month',
);
const samoanProfile = lusophoneProfile(
  { firstName: 'Sina', lastName: 'Leota' },
  '+685 72 12345',
  { street: 'Beach Road', area: 'Matautu', city: 'Apia', postalCode: 'WS1339', country: 'WS' },
  'WST',
  2800,
  'month',
);
const tonganProfile = lusophoneProfile(
  { firstName: 'Mele', lastName: 'Fifita' },
  '+676 771 5123',
  {
    street: 'Taufaʻahau Road',
    area: 'Kolofoʻou',
    city: "Nuku'alofa",
    region: 'Tongatapu',
    country: 'TO',
  },
  'TOP',
  2400,
  'month',
);
const tuvaluanProfile = lusophoneProfile(
  { firstName: 'Lita', lastName: 'Teo' },
  '+688 90 1234',
  {
    street: 'Te Vao Road',
    city: 'Vaiaku',
    region: 'Funafuti',
    postalCode: 'TUV150',
    country: 'TV',
  },
  'AUD',
  1300,
  'month',
);
const kiribatiProfile = lusophoneProfile(
  { firstName: 'Tioti', lastName: 'Baraniko' },
  '+686 7201 2345',
  {
    street: 'Main Road',
    city: 'Bairiki',
    region: 'South Tarawa',
    postalCode: 'KI0101',
    country: 'KI',
  },
  'AUD',
  1500,
  'month',
);
const nauruanProfile = lusophoneProfile(
  { firstName: 'Eidawa', lastName: 'Harris' },
  '+674 555 1234',
  {
    street: '12 Ring Road',
    region: 'Boe',
    country: 'NR',
  },
  'AUD',
  19000,
);
const marshalleseProfile = lusophoneProfile(
  { firstName: 'Jorelik', lastName: 'Lanki' },
  '+692 455 1234',
  {
    street: '8 Lagoon Road',
    city: 'Majuro',
    postalCode: '96960',
    country: 'MH',
  },
  'USD',
  21000,
);
const micronesianProfile = lusophoneProfile(
  { firstName: 'Mayleen', lastName: 'Ehsa' },
  '+691 920 1234',
  {
    street: '5 Kaselehlie Street',
    city: 'Kolonia',
    region: 'Pohnpei',
    postalCode: '96941',
    country: 'FM',
  },
  'USD',
  18000,
);
const palauanProfile = lusophoneProfile(
  { firstName: 'Tutii', lastName: 'Rengiil' },
  '+680 775 1234',
  {
    street: '3 Lebuu Street',
    city: 'Koror',
    region: 'Koror',
    postalCode: '96940',
    country: 'PW',
  },
  'USD',
  24000,
);
const britishProfile = lusophoneProfile(
  { firstName: 'Amelia', lastName: 'Clarke' },
  '+44 7911 123456',
  {
    street: '14 Park Row',
    unit: 'Flat 2',
    city: 'Leeds',
    region: 'West Yorkshire',
    postalCode: 'LS1 5HD',
    country: 'GB',
  },
  'GBP',
  52000,
);
const irishProfile = lusophoneProfile(
  { firstName: 'Aoife', lastName: 'Byrne' },
  '+353 87 123 4567',
  {
    street: '21 Stonewall Drive',
    city: 'Dublin 24',
    region: 'Co. Dublin',
    postalCode: 'D24 TF12',
    country: 'IE',
  },
  'EUR',
  58000,
);
const vanuatuProfile = lusophoneProfile(
  { firstName: 'Leiwia', lastName: 'Kalsakau' },
  '+678 771 2345',
  { street: 'Rue de Paris', city: 'Port Vila', region: 'Shefa', country: 'VU' },
  'VUV',
  1200000,
);
const burundianProfile = lusophoneProfile(
  { firstName: 'Diane', lastName: 'Ndayizeye' },
  '+257 79 12 34 56',
  {
    street: 'Avenue de France, 14',
    area: 'Rohero',
    city: 'Bujumbura',
    region: 'Bujumbura',
    country: 'BI',
  },
  'BIF',
  18000000,
);
const rwandanProfile = lusophoneProfile(
  { firstName: 'Aline', lastName: 'Uwase' },
  '+250 788 123 456',
  {
    street: '12 KG 7 Ave',
    area: 'Gasabo',
    city: 'Kigali',
    region: 'Kigali City',
    country: 'RW',
  },
  'RWF',
  14400000,
);
const guineanProfile = lusophoneProfile(
  { firstName: 'Fatoumata', lastName: 'Diallo' },
  '+224 621 23 45 67',
  {
    street: 'Rue KA 007',
    area: 'Boulbinet',
    city: 'Conakry',
    region: 'Conakry',
    country: 'GN',
  },
  'GNF',
  96000000,
);
const centralAfricanProfile = lusophoneProfile(
  { firstName: 'Grâce', lastName: 'Yakité' },
  '+236 72 12 34 56',
  {
    street: 'Avenue Boganda',
    area: 'Lakouanga',
    city: 'Bangui',
    region: 'Bangui',
    country: 'CF',
  },
  'XAF',
  5400000,
);
const nigerienProfile = lusophoneProfile(
  { firstName: 'Rahila', lastName: 'Issoufou' },
  '+227 96 12 34 56',
  {
    street: '12, rue du Sahel',
    area: 'Plateau',
    city: 'Niamey',
    region: 'Niamey',
    country: 'NE',
  },
  'XOF',
  9000000,
);
const chadianProfile = lusophoneProfile(
  { firstName: 'Achta', lastName: 'Mahamat' },
  '+235 66 12 34 56',
  {
    street: 'Avenue Mobutu',
    area: 'Doumbeur',
    city: 'Moundou',
    region: 'Logone Occidental',
    country: 'TD',
  },
  'XAF',
  9000000,
);
const moroccanProfile = [
  ...lusophoneProfile(
    { firstName: 'Salma', lastName: 'Bennani' },
    '+212 661 23 45 67',
    {
      street: '23 boulevard Zerktouni',
      area: 'Maârif',
      city: 'Casablanca',
      region: 'Casablanca-Settat',
      postalCode: '20370',
      country: 'MA',
    },
    'MAD',
    12000,
    'month',
  ),
  {
    kind: 'authorization',
    data: { country: 'MA', authorized: 'yes', needsSponsorship: 'no', atLeast18: 'yes' },
  },
];
const algerianProfile = [
  ...lusophoneProfile(
    { firstName: 'Amel', lastName: 'Kaci' },
    '+213 551 23 45 67',
    {
      street: "2 rue de l'Indépendance",
      area: 'Hydra',
      city: 'Alger',
      region: 'Alger',
      postalCode: '16027',
      country: 'DZ',
    },
    'DZD',
    90000,
    'month',
  ),
  {
    kind: 'authorization',
    data: { country: 'DZ', authorized: 'yes', needsSponsorship: 'no', atLeast18: 'yes' },
  },
];
const tunisianProfile = [
  ...lusophoneProfile(
    { firstName: 'Ines', lastName: 'Trabelsi' },
    '+216 22 345 678',
    {
      street: '15 avenue Bourguiba',
      area: 'El Khadra',
      city: 'Tunis',
      region: 'Tunis',
      postalCode: '1003',
      country: 'TN',
    },
    'TND',
    2500,
    'month',
  ),
  {
    kind: 'authorization',
    data: { country: 'TN', authorized: 'yes', needsSponsorship: 'no', atLeast18: 'yes' },
  },
];
const djiboutianProfile = lusophoneProfile(
  { firstName: 'Hodan', lastName: 'Abdillahi' },
  '+253 77 81 29 04',
  {
    street: 'Rue de Bender',
    area: 'Quartier 2',
    city: 'Ali Sabieh',
    region: 'Ali Sabieh',
    country: 'DJ',
  },
  'DJF',
  3600000,
);
const comorianProfile = lusophoneProfile(
  { firstName: 'Zaïnaba', lastName: 'Soilihi' },
  '+269 321 23 45',
  {
    street: 'Rue de la Corniche',
    area: 'Badjanani',
    city: 'Moroni',
    region: 'Grande Comore',
    country: 'KM',
  },
  'KMF',
  3000000,
);
const kinshasaProfile = lusophoneProfile(
  { firstName: 'Grace', lastName: 'Ilunga' },
  '+243 81 234 5678',
  {
    street: 'Avenue de la Justice',
    number: '12',
    area: 'Golf',
    city: 'Lubumbashi',
    region: 'Haut-Katanga',
    country: 'CD',
  },
  'USD',
  18000,
);
const brazzavilleProfile = lusophoneProfile(
  { firstName: 'Merveille', lastName: 'Mabiala' },
  '06 612 34 56',
  {
    street: '12, rue Kakamoueka',
    area: 'Moukondo',
    city: 'Dolisie',
    region: 'Niari',
    country: 'CG',
  },
  'XAF',
  9000000,
);
const austrianJob = jobIn('Acme Austria', 'Wien');
const swissJob = jobIn('Acme Switzerland', 'Genève');
const liechtensteinJob = jobIn('Acme Liechtenstein', 'Vaduz');
const luxembourgJob = jobIn('Acme Luxembourg', 'Luxembourg, Luxembourg');
const belgianJob = jobIn('Acme Belgium', 'Antwerpen');

/**
 * Someone living in Moscow whose registration (прописка) is in Kazan, with a patronymic. The
 * registered address comes first in Your details, so a field that took the first address would
 * show the mix-up; the name order shows in ФИО.
 */
const russianProfile = [
  {
    kind: 'person',
    data: { firstName: 'Иван', lastName: 'Иванов', middleName: 'Иванович' },
  },
  { kind: 'email', data: { address: 'ivan.ivanov@example.com', primary: true } },
  { kind: 'phone', data: { number: '+7 912 345-67-89', primary: true } },
  {
    kind: 'address',
    data: {
      street: 'ул. Ленина',
      number: '12',
      building: 'корп. 3',
      unit: '45',
      city: 'Казань',
      region: 'Республика Татарстан',
      postalCode: '420111',
      country: 'RU',
      registered: true,
    },
  },
  {
    kind: 'address',
    data: {
      street: 'ул. Тверская',
      number: '7',
      building: 'стр. 2',
      unit: '15',
      city: 'Москва',
      region: 'Москва',
      postalCode: '125009',
      country: 'RU',
    },
  },
  {
    kind: 'availability',
    data: { salaryAmount: 250000, salaryCurrency: 'RUB', salaryPeriod: 'month' },
  },
  { kind: 'eeo', data: { gender: 'male', ethnicity: 'white' } },
];

const russianJob = JSON.stringify({
  ...JSON.parse(acmeJob),
  company: 'Acme Russia',
  location: 'Moscow',
});

/** Иван Иванович Иванов, with a patronymic: the name every Russian-language form row uses. */
const ivanov = {
  kind: 'person',
  data: { firstName: 'Иван', lastName: 'Иванов', middleName: 'Иванович' },
};

/**
 * Someone living in Gomel whose registration is in Brest, both regions saved under the bundled
 * data's Belarusian names. The registered address comes first in Your details.
 */
const belarusianProfile = [
  ivanov,
  { kind: 'email', data: { address: 'ivan.ivanov@example.com', primary: true } },
  { kind: 'phone', data: { number: '+375 29 123-45-67', primary: true } },
  {
    kind: 'address',
    data: {
      street: 'ул. Ленина',
      number: '5',
      unit: '3',
      city: 'Брест',
      region: 'Брэсцкая вобласць',
      postalCode: '224005',
      country: 'BY',
      registered: true,
    },
  },
  {
    kind: 'address',
    data: {
      street: 'ул. Советская',
      number: '21',
      unit: '8',
      city: 'Гомель',
      region: 'Гомельская вобласць',
      postalCode: '246050',
      country: 'BY',
    },
  },
  {
    kind: 'availability',
    data: { salaryAmount: 4000, salaryCurrency: 'BYN', salaryPeriod: 'month' },
  },
  { kind: 'eeo', data: { gender: 'male', ethnicity: 'white' } },
];

const belarusianJob = JSON.stringify({
  ...JSON.parse(acmeJob),
  company: 'Acme Belarus',
  location: 'Minsk',
});

/**
 * Someone living in Karaganda (region saved under its Kazakh name) whose registration (прописка)
 * is in Astana, with one of the newer letter-digit postal codes. The registered address comes
 * first in Your details.
 */
const kazakhProfile = [
  ivanov,
  { kind: 'email', data: { address: 'ivan.ivanov@example.com', primary: true } },
  { kind: 'phone', data: { number: '+7 701 234 56 78', primary: true } },
  {
    kind: 'address',
    data: {
      street: 'пр. Мангилик Ел',
      number: '55',
      unit: '12',
      city: 'Астана',
      region: 'Астана',
      postalCode: 'Z05T3E2',
      country: 'KZ',
      registered: true,
    },
  },
  {
    kind: 'address',
    data: {
      street: 'ул. Ерубаева',
      number: '12',
      unit: '5',
      city: 'Караганда',
      region: 'Қарағанды облысы',
      postalCode: '100000',
      country: 'KZ',
    },
  },
  {
    kind: 'availability',
    data: { salaryAmount: 900000, salaryCurrency: 'KZT', salaryPeriod: 'month' },
  },
  { kind: 'eeo', data: { gender: 'male', ethnicity: 'white' } },
];

const kazakhJob = JSON.stringify({
  ...JSON.parse(acmeJob),
  company: 'Acme Kazakhstan',
  location: 'Almaty',
});

/**
 * Someone living in Bishkek whose registration (прописка) is in Osh. The registered address comes
 * first in Your details.
 */
const kyrgyzProfile = [
  ivanov,
  { kind: 'email', data: { address: 'ivan.ivanov@example.com', primary: true } },
  { kind: 'phone', data: { number: '+996 555 123 456', primary: true } },
  {
    kind: 'address',
    data: {
      street: 'ул. Ленина',
      number: '205',
      unit: '4',
      city: 'Ош',
      postalCode: '723500',
      country: 'KG',
      registered: true,
    },
  },
  {
    kind: 'address',
    data: {
      street: 'ул. Киевская',
      number: '96',
      unit: '10',
      city: 'Бишкек',
      postalCode: '720040',
      country: 'KG',
    },
  },
  {
    kind: 'availability',
    data: { salaryAmount: 120000, salaryCurrency: 'KGS', salaryPeriod: 'month' },
  },
  { kind: 'eeo', data: { gender: 'male', ethnicity: 'white' } },
];

const kyrgyzJob = JSON.stringify({
  ...JSON.parse(acmeJob),
  company: 'Acme Kyrgyzstan',
  location: 'Bishkek',
});

/**
 * The stand-in model's answer when Alex asks what fields its code can't place ask for
 * (`classify_fields`): "Handphone" is the person's own phone, anything else unsure.
 */
function placeHandphone(request: ChatRequest): string {
  const messages = request.body.messages as { role: string; content: string }[];
  const input = JSON.parse(messages.find(({ role }) => role === 'user')!.content) as {
    page: { fields: { ref: string; label: string }[] };
    ask: string[];
  };
  const ref = input.page.fields.find(({ label }) => label === 'Handphone')?.ref;
  return JSON.stringify({
    fields: input.ask.map((id) =>
      id === ref ? { id, key: 'phone', whose: 'self' } : { id, key: null, whose: 'unsure' },
    ),
  });
}

/** Your details, a resume, a job in another country, and its documents approved. */
async function documentsApproved(
  page: Page,
  { profile, job, code }: { profile: unknown[]; job: string; code: string },
  atReview?: () => Promise<void>,
) {
  await page.evaluate(async (items) => {
    await window.api.settings.set({ use_local: true, use_openrouter: false });
    for (const item of items) await window.api.personal.add(item as never);
  }, profile);
  models.state.answers = [developer, job];
  await page.getByRole('navigation').getByRole('button', { name: 'Resumes' }).click();
  await page
    .locator('input[type=file]')
    .setInputFiles(join(root, 'tests/fixtures/resumes/developer.docx'));
  await expect(page.getByText(/^Ready/)).toHaveCount(1);
  await page.getByRole('navigation').getByRole('button', { name: 'Jobs' }).click();
  await page.getByLabel('Links to job postings').fill(`${site.url}/${code}/jobs/1`);
  await page.getByRole('button', { name: 'Add jobs' }).click();
  await expect(page.getByText('Ready', { exact: true })).toBeVisible();
  models.state.answers = [fits, tailored, letter];
  await page.getByRole('button', { name: 'Prepare documents Senior Engineer' }).click();
  await expect(page.getByRole('heading', { name: 'Check your documents' })).toBeVisible();
  await atReview?.();
  await page.getByRole('button', { name: 'Approve documents' }).click();
  await expect(page.getByRole('region', { name: 'Apply' })).toContainText(
    'Alex never sends an application.',
  );
}

const japan = { profile: japaneseProfile, job: japaneseJob, code: 'jp' };
const brazil = { profile: brazilianProfile, job: brazilianJob, code: 'br' };
const egypt = { profile: egyptianProfile, job: egyptianJob, code: 'eg' };
const indonesia = { profile: indonesianProfile, job: indonesianJob, code: 'id' };
const vietnam = { profile: vietnameseProfile, job: vietnameseJob, code: 'vn' };
const pakistan = { profile: pakistaniProfile, job: pakistaniJob, code: 'pk' };
const bangladesh = { profile: bangladeshiProfile, job: bangladeshiJob, code: 'bd' };
const china = { profile: chineseProfile, job: chineseJob, code: 'cn' };
const singapore = { profile: singaporeanProfile, job: singaporeanJob, code: 'sg' };
const germany = { profile: germanProfile, job: germanJob, code: 'de' };
const austria = { profile: austrianProfile, job: austrianJob, code: 'at' };
const switzerland = { profile: swissProfile, job: swissJob, code: 'ch' };
const liechtenstein = { profile: liechtensteinProfile, job: liechtensteinJob, code: 'li' };
const luxembourg = { profile: luxembourgProfile, job: luxembourgJob, code: 'lu' };
const belgium = { profile: belgianProfile, job: belgianJob, code: 'be' };
const portugal = { profile: portugueseProfile, job: portugueseJob, code: 'pt' };
const angola = { profile: angolanProfile, job: jobIn('Acme Angola', 'Luanda'), code: 'ao' };
const mozambique = {
  profile: mozambicanProfile,
  job: jobIn('Acme Mozambique', 'Maputo'),
  code: 'mz',
};
const capeVerde = {
  profile: capeVerdeanProfile,
  job: jobIn('Acme Cabo Verde', 'Praia'),
  code: 'cv',
};
const guineaBissau = {
  profile: bissauGuineanProfile,
  job: jobIn('Acme Guiné-Bissau', 'Bissau'),
  code: 'gw',
};
const saoTome = {
  profile: saoTomeanProfile,
  job: jobIn('Acme São Tomé', 'São Tomé'),
  code: 'st',
};
const timorLeste = { profile: timoreseProfile, job: jobIn('Acme Timor-Leste', 'Díli'), code: 'tl' };
const equatorialGuinea = {
  profile: equatoguineanProfile,
  job: jobIn('Acme Guinea Ecuatorial', 'Malabo'),
  code: 'gq',
};
const argentina = {
  profile: argentineProfile,
  job: jobIn('Acme Argentina', 'Buenos Aires'),
  code: 'ar',
};
const chile = { profile: chileanProfile, job: jobIn('Acme Chile', 'Santiago, Chile'), code: 'cl' };
const colombia = { profile: colombianProfile, job: jobIn('Acme Colombia', 'Bogotá'), code: 'co' };
const peru = { profile: peruvianProfile, job: jobIn('Acme Perú', 'Lima'), code: 'pe' };
const guatemala = {
  profile: guatemalanProfile,
  job: jobIn('Acme Guatemala', 'Ciudad de Guatemala'),
  code: 'gt',
};
const costaRica = {
  profile: costaRicanProfile,
  job: jobIn('Acme Costa Rica', 'Heredia'),
  code: 'cr',
};
const elSalvador = {
  profile: salvadoranProfile,
  job: jobIn('Acme El Salvador', 'Santa Tecla'),
  code: 'sv',
};
const honduras = {
  profile: honduranProfile,
  job: jobIn('Acme Honduras', 'Tegucigalpa'),
  code: 'hn',
};
/** Someone in Canada with US equal-opportunity answers saved, which must fill nothing there. */
const inCanada = (
  person: { firstName: string; lastName: string },
  address: Record<string, string>,
) => [
  ...lusophoneProfile(person, '+1 416 555 0142', address, 'CAD', 98000),
  { kind: 'authorization', data: { country: 'CA', authorized: 'yes', needsSponsorship: 'no' } },
];
const canada = {
  profile: inCanada(
    { firstName: 'Sarah', lastName: 'MacLeod' },
    {
      street: '123 Main Street',
      city: 'Toronto',
      region: 'ON',
      postalCode: 'M5V 2T6',
      country: 'CA',
    },
  ),
  job: jobIn('Acme Canada', 'Toronto, ON'),
  code: 'ca',
};
const quebec = {
  profile: inCanada(
    { firstName: 'Geneviève', lastName: 'Tremblay' },
    {
      street: '45, rue Saint-Jean',
      city: 'Québec',
      region: 'Quebec',
      postalCode: 'G1R 1P7',
      country: 'CA',
    },
  ),
  job: jobIn('Acme Québec', 'Québec, QC'),
  code: 'cafr',
};
const haiti = {
  profile: lusophoneProfile(
    { firstName: 'Wideline', lastName: 'Pierre' },
    '+509 34 12 3456',
    {
      street: 'Rue Samba 1',
      area: 'Delmas 33',
      city: 'Delmas',
      region: 'Ouest',
      postalCode: '6120',
      country: 'HT',
    },
    'HTG',
    900000,
  ),
  job: jobIn('Acme Haïti', 'Port-au-Prince'),
  code: 'ht',
};
const nicaragua = {
  profile: nicaraguanProfile,
  job: jobIn('Acme Nicaragua', 'Managua'),
  code: 'ni',
};
const panama = {
  profile: panamanianProfile,
  job: jobIn('Acme Panamá', 'Ciudad de Panamá'),
  code: 'pa',
};
const bolivia = {
  profile: bolivianProfile,
  job: jobIn('Acme Bolivia', 'Cochabamba'),
  code: 'bo',
};
const dominicanRepublic = {
  profile: dominicanProfile,
  job: jobIn('Acme Dominicana', 'Santo Domingo'),
  code: 'do',
};
const ecuador = { profile: ecuadorianProfile, job: jobIn('Acme Ecuador', 'Quito'), code: 'ec' };
const france = {
  profile: lusophoneProfile(
    { firstName: 'Camille', lastName: 'Moreau' },
    '+33 6 12 34 56 78',
    {
      street: 'rue de Rivoli',
      number: '12 bis',
      unit: 'Bâtiment B, 3e étage',
      city: 'Paris',
      postalCode: '75004',
      country: 'FR',
    },
    'EUR',
    48000,
  ),
  job: jobIn('Acme France', 'Paris'),
  code: 'fr',
};
const monaco = {
  profile: lusophoneProfile(
    { firstName: 'Hugo', lastName: 'Rossi' },
    '+377 6 12 34 56 78',
    {
      street: "avenue de l'Hermitage",
      number: '1',
      city: 'Monaco',
      postalCode: '98000',
      country: 'MC',
    },
    'EUR',
    54000,
  ),
  job: jobIn('Acme Monaco', 'Monaco'),
  code: 'mc',
};
const uruguay = {
  profile: uruguayanProfile,
  job: jobIn('Acme Uruguay', 'Montevideo'),
  code: 'uy',
};
const paraguay = {
  profile: paraguayanProfile,
  job: jobIn('Acme Paraguay', 'Asunción, Paraguay'),
  code: 'py',
};
const venezuela = {
  profile: venezuelanProfile,
  job: jobIn('Acme Venezuela', 'Caracas'),
  code: 've',
};
const ivoryCoast = { profile: ivorianProfile, job: jobIn('Acme Ivoire', 'Abidjan'), code: 'ci' };
const drCongo = {
  profile: kinshasaProfile,
  job: jobIn('Acme Kinshasa', 'Kinshasa, RDC'),
  code: 'cd',
};
const republicOfTheCongo = {
  profile: brazzavilleProfile,
  job: jobIn('Acme Brazzaville', 'Brazzaville, Congo'),
  code: 'cg',
};
const senegal = { profile: senegaleseProfile, job: jobIn('Acme Sénégal', 'Dakar'), code: 'sn' };
const cameroon = {
  profile: cameroonianProfile,
  job: jobIn('Acme Cameroon', 'Bamenda'),
  code: 'cm',
};
const francophoneCameroon = {
  profile: francophoneCameroonianProfile,
  job: jobIn('Acme Cameroun', 'Douala'),
  code: 'cmfr',
};
const gabon = { profile: gaboneseProfile, job: jobIn('Acme Gabon', 'Libreville'), code: 'ga' };
const mali = { profile: malianProfile, job: jobIn('Acme Mali', 'Bamako'), code: 'ml' };
const burkinaFaso = {
  profile: burkinabeProfile,
  job: jobIn('Acme Burkina', 'Ouagadougou'),
  code: 'bf',
};
const benin = { profile: benineseProfile, job: jobIn('Acme Bénin', 'Cotonou'), code: 'bj' };
const togo = { profile: togoleseProfile, job: jobIn('Acme Togo', 'Lomé'), code: 'tg' };
const madagascar = {
  profile: malagasyProfile,
  job: jobIn('Acme Madagascar', 'Antananarivo'),
  code: 'mg',
};
const australia = {
  profile: australianProfile,
  job: jobIn('Acme Australia', 'Parramatta NSW 2150'),
  code: 'au',
};
const newZealand = {
  profile: newZealandProfile,
  job: jobIn('Acme Aotearoa', 'Christchurch, Canterbury'),
  code: 'nz',
};
const southAfrica = {
  profile: southAfricanProfile,
  job: jobIn('Acme South Africa', 'Newcastle, KwaZulu-Natal'),
  code: 'za',
};
const namibia = { profile: namibianProfile, job: jobIn('Acme Namibia', 'Windhoek'), code: 'na' };
const botswana = { profile: botswananProfile, job: jobIn('Acme Botswana', 'Gaborone'), code: 'bw' };
const nigeria = {
  profile: nigerianProfile,
  job: jobIn('Acme Lagos', 'Ikeja, Lagos'),
  code: 'ng',
};
const ghana = {
  profile: ghanaianProfile,
  job: jobIn('Acme Kumasi', 'Kumasi, Ashanti'),
  code: 'gh',
};
const philippines = {
  profile: philippineProfile,
  job: jobIn('Acme Makati', 'Makati, Metro Manila'),
  code: 'ph',
};
const kenya = {
  profile: kenyanProfile,
  job: jobIn('Acme Kenya', 'Westlands, Nairobi'),
  code: 'ke',
};
const uganda = { profile: ugandanProfile, job: jobIn('Acme Uganda', 'Kampala'), code: 'ug' };
const tanzania = {
  profile: tanzanianProfile,
  job: jobIn('Acme Tanzania', 'Dar es Salaam'),
  code: 'tz',
};
const zambia = {
  profile: zambianProfile,
  job: jobIn('Acme Zambia', 'Lusaka'),
  code: 'zm',
};
const zimbabwe = {
  profile: zimbabweanProfile,
  job: jobIn('Acme Zimbabwe', 'Avondale, Harare'),
  code: 'zw',
};
const malawi = {
  profile: malawianProfile,
  job: jobIn('Acme Malawi', 'Area 47, Lilongwe'),
  code: 'mw',
};
const mauritius = {
  profile: mauritianProfile,
  job: jobIn('Acme Mauritius', 'Curepipe'),
  code: 'mu',
};
const lesotho = { profile: basothoProfile, job: jobIn('Acme Maseru', 'Maseru'), code: 'ls' };
const eswatini = {
  profile: swaziProfile,
  job: jobIn('Acme Mbabane', 'Mbabane, Eswatini'),
  code: 'sz',
};
const southSudan = {
  profile: southSudaneseProfile,
  job: jobIn('Acme Juba', 'Juba, South Sudan'),
  code: 'ss',
};
const sudan = { profile: sudaneseProfile, job: jobIn('Acme Khartoum', 'Port Sudan'), code: 'sd' };
const arabicSudan = {
  profile: sudaneseProfile,
  job: jobIn('Acme Khartoum', 'Khartoum, Sudan'),
  code: 'sdar',
};
const kuwait = {
  profile: kuwaitiProfile,
  job: jobIn('Acme Kuwait', 'Salmiya, Kuwait'),
  code: 'kw',
};
const bahrain = { profile: bahrainiProfile, job: jobIn('Acme Manama', 'Manama'), code: 'bh' };
const oman = { profile: omaniProfile, job: jobIn('Acme Muscat', 'Muscat, Oman'), code: 'om' };
const arabicOman = {
  profile: omaniProfile,
  job: jobIn('Acme Muscat', 'مسقط، عمان'),
  code: 'omar',
};
const unitedArabEmirates = {
  profile: emiratiProfile,
  job: jobIn('Acme Dubai', 'Dubai, United Arab Emirates'),
  code: 'ae',
};
const arabicEmirates = {
  profile: emiratiProfile,
  job: jobIn('Acme Dubai', 'Dubai, UAE'),
  code: 'aear',
};
const qatar = { profile: qatariProfile, job: jobIn('Acme Doha', 'Doha, Qatar'), code: 'qa' };
const saudiArabia = {
  profile: saudiProfile,
  job: jobIn('Acme Riyadh', 'Riyadh, Saudi Arabia'),
  code: 'sa',
};
const arabicSaudiArabia = {
  profile: saudiProfile,
  job: jobIn('Acme Riyadh', 'Al Khobar'),
  code: 'saar',
};
const yemen = { profile: yemeniProfile, job: jobIn('Acme Yemen', "Sana'a, Yemen"), code: 'ye' };
const arabicYemen = {
  profile: yemeniProfile,
  job: jobIn('Acme Aden', 'Aden, Yemen'),
  code: 'year',
};
const iraq = { profile: iraqiProfile, job: jobIn('Acme Baghdad', 'Baghdad, Iraq'), code: 'iq' };
const arabicIraq = {
  profile: iraqiProfile,
  job: jobIn('Acme Basra', 'البصرة، العراق'),
  code: 'iqar',
};
const syria = {
  profile: syrianProfile,
  job: jobIn('Acme Damascus', 'Damascus, Syria'),
  code: 'sy',
};
const arabicSyria = {
  profile: syrianProfile,
  job: jobIn('Acme Aleppo', 'حلب، سوريا'),
  code: 'syar',
};
const jordan = { profile: jordanianProfile, job: jobIn('Acme Amman', 'Amman, Jordan'), code: 'jo' };
const palestine = {
  profile: palestinianProfile,
  job: jobIn('Acme Ramallah', 'Ramallah, Palestine'),
  code: 'ps',
};
const lebanon = {
  profile: lebaneseProfile,
  job: jobIn('Acme Beirut', 'Beirut, Lebanon'),
  code: 'lb',
};
const frenchLebanon = {
  profile: lebaneseProfile,
  job: jobIn('Acme Beyrouth', 'Beyrouth, Liban'),
  code: 'lbfr',
};
const libya = {
  profile: libyanProfile,
  job: jobIn('Acme Benghazi', 'Benghazi, Libya'),
  code: 'ly',
};
const arabicLibya = {
  profile: libyanProfile,
  job: jobIn('Acme Tripoli', 'طرابلس، ليبيا'),
  code: 'lyar',
};
const mauritania = {
  profile: mauritanianProfile,
  job: jobIn('Acme Nouakchott', 'Nouakchott, Mauritanie'),
  code: 'mr',
};
const arabicMauritania = {
  profile: mauritanianProfile,
  job: jobIn('Acme Nouadhibou', 'نواذيبو، موريتانيا'),
  code: 'mrar',
};
const somalia = {
  profile: somaliProfile,
  job: jobIn('Acme Mogadishu', 'Mogadishu, Somalia'),
  code: 'so',
};
const liberia = {
  profile: liberianProfile,
  job: jobIn('Acme Liberia', 'Monrovia, Liberia'),
  code: 'lr',
};
const sierraLeone = {
  profile: sierraLeoneanProfile,
  job: jobIn('Acme Sierra Leone', 'Freetown'),
  code: 'sl',
};
const theGambia = { profile: gambianProfile, job: jobIn('Acme Gambia', 'Banjul'), code: 'gm' };
const malta = { profile: malteseProfile, job: jobIn('Acme Malta', 'Sliema, Malta'), code: 'mt' };
const jamaica = {
  profile: jamaicanProfile,
  job: jobIn('Acme Jamaica', 'Kingston, Jamaica'),
  code: 'jm',
};
const theBahamas = {
  profile: bahamianProfile,
  job: jobIn('Acme Bahamas', 'Nassau, Bahamas'),
  code: 'bs',
};
const belize = { profile: belizeanProfile, job: jobIn('Acme Belize', 'Belize City'), code: 'bz' };
const guyana = {
  profile: guyaneseProfile,
  job: jobIn('Acme Guyana', 'Georgetown, Guyana'),
  code: 'gy',
};
const trinidadAndTobago = {
  profile: trinidadianProfile,
  job: jobIn('Acme Trinidad', 'San Fernando, Trinidad'),
  code: 'tt',
};
const barbados = {
  profile: barbadianProfile,
  job: jobIn('Acme Barbados', 'Warrens, St. Michael'),
  code: 'bb',
};
const grenada = {
  profile: grenadianProfile,
  job: jobIn('Acme Grenada', "St. George's, Grenada"),
  code: 'gd',
};
const saintVincent = {
  profile: vincentianProfile,
  job: jobIn('Acme Kingstown', 'Kingstown, St. Vincent'),
  code: 'vc',
};
const antigua = {
  profile: antiguanProfile,
  job: jobIn('Acme Antigua', "St. John's, Antigua"),
  code: 'ag',
};
const dominica = {
  profile: dominicaProfile,
  job: jobIn('Acme Dominica', 'Roseau, Dominica'),
  code: 'dm',
};
const saintKitts = {
  profile: kittitianProfile,
  job: jobIn('Acme St. Kitts', 'Basseterre'),
  code: 'kn',
};
const saintLucia = {
  profile: saintLucianProfile,
  job: jobIn('Acme St. Lucia', 'Castries'),
  code: 'lc',
};
const fiji = { profile: fijianProfile, job: jobIn('Acme Fiji', 'Suva'), code: 'fj' };
const papuaNewGuinea = {
  profile: papuaNewGuineanProfile,
  job: jobIn('Acme PNG', 'Port Moresby, Papua New Guinea'),
  code: 'pg',
};
const solomonIslands = {
  profile: solomonIslandsProfile,
  job: jobIn('Acme Solomon Islands', 'Honiara'),
  code: 'sb',
};
const samoa = { profile: samoanProfile, job: jobIn('Acme Samoa', 'Apia, Samoa'), code: 'ws' };
const tonga = { profile: tonganProfile, job: jobIn('Acme Tonga', "Nuku'alofa"), code: 'to' };
const tuvalu = { profile: tuvaluanProfile, job: jobIn('Acme Tuvalu', 'Funafuti'), code: 'tv' };
const kiribati = {
  profile: kiribatiProfile,
  job: jobIn('Acme Kiribati', 'South Tarawa, Kiribati'),
  code: 'ki',
};
const nauru = { profile: nauruanProfile, job: jobIn('Acme Nauru', 'Yaren, Nauru'), code: 'nr' };
const marshallIslands = {
  profile: marshalleseProfile,
  job: jobIn('Acme Majuro', 'Majuro, MH 96960'),
  code: 'mh',
};
const micronesia = {
  profile: micronesianProfile,
  job: jobIn('Acme Pohnpei', 'Kolonia, Pohnpei FM 96941'),
  code: 'fm',
};
const palau = { profile: palauanProfile, job: jobIn('Acme Palau', 'Koror, Palau'), code: 'pw' };
const unitedKingdom = {
  profile: britishProfile,
  job: jobIn('Acme UK', 'Manchester, England'),
  code: 'gb',
};
const ireland = { profile: irishProfile, job: jobIn('Acme Ireland', 'Dublin 4'), code: 'ie' };
const seychelles = {
  profile: seychelloisProfile,
  job: jobIn('Acme Seychelles', 'Victoria, Mahé'),
  code: 'sc',
};
const vanuatu = { profile: vanuatuProfile, job: jobIn('Acme Vanuatu', 'Port Vila'), code: 'vu' };
const burundi = { profile: burundianProfile, job: jobIn('Acme Burundi', 'Bujumbura'), code: 'bi' };
const rwanda = { profile: rwandanProfile, job: jobIn('Acme Rwanda', 'Kigali'), code: 'rw' };
const guinea = {
  profile: guineanProfile,
  job: jobIn('Acme Guinée', 'Conakry, Guinée'),
  code: 'gn',
};
const centralAfricanRepublic = {
  profile: centralAfricanProfile,
  job: jobIn('Acme Bangui', 'Bangui, RCA'),
  code: 'cf',
};
const niger = { profile: nigerienProfile, job: jobIn('Acme Niamey', 'Niamey, Niger'), code: 'ne' };
const chad = { profile: chadianProfile, job: jobIn('Acme Tchad', 'Moundou'), code: 'td' };
const arabicChad = { profile: chadianProfile, job: jobIn('Acme Tchad', "N'Djamena"), code: 'tdar' };
const djibouti = {
  profile: djiboutianProfile,
  job: jobIn('Acme Djibouti', 'Djibouti-ville'),
  code: 'dj',
};
const arabicDjibouti = {
  profile: djiboutianProfile,
  job: jobIn('Acme Djibouti', 'Ali Sabieh'),
  code: 'djar',
};
const morocco = {
  profile: moroccanProfile,
  job: jobIn('Acme Maroc', 'Casablanca, Maroc'),
  code: 'ma',
};
const algeria = {
  profile: algerianProfile,
  job: jobIn('Acme Algérie', 'Alger, Algérie'),
  code: 'dz',
};
const tunisia = {
  profile: tunisianProfile,
  job: jobIn('Acme Tunisie', 'Tunis, Tunisie'),
  code: 'tn',
};
const comoros = { profile: comorianProfile, job: jobIn('Acme Comores', 'Moroni'), code: 'km' };
const spain = {
  profile: lusophoneProfile(
    { firstName: 'Lucía', lastName: 'Ortega Vidal' },
    '+34 612 34 56 78',
    {
      street: 'Calle Huertas',
      number: '18',
      unit: '4.º C',
      city: 'Madrid',
      region: 'Madrid',
      postalCode: '28014',
      country: 'ES',
    },
    'EUR',
    36000,
  ),
  job: jobIn('Acme España', 'Madrid'),
  code: 'es',
};
const mexico = {
  profile: lusophoneProfile(
    { firstName: 'Diego', lastName: 'Ramos Pérez' },
    '+52 55 1234 5678',
    {
      street: 'Urión',
      number: '30',
      unit: '4',
      area: 'Tlatilco',
      city: 'Ciudad de México',
      region: 'Ciudad de México',
      postalCode: '02860',
      country: 'MX',
    },
    'MXN',
    480000,
  ),
  job: jobIn('Acme México', 'Ciudad de México'),
  code: 'mx',
};
const russia = { profile: russianProfile, job: russianJob, code: 'ru' };
const belarus = { profile: belarusianProfile, job: belarusianJob, code: 'by' };
const kazakhstan = { profile: kazakhProfile, job: kazakhJob, code: 'kz' };
const kyrgyzstan = { profile: kyrgyzProfile, job: kyrgyzJob, code: 'kg' };

test.describe('Japan', () => {
  test('fills a Japanese form and leaves ID and sensitive fields', async ({ launch }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await documentsApproved(page, japan);
    const before = models.chats.length;
    const apply = page.getByRole('region', { name: 'Apply' });
    await apply.getByRole('button', { name: 'Apply for this job' }).click();
    await apply.getByRole('button', { name: 'Fill it for me' }).click();

    await expect(apply).toContainText('Alex stopped before sending.', { timeout: 120_000 });
    const table = apply.getByRole('table');
    for (const value of ['山田', '花子', 'ヤマダ', 'ハナコ', '100-0001', '千代田ハイツ101']) {
      await expect(table).toContainText(value);
    }
    const yourself = apply.getByRole('list', { name: 'Fill these in yourself before you send' });
    await expect(yourself.getByRole('listitem')).toHaveText([
      'マイナンバー',
      '生年月日',
      '性別',
      '本籍',
      '写真',
    ]);
    for (const theme of ['light', 'dark'] as const) {
      await showTheme(page, theme);
      expect(await violationsOn(page), theme).toEqual([]);
    }
    await page.evaluate(() => window.api.settings.set({ ui_language: 'ar' }));
    await expect.poll(() => page.evaluate(() => document.documentElement.dir)).toBe('rtl');
    await expect(
      page.getByRole('main').getByRole('listitem').filter({ hasText: 'マイナンバー' }),
    ).toBeVisible();
    for (const theme of ['light', 'dark'] as const) {
      await showTheme(page, theme);
      expect(await violationsOn(page), `${theme}, right to left`).toEqual([]);
    }

    // What the form in the browser holds: the name, its reading and the address in parts, and
    // nothing for the person's own.
    await expect.poll(() => site.state.forms.jp.building).toBe('千代田ハイツ101');
    expect(site.state.forms.jp).toMatchObject({
      sei: '山田',
      mei: '花子',
      seiKana: 'ヤマダ',
      meiKana: 'ハナコ',
      email: 'hanako.yamada@example.com',
      postal: '100-0001',
      prefecture: '東京都',
      city: '千代田区',
      banchi: '1-1',
      myNumber: '',
      dob: '',
      gender: '',
      honseki: '',
    });
    expect(site.state.forms.jp.phone?.replace(/\D/g, '')).toContain('9012345678');
    expect(site.state.submitted).toBe(false);
    // Nothing was drafted, so no model saw the form.
    expect(models.chats.length - before).toBe(0);
  });

  test('resume for a Japanese job has photo and birth date spots', async ({ launch }) => {
    const { app, page } = await launch(env());
    // The review says the resume has a space for each, for the person to fill in.
    await documentsApproved(page, japan, async () => {
      await expect(page.getByTestId('country-conventions')).toHaveText(
        'Written for a job in Japan, where employers expect a photo and date of birth on a resume. ' +
          'Your resume has a labeled empty space for each; add them yourself in the Word file.',
      );
    });
    const userData = await app.evaluate(({ app: electron }) => electron.getPath('userData'));
    // Main writes the six files once the documents are approved: the resume, the letter and the
    // Japanese resume form (履歴書), each as PDF and Word.
    const files = join(userData, 'files');
    const listed = () => {
      const name = existsSync(files)
        ? readdirSync(files).find((folder) => folder.startsWith('Acme_Japan_'))
        : undefined;
      return name ? readdirSync(join(files, name)).map((file) => join(files, name, file)) : [];
    };
    await expect.poll(() => listed().filter((file) => /\.(pdf|docx)$/.test(file))).toHaveLength(6);
    const named = (kind: RegExp, extension: string) => {
      const path = listed().find(
        (file) => kind.test(basename(file)) && file.endsWith(`.${extension}`),
      );
      expect(path, listed().join(', ')).toBeDefined();
      return readFileSync(path!);
    };

    // The Word file: a labelled box for the photo, a labelled line for the date of birth.
    const docx = await JSZip.loadAsync(named(/Resume/, 'docx'));
    const xml = await docx.file('word/document.xml')!.async('string');
    expect(xml).toContain('Photo');
    expect(xml).toContain('Date of birth');
    // The PDF too.
    const pdf = named(/Resume/, 'pdf');
    const text = readPdfRuns(pdf).flat().join(' ');
    expect(text).toContain('Photo');
    expect(text).toContain('Date of birth');
    // The letter has neither.
    const letterXml = await (
      await JSZip.loadAsync(named(/Letter/i, 'docx'))
    )
      .file('word/document.xml')!
      .async('string');
    expect(letterXml).not.toContain('Date of birth');

    // The 履歴書: the name family name first with its reading, the address, the history from the
    // resume, and the letter's body; the photo, date of birth and gender left empty and labelled.
    const formXml = await (
      await JSZip.loadAsync(named(/履歴書_定型/, 'docx'))
    )
      .file('word/document.xml')!
      .async('string');
    // The PDF's text comes out in runs, split between Japanese words: compared without spaces.
    const squash = (text: string) => text.replace(/\s+/g, '');
    const formPdf = squash(
      readPdfRuns(named(/履歴書_定型/, 'pdf'))
        .flat()
        .join(''),
    );
    for (const text of [squash(formXml), formPdf]) {
      for (const value of [
        '山田 花子',
        'やまだ はなこ',
        '〒100-0001',
        '千代田区',
        '学歴',
        '入学',
        '職歴',
        '以上',
        'I would like to bring my experience to your team.',
        '写真をはる位置',
        '生年月日',
        '※性別',
      ]) {
        expect(text, value).toContain(squash(value));
      }
      // Nothing Alex never keeps, though the person once saved a US gender answer.
      for (const value of ['female', '女性', '男性', 'DearHiringManager', 'Sincerely']) {
        expect(text, value).not.toContain(value);
      }
    }
    // The history in date order, from the resume's own entries.
    expect(formPdf).toContain(
      squash(
        '2013 Texas State University Computer Science 入学 2017 Texas State University ' +
          'Computer Science B.S. 卒業 職歴 2017 7 Bluebonnet Apps LLC 入社',
      ),
    );
    expect(formPdf).toContain(
      squash('Lantern Freight Systems 入社 Senior Software Engineer 現在に至る 以上'),
    );

    // The review lists them with the others.
    const documents = page.getByRole('region', { name: 'Your documents' });
    await expect(documents.getByText('Rirekisho (Japanese resume form), PDF')).toBeVisible();
    await expect(documents.getByText('Rirekisho (Japanese resume form), Word')).toBeVisible();
  });
});

test.describe('Brazil', () => {
  test('fills a Brazilian form and leaves ID and sensitive fields', async ({ launch }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    // Brazilian resumes often hold a date of birth: the review says so, and Alex leaves it out.
    await documentsApproved(page, brazil, async () => {
      await expect(page.getByTestId('country-conventions')).toHaveText(
        'Written for a job in Brazil. If employers there expect a photo or date of birth, add ' +
          'them yourself; Alex leaves them out.',
      );
    });
    const before = models.chats.length;
    const apply = page.getByRole('region', { name: 'Apply' });
    await apply.getByRole('button', { name: 'Apply for this job' }).click();
    await apply.getByRole('button', { name: 'Fill it for me' }).click();

    await expect(apply).toContainText('Alex stopped before sending.', { timeout: 120_000 });
    const table = apply.getByRole('table');
    for (const value of ['01310-100', 'Avenida Paulista', 'apto 45', 'Bela Vista', '15000']) {
      await expect(table).toContainText(value);
    }
    const yourself = apply.getByRole('list', { name: 'Fill these in yourself before you send' });
    await expect(yourself.getByRole('listitem')).toHaveText([
      'Nome social',
      'CPF',
      'RG',
      'Data de nascimento',
      'Cor/raça',
      'PcD',
    ]);
    for (const theme of ['light', 'dark'] as const) {
      await showTheme(page, theme);
      expect(await violationsOn(page), theme).toEqual([]);
    }
    await page.evaluate(() => window.api.settings.set({ ui_language: 'ar' }));
    await expect.poll(() => page.evaluate(() => document.documentElement.dir)).toBe('rtl');
    await expect(
      page.getByRole('main').getByRole('listitem').filter({ hasText: 'Nome social' }),
    ).toBeVisible();
    for (const theme of ['light', 'dark'] as const) {
      await showTheme(page, theme);
      expect(await violationsOn(page), `${theme}, right to left`).toEqual([]);
    }

    // What the form in the browser holds: the address in parts with its own house number, the
    // pay the person wants, and nothing for the person's own.
    await expect.poll(() => site.state.forms.br.salario).toBe('15000');
    expect(site.state.forms.br).toMatchObject({
      nome: 'Ana Souza',
      email: 'ana.souza@example.com',
      cep: '01310-100',
      logradouro: 'Avenida Paulista',
      numero: '123',
      complemento: 'apto 45',
      bairro: 'Bela Vista',
      cidade: 'São Paulo',
      estado: 'São Paulo',
      nomeSocial: '',
      cpf: '',
      rg: '',
      nascimento: '',
      cor: '',
      pcd: '',
    });
    expect(site.state.forms.br.celular?.replace(/\D/g, '')).toContain('11912345678');
    expect(site.state.submitted).toBe(false);
    // Nothing was drafted, so no model saw the form.
    expect(models.chats.length - before).toBe(0);
  });
});

test.describe('Egypt', () => {
  test('fills an Arabic form and leaves the four-part name, ID and sensitive fields', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    // Egyptian resumes often hold a photo and date of birth: the review says so, and Alex leaves
    // them out.
    await documentsApproved(page, egypt, async () => {
      await expect(page.getByTestId('country-conventions')).toHaveText(
        'Written for a job in Egypt. If employers there expect a photo or date of birth, add ' +
          'them yourself; Alex leaves them out.',
      );
    });
    const before = models.chats.length;
    const apply = page.getByRole('region', { name: 'Apply' });
    await apply.getByRole('button', { name: 'Apply for this job' }).click();
    await apply.getByRole('button', { name: 'Fill it for me' }).click();

    await expect(apply).toContainText('Alex stopped before sending.', { timeout: 120_000 });
    const table = apply.getByRole('table');
    for (const value of ['منى', 'حسن', 'mona.hassan@example.com', '15 شارع التحرير', 'الدقي']) {
      await expect(table).toContainText(value);
    }
    const yourself = apply.getByRole('list', { name: 'Fill these in yourself before you send' });
    await expect(yourself.getByRole('listitem')).toHaveText([
      'الاسم رباعي',
      'الرقم القومي',
      'موقف التجنيد',
      'الديانة',
      'تاريخ الميلاد',
    ]);
    for (const theme of ['light', 'dark'] as const) {
      await showTheme(page, theme);
      expect(await violationsOn(page), theme).toEqual([]);
    }
    await page.evaluate(() => window.api.settings.set({ ui_language: 'ar' }));
    await expect.poll(() => page.evaluate(() => document.documentElement.dir)).toBe('rtl');
    await expect(
      page.getByRole('main').getByRole('listitem').filter({ hasText: 'الرقم القومي' }),
    ).toBeVisible();
    for (const theme of ['light', 'dark'] as const) {
      await showTheme(page, theme);
      expect(await violationsOn(page), `${theme}, right to left`).toEqual([]);
    }

    // What the form in the browser holds: the name, email, phone and address, and nothing for the
    // person's own.
    await expect.poll(() => site.state.forms.eg.governorate).toBe('الجيزة');
    expect(site.state.forms.eg).toMatchObject({
      first: 'منى',
      last: 'حسن',
      email: 'mona.hassan@example.com',
      address: '15 شارع التحرير',
      city: 'الدقي',
      fourPart: '',
      nationalId: '',
      military: '',
      religion: '',
      dob: '',
    });
    expect(site.state.forms.eg.mobile?.replace(/\D/g, '')).toContain('1012345678');
    expect(site.state.submitted).toBe(false);
    // Nothing was drafted, so no model saw the form.
    expect(models.chats.length - before).toBe(0);
  });
});

test.describe('Indonesia', () => {
  test('fills the domicile and KTP addresses apart and leaves ID and sensitive fields', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    // Indonesian resumes often hold a photo and date of birth: the review says so, and Alex
    // leaves them out.
    await documentsApproved(page, indonesia, async () => {
      await expect(page.getByTestId('country-conventions')).toHaveText(
        'Written for a job in Indonesia. If employers there expect a photo or date of birth, add ' +
          'them yourself; Alex leaves them out.',
      );
    });
    const before = models.chats.length;
    const apply = page.getByRole('region', { name: 'Apply' });
    await apply.getByRole('button', { name: 'Apply for this job' }).click();
    await apply.getByRole('button', { name: 'Fill it for me' }).click();

    await expect(apply).toContainText('Alex stopped before sending.', { timeout: 120_000 });
    const table = apply.getByRole('table');
    for (const value of [
      'Siti Rahayu',
      'siti.rahayu@example.com',
      'Jl. Jenderal Sudirman No. 10',
      'Jakarta Selatan',
      'Jl. Merdeka No. 5',
    ]) {
      await expect(table).toContainText(value);
    }
    const yourself = apply.getByRole('list', { name: 'Fill these in yourself before you send' });
    await expect(yourself.getByRole('listitem')).toHaveText([
      'NIK',
      'Agama',
      'Tempat, tanggal lahir',
      'Nama ibu kandung',
      'Tinggi badan',
    ]);
    for (const theme of ['light', 'dark'] as const) {
      await showTheme(page, theme);
      expect(await violationsOn(page), theme).toEqual([]);
    }
    await page.evaluate(() => window.api.settings.set({ ui_language: 'ar' }));
    await expect.poll(() => page.evaluate(() => document.documentElement.dir)).toBe('rtl');
    await expect(
      page.getByRole('main').getByRole('listitem').filter({ hasText: 'NIK' }),
    ).toBeVisible();
    for (const theme of ['light', 'dark'] as const) {
      await showTheme(page, theme);
      expect(await violationsOn(page), `${theme}, right to left`).toEqual([]);
    }

    // What the form in the browser holds: where the person lives in the domicile fields, the
    // address on the KTP in its own field, and nothing for the person's own.
    await expect.poll(() => site.state.forms.id.alamatKtp).toContain('Jl. Merdeka No. 5');
    expect(site.state.forms.id).toMatchObject({
      nama: 'Siti Rahayu',
      email: 'siti.rahayu@example.com',
      domisili: 'Jl. Jenderal Sudirman No. 10',
      kota: 'Jakarta Selatan',
      provinsi: 'DKI Jakarta',
      kodePos: '12190',
      nik: '',
      agama: '',
      ttl: '',
      ibu: '',
      tinggi: '',
    });
    expect(site.state.forms.id.alamatKtp).toContain('Bandung');
    expect(site.state.forms.id.alamatKtp).toContain('40111');
    expect(site.state.forms.id.alamatKtp).not.toContain('Sudirman');
    expect(site.state.forms.id.hp?.replace(/\D/g, '')).toContain('8123456789');
    expect(site.state.submitted).toBe(false);
    // Nothing was drafted, so no model saw the form.
    expect(models.chats.length - before).toBe(0);
  });
});

test.describe('Vietnam', () => {
  test('fills the name family first and both addresses, and leaves ID and sensitive fields', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    // Vietnamese resumes often hold a photo and date of birth: the review says so, and Alex
    // leaves them out.
    await documentsApproved(page, vietnam, async () => {
      await expect(page.getByTestId('country-conventions')).toHaveText(
        'Written for a job in Vietnam. If employers there expect a photo or date of birth, add ' +
          'them yourself; Alex leaves them out.',
      );
    });
    const before = models.chats.length;
    const apply = page.getByRole('region', { name: 'Apply' });
    await apply.getByRole('button', { name: 'Apply for this job' }).click();
    await apply.getByRole('button', { name: 'Fill it for me' }).click();

    await expect(apply).toContainText('Alex stopped before sending.', { timeout: 120_000 });
    const table = apply.getByRole('table');
    for (const value of [
      'Nguyễn Văn An',
      'nguyen.van.an@example.com',
      '12 Phố Huế',
      'Hà Nội',
      '45 Đường Lê Lợi',
    ]) {
      await expect(table).toContainText(value);
    }
    const yourself = apply.getByRole('list', { name: 'Fill these in yourself before you send' });
    await expect(yourself.getByRole('listitem')).toHaveText([
      'Số CCCD',
      'Dân tộc',
      'Tôn giáo',
      'Ngày sinh',
      'Quê quán',
    ]);
    for (const theme of ['light', 'dark'] as const) {
      await showTheme(page, theme);
      expect(await violationsOn(page), theme).toEqual([]);
    }
    await page.evaluate(() => window.api.settings.set({ ui_language: 'ar' }));
    await expect.poll(() => page.evaluate(() => document.documentElement.dir)).toBe('rtl');
    await expect(
      page.getByRole('main').getByRole('listitem').filter({ hasText: 'Số CCCD' }),
    ).toBeVisible();
    for (const theme of ['light', 'dark'] as const) {
      await showTheme(page, theme);
      expect(await violationsOn(page), `${theme}, right to left`).toEqual([]);
    }

    // What the form in the browser holds: the full name family first, where the person lives in
    // the current-residence fields, the registered residence in its own field, and nothing for
    // the person's own.
    await expect.poll(() => site.state.forms.vn.thuongTru).toContain('45 Đường Lê Lợi');
    expect(site.state.forms.vn).toMatchObject({
      hoTen: 'Nguyễn Văn An',
      ho: 'Nguyễn',
      ten: 'Văn An',
      email: 'nguyen.van.an@example.com',
      choO: '12 Phố Huế',
      tinh: 'Hà Nội',
      cccd: '',
      danToc: '',
      tonGiao: '',
      ngaySinh: '',
      queQuan: '',
    });
    expect(site.state.forms.vn.thuongTru).toContain('Vinh');
    expect(site.state.forms.vn.thuongTru).not.toContain('Phố Huế');
    expect(site.state.forms.vn.sdt?.replace(/\D/g, '')).toContain('912345678');
    expect(site.state.submitted).toBe(false);
    // Nothing was drafted, so no model saw the form.
    expect(models.chats.length - before).toBe(0);
  });
});

test.describe('Pakistan', () => {
  test('fills the present and CNIC addresses apart and leaves ID and sensitive fields', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    // The province, which Pakistani forms ask for apart, typed in Your details.
    await page.evaluate(async (items) => {
      await window.api.settings.set({ home_country: 'PK' });
      for (const item of items) await window.api.personal.add(item as never);
    }, pakistaniProfile);
    await page
      .getByRole('navigation', { name: 'Main' })
      .getByRole('button', { name: 'Your details' })
      .click();
    await page
      .getByRole('region', { name: 'Home address', exact: true })
      .getByRole('textbox', { name: 'Province' })
      .fill('Punjab');
    await expect
      .poll(() => page.evaluate(() => window.api.personal.list()))
      .toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            kind: 'address',
            data: expect.objectContaining({ city: 'Lahore', region: 'Punjab' }),
          }),
        ]),
      );
    // No reputable source says Pakistani resumes hold a photo or date of birth: no note.
    await documentsApproved(page, { ...pakistan, profile: [] }, async () => {
      await expect(page.getByTestId('country-conventions')).toHaveCount(0);
    });
    const before = models.chats.length;
    const apply = page.getByRole('region', { name: 'Apply' });
    await apply.getByRole('button', { name: 'Apply for this job' }).click();
    await apply.getByRole('button', { name: 'Fill it for me' }).click();

    await expect(apply).toContainText('Alex stopped before sending.', { timeout: 120_000 });
    const table = apply.getByRole('table');
    for (const value of [
      'Ayesha Khan',
      'ayesha.khan@example.com',
      '12 Main Boulevard, Gulberg III',
      'Lahore',
      '45 Hussain Agahi Road',
    ]) {
      await expect(table).toContainText(value);
    }
    const yourself = apply.getByRole('list', { name: 'Fill these in yourself before you send' });
    await expect(yourself.getByRole('listitem')).toHaveText([
      'CNIC Number',
      "Father's/Husband's Name",
      'Domicile',
      'Religion',
      'Date of Birth',
    ]);
    for (const theme of ['light', 'dark'] as const) {
      await showTheme(page, theme);
      expect(await violationsOn(page), theme).toEqual([]);
    }
    await page.evaluate(() => window.api.settings.set({ ui_language: 'ar' }));
    await expect.poll(() => page.evaluate(() => document.documentElement.dir)).toBe('rtl');
    await expect(
      page.getByRole('main').getByRole('listitem').filter({ hasText: 'CNIC Number' }),
    ).toBeVisible();
    for (const theme of ['light', 'dark'] as const) {
      await showTheme(page, theme);
      expect(await violationsOn(page), `${theme}, right to left`).toEqual([]);
    }

    // What the form in the browser holds: where the person lives in the present-address fields,
    // the address on the CNIC in the permanent one, and nothing for the person's own.
    await expect.poll(() => site.state.forms.pk.permanent).toContain('45 Hussain Agahi Road');
    expect(site.state.forms.pk).toMatchObject({
      name: 'Ayesha Khan',
      email: 'ayesha.khan@example.com',
      present: '12 Main Boulevard, Gulberg III',
      city: 'Lahore',
      province: 'Punjab',
      postal: '54660',
      cnic: '',
      father: '',
      domicile: '',
      religion: '',
      dob: '',
    });
    expect(site.state.forms.pk.permanent).toContain('Multan');
    expect(site.state.forms.pk.permanent).toContain('60000');
    expect(site.state.forms.pk.permanent).not.toContain('Gulberg');
    expect(site.state.forms.pk.mobile?.replace(/\D/g, '')).toContain('3001234567');
    expect(site.state.submitted).toBe(false);
    // Nothing was drafted, so no model saw the form.
    expect(models.chats.length - before).toBe(0);
  });
});

test.describe('Bangladesh', () => {
  test('fills the present and NID addresses apart and leaves ID and sensitive fields', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    // The district, which Bangladeshi forms ask for apart, typed in Your details.
    await page.evaluate(async (items) => {
      await window.api.settings.set({ home_country: 'BD' });
      for (const item of items) await window.api.personal.add(item as never);
    }, bangladeshiProfile);
    await page
      .getByRole('navigation', { name: 'Main' })
      .getByRole('button', { name: 'Your details' })
      .click();
    await page
      .getByRole('region', { name: 'Home address', exact: true })
      .getByRole('textbox', { name: 'District' })
      .fill('Dhaka');
    await expect
      .poll(() => page.evaluate(() => window.api.personal.list()))
      .toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            kind: 'address',
            data: expect.objectContaining({ city: 'Dhaka', region: 'Dhaka' }),
          }),
        ]),
      );
    // No reputable source settles a photo or date of birth on Bangladeshi resumes: no note.
    await documentsApproved(page, { ...bangladesh, profile: [] }, async () => {
      await expect(page.getByTestId('country-conventions')).toHaveCount(0);
    });
    const before = models.chats.length;
    const apply = page.getByRole('region', { name: 'Apply' });
    await apply.getByRole('button', { name: 'Apply for this job' }).click();
    await apply.getByRole('button', { name: 'Fill it for me' }).click();

    await expect(apply).toContainText('Alex stopped before sending.', { timeout: 120_000 });
    const table = apply.getByRole('table');
    for (const value of [
      'Nusrat Jahan',
      'nusrat.jahan@example.com',
      'House 12, Road 5, Dhanmondi',
      '1205',
      'Zindabazar Road 7',
    ]) {
      await expect(table).toContainText(value);
    }
    const yourself = apply.getByRole('list', { name: 'Fill these in yourself before you send' });
    await expect(yourself.getByRole('listitem')).toHaveText([
      'NID Number',
      "Father's Name",
      "Mother's Name",
      'Religion',
      'Date of Birth',
      'Home District',
    ]);
    for (const theme of ['light', 'dark'] as const) {
      await showTheme(page, theme);
      expect(await violationsOn(page), theme).toEqual([]);
    }
    await page.evaluate(() => window.api.settings.set({ ui_language: 'ar' }));
    await expect.poll(() => page.evaluate(() => document.documentElement.dir)).toBe('rtl');
    await expect(
      page.getByRole('main').getByRole('listitem').filter({ hasText: 'NID Number' }),
    ).toBeVisible();
    for (const theme of ['light', 'dark'] as const) {
      await showTheme(page, theme);
      expect(await violationsOn(page), `${theme}, right to left`).toEqual([]);
    }

    // What the form in the browser holds: where the person lives in the present-address fields,
    // with the district typed in Your details, the address on the NID in the permanent one,
    // and nothing for the person's own.
    await expect.poll(() => site.state.forms.bd.permanent).toContain('Zindabazar Road 7');
    expect(site.state.forms.bd).toMatchObject({
      name: 'Nusrat Jahan',
      email: 'nusrat.jahan@example.com',
      district: 'Dhaka',
      postCode: '1205',
      nid: '',
      father: '',
      mother: '',
      religion: '',
      dob: '',
      homeDistrict: '',
    });
    expect(site.state.forms.bd.present).toContain('House 12, Road 5, Dhanmondi');
    expect(site.state.forms.bd.present).not.toContain('Zindabazar');
    expect(site.state.forms.bd.permanent).toContain('Sylhet');
    expect(site.state.forms.bd.permanent).toContain('3100');
    expect(site.state.forms.bd.permanent).not.toContain('Dhanmondi');
    expect(site.state.forms.bd.mobile?.replace(/\D/g, '')).toContain('1712345678');
    expect(site.state.submitted).toBe(false);
    // Nothing was drafted, so no model saw the form.
    expect(models.chats.length - before).toBe(0);
  });
});

test.describe('China', () => {
  test('fills the name family first, the current and hukou addresses apart, and leaves ID and sensitive fields', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    // Chinese resumes often hold a photo and date of birth: the review says so, and Alex leaves
    // them out.
    await documentsApproved(page, china, async () => {
      await expect(page.getByTestId('country-conventions')).toHaveText(
        'Written for a job in China. If employers there expect a photo or date of birth, add ' +
          'them yourself; Alex leaves them out.',
      );
    });
    const before = models.chats.length;
    const apply = page.getByRole('region', { name: 'Apply' });
    await apply.getByRole('button', { name: 'Apply for this job' }).click();
    await apply.getByRole('button', { name: 'Fill it for me' }).click();

    await expect(apply).toContainText('Alex stopped before sending.', { timeout: 120_000 });
    const table = apply.getByRole('table');
    for (const value of [
      '王小明',
      'xiaoming.wang@example.com',
      '浦东新区世纪大道200号',
      '200120',
      '西湖区文三路100号',
      '30000',
    ]) {
      await expect(table).toContainText(value);
    }
    const yourself = apply.getByRole('list', { name: 'Fill these in yourself before you send' });
    await expect(yourself.getByRole('listitem')).toHaveText([
      '身份证号码',
      '民族',
      '政治面貌',
      '出生日期',
      '婚姻状况',
    ]);
    for (const theme of ['light', 'dark'] as const) {
      await showTheme(page, theme);
      expect(await violationsOn(page), theme).toEqual([]);
    }
    await page.evaluate(() => window.api.settings.set({ ui_language: 'ar' }));
    await expect.poll(() => page.evaluate(() => document.documentElement.dir)).toBe('rtl');
    await expect(
      page.getByRole('main').getByRole('listitem').filter({ hasText: '身份证号码' }),
    ).toBeVisible();
    for (const theme of ['light', 'dark'] as const) {
      await showTheme(page, theme);
      expect(await violationsOn(page), `${theme}, right to left`).toEqual([]);
    }

    // What the form in the browser holds: the full name family first without a space, where the
    // person lives now with its city, province and postcode, the hukou address in its own field,
    // the pay wanted, and nothing for the person's own.
    await expect.poll(() => site.state.forms.cn.huji).toContain('西湖区文三路100号');
    expect(site.state.forms.cn).toMatchObject({
      xingming: '王小明',
      email: 'xiaoming.wang@example.com',
      xianju: '浦东新区世纪大道200号',
      chengshi: '上海市',
      shengfen: '上海市',
      youbian: '200120',
      xinzi: '30000',
      shenfenzheng: '',
      minzu: '',
      zhengzhi: '',
      chusheng: '',
      hunyin: '',
    });
    expect(site.state.forms.cn.huji).toContain('杭州市');
    expect(site.state.forms.cn.huji).not.toContain('浦东');
    expect(site.state.forms.cn.shouji?.replace(/\D/g, '')).toContain('13800138000');
    expect(site.state.submitted).toBe(false);
    // Nothing was drafted, so no model saw the form.
    expect(models.chats.length - before).toBe(0);
  });
});

test.describe('Singapore', () => {
  test('fills the address in its parts and leaves the NRIC, race, religion and residency', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    // No reputable source says Singapore employers expect a photo or date of birth: no note.
    await documentsApproved(page, singapore, async () => {
      await expect(page.getByTestId('country-conventions')).toHaveCount(0);
    });
    const before = models.chats.length;
    models.state.answers = [placeHandphone];
    const apply = page.getByRole('region', { name: 'Apply' });
    await apply.getByRole('button', { name: 'Apply for this job' }).click();
    await apply.getByRole('button', { name: 'Fill it for me' }).click();

    await expect(apply).toContainText('Alex stopped before sending.', { timeout: 120_000 });
    const table = apply.getByRole('table');
    for (const value of [
      'Wei Ming Tan',
      'weiming.tan@example.com',
      'Tampines Street 11',
      '#05-123',
      '521123',
      '7000',
    ]) {
      await expect(table).toContainText(value);
    }
    // "Handphone", which no word list knows, was placed by the AI and filled from Your details.
    const placed = table.getByRole('row').filter({ hasText: 'Handphone' }).getByRole('cell').last();
    await expect(placed).toContainText('Your details');
    await expect(placed).toContainText('Placed by AI');
    // Only that field says so.
    await expect(table.getByText('Placed by AI')).toHaveCount(1);
    const yourself = apply.getByRole('list', { name: 'Fill these in yourself before you send' });
    await expect(yourself.getByRole('listitem')).toHaveText([
      'NRIC/FIN',
      'Race',
      'Religion',
      'Date of Birth',
      'Residential Status',
      // A plain "Phone" in the emergency contact's part of the form: someone else's.
      'Emergency contact: Phone',
    ]);
    for (const theme of ['light', 'dark'] as const) {
      await showTheme(page, theme);
      expect(await violationsOn(page), theme).toEqual([]);
    }
    await page.evaluate(() => window.api.settings.set({ ui_language: 'ar' }));
    await expect.poll(() => page.evaluate(() => document.documentElement.dir)).toBe('rtl');
    await expect(
      page.getByRole('main').getByRole('listitem').filter({ hasText: 'NRIC/FIN' }),
    ).toBeVisible();
    for (const theme of ['light', 'dark'] as const) {
      await showTheme(page, theme);
      expect(await violationsOn(page), `${theme}, right to left`).toEqual([]);
    }

    // What the form in the browser holds: the block, street, unit and postal code apart, the pay
    // wanted, and nothing for the person's own; the US answers never reach a Singapore form.
    await expect.poll(() => site.state.forms.sg.salary).toBe('7000');
    expect(site.state.forms.sg).toMatchObject({
      name: 'Wei Ming Tan',
      email: 'weiming.tan@example.com',
      block: '123',
      street: 'Tampines Street 11',
      unit: '#05-123',
      postal: '521123',
      nric: '',
      race: '',
      religion: '',
      dob: '',
      residency: '',
      ecPhone: '',
      refEmail: '',
    });
    expect(site.state.forms.sg.mobile?.replace(/\D/g, '')).toContain('91234567');
    expect(site.state.forms.sg.handphone?.replace(/\D/g, '')).toContain('91234567');
    expect(site.state.submitted).toBe(false);
    // One request placed "Handphone", and it held the labels, never the person's details.
    const asked = models.chats.slice(before);
    expect(asked).toHaveLength(1);
    const sent = JSON.stringify(asked[0]!.body);
    expect(sent).toContain('Handphone');
    for (const value of ['weiming.tan@example.com', '9123 4567', '91234567', 'Tampines']) {
      expect(sent).not.toContain(value);
    }
  });
});

test.describe('Germany', () => {
  test('fills Vorname and Name, Straße and Hausnummer apart, and leaves the salutation, ID numbers and sensitive fields', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    // German resumes often hold a photo and date of birth, but both are optional: the review
    // says so, and Alex leaves them out.
    await documentsApproved(page, germany, async () => {
      await expect(page.getByTestId('country-conventions')).toHaveText(
        'Written for a job in Germany. If employers there expect a photo or date of birth, add ' +
          'them yourself; Alex leaves them out.',
      );
    });
    const before = models.chats.length;
    const apply = page.getByRole('region', { name: 'Apply' });
    await apply.getByRole('button', { name: 'Apply for this job' }).click();
    await apply.getByRole('button', { name: 'Fill it for me' }).click();

    await expect(apply).toContainText('Alex stopped before sending.', { timeout: 120_000 });
    const table = apply.getByRole('table');
    for (const value of [
      'Max',
      'Mustermann',
      'max.mustermann@example.com',
      'Musterstraße',
      '12a',
      '10115',
      '65000',
    ]) {
      await expect(table).toContainText(value);
    }
    const yourself = apply.getByRole('list', { name: 'Fill these in yourself before you send' });
    await expect(yourself.getByRole('listitem')).toHaveText([
      'Anrede',
      'Steuer-ID',
      'Geburtsdatum',
      'Staatsangehörigkeit',
      'Familienstand',
      'Konfession',
    ]);
    for (const theme of ['light', 'dark'] as const) {
      await showTheme(page, theme);
      expect(await violationsOn(page), theme).toEqual([]);
    }
    await page.evaluate(() => window.api.settings.set({ ui_language: 'ar' }));
    await expect.poll(() => page.evaluate(() => document.documentElement.dir)).toBe('rtl');
    await expect(
      page.getByRole('main').getByRole('listitem').filter({ hasText: 'Steuer-ID' }),
    ).toBeVisible();
    for (const theme of ['light', 'dark'] as const) {
      await showTheme(page, theme);
      expect(await violationsOn(page), `${theme}, right to left`).toEqual([]);
    }

    // What the form in the browser holds: the given name, the family name under a bare "Name",
    // the street and the number each in their own field, the pay wanted, and nothing for the
    // salutation, the title or the person's own numbers and answers.
    await expect.poll(() => site.state.forms.de.strasse).toBe('Musterstraße');
    expect(site.state.forms.de).toMatchObject({
      vorname: 'Max',
      name: 'Mustermann',
      email: 'max.mustermann@example.com',
      hausnummer: '12a',
      plz: '10115',
      ort: 'Berlin',
      gehalt: '65000',
      anrede: '',
      steuerId: '',
      dob: '',
      staatsangehoerigkeit: '',
      familienstand: '',
      konfession: '',
    });
    expect(site.state.forms.de.telefon?.replace(/\D/g, '')).toContain('1707314121');
    expect(site.state.submitted).toBe(false);
    // Nothing was drafted, so no model saw the form.
    expect(models.chats.length - before).toBe(0);
  });
});

/**
 * A form in one of the other German-speaking countries, or one of the Portuguese-speaking ones and
 * Equatorial Guinea, filled: the review's values, the exact list of what is left to the person
 * (the salutation, the ID numbers, the birth date, the nationality and the permit or status as
 * each pack defines it), the address as each country writes it, the person's own fields and the
 * asked ones empty, axe in light, dark and right to left, and nothing submitted or sent to a
 * model.
 */
async function fillDachForm(
  page: Page,
  {
    country,
    shows,
    yourself,
    form,
    note,
    rtlProbe,
  }: {
    country: { profile: unknown[]; job: string; code: string };
    shows: string[];
    yourself: string[];
    form: Record<string, string>;
    /** The review's resume note; null where no source settles photo or date of birth. */
    note: string | null;
    rtlProbe: string;
  },
) {
  await documentsApproved(page, country, async () => {
    const conventions = page.getByTestId('country-conventions');
    if (note === null) await expect(conventions).toHaveCount(0);
    else await expect(conventions).toHaveText(note);
  });
  const before = models.chats.length;
  const apply = page.getByRole('region', { name: 'Apply' });
  await apply.getByRole('button', { name: 'Apply for this job' }).click();
  await apply.getByRole('button', { name: 'Fill it for me' }).click();

  await expect(apply).toContainText('Alex stopped before sending.', { timeout: 120_000 });
  const table = apply.getByRole('table');
  for (const value of shows) await expect(table).toContainText(value);
  const list = apply.getByRole('list', { name: 'Fill these in yourself before you send' });
  await expect(list.getByRole('listitem')).toHaveText(yourself);
  for (const theme of ['light', 'dark'] as const) {
    await showTheme(page, theme);
    expect(await violationsOn(page), theme).toEqual([]);
  }
  await page.evaluate(() => window.api.settings.set({ ui_language: 'ar' }));
  await expect.poll(() => page.evaluate(() => document.documentElement.dir)).toBe('rtl');
  await expect(
    page.getByRole('main').getByRole('listitem').filter({ hasText: rtlProbe }),
  ).toBeVisible();
  for (const theme of ['light', 'dark'] as const) {
    await showTheme(page, theme);
    expect(await violationsOn(page), `${theme}, right to left`).toEqual([]);
  }
  const forms = site.state.forms as Record<string, Record<string, string>>;
  const [firstKey, firstValue] = Object.entries(form)[0]!;
  await expect.poll(() => forms[country.code]?.[firstKey]).toBe(firstValue);
  expect(forms[country.code]).toMatchObject(form);
  expect(site.state.submitted).toBe(false);
  // Nothing was drafted, so no model saw the form.
  expect(models.chats.length - before).toBe(0);
}

const EMPTY_OWN = { anrede: '', id: '', dob: '', nationality: '', status: '', permit: '' };
const GERMAN_NOTE = (country: string) =>
  `Written for a job in ${country}. If employers there expect a photo or date of birth, add ` +
  'them yourself; Alex leaves them out.';

test.describe('Austria', () => {
  test('fills a German form with Straße and Hausnummer apart, and leaves the salutation, SV-Nummer and sensitive fields', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: austria,
      shows: ['Maria', 'Gruber', 'maria.gruber@example.com', 'Mariahilfer Straße', '1060', '70000'],
      yourself: [
        'Anrede',
        'SV-Nummer',
        'Geburtsdatum',
        'Staatsbürgerschaft',
        'Familienstand',
        'Religionsbekenntnis',
      ],
      form: {
        strasse: 'Mariahilfer Straße',
        hausnummer: '12',
        plz: '1060',
        ort: 'Wien',
        vorname: 'Maria',
        nachname: 'Gruber',
        gehalt: '70000',
        ...EMPTY_OWN,
      },
      note: GERMAN_NOTE('Austria'),
      rtlProbe: 'SV-Nummer',
    });
  });
});

test.describe('Switzerland', () => {
  test('fills a French form with Rue and N° apart, and leaves the civilité, numéro AVS and sensitive fields', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: switzerland,
      shows: ['Camille', 'Dupont', 'Rue du Rhône', '42', '1204', 'Genève', '70000'],
      yourself: [
        'Civilité',
        'Numéro AVS',
        'Date de naissance',
        'Nationalité',
        'Permis de séjour',
        'État civil',
      ],
      form: {
        prenom: 'Camille',
        nom: 'Dupont',
        rue: 'Rue du Rhône',
        numero: '42',
        npa: '1204',
        localite: 'Genève',
        salaire: '70000',
        ...EMPTY_OWN,
      },
      note: GERMAN_NOTE('Switzerland'),
      rtlProbe: 'Numéro AVS',
    });
  });
});

test.describe('Liechtenstein', () => {
  test('fills a German form with Straße and Hausnummer apart, and leaves the salutation, AHV-Nummer and sensitive fields', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: liechtenstein,
      shows: ['Anna', 'Frick', 'Städtle', '7b', '9490', 'Vaduz', '70000'],
      yourself: [
        'Anrede',
        'AHV-Nummer',
        'Geburtsdatum',
        'Staatsangehörigkeit',
        'Zivilstand',
        'Aufenthaltsbewilligung',
      ],
      form: {
        vorname: 'Anna',
        nachname: 'Frick',
        strasse: 'Städtle',
        hausnummer: '7b',
        plz: '9490',
        ort: 'Vaduz',
        gehalt: '70000',
        ...EMPTY_OWN,
      },
      note: null,
      rtlProbe: 'AHV-Nummer',
    });
  });
});

test.describe('Luxembourg', () => {
  test('fills a French form with Rue and N° apart, and leaves the civilité, matricule and sensitive fields', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: luxembourg,
      shows: ['Luc', 'Weber', 'Route de Thionville', '71', '2610', 'Luxembourg', '70000'],
      yourself: [
        'Civilité',
        'Matricule',
        'Date de naissance',
        'Nationalité',
        'Titre de séjour',
        'État civil',
      ],
      form: {
        prenom: 'Luc',
        nom: 'Weber',
        rue: 'Route de Thionville',
        numero: '71',
        codePostal: '2610',
        localite: 'Luxembourg',
        salaire: '70000',
        ...EMPTY_OWN,
      },
      note: GERMAN_NOTE('Luxembourg'),
      rtlProbe: 'Matricule',
    });
  });
});

test.describe('Belgium', () => {
  test('fills a Dutch form with Straat, Huisnummer and Bus apart, leaves the aanhef, rijksregisternummer and sensitive fields, and blocks Versturen', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: belgium,
      shows: ['Jan', 'Peeters', 'Volklorenlaan', '81', '2000', 'Antwerpen', '70000'],
      yourself: [
        'Aanhef',
        'Rijksregisternummer',
        'Geboortedatum',
        'Nationaliteit',
        'Verblijfsvergunning',
        'Burgerlijke staat',
      ],
      form: {
        voornaam: 'Jan',
        achternaam: 'Peeters',
        straat: 'Volklorenlaan',
        huisnummer: '81',
        bus: '15',
        postcode: '2000',
        woonplaats: 'Antwerpen',
        salaris: '70000',
        ...EMPTY_OWN,
      },
      note: GERMAN_NOTE('Belgium'),
      rtlProbe: 'Rijksregisternummer',
    });
    // The form's send button says "Versturen": the submit blocker stops on it, before and after
    // anything is filled, and nothing was sent.
    for (const filledOnPage of [false, true]) {
      expect(
        clickKind({
          role: 'button',
          name: 'Versturen',
          href: null,
          filledOnPage,
          control: { tag: 'button', type: 'submit' },
        }),
      ).toBe('submit');
    }
    expect(site.state.submitted).toBe(false);
  });
});

test.describe('Portugal', () => {
  test('fills Nome and Apelidos, Morada, N.º de porta and Andar apart, and leaves the tratamento, NIF, Cartão de Cidadão and sensitive fields', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: portugal,
      shows: [
        'Joana',
        'Silva Santos',
        'joana.santos@example.com',
        'Rua Augusta',
        '100',
        '2.º Esq.',
        '1000-001',
        'Lisboa',
        '40000',
      ],
      yourself: [
        'Tratamento',
        'Data de nascimento',
        'Naturalidade',
        'Nacionalidade',
        'Estado civil',
        'NIF',
        'N.º do Cartão de Cidadão',
        'NISS',
      ],
      form: {
        nome: 'Joana',
        apelidos: 'Silva Santos',
        email: 'joana.santos@example.com',
        morada: 'Rua Augusta',
        porta: '100',
        andar: '2.º Esq.',
        codigoPostal: '1000-001',
        localidade: 'Lisboa',
        distrito: 'Lisboa',
        salario: '40000',
        tratamento: '',
        dob: '',
        naturalidade: '',
        nacionalidade: '',
        estadoCivil: '',
        nif: '',
        cc: '',
        niss: '',
      },
      note: GERMAN_NOTE('Portugal'),
      rtlProbe: 'Naturalidade',
    });
    expect(site.state.forms.pt.telemovel?.replace(/\D/g, '')).toContain('912345678');
    // The form's send button says "Enviar candidatura": the submit blocker stops on it, before
    // and after anything is filled, and nothing was sent.
    for (const filledOnPage of [false, true]) {
      expect(
        clickKind({
          role: 'button',
          name: 'Enviar candidatura',
          href: null,
          filledOnPage,
          control: { tag: 'button', type: 'submit' },
        }),
      ).toBe('submit');
    }
    expect(site.state.submitted).toBe(false);
  });
});

test.describe('Angola', () => {
  test('fills Endereço, Bairro, Município and Província, and leaves the tratamento, BI, NIF and Filiação', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: angola,
      shows: ['Ana', 'Lopes Neto', 'ana.lopes@example.com', 'Rua Rainha Ginga, 29', 'Ingombota'],
      yourself: [
        'Tratamento',
        'Data de nascimento',
        'Filiação',
        'Estado civil',
        'N.º do BI',
        'NIF',
      ],
      form: {
        nome: 'Ana',
        apelido: 'Lopes Neto',
        email: 'ana.lopes@example.com',
        endereco: 'Rua Rainha Ginga, 29',
        bairro: 'Ingombota',
        // Angola's município is the city Your details keeps.
        municipio: 'Luanda',
        provincia: 'Luanda',
        salario: '24000000',
        tratamento: '',
        dob: '',
        filiacao: '',
        estadoCivil: '',
        bi: '',
        nif: '',
      },
      note: null,
      rtlProbe: 'Filiação',
    });
    expect(site.state.forms.ao.celular?.replace(/\D/g, '')).toContain('923123456');
  });
});

test.describe('Mozambique', () => {
  test('fills the address with its postal code and province, asks the Distrito, and leaves the tratamento, NUIT and BI', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: mozambique,
      shows: [
        'Inês',
        'Machava',
        'ines.machava@example.com',
        'Avenida Julius Nyerere, 1200',
        '1100',
      ],
      yourself: [
        'Tratamento',
        'Data de nascimento',
        'Naturalidade',
        'Nacionalidade',
        'NUIT',
        'Bilhete de Identidade',
      ],
      form: {
        nome: 'Inês',
        apelido: 'Machava',
        email: 'ines.machava@example.com',
        endereco: 'Avenida Julius Nyerere, 1200',
        codigoPostal: '1100',
        cidade: 'Maputo',
        provincia: 'Maputo',
        // The district comes under the province, and Your details doesn't keep it: asked, never
        // filled with the province.
        distrito: '',
        salario: '1500000',
        tratamento: '',
        dob: '',
        naturalidade: '',
        nacionalidade: '',
        nuit: '',
        bi: '',
      },
      note: null,
      rtlProbe: 'NUIT',
    });
    expect(site.state.forms.mz.telefone?.replace(/\D/g, '')).toContain('841234567');
  });
});

test.describe('Cape Verde', () => {
  test('fills the island as Ilha, asks the Concelho, and leaves the tratamento, CNI, NIF and military service', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: capeVerde,
      shows: ['Carla', 'Tavares', 'carla.tavares@example.com', 'Avenida Cidade de Lisboa, 15'],
      yourself: [
        'Tratamento',
        'Data de nascimento',
        'Estado civil',
        'CNI',
        'NIF',
        'Situação militar',
      ],
      form: {
        nome: 'Carla',
        apelido: 'Tavares',
        email: 'carla.tavares@example.com',
        morada: 'Avenida Cidade de Lisboa, 15',
        codigoPostal: '7600',
        cidade: 'Praia',
        ilha: 'Santiago',
        concelho: '',
        salario: '1800000',
        tratamento: '',
        dob: '',
        estadoCivil: '',
        cni: '',
        nif: '',
        militar: '',
      },
      note: null,
      rtlProbe: 'CNI',
    });
    expect(site.state.forms.cv.telemovel?.replace(/\D/g, '')).toContain('9911234');
  });
});

test.describe('Guinea-Bissau', () => {
  test('fills the address with its postal code, and leaves the tratamento, BI, NIF and religion', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: guineaBissau,
      shows: ['Fátima', 'Có', 'fatima.co@example.com', 'Avenida Amílcar Cabral, 10', '1000'],
      yourself: [
        'Tratamento',
        'Data de nascimento',
        'Nacionalidade',
        'N.º do BI',
        'NIF',
        'Religião',
      ],
      form: {
        nome: 'Fátima',
        apelido: 'Có',
        email: 'fatima.co@example.com',
        morada: 'Avenida Amílcar Cabral, 10',
        codigoPostal: '1000',
        cidade: 'Bissau',
        salario: '9000000',
        tratamento: '',
        dob: '',
        nacionalidade: '',
        bi: '',
        nif: '',
        religiao: '',
      },
      note: null,
      rtlProbe: 'Religião',
    });
    expect(site.state.forms.gw.telemovel?.replace(/\D/g, '')).toContain('955012345');
  });
});

test.describe('São Tomé and Príncipe', () => {
  test("fills the address, asks the Distrito, and leaves the tratamento, BI, NIF and father's name", async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: saoTome,
      shows: ['Lúcia', 'Pires', 'lucia.pires@example.com', 'Avenida Marginal 12 de Julho, 5'],
      yourself: [
        'Tratamento',
        'Data de nascimento',
        'Estado civil',
        'Nome do pai',
        'Bilhete de Identidade',
        'NIF',
      ],
      form: {
        nome: 'Lúcia',
        apelido: 'Pires',
        email: 'lucia.pires@example.com',
        morada: 'Avenida Marginal 12 de Julho, 5',
        cidade: 'São Tomé',
        distrito: '',
        salario: '300000',
        tratamento: '',
        dob: '',
        estadoCivil: '',
        pai: '',
        bi: '',
        nif: '',
      },
      note: null,
      rtlProbe: 'Nome do pai',
    });
    expect(site.state.forms.st.telemovel?.replace(/\D/g, '')).toContain('9812345');
  });
});

/** The choice of the way on: the model picks the Tetum button, which Alex can't read. */
function pickHaruka(request: ChatRequest): string {
  const messages = request.body.messages as { role: string; content: string }[];
  const input = JSON.parse(messages.find(({ role }) => role === 'user')!.content) as {
    page: { buttons: { ref: string; name: string }[] };
  };
  const ref = input.page.buttons.find(({ name }) => name === 'Haruka')?.ref;
  return JSON.stringify({ next: 'click', ref });
}

test.describe('Timor-Leste', () => {
  test('fills a Portuguese form, asks the Município, leaves the BI and voter card, and stops at the Tetum button', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await documentsApproved(page, timorLeste, async () => {
      await expect(page.getByTestId('country-conventions')).toHaveCount(0);
    });
    const before = models.chats.length;
    // The form's only button is in Tetum, which Alex doesn't read: a model is asked the way on,
    // picks it, and the submit blocker stops there.
    models.state.answers = [pickHaruka];
    const apply = page.getByRole('region', { name: 'Apply' });
    await apply.getByRole('button', { name: 'Apply for this job' }).click();
    await apply.getByRole('button', { name: 'Fill it for me' }).click();

    await expect(apply).toContainText("Alex isn't sure what the next button does.", {
      timeout: 120_000,
    });
    expect(site.state.submitted).toBe(false);
    await apply.getByRole('button', { name: 'Stop filling' }).click();
    await expect(apply).toContainText('Alex stopped filling.');
    const table = apply.getByRole('table');
    for (const value of [
      'Rosa',
      'Soares',
      'rosa.soares@example.com',
      'Rua de Coimbra, 8',
      'Díli',
    ]) {
      await expect(table).toContainText(value);
    }
    const yourself = apply.getByRole('list', { name: 'Fill these in yourself before you send' });
    await expect(yourself.getByRole('listitem')).toHaveText([
      'Tratamento',
      'Data de nascimento',
      'Estado civil',
      'N.º do BI',
      'Cartão eleitoral',
    ]);
    for (const theme of ['light', 'dark'] as const) {
      await showTheme(page, theme);
      expect(await violationsOn(page), theme).toEqual([]);
    }
    await page.evaluate(() => window.api.settings.set({ ui_language: 'ar' }));
    await expect.poll(() => page.evaluate(() => document.documentElement.dir)).toBe('rtl');
    await expect(
      page.getByRole('main').getByRole('listitem').filter({ hasText: 'Cartão eleitoral' }),
    ).toBeVisible();
    for (const theme of ['light', 'dark'] as const) {
      await showTheme(page, theme);
      expect(await violationsOn(page), `${theme}, right to left`).toEqual([]);
    }

    // What the form in the browser holds: the address in one line, the town, the Município
    // asked (the person's own), the pay wanted, and nothing for the person's own.
    await expect.poll(() => site.state.forms.tl.salario).toBe('24000');
    expect(site.state.forms.tl).toMatchObject({
      nome: 'Rosa',
      apelido: 'Soares',
      email: 'rosa.soares@example.com',
      morada: 'Rua de Coimbra, 8',
      cidade: 'Díli',
      municipio: '',
      tratamento: '',
      dob: '',
      estadoCivil: '',
      bi: '',
      eleitor: '',
    });
    expect(site.state.forms.tl.telemovel?.replace(/\D/g, '')).toContain('77212345');
    // The Tetum button was never clicked: it would have sent the form.
    expect(site.state.submitted).toBe(false);
    for (const filledOnPage of [false, true]) {
      expect(
        clickKind({
          role: 'button',
          name: 'Haruka',
          href: null,
          filledOnPage,
          control: { tag: 'button', type: 'submit' },
        }),
      ).toBe('unknown');
    }
    // One request chose the way on: the page's labels and buttons, never the person's details.
    const asked = models.chats.slice(before);
    expect(asked).toHaveLength(1);
    const sent = JSON.stringify(asked[0]!.body);
    expect(sent).toContain('Haruka');
    for (const value of ['rosa.soares@example.com', '7721', 'Coimbra']) {
      expect(sent).not.toContain(value);
    }
  });
});

test.describe('Equatorial Guinea', () => {
  test('fills a Spanish form with Nombre, Apellidos and the address, asks the Barrio, and leaves the tratamiento, DIP and NIF', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: equatorialGuinea,
      shows: [
        'María',
        'Nchama Obiang',
        'maria.nchama@example.com',
        'Calle de Argelia, 4',
        'Malabo',
      ],
      yourself: [
        'Tratamiento',
        'Fecha de nacimiento',
        'Nacionalidad',
        'Estado civil',
        'DIP',
        'NIF',
      ],
      form: {
        nombre: 'María',
        apellidos: 'Nchama Obiang',
        email: 'maria.nchama@example.com',
        direccion: 'Calle de Argelia, 4',
        barrio: '',
        ciudad: 'Malabo',
        provincia: 'Bioko Norte',
        salario: '12000000',
        tratamiento: '',
        dob: '',
        nacionalidad: '',
        estadoCivil: '',
        dip: '',
        nif: '',
      },
      note: null,
      rtlProbe: 'DIP',
    });
    expect(site.state.forms.gq.telefono?.replace(/\D/g, '')).toContain('222123456');
    // The form's send button says "Enviar solicitud": the submit blocker stops on it, before and
    // after anything is filled, and nothing was sent.
    for (const filledOnPage of [false, true]) {
      expect(
        clickKind({
          role: 'button',
          name: 'Enviar solicitud',
          href: null,
          filledOnPage,
          control: { tag: 'button', type: 'submit' },
        }),
      ).toBe('submit');
    }
    expect(site.state.submitted).toBe(false);
  });
});

test.describe('Argentina', () => {
  test('fills a Spanish form with the Departamento and Provincia, asks the Piso and the pay now, and leaves the DNI, CUIL and sensitive fields', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: argentina,
      shows: ['Lucía', 'Fernández', 'Avenida San Martín 230', 'Rosario', 'S2000ABC', '36000000'],
      yourself: [
        'DNI',
        'CUIL',
        'Fecha de nacimiento',
        'Nacionalidad',
        'Estado civil',
        'Obra social',
      ],
      form: {
        nombre: 'Lucía',
        apellido: 'Fernández',
        email: 'lucia.fernandez@example.com',
        calle: 'Avenida San Martín 230',
        piso: '',
        departamento: 'Piso 4, Depto. A',
        localidad: 'Rosario',
        provincia: 'Santa Fe',
        cp: 'S2000ABC',
        pretendida: '36000000',
        actual: '',
        dni: '',
        cuil: '',
        dob: '',
        nacionalidad: '',
        estadoCivil: '',
        obraSocial: '',
      },
      note: GERMAN_NOTE('Argentina'),
      rtlProbe: 'CUIL',
    });
    expect(site.state.forms.ar.celular?.replace(/\D/g, '')).toContain('1143215678');
  });
});

test.describe('Chile', () => {
  test('fills a Spanish form with the Comuna and Región from their lists, and leaves the RUT, AFP, Isapre and sensitive fields', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: chile,
      shows: ['Camila', 'Rojas Soto', 'Moneda 1152', 'Providencia', 'Santiago', '24000000'],
      yourself: [
        'RUT',
        'Fecha de nacimiento',
        'Nacionalidad',
        'Estado civil',
        'AFP',
        'Isapre o Fonasa',
      ],
      form: {
        nombres: 'Camila',
        apellidos: 'Rojas Soto',
        email: 'camila.rojas@example.com',
        direccion: 'Moneda 1152',
        depto: 'Depto. 505',
        comuna: 'Providencia',
        ciudad: 'Santiago',
        region: 'Región Metropolitana de Santiago',
        renta: '24000000',
        rut: '',
        dob: '',
        nacionalidad: '',
        estadoCivil: '',
        afp: '',
        salud: '',
      },
      note: GERMAN_NOTE('Chile'),
      rtlProbe: 'RUT',
    });
    expect(site.state.forms.cl.telefono?.replace(/\D/g, '')).toContain('987654321');
  });
});

test.describe('Spain', () => {
  test('fills Calle, Número and Piso y puerta apart, and leaves the tratamiento, DNI, Social Security number and sensitive fields', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: spain,
      shows: [
        'Lucía',
        'Ortega Vidal',
        'lucia.ortega@example.com',
        'Calle Huertas',
        '18',
        '4.º C',
        '28014',
        'Madrid',
        '36000',
      ],
      yourself: [
        'Tratamiento',
        'Fecha de nacimiento',
        'Nacionalidad',
        'Estado civil',
        'DNI/NIE',
        'Número de la Seguridad Social',
        'Grado de discapacidad',
      ],
      form: {
        nombre: 'Lucía',
        apellidos: 'Ortega Vidal',
        email: 'lucia.ortega@example.com',
        calle: 'Calle Huertas',
        numero: '18',
        piso: '4.º C',
        codigoPostal: '28014',
        localidad: 'Madrid',
        provincia: 'Madrid',
        salario: '36000',
        tratamiento: '',
        dob: '',
        nacionalidad: '',
        estadoCivil: '',
        dni: '',
        nuss: '',
        discapacidad: '',
      },
      note: GERMAN_NOTE('Spain'),
      rtlProbe: 'DNI/NIE',
    });
    expect(site.state.forms.es.movil?.replace(/\D/g, '')).toContain('612345678');
    // The submit blocker stops on the form's send button, before and after anything is filled.
    for (const filledOnPage of [false, true]) {
      expect(
        clickKind({
          role: 'button',
          name: 'Enviar candidatura',
          href: null,
          filledOnPage,
          control: { tag: 'button', type: 'submit' },
        }),
      ).toBe('submit');
    }
    expect(site.state.submitted).toBe(false);
  });
});

test.describe('Mexico', () => {
  test('fills Número exterior, Número interior and Colonia apart, and leaves the CURP, RFC, NSS and sensitive fields', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: mexico,
      shows: [
        'Diego',
        'Ramos Pérez',
        'diego.ramos@example.com',
        'Urión',
        '30',
        'Tlatilco',
        '02860',
        '480000',
      ],
      yourself: [
        'Fecha de nacimiento',
        'Sexo',
        'Estado civil',
        'Dependientes económicos',
        'CURP',
        'RFC con homoclave',
        'Número de Seguridad Social (NSS)',
        'Cartilla militar',
      ],
      form: {
        nombre: 'Diego',
        apellidos: 'Ramos Pérez',
        email: 'diego.ramos@example.com',
        calle: 'Urión',
        exterior: '30',
        interior: '4',
        colonia: 'Tlatilco',
        codigoPostal: '02860',
        ciudad: 'Ciudad de México',
        estado: 'Ciudad de México',
        sueldo: '480000',
        dob: '',
        sexo: '',
        estadoCivil: '',
        dependientes: '',
        curp: '',
        rfc: '',
        nss: '',
        cartilla: '',
      },
      note: null,
      rtlProbe: 'CURP',
    });
    expect(site.state.forms.mx.celular?.replace(/\D/g, '')).toContain('5512345678');
    // The submit blocker stops on the form's send button, before and after anything is filled.
    for (const filledOnPage of [false, true]) {
      expect(
        clickKind({
          role: 'button',
          name: 'Enviar solicitud',
          href: null,
          filledOnPage,
          control: { tag: 'button', type: 'submit' },
        }),
      ).toBe('submit');
    }
    expect(site.state.submitted).toBe(false);
  });
});

test.describe('Russia', () => {
  test('fills ФИО with the patronymic, the registration and actual addresses apart, and leaves ID and sensitive fields', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    // Russian resumes often hold a photo and date of birth: the review says so, and Alex leaves
    // them out.
    await documentsApproved(page, russia, async () => {
      await expect(page.getByTestId('country-conventions')).toHaveText(
        'Written for a job in Russia. If employers there expect a photo or date of birth, add ' +
          'them yourself; Alex leaves them out.',
      );
    });
    const before = models.chats.length;
    const apply = page.getByRole('region', { name: 'Apply' });
    await apply.getByRole('button', { name: 'Apply for this job' }).click();
    await apply.getByRole('button', { name: 'Fill it for me' }).click();

    await expect(apply).toContainText('Alex stopped before sending.', { timeout: 120_000 });
    const table = apply.getByRole('table');
    for (const value of [
      'Иванов Иван Иванович',
      'ivan.ivanov@example.com',
      'ул. Тверская',
      '125009',
      'стр. 2',
      'ул. Ленина',
      '250000',
    ]) {
      await expect(table).toContainText(value);
    }
    const yourself = apply.getByRole('list', { name: 'Fill these in yourself before you send' });
    await expect(yourself.getByRole('listitem')).toHaveText([
      'СНИЛС',
      'ИНН',
      'Серия и номер паспорта',
      'Дата рождения',
      'Гражданство',
      'Семейное положение',
      'Наличие судимости',
    ]);
    for (const theme of ['light', 'dark'] as const) {
      await showTheme(page, theme);
      expect(await violationsOn(page), theme).toEqual([]);
    }
    await page.evaluate(() => window.api.settings.set({ ui_language: 'ar' }));
    await expect.poll(() => page.evaluate(() => document.documentElement.dir)).toBe('rtl');
    await expect(
      page.getByRole('main').getByRole('listitem').filter({ hasText: 'СНИЛС' }),
    ).toBeVisible();
    for (const theme of ['light', 'dark'] as const) {
      await showTheme(page, theme);
      expect(await violationsOn(page), `${theme}, right to left`).toEqual([]);
    }

    // What the form in the browser holds: ФИО family name first with the patronymic, the
    // patronymic on its own, where the person lives in its parts, the registration address only
    // from the address marked registered, the pay wanted, and nothing for the person's own.
    await expect.poll(() => site.state.forms.ru.registration).toContain('ул. Ленина');
    expect(site.state.forms.ru).toMatchObject({
      fio: 'Иванов Иван Иванович',
      otchestvo: 'Иванович',
      email: 'ivan.ivanov@example.com',
      index: '125009',
      city: 'Москва',
      street: 'ул. Тверская',
      house: '7',
      building: 'стр. 2',
      flat: '15',
      salary: '250000',
      snils: '',
      inn: '',
      passport: '',
      dob: '',
      citizenship: '',
      marital: '',
      record: '',
    });
    expect(site.state.forms.ru.registration).toContain('Казань');
    expect(site.state.forms.ru.registration).toContain('420111');
    expect(site.state.forms.ru.registration).not.toContain('Тверская');
    expect(site.state.forms.ru.mobile?.replace(/\D/g, '')).toContain('9123456789');
    expect(site.state.submitted).toBe(false);
    // Nothing was drafted, so no model saw the form.
    expect(models.chats.length - before).toBe(0);
  });
});

/**
 * A Russian-language form in Belarus, Kazakhstan or Kyrgyzstan, filled: the review's note, what
 * the review lists, the person's own fields left empty, axe in light, dark and right to left, and
 * nothing submitted or sent to a model.
 */
async function fillRussianForm(
  page: Page,
  {
    country,
    row,
    fields,
    yourself,
    filled,
    empty,
    phone,
    registration,
  }: {
    country: string;
    row: { profile: unknown[]; job: string; code: string };
    fields: string[];
    yourself: string[];
    filled: Record<string, string>;
    empty: string[];
    phone: string;
    registration: { holds: string[]; not: string };
  },
) {
  // Resumes there often show the date of birth: the review says so, and Alex leaves it out.
  await documentsApproved(page, row, async () => {
    await expect(page.getByTestId('country-conventions')).toHaveText(
      `Written for a job in ${country}. If employers there expect a photo or date of birth, add ` +
        'them yourself; Alex leaves them out.',
    );
  });
  const before = models.chats.length;
  const apply = page.getByRole('region', { name: 'Apply' });
  await apply.getByRole('button', { name: 'Apply for this job' }).click();
  await apply.getByRole('button', { name: 'Fill it for me' }).click();

  await expect(apply).toContainText('Alex stopped before sending.', { timeout: 120_000 });
  const table = apply.getByRole('table');
  for (const value of fields) await expect(table).toContainText(value);
  const list = apply.getByRole('list', { name: 'Fill these in yourself before you send' });
  await expect(list.getByRole('listitem')).toHaveText(yourself);
  for (const theme of ['light', 'dark'] as const) {
    await showTheme(page, theme);
    expect(await violationsOn(page), theme).toEqual([]);
  }
  await page.evaluate(() => window.api.settings.set({ ui_language: 'ar' }));
  await expect.poll(() => page.evaluate(() => document.documentElement.dir)).toBe('rtl');
  await expect(
    page.getByRole('main').getByRole('listitem').filter({ hasText: yourself[0]! }),
  ).toBeVisible();
  for (const theme of ['light', 'dark'] as const) {
    await showTheme(page, theme);
    expect(await violationsOn(page), `${theme}, right to left`).toEqual([]);
  }

  const code = row.code as 'by' | 'kz' | 'kg';
  await expect.poll(() => site.state.forms[code].registration).toContain(registration.holds[0]!);
  const form = site.state.forms[code];
  expect(form).toMatchObject({
    ...filled,
    ...Object.fromEntries(empty.map((name) => [name, ''])),
  });
  for (const part of registration.holds) expect(form.registration).toContain(part);
  expect(form.registration).not.toContain(registration.not);
  expect(form.mobile?.replace(/\D/g, '')).toContain(phone);
  expect(site.state.submitted).toBe(false);
  // Nothing was drafted, so no model saw the form.
  expect(models.chats.length - before).toBe(0);
}

test.describe('Belarus', () => {
  test('fills ФИО, the region in Russian and the registration address apart, and leaves the identification number and passport', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillRussianForm(page, {
      country: 'Belarus',
      row: belarus,
      fields: ['Иванов Иван Иванович', 'ivan.ivanov@example.com', 'Гомельская область', '4000'],
      yourself: [
        'Идентификационный номер',
        'Серия и номер паспорта',
        'Дата рождения',
        'Гражданство',
        'Семейное положение',
      ],
      filled: {
        fio: 'Иванов Иван Иванович',
        otchestvo: 'Иванович',
        email: 'ivan.ivanov@example.com',
        index: '246050',
        // The bundled data's Belarusian name, written in Russian on a Russian form.
        region: 'Гомельская область',
        city: 'Гомель',
        street: 'ул. Советская',
        house: '21',
        flat: '8',
        salary: '4000',
      },
      empty: ['idNumber', 'passport', 'dob', 'citizenship', 'marital'],
      phone: '375291234567',
      registration: { holds: ['ул. Ленина', 'Брест', '224005'], not: 'Советская' },
    });
  });
});

test.describe('Kazakhstan', () => {
  test('fills ФИО, the region in Russian, a letter-digit postal code and the прописка apart, and leaves the ИИН and identity card', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillRussianForm(page, {
      country: 'Kazakhstan',
      row: kazakhstan,
      fields: [
        'Иванов Иван Иванович',
        'ivan.ivanov@example.com',
        'Карагандинская область',
        'Z05T3E2',
        '900000',
      ],
      yourself: [
        'ИИН',
        'Номер удостоверения личности',
        'Дата рождения',
        'Национальность',
        'Семейное положение',
      ],
      filled: {
        fio: 'Иванов Иван Иванович',
        otchestvo: 'Иванович',
        email: 'ivan.ivanov@example.com',
        index: '100000',
        // The bundled data's Kazakh name, written in Russian on a Russian form.
        region: 'Карагандинская область',
        city: 'Караганда',
        street: 'ул. Ерубаева',
        house: '12',
        flat: '5',
        salary: '900000',
      },
      empty: ['iin', 'idCard', 'dob', 'nationality', 'marital'],
      phone: '77012345678',
      // The newer letter-digit postal code fills as it is.
      registration: { holds: ['пр. Мангилик Ел', 'Астана', 'Z05T3E2'], not: 'Ерубаева' },
    });
  });
});

test.describe('Kyrgyzstan', () => {
  test('fills ФИО and the прописка apart, and leaves the ПИН and passport', async ({ launch }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillRussianForm(page, {
      country: 'Kyrgyzstan',
      row: kyrgyzstan,
      fields: ['Иванов Иван Иванович', 'ivan.ivanov@example.com', 'ул. Киевская', '120000'],
      yourself: ['ПИН', 'Номер паспорта', 'Дата рождения', 'Гражданство', 'Семейное положение'],
      filled: {
        fio: 'Иванов Иван Иванович',
        otchestvo: 'Иванович',
        email: 'ivan.ivanov@example.com',
        index: '720040',
        city: 'Бишкек',
        street: 'ул. Киевская',
        house: '96',
        flat: '10',
        salary: '120000',
      },
      empty: ['pin', 'passport', 'dob', 'citizenship', 'marital'],
      phone: '996555123456',
      registration: { holds: ['ул. Ленина', 'Ош', '723500'], not: 'Киевская' },
    });
  });
});

test.describe('Colombia', () => {
  test('fills the municipio and departamento, and leaves the documento, EPS, RH and estrato', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: colombia,
      shows: ['Laura', 'Restrepo Gómez', 'Calle 10 # 43-21, Apto 502', 'Medellín', 'Antioquia'],
      yourself: [
        'Tipo de documento',
        'Número de documento',
        'Ciudad de expedición',
        'Fecha de nacimiento',
        'Estado civil',
        'EPS',
        'Fondo de pensiones',
        'RH',
        'Estrato',
      ],
      form: {
        nombres: 'Laura',
        apellidos: 'Restrepo Gómez',
        email: 'laura.restrepo@example.com',
        direccion: 'Calle 10 # 43-21, Apto 502',
        barrio: 'El Poblado',
        municipio: 'Medellín',
        departamento: 'Antioquia',
        salario: '96000000',
        tipoDocumento: '',
        documento: '',
        expedicion: '',
        dob: '',
        estadoCivil: '',
        eps: '',
        pensiones: '',
        rh: '',
        estrato: '',
      },
      note: GERMAN_NOTE('Colombia'),
      rtlProbe: 'Número de documento',
    });
    expect(site.state.forms.co.celular?.replace(/\D/g, '')).toContain('3001234567');
  });
});

test.describe('Peru', () => {
  test('fills the distrito and departamento, asks the provincia and last pay, and leaves the DNI and RUC', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: peru,
      shows: ['Rosa', 'Quispe Huamán', 'Av. Larco 1301', 'Miraflores', 'Lima'],
      yourself: ['DNI', 'Fecha de nacimiento', 'Sistema de pensiones', 'RUC'],
      form: {
        nombres: 'Rosa',
        apellidos: 'Quispe Huamán',
        email: 'rosa.quispe@example.com',
        direccion: 'Av. Larco 1301',
        distrito: 'Miraflores',
        provincia: '',
        departamento: 'Lima',
        salario: '84000',
        ultima: '',
        dni: '',
        dob: '',
        pensiones: '',
        ruc: '',
      },
      note: null,
      rtlProbe: 'DNI',
    });
    expect(site.state.forms.pe.celular?.replace(/\D/g, '')).toContain('987654321');
  });
});

test.describe('Guatemala', () => {
  test('fills the municipio and departamento, asks the zona, and leaves the DPI, NIT, IGSS and pueblo', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: guatemala,
      shows: ['Ixchel', 'Morales Tzul', '5a. avenida 10-20, zona 10', 'Mixco', 'Guatemala'],
      yourself: [
        'DPI',
        'NIT',
        'Afiliación IGSS',
        'Fecha de nacimiento',
        'Estado civil',
        'Pueblo de pertenencia',
        'Antecedentes penales y policíacos',
      ],
      form: {
        nombres: 'Ixchel',
        apellidos: 'Morales Tzul',
        email: 'ixchel.morales@example.com',
        direccion: '5a. avenida 10-20, zona 10',
        zona: '',
        municipio: 'Mixco',
        departamento: 'Guatemala',
        salario: '180000',
        dpi: '',
        nit: '',
        igss: '',
        dob: '',
        estadoCivil: '',
        pueblo: '',
        antecedentes: '',
      },
      note: GERMAN_NOTE('Guatemala'),
      rtlProbe: 'DPI',
    });
    expect(site.state.forms.gt.celular?.replace(/\D/g, '')).toContain('51234567');
  });
});

test.describe('Costa Rica', () => {
  test('fills the provincia, cantón, distrito and otras señas, and leaves the cédula, DIMEX and hoja de delincuencia', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: costaRica,
      shows: ['Mariana', 'Vargas Solís', 'De la iglesia, 200 m norte, casa 15', 'San Rafael'],
      yourself: [
        'Cédula de identidad',
        'DIMEX',
        'Fecha de nacimiento',
        'Nacionalidad',
        'Número de asegurado',
        'Hoja de delincuencia',
      ],
      form: {
        nombre: 'Mariana',
        apellidos: 'Vargas Solís',
        email: 'mariana.vargas@example.com',
        provincia: 'San José',
        canton: 'Escazú',
        distrito: 'San Rafael',
        senas: 'De la iglesia, 200 m norte, casa 15',
        salario: '14400000',
        cedula: '',
        dimex: '',
        dob: '',
        nacionalidad: '',
        asegurado: '',
        delincuencia: '',
      },
      note: null,
      rtlProbe: 'DIMEX',
    });
    expect(site.state.forms.cr.telefono?.replace(/\D/g, '')).toContain('87654321');
  });
});

test.describe('El Salvador', () => {
  test('fills the distrito as the town, asks the municipio beside it, and leaves the DUI, NIT, ISSS and AFP', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: elSalvador,
      shows: ['Karla', 'Menjívar Cruz', 'Pasaje 7, casa 23', 'Colonia Utila', 'Santa Tecla'],
      yourself: [
        'Número de DUI',
        'NIT',
        'Fecha de nacimiento',
        'Estado familiar',
        'Número de ISSS',
        'AFP a la que pertenece',
        'Solvencia de la PNC',
      ],
      form: {
        nombres: 'Karla',
        apellidos: 'Menjívar Cruz',
        casada: '',
        email: 'karla.menjivar@example.com',
        direccion: 'Pasaje 7, casa 23',
        colonia: 'Colonia Utila',
        departamento: 'La Libertad',
        municipio: '',
        distrito: 'Santa Tecla',
        salario: '14400',
        dui: '',
        nit: '',
        dob: '',
        estadoFamiliar: '',
        isss: '',
        afp: '',
        solvencia: '',
      },
      note: null,
      rtlProbe: 'NIT',
    });
    expect(site.state.forms.sv.telefono?.replace(/\D/g, '')).toContain('71234567');
  });
});

test.describe('Honduras', () => {
  test('fills the colonia, municipio and departamento, asks the last pay, and leaves the DNI, RTN, IHSS and RAP', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: honduras,
      shows: ['Marlen', 'Zelaya Pineda', 'Bloque 5, casa 12', 'Colonia Kennedy', 'Tegucigalpa'],
      yourself: [
        'Número de identidad (DNI)',
        'RTN',
        'Fecha de nacimiento',
        'Estado civil',
        'Afiliación al IHSS',
        'RAP',
        'Antecedentes penales',
      ],
      form: {
        nombres: 'Marlen',
        apellidos: 'Zelaya Pineda',
        email: 'marlen.zelaya@example.com',
        direccion: 'Bloque 5, casa 12',
        colonia: 'Colonia Kennedy',
        municipio: 'Tegucigalpa',
        departamento: 'Francisco Morazán',
        ultimo: '',
        salario: '360000',
        dni: '',
        rtn: '',
        dob: '',
        estadoCivil: '',
        ihss: '',
        rap: '',
        antecedentes: '',
      },
      note: null,
      rtlProbe: 'RTN',
    });
    expect(site.state.forms.hn.celular?.replace(/\D/g, '')).toContain('98765432');
  });
});

test.describe('Canada', () => {
  test('fills an English form, and leaves the SIN and the employment equity questions whatever the US answers say', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: canada,
      shows: ['Sarah', 'MacLeod', '123 Main Street', 'Ontario', 'M5V 2T6'],
      yourself: [
        'SIN',
        'Gender',
        'Do you identify as a woman?',
        'Do you identify as an Indigenous person?',
        'Are you a member of a visible minority?',
        'Do you identify as a person with a disability?',
        'Race/Ethnicity',
      ],
      form: {
        firstName: 'Sarah',
        lastName: 'MacLeod',
        email: 'sarah.macleod@example.com',
        street: '123 Main Street',
        city: 'Toronto',
        province: 'Ontario',
        postalCode: 'M5V 2T6',
        entitled: 'Yes',
        currentSalary: '',
        salary: '98000',
        sin: '',
        gender: '',
        woman: '',
        indigenous: '',
        minority: '',
        disability: '',
        ethnicity: '',
      },
      note: null,
      rtlProbe: 'Do you identify as a woman?',
    });
    expect(site.state.forms.ca.phone?.replace(/\D/g, '')).toContain('4165550142');
  });

  test('fills a French form, asks the name at birth, and leaves the NAS and the questions on equity', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: quebec,
      shows: ['Geneviève', 'Tremblay', '45, rue Saint-Jean', 'G1R 1P7'],
      yourself: [
        "Numéro d'assurance sociale (NAS)",
        'Langue maternelle',
        'Vous identifiez-vous comme une femme ?',
        'Vous identifiez-vous comme Autochtone ?',
        "Faites-vous partie d'une minorité visible ?",
        'Vous identifiez-vous comme une personne handicapée ?',
      ],
      form: {
        prenom: 'Geneviève',
        nom: 'Tremblay',
        nomNaissance: '',
        courriel: 'genevieve.tremblay@example.com',
        adresse: '45, rue Saint-Jean',
        ville: 'Québec',
        province: 'Québec',
        codePostal: 'G1R 1P7',
        salaireActuel: '',
        salaire: '98000',
        nas: '',
        langue: '',
        femme: '',
        autochtone: '',
        minorite: '',
        handicap: '',
      },
      note: null,
      rtlProbe: 'Langue maternelle',
    });
    expect(site.state.forms.cafr.cellulaire?.replace(/\D/g, '')).toContain('4165550142');
  });
});

test.describe('Haiti', () => {
  test('fills the quartier, commune and département, asks the section communale, and leaves the NIF and NINU', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: haiti,
      shows: ['Wideline', 'Pierre', 'Rue Samba 1', 'Delmas 33', 'Ouest'],
      yourself: [
        'NIF',
        'NINU / CIN',
        'Date de naissance',
        'Sexe',
        'État civil',
        'Avez-vous déjà été arrêté(e) ?',
      ],
      form: {
        prenom: 'Wideline',
        nom: 'Pierre',
        email: 'wideline.pierre@example.com',
        adresse: 'Rue Samba 1',
        quartier: 'Delmas 33',
        section: '',
        commune: 'Delmas',
        departement: 'Ouest',
        dernier: '',
        salaire: '900000',
        nif: '',
        ninu: '',
        dob: '',
        sexe: '',
        etatCivil: '',
        arrete: '',
      },
      note: null,
      rtlProbe: 'NINU / CIN',
    });
    expect(site.state.forms.ht.telephone?.replace(/\D/g, '')).toContain('34123456');
  });
});

test.describe('Nicaragua', () => {
  test('fills the municipio, departamento and barrio, asks the teléfono convencional, and leaves the cédula, INSS and police record', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: nicaragua,
      shows: ['Xochitl Mendoza Ruiz', 'De la iglesia 1c al este, 1/2c al norte', 'Nindirí'],
      yourself: [
        'No. de Cédula',
        'Número INSS',
        'Fecha de Nacimiento',
        'Estado Civil',
        'No. de hijos',
        'Récord de policía',
      ],
      form: {
        nombre: 'Xochitl Mendoza Ruiz',
        email: 'xochitl.mendoza@example.com',
        departamento: 'Masaya',
        municipio: 'Nindirí',
        barrio: 'Barrio Santa Ana Sur',
        direccion: 'De la iglesia 1c al este, 1/2c al norte',
        salario: '480000',
        convencional: '',
        actual: '',
        cedula: '',
        inss: '',
        dob: '',
        estadoCivil: '',
        hijos: '',
        record: '',
      },
      note: GERMAN_NOTE('Nicaragua'),
      rtlProbe: 'Número INSS',
    });
    expect(site.state.forms.ni.movil?.replace(/\D/g, '')).toContain('81234567');
  });
});

test.describe('Panama', () => {
  test('fills the provincia and barriada, asks the distrito and corregimiento, and leaves the cédula, RUC and seguro social', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: panama,
      shows: ['Itzel', 'Batista Ríos', 'Calle 6ta, casa 12', 'Villa Lucre', '24000'],
      yourself: [
        'Nº de Cédula/pasaporte',
        'RUC y DV',
        'Nº de Seguro Social',
        'Fecha de nacimiento',
        'Estado civil',
        'Cantidad de dependientes',
        'Historial penal y policivo',
      ],
      form: {
        nombre: 'Itzel',
        apellidos: 'Batista Ríos',
        email: 'itzel.batista@example.com',
        provincia: 'Panamá',
        distrito: '',
        corregimiento: '',
        barriada: 'Villa Lucre',
        direccion: 'Calle 6ta, casa 12',
        salario: '24000',
        actual: '',
        cedula: '',
        ruc: '',
        seguro: '',
        dob: '',
        estadoCivil: '',
        dependientes: '',
        historial: '',
      },
      note: GERMAN_NOTE('Panama'),
      rtlProbe: 'RUC y DV',
    });
    expect(site.state.forms.pa.celular?.replace(/\D/g, '')).toContain('61234567');
  });
});

test.describe('Bolivia', () => {
  test('fills the zona and departamento, asks the provincia, and leaves the C.I., AFP and CUA', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: bolivia,
      shows: ['Carla', 'Mamani Flores', 'Calle Azurduy 158', 'Queru Queru', 'Cochabamba'],
      yourself: [
        'C.I.',
        'Expedido en',
        'Fecha de nacimiento',
        'Estado civil',
        'AFP',
        'NUA/CUA',
        'Nº de Libreta Militar',
      ],
      form: {
        nombres: 'Carla',
        apellidos: 'Mamani Flores',
        email: 'carla.mamani@example.com',
        direccion: 'Calle Azurduy 158',
        zona: 'Queru Queru',
        ciudad: 'Cochabamba',
        provincia: '',
        departamento: 'Cochabamba',
        salario: '96000',
        ci: '',
        expedido: '',
        dob: '',
        estadoCivil: '',
        afp: '',
        cua: '',
        libreta: '',
      },
      note: GERMAN_NOTE('Bolivia'),
      rtlProbe: 'C.I.',
    });
    expect(site.state.forms.bo.celular?.replace(/\D/g, '')).toContain('71234567');
  });
});

test.describe('the Dominican Republic', () => {
  test('fills the sector and provincia, asks the municipio and pay now, and leaves the cédula, ARS and NSS', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: dominicanRepublic,
      shows: ['Rafael', 'Peña Rosario', 'C/45 # 33', 'Los Minas', 'Santo Domingo'],
      yourself: [
        'Cédula de identidad y electoral',
        'Fecha de nacimiento',
        'ARS',
        'AFP',
        'NSS',
        'Papel de buena conducta',
      ],
      form: {
        nombres: 'Rafael',
        apellidos: 'Peña Rosario',
        calle: 'C/45 # 33',
        sector: 'Los Minas',
        municipio: '',
        provincia: 'Santo Domingo',
        salario: '960000',
        actual: '',
        cedula: '',
        dob: '',
        ars: '',
        afp: '',
        nss: '',
        conducta: '',
      },
      note: null,
      rtlProbe: 'NSS',
    });
    expect(site.state.forms.do.telefono?.replace(/\D/g, '')).toContain('8095551234');
  });
});

test.describe('Ecuador', () => {
  test('fills the provincia and city, asks the cantón, parroquia and cross street, and leaves the cédula', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: ecuador,
      shows: ['Gabriela', 'Cevallos Mora', 'Av. Amazonas N34-451', 'Pichincha', 'Quito'],
      yourself: [
        'N.º de cédula',
        'Lugar y fecha de nacimiento',
        'N.º de cargas',
        'Tipo de sangre',
        '¿Posee carnet del CONADIS?',
        'Afiliado al IESS',
      ],
      form: {
        nombres: 'Gabriela',
        apellidos: 'Cevallos Mora',
        email: 'gabriela.cevallos@example.com',
        convencional: '',
        principal: 'Av. Amazonas N34-451',
        secundaria: '',
        provincia: 'Pichincha',
        canton: '',
        parroquia: '',
        ciudad: 'Quito',
        aspiracion: '18000',
        cedula: '',
        dob: '',
        cargas: '',
        sangre: '',
        conadis: '',
        iess: '',
      },
      note: null,
      rtlProbe: 'N.º de cédula',
    });
    expect(site.state.forms.ec.celular?.replace(/\D/g, '')).toContain('991234567');
  });
});

test.describe('Uruguay', () => {
  test('fills the door number, apto. and departamento apart, and leaves the cédula and credencial', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: uruguay,
      shows: ['Valentina', 'Pereyra Olivera', 'Chaná', '1215', 'Apto. 152', 'Montevideo'],
      yourself: [
        'C.I.',
        'Credencial cívica',
        'Fecha de nacimiento',
        'Mutualista',
        '¿Tiene carné de salud vigente?',
      ],
      form: {
        nombres: 'Valentina',
        apellidos: 'Pereyra Olivera',
        email: 'valentina.pereyra@example.com',
        calle: 'Chaná',
        puerta: '1215',
        apto: 'Apto. 152',
        barrio: 'Cordón',
        localidad: 'Montevideo',
        departamento: 'Montevideo',
        pretension: '960000',
        actual: '',
        ci: '',
        credencial: '',
        dob: '',
        mutualista: '',
        carne: '',
      },
      note: GERMAN_NOTE('Uruguay'),
      rtlProbe: 'Credencial cívica',
    });
    expect(site.state.forms.uy.celular?.replace(/\D/g, '')).toContain('99123456');
  });
});

test.describe('Paraguay', () => {
  test('fills the barrio, distrito and departamento, and leaves the C.I., RUC, IPS and police record', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: paraguay,
      shows: ['Lourdes', 'Benítez Ayala', 'Avda. España 1245', 'Las Mercedes', 'Asunción'],
      yourself: [
        'C.I. Nº',
        'RUC',
        'Fecha de nacimiento',
        'Estado civil',
        '¿Aporta a IPS?',
        'Antecedentes policiales',
      ],
      form: {
        nombres: 'Lourdes',
        apellidos: 'Benítez Ayala',
        email: 'lourdes.benitez@example.com',
        direccion: 'Avda. España 1245',
        barrio: 'Las Mercedes',
        ciudad: 'Asunción',
        departamento: 'Asunción',
        salario: '96000000',
        actual: '',
        ci: '',
        ruc: '',
        dob: '',
        antecedentes: '',
      },
      note: GERMAN_NOTE('Paraguay'),
      rtlProbe: 'C.I. Nº',
    });
    expect(site.state.forms.py.celular?.replace(/\D/g, '')).toContain('981234567');
  });
});

test.describe('Venezuela', () => {
  test('fills the urbanización, estado and zona postal, asks the municipio and home phone, and leaves the C.I. and RIF', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: venezuela,
      shows: ['Andreína', 'Rondón Pérez', 'Altamira', 'Caracas', 'Miranda', '1060'],
      yourself: [
        'C.I. (V o E)',
        'RIF',
        'Fecha de nacimiento',
        'Edo. Civil',
        'Carga familiar',
        'Carnet de la Patria',
      ],
      form: {
        nombres: 'Andreína',
        apellidos: 'Rondón Pérez',
        email: 'andreina.rondon@example.com',
        habitacion: '',
        direccion: 'Av. San Juan Bosco, Edif. Roraima, piso 5',
        urbanizacion: 'Altamira',
        municipio: '',
        ciudad: 'Caracas',
        estado: 'Miranda',
        zonaPostal: '1060',
        aspira: '9600',
        actual: '',
        ci: '',
        rif: '',
        dob: '',
        carga: '',
        patria: '',
      },
      note: GERMAN_NOTE('Venezuela'),
      rtlProbe: 'Carnet de la Patria',
    });
    expect(site.state.forms.ve.celular?.replace(/\D/g, '')).toContain('4125551234');
  });
});

test.describe('Ivory Coast', () => {
  test('fills the prénoms, quartier and ville, asks the commune and the pay now, and leaves the ID, CNPS and personal questions', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: ivoryCoast,
      shows: ['Aya', 'Kouassi', 'Rue des Jardins, villa 12', 'Riviera 2', 'Abidjan', '9000000'],
      yourself: [
        "Type de pièce d'identité",
        "Numéro de pièce d'identité",
        'N° CNPS',
        'Date de naissance',
        'Situation matrimoniale',
        'Ethnie',
      ],
      form: {
        nom: 'Kouassi',
        prenoms: 'Aya',
        email: 'aya.kouassi@example.com',
        adresse: 'Rue des Jardins, villa 12',
        quartier: 'Riviera 2',
        commune: '',
        ville: 'Abidjan',
        actuel: '',
        pretentions: '9000000',
        typePiece: '',
        piece: '',
        cnps: '',
        dob: '',
        matrimoniale: '',
        ethnie: '',
      },
      note: GERMAN_NOTE('Côte d’Ivoire'),
      rtlProbe: 'N° CNPS',
    });
    expect(site.state.forms.ci.telephone?.replace(/\D/g, '')).toContain('0504030201');
  });
});

test.describe('Senegal', () => {
  test('fills the whole name, quartier and région, asks the maiden name and département, and leaves the CNI, IPRES and personal questions', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: senegal,
      shows: ['Diop Awa', '12 avenue Cheikh Anta Diop', 'Fann', '10700', 'Dakar', '9000000'],
      yourself: [
        'N° CNI',
        'N° sécurité sociale/IPRES',
        'Date de naissance',
        'Lieu de naissance',
        'Nationalité(s)',
        'Situation de famille',
        'Confrérie',
      ],
      form: {
        nomPrenoms: 'Diop Awa',
        jeuneFille: '',
        email: 'awa.diop@example.com',
        adresse: '12 avenue Cheikh Anta Diop',
        quartier: 'Fann',
        codePostal: '10700',
        ville: 'Dakar',
        departement: '',
        region: 'Dakar',
        pretentions: '9000000',
        cni: '',
        ipres: '',
        dob: '',
        lieu: '',
        nationalite: '',
        famille: '',
        confrerie: '',
      },
      note: GERMAN_NOTE('Senegal'),
      rtlProbe: 'Confrérie',
    });
    expect(site.state.forms.sn.telephone?.replace(/\D/g, '')).toContain('771234567');
  });
});

test.describe('Cameroon', () => {
  test('fills an English form with the quarter and the region by its English name, asks the division and the pay now, and leaves the ID, NIU, CNPS and origin', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: cameroon,
      shows: ['Brenda', 'Tabi', 'Commercial Avenue', 'Nkwen', 'Bamenda', 'North West', '6000000'],
      yourself: [
        'Maiden name',
        'National ID card number',
        'NIU (Unique Identifier Number)',
        'CNPS number',
        'Date of birth',
        'Marital status',
        'Region of origin',
        'Tribe',
      ],
      form: {
        surname: 'Tabi',
        firstName: 'Brenda',
        email: 'brenda.tabi@example.com',
        address: 'Commercial Avenue',
        quarter: 'Nkwen',
        town: 'Bamenda',
        region: 'North West',
        expected: '6000000',
        subdivision: '',
        division: '',
        current: '',
        maiden: '',
        nid: '',
        niu: '',
        cnps: '',
        dob: '',
        marital: '',
        origin: '',
        tribe: '',
      },
      note: GERMAN_NOTE('Cameroon'),
      rtlProbe: 'Region of origin',
    });
    expect(site.state.forms.cm.phone?.replace(/\D/g, '')).toContain('671234567');
  });

  test('fills a French form for a job posted in English, and leaves the village and région d’origine', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: francophoneCameroon,
      shows: ['Serge', 'Mbarga', 'Rue Njo-Njo', 'Bonapriso', 'Douala', 'Littoral', '6000000'],
      yourself: [
        "N° de la Carte Nationale d'Identité",
        'NIU',
        'Matricule CNPS',
        'Date de naissance (Date of birth)',
        'Lieu de naissance (Place of birth)',
        'Situation matrimoniale',
        "Région d'origine",
        'Village',
      ],
      form: {
        noms: 'Mbarga',
        prenoms: 'Serge',
        email: 'serge.mbarga@example.com',
        adresse: 'Rue Njo-Njo',
        quartier: 'Bonapriso',
        ville: 'Douala',
        departement: '',
        region: 'Littoral',
        pretentions: '6000000',
        cni: '',
        niu: '',
        cnps: '',
        dob: '',
        lieu: '',
        matrimoniale: '',
        origine: '',
        village: '',
      },
      note: GERMAN_NOTE('Cameroon'),
      rtlProbe: 'Matricule CNPS',
    });
    expect(site.state.forms.cmfr.telephone?.replace(/\D/g, '')).toContain('677123456');
  });
});

test.describe('Gabon', () => {
  test('fills the quartier, ville and province, asks the commune and département, and leaves the NIP, CNSS, CNAMGS and personal questions', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: gabon,
      shows: ['Paul', 'Ndong', 'Boulevard Triomphal', 'Louis', 'Libreville', 'Estuaire', '7200000'],
      yourself: [
        'Nom de jeune fille',
        'Numéro NIP',
        'N° CNSS',
        'N° CNAMGS',
        'Date de naissance',
        'Nationalité',
        'Situation matrimoniale',
        'Ethnie',
        'Personne à contacter',
      ],
      form: {
        nom: 'Ndong',
        prenoms: 'Paul',
        email: 'paul.ndong@example.com',
        adresse: 'Boulevard Triomphal',
        quartier: 'Louis',
        ville: 'Libreville',
        commune: '',
        departement: '',
        province: 'Estuaire',
        actuel: '',
        pretentions: '7200000',
        jeuneFille: '',
        nip: '',
        cnss: '',
        cnamgs: '',
        dob: '',
        nationalite: '',
        matrimoniale: '',
        ethnie: '',
        contact: '',
      },
      note: GERMAN_NOTE('Gabon'),
      rtlProbe: 'N° CNAMGS',
    });
    expect(site.state.forms.ga.telephone?.replace(/\D/g, '')).toContain('77280150');
  });
});

test.describe('Mali', () => {
  test('fills the prénoms, quartier and région, asks the porte, commune and cercle, and leaves the NINA, INPS and personal questions', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: mali,
      shows: ['Aminata', 'Traoré', 'Rue 406, porte 39', 'Magnambougou', 'Bamako', '9000000'],
      yourself: [
        'N° NINA',
        'N° INPS',
        'Date et lieu de naissance',
        'Nationalité',
        'Situation matrimoniale',
        'Ethnie',
        'Personne à contacter en cas de besoin',
      ],
      form: {
        nom: 'Traoré',
        prenoms: 'Aminata',
        email: 'aminata.traore@example.com',
        adresse: 'Rue 406, porte 39',
        porte: '',
        quartier: 'Magnambougou',
        commune: '',
        cercle: '',
        ville: 'Bamako',
        region: 'Bamako',
        pretentions: '9000000',
        nina: '',
        inps: '',
        dob: '',
        nationalite: '',
        matrimoniale: '',
        ethnie: '',
        contact: '',
      },
      note: GERMAN_NOTE('Mali'),
      rtlProbe: 'N° NINA',
    });
    expect(site.state.forms.ml.telephone?.replace(/\D/g, '')).toContain('76123456');
  });
});

test.describe('Burkina Faso', () => {
  test('fills the quartier and the région of 2025, asks the secteur, province, maiden name and landline, and leaves the CNIB, CNSS, IFU and personal questions', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: burkinaFaso,
      shows: ['Salif', 'Ouédraogo', '566 avenue de la Nation', 'Dapoya', 'Kadiogo', '9000000'],
      yourself: [
        'N° CNIB',
        'N° CNSS',
        'IFU',
        'Date de naissance',
        'Situation matrimoniale',
        'Religion',
        'Personne à contacter en cas de besoin',
      ],
      form: {
        nom: 'Ouédraogo',
        prenoms: 'Salif',
        jeuneFille: '',
        email: 'salif.ouedraogo@example.com',
        domicile: '',
        adresse: '566 avenue de la Nation',
        secteur: '',
        quartier: 'Dapoya',
        ville: 'Ouagadougou',
        province: '',
        region: 'Kadiogo',
        pretentions: '9000000',
        cnib: '',
        cnss: '',
        ifu: '',
        dob: '',
        matrimoniale: '',
        religion: '',
        contact: '',
      },
      note: GERMAN_NOTE('Burkina Faso'),
      rtlProbe: 'N° CNIB',
    });
    expect(site.state.forms.bf.telephone?.replace(/\D/g, '')).toContain('70123456');
  });
});

test.describe('Benin', () => {
  test('fills the prénoms, quartier and département, asks the lot, arrondissement and commune, and leaves the NPI, IFU, CNSS and personal questions', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: benin,
      shows: ['Afi', 'Hounkpatin', 'Lot 111, rue 12.345', 'Fidjrossè', 'Littoral', '7500000'],
      yourself: [
        'Nom de jeune fille',
        'N° NPI',
        'IFU',
        'N° CNSS',
        'Date et lieu de naissance',
        'Situation matrimoniale',
        'Ethnie',
        'Personne à contacter en cas de besoin',
      ],
      form: {
        nom: 'Hounkpatin',
        prenoms: 'Afi',
        email: 'afi.hounkpatin@example.com',
        adresse: 'Lot 111, rue 12.345',
        ilot: '',
        quartier: 'Fidjrossè',
        arrondissement: '',
        commune: '',
        ville: 'Cotonou',
        departement: 'Littoral',
        pretentions: '7500000',
        jeuneFille: '',
        npi: '',
        ifu: '',
        cnss: '',
        dob: '',
        matrimoniale: '',
        ethnie: '',
        contact: '',
      },
      note: GERMAN_NOTE('Benin'),
      rtlProbe: 'N° NPI',
    });
    expect(site.state.forms.bj.telephone?.replace(/\D/g, '')).toContain('95123456');
  });
});

test.describe('Togo', () => {
  test('fills the quartier and the région, asks the préfecture, boîte postale and current pay, and leaves the NIU, CNSS number, papers and personal questions', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: togo,
      shows: ['Kossi', 'Amegah', '4638 boulevard Eyadema', 'Tokoin', 'Grand Lomé', '7500000'],
      yourself: [
        'Nom époux',
        'NIU',
        'N° Assurance',
        'N° pièce',
        'Date de naissance',
        'Nationalité',
        'Handicapé ?',
        'Personne à prévenir',
      ],
      form: {
        nom: 'Amegah',
        prenoms: 'Kossi',
        email: 'kossi.amegah@example.com',
        quartier: 'Tokoin',
        rue: '4638 boulevard Eyadema',
        bp: '',
        ville: 'Lomé',
        prefecture: '',
        region: 'Grand Lomé',
        actuel: '',
        pretentions: '7500000',
        epoux: '',
        niu: '',
        assurance: '',
        piece: '',
        dob: '',
        nationalite: '',
        handicap: '',
        contact: '',
      },
      note: GERMAN_NOTE('Togo'),
      rtlProbe: 'N° Assurance',
    });
    expect(site.state.forms.tg.telephone?.replace(/\D/g, '')).toContain('90123456');
  });
});

test.describe('Madagascar', () => {
  test('fills the lot, quartier, postcode and région, asks the fokontany, commune, landline and current pay, and leaves the CIN, CNaPS number and personal questions', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: madagascar,
      shows: ['Voahangy', 'Rakotomalala', 'Lot IVL 41 Ter B', 'Andohatapenaka', '18000000'],
      yourself: [
        'Date et lieu de naissance',
        'Situation matrimoniale',
        'CIN n°',
        'CIN délivrée le',
        'N° CNaPS',
      ],
      form: {
        nom: 'Rakotomalala',
        prenoms: 'Voahangy',
        email: 'voahangy.rakotomalala@example.com',
        adresse: 'Lot IVL 41 Ter B',
        quartier: 'Andohatapenaka',
        ville: 'Antananarivo',
        cp: '101',
        region: 'Analamanga',
        pretentions: '18000000',
        fixe: '',
        fokontany: '',
        commune: '',
        actuel: '',
        dob: '',
        matrimoniale: '',
        cin: '',
        delivree: '',
        cnaps: '',
      },
      note: GERMAN_NOTE('Madagascar'),
      rtlProbe: 'N° CNaPS',
    });
    expect(site.state.forms.mg.telephone?.replace(/\D/g, '')).toContain('341234567');
  });
});

test.describe('Australia', () => {
  test('fills the unit with the street, the suburb and the state, asks pay with super and the referee, and leaves the TFN, super fund and origin', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: australia,
      shows: ['Olivia', 'Nguyen', 'Unit 4, 18 King Street', 'Newtown', 'New South Wales', '95000'],
      yourself: [
        'Title',
        'Previous names',
        'Date of birth',
        'Are you of Aboriginal and/or Torres Strait Islander origin?',
        'Are you an Australian citizen?',
        'Tax File Number (TFN)',
        'Superannuation fund name',
        'Working with Children Check number',
      ],
      form: {
        givenNames: 'Olivia',
        surname: 'Nguyen',
        email: 'olivia.nguyen@example.com',
        address: 'Unit 4, 18 King Street',
        suburb: 'Newtown',
        state: 'New South Wales',
        postcode: '2042',
        expected: '95000',
        homePhone: '',
        withSuper: '',
        current: '',
        referee: '',
        refereePhone: '',
        title: '',
        previousNames: '',
        dob: '',
        firstNations: '',
        citizen: '',
        tfn: '',
        superFund: '',
        wwcc: '',
      },
      note: null,
      rtlProbe: 'Superannuation fund name',
    });
    expect(site.state.forms.au.mobile?.replace(/\D/g, '')).toContain('412345678');
  });
});

test.describe('Nigeria', () => {
  test('fills the state in a list and the monthly pay in naira, asks the local government area and national service, and leaves the origin, NIN and tribe', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: nigeria,
      shows: ['Okafor', 'Chidinma', '34 Alayande Close', 'Abuja (FCT)', '450000'],
      yourself: [
        'Other Name',
        'Date of Birth',
        'Gender',
        'Marital Status',
        'State of Origin',
        'National Identification Number (NIN)',
        'BVN',
        'Tribe',
        'Genotype',
      ],
      form: {
        surname: 'Okafor',
        firstName: 'Chidinma',
        email: 'chidinma.okafor@example.com',
        address: '34 Alayande Close',
        city: 'Abuja',
        state: 'Abuja (FCT)',
        expected: '450000',
        authorized: 'Yes',
        otherName: '',
        whatsapp: '',
        dob: '',
        gender: '',
        marital: '',
        origin: '',
        lga: '',
        permanent: '',
        nin: '',
        bvn: '',
        nysc: '',
        tribe: '',
        genotype: '',
        current: '',
        guarantor: '',
      },
      note: null,
      rtlProbe: 'State of Origin',
    });
    expect(site.state.forms.ng.phone?.replace(/\D/g, '')).toContain('8031234567');
  });
});

test.describe('Ghana', () => {
  test('fills the digital address and the region, asks the district, and leaves the home town and Ghana Card', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: ghana,
      shows: ['Mensah', 'Kwame', '7 Asafoatse Nettey Road', 'GA-183-8164', 'Greater Accra', '6000'],
      yourself: [
        'Former names',
        'Date of Birth',
        'Home Town',
        'Nationality',
        'Ghana Card Number',
        'SSNIT No.',
        'Name of spouse',
      ],
      form: {
        surname: 'Mensah',
        firstNames: 'Kwame',
        email: 'kwame.mensah@example.com',
        address: '7 Asafoatse Nettey Road',
        digital: 'GA-183-8164',
        town: 'Accra',
        region: 'Greater Accra',
        expected: '6000',
        authorized: 'Yes',
        formerNames: '',
        dob: '',
        homeTown: '',
        nationality: '',
        postal: '',
        district: '',
        ghanaCard: '',
        ssnit: '',
        service: '',
        present: '',
        spouse: '',
        guarantor: '',
      },
      note: GERMAN_NOTE('Ghana'),
      rtlProbe: 'Ghana Card Number',
    });
    expect(site.state.forms.gh.mobile?.replace(/\D/g, '')).toContain('241234567');
  });
});

test.describe('The Philippines', () => {
  test('fills the barangay, the city and the province, asks the permanent and provincial addresses, and leaves the SSS, PhilHealth and Pag-IBIG numbers', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: philippines,
      shows: ['Dela Cruz', 'Maria', '7117 Kundiman Street', 'Sampaloc', 'Metro Manila', '45000'],
      yourself: [
        'Date of Birth',
        'Age',
        'Civil Status',
        'Height (cm)',
        'SSS No.',
        'PhilHealth No.',
        'Pag-IBIG No.',
        'TIN',
        'Are you a solo parent?',
      ],
      form: {
        lastName: 'Dela Cruz',
        firstName: 'Maria',
        email: 'maria.dela@example.com',
        address: '7117 Kundiman Street',
        barangay: 'Sampaloc',
        city: 'Manila',
        province: 'Metro Manila',
        zip: '1008',
        expected: '45000',
        authorized: 'Yes',
        middleName: '',
        extension: '',
        dob: '',
        age: '',
        civil: '',
        height: '',
        subdivision: '',
        permanent: '',
        provincial: '',
        sss: '',
        philhealth: '',
        pagibig: '',
        tin: '',
        solo: '',
        gross: '',
      },
      note: null,
      rtlProbe: 'SSS No.',
    });
    expect(site.state.forms.ph.cellphone?.replace(/\D/g, '')).toContain('9171234567');
  });
});

test.describe('New Zealand', () => {
  test('fills labels in Māori and English, the suburb and the town, asks the region, and leaves the iwi, IRD number and convictions', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: newZealand,
      shows: ['Aroha', 'Walker', '236 Majoribanks Street', 'Mount Victoria', 'Wellington', '85000'],
      yourself: [
        'Title',
        'Previous names',
        'Date of Birth',
        'Iwi',
        'Ethnicity',
        'Are you a New Zealand citizen?',
        'IRD number',
        "Driver's licence number",
        'Have you ever had a criminal conviction?',
        'Have you had an injury or medical condition caused by gradual process?',
      ],
      form: {
        surname: 'Walker',
        firstNames: 'Aroha',
        email: 'aroha.walker@example.com',
        address: '236 Majoribanks Street',
        suburb: 'Mount Victoria',
        town: 'Wellington',
        postcode: '6011',
        expected: '85000',
        homePhone: '',
        region: '',
        current: '',
        referee: '',
        title: '',
        previousNames: '',
        dob: '',
        iwi: '',
        ethnicity: '',
        citizen: '',
        ird: '',
        licence: '',
        convictions: '',
        medical: '',
      },
      note: null,
      rtlProbe: 'IRD number',
    });
    expect(site.state.forms.nz.mobile?.replace(/\D/g, '')).toContain('211234567');
  });
});

test.describe('South Africa', () => {
  test('fills the names, the suburb and the province, asks the postal address and cost to company, and leaves the race, ID number and pending cases', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: southAfrica,
      shows: ['Thandi', 'Nkosi', 'Unit 5, 14 Oak Avenue', 'Morningside', 'Durban', '540000'],
      yourself: [
        'Title',
        'ID or passport number',
        'Date of birth',
        'Race (for employment equity purposes)',
        'Gender',
        'Do you have a disability?',
        'Are you a South African citizen?',
        'Have you ever been dismissed for misconduct?',
        'Do you have a pending criminal case against you?',
      ],
      form: {
        surname: 'Nkosi',
        fullNames: 'Thandi',
        email: 'thandi.nkosi@example.com',
        residential: 'Unit 5, 14 Oak Avenue',
        suburb: 'Morningside',
        town: 'Durban',
        province: 'Kwazulu Natal',
        postalCode: '4001',
        expected: '540000',
        officeHours: '',
        postalAddress: '',
        licenceCode: '',
        costToCompany: '',
        current: '',
        referee: '',
        title: '',
        idNumber: '',
        dob: '',
        race: '',
        gender: '',
        disability: '',
        citizen: '',
        misconduct: '',
        pending: '',
      },
      note: GERMAN_NOTE('South Africa'),
      rtlProbe: 'ID or passport number',
    });
    expect(site.state.forms.za.cellphone?.replace(/\D/g, '')).toContain('821234567');
  });
});

test.describe('Namibia', () => {
  test('fills the suburb, the town and the region, asks the postal address and the home phone, and leaves the ID number and the Affirmative Action group', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: namibia,
      shows: ['Ndapewa', 'Shikongo', '289 Frankie Fredericks Street', 'Olympia', 'Windhoek'],
      yourself: [
        'Maiden name',
        'Namibian ID Number',
        'Date of birth',
        'Citizenship',
        'Marital status',
        'Number of dependent children',
        'Affirmative Action Act: please identify your classification',
        'Work permit number',
        'Have you ever been boarded on medical grounds?',
      ],
      form: {
        surname: 'Shikongo',
        firstNames: 'Ndapewa',
        email: 'ndapewa.shikongo@example.com',
        physical: '289 Frankie Fredericks Street',
        suburb: 'Olympia',
        town: 'Windhoek',
        region: 'Khomas',
        expected: '420000',
        home: '',
        postalAddress: '',
        current: '',
        maidenName: '',
        idNumber: '',
        dob: '',
        citizenship: '',
        maritalStatus: '',
        children: '',
        classification: '',
        workPermit: '',
        boarded: '',
      },
      note: null,
      rtlProbe: 'Namibian ID Number',
    });
    expect(site.state.forms.na.cell?.replace(/\D/g, '')).toContain('811234567');
  });
});

test.describe('Botswana', () => {
  test('fills the given name beside the surname and the town, asks the postal address, and leaves the Omang, the home village and the ward', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: botswana,
      shows: ['Kagiso', 'Molefe', 'Plot 1234, Nelson Mandela Drive', 'Gaborone', '240000'],
      yourself: [
        'Omang/Passport number',
        'Date of birth',
        'Nationality',
        'Gender',
        'Home village',
        'Ward',
        'Next of kin',
        'Have you ever been convicted of a criminal offence?',
      ],
      form: {
        name: 'Kagiso',
        surname: 'Molefe',
        email: 'kagiso.molefe@example.com',
        physical: 'Plot 1234, Nelson Mandela Drive',
        town: 'Gaborone',
        expected: '240000',
        expectedOpen: '',
        postalAddress: '',
        omang: '',
        dob: '',
        nationality: '',
        gender: '',
        homeVillage: '',
        ward: '',
        nextOfKin: '',
        convicted: '',
      },
      note: null,
      rtlProbe: 'Omang/Passport number',
    });
    expect(site.state.forms.bw.mobile?.replace(/\D/g, '')).toContain('71234567');
  });
});

test.describe('Kenya', () => {
  test('fills the county from a list with codes, asks the sub-county, the postal address and pay by the month, and leaves the ID, the PIN, the home county and the personal questions', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: kenya,
      shows: ['Wanjiru', 'Kamau', '14 Ngong Road', 'Nairobi', '047 Nairobi City', '1800000'],
      yourself: [
        'Title',
        'Date of Birth',
        'ID/Passport No',
        'PIN NO',
        'Ethnicity',
        'Home County',
        'Home Ward',
        'Do you suffer from any physical impairment?',
        'Have you ever been convicted of any criminal offence or a subject of probation order?',
        'Alternative contact person',
      ],
      form: {
        surname: 'Kamau',
        firstName: 'Wanjiru',
        email: 'wanjiru.kamau@example.com',
        address: '14 Ngong Road',
        town: 'Nairobi',
        postcode: '00100',
        county: '047 Nairobi City',
        expected: '1800000',
        postal: '',
        subCounty: '',
        gross: '',
        monthly: '',
        title: '',
        dob: '',
        idNo: '',
        pin: '',
        ethnicity: '',
        homeCounty: '',
        homeWard: '',
        impairment: '',
        convicted: '',
        contact: '',
      },
      note: null,
      rtlProbe: 'Home County',
    });
    expect(site.state.forms.ke.mobile?.replace(/\D/g, '')).toContain('712345678');
  });
});

test.describe('Zambia', () => {
  test('fills the province from a list, asks the district, the postal address and pay with no period, and leaves the NRC, the NAPSA number and the personal questions', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: zambia,
      shows: ['Mwansa', 'Phiri', '21 Independence Avenue', 'Lusaka Province', '240000'],
      yourself: [
        'Date of Birth',
        'NRC Number',
        'NAPSA No.',
        'Nationality',
        'Marital Status',
        'Next of Kin Phone No.',
      ],
      form: {
        surname: 'Phiri',
        firstName: 'Mwansa',
        email: 'mwansa.phiri@example.com',
        address: '21 Independence Avenue',
        town: 'Lusaka',
        province: 'Lusaka Province',
        expected: '240000',
        postal: '',
        district: '',
        monthly: '',
        dob: '',
        nrc: '',
        napsa: '',
        nationality: '',
        marital: '',
        kin: '',
      },
      note: null,
      rtlProbe: 'NRC Number',
    });
    expect(site.state.forms.zm.mobile?.replace(/\D/g, '')).toContain('977123456');
  });
});

test.describe('Zimbabwe', () => {
  test('fills the suburb, the province and pay in US dollars, asks pay that names no money, and leaves the ID, the religion and the totem', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: zimbabwe,
      shows: ['Rudo Moyo', '34 Lucie Lane', 'Avondale', 'Harare', '18000'],
      yourself: ['Gender', 'Age', 'National ID No', 'Religion', 'Totem'],
      form: {
        fullName: 'Rudo Moyo',
        email: 'rudo.moyo@example.com',
        address: '34 Lucie Lane',
        suburb: 'Avondale',
        city: 'Harare',
        province: 'Harare',
        expected: '18000',
        phone2: '',
        unnamed: '',
        zig: '',
        gender: '',
        age: '',
        idNo: '',
        religion: '',
        totem: '',
      },
      note: null,
      rtlProbe: 'National ID No',
    });
    expect(site.state.forms.zw.phone?.replace(/\D/g, '')).toContain('772123456');
  });
});

test.describe('Malawi', () => {
  test('fills the district the person lives in, asks a District beside the home village, and leaves the village, the traditional authority and the ID', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: malawi,
      shows: ['Chikondi', 'Banda', '12 Kamuzu Highway', 'LILONGWE', '18000000'],
      yourself: [
        'Date of Birth',
        "Father's Name",
        'Nationality',
        'National ID Number',
        'Home Village',
        'T/A',
      ],
      form: {
        firstName: 'Chikondi',
        surname: 'Banda',
        email: 'chikondi.banda@example.com',
        address: '12 Kamuzu Highway',
        town: 'Lilongwe',
        postcode: '207233',
        livesIn: 'LILONGWE',
        expected: '18000000',
        district: '',
        current: '',
        dob: '',
        father: '',
        nationality: '',
        nid: '',
        village: '',
        ta: '',
      },
      note: null,
      rtlProbe: 'Home Village',
    });
    expect(site.state.forms.mw.mobile?.replace(/\D/g, '')).toContain('991234567');
  });
});

test.describe('Mauritius', () => {
  test('fills the town and pay in rupees, asks the phone at home and pay with no period, and leaves the identity card, offences and financial commitments', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: mauritius,
      shows: ['Priya', 'Ramgoolam', '10 Royal Road', 'Curepipe', '600000'],
      yourself: [
        'Title',
        'Maiden Name',
        'Marital Status',
        'Date of Birth',
        'National Identity Card No.',
        'Nationality',
        'Have you been the subject of an investigation/enquiry for any offence during the last 10 years?',
        "Do you have any financial commitment on your own or any third party's behalf?",
      ],
      form: {
        surname: 'Ramgoolam',
        firstName: 'Priya',
        email: 'priya.ramgoolam@example.com',
        address: '10 Royal Road',
        town: 'Curepipe',
        postcode: '74101',
        expected: '600000',
        home: '',
        monthly: '',
        title: '',
        maiden: '',
        marital: '',
        dob: '',
        nic: '',
        nationality: '',
        offence: '',
        commitment: '',
      },
      note: null,
      rtlProbe: 'National Identity Card No.',
    });
    expect(site.state.forms.mu.mobile?.replace(/\D/g, '')).toContain('57123456');
  });
});

test.describe('Uganda', () => {
  test('fills the district the person lives in, asks the sub-county, the village and current pay, and leaves the NIN, the home district, the religion and the parents', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: uganda,
      shows: ['Apio', 'Okello', '22 Siad Barre Avenue', 'Kampala', '36000000'],
      yourself: [
        'Sex',
        'Date of Birth',
        'Marital Status',
        'Religion',
        'National Identification No (NIN)',
        'Personal Voter Number',
        'Home District',
        "Father/Guardian's name",
      ],
      form: {
        surname: 'Okello',
        firstName: 'Apio',
        email: 'apio.okello@example.com',
        address: '22 Siad Barre Avenue',
        town: 'Kampala',
        district: 'KAMPALA',
        expected: '36000000',
        subCounty: '',
        village: '',
        current: '',
        referee: '',
        sex: '',
        dob: '',
        marital: '',
        religion: '',
        nin: '',
        voter: '',
        homeDistrict: '',
        father: '',
      },
      note: null,
      rtlProbe: 'Home District',
    });
    expect(site.state.forms.ug.phone?.replace(/\D/g, '')).toContain('772123456');
  });
});

test.describe('Tanzania', () => {
  test('fills the region, asks the council, the ward and the postal address, and leaves the NIDA number, the index number and a personal question in Swahili', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: tanzania,
      shows: ['Neema', 'Mushi', '22 Samora Avenue', 'Dar es Salaam', '24000000'],
      yourself: [
        'Date of Birth',
        'NIDA Number',
        'Form IV Index Number',
        'Kabila',
        'Marital Status',
        'Next of Kin Mobile',
      ],
      form: {
        firstName: 'Neema',
        surname: 'Mushi',
        email: 'neema.mushi@example.com',
        address: '22 Samora Avenue',
        city: 'Dar es Salaam',
        region: 'Dar es Salaam',
        expected: '24000000',
        postal: '',
        council: '',
        ward: '',
        current: '',
        dob: '',
        nida: '',
        index: '',
        tribe: '',
        marital: '',
        kin: '',
      },
      note: null,
      rtlProbe: 'NIDA Number',
    });
    expect(site.state.forms.tz.mobile?.replace(/\D/g, '')).toContain('712345678');
  });
});

test.describe('Lesotho', () => {
  test('fills the given names beside a surname, the district and the pay in maloti, asks the village, the postal address and another cell, and leaves the ID, the chief and the personal questions', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: lesotho,
      shows: ['Lineo', 'Mokoena', '14 Kingsway', 'Maseru District', '12000'],
      yourself: [
        'Title',
        'Date of Birth',
        'Nationality',
        'Passport No',
        'National Identity Number',
        'Name of Chief',
        'Are you living with any disabilities?',
        'Have you ever been convicted of any crime?',
        'Emergency Contact Details',
      ],
      form: {
        surname: 'Mokoena',
        fullNames: 'Lineo',
        email: 'lineo.mokoena@example.com',
        address: '14 Kingsway',
        town: 'Maseru',
        district: 'Maseru District',
        expected: '12000',
        postal: '',
        village: '',
        altCell: '',
        current: '',
        title: '',
        dob: '',
        nationality: '',
        passport: '',
        idNo: '',
        chief: '',
        disabled: '',
        convicted: '',
        emergency: '',
      },
      note: null,
      rtlProbe: 'Name of Chief',
    });
    expect(site.state.forms.ls.cell?.replace(/\D/g, '')).toContain('58123456');
  });
});

test.describe('Eswatini', () => {
  test('fills the region, the postal code and the pay in emalangeni, asks the box, and leaves the PIN, the graded tax number, the inkhundla and the chiefdom', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: eswatini,
      shows: ['Nomcebo', 'Dlamini', '14 Gwamile Street', 'Hhohho', 'H100', '12000'],
      yourself: [
        'Personal Identity Number (PIN)',
        'Graded Tax Number',
        'Date of Birth',
        'Sex',
        'Marital Status',
        'Inkhundla',
        'Chiefdom',
        'Next of Kin',
      ],
      form: {
        surname: 'Dlamini',
        firstName: 'Nomcebo',
        email: 'nomcebo.dlamini@example.com',
        address: '14 Gwamile Street',
        town: 'Mbabane',
        region: 'Hhohho',
        postcode: 'H100',
        expected: '12000',
        box: '',
        pin: '',
        gradedTax: '',
        dob: '',
        sex: '',
        marital: '',
        inkhundla: '',
        chiefdom: '',
        kin: '',
      },
      note: null,
      rtlProbe: 'Chiefdom',
    });
    expect(site.state.forms.sz.cell?.replace(/\D/g, '')).toContain('76123456');
  });
});

test.describe('South Sudan', () => {
  test('fills the residential area, the state of residence and the pay in South Sudanese pounds, asks the county, payam, boma and pay in dollars, and leaves the tribe and the state of origin', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: southSudan,
      shows: ['Achol Deng', 'Airport Road', 'Hai Cinema', 'Central Equatoria State', '900000'],
      yourself: ['Sex', 'Date of Birth', 'Nationality ID Number', 'Tribe', 'State of Origin'],
      form: {
        fullName: 'Achol Deng',
        email: 'achol.deng@example.com',
        address: 'Airport Road',
        area: 'Hai Cinema',
        town: 'Juba',
        state: 'Central Equatoria State',
        authorized: 'Yes',
        expected: '900000',
        county: '',
        payam: '',
        boma: '',
        expectedUsd: '',
        referee: '',
        sex: '',
        dob: '',
        nationalId: '',
        tribe: '',
        stateOfOrigin: '',
      },
      note: null,
      rtlProbe: 'State of Origin',
    });
    expect(site.state.forms.ss.phone?.replace(/\D/g, '')).toContain('921234567');
  });
});

test.describe('Sudan', () => {
  test('fills the English form with the neighborhood, the state and the pay in Sudanese pounds, asks the locality, the block and bare pounds, and leaves the national number, the national service and the tribe', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: sudan,
      shows: ['Amna', 'Osman', 'Al Mak Nimir Street', 'Al Riyadh', 'Khartoum State', '600000'],
      yourself: [
        "Grandfather's Name",
        'Date of birth',
        'Nationality',
        'National Number',
        'National Service',
        'Tribe',
      ],
      form: {
        firstName: 'Amna',
        lastName: 'Osman',
        email: 'amna.osman@example.com',
        address: 'Al Mak Nimir Street',
        neighborhood: 'Al Riyadh',
        city: 'Khartoum',
        state: 'Khartoum State',
        expected: '600000',
        grandfather: '',
        block: '',
        locality: '',
        pounds: '',
        dob: '',
        nationality: '',
        nationalNumber: '',
        service: '',
        tribe: '',
      },
      note: null,
      rtlProbe: 'National Service',
    });
    expect(site.state.forms.sd.mobile?.replace(/\D/g, '')).toContain('912345678');
  });

  test('fills an Arabic form, some of its labels in English too, with the state in Arabic, and leaves the national number, the national service and the tribe', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: arabicSudan,
      shows: ['Amna Osman', 'Al Mak Nimir Street', 'Al Riyadh', 'الخرطوم', '600000'],
      yourself: [
        'الرقم الوطني',
        'تاريخ الميلاد',
        'الجنسية / Nationality',
        'الحالة الاجتماعية',
        'الخدمة الوطنية',
        'القبيلة',
      ],
      form: {
        fullName: 'Amna Osman',
        email: 'amna.osman@example.com',
        address: 'Al Mak Nimir Street',
        area: 'Al Riyadh',
        city: 'Khartoum',
        state: 'الخرطوم',
        pay: '600000',
        locality: '',
        currentPay: '',
        payNoPeriod: '',
        nationalNumber: '',
        dob: '',
        nationality: '',
        marital: '',
        service: '',
        tribe: '',
      },
      note: null,
      rtlProbe: 'الرقم الوطني',
    });
    expect(site.state.forms.sdar.phone?.replace(/\D/g, '')).toContain('912345678');
  });
});

test.describe('Kuwait', () => {
  test('fills the governorate, the area and 1250 dinars, never 1.250, asks the name on the passport, the block, avenue and house and pay with no period, and leaves the Civil ID, the nationality, the sect and the residency', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: kuwait,
      shows: ['Noor Haddad', 'Salmiya', 'Hawally', '1,250.000'],
      yourself: [
        'Civil ID No.',
        'Nationality',
        'Kuwaiti / Non-Kuwaiti',
        'Religion / Sect',
        'Residency type',
        'Is your residency transferable?',
      ],
      form: {
        nameEnglish: 'Noor Haddad',
        email: 'noor.haddad@example.com',
        governorate: 'Hawally',
        area: 'Salmiya',
        expected: '1250',
        expectedList: '1,250.000',
        block: '',
        street: '',
        avenue: '',
        house: '',
        paci: '',
        currentPay: '',
        payNoPeriod: '',
        gcc: '',
        civilId: '',
        nationality: '',
        citizen: '',
        religion: '',
        article: '',
        transferable: '',
      },
      note: null,
      rtlProbe: 'Residency type',
    });
    expect(site.state.forms.kw.mobile?.replace(/\D/g, '')).toContain('51234567');
  });
});

test.describe('Bahrain', () => {
  test('fills labels in English and Arabic, the block from the postcode and leave to work, asks the name in Arabic, the building, the road and basic pay, and leaves the CPR, the sponsor and the visa', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: bahrain,
      shows: ['Noor', 'Haddad', '317', 'Adliya', 'Capital Governorate', '1250'],
      yourself: [
        'CPR No. / الرقم الشخصي',
        'Nationality / الجنسية',
        'Date of Birth / تاريخ الميلاد',
        'Marital Status / الحالة الاجتماعية',
        'Current Sponsor',
        'Visa Status',
      ],
      form: {
        firstName: 'Noor',
        lastName: 'Haddad',
        email: 'noor.haddad@example.com',
        block: '317',
        area: 'Adliya',
        governorate: 'Capital Governorate',
        authorized: 'Yes',
        expected: '1250',
        nameArabic: '',
        building: '',
        road: '',
        basic: '',
        cpr: '',
        nationality: '',
        dob: '',
        marital: '',
        sponsor: '',
        visa: '',
      },
      note: null,
      rtlProbe: 'Current Sponsor',
    });
    expect(site.state.forms.bh.mobile?.replace(/\D/g, '')).toContain('36123456');
  });
});

test.describe('Oman', () => {
  test('fills the governorate, the country and the pay in rials by the month, asks the way, the wilayat, the PO box and pay with no period, and leaves the tribe, the civil number and the NOC', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: oman,
      shows: ['Noor Haddad', 'Way 3015, Building 12', 'Muscat', '133', '1250'],
      yourself: [
        'Tribe',
        'Civil Number',
        'Resident Card Number',
        'Omani / Non-Omani',
        'Can you provide an NOC?',
      ],
      form: {
        fullName: 'Noor Haddad',
        email: 'noor.haddad@example.com',
        address: 'Way 3015, Building 12',
        governorate: 'Muscat',
        postalCode: '133',
        country: 'Oman',
        expected: '1250',
        way: '',
        wilayat: '',
        poBox: '',
        rials: '',
        tribe: '',
        civilNumber: '',
        residentCard: '',
        citizen: '',
        noc: '',
      },
      note: null,
      rtlProbe: 'Resident Card Number',
    });
    expect(site.state.forms.om.mobile?.replace(/\D/g, '')).toContain('92123456');
  });

  test('fills an Arabic form, عمان in its list of countries as Oman, asks the wilayat, and leaves the tribe, the nationality and the sponsor however they are written', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: arabicOman,
      shows: ['Noor Haddad', 'Way 3015, Building 12', 'مسقط', '1250'],
      yourself: [
        'الاسم الثلاثي والقبيلة',
        'الرقم المدني',
        'تاريخ الميلاد',
        'ما هي جنسيتك؟',
        'اسم كفيلك الحالي',
      ],
      form: {
        fullName: 'Noor Haddad',
        email: 'noor.haddad@example.com',
        address: 'Way 3015, Building 12',
        governorate: 'مسقط',
        country: 'عمان',
        pay: '1250',
        wilayat: '',
        currentPay: '',
        payNoPeriod: '',
        nameAndTribe: '',
        civilNumber: '',
        dob: '',
        nationality: '',
        sponsor: '',
      },
      note: null,
      rtlProbe: 'الرقم المدني',
    });
    expect(site.state.forms.omar.mobile?.replace(/\D/g, '')).toContain('92123456');
  });
});

test.describe('The United Arab Emirates', () => {
  test('fills the emirate in a list and the plain pay in dirhams, asks the villa, the P.O. box, the GCC and a package, and leaves the Emirates ID, the visa, the NOC and the family book', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: unitedArabEmirates,
      shows: ['Priya', 'Menon', '12 Al Wasl Road', 'Jumeirah', 'Dubai', '15000'],
      yourself: [
        'Nationality',
        'Date of Birth',
        'Marital Status',
        'Emirates ID Number',
        'Current Visa Status',
        'Can you provide an NOC from your current employer?',
        'Are you a UAE National with a valid family book?',
      ],
      form: {
        firstName: 'Priya',
        lastName: 'Menon',
        email: 'priya.menon@example.com',
        street: '12 Al Wasl Road',
        area: 'Jumeirah',
        city: 'Dubai',
        emirate: 'Dubai',
        authorized: 'Yes',
        expected: '15000',
        passportName: '',
        homePhone: '',
        villa: '',
        poBox: '',
        gcc: '',
        gccYears: '',
        current: '',
        packageWanted: '',
        nationality: '',
        dob: '',
        marital: '',
        emiratesId: '',
        visaStatus: '',
        noc: '',
        familyBook: '',
      },
      note: GERMAN_NOTE('United Arab Emirates'),
      rtlProbe: 'Emirates ID Number',
    });
    expect(site.state.forms.ae.mobile?.replace(/\D/g, '')).toContain('501234567');
  });

  test('fills an Arabic form, some of its labels in English too, with the emirate in Arabic, and leaves the ID, the residence and the four-part name', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: arabicEmirates,
      shows: ['Priya Menon', '12 Al Wasl Road', 'Jumeirah', 'دبي', '15000'],
      yourself: [
        'الاسم الرباعي',
        'الجنسية / Nationality',
        'رقم الهوية الإماراتية',
        'نوع الاقامة',
        'الخدمة الوطنية',
      ],
      form: {
        fullName: 'Priya Menon',
        email: 'priya.menon@example.com',
        address: '12 Al Wasl Road',
        area: 'Jumeirah',
        city: 'Dubai',
        emirate: 'دبي',
        pay: '15000',
        zone: '',
        poBox: '',
        currentPay: '',
        fourNames: '',
        nationality: '',
        idNumber: '',
        residence: '',
        service: '',
      },
      note: GERMAN_NOTE('United Arab Emirates'),
      rtlProbe: 'رقم الهوية الإماراتية',
    });
    expect(site.state.forms.aear.phone?.replace(/\D/g, '')).toContain('501234567');
  });
});

test.describe('Qatar', () => {
  test('fills the name in English, the street and the pay in riyals, asks the zone, the building and pay with no period, and leaves the QID, the sponsor and the letter of no objection', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: qatar,
      shows: ['Omar Haddad', 'Al Sadd Street', 'Doha', '15000'],
      yourself: [
        'QID No.',
        'Nationality',
        'Date of Birth',
        'Religion',
        'Name of current Sponsor',
        'Can you provide a No Objection Letter from your current sponsor?',
        'Will your spouse accompany you?',
      ],
      form: {
        fullName: 'Omar Haddad',
        email: 'omar.haddad@example.com',
        street: 'Al Sadd Street',
        city: 'Doha',
        country: 'Qatar',
        authorized: 'Yes',
        expected: '15000',
        arabicName: '',
        mobile2: '',
        building: '',
        zone: '',
        expectedAny: '',
        qid: '',
        nationality: '',
        dob: '',
        religion: '',
        sponsor: '',
        noObjection: '',
        spouse: '',
      },
      note: GERMAN_NOTE('Qatar'),
      rtlProbe: 'QID No.',
    });
    expect(site.state.forms.qa.mobile?.replace(/\D/g, '')).toContain('55123456');
  });
});

test.describe('Saudi Arabia', () => {
  test('fills the national address, the region and the pay in riyals, asks the name in Arabic, the additional number, the short address and Gulf experience, and leaves the iqama, the sponsor, the nationality and the Hijri date of birth', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: saudiArabia,
      shows: ['Noura Alharbi', '8118', 'Prince Sultan Street', 'Al Arid', 'Riyadh Region', '12000'],
      yourself: [
        'Saudi ID No. / Iqama No',
        'Nationality',
        'Are you a Saudi national?',
        'Is your iqama transferable?',
        'Sponsor Name',
        'Date of Birth (Hijri)',
        'Gender',
        'Religion',
      ],
      form: {
        fullName: 'Noura Alharbi',
        email: 'noura.alharbi@example.com',
        building: '8118',
        street: 'Prince Sultan Street',
        district: 'Al Arid',
        city: 'Riyadh',
        postalCode: '13337',
        region: 'Riyadh Region',
        authorized: 'Yes',
        expected: '12000',
        fullNameArabic: '',
        additional: '',
        shortAddress: '',
        gcc: '',
        current: '',
        idNumber: '',
        nationality: '',
        saudi: '',
        iqama: '',
        sponsor: '',
        dobHijri: '',
        gender: '',
        religion: '',
      },
      note: null,
      rtlProbe: 'Sponsor Name',
    });
    expect(site.state.forms.sa.mobile?.replace(/\D/g, '')).toContain('501234567');
  });

  test('fills an Arabic form with the building number and the region in Arabic, asks the governorate and the name in Arabic, and leaves the iqama, the transfer of sponsorship and the nationality', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: arabicSaudiArabia,
      shows: ['Noura Alharbi', '8118', 'Al Arid', 'الرياض', '12000'],
      yourself: [
        'رقم الهوية / الإقامة',
        'الجنسية',
        'هل أنت سعودي الجنسية؟',
        'هل يمكنك نقل كفالتك؟',
        'تاريخ الميلاد (هجري)',
        'الحالة الاجتماعية',
      ],
      form: {
        fullName: 'Noura Alharbi',
        email: 'noura.alharbi@example.com',
        building: '8118',
        street: 'Prince Sultan Street',
        area: 'Al Arid',
        city: 'Riyadh',
        postalCode: '13337',
        region: 'الرياض',
        pay: '12000',
        nameArabic: '',
        governorate: '',
        nationalAddress: '',
        currentPay: '',
        idNumber: '',
        nationality: '',
        saudi: '',
        transfer: '',
        dob: '',
        marital: '',
      },
      note: null,
      rtlProbe: 'هل يمكنك نقل كفالتك؟',
    });
    expect(site.state.forms.saar.phone?.replace(/\D/g, '')).toContain('501234567');
  });
});

test.describe('Yemen', () => {
  test('fills the governorate and the pay in Yemeni rials, asks the district and pay in dollars, and leaves the grandfather’s name, the governorate of origin and whether the person is displaced', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: yemen,
      shows: ['Amal', 'Alsabri', 'Al Safiya', 'Amanat Al Asimah', '400000'],
      yourself: [
        "Grandfather's Name",
        'Nationality',
        'National ID Number',
        'Gender',
        'Governorate of Origin',
        'Are you an internally displaced person?',
      ],
      form: {
        firstName: 'Amal',
        lastName: 'Alsabri',
        email: 'amal.alsabri@example.com',
        street: 'Hadda Street',
        neighborhood: 'Al Safiya',
        city: "Sana'a",
        governorate: 'Amanat Al Asimah',
        pay: '400000',
        district: '',
        payUsd: '',
        grandfather: '',
        nationality: '',
        idNumber: '',
        gender: '',
        origin: '',
        displaced: '',
      },
      note: null,
      rtlProbe: 'Governorate of Origin',
    });
    expect(site.state.forms.ye.mobile?.replace(/\D/g, '')).toContain('712345678');
  });

  test('fills an Arabic form with the governorate in Arabic, asks the district, and leaves the ID card and where the person was born', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: arabicYemen,
      shows: ['Amal Alsabri', 'Hadda Street', 'أمانة العاصمة', '400000'],
      yourself: ['الجنسية', 'رقم البطاقة', 'جهة الإصدار', 'تاريخ الميلاد', 'محافظة الميلاد'],
      form: {
        fullName: 'Amal Alsabri',
        email: 'amal.alsabri@example.com',
        street: 'Hadda Street',
        area: 'Al Safiya',
        city: "Sana'a",
        governorate: 'أمانة العاصمة',
        pay: '400000',
        district: '',
        nationality: '',
        idNumber: '',
        issuer: '',
        dob: '',
        birthplace: '',
      },
      note: null,
      rtlProbe: 'الجنسية',
    });
    expect(site.state.forms.year.phone?.replace(/\D/g, '')).toContain('712345678');
  });
});

test.describe('Iraq', () => {
  test('fills the governorate and the pay in Iraqi dinars, asks the district, the block and pay in dollars, and leaves the National Card, the ethnicity and service as an officer', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: iraq,
      shows: ['Noor', 'Alwan', 'Karrada Street', 'Baghdad', '1500000'],
      yourself: [
        "Father's Name",
        'Full name as in passport',
        'Date of birth',
        'Present nationality',
        'Marital status',
        'Unified National Card Number',
        'Ethnicity',
        'Are you currently or have you been a Military Officer?',
      ],
      form: {
        firstName: 'Noor',
        lastName: 'Alwan',
        email: 'noor.alwan@example.com',
        street: 'Karrada Street',
        neighborhood: 'Karrada',
        city: 'Baghdad',
        governorate: 'Baghdad',
        authorized: 'Yes',
        pay: '1500000',
        whatsapp: '',
        mahalla: '',
        district: '',
        kri: '',
        payUsd: '',
        fatherName: '',
        passportName: '',
        dob: '',
        nationality: '',
        marital: '',
        idNumber: '',
        ethnicity: '',
        officer: '',
      },
      note: null,
      rtlProbe: 'Ethnicity',
    });
    expect(site.state.forms.iq.mobile?.replace(/\D/g, '')).toContain('7701234567');
  });

  test('fills an Arabic form with the governorate in Arabic, asks the qadha, nahiya, mahalla, zuqaq and dar, and leaves the parents’ names and the ethnicity', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: arabicIraq,
      shows: ['Noor', 'Alwan', 'بغداد', '1500000'],
      yourself: ['اسم الأب', 'اسم الأم', 'رقم البطاقة الوطنية', 'تاريخ الميلاد', 'القومية'],
      form: {
        firstName: 'Noor',
        lastName: 'Alwan',
        email: 'noor.alwan@example.com',
        governorate: 'بغداد',
        area: 'Karrada',
        city: 'Baghdad',
        pay: '1500000',
        qadha: '',
        nahiya: '',
        mahalla: '',
        zuqaq: '',
        dar: '',
        fatherName: '',
        motherName: '',
        idNumber: '',
        dob: '',
        ethnicity: '',
      },
      note: null,
      rtlProbe: 'القومية',
    });
    expect(site.state.forms.iqar.phone?.replace(/\D/g, '')).toContain('7701234567');
  });
});

test.describe('Syria', () => {
  test('fills a form in English and Arabic with the governorate and the pay in Syrian pounds, asks the area and pay in dollars, and leaves the birthplace, relatives and displacement', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: syria,
      shows: ['Lina Haddad', 'Baghdad Street', 'Damascus', '20000'],
      yourself: [
        'Gender/الجنس',
        'Marital status/الحالة الاجتماعية',
        'Birth Date/تاريخ الميلاد',
        'Place of birth /مكان الولادة',
        'Nationality/الجنسية',
        'Do you have any relative working in Acme/هل لديك أي أقارب في المنظمة',
        'Are you with special needs?/هل انت من ذوي الاحتياجات الخاصة',
        'Are you an internally displaced person?',
        'Mother languages/اللغة الام',
      ],
      form: {
        fullName: 'Lina Haddad',
        email: 'lina.haddad@example.com',
        street: 'Baghdad Street',
        city: 'Damascus',
        governorate: 'Damascus',
        pay: '20000',
        whatsapp: '',
        district: '',
        payUsd: '',
        gender: '',
        marital: '',
        dob: '',
        birthplace: '',
        nationality: '',
        relative: '',
        needs: '',
        displaced: '',
        languages: '',
      },
      note: null,
      rtlProbe: 'Are you an internally displaced person?',
    });
    expect(site.state.forms.sy.phone?.replace(/\D/g, '')).toContain('944123456');
  });

  test('fills an Arabic form that asks the first name and الكنية together, and leaves the national number, the place of registration and military service', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: arabicSyria,
      shows: ['Lina Haddad', 'Baghdad Street', 'دمشق', '20000'],
      yourself: [
        'اسم الأب',
        'اسم الأم',
        'الرقم الوطني',
        'محل ورقم القيد',
        'تاريخ الميلاد',
        'مكان الولادة',
        'الجنس',
        'الجنسية',
        'خدمة العلم',
      ],
      form: {
        fullName: 'Lina Haddad',
        email: 'lina.haddad@example.com',
        street: 'Baghdad Street',
        area: 'Al Qassaa',
        city: 'Damascus',
        governorate: 'دمشق',
        pay: '20000',
        nahiya: '',
        fatherName: '',
        motherName: '',
        idNumber: '',
        khana: '',
        dob: '',
        birthplace: '',
        gender: '',
        nationality: '',
        service: '',
      },
      note: null,
      rtlProbe: 'خدمة العلم',
    });
    expect(site.state.forms.syar.phone?.replace(/\D/g, '')).toContain('944123456');
  });
});

test.describe('Jordan', () => {
  test('fills the governorate in a list, the area and the pay in dinars, asks the building, the name in Arabic and the home phone, and leaves the national number, the father’s and grandfather’s names and military service', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: jordan,
      shows: ['Lina', 'Haddad', 'Jabal Amman', 'Amman Governorate', '900'],
      yourself: [
        "Father's Name",
        "Grandfather's Name",
        'National ID',
        'Civil Record ID',
        'Nationality',
        'Date of Birth',
        'Military Service Status',
        'Social Security Number',
      ],
      form: {
        firstName: 'Lina',
        lastName: 'Haddad',
        email: 'lina.haddad@example.com',
        street: '12 Rainbow Street',
        area: 'Jabal Amman',
        city: 'Amman',
        governorate: 'Amman Governorate',
        authorized: 'Yes',
        expected: '900',
        nameArabic: '',
        building: '',
        homePhone: '',
        poBox: '',
        current: '',
        fatherName: '',
        grandfather: '',
        nationalId: '',
        civilRecord: '',
        nationality: '',
        dob: '',
        service: '',
        ssc: '',
      },
      note: null,
      rtlProbe: 'Military Service Status',
    });
    expect(site.state.forms.jo.mobile?.replace(/\D/g, '')).toContain('790123456');
  });
});

test.describe('Palestine', () => {
  test('fills an Arabic form with the governorate in Arabic and the pay in shekels, asks the area, the village and pay with no currency, and leaves the identity number and whether the person is a refugee', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: palestine,
      shows: ['Yara Nasser', 'Al-Irsal Street', 'رام الله والبيرة', '4500'],
      yourself: [
        'الاسم الرباعي',
        'رقم الهوية',
        'تاريخ الميلاد',
        'مكان الميلاد',
        'الحالة الاجتماعية',
        'هل أنت لاجئ؟',
        'اسم المخيم',
        'الانتماء السياسي',
        'هل سبق اعتقالك؟',
      ],
      form: {
        fullName: 'Yara Nasser',
        email: 'yara.nasser@example.com',
        street: 'Al-Irsal Street',
        city: 'Ramallah',
        governorate: 'رام الله والبيرة',
        pay: '4500',
        zone: '',
        village: '',
        landline: '',
        payAny: '',
        fourNames: '',
        idNumber: '',
        dob: '',
        birthplace: '',
        marital: '',
        refugee: '',
        camp: '',
        party: '',
        detained: '',
      },
      note: null,
      rtlProbe: 'هل أنت لاجئ؟',
    });
    expect(site.state.forms.ps.phone?.replace(/\D/g, '')).toContain('599123456');
  });
});

test.describe('Lebanon', () => {
  test('fills a form in English and Arabic with the governorate and the pay in dollars, asks the floor, the caza and pay with no currency, and leaves the register, the sect and the NSSF number', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: lebanon,
      shows: ['Maya', 'Khoury', 'Gouraud Street', 'Beirut', '1500'],
      yourself: [
        "Father's Name / اسم الأب",
        'Nationality / الجنسية',
        'Place and Number of Register / محل ورقم القيد',
        'Sect / الطائفة',
        'Date of Birth / تاريخ الولادة',
        'NSSF Number / رقم الضمان الاجتماعي',
      ],
      form: {
        firstName: 'Maya',
        lastName: 'Khoury',
        email: 'maya.khoury@example.com',
        street: 'Gouraud Street',
        city: 'Beirut',
        governorate: 'Beirut',
        authorized: 'Yes',
        pay: '1500',
        floor: '',
        caza: '',
        payAny: '',
        fatherName: '',
        nationality: '',
        register: '',
        sect: '',
        dob: '',
        nssf: '',
      },
      note: null,
      rtlProbe: 'Sect / الطائفة',
    });
    expect(site.state.forms.lb.mobile?.replace(/\D/g, '')).toContain('71123456');
  });

  test('fills a form in French, some labels in English too, with the governorate in French and the country, asks the birth name, the landline and the building, and leaves the rite, the register and the CNSS', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: frenchLebanon,
      shows: ['Maya', 'Khoury', 'Gemmayzeh', 'Beyrouth', 'Liban', '1500'],
      yourself: [
        'Prénom du père',
        'Nationalité',
        'Numéro de registre',
        'Rite',
        'Date de naissance',
        'Situation familiale',
        'Numéro CNSS',
      ],
      form: {
        firstName: 'Maya',
        lastName: 'Khoury',
        email: 'maya.khoury@example.com',
        street: 'Gouraud Street',
        area: 'Gemmayzeh',
        city: 'Beirut',
        governorate: 'Beyrouth',
        country: 'Liban',
        authorized: 'Oui',
        expected: '1500',
        maidenName: '',
        landline: '',
        building: '',
        caza: '',
        current: '',
        fatherName: '',
        nationality: '',
        register: '',
        rite: '',
        dob: '',
        family: '',
        cnss: '',
      },
      note: null,
      rtlProbe: 'Situation familiale',
    });
    expect(site.state.forms.lbfr.phone?.replace(/\D/g, '')).toContain('71123456');
  });
});

test.describe('Libya', () => {
  test('fills a form in English with the district and the pay in dinars, asks the municipality and pay with no currency, and leaves the national number, the family booklet, the tribe and armed groups', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: libya,
      shows: ['Salma', 'Zwai', '14 Dubai Street', 'Al-Fuwayhat', '4200'],
      yourself: [
        'Full Name (as in your Passport/I.D.)',
        "Grandfather's Name",
        'National Number',
        'Family Booklet Number',
        'Date of Birth',
        'Place of Birth',
        'Marital Status',
        'Present Nationality',
        'Tribe',
        'Have you ever been a member of an armed group?',
      ],
      form: {
        firstName: 'Salma',
        lastName: 'Zwai',
        email: 'salma.zwai@example.com',
        street: '14 Dubai Street',
        neighborhood: 'Al-Fuwayhat',
        city: 'Benghazi',
        district: 'Benghazi',
        authorized: 'Yes',
        expected: '4200',
        municipality: '',
        payAny: '',
        fullName: '',
        grandfather: '',
        nationalNumber: '',
        booklet: '',
        dob: '',
        birthplace: '',
        marital: '',
        nationality: '',
        tribe: '',
        armed: '',
      },
      note: null,
      rtlProbe: 'Tribe',
    });
    expect(site.state.forms.ly.mobile?.replace(/\D/g, '')).toContain('912345678');
  });

  test('fills an Arabic form with the district in Arabic and the pay in dinars, and leaves the four-part name, the national number, the tribe and whether the person was displaced', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: arabicLibya,
      shows: ['Salma Zwai', '14 Dubai Street', 'بنغازي', '4200'],
      yourself: [
        'الاسم الرباعي',
        'الرقم الوطني',
        'مكان وتاريخ الميلاد',
        'الجنسية',
        'رقم كتيب العائلة',
        'القبيلة',
        'هل أنت نازح؟',
      ],
      form: {
        fullName: 'Salma Zwai',
        email: 'salma.zwai@example.com',
        street: '14 Dubai Street',
        city: 'Benghazi',
        district: 'بنغازي',
        pay: '4200',
        municipality: '',
        payAny: '',
        fourNames: '',
        nationalNumber: '',
        birth: '',
        nationality: '',
        booklet: '',
        tribe: '',
        displaced: '',
      },
      note: null,
      rtlProbe: 'القبيلة',
    });
    expect(site.state.forms.lyar.phone?.replace(/\D/g, '')).toContain('912345678');
  });
});

test.describe('Mauritania', () => {
  test('fills a form in French with the wilaya, the country, never Mauritius, and the pay in ouguiyas, asks the moughataa and pay with no currency, and leaves the NNI, the tribe and the wilaya of birth', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: mauritania,
      shows: ['Salem Mariem', 'Ilot K', 'Nouakchott Ouest', 'Mauritanie', '18000'],
      yourself: [
        'NNI',
        'Date de naissance',
        'Genre',
        'Situation familiale',
        'Nationalité',
        'Tribu',
        'Wilaya de naissance',
      ],
      form: {
        fullName: 'Salem Mariem',
        email: 'mariem.salem@example.com',
        street: '25 rue de l’Ambassade du Sénégal',
        area: 'Ilot K',
        city: 'Nouakchott',
        wilaya: 'Nouakchott Ouest',
        country: 'Mauritanie',
        authorized: 'Oui',
        expected: '18000',
        moughataa: '',
        payAny: '',
        nni: '',
        dob: '',
        gender: '',
        family: '',
        nationality: '',
        tribe: '',
        wilayaBirth: '',
      },
      note: null,
      rtlProbe: 'Situation familiale',
    });
    expect(site.state.forms.mr.phone?.replace(/\D/g, '')).toContain('36123456');
  });

  test('fills a form in Arabic, some labels in French too, with the wilaya in Arabic and the pay in new ouguiyas, asks pay in ouguiyas alone, and leaves the NNI and the tribe', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: arabicMauritania,
      shows: ['Mariem', 'Salem', 'نواكشوط الغربية', '18000'],
      yourself: ['الرقم الوطني للتعريف', 'تاريخ الميلاد', 'القبيلة'],
      form: {
        lastName: 'Salem',
        firstName: 'Mariem',
        email: 'mariem.salem@example.com',
        city: 'Nouakchott',
        wilaya: 'نواكشوط الغربية',
        expected: '18000',
        moughataa: '',
        pay: '',
        nni: '',
        dob: '',
        tribe: '',
      },
      note: null,
      rtlProbe: 'القبيلة',
    });
    expect(site.state.forms.mrar.phone?.replace(/\D/g, '')).toContain('36123456');
  });
});

test.describe('Somalia', () => {
  test('fills the region and the pay in US dollars, asks the district, the member state and pay with no currency, and leaves the clan, the sub-clan, the NIN and whether the person is displaced', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: somalia,
      shows: ['Hodan Warsame', 'Maka al-Mukarama Road', 'Banadir', '1100'],
      yourself: [
        "Mother's Name",
        'National Identification Number (NIN)',
        'Date of Birth',
        'Nationality',
        'Clan',
        'Sub-clan',
        'Are you an IDP or a returnee?',
        'EVC Plus Number',
      ],
      form: {
        fullName: 'Hodan Warsame',
        email: 'hodan.warsame@example.com',
        street: 'Maka al-Mukarama Road',
        city: 'Mogadishu',
        region: 'Banadir',
        authorized: 'Yes',
        expected: '1100',
        degmo: '',
        state: '',
        payAny: '',
        mother: '',
        nin: '',
        dob: '',
        nationality: '',
        clan: '',
        subclan: '',
        idp: '',
        evc: '',
      },
      note: null,
      rtlProbe: 'EVC Plus Number',
    });
    expect(site.state.forms.so.phone?.replace(/\D/g, '')).toContain('612345678');
  });
});

test.describe('Liberia', () => {
  test('fills the county in a list and the pay in US dollars, asks the community and pay with no currency, and leaves the county of origin, the tribe and the NIN', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: liberia,
      shows: ['Hawa', 'Kollie', '15 Broad Street', 'Montserrado', '900'],
      yourself: [
        'Gender',
        'Date of Birth',
        'County of Origin',
        'Tribe',
        'Citizenship',
        'National Identification Number (NIN)',
        'NASSCORP Number',
        'Mobile Money Number',
      ],
      form: {
        surname: 'Kollie',
        firstName: 'Hawa',
        email: 'hawa.kollie@example.com',
        address: '15 Broad Street',
        city: 'Monrovia',
        county: 'Montserrado County',
        expected: '900',
        community: '',
        mailing: '',
        either: '',
        gender: '',
        dob: '',
        origin: '',
        tribe: '',
        citizenship: '',
        nin: '',
        nasscorp: '',
        momo: '',
      },
      note: null,
      rtlProbe: 'NASSCORP Number',
    });
    expect(site.state.forms.lr.cell?.replace(/\D/g, '')).toContain('770554538');
  });
});

test.describe('Sierra Leone', () => {
  test('fills the district in a list and the pay in new leones, asks the province, old leones and a second phone, and leaves the chiefdom, the NIN and the age group', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: sierraLeone,
      shows: ['Fatmata Kamara', '7A Ross Road', 'Freetown', 'Western Area Urban', '9000'],
      yourself: [
        'Gender',
        'Age Group',
        'District of Birth',
        'Home Chiefdom',
        'NIN',
        'NASSIT Number',
      ],
      form: {
        fullName: 'Fatmata Kamara',
        email: 'fatmata.kamara@example.com',
        address: '7A Ross Road',
        town: 'Freetown',
        district: 'Western Area Urban',
        expected: '9000',
        second: '',
        province: '',
        old: '',
        gender: '',
        ageGroup: '',
        birthDistrict: '',
        chiefdom: '',
        nin: '',
        nassit: '',
      },
      note: null,
      rtlProbe: 'Home Chiefdom',
    });
    expect(site.state.forms.sl.mobile?.replace(/\D/g, '')).toContain('76123456');
  });
});

test.describe('The Gambia', () => {
  test('fills the region from a list of short names and the first phone, asks the district, the settlement and the digital address, and leaves the NIN and the ethnic group', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: theGambia,
      shows: ['Isatou', 'Ceesay', '21 Liberation Avenue', 'KMC', '25000'],
      yourself: [
        'Sex',
        'Date of Birth',
        'Nationality',
        'Ethnic Group',
        'National Identification Number',
        'TIN',
      ],
      form: {
        firstName: 'Isatou',
        lastName: 'Ceesay',
        email: 'isatou.ceesay@example.com',
        address: '21 Liberation Avenue',
        region: 'KMC',
        expected: '25000',
        tel2: '',
        digital: '',
        settlement: '',
        district: '',
        current: '',
        sex: '',
        dob: '',
        nationality: '',
        ethnicity: '',
        nin: '',
        tin: '',
      },
      note: null,
      rtlProbe: 'Ethnic Group',
    });
    expect(site.state.forms.gm.tel?.replace(/\D/g, '')).toContain('3012345');
  });
});

test.describe('Malta', () => {
  test('fills the name beside the surname, the locality and the postcode, asks the residence and the gross pay, and leaves the identity card, the NI number and the conduct certificate', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: malta,
      shows: ['Maria', 'Borg', '38 Triq it-Tempji Neolitici', 'Hamrun', 'HMR 1428', '28000'],
      yourself: [
        'Identity Card Number',
        'Social Security (N.I.) Number',
        'Date of Birth',
        'Nationality(s)',
        'Maltese / EU / Non-EU',
        'Do you require a work permit to legally work in Malta?',
        'Police Conduct Certificate',
      ],
      form: {
        name: 'Maria',
        surname: 'Borg',
        email: 'maria.borg@example.com',
        street: '38 Triq it-Tempji Neolitici',
        locality: 'Hamrun',
        postcode: 'HMR 1428',
        expected: '28000',
        house: '',
        home: '',
        gross: '',
        idCard: '',
        ni: '',
        dob: '',
        nationality: '',
        status: '',
        permit: '',
        conduct: '',
      },
      note: null,
      rtlProbe: 'Identity Card Number',
    });
    expect(site.state.forms.mt.mobile?.replace(/\D/g, '')).toContain('79123456');
  });
});

test.describe('Jamaica', () => {
  test('fills the parish from a list that spells out "Saint" and pay in Jamaican dollars, asks the mailing address and a bare dollar, and leaves the TRN and the parish of birth', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: jamaica,
      shows: ['Shanice', 'Bailey', '15 Molynes Road', 'Kingston 10', 'Saint Andrew', '250000'],
      yourself: ['Gender', 'Date of Birth', 'Parish of Birth', 'Nationality', 'TRN', 'NIS #'],
      form: {
        firstName: 'Shanice',
        lastName: 'Bailey',
        email: 'shanice.bailey@example.com',
        address: '15 Molynes Road',
        city: 'Kingston 10',
        parish: 'Saint Andrew',
        expected: '250000',
        home: '',
        mailing: '',
        justice: '',
        either: '',
        gender: '',
        dob: '',
        birthParish: '',
        nationality: '',
        trn: '',
        nis: '',
      },
      note: null,
      rtlProbe: 'Parish of Birth',
    });
    expect(site.state.forms.jm.mobile?.replace(/\D/g, '')).toContain('8765550134');
  });
});

test.describe('The Bahamas', () => {
  test('fills the settlement and the island from a list, asks the P.O. box and a pay without its money, and leaves the NIB number and the police record', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: theBahamas,
      shows: [
        'Deandra',
        'Rolle',
        '12 Shirley Street',
        'Nassau',
        'New Providence (Nassau)',
        '48000',
      ],
      yourself: [
        'Maiden Name',
        'Sex',
        'Marital Status',
        'Bahamian/Non-Bahamian',
        'NIB Number',
        'Police Record',
      ],
      form: {
        surname: 'Rolle',
        given: 'Deandra',
        email: 'deandra.rolle@example.com',
        street: '12 Shirley Street',
        city: 'Nassau',
        island: 'New Providence (Nassau)',
        expected: '48000',
        work: '',
        box: '',
        either: '',
        maiden: '',
        sex: '',
        marital: '',
        status: '',
        nib: '',
        record: '',
      },
      note: null,
      rtlProbe: 'NIB Number',
    });
    expect(site.state.forms.bs.mobile?.replace(/\D/g, '')).toContain('2425550134');
  });
});

test.describe('Belize', () => {
  test('fills the town and the district from a list, asks the second phone and a pay without its money, and leaves the legal status and the Social Security number', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: belize,
      shows: ['Kareem', 'Castillo', '2 C Street', 'Belize City', 'Belize District', '36000'],
      yourself: [
        'Date of Birth',
        'Gender',
        'Legal status to work in Belize',
        'Social Security Number',
      ],
      form: {
        firstName: 'Kareem',
        lastName: 'Castillo',
        email: 'kareem.castillo@example.com',
        street: '2 C Street',
        city: 'Belize City',
        district: 'Belize District',
        expected: '36000',
        secondary: '',
        either: '',
        dob: '',
        gender: '',
        legal: '',
        ssb: '',
      },
      note: null,
      rtlProbe: 'Social Security Number',
    });
    expect(site.state.forms.bz.primary?.replace(/\D/g, '')).toContain('6101234');
  });
});

test.describe('Guyana', () => {
  test('fills the region from a list of numbers, asks the village and the home phone, and leaves the NIS number, the TIN and the court cases', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: guyana,
      shows: ['Anjali Persaud', '45 Robb Street', 'Georgetown', 'Region 4', '300000'],
      yourself: [
        'Title',
        'Date of Birth',
        'Nationality',
        'Marital Status',
        'NIS Number',
        'TIN',
        'Do you have any other legal proceedings pending against you?',
      ],
      form: {
        fullName: 'Anjali Persaud',
        email: 'anjali.persaud@example.com',
        address: '45 Robb Street',
        town: 'Georgetown',
        region: 'Region 4',
        expected: '300000',
        home: '',
        village: '',
        current: '',
        title: '',
        dob: '',
        nationality: '',
        marital: '',
        nis: '',
        tin: '',
        proceedings: '',
      },
      note: null,
      rtlProbe: 'Marital Status',
    });
    expect(site.state.forms.gy.cell?.replace(/\D/g, '')).toContain('6091234');
  });
});

test.describe('Trinidad and Tobago', () => {
  test('fills the town and the pay in TT dollars, asks the borough, the home phone and pay by the fortnight, and leaves the NIS and BIR numbers, the summonses and the CARICOM question', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: trinidadAndTobago,
      shows: ['Anjali', 'Mohammed', '135 Southern Main Road', 'Chaguanas', '14000'],
      yourself: [
        'Any other names by which you are known',
        'Date of Birth',
        'City of Birth',
        'Nationality at Birth',
        'National Insurance Number',
        'B.I.R. File Number',
        'I.D/DP/PP Number',
        'Do you have any demerit points on your driving permit?',
        'Do you have any summonses pending?',
        'Are you a CARICOM national?',
      ],
      form: {
        surname: 'Mohammed',
        firstName: 'Anjali',
        email: 'anjali.mohammed@example.com',
        address: '135 Southern Main Road',
        town: 'Chaguanas',
        expected: '14000',
        borough: '',
        mailing: '',
        home: '',
        fortnight: '',
        known: '',
        dob: '',
        birthCity: '',
        nationality: '',
        nis: '',
        bir: '',
        idCard: '',
        demerit: '',
        summons: '',
        caricom: '',
      },
      note: null,
      rtlProbe: 'B.I.R. File Number',
    });
    expect(site.state.forms.tt.mobile?.replace(/\D/g, '')).toContain('8685550142');
  });
});

test.describe('Barbados', () => {
  test('fills the parish from a list, asks the permanent address, the work phone and pay in a bare "$", and leaves the National Registration Number and the police certificate', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: barbados,
      shows: ['Shanice', 'Brathwaite', '64 Seclusion Terrace', 'St. Michael', 'BB11000', '90000'],
      yourself: [
        'Age last birthday',
        'Single/Married/Widow(er)/Divorced',
        'NATIONAL REGISTRATION#',
        'NIS#',
        'Citizenship and/or resident status',
        'Police Certificate of Character',
      ],
      form: {
        surname: 'Brathwaite',
        firstName: 'Shanice',
        email: 'shanice.brathwaite@example.com',
        address: '64 Seclusion Terrace',
        parish: 'St. Michael',
        postcode: 'BB11000',
        expected: '90000',
        permanent: '',
        work: '',
        present: '',
        dollars: '',
        age: '',
        marital: '',
        registration: '',
        nis: '',
        status: '',
        character: '',
      },
      note: GERMAN_NOTE('Barbados'),
      rtlProbe: 'NATIONAL REGISTRATION#',
    });
    expect(site.state.forms.bb.cell?.replace(/\D/g, '')).toContain('2465550142');
  });
});

test.describe('Grenada', () => {
  test('fills the name beside the surname, the parish and the pay in EC dollars, asks the village and the home phone, and leaves the home parish and the NIS number', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: grenada,
      shows: ['Kerlyn', 'Charles', '12 Church Street', 'St. Andrew', '5200'],
      yourself: [
        'Sex',
        'Date of Birth',
        'Nationality',
        'Are you a Grenadian national?',
        'NIS No.',
        'Home Parish',
        'Emergency Contact',
      ],
      form: {
        surname: 'Charles',
        name: 'Kerlyn',
        email: 'kerlyn.charles@example.com',
        address: '12 Church Street',
        parish: 'St. Andrew',
        expected: '5200',
        village: '',
        home: '',
        sex: '',
        dob: '',
        nationality: '',
        category: '',
        nis: '',
        homeParish: '',
        emergency: '',
      },
      note: null,
      rtlProbe: 'Home Parish',
    });
    expect(site.state.forms.gd.mobile?.replace(/\D/g, '')).toContain('4735550142');
  });
});

test.describe('Saint Vincent and the Grenadines', () => {
  test('fills the address, the cell and the pay in EC dollars, asks the island and the postal address, and leaves the ID and NIS numbers and the health and police questions', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: saintVincent,
      shows: ['Jenelle', 'Browne', '8 Halifax Street', 'Kingstown', '4800'],
      yourself: [
        'Title',
        'Date of Birth',
        'Marital Status',
        'ID NUMBER',
        'NIS NUMBER',
        'Do you have a serious health condition?',
        'Do you have a police record?',
        'Next of kin',
      ],
      form: {
        firstName: 'Jenelle',
        lastName: 'Browne',
        email: 'jenelle.browne@example.com',
        address: '8 Halifax Street',
        town: 'Kingstown',
        expected: '4800',
        island: '',
        postal: '',
        title: '',
        dob: '',
        marital: '',
        idNumber: '',
        nis: '',
        health: '',
        police: '',
        kin: '',
      },
      note: null,
      rtlProbe: 'NIS NUMBER',
    });
    expect(site.state.forms.vc.cell?.replace(/\D/g, '')).toContain('7845550142');
  });
});

test.describe('Antigua', () => {
  test('fills the parish, the town and the pay in EC dollars, asks the postal address and the gross pay, and leaves the CARICOM question and the Social Security number', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: antigua,
      shows: ['Asha', 'Joseph', '14 Factory Road', "St. John's", '4200'],
      yourself: [
        'Date of Birth',
        'Nationality',
        'Are you a CARICOM national?',
        'Social Security Number',
        'Medical Benefits Number',
      ],
      form: {
        firstName: 'Asha',
        lastName: 'Joseph',
        email: 'asha.joseph@example.com',
        homeAddress: '14 Factory Road',
        town: "St. John's",
        parish: 'Parish of St. John',
        expected: '4200',
        postal: '',
        gross: '',
        dob: '',
        nationality: '',
        caricom: '',
        socialSecurity: '',
        medicalBenefits: '',
      },
      note: null,
      rtlProbe: 'Medical Benefits Number',
    });
    expect(site.state.forms.ag.cell?.replace(/\D/g, '')).toContain('2684641234');
  });
});

test.describe('Dominica', () => {
  test('fills the parish and the pay in EC dollars, asks the constituency, the polling district and a bare dollar, and leaves the citizenship', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: dominica,
      shows: ['Kellan', 'Baptiste', '9 Bath Road', 'Roseau', '3600'],
      yourself: ['Age', 'Are you a citizen of Dominica?', 'Social Security No.'],
      form: {
        firstNames: 'Kellan',
        surname: 'Baptiste',
        email: 'kellan.baptiste@example.com',
        address: '9 Bath Road',
        town: 'Roseau',
        parish: 'Saint George',
        expected: '3600',
        constituency: '',
        polling: '',
        dollars: '',
        age: '',
        citizen: '',
        socialSecurity: '',
      },
      note: null,
      rtlProbe: 'Social Security No.',
    });
    expect(site.state.forms.dm.telephone?.replace(/\D/g, '')).toContain('7672751234');
  });
});

test.describe('Saint Kitts and Nevis', () => {
  test('fills the island and the postcode, asks the parish and the present salary, and leaves the family and the Social Security number', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: saintKitts,
      shows: ['Tameka', 'Browne', '2 Fern Street', 'Basseterre', 'KN0101', '3900'],
      yourself: [
        'Sex',
        'Age at last Birthday',
        'Social Security Number',
        'Marital Status',
        "Spouse's nationality at birth",
        'Number of Children',
      ],
      form: {
        christianNames: 'Tameka',
        surname: 'Browne',
        email: 'tameka.browne@example.com',
        address: '2 Fern Street',
        town: 'Basseterre',
        island: 'Saint Kitts',
        postcode: 'KN0101',
        expected: '3900',
        parish: '',
        salary: '',
        sex: '',
        age: '',
        socialSecurity: '',
        maritalStatus: '',
        spouse: '',
        children: '',
      },
      note: null,
      rtlProbe: 'Number of Children',
    });
    expect(site.state.forms.kn.mobile?.replace(/\D/g, '')).toContain('8696621234');
  });
});

test.describe('Saint Lucia', () => {
  test('fills the district and the postcode, asks the home phone and pay with no period, and leaves the NIS number and the police record', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: saintLucia,
      shows: ['Marcus', 'Charlemagne', '7 Bridge Street', 'Castries', 'LC04 101', '4500'],
      yourself: ['Maiden Name', 'Date of Birth', 'Nationality', 'NIS No.', 'Police Record'],
      form: {
        forenames: 'Marcus',
        surname: 'Charlemagne',
        email: 'marcus.charlemagne@example.com',
        contactAddress: '7 Bridge Street',
        town: 'Castries',
        district: 'Castries District',
        postcode: 'LC04 101',
        expected: '4500',
        home: '',
        expectations: '',
        maidenName: '',
        dob: '',
        nationality: '',
        nis: '',
        police: '',
      },
      note: null,
      rtlProbe: 'Police Record',
    });
    expect(site.state.forms.lc.mobile?.replace(/\D/g, '')).toContain('7584841234');
  });
});

test.describe('Fiji', () => {
  test('fills the suburb and the pay in Fiji dollars, asks the province, the home phone and pay with no period, and leaves the FNPF number, the citizenship and the illnesses', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: fiji,
      shows: ['Mere', 'Vakatawa', '14 Viria Street', 'Vatuwaqa', 'Suva', '2800'],
      yourself: [
        'Date of Birth',
        'Are you a Fiji Citizen/Permanent Resident?',
        'FNPF #',
        'TIN #',
        'Have you had any serious illness?',
      ],
      form: {
        surname: 'Vakatawa',
        firstName: 'Mere',
        email: 'mere.vakatawa@example.com',
        homeAddress: '14 Viria Street',
        suburb: 'Vatuwaqa',
        town: 'Suva',
        expected: '2800',
        province: '',
        home: '',
        salary: '',
        dob: '',
        citizen: '',
        fnpf: '',
        tin: '',
        illness: '',
      },
      note: null,
      rtlProbe: 'TIN #',
    });
    expect(site.state.forms.fj.mobile?.replace(/\D/g, '')).toContain('9123456');
  });
});

test.describe('Papua New Guinea', () => {
  test('fills the postcode, the province in a list and the monthly pay, asks the fortnightly pay, the postal address and the second phone, and leaves the NID number, the village of origin and the religion', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: papuaNewGuinea,
      shows: ['Michael', 'Kaupa', '22 Angau Drive', 'Boroko', 'Port Moresby', '111', '5200'],
      yourself: [
        'Gender',
        'Date of Birth',
        'Village of Origin',
        'Home Province',
        'NID Number',
        'Nasfund / Nambawan Super Number',
        'Religion/Denomination',
      ],
      form: {
        surname: 'Kaupa',
        givenName: 'Michael',
        email: 'michael.kaupa@example.com',
        address: '22 Angau Drive',
        suburb: 'Boroko',
        town: 'Port Moresby',
        postcode: '111',
        province: 'NCD',
        monthly: '5200',
        expected: '',
        postal: '',
        alternative: '',
        gender: '',
        dob: '',
        origin: '',
        homeProvince: '',
        nid: '',
        super: '',
        denomination: '',
      },
      note: null,
      rtlProbe: 'Home Province',
    });
    expect(site.state.forms.pg.mobile?.replace(/\D/g, '')).toContain('71234567');
  });
});

test.describe('Solomon Islands', () => {
  test('fills the province in a list and the pay in Solomon Islands dollars, asks the back-up phone and a bare dollar, and leaves the place of origin, the NPF number and the police charges', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: solomonIslands,
      shows: ['Grace Tuhanuku', '5 Mendana Avenue', 'Honiara', '6400'],
      yourself: [
        'Male/Female',
        'Date of Birth',
        'Village / Place of Origin',
        'Province, Constituency, & Ward of Origin',
        'Religion (Denomination)',
        'NPF Number',
        'Voter Registration ID Number',
        'Do you have any pending police charges?',
      ],
      form: {
        fullName: 'Grace Tuhanuku',
        email: 'grace.tuhanuku@example.com',
        address: '5 Mendana Avenue',
        town: 'Honiara',
        province: 'Honiara City',
        expected: '6400',
        dollar: '',
        backup: '',
        gender: '',
        dob: '',
        origin: '',
        ward: '',
        religion: '',
        npf: '',
        voter: '',
        charges: '',
      },
      note: null,
      rtlProbe: 'NPF Number',
    });
    expect(site.state.forms.sb.mobile?.replace(/\D/g, '')).toContain('7412345');
  });
});

test.describe('Samoa', () => {
  test('fills the first address, the village and the pay in tala, asks a second address and a bare dollar, and leaves the NPF number and a matai title', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: samoa,
      shows: ['Sina', 'Leota', 'Beach Road', 'Matautu', 'Apia', 'WS1339', '2800'],
      yourself: [
        'Other Names',
        'Date of Birth',
        'NPF No',
        'Do you hold any matai titles?',
        'Do you have a discipline record?',
      ],
      form: {
        firstName: 'Sina',
        lastName: 'Leota',
        email: 'sina.leota@example.com',
        address1: 'Beach Road',
        villageNow: 'Matautu',
        town: 'Apia',
        postcode: 'WS1339',
        expected: '2800',
        address2: '',
        phone2: '',
        expectedDollars: '',
        otherNames: '',
        dob: '',
        npf: '',
        matai: '',
        record: '',
      },
      note: null,
      rtlProbe: 'NPF No',
    });
    expect(site.state.forms.ws.phone1?.replace(/\D/g, '')).toContain('7212345');
  });
});

test.describe('Tonga', () => {
  test('fills the present address and the island group, asks the village and pay with no period, and leaves the national ID, the family and the church', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: tonga,
      shows: ['Mele Fifita', 'Taufaʻahau Road', "Nuku'alofa", 'Tongatapu', '2400'],
      yourself: [
        'Place of Birth',
        'Present Nationality',
        'National ID Card number',
        'State of health',
        'Family commitments',
        'Church/Denomination',
      ],
      form: {
        fullName: 'Mele Fifita',
        email: 'mele.fifita@example.com',
        present: 'Taufaʻahau Road',
        town: "Nuku'alofa",
        island: 'Tongatapu',
        expected: '2400',
        permanent: '',
        village: '',
        expectations: '',
        birthplace: '',
        nationality: '',
        nationalId: '',
        health: '',
        family: '',
        church: '',
      },
      note: null,
      rtlProbe: 'Family commitments',
    });
    expect(site.state.forms.to.telephone?.replace(/\D/g, '')).toContain('7715123');
  });
});

test.describe('Tuvalu', () => {
  test('fills the island the person lives on, asks a bare dollar, and leaves the home island and the TNPF number', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: tuvalu,
      shows: ['Lita', 'Teo', 'Te Vao Road', 'Vaiaku', 'Funafuti', 'TUV150', '1300'],
      yourself: [
        'Date of Birth',
        'Home Island',
        'TNPF Number',
        'Have you ever been convicted of an offence?',
      ],
      form: {
        surname: 'Teo',
        firstName: 'Lita',
        email: 'lita.teo@example.com',
        address: 'Te Vao Road',
        village: 'Vaiaku',
        island: 'Funafuti',
        postcode: 'TUV150',
        expected: '1300',
        homePhone: '',
        expectedDollars: '',
        dob: '',
        homeIsland: '',
        tnpf: '',
        convictions: '',
      },
      note: null,
      rtlProbe: 'Home Island',
    });
    expect(site.state.forms.tv.mobile?.replace(/\D/g, '')).toContain('901234');
  });
});

test.describe('Kiribati', () => {
  test('fills the island and pay in dollars, asks pay by the fortnight, and leaves the home island, the citizenship and the KPF number', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: kiribati,
      shows: ['Tioti Baraniko', 'Main Road', 'Bairiki', 'Sth Tarawa', 'KI0101', '1500'],
      yourself: [
        'Date of Birth',
        'Marital Status',
        'Abam (home island)',
        'Are you I-Kiribati?',
        'National ID Card',
        'KPF No.',
      ],
      form: {
        fullName: 'Tioti Baraniko',
        email: 'tioti.baraniko@example.com',
        address: 'Main Road',
        village: 'Bairiki',
        island: 'Sth Tarawa',
        postcode: 'KI0101',
        expected: '1500',
        permanent: '',
        fortnight: '',
        dob: '',
        marital: '',
        abam: '',
        citizen: '',
        nationalId: '',
        kpf: '',
      },
      note: null,
      rtlProbe: 'KPF No.',
    });
    expect(site.state.forms.ki.mobile?.replace(/\D/g, '')).toContain('72012345');
  });
});

test.describe('Nauru', () => {
  test('fills the district, not the village, and the pay a year in Australian dollars, and leaves the TIN and nationality', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: nauru,
      shows: ['Eidawa', 'Harris', '12 Ring Road', 'Boe', '19000'],
      yourself: ['Gender', 'Nationality', 'Date of Birth', 'Tax Identification Number'],
      form: {
        forename: 'Eidawa',
        surname: 'Harris',
        email: 'eidawa.harris@example.com',
        address: '12 Ring Road',
        district: 'Boe District',
        expected: '19000',
        village: '',
        expectations: '',
        gender: '',
        nationality: '',
        dob: '',
        tin: '',
      },
      note: null,
      rtlProbe: 'Nationality',
    });
    expect(site.state.forms.nr.telephone?.replace(/\D/g, '')).toContain('6745551234');
  });
});

test.describe('Marshall Islands', () => {
  test('fills the city and ZIP code, asks the country or state, and leaves both Social Security numbers and the citizenship', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: marshallIslands,
      shows: ['Jorelik Lanki', '8 Lagoon Road', 'Majuro', '96960', '21000'],
      yourself: [
        'Social Security No.',
        'RMI SSN',
        'Date of Birth',
        'Place of Birth',
        'Citizen of Marshall Islands?',
        'Marital Status',
      ],
      form: {
        fullName: 'Jorelik Lanki',
        email: 'jorelik.lanki@example.com',
        street: '8 Lagoon Road',
        city: 'Majuro',
        zip: '96960',
        expected: '21000',
        state: '',
        ssn: '',
        rmiSsn: '',
        dob: '',
        birthplace: '',
        citizen: '',
        marital: '',
      },
      note: null,
      rtlProbe: 'Marital Status',
    });
    expect(site.state.forms.mh.cell?.replace(/\D/g, '')).toContain('6924551234');
  });
});

test.describe('Micronesia', () => {
  test('fills the state and ZIP code, asks the municipality and the mailing address, and leaves health and citizenship', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: micronesia,
      shows: ['Mayleen', 'Ehsa', '5 Kaselehlie Street', 'Kolonia', '96941', '18000'],
      yourself: [
        'Maiden',
        'Social Security Number',
        'Citizenship',
        'Have you ever had a nervous breakdown?',
      ],
      form: {
        firstName: 'Mayleen',
        lastName: 'Ehsa',
        email: 'mayleen.ehsa@example.com',
        address: '5 Kaselehlie Street',
        city: 'Kolonia',
        state: 'Pohnpei State',
        zip: '96941',
        expected: '18000',
        municipality: '',
        mailing: '',
        maiden: '',
        ssn: '',
        citizenship: '',
        breakdown: '',
      },
      note: null,
      rtlProbe: 'Citizenship',
    });
    expect(site.state.forms.fm.cell?.replace(/\D/g, '')).toContain('6919201234');
  });
});

test.describe('Palau', () => {
  test('fills the state and the pay a year, asks the hamlet and pay with no period, and leaves the Social Security number and the clan', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: palau,
      shows: ['Tutii', 'Rengiil', '3 Lebuu Street', 'Koror', '96940', '24000'],
      yourself: [
        'Social Security # (ROP)',
        'Date of Birth',
        'Clan',
        'Have you ever been convicted of or pled guilty to a felony?',
      ],
      form: {
        firstName: 'Tutii',
        lastName: 'Rengiil',
        email: 'tutii.rengiil@example.com',
        present: '3 Lebuu Street',
        city: 'Koror',
        state: 'Koror State',
        zip: '96940',
        yearly: '24000',
        hamlet: '',
        desired: '',
        ssn: '',
        dob: '',
        clan: '',
        felony: '',
      },
      note: null,
      rtlProbe: 'Clan',
    });
    expect(site.state.forms.pw.mobile?.replace(/\D/g, '')).toContain('6807751234');
  });
});

test.describe('United Kingdom', () => {
  test('fills the address lines, the county and the post code, asks a third line, the home phone and the referee, and leaves the NI number and the community background', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: unitedKingdom,
      shows: ['Amelia', 'Clarke', '14 Park Row', 'Leeds', 'West Yorkshire', '52000'],
      yourself: [
        'Title',
        'Previous names (if any)',
        'Date of birth',
        'NI Number',
        'Are you a care leaver?',
        'Please indicate your community background',
        'Do you have any unspent convictions?',
      ],
      form: {
        surname: 'Clarke',
        forenames: 'Amelia',
        email: 'amelia.clarke@example.com',
        address1: '14 Park Row',
        address2: 'Flat 2',
        address3: '',
        town: 'Leeds',
        county: 'West Yorkshire',
        postcode: 'LS1 5HD',
        expected: '52000',
        homePhone: '',
        current: '',
        referee: '',
        refereeEmail: '',
        title: '',
        previousName: '',
        dob: '',
        ni: '',
        careLeaver: '',
        community: '',
        unspent: '',
      },
      note: null,
      rtlProbe: 'NI Number',
    });
    expect(site.state.forms.gb.mobile?.replace(/\D/g, '')).toContain('7911123456');
  });
});

test.describe('Ireland', () => {
  test('fills the county in a list and the Eircode, picks Ireland and not Northern Ireland, asks the stamp and the second phone, and leaves the PPS number', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: ireland,
      shows: ['Aoife', 'Byrne', '21 Stonewall Drive', 'Dublin 24', 'D24 TF12', '58000'],
      yourself: [
        'PPS Number (mandatory)',
        'Are you an EEA National?',
        'Date of Birth',
        'Are you a member of the Traveller community?',
        'Civil status',
      ],
      form: {
        firstName: 'Aoife',
        lastName: 'Byrne',
        email: 'aoife.byrne@example.com',
        address: '21 Stonewall Drive',
        town: 'Dublin 24',
        county: 'Dublin',
        eircode: 'D24 TF12',
        country: 'Ireland',
        expected: '58000',
        phone2: '',
        stamp: '',
        current: '',
        referee: '',
        pps: '',
        eea: '',
        dob: '',
        traveller: '',
        civil: '',
      },
      note: null,
      rtlProbe: 'PPS Number (mandatory)',
    });
    expect(site.state.forms.ie.mobile?.replace(/\D/g, '')).toContain('871234567');
  });
});

test.describe('Seychelles', () => {
  test('fills the district and the island, asks the home phone and the pay now, and leaves the title, NIN, birth name and next of kin', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: seychelles,
      shows: ['Marie', 'Hoareau', '207 Lari Vavang', 'Roche Caiman', 'Mahé', '216000'],
      yourself: [
        'Title',
        'Surname at Birth',
        'National Identity Number',
        'Date of Birth',
        'Nationality',
        'Marital Status',
        'Next of Kin',
      ],
      form: {
        surname: 'Hoareau',
        firstNames: 'Marie',
        email: 'marie.hoareau@example.com',
        address: '207 Lari Vavang',
        district: 'Roche Caiman',
        island: 'Mahé',
        expected: '216000',
        homePhone: '',
        current: '',
        title: '',
        birthName: '',
        nin: '',
        dob: '',
        nationality: '',
        marital: '',
        kin: '',
      },
      note: null,
      rtlProbe: 'Surname at Birth',
    });
    expect(site.state.forms.sc.phone?.replace(/\D/g, '')).toContain('2512345');
  });
});

test.describe('Vanuatu', () => {
  test('fills the town and the province, asks the village, mailing address and pay per fortnight, and leaves the VNPF number, home island and religion', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: vanuatu,
      shows: ['Leiwia', 'Kalsakau', 'Rue de Paris', 'Port Vila', 'Shefa', '1200000'],
      yourself: [
        'Any other name you are known as',
        'Date of birth',
        'Home Island',
        'VNPF #',
        'National ID #',
        'Marital Status',
        'Religion',
      ],
      form: {
        lastName: 'Kalsakau',
        firstName: 'Leiwia',
        email: 'leiwia.kalsakau@example.com',
        address: 'Rue de Paris',
        town: 'Port Vila',
        province: 'Shefa',
        expected: '1200000',
        village: '',
        mailing: '',
        fortnight: '',
        otherName: '',
        dob: '',
        homeIsland: '',
        vnpf: '',
        nationalId: '',
        marital: '',
        religion: '',
      },
      note: null,
      rtlProbe: 'Home Island',
    });
    expect(site.state.forms.vu.phone?.replace(/\D/g, '')).toContain('7712345');
  });
});

test.describe('Burundi', () => {
  test('fills the avenue, quartier and province, asks the commune, zone, colline and current pay, and leaves the CNI, NIF, INSS number and personal questions', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: burundi,
      shows: ['Diane', 'Ndayizeye', 'Avenue de France, 14', 'Rohero', 'Bujumbura', '18000000'],
      yourself: [
        'N° CNI',
        'NIF',
        'N° INSS',
        'Date et lieu de naissance',
        'Nationalité',
        'État civil',
        "Colline d'origine",
        "Personne à contacter en cas d'urgence",
      ],
      form: {
        nom: 'Ndayizeye',
        prenom: 'Diane',
        email: 'diane.ndayizeye@example.com',
        avenue: 'Avenue de France, 14',
        quartier: 'Rohero',
        colline: '',
        zone: '',
        commune: '',
        ville: 'Bujumbura',
        province: 'Bujumbura',
        actuel: '',
        pretentions: '18000000',
        cni: '',
        nif: '',
        inss: '',
        dob: '',
        nationalite: '',
        civil: '',
        colline0: '',
        contact: '',
      },
      note: GERMAN_NOTE('Burundi'),
      rtlProbe: 'N° INSS',
    });
    expect(site.state.forms.bi.telephone?.replace(/\D/g, '')).toContain('79123456');
  });
});

test.describe('Rwanda', () => {
  test('fills an English form with the province and district, asks the sector, cell, village and current pay, and leaves the national ID, RSSB number and personal questions', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: rwanda,
      shows: ['Aline Uwase', '12 KG 7 Ave', 'Kigali City', 'Gasabo', '14400000'],
      yourself: [
        "Father's name",
        "Mother's name",
        'National ID number',
        'RSSB number',
        'Date of birth',
        'Marital status',
      ],
      form: {
        name: 'Aline Uwase',
        email: 'aline.uwase@example.com',
        address: '12 KG 7 Ave',
        province: 'Kigali City',
        district: 'Gasabo',
        sector: '',
        cell: '',
        village: '',
        institution: '',
        current: '',
        expected: '14400000',
        father: '',
        mother: '',
        nid: '',
        rssb: '',
        dob: '',
        marital: '',
      },
      // Sources disagree on the date of birth, and none asks for a photo.
      note: null,
      rtlProbe: 'RSSB number',
    });
    expect(site.state.forms.rw.phone?.replace(/\D/g, '')).toContain('788123456');
  });
});

test.describe('Guinea', () => {
  test('chooses Guinea and not the other Guineas, fills the quartier and région, asks the commune and préfecture, and leaves the NPI, CNSS and personal questions', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: guinea,
      shows: ['Fatoumata', 'Diallo', 'Rue KA 007', 'Boulbinet', 'Conakry', 'Guinée', '96000000'],
      yourself: [
        'N° NPI',
        'N° CNSS',
        'Date et lieu de naissance',
        'Nationalité',
        'Situation matrimoniale',
        'Ethnie',
        "Personne à contacter en cas d'urgence",
      ],
      form: {
        nom: 'Diallo',
        prenoms: 'Fatoumata',
        email: 'fatoumata.diallo@example.com',
        adresse: 'Rue KA 007',
        quartier: 'Boulbinet',
        commune: '',
        ville: 'Conakry',
        prefecture: '',
        region: 'Conakry',
        pays: 'Guinée',
        pretentions: '96000000',
        npi: '',
        cnss: '',
        dob: '',
        nationalite: '',
        matrimoniale: '',
        ethnie: '',
        contact: '',
      },
      note: GERMAN_NOTE('Guinea'),
      rtlProbe: 'N° NPI',
    });
    expect(site.state.forms.gn.telephone?.replace(/\D/g, '')).toContain('621234567');
  });
});

test.describe('Central African Republic', () => {
  test('fills the quartier, préfecture and "Centrafrique", asks the arrondissement and second phone, and leaves the CNI, CNSS and personal questions', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: centralAfricanRepublic,
      shows: ['Grâce', 'Yakité', 'Lakouanga', 'Bangui', 'Centrafrique', '5400000'],
      yourself: [
        'Date de naissance',
        'Pays de naissance',
        'N° de CNI ou passeport',
        'N° CNSS',
        'Genre',
        'Nationalité',
        'Autre(s) nationalité(s)',
      ],
      form: {
        nom: 'Yakité',
        prenom: 'Grâce',
        email: 'grace.yakite@example.com',
        telephone2: '',
        quartier: 'Lakouanga',
        arrondissement: '',
        ville: 'Bangui',
        prefecture: 'Bangui',
        pays: 'Centrafrique',
        pretentions: '5400000',
        dob: '',
        paysNaissance: '',
        cni: '',
        cnss: '',
        genre: '',
        nationalite: '',
        nationalites: '',
      },
      note: GERMAN_NOTE('Central African Republic'),
      rtlProbe: 'N° CNSS',
    });
    expect(site.state.forms.cf.telephone?.replace(/\D/g, '')).toContain('72123456');
  });
});

test.describe('Niger', () => {
  test('fills the names, quartier and région, asks the arrondissement, département and current pay, and leaves the CNI, CNSS, NIF and personal questions', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: niger,
      shows: ['Rahila', 'Issoufou', '12, rue du Sahel', 'Plateau', 'Niamey', '9000000'],
      yourself: [
        "N° de la carte nationale d'identité",
        'N° CNSS',
        'NIF',
        'Date de naissance',
        'Nationalité',
        'Situation matrimoniale',
        'Ethnie',
        "Personne à contacter en cas d'urgence",
      ],
      form: {
        nom: 'Issoufou',
        prenoms: 'Rahila',
        email: 'rahila.issoufou@example.com',
        adresse: '12, rue du Sahel',
        quartier: 'Plateau',
        arrondissement: '',
        ville: 'Niamey',
        departement: '',
        region: 'Niamey',
        actuel: '',
        pretentions: '9000000',
        cni: '',
        cnss: '',
        nif: '',
        dob: '',
        nationalite: '',
        matrimoniale: '',
        ethnie: '',
        contact: '',
      },
      note: GERMAN_NOTE('Niger'),
      rtlProbe: 'N° CNSS',
    });
    expect(site.state.forms.ne.telephone?.replace(/\D/g, '')).toContain('96123456');
  });
});

test.describe('Chad', () => {
  test('fills a French form with the quartier and province, asks the carré, canton and département, and leaves the NNI, CNPS and personal questions', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: chad,
      shows: ['Achta', 'Mahamat', 'Avenue Mobutu', 'Doumbeur', 'Logone Occidental', '9000000'],
      yourself: [
        'Nom de jeune fille',
        'NNI',
        'N° CNPS',
        'Date de naissance',
        'Lieu de naissance',
        'Situation matrimoniale',
        'Religion',
        'Ethnie',
        'Personne à contacter',
      ],
      form: {
        nom: 'Mahamat',
        prenoms: 'Achta',
        email: 'achta.mahamat@example.com',
        adresse: 'Avenue Mobutu',
        quartier: 'Doumbeur',
        carre: '',
        ville: 'Moundou',
        departement: '',
        canton: '',
        province: 'Logone Occidental',
        pretentions: '9000000',
        jeuneFille: '',
        nni: '',
        cnps: '',
        dob: '',
        lieu: '',
        matrimoniale: '',
        religion: '',
        ethnie: '',
        contact: '',
      },
      // No reputable source says employers there expect a photo or date of birth: no note.
      note: null,
      rtlProbe: 'N° CNPS',
    });
    expect(site.state.forms.td.telephone?.replace(/\D/g, '')).toContain('66123456');
  });

  test('fills an Arabic form, some of its labels in French too, with the province in Arabic, and leaves the national number, tribe and personal questions', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: arabicChad,
      shows: ['Achta', 'Mahamat', 'Avenue Mobutu', 'Doumbeur', 'لوغون الغربي', '9000000'],
      yourself: [
        'الرقم الوطني',
        'تاريخ الميلاد',
        'الجنسية / Nationalité',
        'الحالة الاجتماعية',
        'الديانة',
        'القبيلة',
      ],
      form: {
        nom: 'Mahamat',
        prenom: 'Achta',
        email: 'achta.mahamat@example.com',
        address: 'Avenue Mobutu',
        area: 'Doumbeur',
        city: 'Moundou',
        commune: '',
        department: '',
        province: 'لوغون الغربي',
        currentPay: '',
        pay: '9000000',
        nni: '',
        dob: '',
        nationality: '',
        marital: '',
        religion: '',
        tribe: '',
      },
      note: null,
      rtlProbe: 'الرقم الوطني',
    });
    expect(site.state.forms.tdar.phone?.replace(/\D/g, '')).toContain('66123456');
  });
});

test.describe('Djibouti', () => {
  test('fills a French form with the quartier and région, asks the commune, home phone and current pay, and leaves the CNI, CNSS, ANEFIP and personal questions', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: djibouti,
      shows: ['Hodan', 'Abdillahi', 'Rue de Bender', 'Quartier 2', 'Ali Sabieh', '3600000'],
      yourself: [
        'Nom de jeune fille',
        'Date de naissance',
        'Lieu de naissance',
        'Nationalité',
        'Situation familiale',
        "N° de la carte nationale d'identité",
        'N° CNSS',
        'N° ANEFIP',
        "Personne à contacter en cas d'urgence",
      ],
      form: {
        nom: 'Abdillahi',
        prenom: 'Hodan',
        email: 'hodan.abdillahi@example.com',
        fixe: '',
        adresse: 'Rue de Bender',
        quartier: 'Quartier 2',
        commune: '',
        ville: 'Ali Sabieh',
        region: 'Ali Sabieh',
        pays: 'Djibouti',
        actuel: '',
        pretentions: '3600000',
        jeuneFille: '',
        dob: '',
        lieu: '',
        nationalite: '',
        familiale: '',
        cni: '',
        cnss: '',
        anefip: '',
        urgence: '',
      },
      note: GERMAN_NOTE('Djibouti'),
      rtlProbe: 'N° CNSS',
    });
    expect(site.state.forms.dj.telephone?.replace(/\D/g, '')).toContain('77812904');
  });

  test('fills an Arabic form, some of its labels in French too, with the region in Arabic, and leaves the identity card, tribe and personal questions', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: arabicDjibouti,
      shows: ['Hodan', 'Abdillahi', 'Rue de Bender', 'Quartier 2', 'علي صبيح', '3600000'],
      yourself: [
        'رقم بطاقة الهوية',
        'تاريخ الميلاد',
        'الجنسية / Nationalité',
        'الحالة الاجتماعية',
        'القبيلة',
      ],
      form: {
        nom: 'Abdillahi',
        prenom: 'Hodan',
        email: 'hodan.abdillahi@example.com',
        address: 'Rue de Bender',
        area: 'Quartier 2',
        commune: '',
        city: 'Ali Sabieh',
        region: 'علي صبيح',
        currentPay: '',
        pay: '3600000',
        id: '',
        dob: '',
        nationality: '',
        marital: '',
        tribe: '',
      },
      note: GERMAN_NOTE('Djibouti'),
      rtlProbe: 'رقم بطاقة الهوية',
    });
    expect(site.state.forms.djar.phone?.replace(/\D/g, '')).toContain('77812904');
  });
});

test.describe('Morocco', () => {
  test('fills the quartier, postcode and région, asks the province, landline and current pay, and leaves the CIN, CNSS, RIB and personal questions', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: morocco,
      shows: ['Salma', 'Bennani', '23 boulevard Zerktouni', 'Maârif', 'Casablanca-Settat', '12000'],
      yourself: [
        'N° CIN',
        'N° CNSS',
        'Date de naissance',
        'Lieu de naissance',
        'Nationalité',
        'Situation familiale',
        "Nombre d'enfants",
        'RIB',
      ],
      form: {
        nom: 'Bennani',
        prenom: 'Salma',
        email: 'salma.bennani@example.com',
        fixe: '',
        adresse: '23 boulevard Zerktouni',
        quartier: 'Maârif',
        codePostal: '20370',
        ville: 'Casablanca',
        province: '',
        region: 'Casablanca-Settat',
        autorise: 'Oui',
        actuel: '',
        pretentions: '12000',
        cin: '',
        cnss: '',
        dob: '',
        lieu: '',
        nationalite: '',
        familiale: '',
        enfants: '',
        rib: '',
      },
      note: GERMAN_NOTE('Morocco'),
      rtlProbe: 'N° CIN',
    });
    expect(site.state.forms.ma.telephone?.replace(/\D/g, '')).toContain('661234567');
  });
});

test.describe('Algeria', () => {
  test('fills the town and the wilaya of residence, asks the commune, daïra and current pay, and leaves the NIN, wilaya of birth, service national and personal questions', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: algeria,
      shows: ['Amel', 'Kaci', "2 rue de l'Indépendance", '16 - Alger', '90000'],
      yourself: [
        'Prénom du père',
        "Numéro d'identification national (NIN)",
        'N° de sécurité sociale',
        'Date de naissance',
        'Wilaya de naissance',
        'Nationalité',
        'Situation familiale',
        'Situation vis-à-vis du service national',
      ],
      form: {
        nom: 'Kaci',
        prenom: 'Amel',
        email: 'amel.kaci@example.com',
        fixe: '',
        adresse: "2 rue de l'Indépendance",
        ville: 'Alger',
        commune: '',
        daira: '',
        wilaya: '16 - Alger',
        actuel: '',
        pretentions: '90000',
        pere: '',
        nin: '',
        securite: '',
        dob: '',
        wilayaNaissance: '',
        nationalite: '',
        familiale: '',
        service: '',
      },
      note: GERMAN_NOTE('Algeria'),
      rtlProbe: 'N° de sécurité sociale',
    });
    expect(site.state.forms.dz.telephone?.replace(/\D/g, '')).toContain('551234567');
  });
});

test.describe('Tunisia', () => {
  test('fills a form in Arabic and French with the gouvernorat in Arabic, asks the délégation and current pay, and leaves the CIN, national service and personal questions', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: tunisia,
      shows: ['Ines', 'Trabelsi', '15 avenue Bourguiba', '1003', 'تونس', '2500'],
      yourself: [
        'رقم بطاقة التعريف الوطنية',
        'تاريخ الولادة',
        'مكان الولادة',
        'الجنسية / Nationalité',
        'الحالة المدنية',
        'الوضعية تجاه الخدمة الوطنية',
      ],
      form: {
        nom: 'Trabelsi',
        prenom: 'Ines',
        email: 'ines.trabelsi@example.com',
        address: '15 avenue Bourguiba',
        postcode: '1003',
        city: 'Tunis',
        delegation: '',
        governorate: 'تونس',
        currentPay: '',
        pay: '2500',
        cin: '',
        dob: '',
        lieu: '',
        nationality: '',
        marital: '',
        service: '',
      },
      note: GERMAN_NOTE('Tunisia'),
      rtlProbe: 'رقم بطاقة التعريف الوطنية',
    });
    expect(site.state.forms.tn.phone?.replace(/\D/g, '')).toContain('22345678');
  });
});

test.describe('Comoros', () => {
  test('fills the names, quartier and island, asks the commune, préfecture and island wanted, and leaves the national number, CNSPS and personal questions', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: comoros,
      shows: ['Zaïnaba', 'Soilihi', 'Rue de la Corniche', 'Badjanani', 'Moroni', '3000000'],
      yourself: [
        'Genre',
        'Date de naissance',
        'Lieu de naissance',
        'Nationalité',
        "Île d'origine",
        "Numéro national d'identité",
        'N° CNSPS',
        'Nom du père',
      ],
      form: {
        nom: 'Soilihi',
        prenoms: 'Zaïnaba',
        email: 'zainaba.soilihi@example.com',
        adresse: 'Rue de la Corniche',
        quartier: 'Badjanani',
        ville: 'Moroni',
        commune: '',
        prefecture: '',
        ile: 'Ngazidja (Grande Comore)',
        ileSouhaitee: '',
        pretentions: '3000000',
        genre: '',
        dob: '',
        lieu: '',
        nationalite: '',
        origine: '',
        identite: '',
        cnsps: '',
        pere: '',
      },
      // No reputable source says employers there expect a photo or date of birth: no note.
      note: null,
      rtlProbe: 'N° CNSPS',
    });
    expect(site.state.forms.km.telephone?.replace(/\D/g, '')).toContain('3212345');
  });
});

test.describe('Democratic Republic of the Congo', () => {
  test('fills the names, avenue, number, quartier and province, asks the post-nom and commune, and leaves the voter card, CNSS and personal questions', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: drCongo,
      shows: ['Ilunga', 'Grace', 'Avenue de la Justice', 'Golf', 'Lubumbashi', '18000'],
      yourself: [
        'Sexe',
        'Lieu et date de naissance',
        'État civil',
        "Province d'origine",
        "N° carte d'électeur",
        'N° CNSS',
        'Personne à contacter',
      ],
      form: {
        nom: 'Ilunga',
        postnom: '',
        prenom: 'Grace',
        email: 'grace.ilunga@example.com',
        province: 'Haut-Katanga',
        ville: 'Lubumbashi',
        commune: '',
        quartier: 'Golf',
        avenue: 'Avenue de la Justice',
        numero: '12',
        pays: 'République démocratique du Congo',
        actuel: '',
        pretentions: '18000',
        sexe: '',
        naissance: '',
        civil: '',
        origine: '',
        electeur: '',
        cnss: '',
        contact: '',
      },
      note: GERMAN_NOTE('Congo - Kinshasa'),
      rtlProbe: "N° carte d'électeur",
    });
    expect(site.state.forms.cd.telephone?.replace(/\D/g, '')).toContain('812345678');
  });
});

test.describe('Republic of the Congo', () => {
  test('fills the whole name, quartier and département, asks the maiden name and arrondissement, and leaves the NIU, CNSS and personal questions', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: republicOfTheCongo,
      shows: ['Mabiala Merveille', '12, rue Kakamoueka', 'Moukondo', 'Dolisie', 'Niari', '9000000'],
      yourself: [
        'NIU',
        'N° CNSS',
        'Date de naissance',
        'Nationalité',
        'Situation matrimoniale',
        'Ethnie',
        'Casier judiciaire',
      ],
      form: {
        nomPrenom: 'Mabiala Merveille',
        jeuneFille: '',
        email: 'merveille.mabiala@example.com',
        adresse: '12, rue Kakamoueka',
        quartier: 'Moukondo',
        arrondissement: '',
        ville: 'Dolisie',
        departement: 'Niari',
        souhaite: '',
        pays: 'Congo',
        pretentions: '9000000',
        niu: '',
        cnss: '',
        dob: '',
        nationalite: '',
        matrimoniale: '',
        ethnie: '',
        casier: '',
      },
      note: GERMAN_NOTE('Congo - Brazzaville'),
      rtlProbe: 'Casier judiciaire',
    });
    expect(site.state.forms.cg.telephone?.replace(/\D/g, '')).toContain('066123456');
  });
});

test.describe('France', () => {
  test('fills the number with the street and the complement, asks the birth name, landline and département, and leaves the NIR and RQTH', async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: france,
      shows: ['Camille', 'Moreau', '12 bis rue de Rivoli', 'Bâtiment B', '75004', 'Paris', '48000'],
      yourself: [
        'Civilité',
        'Date de naissance',
        'Nationalité',
        'N° de sécurité sociale',
        "Bénéficiez-vous d'une RQTH ?",
      ],
      form: {
        nom: 'Moreau',
        nomNaissance: '',
        prenom: 'Camille',
        email: 'camille.moreau@example.com',
        fixe: '',
        voie: '12 bis rue de Rivoli',
        complement: 'Bâtiment B, 3e étage',
        codePostal: '75004',
        ville: 'Paris',
        departement: '',
        dob: '',
        nationalite: '',
        nir: '',
        rqth: '',
        actuel: '',
        salaire: '48000',
      },
      note: GERMAN_NOTE('France'),
      rtlProbe: 'N° de sécurité sociale',
    });
    expect(site.state.forms.fr.portable?.replace(/\D/g, '')).toContain('612345678');
  });
});

test.describe('Monaco', () => {
  test("fills a French form with the number before the street, asks the nom d'usage, and leaves the matricule and the rang de priorité", async ({
    launch,
  }) => {
    test.skip(findBrowser() === null, 'Needs Chrome or Edge');
    const { page } = await launch(env());
    await fillDachForm(page, {
      country: monaco,
      shows: ['Hugo', 'Rossi', "1 avenue de l'Hermitage", '98000', 'Monaco', '54000'],
      yourself: [
        'Lieu de naissance',
        'Nationalité',
        'Matricule CCSS / CAR',
        'Carte de séjour',
        'Rang de priorité',
      ],
      form: {
        nom: 'Rossi',
        nomUsage: '',
        prenoms: 'Hugo',
        email: 'hugo.rossi@example.com',
        adresse: "1 avenue de l'Hermitage",
        codePostal: '98000',
        ville: 'Monaco',
        pays: 'Monaco',
        lieu: '',
        nationalite: '',
        matricule: '',
        sejour: '',
        priorite: '',
        salaire: '54000',
      },
      note: null,
      rtlProbe: 'Matricule CCSS / CAR',
    });
    expect(site.state.forms.mc.telephone?.replace(/\D/g, '')).toContain('612345678');
  });
});
