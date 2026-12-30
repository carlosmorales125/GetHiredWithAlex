import { describe, expect, it } from 'vitest';
import { DEFAULT_AGENT_LIMITS } from '@shared/apply';
import { COUNTRY_PACKS, packFor } from '@shared/countries';
import { addressLayout } from '@shared/countries/address';
import { addressLine } from '@shared/countries/address-line';
import { ENGLISH_FORM_QUESTIONS } from '@shared/countries/en-questions';
import { resumeConventions } from '@shared/countries/resume';
import type { PersonalItem } from '@shared/personal';
import { asksUnkeptPart } from '../../src/main/fill/country-keys';
import { FIELD_LABELS } from '../../src/main/fill/field-labels';
import { planPage } from '../../src/main/fill/plan-page';
import { mayPlace, resolveField, type FormField, type Profile } from '../../src/main/fill/resolve';
import { isIdLabel, isSensitiveLabel, yourselfReason } from '../../src/main/fill/yourself';
import { checkFill } from '../../src/main/harness/guards/fill';
import { clickKind } from '../../src/main/harness/guards/submit';
import { jobCountryOf } from '../../src/main/jobs/country';
import { mayKeep } from '../../src/main/personal/draft';
import { fullProfile, item } from '../fixtures/forms/common-fields';
import { startMockAts } from '../fixtures/mock-ats';
import { within } from '../speed';

const CODES = ['GB', 'IE'] as const;
type Code = (typeof CODES)[number];
const only = { GB: COUNTRY_PACKS.GB!, IE: COUNTRY_PACKS.IE! };
const without = Object.fromEntries(
  Object.entries(COUNTRY_PACKS).filter(([code]) => !CODES.includes(code as Code)),
);

const at = (
  location: string,
  {
    url = 'https://jobs.example.com/1',
    formLanguage = 'en',
    home = null,
  }: { url?: string; formLanguage?: string; home?: string | null } = {},
) => jobCountryOf({ location, url, formLanguage, home });

const others = fullProfile.filter(
  ({ kind }) => !['address', 'person', 'availability', 'authorization', 'phone'].includes(kind),
);
const homes: Record<Code, PersonalItem[]> = {
  GB: [
    item('person', {
      firstName: 'Amelia',
      middleName: 'Rose',
      lastName: 'Clarke',
      preferredName: 'Millie',
      country: 'GB',
    }),
    item('address', {
      street: '14 Park Row',
      unit: 'Flat 2',
      city: 'Leeds',
      region: 'West Yorkshire',
      postalCode: 'LS1 5HD',
      country: 'GB',
    }),
    item('phone', { number: '+44 7911 123456', primary: true }),
    item('availability', { salaryAmount: 52000, salaryPeriod: 'year', salaryCurrency: 'GBP' }),
  ],
  IE: [
    item('person', { firstName: 'Aoife', middleName: '', lastName: 'Byrne', country: 'IE' }),
    item('address', {
      street: '21 Stonewall Drive',
      area: 'Tallaght',
      city: 'Dublin 24',
      region: 'Co. Dublin',
      postalCode: 'D24 TF12',
      country: 'IE',
    }),
    item('phone', { number: '+353 87 123 4567', primary: true }),
    item('availability', { salaryAmount: 58000, salaryPeriod: 'year', salaryCurrency: 'EUR' }),
  ],
};
const profileOf = (
  home: Code,
  jobCountry: string | null = home,
  more: PersonalItem[] = [],
): Profile => ({
  items: [...others, ...homes[home], ...more],
  bank: () => null,
  language: 'en',
  now: new Date('2026-12-27T12:00:00Z'),
  jobCountry,
});
const fill = (field: string | FormField, on: Profile) => {
  const result = resolveField(
    typeof field === 'string' ? { label: field, type: 'text' } : field,
    on,
  );
  return result.kind === 'fill' ? result.value : result.kind;
};
const pick = (label: string, options: string[], on: Profile) =>
  fill({ label, type: 'select', options }, on);
const permit = (country: string) =>
  item('authorization', { country, authorized: 'yes', needsSponsorship: 'no' });
