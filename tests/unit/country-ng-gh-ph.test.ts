import { describe, expect, it } from 'vitest';
import { DEFAULT_AGENT_LIMITS } from '@shared/apply';
import { COUNTRY_PACKS, packFor } from '@shared/countries';
import { addressLayout, regionOption } from '@shared/countries/address';
import { addressLine } from '@shared/countries/address-line';
import { ENGLISH_FORM_QUESTIONS } from '@shared/countries/en-questions';
import { resumeConventions } from '@shared/countries/resume';
import type { PersonalItem } from '@shared/personal';
import { FIELD_LABELS } from '../../src/main/fill/field-labels';
import {
  asksDigitalAddress,
  isDigitalAddress,
} from '../../src/main/fill/nigeria-ghana-philippines';
import { planPage } from '../../src/main/fill/plan-page';
import { mayPlace, resolveField, type FormField, type Profile } from '../../src/main/fill/resolve';
import {
  isIdLabel,
  isNeverDrafted,
  isSensitiveLabel,
  yourselfReason,
} from '../../src/main/fill/yourself';
import { checkFill } from '../../src/main/harness/guards/fill';
import { removeForbidden } from '../../src/main/harness/guards/private-details';
import { clickKind } from '../../src/main/harness/guards/submit';
import { jobCountryOf } from '../../src/main/jobs/country';
import { mayKeep } from '../../src/main/personal/draft';
import { fullProfile, item } from '../fixtures/forms/common-fields';
import { startMockAts } from '../fixtures/mock-ats';
import { within } from '../speed';

const CODES = ['NG', 'GH', 'PH'] as const;
type Code = (typeof CODES)[number];
const only = { NG: COUNTRY_PACKS.NG!, GH: COUNTRY_PACKS.GH!, PH: COUNTRY_PACKS.PH! };
const released = Object.fromEntries(
  Object.entries(COUNTRY_PACKS).filter(([code]) => !CODES.includes(code as Code)),
);

const at = (location: string, url = 'https://jobs.example.com/1', formLanguage = 'en') =>
  jobCountryOf({ location, url, formLanguage, home: null });

const others = fullProfile.filter(
  ({ kind }) => !['address', 'person', 'availability', 'authorization', 'phone'].includes(kind),
);
const homes: Record<Code, PersonalItem[]> = {
  NG: [
    item('person', {
      firstName: 'Chidinma',
      middleName: 'Grace',
      lastName: 'Okafor',
      country: 'NG',
    }),
    item('address', {
      street: '34 Alayande Close',
      area: 'Garki',
      city: 'Abuja',
      region: 'Federal Capital Territory',
      postalCode: '900001',
      country: 'NG',
    }),
    item('phone', { number: '+234 803 123 4567', primary: true }),
    item('availability', {
      salaryAmount: 450000,
      salaryPeriod: 'month',
      salaryCurrency: 'NGN',
      noticePeriod: '1 month',
    }),
    item('authorization', { country: 'NG', authorized: 'yes', needsSponsorship: 'no' }),
  ],
  GH: [
    item('person', { firstName: 'Kwame', middleName: 'Yaw', lastName: 'Mensah', country: 'GH' }),
    item('address', {
      street: '7 Asafoatse Nettey Road',
      area: 'East Legon',
      city: 'Accra',
      region: 'Greater Accra',
      postalCode: 'GA-183-8164',
      country: 'GH',
    }),
    item('phone', { number: '+233 24 123 4567', primary: true }),
    item('availability', {
      salaryAmount: 6000,
      salaryPeriod: 'month',
      salaryCurrency: 'GHS',
      noticePeriod: '1 month',
    }),
    item('authorization', { country: 'GH', authorized: 'yes', needsSponsorship: 'no' }),
  ],
  PH: [
    item('person', {
      firstName: 'Maria',
      middleName: 'Santos',
      lastName: 'Dela Cruz',
      country: 'PH',
    }),
    item('address', {
      street: '7117 Kundiman Street',
      area: 'Sampaloc',
      city: 'Manila',
      region: 'Metro Manila',
      postalCode: '1008',
      country: 'PH',
    }),
    item('phone', { number: '+63 917 123 4567', primary: true }),
    item('availability', {
      salaryAmount: 45000,
      salaryPeriod: 'month',
      salaryCurrency: 'PHP',
      noticePeriod: '30 days',
    }),
    item('authorization', { country: 'PH', authorized: 'yes', needsSponsorship: 'no' }),
  ],
};
const profileOf = (home: Code, jobCountry: string | null = home, items = homes[home]): Profile => ({
  items: [...others, ...items],
  bank: () => null,
  language: 'en',
  now: new Date('2026-12-27T12:00:00Z'),
  jobCountry,
  page: { streetNumber: false, unit: false },
});
const fill = (field: string | FormField, on: Profile) => {
  const result = resolveField(
    typeof field === 'string' ? { label: field, type: 'text' } : field,
    on,
  );
  return result.kind === 'fill' ? result.value : result.kind;
};
const list = (label: string, options: string[]): FormField => ({ label, type: 'select', options });
const yesNo = (label: string) => list(label, ['Yes', 'No']);
const ng = profileOf('NG');
const gh = profileOf('GH');
const ph = profileOf('PH');
/** The same person with something else saved. */
const having = (home: Code, more: PersonalItem[], jobCountry: string | null = home): Profile => {
  const kinds = new Set(more.map(({ kind }) => kind));
  return profileOf(home, jobCountry, [
    ...homes[home].filter(({ kind }) => !kinds.has(kind)),
    ...more,
  ]);
};
const living = (home: Code, address: Record<string, string>) =>
  having(home, [item('address', { street: '1 Main Street', country: home, ...address })]);

