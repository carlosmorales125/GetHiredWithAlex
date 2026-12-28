import { describe, expect, it } from 'vitest';
import { jobCountryOf } from '../../src/main/jobs/country';
import { COUNTRY_PACKS } from '../../src/shared/countries';
import { countryCodeOf } from '../../src/shared/countries/names';
import { formLanguageOf } from '../../src/shared/languages';

const of = (
  location: string,
  url = 'https://boards.greenhouse.io/x',
  formLanguage = 'en',
  home = null as string | null,
) => jobCountryOf({ location, url, formLanguage, home });

describe('jobCountryOf', () => {
  it('reads a US state code after a comma', () => {
    expect(of('Austin, TX')).toBe('US');
    expect(of('Indianapolis, IN')).toBe('US');
  });
  it('reads country names and codes', () => {
    expect(of('Berlin, Germany')).toBe('DE');
    expect(of('Remote - Deutschland')).toBe('DE');
    expect(of('DE')).toBe('DE');
    expect(of('東京, 日本')).toBe('JP');
  });
  it('tells Georgia the state from the country', () => {
    expect(of('Atlanta, Georgia')).toBe('US');
    expect(of('Georgia')).toBe('GE');
  });
  it('reads regions and well-known cities', () => {
    expect(of('Bengaluru, Karnataka')).toBe('IN');
    expect(of('Pune')).toBe('IN');
    expect(of('Remote in Ontario')).toBe('CA');
  });
  it('does not read a word like "in" as a country', () => {
    expect(of('Remote in the cloud')).toBeNull();
  });
  it('uses the site domain', () => {
    expect(of('Remote', 'https://jobs.example.co.in/x')).toBe('IN');
    expect(of('Remote', 'https://jobs.example.de/x')).toBe('DE');
    expect(of('Remote', 'https://jobs.example.co.uk/x')).toBe('GB');
    expect(of('Remote', 'https://jobs.example.com.br/x')).toBe('BR');
    expect(of('Remote', 'https://jobs.example.io/x')).toBeNull();
  });
  it('falls back to the form language, then home', () => {
    expect(of('Remote', 'https://boards.greenhouse.io/x', 'ja', 'US')).toBe('JP');
    expect(of('Remote', 'https://boards.greenhouse.io/x', 'en', 'US')).toBe('US');
    expect(of('Remote', 'https://jobs.example.io/x', 'en', null)).toBeNull();
  });
});

describe('jobCountryOf, fix round 1', () => {
  it('reads Indian cities with a state code as India, not the US', () => {
    expect(of('Mumbai, MH')).toBe('IN');
    expect(of('Chennai, TN')).toBe('IN');
    expect(of('Pune, MH')).toBe('IN');
  });
  it('keeps US places with a state code in the US', () => {
    expect(of('Roswell, GA')).toBe('US');
    expect(of('Paris, TX')).toBe('US');
    expect(of('Jordan, MN')).toBe('US');
    expect(of('Atlanta, Georgia')).toBe('US');
  });
  it('reads a short country code after a dash or in brackets', () => {
    expect(of('Remote - US')).toBe('US');
    expect(of('Remote - UK')).toBe('GB');
    expect(of('Remote - IN')).toBe('IN');
    expect(of('Remote (AU)')).toBe('AU');
  });
  it('gives null for a place Alex cannot place, without falling back', () => {
    expect(of('Hybrid - Aberdeen', 'https://jobs.example.co.in/x', 'ja', 'US')).toBeNull();
    expect(of('Smalltown', 'https://jobs.example.co.in/x', 'ja', 'US')).toBeNull();
    expect(of('Remote (EMEA)', 'https://jobs.example.co.in/x', 'ja', 'US')).toBeNull();
    expect(of('Remote - North America', 'https://jobs.example.co.in/x', 'ja', 'US')).toBeNull();
  });
  it('falls back only for an empty or work-mode-only location', () => {
    expect(of('Remote', 'https://jobs.example.co.in/x')).toBe('IN');
    expect(of('Hybrid / On-site', 'https://jobs.example.co.in/x')).toBe('IN');
    expect(of('Anywhere (Worldwide)', 'https://jobs.example.co.in/x')).toBe('IN');
    expect(of('Work from home', 'https://boards.greenhouse.io/x', 'ja', 'US')).toBe('JP');
    expect(of('Remote', 'https://boards.greenhouse.io/x', 'ja', 'US')).toBe('JP');
    expect(of('', 'https://boards.greenhouse.io/x', 'en', 'US')).toBe('US');
  });
});

describe('jobCountryOf, fix round 2', () => {
  it('keeps US places whose names are also Jamaican parishes in the US', () => {
    expect(of('Portland, OR')).toBe('US');
    expect(of('Manchester, NH')).toBe('US');
    expect(of('Hanover, NH')).toBe('US');
    expect(of('New York, NY')).toBe('US');
  });
  it('reads the last part first', () => {
    expect(of('Toronto, ON, Canada')).toBe('CA');
    expect(of('San Francisco, CA, United States')).toBe('US');
    expect(of('Portland, OR, USA')).toBe('US');
  });
  it("lets a place of the code's own country win", () => {
    expect(of('Berlin, DE')).toBe('DE');
    expect(of('Hyderabad, TS')).toBe('IN');
    expect(of('Mumbai, MH')).toBe('IN');
    expect(of('Pune, MH')).toBe('IN');
    expect(of('Chennai, TN')).toBe('IN');
    expect(of('Roswell, GA')).toBe('US');
    expect(of('Jordan, MN')).toBe('US');
  });
});

describe('the apply setup', () => {
  it('still loads a setup saved without a job country', async () => {
    const { fillSetupSchema } = await import('../../src/shared/apply');
    const old = {
      company: null,
      language: 'en',
      files: { resume: null, cover_letter: null },
      items: [],
      answers: [],
      resume: null,
      limits: { maxSteps: 80, maxMinutes: 20, maxCost: 0.5 },
    };
    expect(fillSetupSchema.parse(old).jobCountry ?? null).toBeNull();
    expect(fillSetupSchema.parse({ ...old, jobCountry: 'IN' }).jobCountry).toBe('IN');
  });
});

describe('jobCountryOf, final review fixes', () => {
  it('M2: reads "<Indian city>, IN" as India, and an unplaceable one as unknown', () => {
    for (const city of [
      'Kochi',
      'Indore',
      'Jaipur',
      'Lucknow',
      'Bhopal',
      'Nagpur',
      'Surat',
      'Vadodara',
      'Coimbatore',
      'Thiruvananthapuram',
      'Visakhapatnam',
      'Patna',
      'Chandigarh',
      'Bhubaneswar',
      'Guwahati',
      'Mysuru',
      'Mangaluru',
    ])
      expect(of(`${city}, IN`), city).toBe('IN');
    expect(of('Springfieldia, IN')).toBeNull();
    expect(of('Remote, IN')).toBeNull();
    for (const town of ['Carmel', 'Indianapolis', 'Fort Wayne', 'Bloomington', 'South Bend'])
      expect(of(`${town}, IN`), town).toBe('US');
    expect(of('Indianapolis, IN, USA')).toBe('US');
  });

  it('M1: tries the parts last to first, preferring a country Alex has a pack for', () => {
    expect(of('Kochi, Kerala')).toBe('IN');
    expect(of('Kochi')).toBe('IN');
    expect(of('Kochi, Kerala, India')).toBe('IN');
  });
});

describe('jobCountryOf, Japan, Brazil, Egypt, Indonesia and Vietnam', () => {
  const cases: [string, string | null][] = [
    ['Tokyo', 'JP'],
    ['東京都港区', 'JP'],
    ['大阪', 'JP'],
    ['Osaka, Japan', 'JP'],
    ['São Paulo, SP', 'BR'],
    ['Belém, PA', 'BR'],
    ['Curitiba, PR', 'BR'],
    ['Natal, RN', 'BR'],
    ['Cairo', 'EG'],
    ['القاهرة', 'EG'],
    ['الإسكندرية', 'EG'],
    ['Alexandria, Egypt', 'EG'],
    ['Jakarta Selatan', 'ID'],
    ['Jakarta Pusat', 'ID'],
    ['Surabaya', 'ID'],
    ['Hà Nội', 'VN'],
    ['TP. Hồ Chí Minh', 'VN'],
    ['HCMC', 'VN'],
    ['Da Nang', 'VN'],
    ['Đà Nẵng', 'VN'],
    ['Cairo, GA', 'US'],
    ['Cairo, IL', 'US'],
    ['Alexandria, VA', 'US'],
    ['Pittsburgh, PA', 'US'],
    ['San Juan, PR', 'US'],
    ['Alexandria', null],
  ];
  for (const [location, country] of cases) {
    it(`${location} is ${country}`, () => expect(of(location)).toBe(country));
  }
});

