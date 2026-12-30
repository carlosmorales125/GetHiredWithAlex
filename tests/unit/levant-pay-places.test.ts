import { describe, expect, it } from 'vitest';
import { checkFill } from '../../src/main/harness/guards/fill';
import type { FormLanguage } from '@shared/languages';
import { jobCountryOf } from '../../src/main/jobs/country';
import { resolveField, type FormField, type Profile } from '../../src/main/fill/resolve';
import { fullProfile, item } from '../fixtures/forms/common-fields';

const FIVE = ['IQ', 'SY', 'JO', 'PS', 'LB'] as const;
const GULF = ['SA', 'YE', 'AE', 'QA', 'KW', 'BH', 'OM'] as const;
type Code = (typeof FIVE)[number] | (typeof GULF)[number];
/** Each country's own money, a home there and a phone. */
const HOMES: Record<Code, readonly [money: string, city: string, region: string, phone: string]> = {
  IQ: ['IQD', 'Baghdad', 'Baghdad', '+964 780 123 4567'],
  SY: ['SYP', 'Damascus', 'Damascus', '+963 944 123 456'],
  JO: ['JOD', 'Amman', 'Amman', '+962 79 123 4567'],
  PS: ['ILS', 'Ramallah', 'Ramallah and al-Bireh', '+970 599 123 456'],
  LB: ['LBP', 'Beirut', 'Beirut', '+961 70 123 456'],
  SA: ['SAR', 'Riyadh', 'Riyadh', '+966 55 123 4567'],
  YE: ['YER', 'Sanaa', "Sana'a City", '+967 771 234 567'],
  AE: ['AED', 'Dubai', 'Dubai', '+971 50 123 4567'],
  QA: ['QAR', 'Doha', '', '+974 5512 3456'],
  KW: ['KWD', 'Salmiya', 'Hawalli', '+965 9123 4567'],
  BH: ['BHD', 'Manama', 'Capital', '+973 3312 3456'],
  OM: ['OMR', 'Muscat', 'Muscat', '+968 9212 3456'],
};
const others = fullProfile.filter(
  ({ kind }) => !['address', 'person', 'availability', 'authorization', 'phone'].includes(kind),
);
const on = (
  code: Code,
  {
    money = HOMES[code][0],
    amount = 1500,
    language = 'en',
    names = ['Omar', 'Haddad'],
  }: { money?: string; amount?: number; language?: FormLanguage; names?: [string, string] } = {},
): Profile => ({
  items: [
    ...others,
    item('person', { firstName: names[0], middleName: '', lastName: names[1], country: code }),
    item('address', {
      street: 'Garden Street 12',
      area: '',
      city: HOMES[code][1],
      region: HOMES[code][2],
      postalCode: '',
      country: code,
    }),
    item('phone', { number: HOMES[code][3], primary: true }),
    item('availability', { salaryAmount: amount, salaryPeriod: 'month', salaryCurrency: money }),
  ],
  bank: () => null,
  language,
  now: new Date('2026-12-28'),
  jobCountry: code,
});
const fill = (field: FormField | string, profile: Profile) => {
  const found = resolveField(
    typeof field === 'string' ? { label: field, type: 'text' } : field,
    profile,
  );
  return found.kind === 'fill' ? found.value : found.kind;
};
const pick = (label: string, options: string[], profile: Profile) =>
  fill({ label, type: 'select', options }, profile);
const ar = (code: Code, more = {}) => on(code, { language: 'ar', ...more });
const fr = (code: Code, more = {}) => on(code, { language: 'fr', ...more });