const yesNo = (label: string): FormField => ({ label, type: 'radio', options: ['Yes', 'No'] });

describe('the packs', () => {
  it('are registered, unchecked, with their language and conventions', () => {
    for (const code of CODES) {
      const pack = packFor(code)!;
      expect(pack.code).toBe(code);
      expect(pack.languages).toEqual(['en']);
      expect(pack.formLanguages).toEqual(['en']);
      expect(pack.address).toEqual({ splitNumber: false, registered: false });
      expect(pack.usEqualOpportunity).toBe(false);
      expect(pack.verified).toBe(false);
      expect(pack.resume.pageSize).toBe('A4');
      expect(resumeConventions(code)).toEqual({ note: false, spots: [] });
      for (const source of pack.sources) expect(source.read).toBe('2026-12-27');
    }
  });

  it('hold every shared question once', () => {
    for (const code of CODES) {
      const pack = packFor(code)!;
      for (const list of [pack.idFields, pack.sensitiveQuestions]) {
        const ids = list.map(({ id }) => id);
        expect(new Set(ids).size, code).toBe(ids.length);
      }
      for (const { id, labels } of ENGLISH_FORM_QUESTIONS)
        expect(pack.sensitiveQuestions.find((one) => one.id === id)!.labels.en ?? [], id).toEqual(
          expect.arrayContaining(labels.en ?? []),
        );
    }
  });

  it('make no label Alex fills, in any language, an ID or sensitive', () => {
    const equalOpportunity = new Set(['gender', 'ethnicity', 'disability', 'veteran']);
    const hit = Object.entries(FIELD_LABELS).flatMap(([language, all]) =>
      Object.entries(all).flatMap(([key, labels]) =>
        equalOpportunity.has(key)
          ? []
          : (labels ?? [])
              .filter((label) => isSensitiveLabel(label, only, 'fill') || isIdLabel(label, only))
              .map((label) => `${language} ${key}: ${label}`),
      ),
    );
    expect(hit).toEqual([]);
  });
});

describe('other countries’ forms', () => {
  const COUNTRIES = ['US', 'CA', 'SG', 'IN', 'FR', 'SC', null] as const;
  const ORDINARY = [
    ...['NI', 'NINO', 'UTR', 'CHI', 'PPS', 'PPSN', 'IRP', 'Tax code', 'Driver number'],
    ...['Share code', 'NHS number', 'DBS number', 'Visa number', 'Medical card number'],
  ];
  const QUESTIONS = [
    ...['Colour', 'First language', 'Is English your first language?', 'Barred list'],
    ...['Are you a care leaver?', 'Community background', 'Bankruptcy', 'Military spouse'],
    ...['Have you served in the armed forces?', 'Are you a British citizen?', 'Are you Irish?'],
  ];

  it('stay as they were for the ordinary words', () => {
    for (const label of [...ORDINARY, ...QUESTIONS])
      for (const country of COUNTRIES) {
        if (country === null && ORDINARY.includes(label)) continue;
        expect(yourselfReason(label, 'en', country), `${label} ${country}`).toBe(
          yourselfReason(label, 'en', country, { packs: without }),
        );
      }
    for (const label of QUESTIONS) expect(mayKeep(label, 'Some words'), label).toBe(true);
  });

  it('still draft an essay that holds such a word', () => {
    for (const label of [
      'Please share code samples',
      ...['Describe your experience in bankruptcy law', 'Describe your work with Roma communities'],
    ])
      for (const country of COUNTRIES)
        expect(
          resolveField({ label, type: 'textarea' }, profileOf('GB', country)).kind,
          `${label} ${country}`,
        ).toBe('draft');
    // In Northern Ireland it is the religion: asked, never sent to a model.
    const community = 'Tell us about your community background and volunteering';
    for (const country of COUNTRIES)
      expect(
        resolveField({ label: community, type: 'textarea' }, profileOf('GB', country)).kind,
        `${country}`,
      ).toBe('ask');
  });

  it('take a name no other country has for an ID everywhere', () => {
    for (const label of ['National Insurance number', 'Unique Taxpayer Reference']) {
      expect(yourselfReason(label, 'en', 'US'), label).toBe('id');
      expect(mayKeep(label, '123'), label).toBe(false);
    }
  });

  it('read places by their own rules', () => {
    // An Eircode field, "County" and "Townland" are read by these rules only there.
    expect(asksUnkeptPart('Address line 3', 'US')).toBe(false);
    expect(asksUnkeptPart('Address line 3', 'GB')).toBe(true);
  });
});

