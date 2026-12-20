import { describe, expect, it } from 'vitest';
import { LANGUAGE_CODES } from '@shared/languages';
import { COUNTRY_PACKS, countryPackSchema } from '@shared/countries';
import type { SavedAnswer } from '@shared/personal';
import { resolveField, type Resolution } from '../../src/main/fill/resolve';
import { commonFields, fieldsIn, fullProfile, item } from '../fixtures/forms/common-fields';

const now = new Date('2026-12-15T12:00:00Z');
const why: SavedAnswer = {
  id: '9e0f0f0e-0000-4000-8000-000000000001',
  question: 'Why do you want to work at Stripe?',
  answer: 'Payments that just work matter to every small business.',
  source: 'user',
  company: 'Stripe',
  timesUsed: 0,
  updatedAt: 0,
};
const bank = (question: string) => (question === why.question ? why : null);
const profile = { items: fullProfile, bank, language: 'en' as const, now, jobCountry: 'US' };
const fill = (result: Resolution) => {
  if (result.kind !== 'fill') throw new Error(`${result.kind}: ${JSON.stringify(result)}`);
  return result;
};

describe('answering a form from Your details', () => {
  it('fills every field of a common form, each with where its answer came from', () => {
    const results = commonFields.map((field) => resolveField(field, profile));
    expect(results.filter(({ kind }) => kind !== 'fill')).toEqual([]);
    const values = Object.fromEntries(
      commonFields.map((field, index) => [field.label, fill(results[index]!).value]),
    );
    expect(values).toMatchObject({
      'First Name *': 'Maya',
      'Last Name *': 'Okafor',
      'Email *': 'maya.okafor@example.com',
      Phone: '+1 404 555 0142',
      'Address Line 1': '18 Magnolia Lane',
      State: 'Georgia',
      Country: 'United States',
      'LinkedIn Profile': 'https://www.linkedin.com/in/mayaokafor',
      Website: 'https://mayaokafor.dev',
      'Current Company': 'Lantern Freight Systems',
      Degree: "Bachelor's",
      'Are you legally authorized to work in the United States?': 'Yes',
      'Are you at least 18 years of age?': 'Yes',
      'Are you willing to relocate?': 'No',
      'How many years of experience do you have?': '9',
      'Desired salary': '150000',
      'Why do you want to work at Stripe?': why.answer,
      'Tell us about a project you are proud of.':
        'I moved 14 services to Kubernetes with no downtime.',
      Gender: 'Decline to self-identify',
      'Race/Ethnicity': 'Decline to self-identify',
      'Disability Status': "I don't wish to answer",
      'Veteran Status': 'I prefer not to answer',
    });
    const sources = results.map((result) => fill(result).source.kind);
    expect(sources.filter((kind) => kind === 'personal').length).toBeGreaterThan(20);
    expect(
      fill(results[commonFields.findIndex(({ key }) => key === 'yearsExperience')]!).source,
    ).toEqual({
      kind: 'calculation',
      rule: 'years_from_jobs',
      itemIds: [fullProfile[6]!.id, fullProfile[7]!.id],
    });
    expect(fill(results[23]!).source).toEqual({ kind: 'answer_bank', answerId: why.id });
  });

  it.each(LANGUAGE_CODES.filter((code) => code !== 'en'))(
    'fills the same form with its labels in %s',
    (language) => {
      const asked = fieldsIn(language)
        .map((field) => ({ field, result: resolveField(field, { ...profile, language }) }))
        .filter(({ result }) => result.kind !== 'fill');
      expect(asked).toEqual([]);
    },
  );

  it('asks when Your details have no answer, and never guesses', () => {
    const empty = { items: [], bank: () => null, language: 'en' as const, now, jobCountry: 'US' };
    expect(resolveField({ label: 'First name', type: 'text' }, empty)).toMatchObject({
      kind: 'ask',
      reason: 'missing',
    });
    expect(resolveField({ label: 'Favourite colour', type: 'text' }, empty)).toMatchObject({
      kind: 'ask',
      reason: 'unknown',
    });
    expect(resolveField({ label: 'Cover letter message', type: 'textarea' }, empty)).toEqual({
      kind: 'draft',
      question: 'Cover letter message',
    });
  });

  it('gives demographic answers only as the user chose them, and only from the options', () => {
    const chose = { ...profile, items: [item('eeo', { gender: 'female' })] };
    const gender = commonFields.find(({ key }) => key === 'gender')!;
    expect(fill(resolveField(gender, chose)).value).toBe('Female');
    // Without a way to decline among the options, Alex asks.
    expect(resolveField({ ...gender, options: ['Female', 'Male'] }, profile)).toMatchObject({
      kind: 'ask',
      reason: 'no_option',
    });
    // Never typed into a free text field.
    expect(resolveField({ label: 'Gender', type: 'text' }, profile)).toMatchObject({ kind: 'ask' });
  });

  it('answers equal-opportunity questions from the US answers only on US forms', () => {
    const gender = {
      label: 'Gender',
      type: 'select' as const,
      options: ['Male', 'Female', 'Prefer not to say'],
    };
    const chose = { ...profile, items: [item('eeo', { gender: 'female' })] };
    expect(resolveField(gender, { ...chose, jobCountry: 'IN' })).toEqual({
      kind: 'yourself',
      reason: 'sensitive',
    });
    expect(resolveField(gender, { ...chose, jobCountry: null })).toEqual({
      kind: 'yourself',
      reason: 'sensitive',
    });
    expect(fill(resolveField(gender, { ...chose, jobCountry: 'US' })).value).toBe('Female');
  });

  it('leaves ID numbers to the person, even with a saved answer or one of their own', () => {
    const ssn = { label: 'Social Security Number', type: 'text' as const };
    const own = item('custom', { question: 'Social Security Number', answer: '123-45-6789' });
    const saved = () => ({ ...why, question: 'Social Security Number', answer: '123-45-6789' });
    for (const jobCountry of ['US', 'IN', null]) {
      expect(
        resolveField(ssn, { ...profile, items: [...fullProfile, own], bank: saved, jobCountry }),
      ).toEqual({ kind: 'yourself', reason: 'id' });
    }
  });

  it('answers a yes or no question about a license from a saved answer', () => {
    const question = "Do you have a valid driver's license?";
    const saved = () => ({ ...why, question, answer: 'Yes', company: null });
    expect(
      fill(
        resolveField(
          { label: question, type: 'radio', options: ['Yes', 'No'] },
          {
            ...profile,
            bank: saved,
          },
        ),
      ).value,
    ).toBe('Yes');
    expect(
      resolveField({ label: "Driver's license number", type: 'text' }, { ...profile, bank: saved }),
    ).toEqual({ kind: 'yourself', reason: 'id' });
  });

  it('answers for the country the question names', () => {
    const items = [
      item('authorization', { country: 'United States', authorized: 'yes' }),
      item('authorization', { country: 'Canada', authorized: 'no' }),
    ];
    const ask = (label: string) =>
      resolveField({ label, type: 'radio', options: ['Yes', 'No'] }, { ...profile, items });
    expect(fill(ask('Are you legally authorized to work in Canada?')).value).toBe('No');
    expect(fill(ask('Are you legally authorized to work in the US?')).value).toBe('Yes');
    expect(ask('Are you legally authorized to work in Mexico?')).toMatchObject({ kind: 'ask' });
  });

  it('answers years with one skill from that skill', () => {
    const result = resolveField(
      { label: 'How many years of experience do you have with Python?', type: 'number' },
      profile,
    );
    expect(fill(result)).toMatchObject({ value: '6', source: { kind: 'personal' } });
  });

  it('reads "Not Hispanic or Latino" as no, never as yes', () => {
    const field = {
      label: 'Ethnicity',
      type: 'select' as const,
      options: ['Not Hispanic or Latino', 'Decline to self-identify'],
    };
    const chose = { ...profile, items: [item('eeo', { ethnicity: 'hispanic_latino' })] };
    expect(resolveField(field, chose)).toMatchObject({ kind: 'ask', reason: 'no_option' });
    expect(
      resolveField({ ...field, options: ['Hispanic or Latino', ...field.options] }, chose),
    ).toMatchObject({ kind: 'fill', value: 'Hispanic or Latino' });
  });
});

