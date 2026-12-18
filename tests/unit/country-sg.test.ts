import { describe, expect, it } from 'vitest';
import { addressLayout } from '@shared/countries/address';
import { COUNTRY_PACKS, packFor } from '@shared/countries';
import type { LanguageCode } from '@shared/languages';
import { fieldKey, labelKey } from '../../src/main/fill/field-labels';
import { resolveField } from '../../src/main/fill/resolve';
import { yourselfReason } from '../../src/main/fill/yourself';
import { checkFill } from '../../src/main/harness/guards/fill';
import { isNeverKept, removeForbidden } from '../../src/main/harness/guards/private-details';
import { draftDetails, mayKeep } from '../../src/main/personal/draft';
import { commonFields, fullProfile, item } from '../fixtures/forms/common-fields';

const reason = (label: string, language: LanguageCode = 'en') =>
  yourselfReason(label, language, 'SG');
const removed = (line: string) => removeForbidden(`Keep\n${line}\nAnd this`) === 'Keep\nAnd this';
const profile = (language: LanguageCode, jobCountry: string | null = 'SG') => ({
  items: fullProfile,
  bank: () => null,
  language,
  now: new Date('2026-12-18T12:00:00Z'),
  jobCountry,
});
const never = (answer: string, question = 'Anything') => isNeverKept(question, answer);

// Every NRIC and FIN here is made up to fit the shape (a letter, seven digits, a letter); none
// is a real person's. The check letter isn't checked, as ICA publishes no algorithm for it.
const NRIC = 'S1234567D';
const FIN = 'G7654321K';
const M_FIN = 'M1234567B'; // ICA's own example of the M series.