describe('what is left to the person', () => {
  it('ID numbers and accounts', () => {
    const shared = [
      ...['Passport number', 'Passport', 'Driving licence number', 'Sort code', 'IBAN'],
      ...['Bank account number', 'Account number', 'Visa number'],
    ];
    const own: Record<Code, string[]> = {
      GB: [
        ...['National Insurance number', 'NI Number', 'NI No.', 'National Ins No', 'NINO', 'NI'],
        ...['UTR', 'Unique Taxpayer Reference (UTR)', 'NHS number', 'CHI number', 'Share code'],
        ...['Share code (right to work)', 'BRP number', 'DBS certificate number', 'PVG number'],
      ],
      IE: [
        ...['PPS Number (mandatory)', 'PPS No.', 'PPSN', 'PPS', 'P.P.S. Number', 'IRP number'],
        ...['Personal Public Service Number', 'GNIB card number', 'Employment permit number'],
      ],
    };
    for (const code of CODES)
      for (const label of [...shared, ...own[code]]) {
        expect(yourselfReason(label, 'en', code), `${code} ${label}`).toBe('id');
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe('yourself');
      }
  });

  it('the personal questions of both', () => {
    for (const code of CODES)
      for (const label of [
        ...['Title', 'Date of birth', 'Age', 'Gender', 'Sexual orientation', 'Marital status'],
        ...['Nationality', 'Ethnic origin', 'Religion or belief', 'Do you have a disability?'],
        ...['Do you need any reasonable adjustments for the interview?', 'Previous names (if any)'],
        ...['Do you have any unspent convictions?', 'Next of kin', 'Trade union'],
        ...['Are you a member of the Traveller community?', 'Is English your first language?'],
        ...['Are you a British or Irish citizen?', 'Are you an EEA National?', 'Dual nationality'],
      ]) {
        expect(yourselfReason(label, 'en', code), `${code} ${label}`).toBe('sensitive');
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe('yourself');
      }
  });

  it('the community background in Northern Ireland, whatever the question and its options say', () => {
    for (const label of [
      ...['Community background', 'Please indicate your community background'],
      ...['I have a Protestant community background', 'What is your community background?'],
      ...['I am a member of the Roman Catholic community', 'Perceived religious affiliation'],
      'I am a member of neither the Protestant nor the Roman Catholic community',
    ]) {
      expect(yourselfReason(label, 'en', 'GB'), label).toBe('sensitive');
      expect(fill(label, profileOf('GB')), label).toBe('yourself');
    }
  });

  it('Travellers and Roma, also where the job’s country is unknown', () => {
    for (const country of ['GB', 'IE', null])
      for (const label of [
        'Do you consider yourself to be a member of the Traveller community?',
        'Do you identify as a member of the Travelling community?',
        'I am a member of the Roma community',
        'Are you an Irish Traveller or a member of the Traveller community?',
        'Do you identify as Gypsy, Roma or Traveller?',
      ])
        for (const type of ['text', 'textarea'] as const)
          expect(
            resolveField({ label, type }, profileOf('GB', country)).kind,
            `${label} ${country}`,
          ).toBe('yourself');
  });

  it('these in the first person and however they are put', () => {
    for (const label of [
      ...['I am a care leaver', 'Do you consider yourself to be a care leaver?'],
      ...['Were you ever in care?', 'I am a veteran', 'Are you an ex-service person?'],
      ...['I am Protestant', 'I am a Catholic', 'What community background are you from?'],
      ...['I am a British citizen', 'Do you hold British citizenship?', 'I am an Irish citizen'],
      'Is English your mother tongue?',
    ])
      expect(yourselfReason(label, 'en', 'GB'), label).toBe('sensitive');
    for (const label of ['What colour are you?', 'Do you hold Irish citizenship?'])
      expect(yourselfReason(label, 'en', 'IE'), label).toBe('sensitive');
  });

  it('a childhood in care, time in the armed forces and the lists of barred people', () => {
    for (const label of [
      ...['Are you a care leaver?', 'Are you care experienced?', 'Are you a veteran?'],
      ...['Do you wish to apply under the Guaranteed Interview Scheme?', 'Bankruptcy'],
      ...["Are you on the Children's Barred List?", 'Have you ever been bound over?'],
    ])
      expect(yourselfReason(label, 'en', 'GB'), label).toBe('sensitive');
  });

  it('but asks what is about work, a licence, a check or leave to work', () => {
    const labels: Record<Code, string[]> = {
      GB: [
        ...['Do you hold a DBS certificate?', 'Do you hold a full, clean driving licence?'],
        ...['Are you a British citizen or do you have settled status?', 'Job title'],
        ...['Describe your experience of working with care leavers', 'Do you have settled status?'],
        ...['Teacher Reference Number (TRN)', 'Are you related to a member of the council?'],
      ],
      IE: [
        ...['Are you Garda vetted?', 'Safe Pass card', 'What stamp do you hold?', 'Languages'],
        ...['Do you hold Stamp 1G?', 'Do you hold Stamp 4?', 'Critical Skills Employment Permit'],
        ...['Are you an Irish citizen or do you hold Stamp 4?', 'Describe your work with Roma'],
        'Tell us about a time you supported a member of the Traveller community',
      ],
    };
    for (const code of CODES)
      for (const label of labels[code]) {
        expect(yourselfReason(label, 'en', code), `${code} ${label}`).toBeNull();
        expect(fill(label, profileOf(code, code, [permit(code)])), `${code} ${label}`).toBe('ask');
      }
  });
});