describe('jobCountryOf, Brazilian codes shared with US states', () => {
  const cases: [string, string | null][] = [
    ['Maringá, PR', 'BR'],
    ['Ponta Grossa, PR', 'BR'],
    ['Blumenau, SC', 'BR'],
    ['Santarém, PA', 'BR'],
    ['Cascavel, PR', 'BR'],
    ['Bayamón, PR', 'US'],
    ['San Juan, PR', 'US'],
    ['Somewhere, PR', null],
    ['Boston, MA', 'US'],
    ['Pittsburgh, PA', 'US'],
    ['Charleston, SC', 'US'],
    ['Mobile, AL', 'US'],
    ['Remote (Solo)', null],
    ['Remote (HCM)', null],
    ['Solo', 'ID'],
    ['HCM', 'VN'],
  ];
  for (const [location, country] of cases) {
    it(`${location} is ${country}`, () => expect(of(location)).toBe(country));
  }
  it('lets a pt-BR form or a .br site place an unlisted town', () => {
    expect(of('Xyzville, MA', 'https://x.example.com/', 'pt-BR')).toBe('BR');
    expect(of('Xyzville, SC', 'https://vagas.example.com.br/x')).toBe('BR');
    expect(of('Xyzville, SC')).toBe('US');
  });
});

describe('jobCountryOf, Indonesian places with the ID code', () => {
  const cases: [string, string | null][] = [
    ['BSD City, ID', 'ID'],
    ['Kota Solo, ID', 'ID'],
    ['Kabupaten Sleman, ID', 'ID'],
    ['Kota Bekasi, ID', 'ID'],
    ['Jakarta, ID', 'ID'],
    ['Boise, ID', 'US'],
    ["Coeur d'Alene, ID", 'US'],
    ['Rincón, PR', 'US'],
    ['Añasco, PR', 'US'],
    ['Loíza, PR', 'US'],
    ['Cataño, PR', 'US'],
    ['Peñuelas, PR', 'US'],
    ['Canóvanas, PR', 'US'],
  ];
  for (const [location, country] of cases) {
    it(`${location} is ${country}`, () => expect(of(location)).toBe(country));
  }
  it('lets an id form or a .id site place an unlisted town', () => {
    expect(of('Xyzville, ID', 'https://x.example.com/', 'id')).toBe('ID');
    expect(of('Xyzville, ID', 'https://karir.example.co.id/x')).toBe('ID');
  });
});

describe('jobCountryOf, Pakistan and Bangladesh', () => {
  const cases: [string, string | null][] = [
    ...[
      'Karachi',
      'Lahore',
      'Islamabad',
      'Rawalpindi',
      'Faisalabad',
      'Peshawar',
      'Multan',
      'Quetta',
      'Sialkot',
      'Karachi, Sindh',
      'Remote - Pakistan',
      'Lahore, Punjab',
      'Hyderabad, Sindh',
      'Hyderabad, Pakistan',
      'Peshawar, Khyber Pakhtunkhwa',
      'Quetta, Balochistan',
      'Gilgit-Baltistan',
      'Lahore, PK',
    ].map((l): [string, string] => [l, 'PK']),
    ...[
      'Dhaka',
      'Chittagong',
      'Chattogram',
      'Sylhet',
      'Khulna',
      'Rajshahi',
      'Gazipur',
      'Narayanganj',
      'Dhaka, Bangladesh',
      'Rangpur',
      'Barishal',
      'Mymensingh',
      'Dhaka, BD',
    ].map((l): [string, string] => [l, 'BD']),
    ['Hyderabad', 'IN'],
    ['Jalandhar, Punjab', 'IN'],
    ['Patiala, Punjab', 'IN'],
    ['Gujranwala, Punjab', 'PK'],
    ['Bahawalpur, Punjab', 'PK'],
    ['Punjab', null],
    ['Punjab, India', 'IN'],
    ['Punjab, Pakistan', 'PK'],
    ['Hyderabad, Telangana', 'IN'],
    ['Ludhiana, Punjab', 'IN'],
    ['Amritsar, Punjab', 'IN'],
    ['Kolkata, West Bengal', 'IN'],
    ['Lahore, PA', 'US'],
    ['Lucknow', 'IN'],
  ];
  for (const [location, country] of cases) {
    it(`${location} is ${country}`, () => expect(of(location)).toBe(country));
  }
  it('uses the .pk and .bd sites', () => {
    expect(of('Remote', 'https://jobs.example.com.pk/x')).toBe('PK');
    expect(of('Remote', 'https://jobs.example.com.bd/x')).toBe('BD');
  });
  it('reads the language of a form only when it names one country', () => {
    expect(of('Lucknow', 'https://x.example.com/', 'ur')).toBe('IN');
    expect(of('', 'https://x.example.com/', 'ur')).toBeNull();
    expect(of('', 'https://x.example.com/', 'bn')).toBeNull();
  });
});

describe('jobCountryOf for China and Singapore', () => {
  const cases: [string, string | null][] = [
    ...[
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
      '北京市朝阳区',
      'Shenzhen, Guangdong',
      'Shanghai, China',
      'Remote - China',
      'Beijing, CN',
      'Zhejiang',
      '广东省深圳市',
    ].map((l): [string, string] => [l, 'CN']),
    ...[
      'Singapore',
      'Singapore 018956',
      'Remote - Singapore',
      'Singapore, SG',
      'Jurong East',
      'One-North, Singapore',
      'Changi Business Park',
      'Tampines',
      'Raffles Place',
      'Marina Bay',
      'Tanjong Pagar',
      'Singapore, Singapore',
      '新加坡',
    ].map((l): [string, string] => [l, 'SG']),
    ['Canton, OH', 'US'],
    ['The Woodlands', null],
    ['Woodlands', null],
    ['The Woodlands, TX', 'US'],
    ['Woodlands, Singapore', 'SG'],
    ['Hong Kong or Shanghai', null],
    ['Remote, CN', 'CN'],
    ['Remote, SG', 'SG'],
    ['CN', 'CN'],
    ['SG', 'SG'],
    ['Shanghai, WV', 'US'],
    ['Hong Kong', null],
    ['Kowloon', null],
    ['Macau', null],
    ['澳门', null],
    ['Taipei', null],
    ['台北', null],
    ['Taiwan', null],
    ['Hong Kong, China', null],
  ];
  for (const [location, country] of cases) {
    it(`${location} is ${country}`, () => expect(of(location)).toBe(country));
  }
  it('never reads a Toronto Harbourfront job as Singapore', () => {
    expect(of('Harbourfront, Toronto, ON')).not.toBe('SG');
    expect(of('HarbourFront, Singapore')).toBe('SG');
  });
  it('matches Macau only as a whole word', () => {
    expect(of('Macaubas, Bahia, Brazil')).toBe('BR');
    expect(of('Macau')).toBeNull();
  });
  it('uses the .cn and .sg sites', () => {
    expect(of('Remote', 'https://jobs.example.com.cn/x')).toBe('CN');
    expect(of('Remote', 'https://jobs.example.com.sg/x')).toBe('SG');
  });
  it('reads a Chinese form only with a location or a site', () => {
    expect(of('', 'https://x.example.com/', 'zh-Hans')).toBeNull();
    expect(of('Singapore', 'https://x.example.com/', 'zh-Hans')).toBe('SG');
    expect(of('Shanghai', 'https://x.example.com/', 'zh-Hans')).toBe('CN');
    expect(of('', 'https://x.example.com.cn/', 'zh-Hans')).toBe('CN');
  });
});

