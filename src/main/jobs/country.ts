import { formLanguageOf, LANGUAGE_CODES, type LanguageCode } from '@shared/languages';
import { ADDRESS_COUNTRIES, addressLayout, CANADIAN_PROVINCES } from '@shared/countries/address';
import { COUNTRY_PACKS } from '@shared/countries';
import { countryCodeOf, FRENCH_SPEAKING_AFRICA, guineasApart } from '@shared/countries/names';
import type { CountryCode } from '@shared/countries/schema';
import { LANGUAGE_COUNTRIES } from '@shared/countries/targets';
import {
  AUSTRALASIAN_SHARED_NAMES,
  AUSTRALIAN_CITIES,
  fromAustralasia,
  NAMED_AFTER_AUSTRALASIA,
  NEW_ZEALAND_CITIES,
  NEW_ZEALAND_TOWN_AND_REGION,
} from './australasia';
import { BRITISH_CITIES, fromBritishIsles, IRISH_CITIES } from './british-isles';
import {
  BOTSWANAN_CITIES,
  fromSouthernAfrica,
  NAMED_AFTER_SOUTHERN_AFRICA,
  NAMIBIAN_CITIES,
  SOUTH_AFRICAN_CITIES,
  SOUTHERN_AFRICAN_AMBIGUOUS,
  SOUTHERN_AFRICAN_SHARED_NAMES,
} from './southern-africa';
import {
  besideEastAfrica,
  besideNeighbors,
  CITIES_ELSEWHERE,
  EAST_AFRICAN_CITIES,
  EAST_AFRICAN_SHARED_NAMES,
  NAMED_AFTER_EAST_AFRICA,
} from './east-africa';
import {
  fromSouthCentralAfrica,
  NAMED_AFTER_SOUTH_CENTRAL_AFRICA,
  SOUTH_CENTRAL_AFRICAN_CITIES,
  SOUTH_CENTRAL_AFRICAN_SHARED_NAMES,
} from './south-central-africa';
import {
  CITIES_BESIDE_EMIRATES_AND_QATAR,
  cityAndCountry,
  EMIRATES_AND_QATAR,
  EMIRATES_AND_QATAR_CITIES,
  EMIRATES_AND_QATAR_SHARED_NAMES,
  EMIRATES_AND_QATAR_TOWNS,
  IN_A_GULF_LIST,
  NAMED_AFTER_EMIRATES_AND_QATAR,
} from './ae-qa';
import {
  besideLesothoEswatiniSudans,
  LESOTHO_ESWATINI_SUDANS_CITIES,
  LESOTHO_ESWATINI_SUDANS_SHARED_NAMES,
  LESOTHO_ESWATINI_SUDANS_TOWNS,
  NAMED_AFTER_LESOTHO_ESWATINI_SUDANS,
} from './lesotho-eswatini-sudans';
import {
  besideKuwaitBahrainOman,
  fromOmanOrAmman,
  gulfLocation,
  KUWAIT_BAHRAIN_OMAN_SHARED_NAMES,
  KUWAITI_BAHRAINI_OMANI_CITIES,
  KUWAITI_BAHRAINI_OMANI_TOWNS,
  NAMED_AFTER_KUWAIT_BAHRAIN_OMAN,
} from './kw-bh-om';
import {
  CITIES_BESIDE_THE_THREE,
  FIJI_TO_SOLOMONS,
  FIJI_TO_SOLOMONS_SHARED_NAMES,
  FIJIAN_TO_SOLOMON_CITIES,
  FIJIAN_TO_SOLOMON_TOWN_AND_REGION,
  FIJIAN_TO_SOLOMON_TOWNS,
  IN_A_MELANESIAN_LIST,
  inMelanesianNames,
  NAMED_AFTER_FIJI_TO_SOLOMONS,
  NAMESAKES_OF_THE_THREE,
} from './fiji-png-solomons';
import { CARIBBEAN_CITIES_BESIDE, CARIBBEAN_NAMESAKES, joinSharedNames } from './caribbean';
import {
  BELIZE_OR_GUYANA_HOST,
  JAMAICA_TO_GUYANA,
  JAMAICA_TO_GUYANA_SHARED_NAMES,
  JAMAICAN_TO_GUYANESE_CITIES,
  JAMAICAN_TO_GUYANESE_TOWN_AND_REGION,
  JAMAICAN_TO_GUYANESE_TOWNS,
  isTownOnItsOwnSite,
  NAMED_AFTER_JAMAICA_TO_GUYANA,
  withoutCaribbeanNamesakes,
} from './jamaica-bahamas-belize-guyana';
import {
  CITIES_BESIDE,
  IN_A_LIST,
  NAMESAKES_BESIDE,
  withoutNamesakes,
  LIBERIA_TO_MALTA,
  LIBERIA_TO_MALTA_SHARED_NAMES,
  LIBERIAN_TO_MALTESE_CITIES,
  LIBERIAN_TO_MALTESE_TOWNS,
  NAMED_AFTER_LIBERIA_TO_MALTA,
} from './liberia-sierra-leone-gambia-malta';
import {
  CITIES_BESIDE_THE_PACIFIC,
  IN_A_PACIFIC_LIST,
  inPacificNames,
  NAMED_AFTER_SAMOA_TO_KIRIBATI,
  NAMESAKES_OF_THE_PACIFIC,
  SAMOA_TO_KIRIBATI,
  SAMOA_TO_KIRIBATI_SHARED_NAMES,
  SAMOAN_TO_KIRIBATI_CITIES,
  SAMOAN_TO_KIRIBATI_TOWNS,
} from './samoa-tonga-tuvalu-kiribati';
import {
  ANTIGUA_TO_LUCIA,
  ANTIGUA_TO_LUCIA_SHARED_NAMES,
  ANTIGUAN_TO_LUCIAN_CITIES,
  ANTIGUAN_TO_LUCIAN_TOWNS,
  CITIES_BESIDE_THE_FOUR,
  NAMESAKES_OF_THE_FOUR,
  IN_A_CARIBBEAN_LIST,
  inCaribbeanNames,
  NAMED_AFTER_ANTIGUA_TO_LUCIA,
} from './antigua-dominica-kitts-lucia';
import {
  CITIES_BESIDE_JORDAN_PALESTINE_LEBANON,
  inLevantNames,
  inTheUnitedStates,
  JORDAN_PALESTINE_LEBANON,
  JORDAN_PALESTINE_LEBANON_CITIES,
  JORDAN_PALESTINE_LEBANON_SHARED_NAMES,
  JORDAN_PALESTINE_LEBANON_TOWNS,
  JORDAN_PALESTINE_LEBANON_WHOLE_ONLY,
  NAMED_AFTER_JORDAN_PALESTINE_LEBANON,
} from './jo-ps-lb';
import {
  CITIES_BESIDE_MOROCCO_ALGERIA_TUNISIA,
  lastPlaceOfList,
  listsSeveralInFrench,
  MOROCCAN_ALGERIAN_TUNISIAN_CITIES,
  MOROCCAN_ALGERIAN_TUNISIAN_TOWNS,
  MOROCCO_ALGERIA_TUNISIA,
  MOROCCO_ALGERIA_TUNISIA_SHARED_NAMES,
  namesakeOnItsSite,
  NAMED_AFTER_MOROCCO_ALGERIA_TUNISIA,
  NAMESAKES_OF_MOROCCO_ALGERIA_TUNISIA,
  TOWNS_ELSEWHERE_OF_MOROCCO_AND_TUNISIA,
  tripoliBeside,
} from './ma-dz-tn';
import {
  CITIES_BESIDE_LIBYA_MAURITANIA_SOMALIA,
  LIBYA_MAURITANIA_SOMALIA,
  LIBYA_MAURITANIA_SOMALIA_SHARED_NAMES,
  LIBYAN_MAURITANIAN_SOMALI_CITIES,
  LIBYAN_MAURITANIAN_SOMALI_TOWNS,
  LIBYAN_OR_SOMALI_HOST,
  NAMED_AFTER_LIBYA_MAURITANIA_SOMALIA,
} from './ly-mr-so';
import { namesakeOfLevant, NO_LEVANT_PLACE } from './levant-namesakes';
import {
  CITIES_BESIDE_SAUDI_ARABIA,
  NAMED_AFTER_SAUDI_ARABIA_OR_YEMEN,
  SAUDI_AND_YEMENI_CITIES,
  SAUDI_AND_YEMENI_SHARED_NAMES,
  SAUDI_AND_YEMENI_TOWNS,
  SAUDI_ARABIA_AND_YEMEN,
} from './sa-ye';
import {
  CITIES_BESIDE_IRAQ_AND_SYRIA,
  IRAQ_AND_SYRIA,
  IRAQI_AND_SYRIAN_CITIES,
  IRAQI_AND_SYRIAN_SHARED_NAMES,
  IRAQI_AND_SYRIAN_TOWNS,
  NAMED_AFTER_IRAQ_OR_SYRIA,
} from './iq-sy';
import {
  CITIES_BESIDE_NAURU_TO_PALAU,
  fromNorthPacificHost,
  IN_A_NORTH_PACIFIC_LIST,
  inNorthPacificNames,
  NAMED_AFTER_NAURU_TO_PALAU,
  NAMESAKES_OF_NAURU_TO_PALAU,
  NAURU_TO_PALAU,
  NAURU_TO_PALAU_SHARED_NAMES,
  NAURUAN_TO_PALAUAN_CITIES,
  NAURUAN_TO_PALAUAN_TOWNS,
} from './nauru-marshall-micronesia-palau';
import {
  AFTER_LAGUNA,
  AMBIGUOUS_THERE,
  fromNigeriaGhanaPhilippines,
  GHANAIAN_CITIES,
  NIGERIAN_CITIES,
  PHILIPPINE_CITIES,
  WEST_AFRICAN_AND_PHILIPPINE_SHARED_NAMES,
  WEST_AFRICAN_AND_PHILIPPINE_TOWNS,
} from './nigeria-ghana-philippines';

import {
  fromSouthernCaribbean,
  namedInSouthernCaribbean,
  NAMED_AFTER_SOUTHERN_CARIBBEAN,
  SOUTHERN_CARIBBEAN,
  SOUTHERN_CARIBBEAN_CITIES,
  SOUTHERN_CARIBBEAN_SHARED_NAMES,
  SOUTHERN_CARIBBEAN_TOWN_AND_REGION,
  SOUTHERN_CARIBBEAN_TOWNS,
  tidySouthernCaribbean,
} from './southern-caribbean';

const normalize = (text: string) =>
  text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[.,;:/|()[\]\-–—]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** Scripts written without spaces between words, matched inside the text. */
const UNSPACED = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}]/u;