describe('the country of an address', () => {
  const withCountry = (country: string, language: 'en' | 'es' = 'en') => ({
    ...profile,
    language,
    items: [item('address', { street: '1 Main Road', country })],
  });
  const field = { label: 'Country', type: 'text' as const };

  it('fills the name of a stored country code in the language of the form', () => {
    expect(fill(resolveField(field, withCountry('IN'))).value).toBe('India');
    expect(fill(resolveField({ label: 'País', type: 'text' }, withCountry('US', 'es'))).value).toBe(
      'Estados Unidos',
    );
  });

  it('fills a country typed as free text just as it was typed', () => {
    expect(fill(resolveField(field, withCountry('India'))).value).toBe('India');
    expect(fill(resolveField(field, withCountry('United States'))).value).toBe('United States');
  });

  it('fills the area of an address', () => {
    const area = resolveField(
      { label: 'Neighborhood', type: 'text' },
      { ...profile, items: [item('address', { street: 'x', area: 'Jayanagar' })] },
    );
    expect(fill(area).value).toBe('Jayanagar');
  });
});

describe('names on a form for a job in a country that writes the family name first', () => {
  const jp = countryPackSchema.parse({
    ...COUNTRY_PACKS.US,
    code: 'JP',
    familyFirstLanguages: ['ja'],
    nameReading: true,
  });
  const packs = { JP: jp };
  const items = [
    item('person', {
      firstName: '太郎',
      lastName: '山田',
      firstNameReading: 'タロウ',
      lastNameReading: 'ヤマダ',
    }),
  ];
  const on = (language: 'ja' | 'en', people = items) => ({
    items: people,
    bank: () => null,
    language,
    now,
    jobCountry: 'JP',
    packs,
  });

  it('puts the family name first on a Japanese form, and the given name first in English', () => {
    expect(fill(resolveField({ label: '氏名', type: 'text' }, on('ja'))).value).toBe('山田 太郎');
    expect(fill(resolveField({ label: 'Full name', type: 'text' }, on('en'))).value).toBe(
      '太郎 山田',
    );
  });

  it('gives the reading in hiragana or katakana, as the label asks', () => {
    expect(fill(resolveField({ label: 'ふりがな', type: 'text' }, on('ja'))).value).toBe(
      'やまだ たろう',
    );
    expect(fill(resolveField({ label: 'フリガナ', type: 'text' }, on('ja'))).value).toBe(
      'ヤマダ タロウ',
    );
    expect(fill(resolveField({ label: 'セイ', type: 'text' }, on('ja'))).value).toBe('ヤマダ');
    expect(fill(resolveField({ label: 'フリガナ（メイ）', type: 'text' }, on('ja'))).value).toBe(
      'タロウ',
    );
    expect(fill(resolveField({ label: '氏名（カナ）', type: 'text' }, on('ja'))).value).toBe(
      'ヤマダ タロウ',
    );
    expect(fill(resolveField({ label: '名（ふりがな）', type: 'text' }, on('ja'))).value).toBe(
      'たろう',
    );
  });

  it('asks for a reading that is not in Your details, never guesses it', () => {
    const noReading = [item('person', { firstName: '太郎', lastName: '山田' })];
    expect(resolveField({ label: 'フリガナ', type: 'text' }, on('ja', noReading))).toEqual({
      kind: 'ask',
      key: 'fullNameReading',
      reason: 'missing',
    });
    expect(resolveField({ label: 'メイ', type: 'text' }, on('ja', noReading))).toEqual({
      kind: 'ask',
      key: 'firstNameReading',
      reason: 'missing',
    });
  });
});