describe('the address', () => {
  it('keeps an optional county in the United Kingdom, and Ireland’s 26', () => {
    const gb = addressLayout('GB');
    expect(gb.labels.region).toBe('county');
    expect(gb.regions).toHaveLength(0);
    expect(gb.required).not.toContain('region');
    expect(addressLayout('IE').regions).toHaveLength(26);
  });

  it('is one line in documents', () => {
    const line = (code: Code) =>
      addressLine(
        (homes[code].find(({ kind }) => kind === 'address') as never as { data: never }).data,
      );
    // The post doesn't need the county (UPU), so a CV's header has none.
    expect(line('GB')).toBe('14 Park Row, Flat 2, Leeds, LS1 5HD');
    expect(line('IE')).toMatch(/21 Stonewall Drive.*Dublin 24.*Co\. Dublin.*D24 TF12/);
  });

  it('fills each part Your details keep', () => {
    const cases: Record<Code, [string, string][]> = {
      GB: [
        ['Address line 1', '14 Park Row'],
        ['Address line 2', 'Flat 2'],
        ['Home Address', '14 Park Row'],
        ['Town/City', 'Leeds'],
        ['Post town', 'Leeds'],
        ['County', 'West Yorkshire'],
        ['County (optional)', 'West Yorkshire'],
        ['Post Code', 'LS1 5HD'],
        ['Postcode', 'LS1 5HD'],
        ['Country', 'United Kingdom'],
      ],
      IE: [
        ['Address line 1', '21 Stonewall Drive'],
        ['Postal Address for Correspondence', '21 Stonewall Drive'],
        ['Townland', 'Tallaght'],
        ['Locality', 'Tallaght'],
        ['Town', 'Dublin 24'],
        ['County', 'Co. Dublin'],
        ['Eircode', 'D24 TF12'],
        ['Eircode/Postcode', 'D24 TF12'],
        ['Country', 'Ireland'],
      ],
    };
    for (const code of CODES)
      for (const [label, value] of cases[code])
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe(value);
  });

  it('asks a county nobody saved, another country’s Eircode and what it doesn’t keep', () => {
    const noCounty: Profile = {
      ...profileOf('GB'),
      items: [
        item('address', {
          street: '1 High St',
          city: 'Leeds',
          postalCode: 'LS1 1AA',
          country: 'GB',
        }),
      ],
    };
    expect(fill('County', noCounty)).toBe('ask');
    expect(fill('Eircode', profileOf('GB', 'IE'))).toBe('ask');
    expect(fill('Eircode', profileOf('GB', 'GB'))).toBe('ask');
    for (const code of CODES)
      for (const label of [
        ...['Address line 3', 'Previous address', 'Region', 'District', 'House name or number'],
        ...['Preferred location', 'In which county would you like to work?', 'Village', 'Area'],
      ]) {
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe('ask');
        expect(mayPlace(label, 'en', code), `${code} ${label}`).toBe(false);
      }
  });

  it('finds an Irish county in a list however it is written, and never a longer name', () => {
    const on = profileOf('IE');
    for (const name of ['Dublin', 'Co. Dublin', 'Co Dublin', 'County Dublin', 'DUBLIN'])
      expect(pick('County', ['Cork', name, 'Galway'], on), name).toBe(name);
    const meath: Profile = {
      ...on,
      items: [
        item('address', { street: '1 A St', city: 'Navan', region: 'Co. Meath', country: 'IE' }),
      ],
    };
    expect(pick('County', ['Westmeath', 'Meath'], meath)).toBe('Meath');
    expect(pick('County', ['Westmeath', 'Cork'], meath)).toBe('ask');
  });

  it('picks Ireland, never Northern Ireland', () => {
    const on = profileOf('IE');
    expect(pick('Country', ['Northern Ireland', 'Ireland'], on)).toBe('Ireland');
    expect(pick('Country', ['Northern Ireland', 'Republic of Ireland'], on)).toBe(
      'Republic of Ireland',
    );
    for (const country of ['IE', 'GB', 'US'])
      expect(
        pick('Country', ['England', 'Northern Ireland', 'Scotland', 'Wales'], {
          ...on,
          jobCountry: country,
        }),
        country,
      ).toBe('ask');
  });
});

