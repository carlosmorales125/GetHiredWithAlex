import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { COUNTRY_PACKS, packFor } from '@shared/countries';
import type { LanguageCode } from '@shared/languages';
import { asksRegisteredAddress, labelKey } from '../../src/main/fill/field-labels';
import { resolveField } from '../../src/main/fill/resolve';
import { isSensitiveLabel, yourselfReason } from '../../src/main/fill/yourself';
import { checkFill } from '../../src/main/harness/guards/fill';
import { isNeverKept, removeForbidden } from '../../src/main/harness/guards/private-details';
import { mayKeep } from '../../src/main/personal/draft';
import type { PersonalItem } from '@shared/personal';
import { commonFields, fullProfile, item } from '../fixtures/forms/common-fields';

const reason = (label: string, language: LanguageCode = 'en') =>
  yourselfReason(label, language, 'PK');
const removed = (line: string) => removeForbidden(`Keep\n${line}\nAnd this`) === 'Keep\nAnd this';
const profile = (language: LanguageCode, jobCountry: string | null = 'PK') => ({
  items: fullProfile,
  bank: () => null,
  language,
  now: new Date('2026-12-18T12:00:00Z'),
  jobCountry,
});

// Every ID number here is made up to fit the shape; none is a real person's.
const CNIC = '35202-1234567-1';
const never = (answer: string, question = 'Anything') => isNeverKept(question, answer);