describe('pay fills only in the money saved', () => {
  /** Money no country of the twelve has, in the ways labels write it. */
  const ELSEWHERE = [
    ...[
      '£',
      '€',
      'TL',
      'T.L.',
      'DT',
      'D.T.',
      'LE',
      'L.E.',
      'Tunisian dinars',
      'SEK',
      'Turkish lira',
    ],
    ...['Swedish krona', 'Iranian rials', 'Algerian dinars', 'C$', 'XYZ', '₺', '₹'],
  ];
  it('no sign, code or short name of another money, in the five and the Gulf', () => {
    const filled = [...FIVE, ...GULF].flatMap((code) =>
      ELSEWHERE.flatMap((money) =>
        [
          `Expected monthly salary (${money})`,
          `Expected monthly salary in ${money}`,
          `Expected monthly salary - ${money}`,
        ]
          .filter((label) => /^\d/.test(fill(label, on(code))))
          .map((label) => `${code} ${label}`),
      ),
    );
    expect(filled).toEqual([]);
  });

  it('nor the money of a neighbor', () => {
    const SHORT: [string, Code | null][] = [
      ...([
        ['S.P.', 'SY'],
        ['L.S.', 'SY'],
        ['SP', 'SY'],
        ['L.L.', 'LB'],
        ['LL', 'LB'],
        ['ID', 'IQ'],
        ['I.D.', 'IQ'],
        ['JD', 'JO'],
        ['₪', 'PS'],
        ['$', null],
      ] as [string, Code | null][]),
    ];
    const filled = [...FIVE, ...GULF].flatMap((code) =>
      SHORT.filter(([, own]) => own !== code)
        .map(([money]) => `Expected monthly salary (${money})`)
        .filter((label) => /^\d/.test(fill(label, on(code))))
        .map((label) => `${code} ${label}`),
    );
    expect(filled).toEqual([]);
    expect(fill('Expected monthly salary (Rials)', on('JO'))).toBe('ask');
    expect(fill('Expected monthly salary (riyals)', on('IQ'))).toBe('ask');
  });

  it('nor in an Arabic label, whose signs were not read', () => {
    const filled = [...FIVE, ...GULF].flatMap((code) =>
      ['$', '€', '£', '₪', 'TL', 'S.P.']
        .filter(
          (money) => !(money === '₪' && code === 'PS') && !(money === 'S.P.' && code === 'SY'),
        )
        .flatMap((money) => [
          `الراتب الشهري المتوقع (${money})`,
          `الراتب المتوقع شهريا ${money}`,
          `الراتب الشهري المتوقع / Expected monthly salary (${money})`,
        ])
        .filter((label) => /^\d/.test(fill(label, ar(code))))
        .map((label) => `${code} ${label}`),
    );
    expect(filled).toEqual([]);
  });

  it('but still in the saved one', () => {
    for (const [code, labels] of [
      ['JO', ['Expected monthly salary', 'Expected monthly salary (JOD)']],
      ['JO', ['Expected monthly salary (JD)', 'Expected monthly salary in Jordanian dinars']],
      [
        'JO',
        ['الراتب الشهري المتوقع', 'الراتب الشهري المتوقع بالدينار', 'الراتب الشهري المتوقع (JOD)'],
      ],
      ['IQ', ['Expected monthly salary (IQD)', 'Expected monthly salary in dinars']],
      ['SY', ['Expected monthly salary (SYP)', 'Expected monthly salary (S.P.)']],
      ['PS', ['Expected monthly salary (₪)', 'Expected monthly salary (NIS)']],
      ['LB', ['Expected monthly salary (LBP)', 'Expected monthly salary (L.L.)']],
      [
        'SA',
        [
          'Expected monthly salary',
          'Expected monthly salary (SR)',
          'Expected monthly salary (S.R.)',
        ],
      ],
      ['SA', ['Expected monthly salary (riyals)', 'Expected monthly salary (numbers only)']],
      [
        'AE',
        [
          'Expected monthly salary (AED)',
          'Expected monthly salary (Dhs)',
          'Expected salary (UAE) monthly',
        ],
      ],
      ['QA', ['Expected monthly salary (QR)', 'Expected monthly salary (QAR)']],
      ['KW', ['Expected monthly salary (KD)', 'Expected monthly salary in K.D.']],
      ['BH', ['Expected monthly salary (BD)', 'الراتب الشهري المتوقع بالدينار البحريني']],
      ['OM', ['Expected monthly salary (RO)', 'Expected monthly salary (Omani rials)']],
      ['YE', ['Expected monthly salary (YER)', 'Expected monthly salary (rials)']],
    ] as [Code, string[]][])
      for (const label of labels)
        expect(
          fill(label, on(code, /\p{Script=Arabic}/u.test(label) ? { language: 'ar' } : {})),
          `${code} ${label}`,
        ).toBe('1500');
    for (const code of ['IQ', 'SY', 'PS', 'LB', 'SA', 'YE', 'KW'] as const) {
      expect(fill('Expected monthly salary (USD)', on(code, { money: 'USD' })), code).toBe('1500');
      expect(fill('Expected monthly salary (USD)', on(code)), code).toBe('ask');
      for (const label of ['US dollars', 'US$', 'USD'])
        expect(fill(`Expected monthly salary in ${label}`, on(code, { money: 'USD' })), label).toBe(
          '1500',
        );
    }
  });

  it('shekels are money, not an ID, on all five', () => {
    for (const code of ['JO', 'PS', 'LB'] as const)
      expect(fill('Expected monthly salary (NIS)', on(code, { money: 'ILS' })), code).toBe('1500');
    for (const code of ['IQ', 'SY', 'JO', 'LB'] as const)
      expect(fill('Expected monthly salary (NIS)', on(code)), code).toBe('ask');
    // The insurance number stays the person's.
    expect(fill('NIS number', on('JO'))).toBe('yourself');
  });
});