describe('the house number, complement and registered address', () => {
  const on = (items: ReturnType<typeof item>[], language: 'pt-BR' | 'id' | 'vi' | 'en') => ({
    items,
    bank: () => null,
    language,
    now,
    jobCountry: null,
  });
  const brazil = item('address', {
    street: 'Rua das Flores',
    number: '123',
    unit: 'Apto 45',
    area: 'Centro',
    city: 'São Paulo',
    region: 'SP',
    postalCode: '01001-000',
    country: 'BR',
  });

  it('fills the number and the complement from their own fields', () => {
    expect(fill(resolveField({ label: 'Número', type: 'text' }, on([brazil], 'pt-BR'))).value).toBe(
      '123',
    );
    expect(
      fill(resolveField({ label: 'Complemento', type: 'text' }, on([brazil], 'pt-BR'))).value,
    ).toBe('Apto 45');
    // Next to its own number and complement fields, the address is the street alone.
    const parts = { streetNumber: true, unit: true };
    expect(
      fill(
        resolveField(
          { label: 'Endereço', type: 'text' },
          { ...on([brazil], 'pt-BR'), page: parts },
        ),
      ).value,
    ).toBe('Rua das Flores');
  });

  it('fills a field asking for the street and number together, in the country order', () => {
    expect(
      fill(resolveField({ label: 'Logradouro e número', type: 'text' }, on([brazil], 'pt-BR')))
        .value,
    ).toBe('Rua das Flores, 123');
    const hanoi = item('address', { street: 'Lê Lợi', number: '7', country: 'VN' });
    expect(
      fill(resolveField({ label: 'Số nhà, tên đường', type: 'text' }, on([hanoi], 'vi'))).value,
    ).toBe('7 Lê Lợi');
    const together = item('address', { street: 'Rua das Flores, 123', country: 'BR' });
    expect(
      fill(resolveField({ label: 'Logradouro e número', type: 'text' }, on([together], 'pt-BR')))
        .value,
    ).toBe('Rua das Flores, 123');
  });

  it('never takes the number out of the street', () => {
    const together = item('address', { street: 'Rua das Flores, 123', country: 'BR' });
    expect(resolveField({ label: 'Número', type: 'text' }, on([together], 'pt-BR'))).toEqual({
      kind: 'ask',
      key: 'streetNumber',
      reason: 'missing',
    });
  });

  it('asks for the registered address when no address is marked as registered', () => {
    expect(resolveField({ label: 'Alamat sesuai KTP', type: 'text' }, on([brazil], 'id'))).toEqual({
      kind: 'ask',
      key: 'registeredAddress',
      reason: 'missing',
    });
  });

  it('fills the registered address on one line, from the address marked as registered', () => {
    const lives = item('address', {
      street: 'Jl. Sudirman',
      number: '5',
      city: 'Jakarta',
      country: 'ID',
    });
    const registered = item('address', {
      street: 'Jl. Melati',
      number: '7',
      area: 'Cempaka Putih',
      city: 'Bandung',
      region: 'Jawa Barat',
      postalCode: '40115',
      country: 'ID',
      registered: true,
    });
    const result = fill(
      resolveField({ label: 'Alamat sesuai KTP', type: 'text' }, on([lives, registered], 'id')),
    );
    expect(result.value).toBe('Jl. Melati, 7, Cempaka Putih, Bandung, Jawa Barat 40115');
    expect(result.source).toEqual({ kind: 'personal', itemIds: [registered.id] });
    expect(
      fill(resolveField({ label: 'Địa chỉ thường trú', type: 'text' }, on([registered], 'vi')))
        .value,
    ).toBe('Jl. Melati, 7, Cempaka Putih, Bandung, Jawa Barat 40115');
  });
});