describe('jobCountryOf, Russia, Belarus, Kazakhstan and Kyrgyzstan', () => {
  it('places Russian cities in both scripts', () => {
    for (const place of ['Moscow', 'Москва', 'Saint Petersburg, Russia', 'Санкт-Петербург']) {
      expect(of(place), place).toBe('RU');
    }
    for (const place of ['Novosibirsk', 'Екатеринбург', 'Kazan', 'Казань', 'Moscow, Russia']) {
      expect(of(place), place).toBe('RU');
    }
    expect(of('St. Petersburg, RU')).toBe('RU');
    expect(of('Remote, Russia')).toBe('RU');
    expect(of('Remote - Россия')).toBe('RU');
    expect(of('Российская Федерация')).toBe('RU');
  });
  it('lets a US state code win, as for Shanghai, WV', () => {
    expect(of('Moscow, ID')).toBe('US');
    expect(of('St. Petersburg, FL')).toBe('US');
    expect(of('Odessa, TX')).toBe('US');
  });
  it('leaves a bare St. Petersburg unknown', () => {
    expect(of('St. Petersburg')).toBeNull();
    expect(of('Saint Petersburg')).toBeNull();
    expect(of('St Petersburg')).toBeNull();
  });
  it('never reads a bare Brest as Belarus, since Brest is also in France', () => {
    expect(of('Brest', 'https://x.fr/jobs', 'fr')).not.toBe('BY');
    expect(of('Brest')).not.toBe('BY');
    expect(of('Brest, Belarus')).toBe('BY');
    expect(of('Брест')).toBe('BY');
    expect(of('Brest, France')).toBe('FR');
  });
  it('places Belarus, Kazakhstan and Kyrgyzstan', () => {
    expect(of('Minsk')).toBe('BY');
    expect(of('Минск')).toBe('BY');
    expect(of('Belarus')).toBe('BY');
    expect(of('Беларусь')).toBe('BY');
    expect(of('Almaty')).toBe('KZ');
    expect(of('Алматы')).toBe('KZ');
    expect(of('Astana')).toBe('KZ');
    expect(of('Астана')).toBe('KZ');
    expect(of('Kazakhstan')).toBe('KZ');
    expect(of('Казахстан')).toBe('KZ');
    expect(of('Bishkek')).toBe('KG');
    expect(of('Бишкек')).toBe('KG');
    expect(of('Kyrgyzstan')).toBe('KG');
    expect(of('Кыргызстан')).toBe('KG');
  });
  it('reads the sites', () => {
    expect(of('Remote', 'https://hh.ru/vacancy/1')).toBe('RU');
    expect(of('Remote', 'https://jobs.example.ru/x')).toBe('RU');
    expect(of('Remote', 'https://hh.kz/vacancy/1')).toBe('KZ');
    expect(of('Remote', 'https://rabota.by/vacancy/1')).toBe('BY');
    expect(of('Remote', 'https://jobs.example.by/x')).toBe('BY');
    expect(of('Remote', 'https://jobs.example.kg/x')).toBe('KG');
    expect(of('Remote', 'https://jobs.example.kz/x')).toBe('KZ');
  });
  it('places Ukrainian cities in Ukraine, never Russia', () => {
    for (const place of [
      'Kyiv',
      'Kiev',
      'Київ',
      'Киев',
      'Kharkiv',
      'Харьков',
      'Odesa',
      'Odessa',
      'Одесса',
      'Lviv',
      'Dnipro',
      'Ukraine',
      'Україна',
      'Украина',
      'Kyiv, Ukraine',
    ]) {
      expect(of(place), place).toBe('UA');
    }
    expect(of('Kyiv', 'https://jobs.example.ru/x')).toBe('UA');
    expect(of('Kyiv', 'https://hh.ru/x', 'ru', 'RU')).toBe('UA');
    expect(of('Odessa, TX')).toBe('US');
  });
  it('leaves disputed territories unknown', () => {
    const places = [
      'Sevastopol',
      'Севастополь',
      'Crimea',
      'Крым',
      'Simferopol',
      'Симферополь',
      'Donetsk',
      'Донецк',
      'Luhansk',
      'Lugansk',
      'Луганск',
      'Donetsk People’s Republic',
      'Луганская Народная Республика',
      'Republic of Crimea, Russia',
      'Crimea, Ukraine',
      'Moscow or Donetsk',
      'Kyiv or Donetsk',
    ];
    for (const place of places) expect(of(place), place).toBeNull();
    expect(of('Sevastopol', 'https://hh.ru/x', 'ru', 'RU')).toBeNull();
  });
  it('leaves a Ukrainian place beside a Russian one unknown', () => {
    expect(of('Moscow or Kyiv')).toBeNull();
    expect(of('Київ, Москва')).toBeNull();
  });
  it('keeps a country without a pack working', () => {
    expect(of('Berlin, Germany')).toBe('DE');
  });
});

describe('jobCountryOf, fix round 1 (Russia and neighbours)', () => {
  it('does not recurse forever on Ukrainian names the strip cannot see', () => {
    expect(of('ＫＹＩＶ')).toBe('UA');
    expect(of('Kyiv'.repeat(1) + ' Kyiv'.repeat(20000))).toBe('UA');
    expect(of('Kyiv-Kyiv/Kyiv (Kyiv)')).toBe('UA');
    expect(of('Ky.iv')).toBeNull();
    expect(of('ＫＹＩＶ, Москва')).toBeNull();
    expect(of('Ｄonetsk')).toBeNull();
  });
  it('lets an explicit other country beat the city list', () => {
    expect(of('Kazan, Turkey')).toBe('TR');
    expect(of('Samara, Kazakhstan')).toBe('KZ');
  });
  it('reads a spelled-out US state beside a Ukrainian or disputed name', () => {
    expect(of('Odessa, Texas')).toBe('US');
    expect(of('Donetsk, Texas')).toBe('US');
  });
  it('reads the Kyrgyz Republic', () => {
    expect(of('Kyrgyz Republic')).toBe('KG');
    expect(of('Bishkek, Kyrgyz Republic')).toBe('KG');
  });
});