describe('names, phones and pay', () => {
  it('fills the names as British and Irish forms ask them', () => {
    const on = profileOf('GB');
    for (const label of ['Forename(s)', 'First Name(s)', 'Forenames'])
      expect(fill(label, on), label).toBe('Amelia Rose');
    expect(fill('First name', on)).toBe('Amelia');
    expect(fill('Surname', on)).toBe('Clarke');
    for (const label of ['Known As', 'Known as/preferred name', 'Preferred first name'])
      expect(fill(label, on), label).toBe('Millie');
    for (const label of ['Referee 1 name', 'Name of line manager', 'Emergency contact name'])
      expect(['ask', 'yourself'], label).toContain(fill(label, on));
  });

  it('fills the first phone, but no landline, second or work phone', () => {
    const phone = { GB: '+44 7911 123456', IE: '+353 87 123 4567' };
    for (const code of CODES) {
      for (const label of ['Mobile Telephone (mandatory)', 'Mobile Tel Number', 'Contact number'])
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe(phone[code]);
      for (const label of ['Home Telephone', 'Work Telephone', 'Contact Telephone No. 2'])
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe('ask');
    }
  });

  it('fills the pay wanted only in the country’s money and the saved period', () => {
    const cases: Record<Code, { amount: string; filled: string[]; asked: string[] }> = {
      GB: {
        amount: '52000',
        filled: ['Salary expectations', 'Salary expectations (£)', 'Expected salary (GBP)'],
        asked: ['Salary expectations (€)', 'Salary expectations ($)', 'Expected daily rate'],
      },
      IE: {
        amount: '58000',
        filled: ['Salary expectations', 'Salary expectations (€)', 'Expected salary per annum'],
        asked: ['Salary expectations (£)', 'Expected salary in thousands (€k)', 'Expected OTE'],
      },
    };
    for (const code of CODES) {
      for (const label of cases[code].filled)
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe(cases[code].amount);
      for (const label of [
        ...cases[code].asked,
        'Current salary',
        'Salary',
        'Expected monthly pay',
      ])
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe('ask');
    }
  });
});