/** Well-known cities of countries with a pack that regions alone don't name. */
const CITIES: Record<CountryCode, string[]> = {
  // Kenya's, Uganda's and Tanzania's: which count alone, and why (`east-africa.ts`).
  ...EAST_AFRICAN_CITIES,
  // Zambia's, Zimbabwe's, Malawi's and Mauritius' (`south-central-africa.ts`).
  ...SOUTH_CENTRAL_AFRICAN_CITIES,
  // Lesotho's, Eswatini's, South Sudan's and Sudan's (`lesotho-eswatini-sudans.ts`).
  ...LESOTHO_ESWATINI_SUDANS_CITIES,
  // Kuwait's, Bahrain's and Oman's (`kw-bh-om.ts`).
  ...KUWAITI_BAHRAINI_OMANI_CITIES,
  // The United Arab Emirates' and Qatar's (`ae-qa.ts`).
  ...EMIRATES_AND_QATAR_CITIES,
  // Saudi Arabia's and Yemen's (`sa-ye.ts`).
  ...SAUDI_AND_YEMENI_CITIES,
  // Iraq's and Syria's (`iq-sy.ts`).
  ...IRAQI_AND_SYRIAN_CITIES,
  // Jordan's, Palestine's and Lebanon's (`jo-ps-lb.ts`).
  ...JORDAN_PALESTINE_LEBANON_CITIES,
  // Morocco's, Algeria's and Tunisia's (`ma-dz-tn.ts`).
  ...MOROCCAN_ALGERIAN_TUNISIAN_CITIES,
  // Libya's, Mauritania's and Somalia's (`ly-mr-so.ts`).
  ...LIBYAN_MAURITANIAN_SOMALI_CITIES,
  // Liberia's, Sierra Leone's, The Gambia's and Malta's (`liberia-sierra-leone-gambia-malta.ts`).
  ...LIBERIAN_TO_MALTESE_CITIES,
  ...JAMAICAN_TO_GUYANESE_CITIES,
  // Trinidad and Tobago's, Barbados', Grenada's and Saint Vincent and the Grenadines' (`southern-caribbean.ts`).
  ...SOUTHERN_CARIBBEAN_CITIES,
  // Antigua and Barbuda's, Dominica's, Saint Kitts and Nevis's and Saint Lucia's.
  ...ANTIGUAN_TO_LUCIAN_CITIES,
  // Fiji's, Papua New Guinea's and the Solomon Islands'.
  ...FIJIAN_TO_SOLOMON_CITIES,
  // Samoa's, Tonga's, Tuvalu's and Kiribati's (`samoa-tonga-tuvalu-kiribati.ts`).
  ...SAMOAN_TO_KIRIBATI_CITIES,
  // Nauru's, the Marshall Islands', Micronesia's and Palau's (`nauru-marshall-micronesia-palau.ts`).
  ...NAURUAN_TO_PALAUAN_CITIES,
  AU: AUSTRALIAN_CITIES,
  NZ: NEW_ZEALAND_CITIES,
  GB: BRITISH_CITIES,
  IE: IRISH_CITIES,
  ZA: SOUTH_AFRICAN_CITIES,
  NA: NAMIBIAN_CITIES,
  BW: BOTSWANAN_CITIES,
  NG: NIGERIAN_CITIES,
  GH: GHANAIAN_CITIES,
  PH: PHILIPPINE_CITIES,
  IN: [
    'Bengaluru',
    'Bangalore',
    'Mumbai',
    'Pune',
    'Hyderabad',
    'Chennai',
    'Delhi',
    'Gurugram',
    'Gurgaon',
    'Noida',
    'Kolkata',
    'Ahmedabad',
    'Kochi',
    'Cochin',
    'Indore',
    'Jaipur',
    'Lucknow',
    'Kanpur',
    'Bhopal',
    'Nagpur',
    'Surat',
    'Vadodara',
    'Baroda',
    'Rajkot',
    'Coimbatore',
    'Madurai',
    'Thiruvananthapuram',
    'Trivandrum',
    'Visakhapatnam',
    'Vizag',
    'Vijayawada',
    'Patna',
    'Ranchi',
    'Chandigarh',
    'Mohali',
    'Ludhiana',
    'Amritsar',
    'Bhubaneswar',
    'Guwahati',
    'Mysuru',
    'Mysore',
    'Mangaluru',
    'Mangalore',
    'Hubballi',
    'Navi Mumbai',
    'Thane',
    'Nashik',
    'Aurangabad',
    'Raipur',
    'Dehradun',
    'Varanasi',
    'Agra',
    'Ghaziabad',
    'Faridabad',
    'Jodhpur',
    'Gwalior',
    'Jabalpur',
    'Kozhikode',
    'Thrissur',
    'Jalandhar',
    'Patiala',
    'Bathinda',
    'Hoshiarpur',
    'Pathankot',
    'Moga',
    'Firozpur',
    'Kapurthala',
  ],
  JP: [
    'Tokyo',
    'Osaka',
    'Yokohama',
    'Nagoya',
    'Sapporo',
    'Fukuoka',
    'Kyoto',
    // Mali has a région of the same name.
    'Nara',
    'Kobe',
    'Sendai',
    'Hiroshima',
    'Kawasaki',
    'Saitama',
    'Chiba',
    'Kitakyushu',
    'Niigata',
    'Okayama',
    'Kumamoto',
    'Shizuoka',
    'Naha',
    'Okinawa',
    '東京',
    '大阪',
    '横浜',
    '名古屋',
    '札幌',
    '福岡',
    '京都',
    '神戸',
    '仙台',
    '広島',
    '川崎',
    'さいたま',
    '千葉',
  ],
  BR: [
    'Guarulhos',
    'Duque de Caxias',
    'Nova Iguaçu',
    'Nova Iguacu',
    'São Gonçalo',
    'Sao Goncalo',
    'Osasco',
    'Santo André',
    'Santo Andre',
    'São Bernardo do Campo',
    'Sao Bernardo do Campo',
    'São José dos Campos',
    'Sao Jose dos Campos',
    'Jaboatão dos Guararapes',
    'Contagem',
    'Juiz de Fora',
    'Niterói',
    'Niteroi',
    'Belford Roxo',
    'Serra',
    'Caxias do Sul',
    'Feira de Santana',
    'Betim',
    'Anápolis',
    'Anapolis',
    'Aparecida de Goiânia',
    'Mauá',
    'Carapicuíba',
    'Diadema',
    'Piracicaba',
    'Bauru',
    'Jundiaí',
    'Jundiai',
    'São Vicente',
    'Montes Claros',
    'Canoas',
    'Pelotas',
    'Ananindeua',
    'Vila Velha',
    'Blumenau',
    'Cascavel',
    'Maringá',
    'Maringa',
    'Ponta Grossa',
    'Foz do Iguaçu',
    'Foz do Iguacu',
    'Santarém',
    'Santarem',
    'Marabá',
    'Maraba',
    'Macapá',
    'Macapa',
    'Rio Branco',
    'Porto Velho',
    'Porto Seguro',
    'Porto de Galinhas',
    'Porto Nacional',
    'Boa Vista',
    'Palmas',
    'Petrolina',
    'Campina Grande',
    'Caruaru',
    'Olinda',
    'Mossoró',
    'Imperatriz',
    'Vitória da Conquista',
    'Ilhéus',
    'Uberaba',
    'Ipatinga',
    'Governador Valadares',
    'Divinópolis',
    'Americana',
    'Limeira',
    'Taubaté',
    'Praia Grande',
    'Mogi das Cruzes',
    'Suzano',
    'Cotia',
    'Santana de Parnaíba',
    'Paulínia',
    'Paulinia',
    'Indaiatuba',
    'São José do Rio Preto',
    'Sao Jose do Rio Preto',
    'Marília',
    'Presidente Prudente',
    'Araraquara',
    'São Carlos',
    'Sao Carlos',
    'Rio Verde',
    'Dourados',
    'Chapecó',
    'Chapeco',
    'Itajaí',
    'Itajai',
    'Balneário Camboriú',
    'São José dos Pinhais',
    'Novo Hamburgo',
    'São Leopoldo',
    'Passo Fundo',
    'Santa Maria',
    'Gravataí',
    'Viamão',
    'Volta Redonda',
    'Petrópolis',
    'Petropolis',
    'Macaé',
    'Cabo Frio',
    'Campos dos Goytacazes',
    'São Paulo',
    'Sao Paulo',
    'Rio de Janeiro',
    'Brasília',
    'Brasilia',
    'Belo Horizonte',
    'Curitiba',
    'Porto Alegre',
    'Salvador',
    'Fortaleza',
    'Recife',
    'Belém',
    'Belem',
    'Manaus',
    'Goiânia',
    'Goiania',
    'Campinas',
    'Florianópolis',
    'Florianopolis',
    'Natal',
    'Vitória',
    'Barueri',
    'Santos',
    'Ribeirão Preto',
    'Joinville',
    'Londrina',
    'Uberlândia',
    'Sorocaba',
    'Campo Grande',
    'Cuiabá',
    'João Pessoa',
    'Maceió',
    'Teresina',
    'São Luís',
    'Aracaju',
    // Not Lima, Peru.
    'Nova Lima',
    'Lima Duarte',
  ],
  EG: [
    'Cairo',
    'Giza',
    'Maadi',
    'New Cairo',
    'Heliopolis',
    'Nasr City',
    '6th of October',
    'Sheikh Zayed',
    'Mansoura',
    'Tanta',
    'Port Said',
    'Suez',
    'Luxor',
    'Aswan',
    'Hurghada',
    'Sharm El Sheikh',
    'New Administrative Capital',
    'القاهرة',
    'الجيزة',
    'الإسكندرية',
    'الاسكندرية',
    'المنصورة',
    'طنطا',
    'بورسعيد',
    'السويس',
    'الأقصر',
    'أسوان',
    'الغردقة',
  ],
  ID: [
    'Jakarta',
    'Jakarta Selatan',
    'Jakarta Pusat',
    'Jakarta Barat',
    'Jakarta Utara',
    'Jakarta Timur',
    'Surabaya',
    'Bandung',
    'Medan',
    'Semarang',
    'Makassar',
    'Palembang',
    'Tangerang',
    'Bekasi',
    'Depok',
    'Bogor',
    'Yogyakarta',
    'Malang',
    'Denpasar',
    'Balikpapan',
    'Batam',
    'Pekanbaru',
    'Banjarmasin',
    'Manado',
    'Solo',
    'Surakarta',
    'Cikarang',
    'BSD',
  ],
  VN: [
    'Hà Nội',
    'Hanoi',
    'Ha Noi',
    'Hồ Chí Minh',
    'Ho Chi Minh',
    'Ho Chi Minh City',
    'TP.HCM',
    'TPHCM',
    'HCMC',
    'HCM',
    'Saigon',
    'Sài Gòn',
    'Đà Nẵng',
    'Da Nang',
    'Danang',
    'Hải Phòng',
    'Hai Phong',
    'Cần Thơ',
    'Can Tho',
    'Huế',
    'Nha Trang',
    'Biên Hòa',
    'Bien Hoa',
    'Vũng Tàu',
    'Vung Tau',
    'Bình Dương',
    'Binh Duong',
    'Đà Lạt',
    'Da Lat',
    'Hải Dương',
    'Quy Nhon',
  ],
  // Hyderabad is left out (India lists it): "Hyderabad, Sindh" is read by Sindh. Punjab: see SHARED_WITH_INDIA.
  PK: [
    'Karachi',
    'Lahore',
    'Islamabad',
    'Rawalpindi',
    'Faisalabad',
    'Peshawar',
    'Multan',
    'Quetta',
    'Sialkot',
    'Gujranwala',
    'Rahim Yar Khan',
    'Jhang',
    'Gujrat',
    'Sahiwal',
    'Kasur',
    'Okara',
    'Bahawalpur',
    'Sargodha',
    'Sukkur',
    'Larkana',
    'Sheikhupura',
    'Mardan',
    'Abbottabad',
    'Gilgit',
    'Muzaffarabad',
    'Sindh',
    'Khyber Pakhtunkhwa',
    'Balochistan',
    'Gilgit-Baltistan',
  ],
  CN: [
    'Beijing',
    'Shanghai',
    'Shenzhen',
    'Guangzhou',
    'Hangzhou',
    'Chengdu',
    'Wuhan',
    'Nanjing',
    'Suzhou',
    "Xi'an",
    'Xian',
    'Chongqing',
    'Tianjin',
    'Xiamen',
    'Qingdao',
    'Dalian',
    'Changsha',
    'Zhengzhou',
    'Jinan',
    'Hefei',
    'Dongguan',
    'Foshan',
    'Ningbo',
    'Kunming',
    'Fuzhou',
    'Shenyang',
    'Harbin',
    'Wuxi',
    'Zhuhai',
    'Zhongshan',
    'Nanchang',
    'Guiyang',
    'Taiyuan',
    'Shijiazhuang',
    'Changchun',
    'Nanning',
    'Urumqi',
    'Lanzhou',
    'Hohhot',
    'Yinchuan',
    'Xining',
    'Lhasa',
    'Haikou',
    'Sanya',
    'Huizhou',
    'Wenzhou',
    'Hebei',
    'Shanxi',
    'Liaoning',
    'Jilin',
    'Heilongjiang',
    'Jiangsu',
    'Zhejiang',
    'Anhui',
    'Fujian',
    'Jiangxi',
    'Shandong',
    'Henan',
    'Hubei',
    'Hunan',
    'Guangdong',
    'Hainan',
    'Sichuan',
    'Guizhou',
    'Yunnan',
    'Shaanxi',
    'Gansu',
    'Qinghai',
    'Guangxi',
    'Ningxia',
    'Xinjiang',
    'Tibet',
    'Xizang',
    '北京',
    '上海',
    '深圳',
    '广州',
    '杭州',
    '成都',
    '武汉',
    '南京',
    '苏州',
    '西安',
    '重庆',
    '天津',
    '厦门',
    '青岛',
    '大连',
    '长沙',
    '郑州',
    '济南',
    '合肥',
    '东莞',
    '佛山',
    '宁波',
    '昆明',
    '福州',
    '沈阳',
    '哈尔滨',
    '无锡',
    '珠海',
    '中山',
    '南昌',
    '贵阳',
    '太原',
    '石家庄',
    '长春',
    '南宁',
    '乌鲁木齐',
    '兰州',
    '呼和浩特',
    '银川',
    '西宁',
    '拉萨',
    '海口',
    '三亚',
    '惠州',
    '温州',
    '河北',
    '山西',
    '辽宁',
    '吉林',
    '黑龙江',
    '江苏',
    '浙江',
    '安徽',
    '福建',
    '江西',
    '山东',
    '河南',
    '湖北',
    '湖南',
    '广东',
    '海南',
    '四川',
    '贵州',
    '云南',
    '陕西',
    '甘肃',
    '青海',
    '广西',
    '宁夏',
    '新疆',
    '西藏',
  ],
  SG: [
    'Singapore',
    'Jurong',
    'Tampines',
    'Changi',
    'One-North',
    'Raffles Place',
    'Marina Bay',
    'Tanjong Pagar',
    'Punggol',
    'Sengkang',
    'Bishan',
    'Toa Payoh',
    'Ang Mo Kio',
    'Bukit Merah',
    'Bukit Batok',
    'Clementi',
    'Paya Lebar',
    'Kallang',
    'Pasir Ris',
    'Yishun',
    'Sembawang',
    'Novena',
    'Orchard Road',
    'Buona Vista',
    'Kent Ridge',
    'Tuas',
    'Bugis',
    'Serangoon',
    'Hougang',
    'Geylang',
    'Bedok',
  ],
  BD: [
    'Dhaka',
    'Chittagong',
    'Chattogram',
    'Khulna',
    'Rajshahi',
    'Sylhet',
    'Barisal',
    'Barishal',
    'Rangpur',
    'Mymensingh',
    'Gazipur',
    'Narayanganj',
    'Comilla',
    'Cumilla',
    'Bogra',
    'Bogura',
    'Savar',
    'Jessore',
    'Jashore',
    'Dinajpur',
    "Cox's Bazar",
  ],
  // Bare "St. Petersburg" is left out on purpose: it is also a city in Florida.
  RU: [
    'Moscow',
    'Москва',
    'Санкт-Петербург',
    'Novosibirsk',
    'Новосибирск',
    'Yekaterinburg',
    'Ekaterinburg',
    'Екатеринбург',
    'Kazan',
    'Казань',
    'Nizhny Novgorod',
    'Нижний Новгород',
    'Chelyabinsk',
    'Челябинск',
    'Samara',
    'Самара',
    'Omsk',
    'Омск',
    'Rostov-on-Don',
    'Ростов-на-Дону',
    'Ufa',
    'Уфа',
    'Krasnoyarsk',
    'Красноярск',
    'Voronezh',
    'Воронеж',
    'Perm',
    'Пермь',
    'Volgograd',
    'Волгоград',
    'Krasnodar',
    'Краснодар',
    'Vladivostok',
    'Владивосток',
    'Innopolis',
    'Иннополис',
  ],
  BY: [
    'Minsk',
    'Минск',
    'Gomel',
    'Гомель',
    'Брест',
    'Grodno',
    'Гродно',
    'Vitebsk',
    'Витебск',
    'Mogilev',
    'Могилёв',
    'Могилев',
  ],
  KZ: [
    'Almaty',
    'Алматы',
    'Astana',
    'Астана',
    'Nur-Sultan',
    'Нур-Султан',
    'Shymkent',
    'Шымкент',
    'Karaganda',
    'Караганда',
    'Aktobe',
    'Актобе',
    'Atyrau',
    'Атырау',
  ],
  KG: ['Bishkek', 'Бишкек', 'Osh', 'Ош'],
  // Bare "Hanover" is left out on purpose (Hanover, NH and PA). "Freiburg" is Germany's: a Swiss
  // site's own use of it for Fribourg is in SHARED_NAMES. Bare "Luxembourg" is the country.
  DE: [
    // Munich in Italian.
    'Monaco di Baviera',
    'Berlin',
    'Hamburg',
    'Bremen',
    'München',
    'Muenchen',
    'Munchen',
    'Munich',
    'Köln',
    'Koeln',
    'Cologne',
    'Frankfurt',
    'Stuttgart',
    'Düsseldorf',
    'Duesseldorf',
    'Dusseldorf',
    'Dortmund',
    'Essen',
    'Leipzig',
    'Dresden',
    'Hannover',
    'Nürnberg',
    'Nuernberg',
    'Nuremberg',
    'Duisburg',
    'Bochum',
    'Wuppertal',
    'Bielefeld',
    'Bonn',
    'Münster',
    'Karlsruhe',
    'Mannheim',
    'Augsburg',
    'Wiesbaden',
    'Gelsenkirchen',
    'Mönchengladbach',
    'Braunschweig',
    'Chemnitz',
    'Kiel',
    'Aachen',
    'Halle',
    'Magdeburg',
    'Freiburg',
    'Krefeld',
    'Lübeck',
    'Mainz',
    'Erfurt',
    'Rostock',
    'Kassel',
    'Saarbrücken',
    'Potsdam',
    'Heidelberg',
    'Darmstadt',
    'Walldorf',
    'Ingolstadt',
    'Wolfsburg',
    'Regensburg',
    'Würzburg',
    'Ulm',
    'Jena',
    'Erlangen',
    'Göttingen',
    'Trier',
    'Bayern',
    'Bavaria',
    'Baden-Württemberg',
    'Nordrhein-Westfalen',
    'Hessen',
    'Niedersachsen',
    'Sachsen',
    'Thüringen',
    'Brandenburg',
    'Schleswig-Holstein',
    'Rheinland-Pfalz',
    'Saarland',
    'Mecklenburg-Vorpommern',
    'Sachsen-Anhalt',
  ],
  AT: [
    'Wien',
    'Vienna',
    'Graz',
    'Linz',
    'Salzburg',
    'Innsbruck',
    'Klagenfurt',
    'Villach',
    'Wels',
    'St. Pölten',
    'Sankt Pölten',
    'Dornbirn',
    'Bregenz',
    'Eisenstadt',
    'Steyr',
    'Niederösterreich',
    'Oberösterreich',
    'Steiermark',
    'Kärnten',
    'Vorarlberg',
    'Burgenland',
  ],
  CH: [
    'Zürich',
    'Zurich',
    'Zuerich',
    'Genève',
    'Geneve',
    'Geneva',
    'Genf',
    'Basel',
    'Bâle',
    'Bern',
    'Berne',
    'Lausanne',
    'Winterthur',
    'Luzern',
    'Lucerne',
    'St. Gallen',
    'Sankt Gallen',
    'Lugano',
    'Biel',
    'Bienne',
    'Thun',
    'Fribourg',
    'Schaffhausen',
    'Chur',
    'Neuchâtel',
    'Neuchatel',
    'Sion',
    'Zug',
    'Baar',
    'Aarau',
    'Baden',
    'Bellinzona',
  ],
  LI: ['Vaduz', 'Schaan', 'Triesen', 'Balzers', 'Eschen', 'Mauren', 'Triesenberg'],
  LU: [
    'Luxembourg City',
    'Luxembourg-Ville',
    'Luxemburg-Stadt',
    'Esch-sur-Alzette',
    'Esch-Alzette',
    'Differdange',
    'Dudelange',
    'Belval',

    'Bertrange',
    'Strassen',
    'Leudelange',
    'Howald',
    'Capellen',
    'Grevenmacher',
    'Mersch',
    'Echternach',
    'Wiltz',
  ],
  BE: [
    'Bruxelles',
    'Brussel',
    'Brussels',
    'Brüssel',
    'Antwerpen',
    'Antwerp',
    'Anvers',
    'Gent',
    'Ghent',
    'Gand',
    'Charleroi',
    'Liège',
    'Liege',
    'Luik',
    'Lüttich',
    'Brugge',
    'Bruges',
    'Namur',
    'Namen',
    'Leuven',
    'Louvain',
    'Mons',

    'Mechelen',
    'Malines',
    'Aalst',
    'Hasselt',
    'Kortrijk',
    'Courtrai',
    'Oostende',
    'Ostend',
    'Sint-Niklaas',
    'Genk',
    'Roeselare',
    'Tournai',
    'Verviers',
    'Wavre',

    'Zaventem',
    'Diegem',
    'Machelen',
    'Arlon',
    'Aarlen',
    'Vlaanderen',
    'Flanders',
    'Wallonie',
    'Wallonia',
    'Vlaams-Brabant',
    'Brabant wallon',
    'Oost-Vlaanderen',
    'West-Vlaanderen',
    'Hainaut',
    'Henegouwen',
  ],
  // The Netherlands has no pack: a known country, so a form is read as one, not as another's.
  NL: [
    'Amsterdam',
    'Rotterdam',
    'Utrecht',
    'Eindhoven',
    'The Hague',
    'Den Haag',
    "'s-Gravenhage",
    'Groningen',
    'Tilburg',
    'Almere',
    'Breda',
    'Nijmegen',
    'Delft',
    'Leiden',
    'Haarlem',
    'Maastricht',
    'Arnhem',
    'Enschede',
    'Amersfoort',
    'Zwolle',
    'Apeldoorn',
    'Noord-Holland',
    'Zuid-Holland',
    'Noord-Brabant',
    'Gelderland',
    'Overijssel',
    'Friesland',
    'Drenthe',
    'Zeeland',
    'Flevoland',
  ],
  // The countries where Portuguese is official, and Equatorial Guinea. "Beira" is Mozambique's
  // city only as the whole location (WHOLE_LOCATION_ONLY) or beside Sofala or the country's name;
  // Portugal's old provinces ("Beira Interior") are longer names, read first. Names shared with
  // other places ("Santiago", "Gaza", the islands "Sal" and "Fogo", "Bata") are AMBIGUOUS_PLACES.
  PT: [
    'Lisboa',
    'Lisbon',
    'Porto',
    'Oporto',
    'Porto Santo',
    'Praia da Rocha',
    'Praia da Vitória',
    'Praia da Luz',
    'Praia do Carvoeiro',
    'Praia de Mira',
    'Braga',
    'Coimbra',
    'Faro',
    'Aveiro',
    'Setúbal',
    'Setubal',
    'Évora',
    'Evora',
    'Leiria',
    'Guimarães',
    'Guimaraes',
    'Vila Nova de Gaia',
    'Matosinhos',
    'Amadora',
    'Sintra',
    'Cascais',
    'Oeiras',
    'Almada',
    'Funchal',
    'Madeira',
    'Ponta Delgada',
    'Angra do Heroísmo',
    'Angra do Heroismo',
    'Açores',
    'Acores',
    'Azores',
    'Algarve',
    'Beira Alta',
    'Beira Baixa',
    'Beira Interior',
    'Beira Litoral',
    // Not Lima, Peru.
    'Ponte de Lima',
  ],
  AO: ['Luanda', 'Huambo', 'Benguela', 'Lobito', 'Lubango', 'Cabinda', 'Malanje', 'Soyo'],
  MZ: ['Maputo', 'Matola', 'Beira', 'Nampula', 'Quelimane', 'Chimoio', 'Nacala', 'Lichinga'],
  CV: ['Praia', 'Mindelo', 'Espargos', 'Assomada'],
  GW: ['Bissau', 'Bafatá', 'Bafata', 'Gabú', 'Gabu'],
  ST: ['São Tomé', 'Sao Tome'],
  TL: ['Dili', 'Díli', 'Baucau', 'Maliana'],
  GQ: ['Malabo', 'Ebebiyín', 'Ebebiyin', 'Mongomo'],
  // Argentina and Chile. Names other countries use as much ("Córdoba", "Santa Fe", "San Juan",
  // "Concepción", "Santiago") are AMBIGUOUS_PLACES or left out ("Los Ángeles", "Paraná").
  AR: [
    'CABA',
    'Capital Federal',
    'Gran Buenos Aires',
    'Autonomous City of Buenos Aires',
    'Rosario',
    'La Plata',
    'Mar del Plata',
    'Bahía Blanca',
    'Bahia Blanca',
    'San Miguel de Tucumán',
    'Tucuman',
    'Neuquen',
    'Bariloche',
    'San Carlos de Bariloche',
    'Comodoro Rivadavia',
    'Ushuaia',
    'Quilmes',
    'Avellaneda',
    'Lomas de Zamora',
    'San Salvador de Jujuy',
    // Not Uruguay.
    'Concepción del Uruguay',
    'Concepcion del Uruguay',
  ],
  CL: [
    'Viña del Mar',
    'Vina del Mar',
    'Temuco',
    'Iquique',
    'Puerto Montt',
    'Rancagua',
    'La Serena',
    'Chillán',
    'Chillan',
    'Talca',
    'Talcahuano',
    'Calama',
    'Copiapó',
    'Copiapo',
    'Osorno',
    'Valdivia',
    'Punta Arenas',
    'Coyhaique',
    'Arica',
    'Curicó',
    'Quilpué',
    'Quilicura',
    'Pudahuel',
    'Huechuraba',
    'Las Condes',
    'Vitacura',
    'Ñuñoa',
    'Bío Bío',
    'Bio Bio',
    'Santiago Centro',
  ],
  // Left out, since other countries have them too: Cartagena (Spain), Armenia, Florencia, Palmira.
  // After a comma and the code ("Cartagena, CO") they are in PLACES.
  CO: [
    'Bogotá',
    'Bogota',
    'Medellín',
    'Medellin',
    'Cali',
    'Barranquilla',
    'Cartagena de Indias',
    'Bucaramanga',
    'Floridablanca',
    'Cúcuta',
    'Cucuta',
    'Pereira',
    'Dosquebradas',
    'Manizales',
    'Ibagué',
    'Ibague',
    'Villavicencio',
    'Santa Marta',
    'San Juan de Pasto',
    'Neiva',
    'Montería',
    'Monteria',
    'Valledupar',
    'Popayán',
    'Popayan',
    'Sincelejo',
    'Riohacha',
    'Tunja',
    'Quibdó',
    'Quibdo',
    'Envigado',
    'Itagüí',
    'Itagui',
    'Soacha',
    'Zipaquirá',
    'Zipaquira',
    'Barrancabermeja',
    'Boyaca',
    'Quindio',
  ],
  // Left out: Trujillo (Spain, Venezuela, Honduras), San Isidro and Miraflores. The departments,
  // Lima and Cusco among them, come from the address data.
  PE: [
    'Chiclayo',
    'Chimbote',
    'Huancayo',
    'Iquitos',
    'Juliaca',
    'Pucallpa',
    'Sullana',
    'Tarapoto',
    'Huaraz',
    'Moyobamba',
    // Not Uruguay's Maldonado.
    'Puerto Maldonado',
  ],
  // Ecuador and Uruguay. Their provinces and departments come from the address data. Left out, since
  // other countries use them as much: Durán, Milagro, Salinas, Tena; Las Piedras, Minas, Mercedes.
  EC: [
    'Quito',
    'Guayaquil',
    'Ambato',
    'Machala',
    'Portoviejo',
    'Riobamba',
    'Latacunga',
    'Babahoyo',
    'Samborondón',
    'Samborondon',
    'Sangolquí',
    'Sangolqui',
    'Otavalo',
    'Tulcán',
    'Manabi',
    'Galapagos',
  ],
  UY: [
    'Punta del Este',
    'Ciudad de la Costa',
    'Colonia del Sacramento',
    'Fray Bentos',
    'San José de Mayo',
    'San Jose de Mayo',
    'Piriápolis',
    'Paysandu',
    'Tacuarembo',
  ],
  // Left out: Santa Rosa, San Marcos, Jalapa and El Progreso (AMBIGUOUS_PLACES), Villa Nueva and
  // Coatepeque. The other departments come from the address data.
  GT: [
    'Guatemala City',
    'Ciudad de Guatemala',
    'Mixco',
    'Villa Canales',
    'Santa Catarina Pinula',
    'Fraijanes',
    'San Miguel Petapa',
    'Amatitlán',
    'Amatitlan',
    'Chinautla',
    'San Juan Sacatepéquez',
    'San Juan Sacatepequez',
    'Antigua Guatemala',
    'Cobán',
    'Coban',
    'Puerto Barrios',
    'Mazatenango',
    'Santa Lucía Cotzumalguapa',
  ],
  // Left out: San José, Cartago, Limón and Guadalupe (AMBIGUOUS_PLACES), and names that are also a
  // country or a place elsewhere (Liberia, Grecia, Moravia, Santa Ana, Desamparados, San Pedro).
  CR: [
    'San José de Costa Rica',
    'San Jose de Costa Rica',
    'Escazú',
    'Escazu',
    'Curridabat',
    'Tibás',
    'Tibas',
    'Goicoechea',
    'Montes de Oca',
    'Pérez Zeledón',
    'Perez Zeledon',
    'Pavas',
    'La Uruca',
    'Rohrmoser',
    'Sabana Norte',
    'Sabana Sur',
    'Puerto Limón',
    'Puerto Limon',
    'Ciudad Quesada',
    'Nicoya',
    'Quepos',
    'Turrialba',
  ],
  // The two Congos. Their provinces and départements come from `FORM_OVERRIDES`; Équateur (also Ecuador in
  // French), Tanganyika (a lake), Pool, Cuvette, Plateaux and Sangha are AMBIGUOUS_PLACES. Left out: Beni
  // (Bolivia's), Boma and Moanda (Gabon's), and Kinshasa's communes that are places elsewhere (Gombe in
  // Nigeria, Maluku in Indonesia, Masina, Lemba).
  CD: [
    'Lubumbashi',
    'Goma',
    'Bukavu',
    'Kisangani',
    'Mbuji-Mayi',
    'Mbujimayi',
    'Kananga',
    'Likasi',
    'Kolwezi',
    'Matadi',
    'Uvira',
    'Butembo',
    'Bunia',
    'Kikwit',
    'Mbandaka',
    'Kalemie',
    'Kindu',
    'Isiro',
    'Tshikapa',
    'Bandundu',
    'Gemena',
    'Gbadolite',
    'Kasumbalesa',
    'Kipushi',
    'Fungurume',
    'Muanda',
    'Mwene-Ditu',
    'Bas-Congo',
    'Katanga',
    'Upper Katanga',
    'Kongo Central',
    'Limete',
    'Ngaliema',
    'Bandalungwa',
    'Kintambo',
    'Lingwala',
    'Barumbu',
    'Kimbanseke',
    'Mont-Ngafula',
  ],
  CG: [
    'Dolisie',
    'Nkayi',
    'Ouesso',
    'Owando',
    'Impfondo',
    'Sibiti',
    'Madingou',
    'Djambala',
    'Gamboma',
    'Kinkala',
    'Makoua',
    'Mossendjo',
    'Pointe Noire',
    'Poto-Poto',
    'Bacongo',
    'Moungali',
    'Ouenzé',
    'Ouenze',
    'Talangaï',
    'Talangai',
    'Mfilou',
    'Makélékélé',
    'Makelekele',
    'Loandjili',
    'Tié-Tié',
  ],
  // Ivory Coast and Senegal. Saint-Louis, Matam, Touba and "San Pedro" without its accent are
  // AMBIGUOUS_PLACES. Left out: Man and Divo (words), Plateau (also Montréal's, and a state of Nigeria)
  // and Koumassi (Ghana's Kumasi in French). Senegal's régions come from `FORM_OVERRIDES.SN`.
  CI: [
    'Abidjan',
    'Yamoussoukro',
    'Bouaké',
    'Bouake',
    'Daloa',
    'Korhogo',
    'Gagnoa',
    'Abengourou',
    'Bondoukou',
    'Odienné',
    'Odienne',
    'Séguéla',
    'Duékoué',
    'Duekoue',
    'Bouaflé',
    'Agboville',
    'Adzopé',
    'Aboisso',
    'Dabou',
    'Soubré',
    'Ferkessédougou',
    'Ferkessedougou',
    'Grand-Bassam',
    'Bingerville',
    'Anyama',
    'Abobo',
    'Adjamé',
    'Attécoubé',
    'Cocody',
    'Marcory',
    'Port-Bouët',
    'Port-Bouet',
    'San-Pédro',
    'Treichville',
    'Yopougon',
  ],
  SN: [
    'Pikine',
    'Guédiawaye',
    'Guediawaye',
    'Rufisque',
    'Diamniadio',
    'Thies',
    'Mbour',
    "M'bour",
    'Tivaouane',
    'Mbacké',
    'Saly Portudal',
    'Richard-Toll',
    'Kedougou',
    'Sedhiou',
    'Les Almadies',
    'Ouakam',
  ],
  // Cameroon and Gabon. Left to PLACES, since they are words or other countries' places too: Limbé
  // (Haiti), Limbe (Malawi), Guider, Banyo and Moanda (the DR Congo). Bali and Mora are left out.
  // Cameroon's régions aren't read as places by themselves (`REGIONS_ONLY_WITH_COUNTRY`).
  CM: [
    'Douala',
    'Yaoundé',
    'Yaounde',
    'Garoua',
    'Bamenda',
    'Bafoussam',
    'Maroua',
    'Nkongsamba',
    'Ngaoundéré',
    'Ngaoundere',
    'Bertoua',
    'Loum',
    'Kumba',
    'Edéa',
    'Edea',
    'Kumbo',
    'Foumban',
    'Foumbot',
    'Mbouda',
    'Dschang',
    'Ebolowa',
    'Kousséri',
    'Kousseri',
    'Meiganga',
    'Yagoua',
    'Mbalmayo',
    'Bafang',
    'Bafia',
    'Kribi',
    'Buea',
    'Buéa',
    'Sangmélima',
    'Sangmelima',
    'Bangangté',
    'Bangangte',
    'Batouri',
    'Adamaoua',
    'Extrême-Nord',
  ],
  GA: [
    'Libreville',
    'Port-Gentil',
    'Franceville',
    'Oyem',
    'Mouila',
    'Lambaréné',
    'Lambarene',
    'Tchibanga',
    'Koulamoutou',
    'Makokou',
    'Bitam',
    'Mounana',
    'Ntoum',
    'Lastourville',
    'Okondja',
    'Owendo',
    'Akanda',
  ],
  // Niger and Chad, whose régions and provinces come from `FORM_OVERRIDES`. Chad's Lac, Sila, Salamat and
  // Batha are AMBIGUOUS_PLACES; short names other countries share (Mao, Bol, Pala, Gaya) are in PLACES.
  NE: [
    'Niamey',
    'Arlit',
    'Dogondoutchi',
    "Birni N'Konni",
    'Birni N’Konni',
    'Tessaoua',
    'Magaria',
    'Mirriah',
    'Madaoua',
    'Abalak',
    "N'Guigmi",
    'N’Guigmi',
    'Filingué',
    'Ouallam',
    'Ayorou',
    'Bilma',
    'نيامي',
  ],
  // Djibouti and the Comoros. The country's own name is also its capital's; short names others share are
  // in PLACES.
  DJ: [
    'Djibouti-ville',
    'Balbala',
    'Ali Sabieh',
    'Ali-Sabieh',
    'Dikhil',
    'Tadjourah',
    'Obock',
    'Holhol',
    'Holl-Holl',
    'Damerjog',
    'Doraleh',
    'Yoboki',
    'علي صبيح',
    'أوبوك',
    'بلبالا',
  ],
  KM: [
    'Moroni',
    'Grande Comore',
    'Ngazidja',
    'Anjouan',
    'Ndzuwani',
    'Mohéli',
    'Moheli',
    'Mutsamudu',
    'Moutsamoudou',
    'Fomboni',
    'Mitsamiouli',
    'Foumbouni',
    'Itsandra',
    'Ntsoudjini',
    'Nioumachoua',
    'موروني',
    'القمر الكبرى',
    'أنجوان',
    'موهيلي',
  ],
  TD: [
    "N'Djamena",
    'Ndjamena',
    'Ndjaména',
    'N Djamena',
    'Moundou',
    'Abéché',
    'Abeche',
    'Sarh',
    'Koumra',
    'Bongor',
    'Faya-Largeau',
    'Faya Largeau',
    'Moussoro',
    'Massenya',
    'Amdjarass',
    'Massakory',
    'Am Timan',
    'Am-Timan',
    'Goz Beïda',
    'Goz Beida',
    'Goz-Beïda',
    'Bardaï',
    'Biltine',
    'أنجمينا',
    'انجمينا',
    'نجامينا',
    'موندو',
    'مندو',
    'أبشي',
    'ابشي',
    'أبشة',
    'بنقور',
    'بونقور',
  ],
  // Mali and Burkina Faso, whose régions come from `FORM_OVERRIDES`. Gao, Kita, Nioro, San and some of
  // Burkina's régions are AMBIGUOUS_PLACES. Left out: Kati, Kaya, Dori, Manga, Yako, Léo and Pô (given
  // names, words, or other countries' places), and Plateau-Central (Haiti's and France's too).
  ML: [
    'Bamako',
    'Ségou',
    'Segou',
    'Timbuktu',
    'Tombouctou',
    'Koulikoro',
    'Sikasso',
    'Kayes',
    'Mopti',
    'Koutiala',
    'Bougouni',
    'Bandiagara',
    'Douentza',
    'Kidal',
    'Taoudénit',
    'Taoudenni',
    'Niono',
    'Yanfolila',
    'Loulo',
    'Badalabougou',
    'Hamdallaye ACI 2000',
    'ACI 2000',
    'Nioro du Sahel',
  ],
  BF: [
    'Ouagadougou',
    'Ouaga',
    'Bobo-Dioulasso',
    'Koudougou',
    'Ouahigouya',
    'Banfora',
    'Dédougou',
    'Dedougou',
    "Fada N'Gourma",
    'Fada N’Gourma',
    'Fada Ngourma',
    'Tenkodogo',
    'Houndé',
    'Gaoua',
    'Koupéla',
    'Ziniaré',
    'Djibo',
    'Pouytenga',
    'Diapaga',
    'Orodara',
    'Niangoloko',
    'Tougan',
    'Kongoussi',
    'Kombissiri',
    'Zorgho',
    'Boulsa',
    'Bogandé',
    'Gorom-Gorom',
    'Essakane',
    'Ouaga 2000',
    'Hauts-Bassins',
    'Boucle du Mouhoun',
  ],
  // Benin and Togo, with those of their regions no other place shares (`REGIONS_ONLY_WITH_COUNTRY`).
  // Porto-Novo is a town of Cape Verde too, Kandi one of India and Kara a sea, a name and a river
  // (`PLACES`).
  BJ: [
    'Cotonou',
    'Abomey-Calavi',
    'Abomey',
    'Parakou',
    'Bohicon',
    'Natitingou',
    'Djougou',
    'Lokossa',
    'Ouidah',
    'Malanville',
    'Godomey',
    'Sèmè-Kpodji',
    'Seme-Kpodji',
    'Sèmè-Podji',
    'Dassa-Zoumè',
    'Dassa-Zoumé',
    'Savalou',
    'Aplahoué',
    'Glo-Djigbé',
    'Glo-Djigbe',
    'Banikoara',
    'Tanguiéta',
    'Grand-Popo',
    'Tchaourou',
    'Akpakpa',
    'Fidjrossè',
    'Alibori',
    'Atacora',
    'Borgou',
    'Couffo',
    'Ouémé',
  ],
  TG: [
    'Lomé',
    'Lome',
    'Sokodé',
    'Sokode',
    'Kpalimé',
    'Kpalime',
    'Atakpamé',
    'Atakpame',
    'Dapaong',
    'Tsévié',
    'Tsevie',
    'Aného',
    'Aneho',
    'Notsé',
    'Tabligbo',
    'Sotouboua',
    'Niamtougou',
    'Sansanné-Mango',
    'Bafilo',
    'Blitta',
    'Agoè-Nyivé',
    'Agoe-Nyive',
    'Adétikopé',
    'Adidogomé',
  ],
  // Madagascar, Seychelles and Vanuatu. Left out, since they are also words, names or other countries'
  // places (`PLACES`): Tana, Diana, Sofia, Sava, Sainte-Marie; Victoria, Mahe (in India), La Digue (a dike), Beau Vallon,
  // Takamaka; Santo, Tanna, Pentecost, Epi, Sola, Torba, Vila.
  MG: [
    'Antananarivo',
    'Tananarive',
    'Toamasina',
    'Tamatave',
    'Mahajanga',
    'Majunga',
    'Fianarantsoa',
    'Antsiranana',
    'Diego-Suarez',
    'Diégo-Suarez',
    'Toliara',
    'Toliary',
    'Tuléar',
    'Tulear',
    'Antsirabe',
    'Nosy Be',
    'Nosy Bé',
    'Nosybe',
    'Nosy Boraha',
    'Sambava',
    'Antalaha',
    'Vohémar',
    'Vohemar',
    'Morondava',
    'Manakara',
    'Mananjary',
    'Farafangana',
    'Ambositra',
    'Ambatondrazaka',
    'Moramanga',
    'Ambanja',
    'Ambilobe',
    'Tolagnaro',
    'Tôlanaro',
    'Taolagnaro',
    'Fort-Dauphin',
    'Ihosy',
    'Maintirano',
    'Miarinarivo',
    'Tsiroanomandidy',
    'Maevatanana',
    'Antsohihy',
    'Arivonimamo',
    'Ambohidratrimo',
    'Ambatolampy',
    'Fenoarivo Atsinanana',
    'Fénérive-Est',
    'Maroantsetra',
    'Ambovombe',
    'Betioky',
    'Ivato',
    'Ankorondrano',
    'Andraharo',
    'Alaotra-Mangoro',
    'Ambatosoa',
    "Amoron'i Mania",
    'Analamanga',
    'Analanjirofo',
    'Atsimo-Andrefana',
    'Atsimo-Atsinanana',
    'Atsinanana',
    'Betsiboka',
    'Boeny',
    'Bongolava',
    'Fitovinany',
    'Haute Matsiatra',
    'Ihorombe',
    'Itasy',
    'Vakinankaratra',
    'Vatovavy',
  ],
  SC: [
    'Mahé',
    'Praslin',
    'Anse Royale',
    'Anse Boileau',
    'Anse aux Pins',
    'Anse Etoile',
    'Anse Étoile',
    'Baie Lazare',
    'Baie Sainte Anne',
    'Baie Ste Anne',
    'Port Glaud',
    'Roche Caïman',
    'Roche Caiman',
    'Mont Buxton',
    'Pointe La Rue',
    'Pointe Larue',
  ],
  VU: [
    'Port Vila',
    'Port-Vila',
    'Portvila',
    'Luganville',
    'Efate',
    'Éfaté',
    'Malakula',
    'Malekula',
    'Mallicolo',
    'Ambae',
    'Ambrym',
    'Erromango',
    'Lenakel',
    'Lakatoro',
    'Norsup',
    'Isangel',
    'Saratamata',
    'Shefa',
    'Tafea',
    'Malampa',
    'Penama',
    'Sanma',
  ],
  // Guinea and the Central African Republic, whose régions and préfectures come from `FORM_OVERRIDES`.
  // Left out, since they are also words, names or other countries' places (`PLACES`): Mali, Matam, Fria,
  // Pita, Lola, Boffa, Labe, Boke, Timbo; Bimbo, Carnot, Bria, Nola, Obo, Damara, Ippy.
  GN: [
    'Nzerekore',
    "N'Zerekore",
    'N’Zerekore',
    'Kissidougou',
    'Guéckédou',
    'Gueckedou',
    'Guékédou',
    'Macenta',
    'Kouroussa',
    'Mandiana',
    'Kérouané',
    'Kerouane',
    'Dinguiraye',
    'Dabola',
    'Dalaba',
    'Télimélé',
    'Telimele',
    'Coyah',
    'Dubréka',
    'Dubreka',
    'Forécariah',
    'Forecariah',
    'Gaoual',
    'Koundara',
    'Lélouma',
    'Tougué',
    'Koubia',
    'Yomou',
    'Kamsar',
    'Sangarédi',
    'Sangaredi',
    'Simandou',
    'Kaloum',
    'Dixinn',
    'Ratoma',
    'Matoto',
    'Lambanyi',
    'Sonfonia',
    'Gbessia',
    'Tombolia',
  ],
  CF: [
    'Berbérati',
    'Berberati',
    'Bambari',
    'Bangassou',
    'Bossangoa',
    'Bozoum',
    'Bouar',
    'Kaga-Bandoro',
    'Mbaïki',
    'Mbaiki',
    "M'Baïki",
    'M’Baïki',
    'Bégoua',
    'Birao',
    'Ndélé',
    'Paoua',
    'Batangafo',
    'Bocaranga',
    'Zemio',
    'Mobaye',
    'Alindao',
    'Grimari',
    'Sibut',
  ],
  // Burundi and Rwanda. Nyanza, Muhanga and Gisagara are places of both, Matongo is also a quarter of
  // Brussels, Burunga a town of Panama, Kibuye a quarter of Kampala and Ngoma a drum and other places
  // (`PLACES`). Left out, since both have them: Bugarama, Kabarore, Gisozi.
  BI: [
    ...[
      'Bujumbura',
      'Bujumbura Mairie',
      'Bujumbura Rural',
      'Gitega',
      'Ngozi',
      'Rumonge',
      'Kayanza',
    ],
    ...['Muyinga', 'Kirundo', 'Ruyigi', 'Makamba', 'Bururi', 'Cibitoke', 'Bubanza', 'Cankuzo'],
    ...['Karusi', 'Karuzi', 'Muramvya', 'Mwaro', 'Rutana', 'Musongati', 'Ntahangwa', 'Mukaza'],
    ...['Rohero', 'Ngagara', 'Kinindo', 'Bukinanyana', 'Butihinda'],
  ],
  RW: [
    ...['Kigali', 'Kigali City', 'Musanze', 'Ruhengeri', 'Rubavu', 'Gisenyi', 'Huye', 'Butare'],
    ...[
      'Rusizi',
      'Cyangugu',
      'Karongi',
      'Gitarama',
      'Rwamagana',
      'Nyagatare',
      'Kayonza',
      'Kibungo',
    ],
    ...['Byumba', 'Gicumbi', 'Bugesera', 'Nyamata', 'Kirehe', 'Gatsibo', 'Rulindo', 'Gakenke'],
    ...['Burera', 'Kamonyi', 'Ruhango', 'Nyamagabe', 'Gikongoro', 'Nyaruguru', 'Nyabihu'],
    ...['Ngororero', 'Nyamasheke', 'Rutsiro', 'Gasabo', 'Kicukiro', 'Nyarugenge', 'Kacyiru'],
    ...['Kimihurura', 'Nyarutarama'],
  ],
  // El Salvador and Honduras. San Salvador, Santa Ana, San Miguel, La Unión, Colón, Cortés and others
  // are AMBIGUOUS_PLACES. Left out, since other countries have them too: Quezaltepeque, San Marcos;
  // El Progreso, Villanueva, Trujillo, San Lorenzo, Tela (a Spanish word). "San Francisco Morazán"
  // is a Salvadoran town, not Honduras's department.
  SV: [
    'San Salvador Centro',
    'San Salvador Este',
    'San Salvador Oeste',
    'San Salvador Norte',
    'San Salvador Sur',
    'Gran San Salvador',
    'Ciudad de San Salvador',
    'Colonia Escalón',
    'Santa Tecla',
    'Antiguo Cuscatlán',
    'Antiguo Cuscatlan',
    'Nuevo Cuscatlán',
    'Soyapango',
    'Mejicanos',
    'Apopa',
    'Ilopango',
    'Ciudad Delgado',
    'Cuscatancingo',
    'Ayutuxtepeque',
    'Tonacatepeque',
    'Panchimalco',
    'Santiago Texacuangos',
    'Santiago Nonualco',
    'Zacatecoluca',
    'Olocuilta',
    'Cojutepeque',
    'Sensuntepeque',
    'Chalchuapa',
    'Metapán',
    'Metapan',
    'Acajutla',
    'Izalco',
    'San Juan Opico',
    'Ciudad Arce',
    'Lourdes Colón',
    'Jiquilisco',
    'San Francisco Gotera',
    'San Francisco Morazán',
  ],
  HN: [
    'Tegucigalpa',
    'Comayagüela',
    'Comayaguela',
    'San Pedro Sula',
    'Choloma',
    'La Ceiba',
    'Puerto Cortés',
    'Puerto Cortes',
    'La Lima',
    'Danlí',
    'Danli',
    'Siguatepeque',
    'Juticalpa',
    'Catacamas',
    'Tocoa',
    'Santa Rosa de Copán',
    'Santa Rosa de Copan',
    'Copán Ruinas',
    'Santa Cruz de Yojoa',
    'Nacaome',
    'Roatán',
    'Roatan',
    'Francisco Morazan',
    'Copan',
    'Intibuca',
    'Islas de la Bahia',
  ],
  // France and Monaco. Left out, since other places have the names too: Brest (Belarus), "Orleans"
  // without its accent (New Orleans), Valence, Vienne, Laval (Québec), Saint-Denis (La Réunion's
  // too), Saint-Pierre, Moselle, Bayonne (New Jersey), Fontvieille (Monaco's quarter and a village of
  // Provence). "Nice", "Tours" and "Pau" count only as the whole location (WHOLE_LOCATION_ONLY) or
  // beside France or a place of it. The overseas departments are countries of their own in the
  // address data.
  FR: [
    'Paris',
    'Marseille',
    'Lyon',
    'Toulouse',
    'Nice',
    'Nantes',
    'Montpellier',
    'Strasbourg',
    'Bordeaux',
    'Lille',
    'Rennes',
    'Reims',
    'Toulon',
    'Saint-Étienne',
    'Saint-Etienne',
    'Le Havre',
    'Grenoble',
    'Dijon',
    'Angers',
    'Nîmes',
    'Nimes',
    'Villeurbanne',
    'Clermont-Ferrand',
    'Le Mans',
    'Aix-en-Provence',
    'Tours',
    'Limoges',
    'Amiens',
    'Perpignan',
    'Metz',
    'Besançon',
    'Besancon',
    'Orléans',
    'Rouen',
    'Mulhouse',
    'Caen',
    'Nancy',
    'Roubaix',
    'Tourcoing',
    'Avignon',
    'Poitiers',
    'Nanterre',
    'Versailles',
    'Courbevoie',
    'La Défense',
    'La Defense',
    'Boulogne-Billancourt',
    'Issy-les-Moulineaux',
    'Levallois-Perret',
    'Neuilly-sur-Seine',
    'Puteaux',
    'Créteil',
    'Creteil',
    'Montreuil',
    'Montrouge',
    'Rueil-Malmaison',
    'Vélizy-Villacoublay',
    'Évry-Courcouronnes',
    'Roissy-en-France',
    'Orly',
    'Palaiseau',
    'Sophia Antipolis',
    'Antibes',
    'Cannes',
    'Grasse',
    'Menton',
    'Annecy',
    'Chambéry',
    'Chambery',
    'Biarritz',
    'Pau',
    'La Rochelle',
    'Niort',
    'Quimper',
    'Lorient',
    'Vannes',
    'Saint-Nazaire',
    'Saint-Malo',
    'Cholet',
    'Troyes',
    'Colmar',
    'Belfort',
    'Béziers',
    'Beziers',
    'Arles',
    'Calais',
    'Dunkerque',
    'Ajaccio',
    'Bastia',
    'Bourges',
    'Chartres',
    'Beauvais',
    'Compiègne',
    'Blagnac',
    'Tarbes',
    'Albi',
    'Île-de-France',
    'Ile-de-France',
    'Région parisienne',
    'Auvergne-Rhône-Alpes',
    'Auvergne-Rhone-Alpes',
    "Provence-Alpes-Côte d'Azur",
    'Provence-Alpes-Côte d’Azur',
    'PACA',
    'Occitanie',
    'Nouvelle-Aquitaine',
    'Hauts-de-France',
    'Grand Est',
    'Bretagne',
    'Brittany',
    'Normandie',
    'Normandy',
    'Pays de la Loire',
    'Centre-Val de Loire',
    'Bourgogne-Franche-Comté',
    'Corse',
    'Corsica',
    'Hauts-de-Seine',
    'Seine-Saint-Denis',
    'Val-de-Marne',
    "Val-d'Oise",
    'Yvelines',
    'Essonne',
    'Seine-et-Marne',
    'Haute-Garonne',
    'Bouches-du-Rhône',
    'Loire-Atlantique',
    'Ille-et-Vilaine',
    'Alpes-Maritimes',
    'Bas-Rhin',
    'Haut-Rhin',
    'Gironde',
    'Isère',
    'Haute-Savoie',
    'Finistère',
    'Morbihan',
    'Maine-et-Loire',
    'Pas-de-Calais',
    'Hérault',
    'Seine-Maritime',
  ],
  MC: ['Monaco', 'Monaco-Ville', 'Monte-Carlo', 'Monte Carlo', 'Larvotto'],
  // Spain and Mexico. Names they share with each other or with other countries ("Valencia",
  // "Guadalajara", "León", "Mérida", "Córdoba") are AMBIGUOUS_PLACES; the site tells some apart
  // (SHARED_NAMES).
  ES: [
    'Madrid',
    'Barcelona',
    'Sevilla',
    'Seville',
    'Zaragoza',
    'Málaga',
    'Malaga',
    'Murcia',
    'Palma de Mallorca',
    'Mallorca',
    'Bilbao',
    'Bizkaia',
    'Gipuzkoa',
    'Donostia',
    'Vitoria-Gasteiz',
    'Alicante',
    'Alacant',
    'Elche',
    'Valladolid',
    'Vigo',
    'A Coruña',
    'A Coruna',
    'La Coruna',
    'Santiago de Compostela',
    'Gijón',
    'Gijon',
    'Oviedo',
    'Santa Cruz de Tenerife',
    'Tenerife',
    'Gran Canaria',
    'Pamplona',
    'Iruña',
    'Logroño',
    'Almería',
    'Almeria',
    'Cádiz',
    'Cadiz',
    'Jaén',
    'Jaen',
    'Cáceres',
    'Castellón de la Plana',
    'Castelló',
    'Gerona',
    'Lleida',
    'Tarragona',
    'Terrassa',
    'Sabadell',
    'Badalona',
    "L'Hospitalet de Llobregat",
    'Hospitalet de Llobregat',
    'Sant Cugat del Vallès',
    'Getafe',
    'Móstoles',
    'Mostoles',
    'Leganés',
    'Alcobendas',
    'Alcalá de Henares',
    'Alcala de Henares',
    'Las Rozas',
    'Pozuelo de Alarcón',
    'Marbella',
    'Jerez de la Frontera',
    'Andalucía',
    'Andalusia',
    'Aragón',
    'Canarias',
    'Canary Islands',
    'Castilla y León',
    'Castilla-La Mancha',
    'Cataluña',
    'Catalunya',
    'Catalonia',
    'Comunidad de Madrid',
    'Comunidad Valenciana',
    'Comunitat Valenciana',
    'Extremadura',
    'País Vasco',
    'Euskadi',
    'Basque Country',
    'Illes Balears',
    'Balearic Islands',
  ],
  MX: [
    'CDMX',
    'Mexico City',
    'Monterrey',
    'Tijuana',
    'Ciudad Juárez',
    'Ciudad Juarez',
    'Zapopan',
    'Tlaquepaque',
    'Mexicali',
    'Ensenada',
    'Cancún',
    'Cancun',
    'Playa del Carmen',
    'Queretaro',
    'Santiago de Querétaro',
    'San Luis Potosi',
    'Michoacan',
    'Yucatan',
    'Nuevo Leon',
    'Estado de Mexico',
    'Edomex',
    'Coahuila',
    'Toluca',
    'Saltillo',
    'Torreón',
    'Torreon',
    'Hermosillo',
    'Culiacán',
    'Culiacan',
    'Mazatlán',
    'Mazatlan',
    'Acapulco',
    'Morelia',
    'Reynosa',
    'Nuevo Laredo',
    'Ciudad Victoria',
    'Tampico',
    'Villahermosa',
    'Tuxtla Gutiérrez',
    'Tuxtla Gutierrez',
    'Cuernavaca',
    'Pachuca',
    'Celaya',
    'Irapuato',
    'Silao',
    'San Pedro Garza García',
    'San Pedro Garza Garcia',
    'San Nicolás de los Garza',
    'Apodaca',
    'Naucalpan',
    'Tlalnepantla',
    'Ecatepec',
    'Cuautitlán Izcalli',
    'Puerto Vallarta',
    'Los Cabos',
    'Los Mochis',
  ],
  // Bolivia and the Dominican Republic: places other countries have too ("La Paz", "Santa Cruz",
  // "Sucre", "Santiago", "San Cristóbal", "La Romana") are AMBIGUOUS_PLACES.
  // Canada: only names no other country's town is known by. London, Hamilton, Kingston, Victoria and
  // the like are in `CANADIAN_TOWNS`, read only with a province after them.
  CA: [
    'Toronto',
    'Montreal',
    'Montréal',
    'Vancouver',
    'Calgary',
    'Ottawa',
    'Edmonton',
    'Winnipeg',
    'Mississauga',
    'Brampton',
    'Gatineau',
    'Longueuil',
    'Sherbrooke',
    'Trois-Rivières',
    'Trois-Rivieres',
    'Quebec City',
    'Ville de Québec',
    'Lévis',
    'Saguenay',
    'Brossard',
    'Saskatoon',
    'Regina',
    'Burnaby',
    'Coquitlam',
    'Kelowna',
    'Kamloops',
    'Nanaimo',
    'Etobicoke',
    'North York',
    'Oshawa',
    'Guelph',
    'Thunder Bay',
    'Fredericton',
    'Moncton',
    'Charlottetown',
    'Lethbridge',
    'Red Deer',
    'Yellowknife',
    'Whitehorse',
    'Iqaluit',
    'Greater Toronto Area',
  ],
  // Haiti: Delmas, Carrefour, Jérémie, Saint-Marc and Limbé are also names elsewhere (`PLACES`).
  HT: [
    'Port-au-Prince',
    'Pétion-Ville',
    'Petion-Ville',
    'Pétionville',
    'Petionville',
    'Cap-Haïtien',
    'Cap-Haitien',
    'Gonaïves',
    'Gonaives',
    'Les Cayes',
    'Jacmel',
    'Hinche',
    'Tabarre',
    'Croix-des-Bouquets',
    'Léogâne',
    'Leogane',
    'Ouanaminthe',
    'Port-de-Paix',
    'Fort-Liberté',
    'Miragoâne',
    'Mirebalais',
    'Kenscoff',
    'Cité Soleil',
  ],
  BO: [
    'Santa Cruz de la Sierra',
    'Cochabamba',
    'El Alto',
    'Oruro',
    'Potosí',
    'Potosi',
    'Tarija',
    'Sacaba',
    'Quillacollo',
    'Cobija',
    'Riberalta',
    'Yacuiba',
  ],
  DO: [
    'Santo Domingo',
    'Santo Domingo de Guzmán',
    'Santo Domingo de Guzman',
    'Santo Domingo Este',
    'Santo Domingo Norte',
    'Santo Domingo Oeste',
    'Santiago de los Caballeros',
    'Punta Cana',
    'Higüey',
    'Higuey',
    'San Pedro de Macorís',
    'San Pedro de Macoris',
    'San Francisco de Macorís',
    'San Francisco de Macoris',
    'San Juan de la Maguana',
    'Puerto Plata',
    'Boca Chica',
    'Bajos de Haina',
    'Los Alcarrizos',
    'Sosúa',
    'Cabarete',
  ],
  // Paraguay and Venezuela. Left out, since other countries use them too: Asunción, San Lorenzo,
  // Encarnación, Luque, Limpio (also "clean"), Hernandarias, Villarrica, Villa Elisa, Filadelfia;
  // Ciudad Bolívar (Colombia's too), Valera, La Asunción, El Tigre, Coro. The first count with their
  // department or state beside them (`TOWN_AND_REGION`).
  PY: [
    'Gran Asunción',
    'Nuestra Señora de la Asunción',
    'Ciudad del Este',
    'Fernando de la Mora',
    'Lambaré',
    'Lambare',
    'Mariano Roque Alonso',
    'Ñemby',
    'Capiatá',
    'Itauguá',
    'Areguá',
    'Ypacaraí',
    'Caacupé',
    'Coronel Oviedo',
    'Pedro Juan Caballero',
    'Minga Guazú',
    'Salto del Guairá',
  ],
  VE: [
    'Caracas',
    'Maracaibo',
    'Barquisimeto',
    'Maracay',
    'Ciudad Guayana',
    'Puerto Ordaz',
    'Maturín',
    'Maturin',
    'Cumaná',
    'Punto Fijo',
    'Los Teques',
    'Guarenas',
    'Guatire',
    'Cabimas',
    'Ciudad Ojeda',
    'Acarigua',
    'Porlamar',
    'Puerto La Cruz',
    'Puerto Cabello',
    'San Juan de los Morros',
    'Santa Ana de Coro',
  ],
  // Nicaragua and Panama. Left out, since other countries use them as much: León, Granada, Rivas and
  // Colón (AMBIGUOUS_PLACES), Corinto, El Viejo, San Miguelito, La Chorrera, Aguadulce, Las Tablas and
  // David. "Panama City" alone may be Florida's (`PANAMA_CITY`).
  NI: [
    'Ciudad Sandino',
    'Tipitapa',
    'Ticuantepe',
    'Nindirí',
    'Juigalpa',
    'Esteli',
    'Bluefields',
    'Puerto Cabezas',
    'Bilwi',
    'RACCN',
    'RACCS',
    'Somoto',
    'Ocotal',
    'Jinotepe',
    'Diriamba',
    'Chichigalpa',
    'San Juan del Sur',
  ],
  PA: [
    'Ciudad de Panamá',
    'Ciudad de Panama',
    'Panama Oeste',
    'Arraiján',
    'Arraijan',
    'Tocumen',
    'Penonomé',
    'Penonome',
    'Chitré',
    'Chitre',
    'Santiago de Veraguas',
    'Changuinola',
    'Puerto Armuelles',
    'Chiriqui',
    'Cocle',
  ],
};