describe('jobCountryOf, Germany, Austria, Switzerland, Liechtenstein, Luxembourg, Belgium, Netherlands', () => {
  it('reads the main cities in their local and English forms', () => {
    const cases: [string, string][] = [
      ['Berlin', 'DE'],
      ['München', 'DE'],
      ['Munich', 'DE'],
      ['Muenchen', 'DE'],
      ['Munich, Germany', 'DE'],
      ['Köln', 'DE'],
      ['Frankfurt am Main', 'DE'],
      ['Hamburg', 'DE'],
      ['Bayern', 'DE'],
      ['Wien', 'AT'],
      ['Vienna', 'AT'],
      ['Graz', 'AT'],
      ['Salzburg', 'AT'],
      ['Zürich', 'CH'],
      ['Zurich', 'CH'],
      ['Genève', 'CH'],
      ['Geneva', 'CH'],
      ['Basel', 'CH'],
      ['Lausanne', 'CH'],
      ['Vaduz', 'LI'],
      ['Luxembourg, Luxembourg', 'LU'],
      ['Luxembourg', 'LU'],
      ['Luxembourg City', 'LU'],
      ['Esch-sur-Alzette', 'LU'],
      ['Bruxelles', 'BE'],
      ['Brussel', 'BE'],
      ['Brussels', 'BE'],
      ['Antwerpen', 'BE'],
      ['Gent', 'BE'],
      ['Liège', 'BE'],
      ['Amsterdam', 'NL'],
      ['Den Haag', 'NL'],
      ['Rotterdam, Netherlands', 'NL'],
    ];
    for (const [place, country] of cases) expect(of(place), place).toBe(country);
  });
  it('reads a city with its country code or a Swiss or Belgian region', () => {
    expect(of('Wien, AT')).toBe('AT');
    expect(of('Zürich, CH')).toBe('CH');
    expect(of('Munich, DE')).toBe('DE');
    expect(of('Newark, DE')).toBe('US');
    expect(of('Remote - Germany')).toBe('DE');
    expect(of('Zürich oder Remote')).toBe('CH');
  });
  it('lets a US state win over a city of the same name', () => {
    for (const place of [
      'Berlin, NH',
      'Vienna, VA',
      'Geneva, IL',
      'Zurich, IL',
      'Hanover, NH',
      'Hamburg, NY',
      'Frankfurt, KY',
      'Berlin, New Hampshire',
      'Vienna, Virginia',
      'Geneva, Illinois',
      'Hamburg, New York',
      'Brussels, Wisconsin',
    ]) {
      expect(of(place), place).toBe('US');
    }
  });
  it('lets an explicit country beat a city of the same name', () => {
    expect(of('Vienna, Austria')).toBe('AT');
    expect(of('Geneva, Switzerland')).toBe('CH');
    expect(of('Berlin, Germany')).toBe('DE');
    expect(of('Brussels, Belgium')).toBe('BE');
    expect(of('Hanover, Germany')).toBe('DE');
  });
  it('tells Luxembourg the country from Luxembourg the Belgian province', () => {
    expect(of('Luxembourg')).toBe('LU');
    expect(of('Luxembourg province')).toBe('BE');
    expect(of('Province de Luxembourg')).toBe('BE');
    expect(of('Luxemburg (provincie)')).toBe('BE');
    expect(of('Provincie Luxemburg, België')).toBe('BE');
    expect(of('Arlon')).toBe('BE');
    expect(of('Arlon, Luxembourg')).toBe('BE');
    expect(of('Luxembourg', 'https://jobs.vdab.be/x')).toBe('BE');
    expect(of('Luxembourg', 'https://jobs.lu/x')).toBe('LU');
  });
  it('tells Freiburg in Germany from Fribourg in Switzerland', () => {
    expect(of('Freiburg')).toBe('DE');
    expect(of('Freiburg im Breisgau')).toBe('DE');
    expect(of('Fribourg')).toBe('CH');
    expect(of('Fribourg, Switzerland')).toBe('CH');
    expect(of('Freiburg', 'https://jobs.ch/x')).toBe('CH');
    expect(of('Freiburg', 'https://stepstone.de/x')).toBe('DE');
  });
  it('reads Frankfurt (Oder) as Germany', () => {
    expect(of('Frankfurt (Oder)')).toBe('DE');
    expect(of('Frankfurt/Oder')).toBe('DE');
    expect(of('Frankfurt an der Oder, Brandenburg')).toBe('DE');
  });
  it('reads the Netherlands as a known country with no pack', () => {
    expect(of('Netherlands')).toBe('NL');
    expect(of('Nederland')).toBe('NL');
    expect(of('Utrecht')).toBe('NL');
    expect(of('Remote', 'https://werkenbij.example.nl/x')).toBe('NL');
    expect(COUNTRY_PACKS.NL).toBeUndefined();
  });
  it('reads the countries by name in de, fr, nl and en', () => {
    const names: [string, string][] = [
      ['Deutschland', 'DE'],
      ['Allemagne', 'DE'],
      ['Duitsland', 'DE'],
      ['Österreich', 'AT'],
      ['Autriche', 'AT'],
      ['Oostenrijk', 'AT'],
      ['Schweiz', 'CH'],
      ['Suisse', 'CH'],
      ['Svizzera', 'CH'],
      ['Zwitserland', 'CH'],
      ['Liechtenstein', 'LI'],
      ['Luxemburg', 'LU'],
      ['Lëtzebuerg', 'LU'],
      ['Belgien', 'BE'],
      ['Belgique', 'BE'],
      ['België', 'BE'],
      ['Belgium', 'BE'],
      ['Niederlande', 'NL'],
      ['Pays-Bas', 'NL'],
      ['Nederland', 'NL'],
      ['The Netherlands', 'NL'],
    ];
    for (const [name, country] of names) expect(of(name), name).toBe(country);
    for (const [name, country] of names) expect(countryCodeOf(name), name).toBe(country);
  });
  it('reads the countries from their sites', () => {
    const sites: [string, string][] = [
      ['https://www.stepstone.de/jobs/x', 'DE'],
      ['https://www.karriere.at/jobs/x', 'AT'],
      ['https://www.jobs.ch/de/x', 'CH'],
      ['https://www.example.li/x', 'LI'],
      ['https://www.jobs.lu/x', 'LU'],
      ['https://www.vdab.be/x', 'BE'],
      ['https://www.example.de/x', 'DE'],
    ];
    for (const [url, country] of sites) expect(of('Remote', url), url).toBe(country);
  });
  it('lets a city of another known country beat the site', () => {
    expect(of('Wien', 'https://www.stepstone.de/x')).toBe('AT');
    expect(of('Berlin', 'https://www.jobs.ch/x')).toBe('DE');
  });
  it('leaves old results alone', () => {
    expect(of('Brest', 'https://x.fr/jobs', 'fr')).not.toBe('BY');
    expect(of('Brest')).not.toBe('BY');
    expect(of('Brest, Belarus')).toBe('BY');
    expect(of('Remote (EMEA)')).toBeNull();
    expect(of('Paris, TX')).toBe('US');
    expect(of('Moscow or Kyiv')).toBeNull();
  });
  it('does not read other places as these countries', () => {
    expect(of('Remote in the cloud')).toBeNull();
    expect(of('Hong Kong')).toBeNull();
  });
  it('never reads an Object property name as a place, with or without a site', () => {
    for (const place of ['constructor', '__proto__', 'toString', 'hasOwnProperty', 'valueOf']) {
      expect(() => of(place), place).not.toThrow();
      expect(of(place), place).toBeNull();
      expect(of(place, 'https://www.vdab.be/x'), place).toBeNull();
      expect(of(place, ''), place).toBeNull();
      expect(countryCodeOf(place), place).toBeNull();
    }
  });
  it('reads a city word followed or preceded by a street word as a street', () => {
    for (const place of [
      'Essen Road, Waterford',
      'Basel Street London',
      'Linz Ave',
      'Graz Lane',
      'Salzburg Way',
      'Namur Street',
      'Wien Strasse',
      'Mons Blvd',
      'Gent Rd',
      'Rue de Namur',
      'Avenue de Bruxelles',
      'Antwerp Laan',
    ]) {
      expect(['DE', 'CH', 'AT', 'BE']).not.toContain(of(place));
      expect(of(place), place).toBeNull();
    }
    expect(of('Bern Street, Sydney')).toBe('AU');
    expect(of('Bern')).toBe('CH');
    expect(of('Bern, Switzerland')).toBe('CH');
  });
  it('reads a label before a place, and a French street word only with its link word', () => {
    expect(of('Place: Berlin')).toBe('DE');
    expect(of('Place Berlin')).toBe('DE');
    expect(of('Location: Wien')).toBe('AT');
    expect(of('Ort: Zürich')).toBe('CH');
    expect(of('Avenue Bruxelles')).toBe('BE');
    expect(of('Place de la Gare, Genève')).toBe('CH');
    expect(of('Rue de Namur')).toBeNull();
    expect(of('Avenue de Bruxelles')).toBeNull();
  });
});