describe('the Pakistan pack', () => {
  it('is registered, unchecked, with its languages and conventions', () => {
    const pack = packFor('PK')!;
    expect(pack.code).toBe('PK');
    expect(pack.languages).toEqual(['ur']);
    expect(pack.formLanguages).toEqual(['ur', 'en']);
    expect(pack.familyFirstLanguages).toEqual([]);
    expect(pack.nameReading).toBe(false);
    expect(pack.address).toEqual({ splitNumber: false, registered: true });
    expect(pack.usEqualOpportunity).toBe(false);
    expect(pack.resume).toEqual({ photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' });
    expect(pack.verified).toBe(false);
    expect(pack.sources.length).toBeGreaterThanOrEqual(5);
  });

  it('hands over Pakistani ID numbers, on any form', () => {
    for (const label of [
      'CNIC',
      'CNIC No.',
      'CNIC Number',
      'NIC',
      'NICOP',
      'B-Form',
      'NTN',
      'Passport No.',
      'Driving licence No.',
      'CNIC #',
      'CNIC/NICOP No.',
      'NICOP Number',
      'B-Form Number',
      'NTN Number',
      'National Tax Number',
    ])
      expect(reason(label), label).toBe('id');
    for (const label of ['شناختی کارڈ نمبر', 'قومی شناختی کارڈ نمبر', 'پاسپورٹ نمبر', 'ب فارم'])
      expect(reason(label, 'ur'), label).toBe('id');
    expect(yourselfReason('CNIC Number', 'en', 'US')).toBe('id');
    expect(yourselfReason('شناختی کارڈ نمبر', 'ur', null)).toBe('id');
  });

  it('hands over the sensitive questions of Pakistani forms', () => {
    for (const label of [
      "Father's Name",
      "Father's/Husband's Name",
      "Husband's Name",
      "Guardian's Name",
      'S/O',
      'D/O',
      'W/O',
      'S/O, D/O, W/O',
      'Domicile',
      'Province of Domicile',
      'District of Domicile',
      'Religion',
      'Sect',
      'Caste',
      'Gender',
      'Marital Status',
      'Date of Birth',
      'Age',
      'Place of Birth',
      'Nationality',
      'Disability',
      'Hafiz-e-Quran',
      'CNIC issue date',
      'CNIC expiry date',
    ])
      expect(reason(label), label).toBe('sensitive');
    for (const label of [
      'والد کا نام',
      'شوہر کا نام',
      'ڈومیسائل',
      'مذہب',
      'جنس',
      'ازدواجی حیثیت',
      'تاریخ پیدائش',
      'قومیت',
    ])
      expect(reason(label, 'ur'), label).toBe('sensitive');
  });

  it('leaves a father, husband or guardian to the person on any form', () => {
    for (const label of ["Father's/Husband's Name", 'S/O, D/O, W/O', "Guardian's name", 'S/O'])
      for (const country of ['PK', 'US', 'IN', null]) {
        expect(isSensitiveLabel(label, undefined, 'fill'), `${label} ${country}`).toBe(true);
        expect(
          checkFill(
            { field: { label, type: 'text' }, value: 'Maya Okafor', source: { kind: 'user' } },
            { items: fullProfile, answers: [], jobCountry: country, language: 'en' },
          ),
          `${label} ${country}`,
        ).toEqual({ ok: false, reason: 'left_to_person' });
      }
    for (const label of ['والد کا نام', 'شوہر کا نام', 'ولدیت'])
      expect(isSensitiveLabel(label, undefined, 'fill'), label).toBe(true);
  });

  it('never takes an ordinary field for one of them', () => {
    for (const label of [
      'Full Name',
      'Email',
      'Mobile Number',
      'Present Address',
      'Permanent Address',
      'City',
      'Province',
      'Postal Code',
      'Expected Salary',
      'Notice Period',
      'Sector',
      'Salary w/o bonus',
      'Total experience',
    ])
      expect(reason(label), label).toBeNull();
    for (const label of ['پورا نام', 'موبائل نمبر', 'موجودہ پتہ', 'مستقل پتہ', 'شہر', 'صوبہ'])
      expect(reason(label, 'ur'), label).toBeNull();
  });

  it('lists an ID label for every ID item and a sensitive label for every sensitive item in each form language', () => {
    const pack = packFor('PK')!;
    for (const language of pack.formLanguages)
      for (const { id, labels, exact } of [...pack.idFields, ...pack.sensitiveQuestions])
        expect(
          (labels[language]?.length ?? 0) + (exact?.[language]?.length ?? 0),
          `${id} in ${language}`,
        ).toBeGreaterThan(0);
  });

  it('never keeps a sensitive answer, an ID or a date of birth', () => {
    for (const label of [
      'Domicile',
      'Sect',
      'Hafiz-e-Quran',
      "Father's/Husband's Name",
      'ڈومیسائل',
    ])
      expect(mayKeep(label, 'X'), label).toBe(false);
    expect(isNeverKept('CNIC Number', '')).toBe(true);
    expect(isNeverKept('NTN', '')).toBe(true);
    expect(isNeverKept('تاریخ پیدائش', '')).toBe(true);
  });

  it('never fills a sensitive question from Your details', () => {
    for (const label of ['Gender', 'Religion', 'Province of Domicile', 'Nationality'])
      expect(resolveField({ label, type: 'text' }, profile('en')), label).toEqual({
        kind: 'yourself',
        reason: 'sensitive',
      });
    expect(
      checkFill(
        {
          field: { label: 'Religion', type: 'select', options: ['Islam', 'Christianity'] },
          value: 'Islam',
          source: { kind: 'user' },
        },
        { items: fullProfile, answers: [], jobCountry: 'PK', language: 'en' },
      ),
    ).toEqual({ ok: false, reason: 'left_to_person' });
  });

  it('still answers the US equal-opportunity questions on US forms, with the Pakistan pack loaded', () => {
    expect(Object.keys(COUNTRY_PACKS)).toContain('PK');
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

describe('Pakistani form fields Alex fills', () => {
  it('reads the present address as the street and the permanent one as the registered address', () => {
    expect(labelKey('Present Address', 'en')).toBe('street');
    expect(labelKey('Postal Address', 'en')).toBe('street');
    expect(labelKey('Mailing Address', 'en')).toBe('street');
    expect(labelKey('موجودہ پتہ', 'ur')).toBe('street');
    expect(asksRegisteredAddress('Present Address', 'en')).toBe(false);
    expect(asksRegisteredAddress('موجودہ پتہ', 'ur')).toBe(false);
    expect(labelKey('Permanent Address', 'en')).toBe('registeredAddress');
    expect(labelKey('مستقل پتہ', 'ur')).toBe('registeredAddress');
    expect(labelKey('Address as per CNIC', 'en')).toBe('registeredAddress');
    expect(asksRegisteredAddress('City (Permanent)', 'en')).toBe(true);
  });

  it('reads the ordinary fields', () => {
    expect(labelKey('Postal Code', 'en')).toBe('postalCode');
    expect(labelKey('Province', 'en')).toBe('region');
    expect(labelKey('Mobile Number', 'en')).toBe('phone');
    expect(labelKey('ضلع', 'ur')).toBe('area');
  });

  it('fills the permanent address only from the one marked registered, never the home one', () => {
    const present = item('address', {
      street: '12 Mall Road',
      city: 'Lahore',
      region: 'Punjab',
      postalCode: '54000',
      country: 'Pakistan',
    });
    const permanent = item('address', {
      street: '7 Hussain Agahi Road',
      city: 'Multan',
      region: 'Punjab',
      postalCode: '60000',
      country: 'Pakistan',
      registered: true,
    });
    const withItems = (items: PersonalItem[]) => ({ ...profile('en'), items });
    const others = fullProfile.filter(({ kind }) => kind !== 'address');
    // No address marked registered: asked, never the home one.
    const asked = resolveField(
      { label: 'Permanent Address', type: 'text' },
      withItems([...others, present]),
    );
    expect(asked.kind).toBe('ask');
    for (const label of ['Permanent Address', 'مستقل پتہ']) {
      const filled = resolveField(
        { label, type: 'text' },
        {
          ...withItems([...others, present, permanent]),
          language: label === 'مستقل پتہ' ? 'ur' : 'en',
        },
      );
      expect(filled.kind, label).toBe('fill');
      if (filled.kind === 'fill') {
        expect(filled.value, label).toContain('Multan');
        expect(filled.value, label).not.toContain('Lahore');
      }
    }
    const street = resolveField(
      { label: 'Present Address', type: 'text' },
      withItems([...others, present, permanent]),
    );
    expect(street.kind === 'fill' && street.value).toContain('12 Mall Road');
  });
});

describe('Pakistani labels in text before a model reads it', () => {
  it('takes out the labels', () => {
    for (const line of [
      `CNIC: ${CNIC}`,
      "Father's Name: Muhammad Aslam",
      'Domicile: Punjab',
      'Religion: Islam',
      'Sect: Sunni',
      'S/O: Muhammad Aslam',
      'NTN: 1234567-8',
      'Hafiz-e-Quran: Yes',
      'شناختی کارڈ نمبر: 35202-1234567-1',
      'ڈومیسائل: پنجاب',
      'والد کا نام: محمد اسلم',
    ])
      expect(removed(line), line).toBe(true);
  });

  it('keeps ordinary resume lines', () => {
    for (const line of [
      'Experience: 5 years',
      'Skills: Python, SQL',
      'Education: BS Computer Science, LUMS',
      'Sector: Banking',
      'City: Lahore',
    ])
      expect(removeForbidden(line), line).toBe(line);
  });
});

describe("Pakistan's CNIC by its shape", () => {
  it('refuses a CNIC with or without dashes, in free text and form fills', () => {
    for (const answer of [
      CNIC,
      '3520212345671',
      '35202 1234567 1',
      `My CNIC is ${CNIC}`,
      'CNIC 3520212345671',
      'CNIC No: 3520212345671',
      'Since 2019, 35202-1234567-1',
      '61101-7654321-2', // Islamabad
      '81202-7654321-4', // Azad Kashmir
    ])
      expect(never(answer), answer).toBe(true);
    expect(
      checkFill(
        { field: { label: 'Notes', type: 'text' }, value: CNIC, source: { kind: 'user' } },
        { items: fullProfile, answers: [], jobCountry: 'PK', language: 'en' },
      ),
    ).toEqual({ ok: false, reason: 'never_kept' });
  });

  it('never refuses Pakistani or Bangladeshi mobiles in a phone field', () => {
    for (const answer of ['0300 1234567', '+92 300 1234567', '01712-345678', '+880 1712 345678'])
      for (const question of ['Mobile Number', 'Phone', 'موبائل نمبر'])
        expect(never(answer, question), `${answer} ${question}`).toBe(false);
    // With its country code but no "+": a Bangladeshi mobile is never read as an Azad Kashmir CNIC.
    // (Not 880 1712 345678, whose last twelve digits pass Japan's My Number check.)
    expect(never('880 1811 223344', 'Mobile Number')).toBe(false);
    expect(never('+880 1712 345678')).toBe(false);
  });

  it('never refuses dates, years or order numbers', () => {
    for (const answer of [
      '2024-01-15',
      '15/01/2024',
      '20240115',
      '2019-2024',
      'Order 123456789012',
      'Order 9123456789012', // no province 9
    ])
      expect(never(answer), answer).toBe(false);
  });

  it('lets off a 13-digit run written as another kind of number, and refuses one in its groups', () => {
    for (const answer of [
      'Order 1234567890123',
      'Timestamp 1734523200000',
      'EAN 4006381333931',
      // Not 2019 2024 12345: its first twelve digits pass Japan's My Number check.
      'Ref 2019 2024 12350',
      'Tracking 3520 2123 45671',
    ])
      expect(never(answer), answer).toBe(false);
    // Never after "+": a CNIC is never written with one.
    expect(never('+234 803 123 4567', 'Phone')).toBe(false);
    expect(never('+3520212345671')).toBe(false);
    for (const answer of [
      '35202-1234567-1',
      '35202 1234567 1',
      'CNIC 3520212345671',
      '3520212345671',
    ])
      expect(never(answer), answer).toBe(true);
  });

  it('refuses a lone 13-digit CNIC by default, and lets off only what is clearly something else', () => {
    for (const answer of [
      'My CNIC is 3520212345671',
      'please use 3520212345671 thanks',
      '35202.1234567.1',
      '35202/1234567/1',
      '35202 - 1234567 - 1',
      'شناختی کارڈ نمبر 3520212345671',
      'CNIC number of the applicant: 3520212345671',
      'Ref 3520212345671 is my CNIC',
    ])
      expect(never(answer), answer).toBe(true);
    for (const answer of [
      'Order 1234567890123',
      'Order no. 1234567890123',
      'Order #1234567890123',
      'Timestamp 1734523200000',
      'EAN 4006381333931',
      'Tracking 1234567890123',
      'Tracking number: 1234567890123',
      'Invoice 1234567890123',
      'آرڈر نمبر 1234567890123',
      // Longer runs that hold a CNIC-shaped 13 digits (and pass no other country's check).
      '35202123456719',
      '135202123456711',
    ])
      expect(never(answer), answer).toBe(false);
    expect(never('+234 803 123 4567', 'Phone')).toBe(false);
  });

  it('lets a number off only when the word for another number is the nearest label before it', () => {
    for (const answer of [
      'Reference: my ID 3520212345671',
      'Order ref, ID 3520212345671',
      'Invoice for my identity card 3520212345671',
      // An ID word between the word for another number and the number wins.
      'Txn ID 1234567890123',
      'Order شناخت 3520212345671',
    ])
      expect(never(answer), answer).toBe(true);
    for (const answer of [
      'Order 1234567890123',
      'Order no. 1234567890123',
      'Tracking ID? no: Order 1234567890123',
      'EAN 4006381333931',
    ])
      expect(never(answer), answer).toBe(false);
  });

  it('refuses a CNIC whose name is at the end of the line before', () => {
    expect(never('CNIC:\n3520212345671')).toBe(true);
    // A lone CNIC is refused by default; a word for another number counts only on its own line.
    expect(never('Order no.\n3520212345671')).toBe(true);
    expect(never('Order no. 3520212345671')).toBe(false);
  });

  it('refuses a CNIC right after its name, even shaped like a phone of its own', () => {
    expect(isNeverKept('Anything', `CNIC ${CNIC}`, { phones: ['+92 300 1234567'] })).toBe(true);
  });
});

describe('the permanent address, by the job country', () => {
  const home = item('address', {
    street: '18 Magnolia Lane',
    city: 'Roswell',
    region: 'Georgia',
    postalCode: '30075',
    country: 'United States',
  });
  const others = fullProfile.filter(({ kind }) => kind !== 'address');
  const at = (jobCountry: string | null, items: PersonalItem[] = [...others, home]) => ({
    ...profile('en', jobCountry),
    items,
  });

  it('fills "Permanent Address" and its parts from the home address where forms ask no registered one', () => {
    for (const country of ['US', 'GB', null])
      for (const [label, value] of [
        ['Permanent Address', '18 Magnolia Lane'],
        ['Permanent address (if different)', '18 Magnolia Lane'],
        ['Permanent City', 'Roswell'],
        ['Permanent Zip Code', '30075'],
      ] as const) {
        const found = resolveField({ label, type: 'text' }, at(country));
        expect(found.kind, `${label} ${country}`).toBe('fill');
        if (found.kind === 'fill') expect(found.value, `${label} ${country}`).toContain(value);
        if (found.kind === 'fill')
          expect(
            checkFill(
              { field: { label, type: 'text' }, value: found.value, source: found.source },
              { items: at(country).items, answers: [], jobCountry: country, language: 'en' },
            ),
            `${label} ${country}`,
          ).toEqual({ ok: true });
      }
  });

  it('still asks for the address on an ID card there, never the home one', () => {
    for (const country of ['US', null])
      for (const label of ['Address as per CNIC', 'Registered Address'])
        expect(resolveField({ label, type: 'text' }, at(country)).kind, `${label} ${country}`).toBe(
          'ask',
        );
  });

  it('keeps "Permanent Address" to the registered one where forms ask for it', () => {
    for (const country of ['IN', 'PK', 'BD', 'ID', 'VN'])
      for (const label of ['Permanent Address', 'Permanent City', 'Permanent Zip Code'])
        expect(resolveField({ label, type: 'text' }, at(country)).kind, `${label} ${country}`).toBe(
          'ask',
        );
  });
});

describe('the address on the NID', () => {
  const present = item('address', {
    street: 'House 12, Road 5, Dhanmondi',
    city: 'Dhaka',
    postalCode: '1205',
    country: 'Bangladesh',
  });
  const card = item('address', {
    street: 'Zindabazar Road 7',
    city: 'Sylhet',
    postalCode: '3100',
    country: 'Bangladesh',
    registered: true,
  });
  const others = fullProfile.filter(({ kind }) => kind !== 'address');

  it('fills "Address as per NID" from the registered address, as "Address as per CNIC"', () => {
    for (const [label, country] of [
      ['Address as per NID', 'BD'],
      ['Address as per CNIC', 'PK'],
    ] as const) {
      expect(yourselfReason(label, 'en', country), label).toBeNull();
      const items = [...others, present, card];
      const found = resolveField({ label, type: 'text' }, { ...profile('en', country), items });
      expect(found.kind, label).toBe('fill');
      if (found.kind === 'fill') {
        expect(found.value, label).toContain('Zindabazar Road 7');
        expect(
          checkFill(
            { field: { label, type: 'text' }, value: found.value, source: found.source },
            { items, answers: [], jobCountry: country, language: 'en' },
          ),
          label,
        ).toEqual({ ok: true });
      }
    }
  });

  it('still refuses the NID number itself', () => {
    for (const label of ['NID', 'NID Number', 'NID No', 'Address as per NID Number'])
      expect(yourselfReason(label, 'en', 'BD'), label).toBe('id');
    expect(yourselfReason('এনআইডি নম্বর', 'bn', 'BD')).toBe('id');
  });
});

describe("the parents' names on Pakistani forms", () => {
  it("are the pack's own sensitive questions, with or without the apostrophe", () => {
    for (const label of ['Fathers Name', "Mother's Name", 'Mother Name', 'Mothers Name'])
      expect(reason(label), label).toBe('sensitive');
    for (const label of ['والدہ کا نام', 'ماں کا نام'])
      expect(reason(label, 'ur'), label).toBe('sensitive');
  });
});

describe('Your details’ middle name field in Urdu and Arabic', () => {
  const middleName = (language: string) =>
    (
      JSON.parse(
        readFileSync(
          join(__dirname, `../../src/renderer/src/locales/${language}/personal.json`),
          'utf8',
        ),
      ) as { field: { person: { middleName: string } } }
    ).field.person.middleName;

  it('never invites the father’s name (ولدیت, S/O), which would go into every full name', () => {
    const label = middleName('ur');
    expect(label).toContain('درمیانی نام');
    for (const word of ['ولدیت', 'والد', 'باپ']) expect(label, word).not.toContain(word);
  });

  it('never invites the father’s name (اسم الأب) in Arabic, where Egypt leaves it to the person', () => {
    for (const language of ['ar', 'arz']) {
      const label = middleName(language);
      expect(label, language).toContain('الاسم الأوسط');
      for (const word of ['الأب', 'أبيك', 'الوالد'])
        expect(label, `${language} ${word}`).not.toContain(word);
    }
  });
});