describe('pay in a list', () => {
  it('takes only an option in the saved money', () => {
    for (const [code, label, options, value] of [
      ['IQ', 'Expected monthly salary (IQD)', ['1500 USD', '2000 USD'], 'ask'],
      ['SY', 'Expected monthly salary (SYP)', ['1500 USD', '2000 USD'], 'ask'],
      ['JO', 'Expected monthly salary (JOD)', ['1.500 KWD', '1500 KWD'], 'ask'],
      ['JO', 'Expected monthly salary (JOD)', ['1500 USD', '1500 JOD'], '1500 JOD'],
      ['JO', 'Expected monthly salary', ['1500 USD', '1500 JD'], '1500 JD'],
      ['JO', 'Expected monthly salary', ['1500 USD', '2000 USD'], 'ask'],
      // No money in label nor option: which one is anyone's guess.
      ['JO', 'Expected monthly salary', ['1500', '2000'], 'ask'],
      ['JO', 'Expected monthly salary (JOD)', ['1500', '2000'], '1500'],
      ['JO', 'Expected monthly salary (JOD)', ['1.500', '1,500'], '1,500'],
      ['JO', 'Expected monthly salary (JOD)', ['1,000 - 1,500', '1,500 - 2,000'], 'ask'],
      ['JO', 'Expected monthly salary (JOD)', ['1500+', 'Above 1500'], 'ask'],
      ['PS', 'Expected monthly salary (NIS)', ['1500 NIS', '1500 USD'], '1500 NIS'],
      ['PS', 'Expected monthly salary (ILS)', ['1500 ₪', '1500 $'], '1500 ₪'],
      ['PS', 'Expected monthly salary (ILS)', ['1500 JOD', '1500 USD'], 'ask'],
      ['LB', 'Expected monthly salary (LBP)', ['$1500', '1500 L.L.'], '1500 L.L.'],
      // The Gulf's.
      ['SA', 'Expected monthly salary (SAR)', ['1500 USD', '2000 USD'], 'ask'],
      ['SA', 'Expected monthly salary (SAR)', ['1500 SAR', '2000 SAR'], '1500 SAR'],
      ['SA', 'Expected monthly salary (SAR)', ['1000 - 1500', '2000 - 2500'], 'ask'],
      ['AE', 'Expected monthly salary (AED)', ['1500 SAR', '2500 SAR'], 'ask'],
      ['AE', 'Expected monthly salary', ['1500', '2500'], '1500'],
      ['QA', 'Expected monthly salary', ['1500 QR', '2500 QR'], '1500 QR'],
      ['YE', 'Expected monthly salary (YER)', ['1500 $', '2500 $'], 'ask'],
      ['OM', 'Expected monthly salary (OMR)', ['1500 KWD', '2000 KWD'], 'ask'],
      ['OM', 'Expected monthly salary (OMR)', ['1500 KWD', '1500 OMR'], '1500 OMR'],
      ['KW', 'Expected monthly salary', ['1500', '2000'], '1500'],
    ] as [Code, string, string[], string][])
      expect(pick(label, options, on(code)), `${code} ${label} ${options.join(' | ')}`).toBe(value);
  });

  it('in Arabic too, and with separators', () => {
    const label = 'الراتب الشهري المتوقع بالدينار';
    expect(pick(label, ['١٥٠٠ دينار', '٢٠٠٠ دينار'], ar('JO'))).toBe('١٥٠٠ دينار');
    expect(pick(label, ['1500 دولار', '2000 دولار'], ar('JO'))).toBe('ask');
    expect(pick(label, ['1500 د.أ', '1500 د.ك'], ar('JO'))).toBe('1500 د.أ');
    expect(pick(label, ['1500 دينار كويتي', '1500 دينار أردني'], ar('JO'))).toBe(
      '1500 دينار أردني',
    );
    const million = on('IQ', { amount: 1500000 });
    const inDinars = 'Expected monthly salary (IQD)';
    expect(pick(inDinars, ['1,500,000', '2,000,000'], million)).toBe('1,500,000');
    expect(pick(inDinars, ['1.500.000 IQD', '2.000.000 IQD'], million)).toBe('1.500.000 IQD');
    expect(pick(inDinars, ['1,000,000 - 1,500,000', '1,500,001 +'], million)).toBe('ask');
  });
});