describe('jobCountryOf, Portugal and the Portuguese-speaking countries', () => {
  it('reads their cities, islands and regions', () => {
    const cases: [string, string][] = [
      ['Lisboa', 'PT'],
      ['Lisbon', 'PT'],
      ['Porto', 'PT'],
      ['Braga', 'PT'],
      ['Coimbra', 'PT'],
      ['Faro', 'PT'],
      ['Funchal', 'PT'],
      ['Ponta Delgada', 'PT'],
      ['Madeira', 'PT'],
      ['Açores', 'PT'],
      ['Azores', 'PT'],
      ['Beira Interior', 'PT'],
      ['Beira Alta', 'PT'],
      ['Beira Litoral, Portugal', 'PT'],
      ['Luanda', 'AO'],
      ['Benguela', 'AO'],
      ['Maputo', 'MZ'],
      ['Beira', 'MZ'],
      ['Beira, Moçambique', 'MZ'],
      ['Beira, Sofala', 'MZ'],
      ['Praia', 'CV'],
      ['Mindelo', 'CV'],
      ['Bissau', 'GW'],
      ['São Tomé', 'ST'],
      ['Sao Tome', 'ST'],
      ['Dili', 'TL'],
      ['Díli', 'TL'],
      ['East Timor', 'TL'],
      ['Timor Leste', 'TL'],
      ['Timor-Leste', 'TL'],
      ['Malabo', 'GQ'],
      ['Bata, Guinea Ecuatorial', 'GQ'],
      ['Santiago, Cabo Verde', 'CV'],
      ['Santiago, Chile', 'CL'],
      ['Gaza, Moçambique', 'MZ'],
    ];
    for (const [place, country] of cases) expect(of(place), place).toBe(country);
  });
  it('lets a US state, or a Brazilian city of a longer name, win', () => {
    for (const place of ['Lisbon, OH', 'Lisbon, ME', 'Lisbon, NH', 'Lisbon, Iowa', 'Lisbon, Ohio'])
      expect(of(place), place).toBe('US');
    for (const place of ['Porto Alegre', 'Porto Velho', 'Praia Grande'])
      expect(of(place), place).toBe('BR');
  });
  it('reads a longer name than Porto or Praia as its own place', () => {
    const cases: [string, string | null][] = [
      ['Porto Rico', of('Puerto Rico')],
      ['Remote, Porto Rico', of('Remote, Puerto Rico')],
      ['Porto Rico, Paraná', 'BR'],
      ['Praia da Rocha', 'PT'],
      ['Praia da Rocha, Portimão', 'PT'],
      ['Praia da Vitória, Açores', 'PT'],
      ['Praia do Forte', null],
      ['Praia de Botafogo, Rio de Janeiro', 'BR'],
      ['Porto Seguro', 'BR'],
      ['Porto Santo', 'PT'],
      ['Porto-Novo', null],
      ['Porto, Portugal', 'PT'],
      ['Porto e Lisboa', 'PT'],
      ['Porto Office', 'PT'],
      ['Praia', 'CV'],
      ['Praia, Santiago', 'CV'],
      ['Praia, Cabo Verde', 'CV'],
    ];
    for (const [place, country] of cases) expect(of(place), place).toBe(country);
  });
  it('never places a name several countries share on its own', () => {
    for (const place of [
      'Santiago',
      'Gaza',
      'Gaza Strip',
      'Sal',
      'Maio',
      'Fogo',
      'Brava',
      'Bata',
      'Timor',
      'São Vicente',
      'Sao Vicente',
      'Remote (Sal)',
      'Fogo Island',
    ]) {
      expect(['CV', 'MZ', 'GQ', 'TL'], place).not.toContain(of(place));
    }
    expect(of('Santiago de Compostela')).not.toBe('CV');
    expect(of('Remote (Beira)')).not.toBe('MZ');
  });
  it('reads a city beside the site of another country as the city', () => {
    expect(of('Lisboa', 'https://jobs.example.com.br/x')).toBe('PT');
    expect(of('Luanda', 'https://jobs.example.pt/x')).toBe('AO');
  });
  it('takes no country from vanity domains of Equatorial Guinea and São Tomé', () => {
    expect(of('Remote', 'https://jobs.example.gq/x')).toBeNull();
    expect(of('Remote', 'https://jobs.example.st/x')).toBeNull();
    expect(of('Remote', 'https://jobs.example.pt/x')).toBe('PT');
  });
  it('reads the posting tag as given: a bare "pt" names no single country', () => {
    expect(of('Remote', 'https://example.com/x', 'pt')).toBeNull();
    expect(of('Remote', 'https://example.com/x', 'pt-AO')).toBeNull();
    expect(of('Remote', 'https://example.com/x', 'pt-BR')).toBe('BR');
    expect(of('Remote', 'https://example.com/x', 'constructor')).toBeNull();
    expect(of('Remote', 'https://example.com/x', 'pt', 'PT')).toBe('PT');
  });
  it('reads a regional tag of a single-country language as its country', () => {
    expect(of('Remote', 'https://example.com/x', 'ja-JP')).toBe('JP');
    expect(of('Remote', 'https://example.com/x', 'id-ID')).toBe('ID');
    expect(of('Remote', 'https://example.com/x', 'vi-VN')).toBe('VN');
    expect(of('Remote', 'https://example.com/x', 'JA')).toBe('JP');
    // Still no single country from a Portuguese tag that isn't pt-BR.
    expect(of('Remote', 'https://example.com/x', 'pt-PT')).toBeNull();
    expect(of('Remote', 'https://example.com/x', 'pt-MZ')).toBeNull();
  });
});

describe('jobCountryOf, Argentina and Chile', () => {
  it('reads their cities, provinces and regions', () => {
    const cases: [string, string][] = [
      ['Buenos Aires', 'AR'],
      ['CABA', 'AR'],
      ['Ciudad Autónoma de Buenos Aires', 'AR'],
      ['Capital Federal, Argentina', 'AR'],
      ['Rosario', 'AR'],
      ['Rosario, Santa Fe', 'AR'],
      ['Mendoza', 'AR'],
      ['Mar del Plata, Buenos Aires', 'AR'],
      ['Santiago del Estero', 'AR'],
      ['Córdoba, Argentina', 'AR'],
      ['San Juan, Argentina', 'AR'],
      ['Santiago, Región Metropolitana', 'CL'],
      ['Santiago de Chile', 'CL'],
      ['Viña del Mar', 'CL'],
      ['Valparaíso', 'CL'],
      ['Concepción, Biobío', 'CL'],
      ['Antofagasta', 'CL'],
      ['Las Condes, Santiago', 'CL'],
      ['Puerto Montt, Los Lagos', 'CL'],
      // Never Lagos, in Nigeria.
      ['Los Lagos', 'CL'],
    ];
    for (const [place, country] of cases) expect(of(place), place).toBe(country);
  });
  it('never places a name several countries share on its own', () => {
    for (const place of [
      'Santiago',
      'Córdoba',
      'La Rioja',
      'Santa Cruz',
      'Santa Fe',
      'San Juan',
      'San Luis',
      'Formosa',
      'Misiones',
      'Río Negro',
      'Los Ríos',
      'Concepción',
      'Los Ángeles',
    ])
      expect(['AR', 'CL'], place).not.toContain(of(place));
  });
  it('leaves the US towns of the same names in the US', () => {
    for (const place of ['Santa Fe, NM', 'Santa Cruz, CA', 'La Plata, MD', 'Valparaiso, IN'])
      expect(of(place), place).toBe('US');
    expect(of('San Juan, PR')).toBe('US');
    expect(of('Valparaiso')).not.toBe('CL');
  });
  it('reads Santiago on a Chilean site as Chile', () => {
    expect(of('Santiago', 'https://empleos.example.cl/1')).toBe('CL');
    expect(of('Santiago', 'https://empleos.example.es/1')).not.toBe('CL');
  });
});

describe('Spain and Mexico', () => {
  const of = (location: string, url = 'https://boards.greenhouse.io/x') =>
    jobCountryOf({ location, url, formLanguage: 'es', home: null });
  it('reads their cities, regions and codes', () => {
    for (const place of [
      'Madrid',
      'Barcelona, España',
      'Sevilla, Andalucía',
      'Valencia, Spain',
      'Valencia, ES',
      'León, Castilla y León',
      'A Coruña',
      'Santiago de Compostela',
      'Paseo de la Castellana, Madrid',
    ])
      expect(of(place), place).toBe('ES');
    for (const place of [
      'Ciudad de México',
      'CDMX',
      'Mexico City',
      'Monterrey, NL',
      'Monterrey, Nuevo León',
      'Tijuana, BC',
      'Guadalajara, Jalisco',
      'Guadalajara, Jal.',
      'León, Guanajuato',
      'Mérida, Yucatán',
      'Remote, Mexico',
      'Cancún',
    ])
      expect(of(place), place).toBe('MX');
  });
  it('gives no country for a name several places share, unless the site tells', () => {
    for (const place of [
      'Valencia',
      'Guadalajara',
      'León',
      'Mérida',
      'Córdoba',
      'Granada',
      'Santiago',
      'Toledo',
      'Cartagena',
    ])
      expect(of(place), place).toBeNull();
    expect(of('Valencia', 'https://www.empresa.es/empleo')).toBe('ES');
    expect(of('Guadalajara', 'https://www.empresa.mx/empleo')).toBe('MX');
  });
  it('keeps US towns with these names in the US', () => {
    for (const place of [
      'Durango, CO',
      'Toledo, OH',
      'Valencia, CA',
      'Madrid, NM',
      'Mexico, MO',
      'Santa Fe, New Mexico',
      'New Mexico',
      'Laredo, TX',
      'Granada Hills, CA',
      'Camp Hill, PA',
    ])
      expect(of(place), place).toBe('US');
  });
});