describe('the Singapore pack', () => {
  it('is registered, unchecked, with its languages and conventions', () => {
    const pack = packFor('SG')!;
    expect(pack.code).toBe('SG');
    expect(pack.formLanguages).toEqual(['en', 'zh-Hans']);
    expect(pack.familyFirstLanguages).toEqual(['zh-Hans']);
    expect(pack.nameReading).toBe(false);
    expect(pack.address).toEqual({ splitNumber: true, registered: false });
    expect(pack.usEqualOpportunity).toBe(false);
    expect(pack.resume).toEqual({ photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' });
    expect(pack.verified).toBe(false);
    expect(pack.sources.length).toBeGreaterThanOrEqual(4);
  });

  it('hands over Singapore ID numbers, on any form', () => {
    for (const label of [
      'NRIC',
      'NRIC No.',
      'NRIC Number',
      'NRIC/FIN',
      'NRIC / FIN No.',
      'FIN',
      'FIN No.',
      'Work Pass No.',
      'Work Permit Number',
      'Passport No.',
    ])
      expect(reason(label), label).toBe('id');
    expect(reason('身份证号码', 'zh-Hans')).toBe('id');
    expect(yourselfReason('NRIC No.', 'en', 'US')).toBe('id');
  });

  it('hands over the sensitive questions of Singapore forms', () => {
    for (const label of [
      'Race',
      'Religion',
      'Date of Birth',
      'Age',
      'Gender',
      'Marital Status',
      'Nationality',
      'Residential Status',
      'Citizenship Status',
      'Singapore Citizen / PR',
      'Are you a Singapore Citizen or Permanent Resident?',
      'Work Pass Type',
      'Number of Children',
      'Pregnancy',
      'Disability',
      'Emergency Contact',
      'Emergency Contact Name',
      'Mental Health Condition',
      'National Service Liability',
      'Photograph',
    ])
      expect(reason(label), label).toBe('sensitive');
    for (const label of ['种族', '宗教', '出生日期', '婚姻状况', '国籍'])
      expect(reason(label, 'zh-Hans'), label).toBe('sensitive');
  });

  it('never takes an ordinary field for one of them', () => {
    for (const label of [
      'Name (as in NRIC / Passport)',
      'Full Name (as in NRIC)',
      'Email',
      'Mobile Number',
      'Blk/House No.',
      'Street Name',
      'Unit No.',
      'Building Name',
      'Postal Code',
      'Expected Salary',
      'Last Drawn Salary',
      'Notice Period',
      'Highest Qualification',
    ])
      expect(reason(label), label).toBeNull();
    for (const label of ['姓名', '手机号码', '电子邮箱', '邮政编码'])
      expect(reason(label, 'zh-Hans'), label).toBeNull();
  });

  it('asks US forms for citizenship status as before', () => {
    expect(yourselfReason('Citizenship Status', 'en', 'US')).toBeNull();
    expect(
      resolveField({ label: 'Citizenship Status', type: 'text' }, profile('en', 'US')).kind,
    ).not.toBe('yourself');
  });

  it('lists an ID label for every ID item and a sensitive label for every sensitive item in each form language', () => {
    const pack = packFor('SG')!;
    for (const language of pack.formLanguages)
      for (const { id, labels, exact } of [...pack.idFields, ...pack.sensitiveQuestions])
        expect(
          (labels[language]?.length ?? 0) + (exact?.[language]?.length ?? 0),
          `${id} in ${language}`,
        ).toBeGreaterThan(0);
  });

  it('never keeps a sensitive answer, an ID or a date of birth', () => {
    for (const label of [
      'Race',
      'Singapore Citizen / PR',
      'Work Pass Type',
      'Residential Status',
      'Number of Children',
      'Emergency Contact Name',
    ])
      expect(mayKeep(label, 'X'), label).toBe(false);
    expect(isNeverKept('NRIC No.', '')).toBe(true);
    expect(isNeverKept('FIN', '')).toBe(true);
    expect(isNeverKept('Work Pass No.', '')).toBe(true);
  });

  it('never fills a sensitive question from Your details', () => {
    for (const label of ['Gender', 'Race', 'Nationality', 'Disability'])
      expect(resolveField({ label, type: 'text' }, profile('en')), label).toEqual({
        kind: 'yourself',
        reason: 'sensitive',
      });
  });

  it('still answers the US equal-opportunity questions on US forms, with the Singapore pack loaded', () => {
    expect(Object.keys(COUNTRY_PACKS)).toContain('SG');
    const eeo = commonFields.filter(({ key }) =>
      ['gender', 'ethnicity', 'disability', 'veteran'].includes(key ?? ''),
    );
    expect(eeo).toHaveLength(4);
    for (const field of eeo) {
      const result = resolveField(field, profile('en', 'US'));
      expect(result.kind, field.label).toBe('fill');
      if (result.kind !== 'fill') continue;
      expect(
        checkFill(
          { field, value: result.value, source: result.source },
          { items: fullProfile, answers: [], jobCountry: 'US', language: 'en' },
        ),
        field.label,
      ).toEqual({ ok: true });
    }
  });
});

describe('Singapore form fields Alex fills', () => {
  it('reads the address in its parts', () => {
    expect(labelKey('Blk/House No.', 'en')).toBe('streetNumber');
    expect(labelKey('Block No.', 'en')).toBe('streetNumber');
    expect(labelKey('House/Block No', 'en')).toBe('streetNumber');
    expect(labelKey('Unit No.', 'en')).toBe('unit');
    expect(labelKey('Street Name', 'en')).toBe('street');
    expect(labelKey('Postal Code', 'en')).toBe('postalCode');
  });

  const home = item('address', {
    street: 'Ang Mo Kio Avenue 3',
    number: '123',
    unit: '#05-123',
    postalCode: '560123',
    country: 'Singapore',
  });
  const others = fullProfile.filter(({ kind }) => kind !== 'address');
  const withItems = (items = [...others, home], language: LanguageCode = 'en') => ({
    ...profile(language),
    items,
  });
  const filled = (label: string) => {
    const result = resolveField({ label, type: 'text' }, withItems());
    return result.kind === 'fill' ? result.value : null;
  };

  it('fills the block, unit, street and postal code apart', () => {
    expect(filled('Blk/House No.')).toBe('123');
    expect(filled('Unit No.')).toBe('#05-123');
    expect(filled('Street Name')).toBe('Ang Mo Kio Avenue 3');
    expect(filled('Postal Code')).toBe('560123');
  });

  it('asks Your details for no state, and needs none', () => {
    const layout = addressLayout('SG');
    expect(layout.rows.flat()).not.toContain('region');
    expect(layout.required).not.toContain('region');
    expect(layout.required).toContain('postalCode');
  });

  const person = item('person', { firstName: 'Wei Ming', lastName: 'Tan', country: 'Singapore' });
  const han = item('person', { firstName: '伟明', lastName: '陈', country: 'Singapore' });
  const noPerson = fullProfile.filter(({ kind }) => kind !== 'person');

  it('writes the name on an English form in the order Your details keeps, on a Chinese one family first', () => {
    const english = resolveField(
      { label: 'Name (as in NRIC / Passport)', type: 'text' },
      withItems([...noPerson, person]),
    );
    expect(english.kind === 'fill' && english.value).toBe('Wei Ming Tan');
    const chinese = resolveField(
      { label: '姓名', type: 'text' },
      withItems([...noPerson, han], 'zh-Hans'),
    );
    expect(chinese.kind === 'fill' && chinese.value).toBe('陈伟明');
  });

  it("never fills an emergency contact's phone with the person's own", () => {
    const result = resolveField({ label: 'Emergency Contact No.', type: 'text' }, profile('en'));
    expect(result.kind).not.toBe('fill');
  });
});

describe('Singapore labels in text before a model reads it', () => {
  it('takes out the labels', () => {
    for (const line of [
      `NRIC: ${NRIC}`,
      'Race: Chinese',
      'Religion: Buddhist',
      'Marital Status: Single',
      'Residential Status: Singapore PR',
      'Date of Birth: 3 March 1995',
    ])
      expect(removed(line), line).toBe(true);
  });

  it('keeps ordinary resume lines', () => {
    for (const line of [
      'Skills: Python, SQL',
      'Education: National University of Singapore',
      'Notice Period: 1 month',
    ])
      expect(removeForbidden(line), line).toBe(line);
  });
});

describe('NRIC and FIN by their shape', () => {
  it('refuses an NRIC or FIN, bare or labelled, in any of its series', () => {
    for (const answer of [
      NRIC,
      FIN,
      M_FIN,
      'T0123456Z',
      'F9876543N',
      NRIC.toLowerCase(),
      `NRIC: ${NRIC}`,
      `My FIN is ${FIN}.`,
      `(${M_FIN})`,
      // Full-width, as a Chinese keyboard may type it.
      NRIC.replace(/[A-Z0-9]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0xfee0)),
    ])
      expect(never(answer), answer).toBe(true);
    expect(
      checkFill(
        { field: { label: 'Remarks', type: 'text' }, value: NRIC, source: { kind: 'user' } },
        { items: fullProfile, answers: [], jobCountry: 'SG', language: 'en' },
      ),
    ).toEqual({ ok: false, reason: 'never_kept' });
  });

  it('refuses a partly masked NRIC that keeps its first letter', () => {
    for (const answer of ['S****567D', 'SXXXX567D', 'Sxxxx567D', 'S••••567D', 'NRIC: T****321A'])
      expect(never(answer), answer).toBe(true);
  });

  it('never refuses ordinary codes of another shape', () => {
    for (const answer of [
      'S12345678D', // eight digits
      'A1234567B', // no NRIC series letter
      'S123456D', // six digits
      'XS1234567D', // inside a longer code
      'S1234567DX',
      '567D', // the last three digits and the letter, which the PDPC doesn't count as the number
      'Model S1234567',
    ])
      expect(never(answer), answer).toBe(false);
  });

  it('never refuses Singapore phones or postal codes', () => {
    for (const answer of [
      '9123 4567',
      '+65 9123 4567',
      '91234567',
      '+6591234567',
      '6123 4567',
      '+65 6123 4567',
      '8123-4567',
      '3123 4567',
      '(+65) 9123 4567',
    ])
      for (const question of ['Anything', 'Mobile Number', 'Contact No.', '手机号码'])
        expect(never(answer, question), `${answer} ${question}`).toBe(false);
    for (const answer of ['560123', '018956', 'Singapore 560123', 'S(560123)'])
      expect(never(answer, 'Postal Code'), answer).toBe(false);
  });
});

describe('Singapore, fix round 1', () => {
  it("never reads the name of a building, estate or other place as the person's name", () => {
    for (const label of [
      'Building Name',
      'Building',
      'Condo Name',
      'Condominium Name',
      'Estate Name',
      'Name of Building',
      'Name of the Estate',
      'Project Name',
    ]) {
      expect(labelKey(label, 'en'), label).toBeNull();
      expect(fieldKey(label, 'en'), label).toBeNull();
    }
    for (const label of ['大厦名称', '楼宇名称', '公寓名称'])
      expect(labelKey(label, 'zh-Hans'), label).toBeNull();
    expect(labelKey('Street Name', 'en')).toBe('street');
    expect(labelKey('School Name', 'en')).toBe('school');
    // The person's own name, however the form asks it.
    for (const label of ['Name', 'Full Name', 'Name (in block letters)', 'Name (as in NRIC)'])
      expect(labelKey(label, 'en'), label).toBe('fullName');
    const result = resolveField({ label: 'Building Name', type: 'text' }, profile('en'));
    expect(result.kind).not.toBe('fill');
  });

  const permitLabels = [
    'Citizenship Status',
    'Residency Status',
    'Residential Status',
    'Pass Type',
    'Work Pass Type',
    'Work Permit Type',
    'What is your citizenship status?',
  ];

  it('never keeps a citizenship, residency or work pass answer, on any form', () => {
    for (const label of permitLabels) expect(mayKeep(label, 'Singapore PR'), label).toBe(false);
  });

  it('never gives a draft an earlier answer about citizenship, residency or a work pass', () => {
    const answers = permitLabels.map((question) =>
      item('answer', { question, answer: 'Employment Pass' }),
    );
    expect(draftDetails(answers)).toEqual([]);
  });

  it('still fills a US work authorization question from Your details', () => {
    const field = commonFields.find(({ key }) => key === 'authorized')!;
    const result = resolveField(field, profile('en', 'US'));
    expect(result.kind).toBe('fill');
  });

  it('refuses an NRIC or FIN written with dashes or spaces', () => {
    for (const answer of [
      'S-1234567-D',
      'S 1234567 D',
      'S1234567-D',
      'S-1234567D',
      'My NRIC is S 1234567 D.',
      'FIN: G-7654321-K',
    ])
      expect(never(answer), answer).toBe(true);
    for (const answer of [
      'Flight SQ1234567',
      'S$1234567',
      'TS1234567X',
      'Class S 1234567 Delta',
      'Plan A 1234567 B',
    ])
      expect(never(answer), answer).toBe(false);
  });

  it('takes out a resume line holding an NRIC, FIN or Chinese ID number, labelled or not', () => {
    for (const line of ['ID: S1234567D', 'S1234567D', 'FIN G-7654321-K', CN_ID, `证件 ${CN_ID}`])
      expect(removed(line), line).toBe(true);
    // In a table, only the segment goes.
    expect(removeForbidden('Tan Wei Ming | S1234567D | 9123 4567')).toBe(
      'Tan Wei Ming | 9123 4567',
    );
    for (const line of [
      'Order 12345678901234567X',
      'Flight SQ1234567 to Tokyo',
      'Phone: +65 9123 4567',
      'Postal Code: 560123',
    ])
      expect(removeForbidden(line), line).toBe(line);
  });
});

/** GB 11643's check character: ISO 7064 MOD 11-2 over the first 17 digits. */
function withCheck(body: string): string {
  const weights = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];
  const sum = [...body].reduce((total, digit, at) => total + Number(digit) * weights[at]!, 0);
  return body + '10X98765432'[sum % 11];
}
// Made up to fit the shape, as in country-cn.test.ts; not a real person's.
const CN_ID = withCheck('31011519900101102');