describe('the parts of the address on the ID card', () => {
  const on = (items: ReturnType<typeof item>[], language: 'id' | 'vi') => ({
    items,
    bank: () => null,
    language,
    now,
    jobCountry: null,
  });
  const lives = item('address', {
    street: 'Jl. Sudirman',
    number: '5',
    unit: 'Lt. 3',
    area: 'Senayan',
    city: 'Jakarta',
    region: 'DKI Jakarta',
    postalCode: '10270',
    country: 'ID',
  });
  const registered = item('address', {
    street: 'Jl. Melati',
    number: '7',
    unit: 'Blok B',
    area: 'Cempaka Putih',
    city: 'Bandung',
    region: 'Jawa Barat',
    postalCode: '40115',
    country: 'ID',
    registered: true,
  });

  it.each([
    ['Kota sesuai KTP', 'id', 'city', 'Bandung'],
    ['Kode pos sesuai KTP', 'id', 'postalCode', '40115'],
    ['Provinsi sesuai KTP', 'id', 'region', 'Jawa Barat'],
    ['Kelurahan sesuai KTP', 'id', 'area', 'Cempaka Putih'],
    ['Nomor rumah sesuai KTP', 'id', 'streetNumber', '7'],
    ['Tỉnh/Thành phố thường trú', 'vi', 'region', 'Jawa Barat'],
    ['Phường/Xã theo CCCD', 'vi', 'area', 'Cempaka Putih'],
  ] as const)('fills "%s" from the registered address', (label, language, key, value) => {
    const result = fill(resolveField({ label, type: 'text' }, on([lives, registered], language)));
    expect([result.key, result.value]).toEqual([key, value]);
    expect(result.source).toEqual({ kind: 'personal', itemIds: [registered.id] });
  });

  it('asks for a part of the ID card address when no address is marked as registered', () => {
    for (const [label, language] of [
      ['Kota sesuai KTP', 'id'],
      ['Kode pos sesuai KTP', 'id'],
      ['Nomor rumah sesuai KTP', 'id'],
      ['Phường/Xã theo CCCD', 'vi'],
    ] as const) {
      const result = resolveField({ label, type: 'text' }, on([lives], language));
      expect(result.kind, label).toBe('ask');
    }
  });

  it('still fills the current address when the label names no ID card', () => {
    expect(
      fill(resolveField({ label: 'Kota', type: 'text' }, on([lives, registered], 'id'))).value,
    ).toBe('Jakarta');
  });

  it('fills the current address when the registered one comes first', () => {
    const first = { ...registered, position: 0 };
    const second = { ...lives, position: 1 };
    for (const [label, value] of [
      // A one-line address, with the number and unit kept apart (no fields of their own here).
      ['Alamat domisili', 'Jl. Sudirman, 5, Lt. 3'],
      ['Kota', 'Jakarta'],
      ['Provinsi', 'DKI Jakarta'],
      ['Kode pos', '10270'],
    ] as const) {
      const result = fill(resolveField({ label, type: 'text' }, on([first, second], 'id')));
      expect(result.value, label).toBe(value);
      expect(result.source).toEqual({ kind: 'personal', itemIds: [lives.id] });
    }
    // With only the registered address, it is where the person lives too.
    expect(fill(resolveField({ label: 'Kota', type: 'text' }, on([registered], 'id'))).value).toBe(
      'Bandung',
    );
  });
});

describe('Portuguese false friends on a form', () => {
  const field = (label: string) => ({ label, type: 'text' as const });
  const asked = (label: string, language: 'pt-BR' | 'pt-PT', jobCountry: string | null) =>
    resolveField(field(label), { ...profile, language, jobCountry });

  it('fills "Apelido" with the family name on a Portuguese form, never on a Brazilian one', () => {
    expect(fill(asked('Apelido', 'pt-PT', 'PT')).value).toBe('Okafor');
    const brazil = asked('Apelido', 'pt-BR', 'BR');
    expect(brazil.kind === 'fill' && brazil.value).not.toBe('Okafor');
  });

  it('asks "Apelido" and "Distrito" when the job country is unknown', () => {
    for (const language of ['pt-BR', 'pt-PT'] as const) {
      expect(asked('Apelido', language, null).kind, language).not.toBe('fill');
      expect(asked('Distrito', language, null).kind, language).not.toBe('fill');
      expect(asked('Apelidos', language, null).kind, language).not.toBe('fill');
      expect(asked('Distritos', language, null).kind, language).not.toBe('fill');
    }
  });
});