describe('which Portuguese a form is read in, as the apply setup finds it', () => {
  // As `fillSetup` does: the country from the tag as given, then the variety from the country.
  const formOf = (location: string, tag: string) =>
    formLanguageOf(
      tag,
      jobCountryOf({
        location,
        url: 'https://boards.greenhouse.io/x',
        formLanguage: tag,
        home: null,
      }),
    );
  it('reads a job in Lisboa, Luanda or Maputo as pt-PT, whatever the tag', () => {
    for (const location of ['Lisboa', 'Luanda', 'Maputo'])
      for (const tag of ['pt', 'pt-BR', 'pt-AO']) expect(formOf(location, tag)).toBe('pt-PT');
  });
  it('reads a job in São Paulo as pt-BR, even when tagged pt-PT', () => {
    expect(formOf('São Paulo', 'pt-PT')).toBe('pt-BR');
    expect(formOf('São Paulo, SP', 'pt')).toBe('pt-BR');
  });
  it('reads a remote job by the tag alone', () => {
    expect(formOf('Remote', 'pt-BR')).toBe('pt-BR');
    expect(formOf('Remote', 'pt')).toBe('pt-BR');
    expect(formOf('Remote', 'pt-PT')).toBe('pt-PT');
  });
});

describe('jobCountryOf, Guatemala and Costa Rica', () => {
  it('reads their cities, and gives no country for "San José" or "Cartago" alone', () => {
    const cases: [string, string | null][] = [
      ['Ciudad de Guatemala', 'GT'],
      ['Guatemala, GT', 'GT'],
      ['León, GT', 'MX'],
      ['Heredia, Costa Rica', 'CR'],
      ['San José, CR', 'CR'],
      ['San José, CA', 'US'],
      ['San José', null],
      ['Cartago', null],
      ['Guadalupe', null],
    ];
    for (const [place, country] of cases) expect(of(place), place).toBe(country);
  });
});

describe('jobCountryOf, Nicaragua and Panama', () => {
  it('reads their cities, and leaves shared names, Pennsylvania, Pará and Northern Ireland alone', () => {
    const cases: [string, string | null][] = [
      ['Managua', 'NI'],
      ['Estelí', 'NI'],
      ['León, NI', 'NI'],
      ['León', null],
      ['Belfast, NI', null],
      ['Panamá', 'PA'],
      ['Panama City, Panama', 'PA'],
      ['Panama City, FL', 'US'],
      ['Panama City', null],
      ['Colón, PA', 'PA'],
      ['Colón', null],
      ['Philadelphia, PA', 'US'],
      ['Belém, PA', 'BR'],
    ];
    for (const [place, country] of cases) expect(of(place), place).toBe(country);
  });
});

describe('jobCountryOf, Colombia and Peru', () => {
  it('reads their cities, and leaves "CO" and "Lima" after a US place to the US', () => {
    const cases: [string, string | null][] = [
      ['Bogotá', 'CO'],
      ['Barranquilla', 'CO'],
      ['Cartagena, CO', 'CO'],
      ['Denver, CO', 'US'],
      ['Lima', 'PE'],
      ['Arequipa', 'PE'],
      ['Lima, OH', 'US'],
      ['Recife, PE', 'BR'],
      ['Cartagena', null],
    ];
    for (const [place, country] of cases) expect(of(place), place).toBe(country);
  });
});

describe('jobCountryOf, Bolivia and the Dominican Republic', () => {
  it('reads their cities, and leaves shared names and Bologna\'s "BO" unknown', () => {
    const cases: [string, string | null][] = [
      ['Cochabamba', 'BO'],
      ['Santa Cruz de la Sierra', 'BO'],
      ['La Paz, BO', 'BO'],
      ['Bologna, BO', null],
      ['La Paz', null],
      ['Santo Domingo', 'DO'],
      ['Punta Cana', 'DO'],
      ['Santiago, DO', 'DO'],
      ['Santiago, Chile', 'CL'],
      ['San Cristóbal', null],
    ];
    for (const [place, country] of cases) expect(of(place), place).toBe(country);
  });
});

describe('jobCountryOf, Paraguay and Venezuela', () => {
  const at = (location: string) =>
    jobCountryOf({ location, url: '', formLanguage: 'es', home: null });
  it.each<[string, string | null]>([
    ['Asunción, Paraguay', 'PY'],
    ['Ciudad del Este', 'PY'],
    ['Caracas', 'VE'],
    ['Maracaibo', 'VE'],
    ['Valencia, VE', 'VE'],
    ['Mestre, VE', null],
    ['Asunción', null],
    ['Trujillo', null],
    ['Concepción', null],
    ['Barcelona', 'ES'],
    ['Distrito Federal', null],
  ])('%s', (location, country) => {
    expect(at(location)).toBe(country);
  });
});

describe('jobCountryOf, Ivory Coast and Senegal', () => {
  it.each<[string, string | null]>([
    ["Abidjan, Côte d'Ivoire", 'CI'],
    ['Bouaké', 'CI'],
    ['Ivory Coast', 'CI'],
    ['Dakar', 'SN'],
    ['Thiès, Sénégal', 'SN'],
    ['Saint-Louis, SN', 'SN'],
    ['CI', null],
    ['CI/CD', null],
    ['Remote, CI', null],
    ['Zwickau, SN', null],
    ['Touba', null],
    ['Saint-Louis', null],
  ])('%s', (location, country) => {
    expect(jobCountryOf({ location, url: '', formLanguage: 'fr', home: null })).toBe(country);
  });
});

describe('jobCountryOf, Cameroon and Gabon', () => {
  it.each<[string, string | null]>([
    ['Douala, Cameroun', 'CM'],
    ['Yaoundé', 'CM'],
    ['Limbe, CM', 'CM'],
    ['Buea, South West', 'CM'],
    ['Libreville', 'GA'],
    ['Libreville, GA', 'GA'],
    ['Port-Gentil, Gabon', 'GA'],
    ['Atlanta, GA', 'US'],
    ['Remote, GA', 'US'],
    ['GA', null],
    ['Remote - GA', null],
    ['CM', null],
    ['Campeche, CM', 'MX'],
    ['Limbé', null],
    ['Littoral', null],
    ['North West', null],
  ])('%s', (location, country) => {
    expect(jobCountryOf({ location, url: '', formLanguage: 'fr', home: null })).toBe(country);
  });
});

describe('jobCountryOf, Mali and Burkina Faso', () => {
  it.each<[string, string | null]>([
    ['Bamako, Mali', 'ML'],
    ['Ségou', 'ML'],
    ['Gao, ML', 'ML'],
    ['Ouagadougou', 'BF'],
    ['Bobo-Dioulasso, Burkina Faso', 'BF'],
    ['Kadiogo', 'BF'],
    ['ML', null],
    ['Remote, ML', null],
    ['San Francisco, ML', null],
    ['Remote, BF', null],
    ['San', null],
    ['Nara', 'JP'],
  ])('%s', (location, country) => {
    expect(jobCountryOf({ location, url: '', formLanguage: 'fr', home: null })).toBe(country);
  });
});