describe('leave to work', () => {
  it('answers only from a permit for that very country', () => {
    const asked: Record<Code, string[]> = {
      GB: [
        ...['Do you have the right to work in the UK?', 'Are you eligible to work in the UK?'],
        'Do you have the right to work in Northern Ireland?',
      ],
      IE: [
        ...['Do you have the right to work in Ireland?', 'Are you eligible to work in Ireland?'],
        'Are you legally entitled to work in the Republic of Ireland?',
      ],
    };
    for (const code of CODES)
      for (const label of asked[code])
        for (const saved of ['GB', 'IE', 'FR', 'US', 'AU'])
          expect(
            fill(yesNo(label), profileOf(code, code, [permit(saved)])),
            `${label}, permit ${saved}`,
          ).toBe(saved === code ? 'Yes' : 'ask');
  });

  it('never answers about a zone, both countries or a condition', () => {
    for (const code of CODES)
      for (const label of [
        ...['Do you have the right to work in the UK or Ireland?', 'Do you have settled status?'],
        ...['Do you have the right to work in the EU?', 'Are you allowed to work in the EEA?'],
        'Do you have the right to work in the Common Travel Area?',
        'Are there any restrictions on your residence or employment in the UK?',
        'Do you have the right to work without sponsorship?',
        'Are you entitled to work in Jersey?',
        ...['Do you hold Stamp 4?', 'Do you require a Skilled Worker visa?'],
      ])
        expect(fill(yesNo(label), profileOf(code, code, [permit(code)])), `${code} ${label}`).toBe(
          'ask',
        );
  });
});