/**
 * Indiana's towns that job postings name with the state code "IN", so "Carmel, IN" stays the US.
 * Any other "<place>, IN" that is no Indian place either is left unknown: the code is India's too.
 */
const INDIANA = new Set(
  [
    'Indianapolis',
    'Fort Wayne',
    'Evansville',
    'South Bend',
    'Carmel',
    'Fishers',
    'Bloomington',
    'Hammond',
    'Gary',
    'Lafayette',
    'West Lafayette',
    'Muncie',
    'Terre Haute',
    'Kokomo',
    'Noblesville',
    'Anderson',
    'Greenwood',
    'Elkhart',
    'Mishawaka',
    'Lawrence',
    'Jeffersonville',
    'Columbus',
    'Westfield',
    'Portage',
    'New Albany',
    'Richmond',
    'Valparaiso',
    'Goshen',
    'Zionsville',
    'Merrillville',
    'Plainfield',
    'Brownsburg',
    'Crown Point',
    'Schererville',
    'Michigan City',
    'Avon',
    'Franklin',
    'Warsaw',
    'Whitestown',
    'Batesville',
  ].map((town) => town.toLowerCase()),
);

/** Not countries' own sites: they are used worldwide. */
const WORLD_TLDS = new Set([
  'io',
  'ai',
  'co',
  'me',
  'tv',
  'fm',
  'ly',
  'cc',
  'ws',
  'sh',
  'gg',
  'to',
  // Equatorial Guinea's and São Tomé's, sold as vanity domains, and Gabon's, given away to anyone
  // for ten years, until 2023.
  'ga',
  'gq',
  'st',
  // Mali's, given away to anyone for years; `.gouv.ml` is its government's (`fromHost`).
  'ml',
  // Seychelles' and Vanuatu's, sold as vanity domains (Scotland, South Carolina, "déjà vu"); `.gov.sc` and
  // `.gov.vu` are their governments'.
  'sc',
  'vu',
  // Antigua and Barbuda's, sold to German companies (AG), and Dominica's and Saint Lucia's, sold as vanity
  // domains; `.gov.ag`, `.gov.dm` and `.gov.lc` are their governments'.
  'ag',
  'dm',
  'lc',
  // The Solomon Islands', open to anyone; `.com.sb`, `.gov.sb` and the like are their own.
  'sb',
  // The Central African Republic's, given away the same way; `.gouv.cf` is its government's.
  'cf',
  // Djibouti's, sold to disc jockeys; `.gouv.dj` is its government's.
  'dj',
  // Libya's and Somalia's, sold worldwide ("bit.ly", "notion.so"): `LIBYAN_OR_SOMALI_HOST`.
  'ly',
  'so',
  // Belize's and Guyana's, sold for "business" and for words that end so; their own names stand under
  // `.com.bz`, `.gov.gy` and the like.
  'bz',
  'gy',
  // Saint Vincent's, sold to venture capital firms, and Grenada's, a vanity domain; `.gov.vc` and `.gov.gd` are
  // their governments'.
  'vc',
  'gd',
  // Kiribati's: "KI" is artificial intelligence in German. `.gov.ki`, and Samoa's, Tonga's and Tuvalu's
  // `.gov.ws`, `.gov.to` and `.gov.tv`, are their governments'.
  'ki',
  // Palau's, sold worldwide, and Nauru's, taken to be the same; `.gov.pw` and `.gov.nr` are their governments'.
  // Micronesia's `.fm` stands above.
  'pw',
  'nr',
]);