describe('jobCountryOf, Benin and Togo', () => {
  it.each<[string, string | null]>([
    ['Cotonou', 'BJ'],
    ['Porto-Novo, Bénin', 'BJ'],
    ['Pobè, Plateau', 'BJ'],
    ['Lomé', 'TG'],
    ['Kara, Togo', 'TG'],
    // Nigeria's city, which has a pack now.
    ['Benin City', 'NG'],
    ['Benin City, Nigeria', 'NG'],
    ['Porto-Novo', null],
    ['Frauenfeld, TG', null],
    ['Beijing, BJ', 'CN'],
    ['Cotonou / Lomé', null],
  ])('%s', (location, country) => {
    expect(jobCountryOf({ location, url: '', formLanguage: 'fr', home: null })).toBe(country);
  });
});

describe('jobCountryOf, Madagascar, Seychelles and Vanuatu', () => {
  it.each<[string, string | null]>([
    ['Antananarivo', 'MG'],
    ['Sofia, Madagascar', 'MG'],
    ['Nosy Be', 'MG'],
    ['Belo Horizonte, MG', 'BR'],
    ['Varginha, MG', null],
    ['Victoria, Mahé', 'SC'],
    ['Praslin', 'SC'],
    ['Victoria', 'AU'],
    ['Charleston, SC', 'US'],
    ['Greenville, SC', 'US'],
    ['Florianópolis, SC', 'BR'],
    ['Mahe, India', 'IN'],
    ['Port Vila', 'VU'],
    ['Santo, Vanuatu', 'VU'],
    ['Santo Domingo', 'DO'],
    ['Vila Velha, ES', 'BR'],
    ['Paris / Antananarivo', null],
  ])('%s', (location, country) => {
    expect(jobCountryOf({ location, url: '', formLanguage: 'en', home: null })).toBe(country);
  });
});

describe('jobCountryOf, Burundi and Rwanda', () => {
  it.each<[string, string | null]>([
    ['Bujumbura', 'BI'],
    ['Gitega', 'BI'],
    ['Ngozi, Burundi', 'BI'],
    ['Nyanza, Burundi', 'BI'],
    ['Kigali', 'RW'],
    ['Gitega, Kigali', 'RW'],
    ['Musanze, Northern Province', 'RW'],
    ['Nyanza, Southern Province', 'RW'],
    ['Nyanza', null],
    ['Eastern Province', null],
    ['Remote - BI', null],
    ['Remote, RW', null],
    ['Biella (BI)', 'IT'],
    ['Bielefeld, BI', 'DE'],
    ['Kigali / Bujumbura', null],
    ['Rue du Rwanda, Bruxelles', 'BE'],
  ])('%s', (location, country) => {
    expect(jobCountryOf({ location, url: '', formLanguage: 'fr', home: null })).toBe(country);
  });
});

describe('jobCountryOf, Guinea and the Central African Republic', () => {
  it.each<[string, string | null]>([
    ['Conakry, Guinée', 'GN'],
    ['Labé', 'GN'],
    ['Mali, Guinée', 'GN'],
    ['Guinée', 'GN'],
    ['Guinée-Bissau', 'GW'],
    ['Guinée Bissau', 'GW'],
    ['Guinée équatoriale', 'GQ'],
    ['Malabo, Guinea', 'GQ'],
    ['Papua New Guinea', 'PG'],
    ['Papua', 'ID'],
    ['Conakry, Guinée-Bissau', null],
    ['Golfe de Guinée', null],
    ['Bangui', 'CF'],
    ['Bimbo, RCA', 'CF'],
    ['Centrafrique', 'CF'],
    ['Bangui, Ilocos Norte', 'PH'],
    ['GN', null],
    ['Remote, CF', null],
    ['RCA', null],
  ])('%s', (location, country) => {
    expect(jobCountryOf({ location, url: '', formLanguage: 'fr', home: null })).toBe(country);
  });
});

describe('jobCountryOf, Djibouti and the Comoros', () => {
  it.each<[string, string | null]>([
    ['Djibouti', 'DJ'],
    ['Djibouti, Djibouti', 'DJ'],
    ['Djibouti-ville', 'DJ'],
    ['Djibouti (République de)', 'DJ'],
    ['Djibouti, DJ', 'DJ'],
    ['Balbala', 'DJ'],
    ['Ali Sabieh', 'DJ'],
    ['Arta, Djibouti', 'DJ'],
    ['Arta, DJ', 'DJ'],
    ['PK 12, Djibouti', 'DJ'],
    ['جيبوتي', 'DJ'],
    ['جمهورية جيبوتي', 'DJ'],
    ['إقليم عرتا', 'DJ'],
    // A disc jockey, a street in Paris, and places elsewhere.
    ['DJ', null],
    ['Club DJ', null],
    ['Remote, DJ', null],
    ['Remote - DJ', null],
    ['DJ, Paris', 'FR'],
    ['Rue de Djibouti, Paris', 'FR'],
    ['Arta', null],
    ['Arta, Greece', 'GR'],
    ['دخيل', null],
    ['Tajoura, Libya', 'LY'],
    ['Djibouti ou Éthiopie', null],
    ['Moroni', 'KM'],
    ['Moroni, Comores', 'KM'],
    ['Moroni, KM', 'KM'],
    ['Mutsamudu, Anjouan', 'KM'],
    ['Grande Comore', 'KM'],
    ['Mwali, KM', 'KM'],
    ['Domoni, Comores', 'KM'],
    ['Union des Comores', 'KM'],
    ['Comores (Union des)', 'KM'],
    ['Remote (Comoros)', 'KM'],
    ['جزر القمر', 'KM'],
    ['موروني', 'KM'],
    // Kilometres, a town of Utah, the moon, and a street in Marseille.
    ['KM', null],
    ['5 KM', null],
    ['Remote, KM', null],
    ['KM 5, Bangui', 'CF'],
    ['Marseille, 13 KM', 'FR'],
    ['Moroni, UT', 'US'],
    ['Moroni, Utah', 'US'],
    ['Domoni', null],
    ['Domoni, Fiji', 'FJ'],
    ['القمر', null],
    ['Avenue des Comores', null],
    ['Avenue des Comores, Marseille', 'FR'],
    ['Paris / Moroni', null],
    // Mayotte is its own, and with another island it is neither.
    ['Mayotte', 'YT'],
    ['Mayotte, Comores', 'YT'],
    ['Dzaoudzi, Comores', 'YT'],
    ['Archipel des Comores, Mayotte', 'YT'],
    ['مايوت، جزر القمر', 'YT'],
    ['Moroni, Mayotte', null],
    ['Mayotte, Anjouan', null],
  ])('%s', (location, country) => {
    expect(jobCountryOf({ location, url: '', formLanguage: 'fr', home: null })).toBe(country);
  });

  it("reads Djibouti's government's sites, never the disc jockeys' ones", () => {
    const site = (url: string) =>
      jobCountryOf({ location: 'Remote', url, formLanguage: 'fr', home: null });
    expect(site('https://emploi.gouv.dj/1')).toBe('DJ');
    expect(site('https://mix.dj/1')).toBeNull();
    expect(site('https://jobs.example.km/1')).toBe('KM');
  });
});