describe('the country of a job', () => {
  const all = (code: string | null, places: string[], options = {}) => {
    for (const place of places) expect(at(place, options), place).toBe(code);
  };

  it('is the United Kingdom', () => {
    all('GB', [
      ...['London', 'Greater London', 'London EC2A', 'London (Hybrid)', 'Remote - London'],
      ...['Shoreditch, London', 'Victoria, London', 'London, Victoria', 'London Bridge, London'],
      ...['Manchester', 'Edinburgh', 'Glasgow', 'Cardiff', 'Belfast', 'Leeds', 'Bristol'],
      ...['UK', 'United Kingdom', 'Remote (UK)', 'Remote in the UK', 'England', 'Scotland'],
      ...['Wales', 'Northern Ireland', 'Belfast, Northern Ireland', 'Derry, Northern Ireland'],
      ...['Great Britain & Northern Ireland', 'England and Wales', 'Birmingham, UK'],
      ...['Birmingham, West Midlands', 'Oxford, Oxfordshire', 'Newport, Wales', 'Dover, Kent'],
      ...['Perth, Scotland', 'Hamilton, Scotland', 'Boston, Lincolnshire', 'Newry, Co. Down'],
      ...['Tyne and Wear', 'Bristol BS1 4DJ', 'London, UK or Remote', 'London; Remote (UK)'],
      ...['Cardiff, London or Remote (UK)', 'Bank of Ireland, London', 'Milton Keynes'],
      // In the north of the island, whatever a posting calls it.
      ...['Belfast, Ireland', 'Enniskillen, Co. Fermanagh, Ireland'],
    ]);
  });

  it('is Ireland', () => {
    all('IE', [
      ...['Ireland', 'Republic of Ireland', 'Dublin', 'Dublin, Ireland', 'Dublin 4', 'Dublin 6W'],
      ...['Dublin D02 X285', 'Co. Dublin', 'County Cork', 'Naas, Co. Kildare', 'Cork', 'Galway'],
      ...['Limerick', 'Dublin / Cork', 'Cork or Galway', 'Remote - Ireland', 'Dublin, Leinster'],
      ...['Letterkenny', 'Waterford, Ireland', 'Dublin (Hybrid)'],
    ]);
  });

  it('is what it was for a state, a province or another country beside the name', () => {
    all('US', [
      ...['Birmingham, AL', 'Birmingham, Alabama', 'Dublin, OH', 'Dublin, Ohio', 'Dublin, CA'],
      ...['Dublin, GA', 'London, KY', 'London Kentucky', 'London, OH', 'Cambridge, MA'],
      ...['Manchester, NH', 'Belfast, ME', 'Glasgow, KY', 'Bristol, CT', 'Limerick, PA'],
      ...['Galway, NY', 'Melbourne, FL', 'Leeds, AL', 'Wales, AK', 'Scotland, PA', 'England, AR'],
      ...['New London, CT', 'Jersey City, NJ', 'New Jersey', 'Kent, WA', 'Dover, DE'],
      ...['Bank of Scotland, New York, NY', 'Ireland Street, Boston, MA', 'London or New York'],
    ]);
    all('CA', [
      ...['London, ON', 'London, Ontario', 'London, Ontario, Canada', 'Cambridge, ON'],
      ...['Sydney, NS', 'Halifax, NS', 'Surrey, BC', 'Toronto or London', 'Dublin, Canada'],
      ...['London, Toronto', 'Toronto / London'],
    ]);
    expect(at('Manchester, Jamaica')).toBe('JM');
    expect(at('Sydney, New South Wales')).toBe('AU');
    expect(at('East London, South Africa')).toBe('ZA');
  });

  it('is none for several countries, a part of the world or a name others share', () => {
    all(null, [
      ...['London or Dublin', 'Dublin, London', 'Belfast or Dublin', 'UK/Ireland'],
      ...['Remote - UK & Ireland', 'UK and Ireland', 'Republic of Ireland or Northern Ireland'],
      ...['London, Paris', 'London and Berlin', 'Singapore, London', 'London, Dubai', 'US, UK'],
      ...['New York, NY; London, UK', 'London, San Francisco', 'London, Hong Kong'],
      ...['EMEA', 'EMEA - London', 'ANZ', 'Europe', 'Dublin, Ireland or Remote (EU)'],
      ...['Birmingham', 'Cambridge', 'Newcastle', 'Perth, WA 98001', 'Aberdeen', 'Waterford'],
      ...['Kent', 'Surrey', 'East London', 'New London', 'London, CA', 'Edinburgh, IN'],
      ...['New England', 'Boston, New England', 'Dublin OH 43017', 'London KY'],
    ]);
  });

  it('is never the United Kingdom for Jersey, Guernsey, Man and Gibraltar', () => {
    for (const [place, code] of [
      ['Jersey', 'JE'],
      ['Jersey City', 'US'],
      ['St Helier, Jersey', 'JE'],
      ['Jersey, UK', 'JE'],
      ['St Helier JE2 3RT', 'JE'],
      ['Guernsey', 'GG'],
      ['Douglas, Isle of Man, UK', 'IM'],
      ['Gibraltar', 'GI'],
    ])
      expect(at(place!), place).toBe(code);
  });

  it('takes a shared name on the country’s own site, and a remote job by site or tag', () => {
    all('GB', ['Birmingham', 'Cambridge', 'Newcastle', 'Aberdeen', 'Kent'], {
      url: 'https://jobs.example.co.uk/1',
    });
    all('IE', ['Waterford', 'Wexford', 'Athlone', 'Ireland'], { url: 'https://www.jobs.ie/1' });
    expect(at('Remote', { url: 'https://acme.ie/1', home: 'US' })).toBe('IE');
    expect(at('Remote', { formLanguage: 'en-GB', home: 'US' })).toBe('GB');
    expect(at('Remote', { formLanguage: 'en-IE', home: 'US' })).toBe('IE');
    // London in Ontario as likely.
    expect(at('London', { url: 'https://jobs.acme.ca/1' })).toBeNull();
  });

  it('reads long locations fast', () => {
    const start = performance.now();
    for (const text of ['London, ', 'Dublin or ', 'and ', 'A1 ', '(UK) ', 'tyne and '])
      at(text.repeat(Math.ceil(30_000 / text.length)));
    expect(performance.now() - start).toBeLessThan(within(8000));
  });
});