describe('French pay in Lebanon', () => {
  const dollars = fr('LB', { money: 'USD' });
  it('net or gross is asked', () => {
    for (const label of [
      'Prétentions salariales nettes mensuelles (USD)',
      'Prétentions salariales mensuelles brutes (USD)',
      'Prétentions salariales mensuelles nettes en USD',
      'Rémunération mensuelle brute souhaitée (USD)',
      'Salaire net mensuel souhaité (USD)',
      'Salaire mensuel brut souhaité (USD)',
      'Prétentions salariales mensuelles avant impôts (USD)',
      'Prétentions salariales minimales mensuelles (USD)',
    ])
      expect(fill(label, dollars), label).toBe('ask');
  });
  it('the plain pay wanted still fills', () => {
    for (const label of [
      'Prétentions salariales mensuelles (USD)',
      'Rémunération mensuelle souhaitée (USD)',
      'Salaire mensuel souhaité (USD)',
      'Prétentions salariales mensuelles en dollars américains',
    ])
      expect(fill(label, dollars), label).toBe('1500');
    expect(fill('Prétentions salariales mensuelles (EUR)', dollars)).toBe('ask');
    expect(fill('Prétentions salariales mensuelles en livres syriennes', dollars)).toBe('ask');
  });
});

describe('names of ours beside another country', () => {
  const at = (location: string, formLanguage = 'en', tld = 'com') =>
    jobCountryOf({
      location,
      url: `https://jobs.example.${tld}/1`,
      formLanguage,
      home: null,
    });
  const wrong = (cases: readonly (readonly [string, string | null, string?, string?])[]) =>
    cases
      .filter(([place, code, language, tld]) => at(place, language, tld) !== code)
      .map(([place, code, language, tld]) => `${place}: ${at(place, language, tld)}, not ${code}`);

  it('give that country', () => {
    expect(
      wrong([
        ['Quneitra, Morocco', 'MA'],
        ['Homs, Libya', 'LY'],
        ['Hama, Japan', 'JP'],
        ['Al-Zarqa, Egypt', 'EG'],
        ['الناصرية، مصر', 'EG'],
        ['الخليل، الجزائر', 'DZ'],
        ['المفرق، أبوظبي', 'AE'],
        ['الرصيفة، مكة', 'SA'],
        ['Jordan, Germany', 'DE'],
        ['Baghdad, Germany', 'DE'],
        ['Homs - Libya', 'LY'],
        ['Hama, Shizuoka, Japan', 'JP'],
        ['Lebanon or Austin, TX', 'US'],
        ['السليمانية، الرياض', 'SA'],
        ['Rawabi, Riyadh', 'SA'],
        ['Zarqa, Cairo', 'EG'],
        ['Erbil, Turkey', 'TR'],
        ['Homs, Berlin', 'DE'],
        ['عمان، سلطنة عمان', 'OM'],
        ['Lebanon or Nashville, TN', 'US'],
        ['Mount Lebanon, Pittsburgh', 'US'],
        // Already so.
        ['Jordan, MN', 'US'],
        ['Homs - Texas', 'US'],
        ['Lebanon - PA', 'US'],
        ['Lebanon, NE', 'US'],
        ['Homs, Syria', 'SY'],
        ['Homs', 'SY'],
        ['المفرق، الأردن', 'JO'],
        ['السليمانية، العراق', 'IQ'],
        ['السليمانية', 'IQ'],
        ['Al-Zarqa, Jordan', 'JO'],
        ['Rawabi, Palestine', 'PS'],
        ['Mount Lebanon', 'LB'],
        ['Mount Lebanon, Beirut', 'LB'],
        ['مسقط، سلطنة عمان', 'OM'],
      ]),
    ).toEqual([]);
  });

  it('two countries still give none', () => {
    expect(
      wrong(
        [
          ...[
            'Baghdad, Dubai',
            'Amman, Dubai',
            'Dubai, Amman',
            'Beirut, Cairo',
            'Damascus, Beirut',
          ],
          ...['Homs or Libya', 'Homs / Libya', 'Jordan, Syria', 'Iraq, Germany', 'Amman or Berlin'],
          ...['Amman or Cairo', 'Lebanon / Cyprus', 'Beirut or Austin, TX', 'Erbil, Amman'],
          ...['عمان، دبي', 'Baghdad, Kuwait'],
        ].map((place) => [place, null] as const),
      ),
    ).toEqual([]);
  });

  it('an ordinary word or another town is no place of ours', () => {
    expect(
      wrong([
        ['Az Zarqa, Damietta', null],
        ['الزرقاء، دمياط', 'EG'],
        ['حماة الوطن', null],
        ['مزرعة البيرة', null],
        ['Lebanon Valley College', null],
        ['حماة', 'SY'],
        ['مدينة حماة', 'SY'],
        ['حماة، سوريا', 'SY'],
        ['حماة سوريا', 'SY'],
        ['البيرة', 'PS'],
        ['رام الله والبيرة', 'PS'],
        ['Az Zarqa', 'JO'],
      ]),
    ).toEqual([]);
  });

  it('Jordan and Amman in Arabic', () => {
    expect(
      wrong([
        ['الاردن', 'JO'],
        ['الأردن', 'JO'],
        ['اربد، الاردن', 'JO'],
        ['عمان، الاردن', 'JO'],
        ['عمان', 'JO', 'ar', 'jo'],
        ['عمان', 'JO', 'ar', 'com.jo'],
        ['عمان', 'JO', 'ar-JO'],
        ['عمان', 'OM', 'ar', 'om'],
        ['عمان', 'OM', 'ar-OM'],
        ['عمان', null, 'ar'],
        ['العبدلي، عمان', 'JO'],
        ['جبل عمان', 'JO'],
        ['عمان والزرقاء', 'JO'],
        ['صور، عمان', 'OM'],
        ['إقليم كردستان', 'IQ'],
        ['Kurdistan Region', 'IQ'],
        ['كردستان', null],
      ]),
    ).toEqual([]);
  });

  it('Jerusalem is where the site is', () => {
    expect(
      wrong([
        ['القدس', 'PS', 'ar', 'ps'],
        ['Jerusalem', 'PS', 'en', 'ps'],
        ['Jerusalem', 'IL', 'en', 'co.il'],
        ['القدس', null, 'ar'],
      ]),
    ).toEqual([]);
  });

  it('Lebanon and Jordan alone in a US posting', () => {
    expect(
      wrong([
        ['Lebanon', null, 'en-US'],
        ['Jordan', null, 'en-US'],
        ['Lebanon', 'LB', 'en'],
        ['Jordan', 'JO', 'en-GB'],
        ['Lebanon', 'LB', 'en-US', 'com.lb'],
        ['Beirut, Lebanon', 'LB', 'en-US'],
        ['Amman, Jordan', 'JO', 'en-US'],
        ['Lebanon, PA', 'US', 'en-US'],
      ]),
    ).toEqual([]);
  });

  it('a list with الاردن', () => {
    for (const options of [
      ['الاردن', 'لبنان'],
      ['الأردن', 'لبنان'],
      ['الاردن', 'عمان', 'لبنان'],
    ])
      expect(pick('بلد الإقامة', options, ar('JO'))).toBe(options[0]);
    expect(pick('بلد الإقامة', ['لبنان', 'سوريا'], ar('JO'))).toBe('ask');
  });
});