describe('jobCountryOf, Niger and Chad', () => {
  it.each<[string, string | null]>([
    // Never Nigeria or its Niger State.
    ['Niger', 'NE'],
    ['Niamey', 'NE'],
    ['Niamey, Niger', 'NE'],
    ['Niamey, NE', 'NE'],
    ['Zinder', 'NE'],
    ['Gaya, Niger', 'NE'],
    ['République du Niger', 'NE'],
    ['Remote (Niger)', 'NE'],
    ['النيجر', 'NE'],
    ['Niger State', 'NG'],
    ['Niger, Nigeria', 'NG'],
    ['Minna, Niger', 'NG'],
    ['Minna, Niger State', 'NG'],
    ['Niger Delta', 'NG'],
    ['Lagos, Nigeria', 'NG'],
    // Nebraska.
    ['Omaha, NE', 'US'],
    ['Remote, NE', 'US'],
    ['NE', null],
    // The river, and Mali's part of it.
    ['Boucle du Niger', null],
    ['Office du Niger, Ségou', 'ML'],
    ['Avenue du Niger, Bamako', 'ML'],
    ["N'Djamena", 'TD'],
    ['N’Djamena', 'TD'],
    ['Nʼdjaména', 'TD'],
    ['N`Djamena', 'TD'],
    ['NDJAMENA', 'TD'],
    ['N Djamena', 'TD'],
    ['Moundou, Tchad', 'TD'],
    ['Abéché', 'TD'],
    ['Logone Oriental', 'TD'],
    ['Moundou, TD', 'TD'],
    ['Mao, Tchad', 'TD'],
    ['Lac, Tchad', 'TD'],
    ['Remote, Chad', 'TD'],
    ['انجمينا', 'TD'],
    ['أنجمينا، تشاد', 'TD'],
    ['ولاية كانم', 'TD'],
    // A bank, a lake, and names others share.
    ['TD', null],
    ['TD Bank', null],
    ['Remote, TD', null],
    ['TD Bank, Toronto, ON', 'CA'],
    ['Lac', null],
    ['Lake Chad', null],
    ['Fond du Lac, WI', 'US'],
    ['Lac-Mégantic, QC', 'CA'],
    ['Mao', null],
    ['Sila', null],
    ['Fada', null],
    ['Fada, BF', 'BF'],
    ['Rue du Tchad, Paris', 'FR'],
    ['Kousseri', 'CM'],
    ["Niamey / N'Djamena", null],
    ['Niger or Chad', null],
  ])('%s', (location, country) => {
    expect(jobCountryOf({ location, url: '', formLanguage: 'fr', home: null })).toBe(country);
  });

  it('reads "Niger" on a Nigerian site as the state', () => {
    const site = (location: string, url: string) =>
      jobCountryOf({ location, url, formLanguage: 'en', home: null });
    expect(site('Niger', 'https://jobs.example.ng/1')).toBe('NG');
    expect(site('Niger', 'https://jobs.example.ne/1')).toBe('NE');
    expect(site('Remote', 'https://jobs.example.ne/1')).toBe('NE');
    expect(site('Remote', 'https://jobs.example.td/1')).toBe('TD');
  });
});

describe('jobCountryOf, the two Congos', () => {
  it.each<[string, string | null]>([
    ['Kinshasa', 'CD'],
    ['Kinshasa, Congo', 'CD'],
    ['Kinshasa, Gombe', 'CD'],
    ['Lubumbashi, RDC', 'CD'],
    ['Goma, Nord-Kivu', 'CD'],
    ['Mbandaka, Équateur', 'CD'],
    ['Brazzaville', 'CG'],
    ['Pointe-Noire, Congo', 'CG'],
    ['Oyo, Cuvette', 'CG'],
    ['République du Congo', 'CG'],
    ['République démocratique du Congo', 'CD'],
    ['Congo', null],
    ['CD', null],
    ['CG', null],
    ['Oyo, Congo', null],
    ['Kinshasa / Brazzaville', null],
    ['Raipur, CG', 'IN'],
    ['Quito, Équateur', 'EC'],
  ])('%s', (location, country) => {
    expect(jobCountryOf({ location, url: '', formLanguage: 'fr', home: null })).toBe(country);
  });
});

describe('jobCountryOf, Ecuador and Uruguay', () => {
  it('reads their cities, and leaves shared names to the place beside them', () => {
    const cases: [string, string | null][] = [
      ['Quito', 'EC'],
      ['Guayaquil, Guayas', 'EC'],
      ['East London, EC', null],
      ['Montevideo', 'UY'],
      ['Montevideo, MN', 'US'],
      ['Florida', null],
      ['Miami, Florida', 'US'],
      ['Florida, Uruguay', 'UY'],
      ['Concepción del Uruguay', 'AR'],
    ];
    for (const [place, country] of cases) expect(of(place), place).toBe(country);
  });
});

describe('jobCountryOf, El Salvador and Honduras', () => {
  it('reads their cities, and leaves shared names and codes to the place beside them', () => {
    const cases: [string, string | null][] = [
      ['San Salvador, El Salvador', 'SV'],
      ['Santa Tecla', 'SV'],
      ['Santa Ana, SV', 'SV'],
      ['Savona, SV', 'IT'],
      ['Santa Ana, CA', 'US'],
      ['San Salvador de Jujuy', 'AR'],
      ['San Salvador', null],
      ['Salvador', 'BR'],
      ['Tegucigalpa', 'HN'],
      ['San Pedro Sula, HN', 'HN'],
      ['Ba Đình, HN', null],
      ['Colón', null],
    ];
    for (const [place, country] of cases) expect(of(place), place).toBe(country);
  });
});

describe('jobCountryOf, Canada and Haiti', () => {
  it('reads provinces and towns, and leaves "CA" to California', () => {
    const cases: [string, string | null][] = [
      ['Toronto, ON', 'CA'],
      ['London, ON', 'CA'],
      ['Montréal, QC', 'CA'],
      ['Toronto, ON, CA', 'CA'],
      ['San Francisco, CA', 'US'],
      ['London, CA', null],
      ['Hamilton, CA', null],
      ['Remote, CA', 'US'],
      ['Ontario, CA', null],
      ['Ontario, California', 'US'],
      ['Vancouver, WA', 'US'],
      ['Toronto, ON or New York, NY', null],
      ['London', 'GB'],
      ['Port-au-Prince', 'HT'],
      ['Delmas, HT', 'HT'],
      ['Delmas', null],
      ['Little Haiti, Miami, FL', 'US'],
    ];
    for (const [place, country] of cases) expect(of(place), place).toBe(country);
  });
});

describe('jobCountryOf, France and Monaco', () => {
  it('reads their cities, and leaves shared names and codes to the place beside them', () => {
    const cases: [string, string | null][] = [
      ['Paris', 'FR'],
      ['Paris, TX', 'US'],
      ['Paris, Ontario', 'CA'],
      ['Lyon, FR', 'FR'],
      ['Nice (06)', 'FR'],
      ['Nice office', null],
      ['Orleans, MA', 'US'],
      ['Brest', null],
      ['Bayonne', null],
      ['Lille, Belgium', 'BE'],
      ['Saint-Denis', null],
      ['Saint-Denis, La Réunion', 'RE'],
      ['Fort-de-France, Martinique', 'MQ'],
      ['Bulle, FR', 'CH'],
      ['Cassino (FR)', null],
      ['Grande-Bretagne', null],
      ['Monaco', 'MC'],
      ['Macerata, MC', 'IT'],
      ['Cancún, MC', 'MX'],
      ['Remote (MC)', null],
      ['Monaco di Baviera', 'DE'],
      ['Rue de Monaco, Bruxelles', 'BE'],
    ];
    for (const [place, country] of cases) expect(of(place), place).toBe(country);
    expect(of('Remote', 'https://careers.acme.fr/1')).toBe('FR');
    expect(of('Remote', 'https://careers.acme.mc/1')).toBe('MC');
  });
});

describe('jobCountryOf, French names in North America', () => {
  it('leaves them to the state or province', () => {
    const cases: [string, string | null][] = [
      ['Texas - Paris', 'US'],
      ['Maine - Calais', 'US'],
      ['Kentucky - Versailles', 'US'],
      ['Paris, TX', 'US'],
      ['Saint-Malo, Québec', 'CA'],
      ['Avignon, QC', 'CA'],
      ['Paris, Ontario', 'CA'],
      ['Paris', 'FR'],
      ['Cannes, FR', 'FR'],
    ];
    for (const [place, country] of cases) expect(of(place), place).toBe(country);
  });
});

describe('names the four English-speaking countries share', () => {
  it.each([
    ['Liverpool, NSW', 'AU'],
    ['Swansea, TAS', 'AU'],
    ['Mandeville, Manchester', 'JM'],
    ['Edinburgh IN', null],
    ['Wellington - Ohio', 'US'],
    ['Sydney - Ohio', 'US'],
    ['Perth - WA', 'AU'],
    ['London, Manchester, Birmingham', 'GB'],
    ['Sydney - London', null],
  ])('%s: %s', (location, country) => {
    expect(jobCountryOf({ location, url: '', formLanguage: '', home: null })).toBe(country);
  });

  it('reads Manchester on a Jamaican site as the parish', () => {
    const url = 'https://jobs.example.com.jm/1';
    expect(jobCountryOf({ location: 'Manchester', url, formLanguage: '', home: null })).toBe('JM');
  });
});