/** The 50 US states and DC. Territories and freely associated states (MH, PW, FM...) are left out. */
const US_STATES = new Set(
  'AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split(
    ' ',
  ),
);

const US_STATE_NAMES = new Set(
  [
    'Alabama',
    'Alaska',
    'Arizona',
    'Arkansas',
    'California',
    'Colorado',
    'Connecticut',
    'Delaware',
    'Florida',
    'Hawaii',
    'Idaho',
    'Illinois',
    'Indiana',
    'Iowa',
    'Kansas',
    'Kentucky',
    'Louisiana',
    'Maine',
    'Maryland',
    'Massachusetts',
    'Michigan',
    'Minnesota',
    'Mississippi',
    'Missouri',
    'Montana',
    'Nebraska',
    'Nevada',
    'New Hampshire',
    'New Jersey',
    'New Mexico',
    'New York',
    'North Carolina',
    'North Dakota',
    'Ohio',
    'Oklahoma',
    'Oregon',
    'Pennsylvania',
    'Rhode Island',
    'South Carolina',
    'South Dakota',
    'Tennessee',
    'Texas',
    'Utah',
    'Vermont',
    'Virginia',
    'Washington',
    'West Virginia',
    'Wisconsin',
    'Wyoming',
  ].map(normalize),
);

/**
 * State abbreviations of countries that also write a place with a comma and a short code, such as
 * "Mumbai, MH". Used only after an earlier part of the location is a place of that country.
 */
const REGION_CODES: Record<CountryCode, Set<string>> = {
  IN: new Set(
    'AP AR AS BR CG DL GA GJ HP HR JH JK KA KL MH ML MN MP MZ NL OD OR PB RJ SK TN TR TS UK UP UT WB'.split(
      ' ',
    ),
  ),
  // Brazil's codes clash with US states' (PA, MA, AL, SC...): they count only after a Brazilian place.
  BR: new Set(
    'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' '),
  ),
  // Mexico's two-letter codes (the CURP's, and those of "Monterrey, NL" and "Tijuana, BC"), without
  // the US states' (CO, MI, MN, MO, MS, MT): "Durango, CO" is Colorado's.
  MX: new Set(
    'AS BC BS CC CH CL CM CS DF DG GR GT HG JC MC NL NT OC PL QR QT SL SP SR TC TL TS'.split(' '),
  ),
  // "Caracas, DC": the Distrito Capital, not Washington's.
  VE: new Set(['DC']),
};

/** Towns of the Central African Republic with other countries' names, a bread's or a person's. */
const CENTRAL_AFRICAN_TOWNS = [
  ...['Bimbo', 'Carnot', 'Bria', 'Nola', 'Obo', 'Damara', 'Ippy', 'Boali', 'Boda', 'Kabo', 'Bouca'],
  ...['Baoro', 'Rafaï', 'Rafai', 'Bakouma', 'Markounda', 'Bangui'],
];

/**
 * Places of a country whose code is also another country's region (a US state's, or Guanajuato's "GT"),
 * which the address data doesn't list.
 */
const PLACES: Record<CountryCode, string[]> = {
  ...LESOTHO_ESWATINI_SUDANS_TOWNS,
  ...KUWAITI_BAHRAINI_OMANI_TOWNS,
  ...EMIRATES_AND_QATAR_TOWNS,
  ...SAUDI_AND_YEMENI_TOWNS,
  ...IRAQI_AND_SYRIAN_TOWNS,
  ...JORDAN_PALESTINE_LEBANON_TOWNS,
  ...MOROCCAN_ALGERIAN_TUNISIAN_TOWNS,
  ...LIBYAN_MAURITANIAN_SOMALI_TOWNS,
  ...LIBERIAN_TO_MALTESE_TOWNS,
  ...JAMAICAN_TO_GUYANESE_TOWNS,
  ...SOUTHERN_CARIBBEAN_TOWNS,
  ...ANTIGUAN_TO_LUCIAN_TOWNS,
  ...FIJIAN_TO_SOLOMON_TOWNS,
  ...SAMOAN_TO_KIRIBATI_TOWNS,
  ...NAURUAN_TO_PALAUAN_TOWNS,
  DE: [
    'Berlin',
    'Hamburg',
    'Bremen',
    'Bayern',
    'Bavaria',
    'München',
    'Munich',
    'Köln',
    'Cologne',
    'Frankfurt',
    'Stuttgart',
    'Düsseldorf',
    'Nordrhein-Westfalen',
    'Baden-Württemberg',
    'Hessen',
    'Sachsen',
    'Niedersachsen',
  ],
  // A town of Rio Grande do Norte: "Equador, RN".
  BR: ['Equador'],
  // "Cartagena, CO" is Colombia; "Denver, CO" Colorado.
  CO: [
    'Cartagena',
    'Armenia',
    'Florencia',
    'Palmira',
    'Pasto',
    'Rionegro',
    'Buenaventura',
    'Córdoba',
    'Santander',
    'Bolívar',
    'Magdalena',
    'Caldas',
    'Huila',
    'Meta',
  ],
  // "León, GT" is Guanajuato's, not Guatemala's.
  MX: ['León', 'Leon', 'Salamanca', 'Silao', 'San Miguel de Allende', 'Dolores Hidalgo'],
  CI: ['San-Pédro', 'San Pedro', 'Touba', 'Koumassi', 'Plateau', 'Divo'],
  SN: ['Saint-Louis', 'Touba', 'Matam', 'Plateau'],
  CM: [
    'Limbé',
    'Limbe',
    'Tiko',
    'Guider',
    'Banyo',
    'Wum',
    'Adamawa',
    'Far North',
    'Littoral',
    'Nord-Ouest',
    'North West',
    'Sud-Ouest',
    'South West',
  ],
  GA: ['Moanda', 'Gamba', 'Estuaire', 'Nyanga'],
  // San is left out: "San Francisco, ML" is machine learning.
  ML: ['Gao', 'Kita', 'Nioro', 'Nara', 'Kati', 'Dioïla', 'Dioila', 'Ménaka', 'Menaka', 'Sadiola'],
  BF: [
    'Bobo',
    'Kaya',
    'Dori',
    'Manga',
    'Fada',
    'Yako',
    'Réo',
    'Léo',
    'Pô',
    'Nouna',
    'Boromo',
    'Diébougou',
  ],
  BJ: [
    'Porto-Novo',
    'Kandi',
    'Nikki',
    'Allada',
    'Savè',
    'Comè',
    'Covè',
    'Bassila',
    'Dogbo',
    'Pobè',
    'Kétou',
    'Sakété',
    'Atlantique',
    'Collines',
    'Donga',
    'Littoral',
    'Mono',
    'Zou',
  ],
  TG: [
    'Kara',
    'Mango',
    'Badou',
    'Bassar',
    'Tchamba',
    'Kanté',
    'Vogan',
    'Centrale',
    'Maritime',
    'Plateaux',
    'Savanes',
  ],
  NE: ['Gaya', 'Téra', 'Tera', 'Konni', 'Say', 'Loga', 'Liptako'],
  TD: [
    'Mao',
    'Bol',
    'Pala',
    'Ati',
    'Fada',
    'Doba',
    'Mongo',
    'Laï',
    'Lai',
    'Kélo',
    'Kelo',
    'Lac',
    'Sila',
    'Salamat',
    'Batha',
    'Komé',
  ],
  // Arta is also a town of Greece, "Tadjoura" a spelling, and "تاجورة" nearly Libya's Tajoura.
  DJ: ['Arta', 'Tadjoura', 'As Eyla', 'Ambouli', 'Boulaos', 'عرتا', 'تاجورة', 'دخيل'],
  KM: ['Domoni', 'Ouani', 'Iconi', 'Mbéni', 'Mbeni', 'Sima', 'Mwali', 'Mirontsy', 'Mitsoudjé'],
  CD: ['Équateur', 'Equateur', 'Tanganyika', 'Beni', 'Boma', 'Moanda', 'Masina', 'Lemba', 'Kivu'],
  CG: ['Oyo', 'Loango', 'Ewo', 'Pool', 'Cuvette', 'Plateaux', 'Sangha'],
  // "Mali" is also a town of Guinea, and "Matam" a commune of Conakry.
  GN: [
    ...['Mali', 'Matam', 'Fria', 'Pita', 'Lola', 'Boffa', 'Labe', 'Boke', 'Timbo', 'Kassa'],
    ...['Sanoyah', 'Manéah', 'Doko', 'Kouankan', 'Sinko'],
  ],
  CF: [...CENTRAL_AFRICAN_TOWNS, 'Kémo', 'Kemo'],
  MG: [
    ...['Tana', 'Diana', 'Sofia', 'Sava', 'Androy', 'Anosy', 'Melaky', 'Menabe', 'Sainte-Marie'],
    ...['Mampikony', 'Diego', 'Diégo', 'Ampanihy'],
  ],
  // Not Victoria, which "SC" after it leaves to South Carolina as before.
  SC: [
    'La Digue',
    'Mont Fleuri',
    'Mahe',
    'Beau Vallon',
    'Bel Ombre',
    'Takamaka',
    'Eden Island',
    "Grand'Anse Praslin",
  ],
  VU: ['Santo', 'Espiritu Santo', 'Tanna', 'Pentecost', 'Epi', 'Sola', 'Torba', 'Vila', 'Aneityum'],
  BI: ['Nyanza', 'Muhanga', 'Gisagara', 'Matongo', 'Burunga'],
  RW: [
    ...[
      'Nyanza',
      'Muhanga',
      'Gisagara',
      'Kibuye',
      'Ngoma',
      'Eastern Province',
      'Northern Province',
    ],
    ...['Southern Province', 'Western Province', "Province de l'Est", 'Province du Nord'],
    ...['Province du Sud', "Province de l'Ouest"],
  ],
  // "SV" is Savona's code too, and "HN" Hanoi's.
  SV: [
    'San Salvador',
    'Santa Ana',
    'San Miguel',
    'San Vicente',
    'La Unión',
    'La Union',
    'La Libertad',
    'La Paz',
    'Cabañas',
    'Colón',
    'San Marcos',
    'San Martín',
    'Quezaltepeque',
  ],
  HN: [
    'Distrito Central',
    'El Progreso',
    'Villanueva',
    'Trujillo',
    'Tela',
    'San Lorenzo',
    'Santa Bárbara',
    'El Paraíso',
    'La Paz',
    'Colón',
    'Cortés',
    'Valle',
    'Atlántida',
    'La Esperanza',
    'Gracias',
  ],
  // "BO" is Bologna's code too.
  BO: ['La Paz', 'Santa Cruz', 'Sucre', 'Trinidad', 'Montero', 'Warnes', 'Beni', 'Pando'],
  // "VE" is Venice's code too.
  VE: [
    'Valencia',
    'Barcelona',
    'Mérida',
    'Merida',
    'San Cristóbal',
    'San Cristobal',
    'Trujillo',
    'Valera',
    'Coro',
    'El Tigre',
    'Ciudad Bolívar',
    'Ciudad Bolivar',
    'La Asunción',
    'Bolívar',
    'Sucre',
    'Miranda',
    'Lara',
    'Falcón',
    'Portuguesa',
    'Vargas',
    'Nueva Esparta',
    'Distrito Capital',
  ],
  // "NI" is also Northern Ireland's code and Lower Saxony's; "PA" Pennsylvania's and Pará's.
  HT: ['Delmas', 'Carrefour', 'Jérémie', 'Jeremie', 'Saint-Marc', 'Limbé', 'Ouest', 'Nord', 'Sud'],
  NI: ['León', 'Leon', 'Granada', 'Rivas', 'Corinto', 'Río San Juan', 'Rio San Juan'],
  PA: [
    'Panamá',
    'Panama',
    'Colón',
    'Colon',
    'David',
    'Santiago',
    'La Chorrera',
    'San Miguelito',
    'Aguadulce',
    'Las Tablas',
    'Herrera',
    'Los Santos',
    'Darién',
    'Boquete',
  ],
};

/**
 * Towns and regions other countries use too, which together name one: "San Lorenzo, Central" is
 * Paraguay, "Valera, Trujillo" Venezuela. The town comes first, and the region is the last part.
 */
const TOWN_AND_REGION: Record<CountryCode, { towns: Set<string>; regions: Set<string> }> = {
  NZ: NEW_ZEALAND_TOWN_AND_REGION,
  ...JAMAICAN_TO_GUYANESE_TOWN_AND_REGION,
  // "Warrens, St. Michael", "Georgetown, St. Vincent".
  ...Object.fromEntries(
    Object.entries({
      ...SOUTHERN_CARIBBEAN_TOWN_AND_REGION,
      ...FIJIAN_TO_SOLOMON_TOWN_AND_REGION,
    }).map(([code, { towns, regions }]) => [
      code,
      { towns: new Set(towns.map(normalize)), regions: new Set(regions.map(normalize)) },
    ]),
  ),
  ...WEST_AFRICAN_AND_PHILIPPINE_TOWNS,
  PY: {
    towns: new Set(
      [
        'Asunción',
        'Asuncion',
        'San Lorenzo',
        'Luque',
        'Limpio',
        'Villa Elisa',
        'Hernandarias',
        'Presidente Franco',
        'Encarnación',
        'Concepción',
      ].map(normalize),
    ),
    regions: new Set(['Central', 'Alto Paraná', 'Alto Parana', 'Itapúa', 'Itapua'].map(normalize)),
  },
  // Mahe without its accent is also a town of India.
  SC: {
    towns: new Set(
      [
        'Victoria',
        'Beau Vallon',
        'Bel Ombre',
        'Takamaka',
        'Cascade',
        'Glacis',
        'Au Cap',
        'La Passe',
      ].map(normalize),
    ),
    regions: new Set(['Mahe', 'Mahe Island', 'La Digue'].map(normalize)),
  },
  // Oyo is also a state of Nigeria.
  CG: {
    towns: new Set(['Oyo', 'Ewo', 'Loango'].map(normalize)),
    regions: new Set(['Cuvette', 'Cuvette-Ouest', 'Plateaux', 'Kouilou'].map(normalize)),
  },
  // Plateau is also a state of Nigeria.
  BJ: {
    towns: new Set(
      ['Pobè', 'Pobe', 'Kétou', 'Ketou', 'Sakété', 'Sakete', 'Porto-Novo', 'Kandi'].map(normalize),
    ),
    regions: new Set(['Plateau', 'Ouémé', 'Oueme', 'Alibori'].map(normalize)),
  },
  TG: {
    towns: new Set(['Kara', 'Mango', 'Badou', 'Bassar', 'Tchamba', 'Vogan'].map(normalize)),
    regions: new Set(['Kara', 'Savanes', 'Plateaux', 'Centrale', 'Maritime'].map(normalize)),
  },
  // Towns of both Burundi and Rwanda, by their provinces.
  BI: {
    towns: new Set(['Nyanza', 'Muhanga', 'Gisagara', 'Matongo'].map(normalize)),
    regions: new Set(['Burunga', 'Butanyerera', 'Buhumuza'].map(normalize)),
  },
  RW: {
    towns: new Set(['Nyanza', 'Muhanga', 'Gisagara', 'Kibuye'].map(normalize)),
    regions: new Set(
      ['Southern Province', 'Province du Sud', 'Western Province', "Province de l'Ouest"].map(
        normalize,
      ),
    ),
  },
  // "RCA" alone is also a brand and an insurance, but not after a town.
  CF: {
    towns: new Set(CENTRAL_AFRICAN_TOWNS.map(normalize)),
    regions: new Set(['RCA', 'R.C.A.'].map(normalize)),
  },
  // Équateur is also Ecuador in French, which `placeOf` reads after this.
  CD: {
    towns: new Set(['Mbandaka', 'Basankusu', 'Bikoro', 'Kalemie', 'Moba'].map(normalize)),
    regions: new Set(['Équateur', 'Equateur', 'Tanganyika'].map(normalize)),
  },
  VE: {
    towns: new Set(
      ['Valera', 'Coro', 'La Asunción', 'Ciudad Bolívar', 'Ciudad Bolivar'].map(normalize),
    ),
    regions: new Set(
      ['Trujillo', 'Falcón', 'Falcon', 'Nueva Esparta', 'Bolívar', 'Bolivar'].map(normalize),
    ),
  },
};