describe('labels that hold a word of a field and ask for something else', () => {
  it('a name in Arabic letters', () => {
    for (const code of FIVE)
      for (const label of ['Nom arabe', 'Nom en arabe', 'Prénom arabe', 'Nom (arabe)']) {
        expect(fill(label, fr(code)), `${code} ${label}`).toBe('ask');
      }
    const arabic = fr('LB', { names: ['عمر', 'حداد'] });
    expect(fill('Nom arabe', arabic)).toBe('حداد');
    expect(fill('Prénom arabe', arabic)).toBe('عمر');
    expect(fill('Nom', fr('LB'))).toBe('Haddad');
  });

  it('a place that is not the home', () => {
    for (const label of [
      ...["Adresse à l'étranger", 'Adresse à l’étranger', 'Pays où vous avez étudié'],
      ...['Pays où vous avez travaillé', 'Ville, Pays', 'Ville des études', "Pays d'obtention"],
    ])
      expect(fill(label, fr('LB')), label).toBe('ask');
    for (const code of ['IQ', 'SY', 'JO', 'PS'] as const)
      for (const label of ['Adresse permanente', 'Téléphone fixe', "Adresse à l'étranger"])
        expect(fill(label, fr(code)), `${code} ${label}`).toBe('ask');
    for (const [label, value] of [
      ['Adresse', 'Garden Street 12'],
      ['Votre adresse actuelle', 'Garden Street 12'],
      ['Ville', 'Beirut'],
      ['Ville de résidence', 'Beirut'],
      ['Pays', 'Liban'],
      ['Pays de résidence', 'Liban'],
      ['Pays (Country)', 'Liban'],
      ['Téléphone', '+961 70 123 456'],
    ] as const)
      expect(fill(label, fr('LB')), label).toBe(value);
  });

  it('a nickname, often a laqab or kunya', () => {
    for (const code of FIVE) {
      expect(fill('Nickname', on(code)), code).toBe('ask');
      expect(fill('Preferred name', on(code)), code).toBe('Omar');
    }
    expect(fill('Nickname', on('AE'))).toBe('Omar');
  });

  it('the country code of the phone, in a list only', () => {
    for (const code of ['JO', 'LB'] as const) {
      const own = code === 'JO' ? 'Jordan (+962)' : 'Lebanon (+961)';
      const codes = ['Jordan (+962)', 'Lebanon (+961)', 'United States (+1)'];
      expect(pick('Country code', codes, on(code)), code).toBe(own);
      expect(pick('Phone country code', codes, on(code)), code).toBe(own);
    }
    expect(pick('Country code', ['+961', '+962'], on('JO'))).toBe('+962');
    expect(pick('Country code', ['+961', '+970'], on('JO'))).toBe('ask');
    expect(pick('Country code', ['Jordan', 'Lebanon'], on('JO'))).toBe('ask');
    expect(fill('Country code', on('JO'))).toBe('ask');
  });
});

describe('shekels written NIS', () => {
  const guard = (label: string, value: string, jobCountry: 'PS' | 'JO' | 'JM') =>
    checkFill(
      { field: { label, type: 'text' }, value, source: { kind: 'user' } },
      { items: [], answers: [], language: 'en', jobCountry },
    );
  it('pass the fill guard as pay in Palestine, never as an insurance number in Jamaica', () => {
    expect(guard('Expected monthly salary (NIS)', '4500', 'PS')).toEqual({ ok: true });
    expect(guard('Expected salary in NIS per month', '4500', 'PS')).toEqual({ ok: true });
    expect(guard('NIS number', 'A123456', 'JM').ok).toBe(false);
    for (const label of [
      'NIS number for salary payment',
      'NIS No. (for your salary)',
      'NIS contributions and pay: registration',
      'National insurance (NIS), needed for salary',
    ])
      for (const country of ['PS', 'JO'] as const)
        expect(guard(label, 'A123456', country).ok, `${label} ${country}`).toBe(false);
  });
});