describe('the packs', () => {
  it('are registered, unchecked, with their conventions', () => {
    for (const code of CODES) {
      const pack = packFor(code)!;
      expect(pack.code).toBe(code);
      expect(pack.languages).toEqual(['en']);
      expect(pack.formLanguages).toEqual(['en']);
      expect(pack.address).toEqual({ splitNumber: false, registered: code === 'PH' });
      expect(pack.usEqualOpportunity).toBe(false);
      expect(pack.verified).toBe(false);
      expect(pack.sources.length).toBeGreaterThanOrEqual(10);
      for (const { read, covers } of pack.sources) {
        expect(read).toBe('2026-12-27');
        expect(covers.length).toBeGreaterThan(10);
      }
    }
    expect(packFor('NG')!.resume).toEqual({
      photo: 'avoid',
      dateOfBirth: 'avoid',
      pageSize: 'A4',
    });
    expect(packFor('GH')!.resume).toEqual({
      photo: 'common',
      dateOfBirth: 'common',
      pageSize: 'A4',
    });
    expect(packFor('PH')!.resume).toEqual({
      photo: 'avoid',
      dateOfBirth: 'avoid',
      pageSize: 'Letter',
    });
    expect(resumeConventions('NG')).toEqual({ note: false, spots: [] });
    expect(resumeConventions('GH')).toEqual({ note: true, spots: [] });
    expect(resumeConventions('PH')).toEqual({ note: false, spots: [] });
  });

  it('hold every shared English question once, and a label in every entry', () => {
    for (const code of CODES) {
      const pack = packFor(code)!;
      for (const entries of [pack.idFields, pack.sensitiveQuestions]) {
        const ids = entries.map(({ id }) => id);
        expect(new Set(ids).size, code).toBe(ids.length);
        for (const { id, labels, exact } of entries)
          expect((labels.en?.length ?? 0) + (exact?.en?.length ?? 0), id).toBeGreaterThan(0);
      }
      for (const { id, labels } of ENGLISH_FORM_QUESTIONS) {
        const own = pack.sensitiveQuestions.find((one) => one.id === id);
        expect(own?.labels.en ?? [], `${code} ${id}`).toEqual(
          expect.arrayContaining(labels.en ?? []),
        );
      }
    }
  });

  it('count every question of their own only on their forms', () => {
    const shared = new Set(ENGLISH_FORM_QUESTIONS.map(({ id }) => id));
    for (const code of CODES)
      for (const { id, onlyOn, formOnly } of packFor(code)!.sensitiveQuestions)
        if (!shared.has(id)) expect([id, onlyOn, formOnly]).toEqual([id, 'country', true]);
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

describe('the job’s country', () => {
  it.each([
    ['Lagos', 'NG'],
    ['Lagos State', 'NG'],
    ['Ikeja, Lagos', 'NG'],
    ['Victoria Island, Lagos', 'NG'],
    ['Abuja, FCT', 'NG'],
    ['Port Harcourt', 'NG'],
    ['Jos, Plateau', 'NG'],
    ['Aba, Abia', 'NG'],
    ['Warri, Delta', 'NG'],
    ['Minna, Niger', 'NG'],
    ['Niger State', 'NG'],
    ['Lagos/Abuja', 'NG'],
    ['Lagos (Hybrid)', 'NG'],
    ['Lagos, Nigeria or Remote', 'NG'],
    ['Remote - NG', 'NG'],
    ['Lagos, Portugal', 'PT'],
    ['Lagos, Algarve', 'PT'],
    ['Lagos de Moreno, Jalisco', 'MX'],
    ['Lagos de Moreno', 'MX'],
    ['Los Lagos, Chile', 'CL'],
    ['Lagos, LA', 'US'],
    ['Delta', null],
    ['Delta, BC', 'CA'],
    ['Plateau', null],
    ['Two Rivers', null],
    ['Two Rivers, WI', 'US'],
    ['Lagos or London', null],
    ['Lagos / Accra', null],
    ['Lagos, Accra, Nairobi', null],
    ['Nairobi or Lagos', null],
    ['Nigeria, Ghana', null],
    ['Kano, Japan', null],
    ['Accra', 'GH'],
    ['Greater Accra', 'GH'],
    ['Kumasi, Ashanti', 'GH'],
    ['Ho, Volta Region', 'GH'],
    ['Wa, Upper West', 'GH'],
    ['Tamale, Northern Region', 'GH'],
    ['Accra or Kumasi', 'GH'],
    ['Remote, Ghana', 'GH'],
    ['Savannah', null],
    ['Savannah, GA', 'US'],
    ['Central', null],
    ['Northern Region', null],
    ['Accra, Ohio', 'US'],
    ['Accra or Abidjan', null],
    ['Ghana, West Virginia', 'US'],
    ['Manila', 'PH'],
    ['Makati, Metro Manila', 'PH'],
    ['Makati, NCR', 'PH'],
    ['Quezon City, QC', 'PH'],
    ['Bonifacio Global City, Taguig, Philippines', 'PH'],
    ['Cebu City', 'PH'],
    ['General Santos', 'PH'],
    ['Subic Bay', 'PH'],
    ['Victoria, Laguna', 'PH'],
    ['Santa Rosa, Laguna', 'PH'],
    ['San Jose, Batangas', 'PH'],
    ['San Fernando, La Union', 'PH'],
    ['Santiago, Isabela', 'PH'],
    ['Remote - PH', 'PH'],
    ['Manila, AR', 'US'],
    ['Manila, Arkansas', 'US'],
    ['Manila - Arkansas', null],
    ['San Jose', null],
    ['San Jose, CA', 'US'],
    ['Santa Rosa, CA', 'US'],
    ['Aurora', null],
    ['Aurora, CO', 'US'],
    ['Isabela', null],
    ['Isabela, PR', 'US'],
    ['Laguna Hills', null],
    ['Laguna Beach, CA', 'US'],
    ['San Cristóbal de La Laguna', null],
    ['Manila, Singapore', null],
    ['Manila, Jakarta', null],
    ['Philippines or India', null],
    ['Manila Road, Leeds', 'GB'],
    ['Gurgaon, NCR', 'IN'],
  ])('%s: %s', (location, country) => {
    expect(at(location)).toBe(country);
  });

  it('from the site and the posting’s language', () => {
    expect(at('Remote', 'https://jobs.example.com.ng/1')).toBe('NG');
    expect(at('Remote', 'https://jobs.example.com.gh/1')).toBe('GH');
    expect(at('Remote', 'https://jobs.example.com.ph/1')).toBe('PH');
    expect(at('Lagos', 'https://empregos.example.pt/1')).toBe('PT');
    expect(at('Aurora', 'https://jobs.example.com.ph/1')).toBe('PH');
    expect(at('Central Region', 'https://jobs.example.com.gh/1')).toBe('GH');
    for (const code of CODES) expect(at('Remote', undefined, `en-${code}`)).toBe(code);
  });

  it('reads a long location in under a second', () => {
    for (const part of ['Lagos ', 'Lagos, ', 'Manila / ', 'lagos (', 'Accra - ']) {
      const start = performance.now();
      at(part.repeat(Math.ceil(30_000 / part.length)));
      expect(performance.now() - start, part).toBeLessThan(within(4000));
    }
  });
});

describe('the address', () => {
  it('is asked as each country writes it', () => {
    for (const code of CODES) {
      const { rows, regions } = addressLayout(code);
      expect(rows.flat(), code).toEqual(
        expect.arrayContaining(['street', 'area', 'city', 'region', 'postalCode']),
      );
      expect(regions.length, code).toBeGreaterThan(15);
    }
    expect(addressLayout('GH').regions).toHaveLength(16);
    expect(addressLayout('NG').regions).toHaveLength(37);
    const provinces = addressLayout('PH').regions.map(({ key }) => key);
    expect(provinces).toEqual(
      expect.arrayContaining(['Davao de Oro', 'Maguindanao del Sur', 'Occidental Mindoro']),
    );
    expect(provinces).not.toContain('Compostela Valley');
    for (const [code, good, bad] of [
      ['NG', ['900001'], ['9000']],
      ['GH', ['GA-183', 'GT-372', 'GA-183-8164', 'GA1838164'], ['183', '00233']],
      ['PH', ['1008'], ['100']],
    ] as const) {
      const pattern = addressLayout(code).postalPattern!;
      for (const one of good) expect(pattern.test(one), one).toBe(true);
      for (const one of bad) expect(pattern.test(one), one).toBe(false);
    }
  });

  it('is written on one line as the country does', () => {
    const line = (code: Code) =>
      addressLine({
        number: '',
        unit: '',
        area: '',
        ...(homes[code].find(({ kind }) => kind === 'address')!.data as {
          street: string;
          city: string;
          region: string;
          postalCode: string;
          country: string;
        }),
      });
    expect(line('NG')).toBe('34 Alayande Close, Garki, Abuja 900001, Federal Capital Territory');
    expect(line('GH')).toBe(
      '7 Asafoatse Nettey Road, East Legon, Accra GA-183-8164, Greater Accra',
    );
    expect(line('PH')).toBe('7117 Kundiman Street, Sampaloc, Manila, 1008 Metro Manila');
  });

  it('fills the parts Your details keep', () => {
    for (const label of ['Residential Address', 'Home Address', 'Address', 'Contact Address'])
      expect(fill(label, ng), label).toBe('34 Alayande Close');
    for (const label of ['City', 'Town', 'City/Town', 'City of residence'])
      expect(fill(label, ng), label).toBe('Abuja');
    for (const label of ['State', 'State of Residence', 'What state do you live in?'])
      expect(fill(label, ng), label).toBe('Federal Capital Territory');
    expect(fill('Country', ng)).toBe('Nigeria');

    for (const label of ['Residential Address', 'Present address'])
      expect(fill(label, gh), label).toBe('7 Asafoatse Nettey Road');
    expect(fill('Town/City', gh)).toBe('Accra');
    expect(fill('Region', gh)).toBe('Greater Accra');
    expect(fill('Region of residence', gh)).toBe('Greater Accra');

    for (const label of ['Present Address', 'Current Address', 'Street'])
      expect(fill(label, ph), label).toBe('7117 Kundiman Street');
    for (const label of ['Barangay', 'Brgy.', 'Barangay/District'])
      expect(fill(label, ph), label).toBe('Sampaloc');
    for (const label of ['City', 'City/Municipality', 'Municipality', 'City or Municipality'])
      expect(fill(label, ph), label).toBe('Manila');
    for (const label of ['Province', 'State/Province'])
      expect(fill(label, ph), label).toBe('Metro Manila');
    for (const label of ['ZIP Code', 'Zip']) expect(fill(label, ph), label).toBe('1008');
  });

  it('finds the region in a list only by a whole name', () => {
    expect(fill(list('State of residence', ['Lagos', 'Abuja (FCT)', 'Ogun']), ng)).toBe(
      'Abuja (FCT)',
    );
    expect(fill(list('State', ['Lagos State', 'FCT']), ng)).toBe('FCT');
    expect(fill(list('State', ['Lagos', 'Niger']), ng)).toBe('ask');
    expect(regionOption('NG', 'Ogun State', ['Oyo', 'Ogun'])).toBe('Ogun');
    expect(regionOption('NG', 'Niger', ['Niger State', 'Nigeria'])).toBe('Niger State');
    expect(regionOption('NG', 'Rivers', ['Cross River State', 'Rivers State'])).toBe(
      'Rivers State',
    );
    expect(fill(list('Region', ['GREATER ACCRA REGION', 'CENTRAL REGION']), gh)).toBe(
      'GREATER ACCRA REGION',
    );
    expect(regionOption('GH', 'Western', ['Western North', 'Eastern'])).toBeNull();
    expect(regionOption('GH', 'Bono', ['Bono East', 'Brong-Ahafo'])).toBeNull();
    expect(regionOption('GH', 'Bono', ['Bono East', 'Bono Region'])).toBe('Bono Region');
    expect(fill(list('Province', ['Cavite', 'NCR']), ph)).toBe('NCR');
    expect(fill(list('Province', ['Rizal', 'Metropolitan Manila']), ph)).toBe(
      'Metropolitan Manila',
    );
    expect(
      regionOption('PH', 'Occidental Mindoro', ['Mindoro Occidental', 'Mindoro Oriental']),
    ).toBe('Mindoro Occidental');
    expect(regionOption('PH', 'Davao de Oro', ['Compostela Valley', 'Davao del Sur'])).toBe(
      'Compostela Valley',
    );
    expect(
      regionOption('PH', 'Maguindanao del Sur', ['Maguindanao', 'Maguindanao del Norte']),
    ).toBeNull();
    expect(regionOption('PH', 'Samar', ['Eastern Samar', 'Northern Samar'])).toBeNull();
    expect(regionOption('PH', 'Cotabato', ['South Cotabato', 'North Cotabato'])).toBe(
      'North Cotabato',
    );
  });

  it('gives the digital address only when it is one', () => {
    for (const label of [
      'Digital Address',
      'Digital Address (Ghana Post GPS)',
      'Ghana Post GPS',
      'GhanaPost GPS Address',
      'GhanaPostGPS',
      'GPS Address',
      'Residential GPS address',
    ]) {
      expect(asksDigitalAddress(label, 'GH'), label).toBe(true);
      expect(fill(label, gh), label).toBe('GA-183-8164');
      expect(fill(label, living('GH', { city: 'Accra', postalCode: 'GA-183' })), label).toBe('ask');
      expect(
        fill(label, living('GH', { city: 'London', postalCode: 'SW1A 1AA', country: 'GB' })),
        label,
      ).toBe('ask');
      expect(fill(label, living('GH', { city: 'Accra' })), label).toBe('ask');
      expect(asksDigitalAddress(label, 'NG'), label).toBe(false);
    }
    expect(fill('Postcode', living('GH', { city: 'Accra', postalCode: 'GA-183' }))).toBe('GA-183');
    expect(fill('House No./Digital Address', gh)).toBe('ask');
    expect(fill('Residential Address/Ghana Post Code', gh)).toBe('ask');
    expect(mayPlace('House No./Digital Address', 'en', 'GH')).toBe(false);
    for (const code of ['GA-183-8164', 'ga1838164', 'AK-0123-4567'])
      expect(isDigitalAddress(code), code).toBe(true);
    for (const code of ['GA-183', '900001', '00233', ''])
      expect(isDigitalAddress(code), code).toBe(false);
  });

  it('gives a barangay and a permanent address only from the right address', () => {
    const elsewhere = having('PH', [
      item('address', {
        street: '1 Main Street',
        area: 'Mission',
        city: 'Austin',
        region: 'TX',
        country: 'US',
      }),
    ]);
    expect(fill('Barangay', elsewhere)).toBe('ask');
    expect(fill('Permanent Address', ph)).toBe('ask');
    const registered = having('PH', [
      ...homes.PH.filter(({ kind }) => kind === 'address'),
      item('address', {
        street: '12 Rizal Street',
        area: 'Poblacion',
        city: 'Dumaguete City',
        region: 'Negros Oriental',
        postalCode: '6200',
        country: 'PH',
        registered: true,
      }),
    ]);
    expect(fill('Permanent Address', registered)).toContain('12 Rizal Street');
    expect(fill('Present Address', registered)).toBe('7117 Kundiman Street');
    expect(fill('City/Municipality', registered)).toBe('Manila');
  });

  it('asks what isn’t the home or isn’t kept, and lets no model place it', () => {
    const asked: Record<Code, string[]> = {
      NG: [
        ...['LGA', 'Local Government Area', 'Local Government Area of Residence', 'Region'],
        ...['Permanent Home Address', 'Permanent Address', 'Postal Address', 'Nearest bus stop'],
        ...['Closest landmark', 'Preferred state', 'Preferred work location', 'Area'],
      ],
      GH: [
        ...['District', 'Permanent Address', 'Postal Address', 'P.O. Box', 'Mailing address'],
        ...['Preferred region', 'Present Address in full'],
      ],
      PH: [
        ...['Region', 'District', 'Provincial Address', 'City Address', 'Subdivision/Village'],
        ...['House/Block/Lot No.', 'Barangay, City', 'Unit No., Building, Street, Barangay'],
        ...['Purok/Sitio', 'Are you willing to be assigned in the province?'],
      ],
    };
    for (const code of CODES)
      for (const label of asked[code]) {
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe('ask');
        expect(mayPlace(label, 'en', code), `${code} ${label}`).toBe(false);
      }
  });
});

describe('names, contact details, pay and leave to work', () => {
  it('fills the person’s own', () => {
    for (const label of ['First Name', 'Given name']) expect(fill(label, ng)).toBe('Chidinma');
    for (const label of ['First Names', 'First name(s)']) expect(fill(label, gh)).toBe('Kwame Yaw');
    expect(fill('Middle Name', ph)).toBe('Santos');
    for (const label of ['Surname', 'Last Name', 'Family name'])
      expect(fill(label, ph), label).toBe('Dela Cruz');
    for (const label of ['Phone number', 'GSM Number', 'Mobile No.', 'Contact number'])
      expect(fill(label, ng), label).toBe('+234 803 123 4567');
    for (const label of ['Cellphone Number', 'Cellphone No.', 'Cell phone', 'Mobile No.'])
      expect(fill(label, ph), label).toBe('+63 917 123 4567');
    expect(fill('Notice period', ng)).toBe('1 month');
  });

  it('writes the whole name in the order the label asks', () => {
    expect(fill('Full Name', ng)).toBe('Chidinma Grace Okafor');
    for (const label of [
      'Full Name (Surname first)',
      'Full Name (Last Name, First Name, Middle Name)',
    ])
      expect(fill(label, ng), label).toBe('Okafor Chidinma Grace');
    // "Other names" are left to the person, so a label that names them is asked.
    expect(fill('Full name (surname, first name, other names)', ng)).toBe('ask');
    expect(fill('Full Name (First name first)', ng)).toBe('Chidinma Grace Okafor');
    expect(fill('Name (Surname First)', gh)).toBe('Mensah Kwame');
    expect(fill('Name (Last, First, Middle)', ph)).toBe('Dela Cruz Maria Santos');
    // As before on a US form.
    expect(fill('Full Name (Surname first)', profileOf('NG', 'US'))).toBe('Chidinma Grace Okafor');
  });

  it('never fills other people’s details, nor another number', () => {
    for (const code of CODES)
      for (const label of [
        "Guarantor's name",
        "Guarantor's Address",
        'Guarantor phone number',
        'Name of guarantor',
        'Referee name',
        'Referee email',
        'Alternative number',
        'WhatsApp number',
        'Phone Number (WhatsApp)',
        'Landline',
        'Name Extension (Jr., Sr.)',
        "Supervisor's name",
      ])
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe('ask');
    for (const code of CODES)
      for (const label of ["Guarantor's name", 'Alternative number', 'WhatsApp number'])
        expect(mayPlace(label, 'en', code), `${code} ${label}`).toBe(false);
  });

  it('asks about national service and professional numbers', () => {
    for (const label of [
      'NYSC Status',
      'NYSC certificate number',
      'NYSC YEAR OF DISCHARGE',
      'Have you completed your NYSC?',
    ])
      expect(fill(label, ng), label).toBe('ask');
    expect(fill('Year of national service', gh)).toBe('ask');
    for (const label of ['PRC License No.', 'Civil service eligibility', 'Agency Employee No.'])
      expect(fill(label, ph), label).toBe('ask');
  });

  it('fills the pay wanted only by the month, in its own currency and terms', () => {
    for (const [on, value, labels] of [
      [
        ng,
        '450000',
        [
          'Expected Monthly Salary',
          'Expected monthly salary (NGN)',
          'Expected monthly salary (₦)',
          'Expected monthly salary in Naira',
          'What is your salary expectation per month?',
        ],
      ],
      [
        gh,
        '6000',
        [
          'Expected monthly salary',
          'Expected monthly salary (GHS)',
          'Expected Monthly Salary (GH¢)',
          'Expected monthly salary (GH₵)',
          'Expected salary per month in cedis',
        ],
      ],
      [
        ph,
        '45000',
        [
          'Expected monthly salary',
          'Expected Monthly Salary (PHP)',
          'Desired salary (PHP/month)',
          'Expected salary per month in Pesos',
          'Expected monthly salary (₱)',
        ],
      ],
    ] as const)
      for (const label of labels) expect(fill(label, on), label).toBe(value);
    for (const code of CODES)
      for (const label of [
        'Expected salary',
        'Salary expectation',
        'Expected annual salary',
        'Expected monthly salary (USD)',
        'Expected monthly salary (£)',
        'Expected net monthly salary',
        'Expected gross monthly salary',
        'Expected monthly salary (gross)',
        'Expected monthly basic salary',
        'Expected monthly package',
        'Expected monthly CTC',
        'Expected monthly salary range',
        "Expected monthly salary ('000)",
        'Expected monthly salary (₦k)',
        'Expected monthly salary (₱ in thousands)',
        'Current monthly salary',
        'Present Salary',
        'Last monthly salary',
        'Current and expected monthly salary',
        'Expected daily rate',
        'Expected hourly rate',
      ])
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe('ask');
    // Each country's money on another's form.
    expect(fill('Expected monthly salary (GHS)', ng)).toBe('ask');
    expect(fill('Expected monthly salary in Naira', gh)).toBe('ask');
    expect(fill('Expected monthly salary', profileOf('NG', 'GH'))).toBe('ask');
    // Pay saved by the year.
    const yearly = having('NG', [
      item('availability', { salaryAmount: 5400000, salaryPeriod: 'year', salaryCurrency: 'NGN' }),
    ]);
    expect(fill('Expected monthly salary', yearly)).toBe('ask');
    expect(fill('Expected salary', yearly)).toBe('ask');
    expect(fill('Expected annual salary (NGN)', yearly)).toBe('5400000');
  });

  it('answers only the plain question on leave to work, from that country’s permission', () => {
    const names = { NG: 'Nigeria', GH: 'Ghana', PH: 'the Philippines' };
    for (const code of CODES)
      for (const other of CODES)
        for (const ask of [
          'Are you legally authorized to work in',
          'Do you have the legal right to work in',
          'Are you eligible to work in',
        ]) {
          const label = `${ask} ${names[code]}?`;
          const answer = code === other ? 'Yes' : 'ask';
          expect(fill(yesNo(label), profileOf(other)), `${other}: ${label}`).toBe(answer);
          expect(fill(yesNo(label), profileOf(other, code)), `${other} there: ${label}`).toBe(
            answer,
          );
        }
    for (const label of [
      'Do you have the right to work in the ECOWAS region?',
      'Are you authorized to work in any ASEAN country?',
      'Are you authorized to work in Lagos?',
      'Are you eligible to work in Nigeria and Ghana?',
      'Are you authorized to work in West Africa?',
    ])
      for (const code of CODES)
        expect(fill(yesNo(label), profileOf(code)), `${code} ${label}`).toBe('ask');
    for (const [label, on] of [
      ['Are you a Nigerian citizen or permanent resident?', ng],
      ['Are you a Ghanaian citizen or permit holder?', gh],
      ['Are you a Filipino citizen or permanent resident?', ph],
    ] as const)
      expect(fill(yesNo(label), on), label).toBe('ask');
  });
});

describe('what is left to the person', () => {
  const expectAll = (reason: 'id' | 'sensitive', code: Code, labels: readonly string[]) => {
    for (const label of labels)
      expect(
        resolveField({ label, type: 'text' }, profileOf(code)),
        `${code} ${label}`,
      ).toMatchObject({ kind: 'yourself', reason });
  };

  it('the ID numbers and accounts', () => {
    const everywhere = [
      ...['Passport No.', 'Passport', 'International Passport Number', 'ID number', 'TIN'],
      ...["Driver's License Number", "Driver's Licence No.", 'Tax Identification Number'],
      ...['Bank account number', 'Account number', 'Account name', 'Bank name', 'National ID'],
      ...['Means of identification', 'Government-issued ID', "Voter's ID number"],
    ];
    for (const code of CODES) expectAll('id', code, everywhere);
    expectAll('id', 'NG', [
      ...['NIN', 'National Identification Number (NIN)', 'BVN', 'Bank Verification Number'],
      ...['RSA PIN', 'PFA', 'Pension Fund Administrator', 'NHF', 'NHF number', 'PVC', 'NUBAN'],
      ...["Permanent Voter's Card (PVC)"],
    ]);
    expectAll('id', 'GH', [
      ...['Ghana Card Number', 'Ghana Card ID', 'Ghana Card', 'SSNIT No.', 'SSNIT', 'SSF number'],
      ...['NHIS number', 'Mobile Money Number', 'MoMo number', 'E-zwich number'],
    ]);
    expectAll('id', 'PH', [
      ...['SSS No.', 'SSS', 'Social Security (SS) No.', 'PhilHealth No.', 'PhilHealth'],
      ...['PHILHEALTH IDENTIFICATION NO (PIN)', 'Pag-IBIG No.', 'PAG-IBIG MID NO./RTN', 'HDMF'],
      ...['GSIS ID No.', 'UMID', 'PhilSys Number', 'TIN No.', 'CTC No.', 'Cedula No.'],
      ...['ID/License/Passport No.', 'NBI Clearance No.', 'Solo Parent ID No.'],
    ]);
  });

  it('the personal questions', () => {
    const shared = [
      ...['Title', 'Former names', 'Date of Birth', 'Age', 'Sex', 'Gender', 'Nationality'],
      ...['Religion', 'Marital Status', 'Place of Birth', 'Next of kin', 'Number of children'],
      ...['Emergency contact number', 'Do you have a disability?', 'Tribe', 'Mother tongue'],
      ...['Blood Group', 'Genotype', 'Height', 'Weight (kg)', 'Height (cm)', 'Passport photograph'],
      ...["Father's name", "Father's occupation", 'Occupation of father', "Spouse's employer"],
      ...['Number of siblings', 'Spouse', 'How many children do you have?', 'Are you pregnant?'],
      ...['Have you ever been convicted of a crime?', 'Have you ever been arrested?'],
      ...['Have you ever been charged with an offence?', 'Do you have any pending criminal cases?'],
      ...['Are you an undischarged bankrupt?', 'Do you have any outstanding loans?'],
      ...['Do you smoke?', 'Are you a smoker?', 'Are you HIV positive?', 'Are you vaccinated?'],
      ...[
        'Are you physically challenged?',
        'Any special need?',
        'Do you have any special needs?',
        'Do you have any tattoos?',
      ],
      ...['Dual citizenship', 'What is your tribe?', 'Which tribe do you belong to?'],
    ];
    for (const code of CODES) expectAll('sensitive', code, shared);
    const origin = [
      ...['State of Origin', 'State Origin', 'LGA of Origin', 'State/LGA of Origin', 'Hometown'],
      ...['Home Town', 'What is your hometown?', 'Region of origin', 'District of origin'],
      ...['Village', 'Town/Village of origin', 'Which region are you from?', 'Place of origin'],
      ...['Local Government of Origin', 'Where do you hail from?'],
    ];
    expectAll('sensitive', 'NG', [
      ...origin,
      ...['Geopolitical zone', 'Geo-Political Zone', 'Senatorial district', 'Indigene certificate'],
      ...['Are you an indigene of Lagos State?', 'I am an indigene of Oyo State'],
      ...['Are you a Nigerian?', 'Are you a Nigerian citizen?', 'I am a Nigerian citizen'],
      ...['Do you belong to a secret society?', 'Are you a member of any secret cult?'],
    ]);
    expectAll('sensitive', 'GH', [
      ...origin,
      ...['Traditional area', 'Clan', 'Are you a Ghanaian?', 'Are you a citizen of Ghana?'],
      ...['Nationality at birth', 'Which country or countries are you a citizen of?'],
    ]);
    expectAll('sensitive', 'PH', [
      ...['Civil Status', 'Citizenship', 'Are you a Filipino citizen?', 'Are you Filipino?'],
      ...['Are you a member of any indigenous group?', 'Are you a person with disability?'],
      ...['Are you a PWD?', 'PWD', 'Are you a solo parent?', 'Solo Parent', 'Senior citizen'],
      ...['Have you ever been found guilty of any administrative offense?', 'NBI Clearance'],
      ...['Have you been criminally charged before any court?', "Mother's Maiden Name"],
      ...['Have you ever been a candidate in a national or local election?'],
      ...['Have you ever been accused of any misdeed, wrongdoing or crime?', '2x2 Photo'],
      ...['Have you acquired the status of an immigrant or permanent resident of another country?'],
    ]);
  });

  it('but not ordinary questions beside them', () => {
    const everywhere = [
      'Languages spoken',
      'Describe your experience with payroll',
      'Are you comfortable working at height?',
      "Do you hold a valid driver's license?",
      'Are you willing to relocate?',
      'Do you have relatives working in this company?',
      'Describe a time you built a family of products',
      'Describe your experience with genotype analysis',
    ];
    const ordinary: Record<Code, string[]> = {
      NG: [
        'NYSC Status',
        'Describe your work with communities in the Niger Delta',
        'Describe your experience with pension fund clients',
        'Describe your experience with agent banking in Nigeria',
      ],
      GH: ['Year of national service', 'Describe your experience with mobile money products'],
      PH: [
        'Describe your experience working with indigenous communities',
        'PRC License No.',
        'Experience with SSS, PhilHealth and HR benefits processing',
        'Describe your work with Filipino artisans',
      ],
    };
    for (const code of CODES)
      for (const label of [...everywhere, ...ordinary[code]])
        expect(yourselfReason(label, 'en', code), `${code} ${label}`).toBeNull();
  });

  it('is never kept when it names a number, whatever the job’s country', () => {
    for (const label of [
      ...['National Identification Number (NIN)', 'NIN', 'BVN', 'Bank Verification Number'],
      ...['RSA PIN', 'NHF number', 'PVC number', 'Ghana Card number', 'Ghana Card', 'SSNIT number'],
      ...['SSF No.', 'Voter ID number', 'Mobile money number', 'SSS number', 'PhilHealth number'],
      ...['Pag-IBIG number', 'HDMF No.', 'UMID number', 'PhilSys number', 'CTC No.', 'ID number'],
      ...['Community Tax Certificate', 'NBI clearance number', 'GCash number', 'Valid ID'],
    ]) {
      expect(mayKeep(label, 'X'), label).toBe(false);
      expect(isNeverDrafted(label) || isIdLabel(label), label).toBe(true);
    }
  });

  it('is kept elsewhere when it is ordinary there, and never drafted when it is personal', () => {
    for (const label of ['PVC', 'SSS', 'PFA', 'Village', 'Tattoos', 'Outstanding loans'])
      expect(mayKeep(label, 'none'), label).toBe(true);
    for (const label of [
      ...['State of origin', 'What is your hometown?', 'What is your tribe?', 'Blood group'],
      ...[
        'Do you belong to a secret society?',
        'What is your height?',
        'How many wives do you have?',
      ],
      ...['Are you a Nigerian citizen?', 'Are you a Ghanaian?', 'Are you a Filipino citizen?'],
      ...['Are you a solo parent?', 'Have you ever been charged with an administrative offense?'],
      ...['Are you a member of any indigenous group?', 'Do you have any outstanding loans?'],
    ])
      expect(isNeverDrafted(label), label).toBe(true);
    for (const label of [
      'Describe your experience with PVC piping',
      'Describe your experience supporting indigenous communities',
      'Describe your experience working with solo parents',
      'Describe your experience with genotype analysis',
      'Describe your experience with SSS and PhilHealth reports',
      'Tell us about your experience in the Philippines',
    ])
      expect(isNeverDrafted(label), label).toBe(false);
  });

  it('takes no ordinary line out of a resume', () => {
    for (const line of [
      'NYSC, Kano State, 2018-2019',
      'National Service, Ghana Education Service, 2020',
      'SSNIT, Accra: benefits officer',
      'Processed SSS, PhilHealth and Pag-IBIG contributions for 300 staff',
      'GSIS, Pasay City: analyst',
      'Worked with indigenous communities in Mindanao',
      'PVC pipe production, Ikeja',
      'Genotype analysis, Lagos University Teaching Hospital',
      'Licensed civil engineer, PRC',
      'Mobile money product owner, Kumasi',
      'State of origin data platform for the Federal Character Commission',
    ])
      expect(removeForbidden(line), line).toBe(line);
  });
});

describe('the forms of other countries', () => {
  /** Words of the three countries, on a form elsewhere. */
  const LABELS = [
    ...['Title', 'City', 'State', 'Region', 'Province', 'District', 'Address', 'Street address'],
    ...['Permanent Address', 'Postal address', 'Residential address', 'Zip code', 'Municipality'],
    ...['First name(s)', 'Given names', 'Full name', 'Full Name (Surname first)', 'Middle Name'],
    ...['Mobile', 'Cellphone number', 'GSM number', 'WhatsApp number', 'Digital address', 'Suffix'],
    ...['Salary expectations', 'Expected salary', 'Expected monthly salary', 'Current salary'],
    ...['Expected monthly gross salary', 'Notice period', 'Barangay', 'LGA', 'Local government'],
    ...['PVC', 'PFA', 'SSS', 'CTC', 'Bank', 'Bank name', 'Account number', 'Passport', 'TIN'],
    ...['ID number', 'Valid ID', 'NIN', 'Ghana Card', 'UMID', 'Voter ID number', 'PSN', 'IP'],
    ...['Hometown', 'Home town', 'State of origin', 'Village', 'Tribe', 'Clan', 'Mother tongue'],
    ...['Height', 'Weight', 'Blood group', 'Genotype', 'Spouse', 'Parents', "Father's occupation"],
    ...['Are you a Nigerian citizen?', 'Are you Filipino?', 'Solo parent', 'PWD', 'Cult'],
    ...['Dual citizenship', 'Outstanding loans', 'Pending cases', 'Administrative case'],
    ...['National service', 'NYSC status', 'Guarantor', 'Next of kin', 'Location', 'Area'],
    ...['Are you authorized to work in the United States?', 'Do you require sponsorship?'],
    ...['Are you authorized to work in Nigeria?', 'Are you eligible to work in the Philippines?'],
  ];

  it('fill as they did without the three packs', () => {
    for (const country of ['US', 'GB', 'CA', 'IN', 'SG', 'AU', 'IE', 'ZA', 'KE', null])
      for (const label of LABELS)
        for (const field of [{ label, type: 'text' as const }, yesNo(label)]) {
          const profile = { ...profileOf('NG', country), items: [...fullProfile] };
          const now = resolveField(field, profile);
          const before = resolveField(field, { ...profile, packs: released });
          expect(now, `${country} ${label}`).toEqual(before);
        }
  });

  it('ask a barangay beside a city, as before', () => {
    for (const country of ['GB', 'IE', 'AU', 'NZ', 'NG'])
      for (const label of ['Barangay, City', 'Barangay', 'Brgy./City'])
        expect(fill(label, profileOf('NG', country)), `${country} ${label}`).toBe('ask');
  });

  it('leave only the full names of the IDs to the person', () => {
    for (const country of ['US', 'CA', 'SG', 'IN', 'GB', null]) {
      for (const label of [
        'National Identification Number',
        'Bank Verification Number',
        'Ghana Card number',
        'SSNIT number',
        'PhilHealth number',
        'Pag-IBIG number',
      ])
        expect(yourselfReason(label, 'en', country), `${country} ${label}`).toBe('id');
      for (const label of ['PVC', 'PFA', 'SSS', 'CTC', 'Hometown', 'Height', 'Solo parent', 'PWD'])
        expect(yourselfReason(label, 'en', country), `${country} ${label}`).toBeNull();
    }
  });

  it('ask pay in naira, cedis or pesos of someone paid in pounds', () => {
    const british: Profile = {
      ...profileOf('NG', 'GB'),
      items: [
        ...others,
        item('availability', { salaryAmount: 52000, salaryPeriod: 'year', salaryCurrency: 'GBP' }),
      ],
    };
    for (const label of ['Expected salary (NGN)', 'Expected salary (₱)', 'Expected salary (GHS)'])
      expect(fill(label, british), label).toBe('ask');
    expect(fill('Expected salary', british)).toBe('52000');
  });
});

describe('the buttons', () => {
  it('stop before sending', () => {
    for (const name of ['Submit application', 'Apply now', 'Submit', 'Send application'])
      expect(clickKind({ role: 'button', name, href: null, filledOnPage: true }), name).toBe(
        'submit',
      );
    // Never clicked: the person decides.
    for (const name of ['Ipasa', 'Isumite ang aplikasyon', 'Fi ranṣẹ', 'Tura'])
      expect(clickKind({ role: 'button', name, href: null, filledOnPage: true }), name).toBe(
        'unknown',
      );
  });
});

describe('long labels', () => {
  it('are read without a long wait', () => {
    for (const part of [
      ...['permanent ', 'digital gps ', 'ghana post ', 'barangay ', 'full name surname '],
      ...['state of origin ', 'local government ', 'expected monthly ngn ', 'Are you a Nigerian '],
    ]) {
      const label = part.repeat(Math.ceil(30_000 / part.length));
      for (const code of CODES) {
        const start = performance.now();
        fill(label, profileOf(code));
        asksDigitalAddress(label, code);
        expect(performance.now() - start, `${code} ${part}`).toBeLessThan(within(4000));
      }
    }
  });
});

describe('the mock forms', () => {
  const fieldsOf = (html: string) =>
    [...html.matchAll(/<label>(.*?) <(input|select)([^>]*)>(.*?)<\/label>/g)].map(
      ([, label, tag, attributes, inside], index) => {
        const type = tag === 'select' ? 'select' : /type="(\w+)"/.exec(attributes!)![1]!;
        return {
          ref: `e${index}`,
          label: label!.replace(/&#39;/g, "'"),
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
      const filled = result.plan.map(({ action: step, check }) => {
        const action = step as { ref: string; value?: string; option?: string };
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

  it('Nigeria’s', async () => {
    const { filled, yourself } = await planned('NG');
    expect(filled).toEqual({
      surname: 'Okafor',
      firstName: 'Chidinma',
      email,
      phone: '+234 803 123 4567',
      address: '34 Alayande Close',
      city: 'Abuja',
      state: 'Abuja (FCT)',
      expected: '450000',
      authorized: 'Yes',
    });
    expect(yourself).toEqual([
      'Other Name',
      'Date of Birth',
      'Gender',
      'Marital Status',
      'State of Origin',
      'National Identification Number (NIN)',
      'BVN',
      'Tribe',
      'Genotype',
    ]);
  });

  it('Ghana’s', async () => {
    const { filled, yourself } = await planned('GH');
    expect(filled).toEqual({
      surname: 'Mensah',
      firstNames: 'Kwame Yaw',
      email,
      mobile: '+233 24 123 4567',
      address: '7 Asafoatse Nettey Road',
      digital: 'GA-183-8164',
      town: 'Accra',
      region: 'Greater Accra',
      expected: '6000',
      authorized: 'Yes',
    });
    expect(yourself).toEqual([
      'Former names',
      'Date of Birth',
      'Home Town',
      'Nationality',
      'Ghana Card Number',
      'SSNIT No.',
      'Name of spouse',
    ]);
  });

  it('the Philippines’', async () => {
    const { filled, yourself } = await planned('PH');
    expect(filled).toEqual({
      lastName: 'Dela Cruz',
      firstName: 'Maria',
      middleName: 'Santos',
      email,
      cellphone: '+63 917 123 4567',
      address: '7117 Kundiman Street',
      barangay: 'Sampaloc',
      city: 'Manila',
      province: 'Metro Manila',
      zip: '1008',
      expected: '45000',
      authorized: 'Yes',
    });
    expect(yourself).toEqual([
      'Date of Birth',
      'Age',
      'Civil Status',
      'Height (cm)',
      'SSS No.',
      'PhilHealth No.',
      'Pag-IBIG No.',
      'TIN',
      'Are you a solo parent?',
    ]);
  });

  it('are postings Alex places in their country', async () => {
    const site = await startMockAts();
    try {
      for (const [code, location] of [
        ['ng', 'Ikeja, Lagos'],
        ['gh', 'Kumasi, Ashanti'],
        ['ph', 'Makati, Metro Manila'],
      ] as const) {
        expect(await (await fetch(`${site.url}/${code}/jobs/1`)).text(), code).toContain(location);
        expect(at(location)).toBe(code.toUpperCase());
      }
    } finally {
      await site.close();
    }
  });
});