function fromTownAndRegion(location: string): CountryCode | null {
  const all = parts(location).map(({ text }) => normalize(text));
  if (all.length < 2) return null;
  for (const [country, { towns, regions }] of Object.entries(TOWN_AND_REGION))
    if (regions.has(all.at(-1)!) && all.slice(0, -1).some((text) => towns.has(text)))
      return country;
  return null;
}

/** Codes read only after a place of the country (`PLACES`): elsewhere they are other regions' names. */
// "CI" is also continuous integration, the Channel Islands and Carbonia-Iglesias, and "SN" Saxony.
// "CM" is Campeche, centimetres and a content manager, "GA" Georgia in the US, "ML"
// machine learning, "NE" Nebraska and the north east, "TD" a bank, "BF" Black Friday,
// "CD" continuous delivery and "CG" Chhattisgarh. "BJ" is
// Beijing, and "TG" the canton of Thurgau and Telangana.
// "MG" is Minas Gerais in Brazil, "SC" South Carolina and Santa Catarina, and "VU" a university in
// Amsterdam.
// "BI" is business intelligence and Biella's and Bielefeld's code, and "RW" a part of an Indonesian
// address.
// "DJ" is a disc jockey, and "KM" kilometres.
// "CF" is Cardiff's postcode and a chief's or a carbon fibre's letters, and "GN" a general notice's.
// "NA" is "not applicable" and North America, and "BW" Baden-Württemberg.
// "SD" is South Dakota and San Diego, "SS" Sassari, "SZ" Schwyz and Shenzhen, and "LS" Leeds' postcode.
// "VC" is venture capital and Vercelli, "GD" Guangdong and Gdańsk, "TT" a car, and "BB" Brandenburg.
// "MT" is Montana, Mato Grosso and Matera, "LR" La Rochelle, "SL" Saarland and "GM" a general manager.
// "AG" is Aargau and a German company's form, "DM" a direct message, "KN" Konstanz's plates and "LC" Lecco
// and a letter of credit.
// "FJ" is Fujian, "PG" Perugia and Penang, and "SB" Santa Barbara.
// "TO" is a word, Turin, Tocantins and Toronto, "TV" television and Treviso, "WS" Warsaw's plates and a
// workshop, and "KI" Kiel's plates and artificial intelligence in German.
// "MH" is Maharashtra, "FM" Fermo, facilities management and the radio, "NR" "not rated" and "PW" Powys.
// "BH" is Belo Horizonte, and "OM" an operations manager.
// "AE" is the American soldiers' mail in Europe ("APO, AE 09012"), and "QA" quality assurance ("Remote - QA").
const CODE_NEEDS_PLACE: ReadonlySet<string> = new Set([
  'BH',
  'OM',
  ...EMIRATES_AND_QATAR,
  // "JO" is a first name, "PS" a postscript, and "LB" pounds and Liechtenstein's neighbors' plates.
  ...JORDAN_PALESTINE_LEBANON,
  // Massachusetts and Maranhão, Tennessee, Tamil Nadu and Trento; DZ has no other use known.
  ...MOROCCO_ALGERIA_TUNISIA,
  // "LY" is light years, "MR" a title and a merge request, and "SO" a word, Solothurn and Sondrio.
  ...LIBYA_MAURITANIA_SOMALIA,
  // South Australia, San Antonio and "S.A." companies; YE has no other use known, and is read alike.
  ...SAUDI_ARABIA_AND_YEMEN,
  // "IQ" is intelligence and the end of product names, and "SY" Shrewsbury's postcodes.
  ...IRAQ_AND_SYRIA,
  ...SAMOA_TO_KIRIBATI,
  // A Bachelor of Science, Bolzano's code and Guernsey's postcodes.
  'BS',
  'BZ',
  'GY',
  ...SOUTHERN_CARIBBEAN,
  ...NAURU_TO_PALAU,
  'AG',
  'DM',
  'KN',
  'LC',
  ...FIJI_TO_SOLOMONS,
  'GM',
  'LR',
  'MT',
  'SL',
  'NA',
  'BW',
  'LS',
  'SD',
  'SS',
  'SZ',
  'BF',
  'BI',
  'BJ',
  'CD',
  'CF',
  'CG',
  'CI',
  'CM',
  'DJ',
  'GA',
  'GN',
  'KM',
  'MC',
  'MG',
  'ML',
  'NE',
  'NI',
  'PA',
  'RW',
  'SC',
  'SN',
  'TG',
  'TD',
  'VU',
]);

/**
 * Countries whose regions have names every country uses (Cameroon's "Est", "North West", "Littoral",
 * and "Adamawa", a state of Nigeria; Benin's "Littoral" and "Plateau", and Togo's "Maritime";
 * Madagascar's "Sofia" and "Diana", Vanuatu's "Torba", Rwanda's "Eastern Province", Ghana's "Central" and
 * "Savannah", Lesotho's "Berea", South Sudan's "Unity" and Sudan's "Red Sea", Kenya's "Meru" and Tanzania's "Mara"
 * and "Tanga", Liberia's "Maryland" and The Gambia's "North Bank", and the parishes of Barbados and Grenada, named after saints): read as places only before the country's
 * code (`PLACES`), or by the lists of `east-africa.ts`.
 */
const REGIONS_ONLY_WITH_COUNTRY: ReadonlySet<CountryCode> = new Set([
  // "Capital", "Northern", العاصمة, الداخلية: `kw-bh-om.ts` lists what counts.
  'KW',
  'BH',
  'OM',
  // Lebanon's "North" and "South", Jordan's "Capital".
  ...JORDAN_PALESTINE_LEBANON,
  // Morocco's "L'Oriental", Algeria's "Mila" and "Mascara", Tunisia's "Ariana".
  ...MOROCCO_ALGERIA_TUNISIA,
  // Somalia's "Bari" and "Bay", Mauritania's "Adrar", also Algeria's, and Libya's "Tripoli".
  ...LIBYA_MAURITANIA_SOMALIA,
  // Saudi Arabia's "Eastern Province" and "Medina", and Yemen's "Amran" and "Al Bayda".
  ...SAUDI_ARABIA_AND_YEMEN,
  // Iraq's "Babylon", "Nineveh" and "Saladin".
  ...IRAQ_AND_SYRIA,
  // Tonga's "Eua", Tuvalu's "Nui", and Kiribati's "Canton" and "Christmas Island", also Australia's.
  'TO',
  'TV',
  'KI',
  // Kingston, Manchester, Portland; Long Island, San Salvador; Toledo.
  'JM',
  'BS',
  'BZ',
  'GY',
  'BB',
  'GD',
  // Parishes named after saints, and Saint Lucia's "Canaries" and "Soufrière".
  'AG',
  'DM',
  'LC',
  // "Central", "Western", "Gulf"; Lae, Madang; Choiseul, Isabel.
  ...FIJI_TO_SOLOMONS,
  // Nauru's "Ewa", Micronesia's "Yap" and "Truk": `nauru-marshall-micronesia-palau.ts` lists what counts.
  ...NAURU_TO_PALAU,
  'GM',
  'LR',
  'SL',
  'BJ',
  'CM',
  'KE',
  'GH',
  'LS',
  'SD',
  'SS',
  'SZ',
  'MG',
  'RW',
  'TG',
  'TZ',
  'UG',
  'VU',
  // "Central", "Eastern", "Midlands", and Malawi's "Mwanza", a bigger city in Tanzania.
  'MW',
  'ZM',
  'ZW',
]);

/** Nigeria's Benin City and its university, and the bay: none is in the country. */
const BENIN_ELSEWHERE =
  /(?<![\p{L}\p{N}])(?:benin city|(?:university|kingdom|bight|gulf) of benin)(?![\p{L}\p{N}])/giu;

/** "Panama City" with no other sign: Florida's as often as Panama's. "Panama City Beach" is Florida's. */
const PANAMA_CITY = /(?<![\p{L}\p{N}])panama city(?: beach)?(?![\p{L}\p{N}])/giu;

/** Places of Puerto Rico, whose code "PR" is also Brazil's Paraná: a US territory only after one of these. */
const PUERTO_RICO = new Set([
  normalize('San Juan'),
  normalize('Bayamón'),
  normalize('Bayamon'),
  normalize('Carolina'),
  normalize('Ponce'),
  normalize('Caguas'),
  normalize('Guaynabo'),
  normalize('Mayagüez'),
  normalize('Mayaguez'),
  normalize('Arecibo'),
  normalize('Humacao'),
  normalize('Dorado'),
  normalize('Aguadilla'),
  normalize('Fajardo'),
  normalize('Toa Baja'),
  normalize('Toa Alta'),
  normalize('Trujillo Alto'),
  normalize('Cayey'),
  normalize('Rincón'),
  normalize('Rincon'),
  normalize('Añasco'),
  normalize('Anasco'),
  normalize('Loíza'),
  normalize('Loiza'),
  normalize('Cataño'),
  normalize('Catano'),
  normalize('Peñuelas'),
  normalize('Penuelas'),
  normalize('Canóvanas'),
  normalize('Canovanas'),
  normalize('Juncos'),
  normalize('Ceiba'),
  normalize('Naguabo'),
  normalize('Vega Baja'),
  normalize('Manatí'),
  normalize('Isabela'),
  normalize('Río Piedras'),
  normalize('Hato Rey'),
  normalize('Condado'),
  normalize('Vieques'),
  normalize('Culebra'),
]);

/** Codes Brazil shares with US states: Brazilian only with a sign of Brazil, else the US state. */
const PORTUGUESE_LETTERS = /[ãõçáéíóúâêôà]/i;

/** South Africa's Eastern Cape and London's postcodes, whose "EC" isn't Ecuador's. */
const NOT_ECUADOR = /(^| )(london|gqeberha|port elizabeth|mthatha|makhanda)( |$)/;

/** Towns of the canton of Fribourg and of the province of Frosinone, whose code "FR" is France's too. */
const FRIBOURG = /(^| )(fribourg|freiburg|bulle|morat|murten|villars sur glâne|romont)( |$)/;
const FROSINONE = /(^| )(frosinone|cassino|anagni|alatri|sora|ceccano|ferentino)( |$)/;