describe('long labels', () => {
  it('are read fast', () => {
    const start = performance.now();
    for (const text of ['Are you a British citizen or ', 'community background ', 'eircode '])
      for (const code of CODES) fill(text.repeat(Math.ceil(30_000 / text.length)), profileOf(code));
    expect(performance.now() - start).toBeLessThan(within(8000));
  });
});

describe('the send buttons', () => {
  it('are never clicked', () => {
    for (const name of ['Submit application', 'Send application', 'Apply now', 'Submit'])
      expect(clickKind({ name, role: 'button' } as never), name).not.toBe('go_on');
  });
});

describe('the mock forms', () => {
  const fieldsOf = (html: string) =>
    [...html.matchAll(/<label>(.*?) <(input|select)([^>]*)>(.*?)<\/label>/g)].map(
      ([, label, tag, attributes, inside], at) => {
        const type = tag === 'select' ? 'select' : /type="(\w+)"/.exec(attributes!)![1]!;
        return {
          ref: `e${at}`,
          label: label!,
          field: /name="(\w+)"/.exec(attributes!)![1]!,
          type: type === 'date' ? 'text' : type,
          kind: 'value' as const,
          filled: false,
          required: / required/.test(attributes!),
          ...(tag === 'select'
            ? { options: [...inside!.matchAll(/<option>(.*?)<\/option>/g)].map((one) => one[1]!) }
            : {}),
        };
      },
    );
  const planned = async (home: Code) => {
    const site = await startMockAts();
    try {
      const url = `${site.url}/${home.toLowerCase()}/apply`;
      const fields = fieldsOf(await (await fetch(url)).text());
      const { items } = profileOf(home);
      const result = planPage({
        page: { url, title: 'Application', outline: [], fields: fields as never, buttons: [] },
        setup: {
          company: 'Acme',
          language: 'en',
          jobCountry: home,
          files: {} as never,
          items: [...items],
          answers: [],
          resume: null,
          limits: DEFAULT_AGENT_LIMITS,
        },
        given: {},
        drafted: {},
        tries: {},
        uploaded: [],
      });
      if (result.next !== 'act') throw new Error(`Planned ${result.next}`);
      const filled = result.plan.map(({ action: one, check }) => {
        const action = one as { ref: string; value?: string; option?: string };
        const name = fields.find(({ ref }) => ref === action.ref)!.field;
        // The guard agrees with every value planned.
        expect(
          check &&
            checkFill(check, { items: [...items], answers: [], language: 'en', jobCountry: home }),
          name,
        ).toEqual({ ok: true });
        return [name, action.value ?? action.option!] as const;
      });
      return { filled: Object.fromEntries(filled), yourself: result.yourself };
    } finally {
      await site.close();
    }
  };
  const email = expect.stringContaining('@') as string;

  it('the United Kingdom’s', async () => {
    const { filled, yourself } = await planned('GB');
    expect(filled).toEqual({
      surname: 'Clarke',
      forenames: 'Amelia Rose',
      email,
      mobile: '+44 7911 123456',
      address1: '14 Park Row',
      address2: 'Flat 2',
      town: 'Leeds',
      county: 'West Yorkshire',
      postcode: 'LS1 5HD',
      expected: '52000',
    });
    expect(yourself).toEqual([
      'Title',
      'Previous names (if any)',
      'Date of birth',
      'NI Number',
      'Are you a care leaver?',
      'Please indicate your community background',
      'Do you have any unspent convictions?',
    ]);
  });

  it('Ireland’s', async () => {
    const { filled, yourself } = await planned('IE');
    expect(filled).toEqual({
      firstName: 'Aoife',
      lastName: 'Byrne',
      email,
      mobile: '+353 87 123 4567',
      address: '21 Stonewall Drive',
      town: 'Dublin 24',
      county: 'Dublin',
      eircode: 'D24 TF12',
      country: 'Ireland',
      expected: '58000',
    });
    expect(yourself).toEqual([
      'PPS Number (mandatory)',
      'Are you an EEA National?',
      'Date of Birth',
      'Are you a member of the Traveller community?',
      'Civil status',
    ]);
  });
});