/** Streets and squares named after a country ("Calle Uruguay", "Praça do Equador"). */
const NAMED_AFTER =
  /(?<![\p{L}\p{N}])(?:calle|avenida|av\.?|plaza|paseo|rua|pra[çc]a|rue|avenue|place)\s+(?:(?:rep[úu]blica|de|del|des|do|du|d[eo] la|oriental)\s+)*(?:ecuador|equador|équateur|equateur|uruguay|uruguai|honduras|el salvador|paraguay|paraguai|venezuela|nicaragua|panam[áa]|s[ée]n[ée]gal|c[ôo]te d['’]ivoire|mali|burkina(?: faso)?|monaco|cameroun|cameroon|gabon|congo|niger|tchad|chad|b[ée]nin|togo|guinea(?:-bissau)?|equatorial guinea|centrafrique|r[ée]publique centrafricaine|madagascar|seychelles|vanuatu|mah[ée] de la bourdonnais|burundi|rwanda|djibouti|comores)(?![\p{L}\p{N}])/giu;

/** Streets named after Guinea in English ("Guinea Street, London"), and the bird and the animal. */
const GUINEA_STREET =
  /(?<![\p{L}\p{N}])guinea (?:street|st|road|rd|lane|ln|avenue|ave|drive|court|way|close|fowl|pigs?)(?![\p{L}\p{N}])/giu;

/**
 * Nigeria's Niger State and the Niger Delta, and the towns of the state before a bare "Niger" ("Minna,
 * Niger"): Nigeria, never the country of Niger.
 */
const NIGER_STATE =
  /(?<![\p{L}\p{N}])niger (?:state|delta)(?![\p{L}\p{N}])|(?<=(?<![\p{L}\p{N}])(?:minna|suleja|bida|kontagora|lapai|mokwa|new bussa|zungeru|wushishi|agaie|kagara|mariga|abuja|fct) ?[,(/-] ?)niger(?![\p{L}\p{N}])|(?<![\p{L}\p{N}])niger(?= ?[,(/-] ?(?:minna|suleja|bida|kontagora|abuja|fct)(?![\p{L}\p{N}]))/giu;
/** The river Niger and Lake Chad, which several countries share, and Mali's Office du Niger. */
const NIGER_AND_CHAD_WATERS =
  /(?<![\p{L}\p{N}])(?:(?:(?:inland|inner) )?niger (?:river|basin|bend|valley)|(?:fleuve|(?:boucle|bassin|delta(?: int[ée]rieur)?|office|vall[ée]e|autorit[ée] du bassin) du) niger|(?:lake|lac) (?:chad|tchad))(?![\p{L}\p{N}])/giu;

/** N'Djamena with any apostrophe, or a space after it. */
const N_DJAMENA = /(?<![\p{L}\p{N}])n ?['’‘ʼ`´′] ?djam[ée]na(?![\p{L}\p{N}])/giu;

/** Towns of Croatia and Serbia whose first word is "small": "Mali Lošinj", "Mali Iđoš", "Mali Zvornik". */
const SMALL_TOWN = /(?<![\p{L}\p{N}])mali (?:lo[šs]inj|i[đd]o[šs]|zvornik)(?![\p{L}\p{N}])/giu;

/** Words of Indonesian addresses that no US place has. */
const INDONESIAN_WORDS = /(^| )(kota|kabupaten|kab|kecamatan|kelurahan|jl|jalan)( |$)/;

/** Names India shares with Pakistan: left to the place beside them ("Lahore, Punjab", "Ludhiana, Punjab"). */
const SHARED_WITH_INDIA = new Set(['punjab']);

const CARIBBEAN: ReadonlySet<CountryCode> = new Set([
  ...JAMAICA_TO_GUYANA,
  ...SOUTHERN_CARIBBEAN,
  ...ANTIGUA_TO_LUCIA,
]);
const CARIBBEAN_SHARED_NAMES = joinSharedNames(
  JAMAICA_TO_GUYANA_SHARED_NAMES,
  SOUTHERN_CARIBBEAN_SHARED_NAMES,
  ANTIGUA_TO_LUCIA_SHARED_NAMES,
);

/**
 * Names that two countries both use, whole as the location. The country is the first unless the
 * job's site is the other's ("Freiburg" on jobs.ch is Fribourg; "Luxembourg" on vdab.be is Belgium).
 */
const SHARED_NAMES: Record<string, CountryCode[]> = {
  ...JORDAN_PALESTINE_LEBANON_SHARED_NAMES,
  ...LIBYA_MAURITANIA_SOMALIA_SHARED_NAMES,
  // Australia's and New Zealand's, with the countries of their namesakes.
  ...AUSTRALASIAN_SHARED_NAMES,
  // South Africa's, Namibia's and Botswana's.
  ...SOUTHERN_AFRICAN_SHARED_NAMES,
  // The Free State's town and the city in Palestine.
  bethlehem: ['ZA', 'PS'],
  // Kenya's, Uganda's and Tanzania's.
  ...EAST_AFRICAN_SHARED_NAMES,
  ...SOUTH_CENTRAL_AFRICAN_SHARED_NAMES,
  // Lesotho's, Eswatini's, South Sudan's and Sudan's.
  ...LESOTHO_ESWATINI_SUDANS_SHARED_NAMES,
  // Kuwait's, Bahrain's and Oman's.
  ...KUWAIT_BAHRAIN_OMAN_SHARED_NAMES,
  // Sur in Oman and Tyre in Lebanon.
  صور: ['OM', 'LB'],
  // The United Arab Emirates' and Qatar's.
  ...EMIRATES_AND_QATAR_SHARED_NAMES,
  ...SAUDI_AND_YEMENI_SHARED_NAMES,
  ...IRAQI_AND_SYRIAN_SHARED_NAMES,
  // Liberia's, Sierra Leone's, The Gambia's and Malta's.
  ...LIBERIA_TO_MALTA_SHARED_NAMES,
  // The English-speaking Caribbean's.
  ...CARIBBEAN_SHARED_NAMES,
  // Fiji's, Papua New Guinea's and the Solomon Islands'.
  ...FIJI_TO_SOLOMONS_SHARED_NAMES,
  ...SAMOA_TO_KIRIBATI_SHARED_NAMES,
  ...NAURU_TO_PALAU_SHARED_NAMES,
  // Nigeria's, Ghana's and the Philippines'.
  ...WEST_AFRICAN_AND_PHILIPPINE_SHARED_NAMES,
  // A state of Nigeria, on a Nigerian site.
  niger: ['NE', 'NG'],
  luxembourg: ['LU', 'BE'],
  luxemburg: ['LU', 'BE'],
  freiburg: ['DE', 'CH'],
  // Alone it gives no country (AMBIGUOUS_PLACES), except on a Chilean site.
  santiago: ['CL', 'DO', 'PA'],
  // Ambiguous on their own (AMBIGUOUS_PLACES): only the site of one of these countries decides.
  valencia: ['ES', 'VE'],
  córdoba: ['ES', 'AR', 'MX', 'CO'],
  guadalajara: ['MX', 'ES'],
  león: ['MX', 'ES', 'NI'],
  mérida: ['MX', 'ES', 'VE'],
  granada: ['ES', 'NI'],
  rivas: ['ES', 'NI'],
  colón: ['PA', 'HN'],
  'panama city': ['PA'],
  salamanca: ['ES', 'MX'],
  zamora: ['ES', 'MX'],
  durango: ['MX', 'ES'],
  toledo: ['ES'],
  cartagena: ['CO', 'ES'],
  santander: ['ES', 'CO'],
  cuenca: ['EC', 'ES'],
  'san josé': ['CR', 'UY'],
  'san jose': ['CR', 'UY'],
  cartago: ['CR', 'CO'],
  limón: ['CR'],
  guadalupe: ['CR', 'MX'],
  'la paz': ['BO', 'MX'],
  'santa cruz': ['BO'],
  sucre: ['BO'],
  'san cristóbal': ['DO', 'VE'],
  'san cristobal': ['DO', 'VE'],
  'la romana': ['DO'],
  loja: ['EC', 'ES'],
  esmeraldas: ['EC'],
  // Uruguay's departments, which are also surnames, common words and other countries' towns.
  colonia: ['UY', 'FM'],
  florida: ['UY'],
  maldonado: ['UY'],
  rivera: ['UY'],
  rocha: ['UY'],
  salto: ['UY'],
  // El Salvador's and Honduras's, which are also places of many other countries.
  'san salvador': ['SV'],
  'santa ana': ['SV', 'CR'],
  'san miguel': ['SV'],
  'san vicente': ['SV'],
  'la unión': ['SV'],
  'el progreso': ['HN', 'GT'],
  'santa bárbara': ['HN'],
  // Paraguay's and Venezuela's, on their own sites. Barcelona alone stays Spain's.
  asunción: ['PY'],
  asuncion: ['PY'],
  concepción: ['PY'],
  concepcion: ['PY'],
  encarnación: ['PY'],
  encarnacion: ['PY'],
  'san lorenzo': ['PY'],
  luque: ['PY'],
  // Also a town in Brazil's Paraná.
  'alto paraná': ['PY', 'BR'],
  // Senegal's and Ivory Coast's, on their own sites.
  touba: ['SN', 'CI'],
  'saint louis': ['SN'],
  matam: ['SN'],
  'san pedro': ['CI'],
  // Either Congo's, on its own site.
  congo: ['CD', 'CG'],
  équateur: ['CD', 'EC'],
  pool: ['CG'],
  oyo: ['CG'],
  boma: ['CD'],
  beni: ['BO', 'CD'],
  // Benin's capital and a town of Togo, on their own sites.
  'porto novo': ['BJ', 'CV'],
  kara: ['TG'],
  // Seychelles' capital, on its own site: also a town of Canada, a state of Australia and others.
  victoria: ['SC', 'AU', 'CA'],
  mahe: ['SC', 'IN'],
  // Places of both Burundi and Rwanda, and of one that share their name with another, on their own sites.
  nyanza: ['BI', 'RW'],
  muhanga: ['BI', 'RW'],
  gisagara: ['BI', 'RW'],
  matongo: ['BI'],
  burunga: ['BI'],
  kibuye: ['RW'],
  ngoma: ['RW'],
  barcelona: ['VE'],
  trujillo: ['PE', 'VE'],
  'ciudad bolívar': ['VE'],
  'ciudad bolivar': ['VE'],
  miranda: ['VE'],
  lara: ['VE'],
  // Morocco's, Algeria's and Tunisia's, with the countries of their namesakes.
  ...MOROCCO_ALGERIA_TUNISIA_SHARED_NAMES,
};

/** Belgium's province of Luxembourg, which is not the country: "province de Luxembourg", "Luxemburg (provincie)". */
const LUXEMBOURG_PROVINCE =
  /(?:\b(?:province|provincie)\b.*\bluxemb(?:ourg|urg)\b|\bluxemb(?:ourg|urg)\b.*\b(?:province|provincie)\b)/;

/** Short names that mean a city only as the whole location, not inside a phrase ("Remote (Solo)"). */
const WHOLE_LOCATION_ONLY = new Set([
  ...['hcm', 'bsd', 'solo', 'beira', 'nice', 'tours', 'pau', 'jinja'],
  // A dish, and "topic" in Spanish.
  ...['tamale', 'tema'],
  // A person's name, the weather, and part of companies' names ("Saudi German Hospital, Cairo").
  ...['aden', 'hail', 'saudi'],
  ...JORDAN_PALESTINE_LEBANON_WHOLE_ONLY,
]);

/**
 * Names several places share, which give no country on their own: they count only through their
 * country or another place beside them ("Santiago, Cabo Verde", "Gaza, Maputo"). Cape Verde's
 * islands ("Sal", "Fogo") and Mozambique's province of Gaza come from the bundled region names.
 */
const AMBIGUOUS_PLACES = new Set(
  [
    ...SOUTHERN_AFRICAN_AMBIGUOUS,
    // States of Nigeria and provinces of the Philippines (`nigeria-ghana-philippines.ts`).
    ...AMBIGUOUS_THERE,
    // A state of Australia, and its capital territory's "ACT", a word (`australasia.ts`).
    'victoria',
    'act',
    'santiago',
    'gaza',
    'são vicente',
    'sao vicente',
    'timor',
    'sal',
    'maio',
    'fogo',
    'brava',
    'bata',
    // Argentine provinces and Chilean regions whose names Spain, Bolivia, the US and others share.
    'córdoba',
    'la rioja',
    'santa cruz',
    'santa fe',
    'san juan',
    'san luis',
    'formosa',
    'misiones',
    'río negro',
    'los ríos',
    // Departments of Colombia and Peru whose names are also other countries' places (Argentina,
    // Spain, Venezuela, El Salvador, Mexico, Brazil, Angola, the US), a bank's or a company's.
    'córdoba',
    'cordoba',
    'santander',
    'sucre',
    'bolívar',
    'magdalena',
    'caldas',
    'cesar',
    'meta',
    'huila',
    'la libertad',
    'san martín',
    'loreto',
    'junín',
    'pasco',
    // Spain, Mexico and the rest of Latin America, and US towns (Toledo, Valencia, Durango).
    'valencia',
    'valència',
    'córdoba',
    'cordoba',
    'guadalajara',
    'león',
    'leon',
    'mérida',
    'merida',
    'granada',
    'la rioja',
    'salamanca',
    'zamora',
    'durango',
    'toledo',
    'cartagena',
    'santander',
    'cuenca',
    // Costa Rica's and Guatemala's, which Uruguay, the US, Colombia, Peru, Mexico, Honduras and
    // others have too.
    'san josé',
    'san jose',
    'cartago',
    'limón',
    'limon',
    'guadalupe',
    'santa rosa',
    'san marcos',
    'jalapa',
    'el progreso',
    // Departments of Bolivia and Dominican provinces: also places of Mexico, Honduras, Venezuela,
    // Uruguay, the Congo, Spain, Peru, Colombia and the US, or family names.
    'la paz',
    'beni',
    'pando',
    'san cristóbal',
    'san cristobal',
    'la romana',
    'la vega',
    'independencia',
    'duarte',
    'valverde',
    'barahona',
    'pedernales',
    'samaná',
    // Provinces of Ecuador that are also towns of Spain, Brazil and others, or surnames.
    'esmeraldas',
    'loja',
    'orellana',
    'santa elena',
    // Departments of Nicaragua and provinces of Panama that are also Rivas-Vaciamadrid (Spain), a town
    // of the Dominican Republic, a department of Honduras, a town of Colombia, or surnames.
    'rivas',
    'río san juan',
    'colón',
    'herrera',
    'darién',
    // Departments of Uruguay that are also Florida (US), Cologne, Guatemala's Flores, San José of
    // Costa Rica, towns of Brazil and surnames.
    'artigas',
    'colonia',
    'flores',
    'florida',
    'maldonado',
    'rivera',
    'rocha',
    'salto',
    'soriano',
    // Departments of El Salvador and Honduras: also Jujuy's and the Bahamas' San Salvador, California's,
    // Costa Rica's and Mexico's Santa Ana, Panama's and Argentina's Colón, Uruguay's Atlántida, towns of
    // Spain, Peru, Chile, Venezuela and the Philippines, surnames and common words ("valle").
    'san salvador',
    'santa ana',
    'san miguel',
    'san vicente',
    'la unión',
    'la union',
    'cabañas',
    'cabanas',
    'colón',
    'colon',
    'cortés',
    'cortes',
    'valle',
    'atlántida',
    'atlantida',
    'el paraíso',
    'el paraiso',
    'santa bárbara',
    'santa barbara',
    // Paraguay's capital, towns and departments, which Venezuela, Costa Rica, Guatemala, Mexico,
    // Chile, Argentina, Honduras, Brazil, Puerto Rico and others have too, or ordinary words.
    'asunción',
    'asuncion',
    'concepción',
    'concepcion',
    'san lorenzo',
    'san pedro',
    'central',
    'cordillera',
    'boquerón',
    // States of Venezuela: also Peru's Trujillo and Spain's, towns of Brazil, Spain and El Salvador,
    // surnames, the word for Portuguese, and Bogotá's Distrito Capital.
    'trujillo',
    'miranda',
    'lara',
    'vargas',
    'falcón',
    'portuguesa',
    'nueva esparta',
    'distrito capital',
    // Brazil's, and what Mexico City and Caracas were called.
    'distrito federal',
    // Senegal's Saint-Louis (also Alsace's, Réunion's and Missouri's), Matam (a commune of Conakry
    // too) and Touba (a town of Ivory Coast too).
    'saint-louis',
    'matam',
    'touba',
    // Provinces of Gabon that are also an ordinary French word and a township of Cape Town.
    'estuaire',
    'nyanga',
    // Mali's: San (Spanish saints' towns), Kita (wards of Osaka and Tokyo), Gao (a surname, an
    // agency) and Nioro (Senegal's Nioro du Rip). Burkina's: a surname, and names of rivers and lands
    // that Mali or Niger have too.
    // A province of Burundi and a town of Panama.
    'burunga',
    // Nigeria's Niger State, which is no sign of Nigeria alone; and Chad's: a lake in French, names of
    // people and towns elsewhere, and the Bahr el Ghazal of South Sudan.
    'niger',
    'lac',
    'البحيرة',
    'sila',
    'سيلا',
    'salamat',
    'سلامات',
    // Djibouti's Arta is also a town of Greece, and دخيل an ordinary word.
    'arta',
    'دخيل',
    'batha',
    'البطحاء',
    'bahr el-ghazal',
    'بحر الغزال',
    'san',
    'kita',
    'gao',
    'nioro',
    'nando',
    'liptako',
    'sirba',
    'soum',
    'sourou',
    'tapoa',
    // A province of the Democratic Republic of the Congo that is Ecuador in French, one that is a lake and
    // a former country, and départements of the Republic that are words or other countries' regions.
    'équateur',
    'equateur',
    'tanganyika',
    'pool',
    'cuvette',
    'plateaux',
    'sangha',
    // Départements of Haiti that are only points of the compass, or a beach of Grenada.
    'centre',
    'nord',
    'nord-est',
    'nord-ouest',
    'ouest',
    'sud',
    'sud-est',
    "grand'anse",
    'grande-anse',
    // Mexican state abbreviations that are ordinary words ("Camp Hill", "Ver mapa").
    'camp',
    'col',
    'sin',
    'son',
    'ver',
  ].map((name) => normalize(name)),
);

/** Canada's provinces and territories by their codes, English and French names. */
const PROVINCE_CODES: ReadonlySet<string> = new Set(CANADIAN_PROVINCES.map(([code]) => code));
const PROVINCE_NAMES: ReadonlySet<string> = new Set(
  CANADIAN_PROVINCES.flatMap(([, ...names]) => names.map((name) => normalize(name))),
);
/**
 * The province codes few other places write after a comma. "NL", "PE", "SK", "NB", "MB", "NT", "NU"
 * and "YT" are also the Netherlands', Peru's, Slovakia's and others' codes: only after a town of
 * Canada.
 */
const PLAIN_PROVINCES: ReadonlySet<string> = new Set(['ON', 'QC', 'AB', 'BC', 'NS']);
/** Towns before those codes that aren't Canada's: Baja California, Metro Manila, Novi Sad. */
const NOT_PROVINCE: Readonly<Record<string, RegExp>> = {
  BC: /(?:^| )(?:tijuana|mexicali|ensenada|tecate|rosarito|san quint[ií]n|baja)(?: |$)/u,
  QC: /(?:^| )(?:quezon|manila|makati|taguig|pasig|philippines)(?: |$)/u,
  NS: /(?:^| )(?:novi sad|serbia|srbija)(?: |$)/u,
};
/** Towns of Canada whose names other countries have too: only with a province after them. */
const CANADIAN_TOWNS: ReadonlySet<string> = new Set(
  (
    'London|Hamilton|Kingston|Windsor|Victoria|Halifax|Richmond|Surrey|Burlington|Cambridge|Waterloo|' +
    'Kitchener|Markham|Vaughan|Oakville|Barrie|Peterborough|Sudbury|Greater Sudbury|Scarborough|Milton|' +
    "Ajax|Pickering|Whitby|Niagara Falls|St Catharines|Brantford|Sarnia|Belleville|Paris|St John's|" +
    'Saint John|Dartmouth|Sydney|Truro|Dieppe|Laval|Terrebonne|Dorval|Granby|Drummondville|Rimouski|' +
    'Québec|Quebec|Delta|Langley|Abbotsford|Chilliwack|Vernon|Prince George|Penticton|New Westminster|' +
    'North Vancouver|West Vancouver|Airdrie|Medicine Hat|Grande Prairie|Fort McMurray|Banff|Canmore|' +
    'Brandon|Steinbach|Thompson|Prince Albert|Moose Jaw|Swift Current|Yorkton|Summerside|Corner Brook|' +
    'Mount Pearl|Gander|Bathurst|Edmundston|Miramichi|Inuvik|Hay River|Dawson City|Rankin Inlet'
  )
    .split('|')
    .map((name) => normalize(name)),
);
/** "K1A 0B1", in capitals: only Canada writes its postal codes so. */
const CANADIAN_POSTCODE =
  /(?<![\p{L}\p{N}])[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z][ -]?\d[ABCEGHJ-NPRSTV-Z]\d(?![\p{L}\p{N}])/gu;
/** A US state's code and ZIP code together: "Vancouver, WA 98660", "Ontario, CA 91761". */
const STATE_AND_ZIP = /(?:^|[\s,(])([A-Z]{2}),? \d{5}(?:-\d{4})?(?!\d)/u;
/** Where a list of places goes on to the next: "Toronto, ON; New York, NY", "US or Canada". */
const NEXT_PLACE = new RegExp(
  '[;|/]|\\s(?:or|and|ou|et|&)\\s|' +
    `(?<=,\\s*(?:${[...PROVINCE_CODES, ...US_STATES, 'US', 'USA', 'United States', 'Canada'].join('|')})),` +
    '(?=\\s*\\p{L}{2})',
  'u',
);
/** Streets, squares and districts named after Canada or Haiti, and Miami's Little Haiti. */
const NAMED_AFTER_CANADA =
  /(?<![\p{L}\p{N}])(?:(?:rue|avenue|av\.?|boulevard|bd|place|quai|square)\s+(?:(?:de|du)\s+|d['’]\s?)?(?:canada|ha[ïi]ti)|canada (?:square|water|wharf|street|road)|(?:little|petite) ha[ïi]ti)(?![\p{L}\p{N}])/giu;

/** Words that say how a job is worked, not where. */
const WORK_MODE = /\b(remote|hybrid|on site|onsite|anywhere|worldwide|work from home|wfh)\b/g;

interface Lookup {
  spaced: Map<string, CountryCode>;
  unspaced: [string, CountryCode][];
}
let lookup: Lookup | null = null;

/**
 * Region and city names to the one country that has them. A name shared by countries goes to the
 * one of them with a pack that makes Alex more careful; among several such, to the one whose
 * well-known cities list it (India's city "Kochi", not Japan's prefecture); else it is left out.
 * A shared name never goes to the US: its answers would fill another country's form.
 */
function regionLookup(): Lookup {
  if (lookup) return lookup;
  const found = new Map<string, Set<CountryCode>>();
  const listed = new Map<string, Set<CountryCode>>();
  const add = (name: string, country: CountryCode, city = false) => {
    const key = normalize(name);
    if (SHARED_WITH_INDIA.has(key) || AMBIGUOUS_PLACES.has(key)) return;
    if (key.length < 3 && !UNSPACED.test(key)) return;
    if (key.length < 2) return;
    (found.get(key) ?? found.set(key, new Set()).get(key)!).add(country);
    if (city) (listed.get(key) ?? listed.set(key, new Set()).get(key)!).add(country);
  };
  for (const country of ADDRESS_COUNTRIES) {
    if (REGIONS_ONLY_WITH_COUNTRY.has(country)) continue;
    for (const { names } of addressLayout(country).regions) {
      // The bundled US states hold three countries the US post serves.
      if (country === 'US' && ['Marshall Islands', 'Micronesia', 'Palau'].includes(names.at(-1)!))
        continue;
      for (const name of names) add(name, country);
    }
  }
  for (const [country, cities] of Object.entries(CITIES)) {
    for (const city of cities) add(city, country, true);
  }
  const spaced = new Map<string, CountryCode>();
  const unspaced: [string, CountryCode][] = [];
  for (const [key, countries] of found) {
    let careful = [...countries].filter(
      (code) => Object.hasOwn(COUNTRY_PACKS, code) && !COUNTRY_PACKS[code]!.usEqualOpportunity,
    );
    if (careful.length > 1) careful = careful.filter((code) => listed.get(key)?.has(code));
    if (countries.size !== 1 && careful.length !== 1) continue;
    const country = countries.size === 1 ? [...countries][0] : careful[0];
    if (UNSPACED.test(key)) unspaced.push([key, country!]);
    else spaced.set(key, country!);
  }
  lookup = { spaced, unspaced };
  return lookup;
}

/**
 * Places that are not mainland China (Hong Kong, Macau, Taiwan): they have their own laws and
 * forms, so a job there is unknown, never China. Matched inside the text, in both scripts. A
 * location naming one of them with a mainland place ("Hong Kong or Shanghai") is null on purpose:
 * the fail-safe is deliberate.
 */
const NOT_MAINLAND =
  /\b(?:hong kong|kowloon|macau|macao|taipei|taiwan)\b|香港|九龙|九龍|新界|澳门|澳門|台北|臺北|台湾|台灣|臺灣/;

const WORD_START = '(?<![\\p{L}\\p{N}])(?:';
const WORD_END = ')(?![\\p{L}\\p{N}])';

/**
 * Territories under dispute (Crimea, Sevastopol, Donetsk, Luhansk): a job there is unknown, never
 * Russia or Ukraine. Alex takes no side. Matched as whole words in both scripts; a location naming
 * one of them with another place is null on purpose.
 */
const DISPUTED = new RegExp(
  WORD_START +
    [
      'crimea|crimean|sevastopol|simferopol|yalta|kerch|donetsk|luhansk|lugansk',
      'крым|крыма|крыму|севастополь|симферополь|ялта|керчь|донецк|луганск',
      'крим|севастополь|сімферополь|донецьк|луганськ',
    ].join('|') +
    WORD_END,
  'u',
);

/** Places in Ukraine: Ukraine, never Russia. Mixed with a place of another country, unknown. */
const UKRAINE = new RegExp(
  WORD_START +
    [
      'ukraine|ukrainian',
      'kyiv|kiev|kharkiv|kharkov|odesa|odessa|lviv|lvov|dnipro|dnepr|dnipropetrovsk|zaporizhzhia|zaporozhye|mykolaiv|nikolaev|chernihiv|poltava|vinnytsia|lutsk|kherson',
      'україна|україні|київ|харків|одеса|львів|дніпро|запоріжжя|миколаїв|херсон',
      'украина|украине|киев|харьков|одесса|львов|днепр|запорожье|николаев|херсон|чернигов|полтава',
    ].join('|') +
    WORD_END,
  'iu',
);

const MAX_WORDS = 5;

/** Every run of up to five words of a text, longest first at each start. */
function phrases(text: string): string[] {
  const words = normalize(text).split(' ').filter(Boolean);
  const out: string[] = [];
  for (let start = 0; start < words.length; start++) {
    for (let length = Math.min(MAX_WORDS, words.length - start); length >= 1; length--) {
      out.push(words.slice(start, start + length).join(' '));
    }
  }
  return out;
}

/** Codes that are ordinary words in small letters: the Turkish "ve" (and), Python's "py". */
const CODE_IN_CAPITALS = /^(?:[Vv]e|vE|[Pp]y|pY)$/;

/** A country code as people write it: UK means GB. */
const codeOf = (text: string): CountryCode | null =>
  /^uk$/i.test(text)
    ? 'GB'
    : isCityNotCountry(text) ||
        CODE_IN_CAPITALS.test(text) ||
        CODE_NEEDS_PLACE.has(text.trim().toUpperCase())
      ? null
      : countryCodeOf(text);

/**
 * "Granada" and "Guadalupe" are Grenada's and Guadeloupe's names in Spanish, but in a job's location the
 * cities in Spain or Nicaragua, and in Costa Rica or Mexico. "Trinidad" is a town of Bolivia and others too
 * (`fromSouthernCaribbean`).
 */
const isCityNotCountry = (text: string) =>
  ['granada', 'guadalupe', 'trinidad'].includes(normalize(text));

/** The text's parts and the separator before each: a comma, or something else (dash, bracket). */
function parts(location: string): { text: string; afterComma: boolean }[] {
  const pieces = location.split(/([,;:/|()]|\s[-–—]\s)/);
  const out: { text: string; afterComma: boolean }[] = [];
  let comma = false;
  for (const [index, piece] of pieces.entries()) {
    if (index % 2 === 1) {
      comma = piece === ',';
      continue;
    }
    if (piece.trim()) out.push({ text: piece.trim(), afterComma: comma });
  }
  return out;
}

/** A US state code after a comma: "Austin, TX". */
function fromStateCode(location: string): CountryCode | null {
  return parts(location).some(({ text, afterComma }) => afterComma && US_STATES.has(text))
    ? 'US'
    : null;
}

/** A spelled-out US state after a comma: "Odessa, Texas". Georgia is left out (the country's name too). */
function fromStateName(location: string): CountryCode | null {
  return parts(location).some(
    ({ text, afterComma }) => afterComma && US_STATE_NAMES.has(normalize(text)),
  )
    ? 'US'
    : null;
}

/** Whether a text is a place of a country: its region, well-known city, or a listed place. */
function isPlaceOf(text: string, country: CountryCode): boolean {
  if (fromRegion(text, true) === country) return true;
  const places = Object.hasOwn(PLACES, country) ? PLACES[country]?.map(normalize) : undefined;
  return places !== undefined && phrases(text).some((phrase) => places.includes(phrase));
}

/**
 * The last part of a location is usually its most specific country sign: a country name, a code,
 * or a US state code. A place of another country that writes its states with codes too ("Mumbai,
 * MH") or a place of the country the code names ("Berlin, DE") wins over a US state.
 */
function fromLastPart(
  location: string,
  brazilHint = false,
  indonesiaHint = false,
): CountryCode | null {
  const all = parts(location);
  if (all.length < 2) return null;
  const last = all.at(-1)!;
  const before = all.slice(0, -1);
  if (/^[A-Z]{2}$/.test(last.text)) {
    // "León, NI", "Colón (PA)"; any other "PA" goes on as Pará's or Pennsylvania's code.
    // "Salé or Boston, MA": Massachusetts, since only the last place is the code's.
    const near = MOROCCO_ALGERIA_TUNISIA.has(last.text)
      ? parts(lastPlaceOfList(location)).slice(0, -1)
      : before;
    if (CODE_NEEDS_PLACE.has(last.text) && near.some(({ text }) => isPlaceOf(text, last.text)))
      return last.text;
    if (last.afterComma) {
      for (const [country, codes] of Object.entries(REGION_CODES)) {
        if (codes.has(last.text) && before.some(({ text }) => isPlaceOf(text, country)))
          return country;
      }
      const named = codeOf(last.text);
      const brazil = brazilHint || before.some(({ text }) => PORTUGUESE_LETTERS.test(text));
      if (last.text === 'PR') {
        // Puerto Rico's code and Brazil's Paraná: a Puerto Rican place, a sign of Brazil, or unknown.
        if (before.some(({ text }) => phrases(text).some((p) => PUERTO_RICO.has(p)))) return 'US';
        return brazil ? 'BR' : null;
      }
      if (REGION_CODES.BR!.has(last.text) && US_STATES.has(last.text) && brazil) return 'BR';
      if (last.text === 'PE') {
        // Peru's code and Pernambuco's: Brazil only with a sign of it (letters Spanish hasn't, or
        // the site or form).
        const peruvian = before.some(({ text }) => isPlaceOf(text, 'PE'));
        const pernambuco = brazilHint || before.some(({ text }) => /[ãõçâêô]/i.test(text));
        return pernambuco && !peruvian ? 'BR' : 'PE';
      }
      if (last.text === 'EC' && before.some(({ text }) => NOT_ECUADOR.test(normalize(text))))
        return null;
      if (last.text === 'IN') {
        // India's code and Indiana's: an Indian place, a known Indiana town, or unknown.
        if (before.some(({ text }) => isPlaceOf(text, 'IN'))) return 'IN';
        return before.some(({ text }) => INDIANA.has(normalize(text))) ? 'US' : null;
      }
      if (last.text === 'ID') {
        // Indonesia's code and Idaho's: US unless a sign of Indonesia shows.
        const indonesian =
          indonesiaHint ||
          before.some(({ text }) => isPlaceOf(text, 'ID')) ||
          before.some(({ text }) => INDONESIAN_WORDS.test(normalize(text)));
        return indonesian ? 'ID' : 'US';
      }
      // Minas Gerais, where a place or a sign of Madagascar says nothing else.
      if (last.text === 'MG') return brazil ? 'BR' : null;
      if (US_STATES.has(last.text)) {
        return named && before.some(({ text }) => isPlaceOf(text, named)) ? named : 'US';
      }
      return named;
    }
    return codeOf(last.text);
  }
  if (/^[A-Za-z]{2}$/.test(last.text)) return null;
  // "Atlanta, Georgia" is the US state.
  if (/^georgia$/i.test(last.text)) return null;
  return codeOf(last.text);
}

function fromCountryName(location: string): CountryCode | null {
  const all = parts(location);
  if (all.length === 1 && /^[A-Za-z]{2}$/.test(all[0]!.text)) return codeOf(all[0]!.text);
  for (const [index, { text, afterComma }] of all.entries()) {
    if (/^[A-Za-z]{2}$/.test(text)) {
      // "Remote - US", "Remote (AU)", "Berlin, DE"
      if (index > 0 && /^[A-Z]{2}$/i.test(text)) {
        const code = codeOf(text);
        if (code && (!afterComma || index === all.length - 1)) return code;
      }
      continue;
    }
    // "Atlanta, Georgia" is the US state; only a lone "Georgia" is the country.
    if (index > 0 && /^georgia$/i.test(text)) continue;
    const code = codeOf(text);
    if (code) return code;
  }
  // "North America" is a region of the world, not "America", and "San Salvador" a city that Argentina
  // and the Bahamas have too, not "Salvador", the country.
  const worded = location
    .replace(/\b(north|south|central|latin) america\b/gi, ' ')
    .replace(/\bsan salvador\b/gi, ' ')
    .replace(NAMED_AFTER, ' ')
    .replace(NAMED_AFTER_CANADA, ' ')
    .replace(NAMED_AFTER_AUSTRALASIA, ' ')
    .replace(NAMED_AFTER_SOUTHERN_AFRICA, ' ')
    .replace(NAMED_AFTER_EAST_AFRICA, ' ')
    .replace(NAMED_AFTER_SOUTH_CENTRAL_AFRICA, ' ')
    .replace(NAMED_AFTER_LESOTHO_ESWATINI_SUDANS, ' ')
    .replace(NAMED_AFTER_KUWAIT_BAHRAIN_OMAN, ' ')
    .replace(NAMED_AFTER_EMIRATES_AND_QATAR, ' ')
    .replace(NAMED_AFTER_LIBERIA_TO_MALTA, ' ')
    .replace(NAMED_AFTER_JAMAICA_TO_GUYANA, ' ')
    .replace(NAMED_AFTER_SOUTHERN_CARIBBEAN, ' ')
    .replace(NAMED_AFTER_ANTIGUA_TO_LUCIA, ' ')
    .replace(NAMED_AFTER_FIJI_TO_SOLOMONS, ' ')
    .replace(NAMED_AFTER_SAMOA_TO_KIRIBATI, ' ')
    .replace(NAMED_AFTER_NAURU_TO_PALAU, ' ')
    .replace(NAMED_AFTER_SAUDI_ARABIA_OR_YEMEN, ' ')
    .replace(NAMED_AFTER_IRAQ_OR_SYRIA, ' ')
    .replace(NAMED_AFTER_JORDAN_PALESTINE_LEBANON, ' ')
    .replace(NAMED_AFTER_MOROCCO_ALGERIA_TUNISIA, ' ')
    .replace(NAMED_AFTER_LIBYA_MAURITANIA_SOMALIA, ' ')
    .replace(GUINEA_STREET, ' ')
    .replace(SMALL_TOWN, ' ')
    .replace(BENIN_ELSEWHERE, ' ')
    .replace(PANAMA_CITY, ' ');
  for (const phrase of phrases(worded)) {
    if (phrase.length < 3 || phrase === 'georgia') continue;
    const code = codeOf(phrase);
    if (code) return code;
  }
  return null;
}

/** Words after (or, in French, before it and a link word) a city's name that make it a street's name. */
const STREET_AFTER = new Set(
  'road rd street st avenue ave lane ln way drive dr boulevard blvd place pl court ct straße strasse str laan straat'.split(
    ' ',
  ),
);
const STREET_BEFORE = new Set(
  'rue avenue boulevard chaussee chaussée place calle avenida plaza paseo carretera calzada'.split(
    ' ',
  ),
);
const STREET_LINKS = new Set(['de', 'du', 'des', 'la', 'le', 'van', 'der', 'den']);

/** Whether the words at `start` for `length` words are only the name of a street ("Essen Road"). */
function isStreetName(words: string[], start: number, length: number): boolean {
  if (STREET_AFTER.has(words[start + length] ?? '')) return true;
  // "Rue de Namur" is a street, but "Place Berlin" is a label and a city.
  if (!STREET_LINKS.has(words[start - 1] ?? '')) return false;
  return STREET_BEFORE.has(words[start - 2] ?? '');
}

/** Puerto Rico in Portuguese, read as "Puerto Rico" is: never the city of Porto. */
const PORTO_RICO = /^porto rico$/;

/**
 * Words after a city's name that make it another place's: "Praia da Rocha" (a beach town) isn't
 * Praia, nor "Porto Seguro" or "Porto de Galinhas" the city of Porto. A listed longer name
 * ("Porto Alegre", "Porto Santo") is found first; any other gives no country.
 */
const LONGER_NAME: Readonly<Record<string, ReadonlySet<string>>> = {
  // Ecuador's Santo Domingo de los Tsáchilas, Costa Rica's Santo Domingo de Heredia.
  'santo domingo': new Set(['de']),
  praia: new Set(['da', 'de', 'do', 'das', 'dos']),
  // Papua New Guinea isn't Indonesia's Papua.
  papua: new Set(['new']),
  // Laguna Beach and Laguna Hills are in California.
  laguna: AFTER_LAGUNA,
  porto: new Set(
    'de do da rico seguro novo real belo feliz ferreira nacional franco acre cervo torres'.split(
      ' ',
    ),
  ),
};

/**
 * Words before a city's name that make it another place's: "El Salvador" and "San Salvador" aren't
 * Brazil's Salvador, nor "Grande-Bretagne" France's Bretagne.
 */
const LONGER_BEFORE: Readonly<Record<string, ReadonlySet<string>>> = {
  salvador: new Set(['el', 'san']),
  // Great Britain in French.
  bretagne: new Set(['grande']),
  // San Cristóbal de La Laguna, in Spain.
  laguna: new Set(['la']),
};

/** A region or well-known city, trying the parts last to first: "Kochi, Kerala" is Kerala's. */
function fromRegion(location: string, anywhere = false): CountryCode | null {
  const { spaced, unspaced } = regionLookup();
  const all = parts(location.replace(TOWNS_ELSEWHERE_OF_MOROCCO_AND_TUNISIA, ' '));
  // "Nice (06)", "Tours - 37": the number of a French département is no other place.
  const lone = all.filter(({ text }) => !/^\d{1,5}[AB]?$/.test(text)).length === 1;
  for (const { text } of all.toReversed()) {
    const part = text
      .replace(NAMED_AFTER, ' ')
      .replace(NAMED_AFTER_LESOTHO_ESWATINI_SUDANS, ' ')
      .replace(NAMED_AFTER_KUWAIT_BAHRAIN_OMAN, ' ')
      .replace(NAMED_AFTER_EMIRATES_AND_QATAR, ' ')
      .replace(NAMED_AFTER_SAUDI_ARABIA_OR_YEMEN, ' ')
      .replace(NAMED_AFTER_IRAQ_OR_SYRIA, ' ')
      .replace(NAMED_AFTER_JORDAN_PALESTINE_LEBANON, ' ')
      .replace(NAMED_AFTER_MOROCCO_ALGERIA_TUNISIA, ' ')
      .replace(NAMED_AFTER_LIBYA_MAURITANIA_SOMALIA, ' ');
    const words = normalize(part).split(' ');
    if (PORTO_RICO.test(normalize(part))) return 'US';
    for (const phrase of phrases(part)) {
      if (phrase === 'georgia' && lone) continue;
      if (!anywhere && WHOLE_LOCATION_ONLY.has(phrase) && !(lone && phrase === normalize(part)))
        continue;
      const code = spaced.get(phrase);
      if (!code) continue;
      const length = phrase.split(' ').length;
      const start = words.findIndex((_, i) => words.slice(i, i + length).join(' ') === phrase);
      if (LONGER_NAME[phrase]?.has(words[start + length] ?? '')) continue;
      if (LONGER_BEFORE[phrase]?.has(words[start - 1] ?? '')) continue;
      if (!isStreetName(words, start, length)) return code;
    }
    const whole = normalize(part);
    for (const [name, code] of unspaced) if (whole.includes(name)) return code;
  }
  return null;
}

function fromHost(url: string): CountryCode | null {
  const host = URL.parse(url)?.hostname.toLowerCase();
  const tld = host?.split('.').at(-1);
  // ".co" is sold worldwide, but these names under it are Colombia's.
  if (host && /\.(?:com|gov|edu|org)\.co$/.test(host)) return 'CO';
  // ".ml" was given away worldwide, but only Mali's government uses ".gouv.ml".
  if (host && /(?:^|\.)gouv\.ml$/.test(host)) return 'ML';
  if (host && /(?:^|\.)gouv\.cf$/.test(host)) return 'CF';
  if (host && /(?:^|\.)gov\.sc$/.test(host)) return 'SC';
  if (host && /(?:^|\.)gov\.vu$/.test(host)) return 'VU';
  if (host && /(?:^|\.)gouv\.dj$/.test(host)) return 'DJ';
  const libyanOrSomali = host && LIBYAN_OR_SOMALI_HOST.exec(host)?.[1];
  if (libyanOrSomali) return libyanOrSomali.toUpperCase();
  const belizeOrGuyana = host && BELIZE_OR_GUYANA_HOST.exec(host)?.[1];
  if (belizeOrGuyana) return belizeOrGuyana.toUpperCase();
  if (host && /(?:^|\.)gov\.vc$/.test(host)) return 'VC';
  if (host && /(?:^|\.)gov\.gd$/.test(host)) return 'GD';
  const caribbean = /(?:^|\.)(?:gov|edu)\.(ag|dm|lc)$/.exec(host ?? '')?.[1];
  if (caribbean) return caribbean.toUpperCase();
  if (host && /(?:^|\.)(?:com|gov|edu|org|net)\.sb$/.test(host)) return 'SB';
  const pacific = /(?:^|\.)(?:gov|edu)\.(ws|to|tv|ki)$/.exec(host ?? '')?.[1];
  if (pacific) return pacific.toUpperCase();
  const northPacific = host && fromNorthPacificHost(host);
  if (northPacific) return northPacific;
  if (!tld || !/^[a-z]{2}$/.test(tld) || WORLD_TLDS.has(tld)) return null;
  const code = tld === 'uk' ? 'GB' : tld.toUpperCase();
  return ADDRESS_COUNTRIES.includes(code) ? code : null;
}

/**
 * Parts of Kinshasa and Brazzaville with the name of a place elsewhere, beside their city: Gombe is a
 * state of Nigeria too, Maluku a province of Indonesia and Plateau another of Nigeria's.
 */
const COMMUNES: readonly (readonly [city: RegExp, commune: RegExp])[] = [
  [
    /(?<![\p{L}\p{N}])kinshasa(?![\p{L}\p{N}])/iu,
    /(?<![\p{L}\p{N}])(?:la )?(?:gombe|maluku)(?![\p{L}\p{N}])/giu,
  ],
  [
    /(?<![\p{L}\p{N}])brazzaville(?![\p{L}\p{N}])/iu,
    /(?<![\p{L}\p{N}])plateau(?: des (?:15|quinze) ans| ville)?(?![\p{L}\p{N}])/giu,
  ],
  // The business quarter of each.
  [
    /(?<![\p{L}\p{N}])(?:abidjan|cotonou|dakar|niamey)(?![\p{L}\p{N}])/iu,
    /(?<![\p{L}\p{N}])(?:le )?plateau(?![\p{L}\p{N}])/giu,
  ],
];
const withoutCommunes = (location: string): string =>
  COMMUNES.reduce(
    (text, [city, commune]) => (city.test(text) ? text.replace(commune, ' ') : text),
    location,
  );

/**
 * "Congo" at the end of a part of a location, with nothing that says which of the two. "Boulevard du
 * Congo" is a street.
 */
const saysCongo = (location: string): boolean =>
  // The country comes last: "Mbanza Congo, Angola", "Calle Congo, Madrid" and "Congo, Paraíba" name others.
  parts(location)
    .filter(({ text }) => normalize(text).replace(WORK_MODE, ' ').trim() !== '')
    .slice(-1)
    .some(({ text }) => {
      const part = normalize(text);
      return /(?:^|(?<! (?:du|del|do|de|van|of|the)) )congo$/u.test(part) && codeOf(part) === null;
    });

/**
 * A country found for a location, unless the location speaks against it: it says "Congo" and the place
 * is neither one's ("Oyo, Congo" isn't Nigeria's), or it names one Congo and a place of the other.
 */
function besideCongo(location: string, found: CountryCode | null): CountryCode | null {
  if (found !== 'CD' && found !== 'CG')
    return found && saysCongo(location) && !fromStateCode(location) ? null : found;
  const other = found === 'CD' ? 'CG' : 'CD';
  return parts(location).some(({ text }) => fromRegion(text, true) === other) ? null : found;
}

/** Mayotte, which France governs, its towns, and its name in the Comoros' constitution. */
const MAYOTTE = /(?<![\p{L}\p{N}])(?:mayotte|mamoudzou|dzaoudzi|maor[ée]|مايوت)(?![\p{L}\p{N}])/iu;

/**
 * A place in Mayotte is Mayotte's own (`YT`), however the archipelago is named beside it ("Mayotte,
 * Comores"), and with a place of the three other islands it is neither. Mayotte has no pack, so its
 * forms are never read as Comorian ones.
 */
function besideMayotte(location: string, found: CountryCode | null): CountryCode | null {
  if ((found !== 'KM' && found !== 'YT') || !MAYOTTE.test(location)) return found;
  return parts(location).some(({ text }) => fromRegion(text, true) === 'KM') ? null : 'YT';
}

/** Towns that tell which Guinea a location means, beside each country's own places. */
const GUINEAN_TOWNS: readonly (readonly [CountryCode, RegExp])[] = [
  ['GQ', /(?:^| )(?:malabo|bata|ebebiyin|ebebiyín|mongomo|evinayong|luba|bioko)(?: |$)/u],
  ['GW', /(?:^| )(?:bissau|bafat[áa]|gab[úu]|cacheu|bolama|canchungo)(?: |$)/u],
  ['PG', /(?:^| )(?:port moresby|lae|madang|goroka|mount hagen|wewak|rabaul|kokopo)(?: |$)/u],
];
const GUINEAS: ReadonlySet<CountryCode> = new Set(['GN', 'GW', 'GQ', 'PG']);

/**
 * A country found for a location that is one of the four called Guinea, unless the location speaks
 * against it. A town tells which one "Guinea" is ("Malabo, Guinea", "Bissau, Guiné"); two of the countries
 * named, or a town of one beside another's name, are neither. "Guinea" with no other sign is what
 * Spanish and Portuguese postings, and sites there, call their own Guinea too.
 */
function besideGuinea(input: JobCountryInput, found: CountryCode | null): CountryCode | null {
  if (!found || !GUINEAS.has(found)) return found;
  let text = normalize(input.location);
  const named: CountryCode[] = [];
  // The longer names first (`guineasApart` wrote them), so that "guinea" is only the bare one.
  for (const [code, name] of [
    ['GW', 'guinea bissau'],
    ['GQ', 'equatorial guinea'],
    ['PG', 'papua new guinea'],
    ['GN', 'guinea'],
  ] as const) {
    const rest = text.replaceAll(name, ' ');
    if (rest !== text) named.push(code);
    text = rest;
  }
  if (named.length > 1) return null;
  const towns = new Set(
    GUINEAN_TOWNS.filter(([, pattern]) => pattern.test(text)).map(([code]) => code),
  );
  if (parts(input.location).some(({ text: part }) => fromRegion(part, true) === 'GN'))
    towns.add('GN');
  if (towns.size > 1) return null;
  const [town = null] = towns;
  // "Conakry, Guinée-Bissau": one of the two is wrong.
  if (town && named.length > 0 && named[0] !== 'GN' && named[0] !== town) return null;
  if (town) return town === found || found === 'GN' ? town : null;
  if (found !== 'GN') return found;
  const site = URL.parse(input.url)?.hostname.toLowerCase().split('.').at(-1) ?? '';
  return /^(?:es|pt)(?:[-_]|$)/i.test(input.formLanguage) || /^(?:gw|gq|pg)$/.test(site)
    ? null
    : 'GN';
}

/** Words that hold a Gulf town's name and are none: a police record, a birthplace, a quarter of Rabat. */
const NO_GULF_PLACE =
  /السوابق العدلية|مسقط (?:ال)?ر[أا]س\p{L}*|حي الرياض|(?:sohar|bahla),? punjab/giu;
/** Towns and quarters elsewhere that share a Gulf town's name, read by the place after them. */
const GULF_NAMESAKES: readonly (readonly [RegExp, CountryCode])[] = [
  [/^الرياض ?[,،] ?(?:الرباط ?[,،] ?)?المغرب$/u, 'MA'],
  [/^العلا ?[,،] ?تونس$/u, 'TN'],
  [/^shaqra ?, ?lebanon$/iu, 'LB'],
  [/^shaqra ?, ?syria$/iu, 'SY'],
  [/^dhofar ?, ?yemen$/iu, 'YE'],
  [/^doha ?, ?kuwait$/iu, 'KW'],
  [/^(?:bahla|sohar) ?,(?: ?punjab ?,)? ?pakistan$/iu, 'PK'],
  [/^(?:adliya ?, ?mumbai|riffa ?, ?mangalore)(?: ?, ?india)?$/iu, 'IN'],
  [/^(?:manama ?, ?oita|sakaka ?, ?nara)(?: ?, ?japan)?$/iu, 'JP'],
];
const gulfNamesake = (location: string): CountryCode | null => {
  const written = location.normalize('NFKC').trim();
  if (written.length > 60) return null;
  return GULF_NAMESAKES.find(([pattern]) => pattern.test(written))?.[1] ?? null;
};

/**
 * The country a job is in, from the most to the least certain sign: its location (a region or
 * well-known city, a US state code after a comma, a country name or code). A location that names a
 * place Alex can't place gives null, with no fallback. Only an empty location, or one of only
 * work-mode words ("Remote", "Hybrid"), goes on to the site's country domain, the language of its
 * form, and last the user's own country.
 */
export function jobCountryOf(posting: JobCountryInput): CountryCode | null {
  const namesake = gulfNamesake(posting.location);
  if (namesake !== null) return namesake;
  // "Remote - CI/CD": continuous integration and delivery, neither Ivory Coast nor the Congo.
  const input = {
    ...posting,
    location: withoutCommunes(guineasApart(posting.location).replace(/\bCI ?\/ ?CD\b/gi, ' '))
      // A word that names no place, so the location isn't read as empty.
      .replace(/(?:inland|inner) niger delta/giu, 'basin')
      // Six states of the US, not England.
      .replace(/(?<!\p{L})new england(?!\p{L})/giu, 'basin')
      .replace(NIGER_STATE, 'Nigeria')
      // A town in Israel, and one in India: neither Vanuatu's province nor Seychelles' island.
      .replace(/shefa[-' ’]+amr/giu, 'basin')
      .replace(/mah[eé](?=[ ,(]+(?:pondicherry|puducherry|kerala))/giu, 'basin')
      .replace(NIGER_AND_CHAD_WATERS, 'basin')
      .replace(NO_GULF_PLACE, 'basin')
      .replace(NO_LEVANT_PLACE, 'basin')
      .replace(N_DJAMENA, "N'Djamena"),
  };
  const text = normalize(input.location);
  if (NOT_MAINLAND.test(text)) return null;
  // "Dakar / Abidjan" is in two countries. One in the US beside another is read as before.
  if (input.location.includes('/')) {
    const codes = new Set(
      input.location
        .split('/')
        .map((location) => placeOf({ location, url: '', formLanguage: '', home: null }))
        .filter((code) => code !== null),
    );
    // "Toronto / London" may be London in Ontario: `fromBritishIsles` reads it.
    if (codes.has('CA')) codes.delete('GB');
    // "Atlanta, GA / Libreville": the code is Georgia's.
    if (codes.size > 1 && (!codes.has('US') || codes.has('GA'))) return null;
  }
  // "Kinshasa and Brazzaville", "Libreville, Gabon or Douala", "Conakry - Bangui".
  const joined = input.location.split(/ (?:and|or|et|ou|&|[-–—]) /i);
  if (joined.length > 1) {
    const codes = joined.map((location) =>
      placeOf({ location, url: '', formLanguage: '', home: null }),
    );
    if (
      new Set(codes).size > 1 &&
      codes.every((code) => code !== null) &&
      codes.some((code) => FRENCH_SPEAKING_AFRICA.has(code))
    )
      return null;
  }
  // Only a US state after a comma ("Odessa, TX", "Odessa, Texas") overrides: the US town.
  if (DISPUTED.test(text)) return fromStateCode(input.location) ?? fromStateName(input.location);
  if (UKRAINE.test(text)) {
    const state = fromStateCode(input.location) ?? fromStateName(input.location);
    if (state) return state;
    // A Ukrainian place beside a place of another country ("Moscow or Kyiv") is unknown. The rest
    // is read by `placeOf`, which never looks for Ukraine again, so this can't recurse.
    const rest = input.location.normalize('NFKC').replace(new RegExp(UKRAINE.source, 'giu'), ' ');
    const other =
      normalize(rest).replace(WORK_MODE, ' ').trim() === ''
        ? null
        : placeOf({ ...input, location: rest, url: '', home: null });
    return other && other !== 'UA' ? null : 'UA';
  }
  return placeOf(input);
}

interface JobCountryInput {
  location: string;
  url: string;
  /** The posting's language tag as given, such as "pt" or "pt-BR". */
  formLanguage: string;
  home: CountryCode | null;
}

/**
 * The posting's tag as one of Alex's codes, to find a single country from it: a regional tag is
 * its language (`ja-JP` is `ja`, so a remote job in Japanese is still in Japan). A Portuguese tag
 * counts only as written: a bare `pt` or `pt-AO` names no single country, only `pt-BR` does.
 */
function singleCountryTag(tag: string): LanguageCode | null {
  if (/^pt(?:[-_]|$)/i.test(tag))
    return LANGUAGE_CODES.find((code) => code.toLowerCase() === tag.toLowerCase()) ?? null;
  return formLanguageOf(tag, null);
}

/** Whether a text names a town of Canada: a well-known one, or one a province was written after. */
const isCanadianTown = (text: string) =>
  CANADIAN_TOWNS.has(normalize(text)) ||
  (isPlaceOf(text, 'CA') && !PROVINCE_NAMES.has(normalize(text)));

/** A posting tagged as Canadian English or French. */
const isTaggedCanadian = (tag: string) => /^(?:en|fr)[-_]CA$/i.test(tag);

/** "London, CA", "Hamilton CA": a town of Canada's names before a code that is also California's. */
function isTownBeforeCa(location: string): boolean {
  const all = parts(location).filter(
    ({ text }) => normalize(text).replace(WORK_MODE, ' ').trim() !== '',
  );
  const last = all.at(-1)?.text ?? '';
  const spaced = /^(.+) CA$/u.exec(last)?.[1];
  const town = spaced ?? (last === 'CA' ? all.at(-2)?.text : undefined);
  if (!town || PROVINCE_NAMES.has(normalize(town))) return false;
  return CANADIAN_TOWNS.has(normalize(town)) && !all.some((_, at) => isProvince(all, at));
}

/** Whether a part of a location is a province's code after a place it belongs to. */
function isProvince(all: readonly { text: string }[], at: number): boolean {
  const code = all[at]!.text;
  if (!PROVINCE_CODES.has(code)) return false;
  const before = at === 0 ? '' : all[at - 1]!.text;
  if (isCanadianTown(before)) return true;
  if (!PLAIN_PROVINCES.has(code)) return false;
  if (code === 'BC' && isPlaceOf(before, 'MX')) return false;
  const others = normalize(all.map(({ text }) => text).join(' '));
  if (Object.hasOwn(NOT_PROVINCE, code) && NOT_PROVINCE[code]!.test(others)) return false;
  // "…, BC, Mexico": another country after it says whose code it is.
  const after = all.slice(at + 1).map(({ text }) => codeOf(text));
  return !after.some((country) => country !== null && country !== 'CA');
}

/**
 * Canada, whose code is California's: 'CA' for a place in Canada, null where the text fits both
 * countries, and undefined when it says nothing of Canada and is read as any other.
 *
 * - "Toronto, ON", "Hamilton ON L8P 1A1", "London, ON, CA": a province after a place, or a Canadian
 *   postal code.
 * - "San Francisco, CA" is California; "Toronto, CA" and "Calgary, Alberta, CA" Canada. "London, CA"
 *   and "Richmond, CA" may be either, and so may a "CA" that isn't after a comma ("Remote - CA"):
 *   Canada when the site or the posting's language tag is Canadian (`canadian`), else neither.
 *   "Ontario, CA" is a city of California and a province: neither.
 */
function fromCanada(location: string, canadian: boolean): CountryCode | null | undefined {
  const bare = location.replace(CANADIAN_POSTCODE, ' ');
  if (bare !== location) return 'CA';
  const zip = STATE_AND_ZIP.exec(location);
  if (zip && US_STATES.has(zip[1]!)) return isCanadianSounding(location) ? null : undefined;
  // "London, ON or Remote": the way of working is no other place.
  const places = location.replace(/\s(?:or|and|ou|et|&)\s+(?=(?:remote|hybrid)(?!\p{L}))/giu, ', ');
  const all = parts(places).filter(
    ({ text }) => normalize(text).replace(WORK_MODE, ' ').trim() !== '',
  );
  // "Remote, ON" too, but never a code alone.
  if (parts(location).length > 1 && all.some((_, at) => isProvince(all, at))) return 'CA';
  // "Hamilton ON": the code after a space only behind a town of Canada.
  for (const { text } of all) {
    const spaced = /^(.+?) ([A-Z]{2})$/u.exec(text);
    if (spaced && PROVINCE_CODES.has(spaced[2]!) && isCanadianTown(spaced[1]!)) return 'CA';
  }
  if (isTownBeforeCa(location)) return canadian ? 'CA' : null;
  const last = all.at(-1);
  if (last?.text === 'CA') {
    const before = all.slice(0, -1).map(({ text }) => text);
    if (before.some((text) => isPlaceOf(text, 'CA') && !PROVINCE_NAMES.has(normalize(text))))
      return 'CA';
    const province = before.map((text) => normalize(text)).find((text) => PROVINCE_NAMES.has(text));
    if (province === 'ontario')
      return before.some((text) => CANADIAN_TOWNS.has(normalize(text))) ? 'CA' : null;
    if (province) return 'CA';
    if (!last.afterComma || parts(location).length === 1) return canadian ? 'CA' : null;
    return undefined;
  }
  // "Vancouver (WA)", "Vancouver - WA": the US town, however it is written.
  if (all.slice(1).some(({ text }) => US_STATES.has(text)) && isCanadianSounding(location))
    return all.some(({ text, afterComma }) => afterComma && US_STATES.has(text)) ? undefined : null;
  return undefined;
}

/** Whether a location would be read as Canada by the name of its town alone. */
const isCanadianSounding = (location: string) => fromRegion(location) === 'CA';

/** Whether a list of places holds both a Canadian and a US one: which form it is, nobody can tell. */
function inBothCanadaAndUs(input: JobCountryInput): boolean {
  const places = input.location.split(NEXT_PLACE).filter((place) => place.trim());
  if (places.length < 2) return false;
  const found = new Set(
    places.map((location) =>
      normalize(location).replace(WORK_MODE, ' ').trim() === ''
        ? null
        : placeOf({ location, url: '', formLanguage: '', home: null }),
    ),
  );
  return found.has('US') && (found.has('CA') || places.some(isTownBeforeCa));
}

/** Whether a text is a listed city of a country other than Australia and New Zealand. */
const isListedElsewhere = (text: string) =>
  Object.entries(CITIES).some(
    ([code, cities]) =>
      code !== 'AU' && code !== 'NZ' && cities.some((city) => normalize(city) === normalize(text)),
  );

/** Whether a text is a listed city of a country other than the United Kingdom and Ireland. */
const isListedOutsideBritishIsles = (text: string) =>
  Object.entries(CITIES).some(
    ([code, cities]) =>
      code !== 'GB' && code !== 'IE' && cities.some((city) => normalize(city) === normalize(text)),
  );

let cityCountries: Map<string, CountryCode | null> | null = null;
/** The country that lists a city, where only one does. */
function listedCityOf(text: string): CountryCode | null {
  if (!cityCountries) {
    cityCountries = new Map();
    for (const [code, cities] of Object.entries(CITIES))
      for (const city of new Set(cities.map(normalize)))
        cityCountries.set(city, cityCountries.has(city) ? null : code);
  }
  return cityCountries.get(normalize(text)) ?? null;
}
/** Whether a text is a listed city of any country. */
const isListedCity = (text: string) =>
  Object.values(CITIES).some((cities) =>
    cities.some((city) => normalize(city) === normalize(text)),
  );

/** A state of the US or a province of Canada, by its code in capitals or its name. */
const isStateOrProvince = (text: string) =>
  US_STATES.has(text) ||
  PROVINCE_CODES.has(text) ||
  US_STATE_NAMES.has(normalize(text)) ||
  PROVINCE_NAMES.has(normalize(text));

/** The country of a location with no Ukrainian or disputed place in it. */
function placeOf(asked: JobCountryInput, readsBritishIsles = true): CountryCode | null {
  const english =
    /^en(?![a-z])/i.test(asked.formLanguage) && !/^(?:GT|ES)$/.test(fromHost(asked.url) ?? '');
  const input = {
    ...asked,
    location: inNorthPacificNames(
      inMelanesianNames(
        inCaribbeanNames(
          withoutCaribbeanNamesakes(
            withoutNamesakes(
              tidySouthernCaribbean(inPacificNames(gulfLocation(inLevantNames(asked.location)))),
            ),
          ),
          english,
        ),
      ),
      fromHost(asked.url) === 'IN' || /^(?:en[-_]IN|hi|mr|te)(?:[-_]|$)/i.test(asked.formLanguage),
      /^(?:it|es|ca)(?:[-_]|$)/i.test(asked.formLanguage) &&
        !/^(?:IT|ES|MX)$/.test(fromHost(asked.url) ?? ''),
    ),
  };
  const language = singleCountryTag(input.formLanguage);
  const countries = language ? LANGUAGE_COUNTRIES[language] : [];
  const brazilHint =
    fromHost(input.url) === 'BR' || (countries.length === 1 && countries[0] === 'BR');
  // "Sorriso - MT", "Sinop/MT": Mato Grosso, not Malta.
  const mt = /^(\p{L}[\p{L} '’.-]*?) ?[(/–-] ?MT\)?$/u.exec(asked.location.trim());
  if (brazilHint && mt) {
    // "Sliema - MT" stays Malta, on a Brazilian site too.
    const town = placeOf({ location: mt[1]!, url: '', formLanguage: '', home: null });
    if (town === null || town === 'BR' || town === 'TR') return 'BR';
  }
  const indonesiaHint =
    fromHost(input.url) === 'ID' || (countries.length === 1 && countries[0] === 'ID');
  const own = normalize(input.location).replace(WORK_MODE, ' ').trim();
  const host = fromHost(input.url);
  const shared = Object.hasOwn(SHARED_NAMES, own) ? SHARED_NAMES[own] : undefined;
  const namesake = namesakeOnItsSite(own, input.url, input.formLanguage);
  if (namesake !== undefined) return namesake;
  if (Array.isArray(shared) && host && shared.includes(host)) return host;
  if (host && isTownOnItsOwnSite(host, own)) return host;
  // "Victoria" or "Mahe" on a .sc site, a domain that alone says nothing (`WORLD_TLDS`).
  if (shared?.includes('SC') && /\.sc$/i.test(URL.parse(input.url)?.hostname ?? '')) return 'SC';
  // "Georgetown" on a .gy or a .vc site, "San Ignacio" on a .bz one and "Grand Anse" on a .gd one, the same way.
  const vanity = /\.(bz|gy|vc|gd)$/i.exec(URL.parse(input.url)?.hostname ?? '')?.[1]?.toUpperCase();
  if (vanity && shared?.includes(vanity)) return vanity;
  // "Kingston" in a posting tagged `en-JM`, "Georgetown" in one tagged `en-GY`.
  const tag =
    /^en[-_](JM|BS|BZ|GY|TT|BB|GD|VC|AG|DM|KN|LC|FJ|PG|SB|WS|TO|TV|KI|NR|MH|FM|PW|KW|BH|OM|JO|PS|LB|LY|SO)$/i.exec(
      input.formLanguage,
    )?.[1];
  if (tag && shared?.includes(tag.toUpperCase())) return tag.toUpperCase();
  const maghreb = /^(?:ar|fr|en)[-_](MA|DZ|TN)$/i.exec(input.formLanguage)?.[1]?.toUpperCase();
  if (maghreb && shared?.includes(maghreb)) return maghreb;
  if (LUXEMBOURG_PROVINCE.test(own)) return 'BE';
  const caribbean = fromSouthernCaribbean(
    { location: input.location, formLanguage: input.formLanguage, host },
    (location) => placeOf({ location, url: '', formLanguage: '', home: null }),
    isStateOrProvince,
  );
  if (caribbean !== undefined) return caribbean;
  if (inBothCanadaAndUs(input)) return null;
  const canadianHint = host === 'CA' || isTaggedCanadian(input.formLanguage);
  const southern = fromSouthernAfrica(
    input.location,
    (location) => placeOf({ location, url: '', formLanguage: '', home: null }),
    isStateOrProvince,
  );
  if (southern !== undefined) return southern;
  if (
    besideEastAfrica(
      input.location,
      (location) => placeOf({ location, url: '', formLanguage: '', home: null }),
      codeOf,
      listedCityOf,
      isStateOrProvince,
    ) === null
  )
    return null;
  const southCentral = fromSouthCentralAfrica(
    input.location,
    (location) => placeOf({ location, url: '', formLanguage: '', home: null }),
    codeOf,
    listedCityOf,
    isStateOrProvince,
  );
  if (southCentral !== undefined) return southCentral;
  const levantNamesake = namesakeOfLevant(
    input.location,
    (location) => placeOf({ location, url: '', formLanguage: '', home: null }),
    codeOf,
    isStateOrProvince,
  );
  if (levantNamesake !== undefined) return levantNamesake;
  // Alone in a posting tagged for the United States, a town there as likely as the country.
  if (/^(?:lebanon|jordan)$/.test(own) && /^en[-_]US$/i.test(input.formLanguage))
    if (host !== 'LB' && host !== 'JO') return null;
  const omanOrAmman = fromOmanOrAmman(
    input.location,
    { host, formLanguage: input.formLanguage },
    (location) => placeOf({ location, url: '', formLanguage: '', home: null }),
  );
  if (omanOrAmman !== undefined) return omanOrAmman;
  if (
    besideKuwaitBahrainOman(
      input.location,
      (location) => placeOf({ location, url: '', formLanguage: '', home: null }),
      codeOf,
      listedCityOf,
      isStateOrProvince,
    ) === null
  )
    return null;
  if (
    besideLesothoEswatiniSudans(
      input.location,
      (location) => placeOf({ location, url: '', formLanguage: '', home: null }),
      codeOf,
      listedCityOf,
      isStateOrProvince,
    ) === null
  )
    return null;
  if (
    besideNeighbors(
      {
        here: LIBERIA_TO_MALTA,
        cities: { ...CITIES_ELSEWHERE, ...CITIES_BESIDE },
        inList: IN_A_LIST,
        namesakes: NAMESAKES_BESIDE,
      },
      input.location,
      (location) => placeOf({ location, url: '', formLanguage: '', home: null }),
      // "Bo" is a city of Sierra Leone, not Bolivia's code.
      (text) => (text === 'Bo' ? null : codeOf(text)),
      listedCityOf,
      isStateOrProvince,
    ) === null
  )
    return null;
  if (
    besideNeighbors(
      {
        here: CARIBBEAN,
        cities: { ...CITIES_ELSEWHERE, ...CITIES_BESIDE_THE_FOUR, ...CARIBBEAN_CITIES_BESIDE },
        inList: IN_A_CARIBBEAN_LIST,
        namesakes: joinSharedNames(CARIBBEAN_NAMESAKES, NAMESAKES_OF_THE_FOUR),
      },
      input.location,
      (location) => placeOf({ location, url: '', formLanguage: '', home: null }),
      // Saint Lucia's name in Spanish is a town's in Uruguay and elsewhere.
      (text) =>
        namedInSouthernCaribbean(text) ??
        (/^santa l[uú]c[ií]a$/iu.test(text) ? null : codeOf(text)),
      listedCityOf,
      isStateOrProvince,
    ) === null
  )
    return null;
  if (
    besideNeighbors(
      {
        here: FIJI_TO_SOLOMONS,
        cities: { ...CITIES_ELSEWHERE, ...CITIES_BESIDE_THE_THREE },
        inList: IN_A_MELANESIAN_LIST,
        namesakes: NAMESAKES_OF_THE_THREE,
      },
      input.location,
      (location) => placeOf({ location, url: '', formLanguage: '', home: null }),
      // "Ba" is a town in Fiji, not Bosnia's code; which Guinea "Guinea" is, `besideGuinea` reads.
      (text) => (text === 'Ba' || /^guinea$/iu.test(text) ? null : codeOf(text)),
      listedCityOf,
      isStateOrProvince,
    ) === null
  )
    return null;
  if (
    besideNeighbors(
      {
        here: SAMOA_TO_KIRIBATI,
        cities: { ...CITIES_ELSEWHERE, ...CITIES_BESIDE_THE_PACIFIC },
        inList: IN_A_PACIFIC_LIST,
        namesakes: NAMESAKES_OF_THE_PACIFIC,
      },
      input.location,
      (location) => placeOf({ location, url: '', formLanguage: '', home: null }),
      codeOf,
      listedCityOf,
      isStateOrProvince,
    ) === null
  )
    return null;
  if (
    besideNeighbors(
      {
        here: NAURU_TO_PALAU,
        cities: { ...CITIES_ELSEWHERE, ...CITIES_BESIDE_NAURU_TO_PALAU },
        inList: IN_A_NORTH_PACIFIC_LIST,
        namesakes: NAMESAKES_OF_NAURU_TO_PALAU,
      },
      input.location,
      (location) => placeOf({ location, url: '', formLanguage: '', home: null }),
      codeOf,
      listedCityOf,
      isStateOrProvince,
    ) === null
  )
    return null;
  if (
    besideNeighbors(
      {
        here: EMIRATES_AND_QATAR,
        cities: { ...CITIES_ELSEWHERE, ...CITIES_BESIDE_EMIRATES_AND_QATAR },
        inList: IN_A_GULF_LIST,
        namesakes: {},
      },
      input.location,
      (location) => placeOf({ location, url: '', formLanguage: '', home: null }),
      (text) => codeOf(text) ?? cityAndCountry(text, codeOf),
      listedCityOf,
      isStateOrProvince,
    ) === null
  )
    return null;
  // "Riyadh or Dubai", "Saudi Arabia / Bahrain".
  if (
    besideNeighbors(
      {
        here: SAUDI_ARABIA_AND_YEMEN,
        cities: { ...CITIES_ELSEWHERE, ...CITIES_BESIDE_SAUDI_ARABIA },
        namesakes: {},
      },
      input.location.replace(/\sأو\s/gu, ' or '),
      (location) => placeOf({ location, url: '', formLanguage: '', home: null }),
      codeOf,
      listedCityOf,
      isStateOrProvince,
    ) === null
  )
    return null;
  if (
    listsSeveralInFrench(input.location, (location) =>
      placeOf({ location, url: '', formLanguage: '', home: null }),
    )
  )
    return null;
  // "Erbil or Amman", "Iraq / Syria", "Amman or Beirut", "Lebanon / Cyprus", "Mogadishu or Nairobi".
  if (
    !inTheUnitedStates(input.location) &&
    besideNeighbors(
      {
        here: new Set([
          ...IRAQ_AND_SYRIA,
          ...JORDAN_PALESTINE_LEBANON,
          ...MOROCCO_ALGERIA_TUNISIA,
          ...LIBYA_MAURITANIA_SOMALIA,
        ]),
        cities: {
          ...CITIES_ELSEWHERE,
          ...CITIES_BESIDE_SAUDI_ARABIA,
          ...CITIES_BESIDE_IRAQ_AND_SYRIA,
          ...CITIES_BESIDE_JORDAN_PALESTINE_LEBANON,
          ...CITIES_BESIDE_MOROCCO_ALGERIA_TUNISIA,
          ...tripoliBeside(input.location),
          ...CITIES_BESIDE_LIBYA_MAURITANIA_SOMALIA,
        },
        namesakes: NAMESAKES_OF_MOROCCO_ALGERIA_TUNISIA,
      },
      input.location.replace(/رام الله و ?البيرة/gu, 'رام الله').replace(/\sأو\s/gu, ' or '),
      (location) => placeOf({ location, url: '', formLanguage: '', home: null }),
      codeOf,
      listedCityOf,
      isStateOrProvince,
    ) === null
  )
    return null;
  const british = readsBritishIsles
    ? fromBritishIsles(input.location, {
        place: (location) => placeOf({ location, url: '', formLanguage: '', home: null }),
        named: codeOf,
        isCity: isListedOutsideBritishIsles,
        isState: isStateOrProvince,
        isCanadianTown,
        host,
        canadian: canadianHint,
      })
    : undefined;
  // A list with the United States in it is read as it always was, or as no country.
  if (british === 'beside-us') return placeOf(input, false) === 'US' ? 'US' : null;
  if (british !== undefined) return british;
  const australasia = fromAustralasia(
    input.location,
    (location) => placeOf({ location, url: '', formLanguage: '', home: null }),
    codeOf,
    isListedElsewhere,
    isStateOrProvince,
  );
  if (australasia !== undefined) return australasia;
  const there = fromNigeriaGhanaPhilippines(
    input.location,
    (location) => placeOf({ location, url: '', formLanguage: '', home: null }),
    codeOf,
    isListedCity,
    isStateOrProvince,
  );
  if (there !== undefined) return there;
  const canada = fromCanada(input.location, canadianHint);
  if (canada !== undefined) return canada;
  // "Arlon, Luxembourg": a Belgian place with the province's name after it.
  const named = parts(input.location);
  if (
    named.length > 1 &&
    /^luxemb(?:ourg|urg)$/.test(normalize(named.at(-1)!.text)) &&
    named.slice(0, -1).some(({ text }) => isPlaceOf(text, 'BE'))
  )
    return 'BE';
  // "Imola (BO)": Bologna's code too, so Bolivia only after a Bolivian place or "Remote".
  if (named.length > 1 && named.at(-1)!.text === 'BO') {
    const before = named.slice(0, -1).map(({ text }) => text);
    const nowhere = normalize(before.join(' ')).replace(WORK_MODE, ' ').trim() === '';
    return nowhere || before.some((text) => isPlaceOf(text, 'BO')) ? 'BO' : null;
  }
  // "Savona, SV", "Ba Đình, HN", "Vinh, HT": an Italian province's code, Hanoi's and Hà Tĩnh's, so El
  // Salvador, Honduras and Haiti only after a place of theirs or "Remote"; otherwise the country of the place before, if any.
  const code = named.at(-1)?.text ?? '';
  if (named.length > 1 && (code === 'SV' || code === 'HN' || code === 'HT')) {
    const before = named.slice(0, -1).map(({ text }) => text);
    const nowhere = normalize(before.join(' ')).replace(WORK_MODE, ' ').trim() === '';
    if (nowhere || before.some((text) => codeOf(text) === code || isPlaceOf(text, code)))
      return code;
    return fromRegion(before.join(', '));
  }
  // "Texas - Paris", "Maine - Calais": the state comes first, and its town has a French one's name.
  if (
    named.length > 1 &&
    US_STATE_NAMES.has(normalize(named[0]!.text)) &&
    named.slice(1).every(({ text }) => fromRegion(text) === 'FR' && !/france/iu.test(text))
  )
    return 'US';
  // "Cassino (FR)", "Bulle, FR": Frosinone's code and the canton of Fribourg's too.
  if (named.length > 1 && code === 'FR') {
    const before = named.slice(0, -1).map(({ text }) => text);
    if (before.some((text) => FRIBOURG.test(normalize(text)) || isPlaceOf(text, 'CH'))) return 'CH';
    if (before.some((text) => FROSINONE.test(normalize(text)))) return null;
  }
  // "Mestre (VE)", "Venezia, VE - Hybrid": Venice's code too, so Venezuela only the same way.
  const located = named.filter(({ text }) => normalize(text).replace(WORK_MODE, ' ').trim() !== '');
  if (named.length > 1 && located.at(-1)?.text === 'VE') {
    const before = located.slice(0, -1).map(({ text }) => text);
    return before.length === 0 || before.some((text) => isPlaceOf(text, 'VE')) ? 'VE' : null;
  }
  // "Mbandaka, Équateur" is a province of the Democratic Republic of the Congo, not Ecuador.
  if (fromTownAndRegion(input.location) === 'CD') return 'CD';
  const last = fromLastPart(input.location, brazilHint, indonesiaHint);
  // "<place>, IN" or ", PR" that is neither a place of that code's country nor a known Indiana
  // town: unknown, never the US. "East London, EC" is no more Ecuador.
  const lastPart = parts(input.location).at(-1);
  if (!last && /^(?:IN|PR|EC)$/.test(lastPart?.text ?? '') && lastPart!.afterComma) return null;
  const placed =
    last ??
    fromStateName(input.location) ??
    fromTownAndRegion(input.location) ??
    fromRegion(input.location) ??
    fromStateCode(input.location) ??
    fromCountryName(input.location);
  if (placed)
    return besideMayotte(input.location, besideGuinea(input, besideCongo(input.location, placed)));
  // A place Alex can't place isn't the site's, the form's or the user's country.
  if (normalize(input.location).replace(WORK_MODE, ' ').trim() !== '') return null;
  const canadian = isTaggedCanadian(input.formLanguage) ? 'CA' : null;
  // A posting tagged as English of one of these countries, or as Afrikaans of South Africa or Namibia. Not `ar-SA`,
  // which sites everywhere use for any Arabic.
  const tagged =
    /^(?:en[-_](AU|NZ|GB|IE|ZA|NA|BW|KE|UG|TZ|NG|GH|PH|ZM|ZW|MW|MU|LS|SZ|SS|SD|LR|SL|GM|MT|JM|BS|BZ|GY|TT|BB|GD|VC|AG|DM|KN|LC|FJ|PG|SB|WS|TO|TV|KI|NR|MH|FM|PW|SA|YE|AE|QA|KW|BH|OM|IQ|SY|JO|PS|LB|LY|SO)|af[-_](ZA|NA)|(?:ar|fr|en)[-_](MA|DZ|TN)|(?:ar|fr)[-_](LB|MR)|ar[-_](SD|SS|YE|AE|QA|KW|BH|OM|IQ|SY|JO|PS|LY|SO))$/i
      .exec(input.formLanguage)
      ?.slice(1)
      .find(Boolean)
      ?.toUpperCase() ?? null;
  return (
    fromHost(input.url) ??
    canadian ??
    tagged ??
    (countries.length === 1 ? countries[0]! : null) ??
    input.home
  );
}
