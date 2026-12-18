import { describe, expect, it } from 'vitest';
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
  yourselfReason(label, language, 'BD');
const removed = (line: string) => removeForbidden(`Keep\n${line}\nAnd this`) === 'Keep\nAnd this';
const profile = (language: LanguageCode, jobCountry: string | null = 'BD') => ({
  items: fullProfile,
  bank: () => null,
  language,
  now: new Date('2026-12-18T12:00:00Z'),
  jobCountry,
});

// Every ID number here is made up to fit the shape; none is a real person's.
const SMART_NID = '4273619085'; // 10 digits, the smart card
const OLD_NID = '9112345678901'; // 13 digits; 91 is Sylhet's district code, no CNIC province
const LONG_NID = '19852612345678901'; // 17 digits: the birth year, then the 13
const BRN = '20052612345678901'; // a birth registration number, 17 digits
const ETIN = '123456789012'; // 12 digits
const never = (answer: string, question = 'Anything') => isNeverKept(question, answer);

describe('the Bangladesh pack', () => {
  it('is registered, unchecked, with its languages and conventions', () => {
    const pack = packFor('BD')!;
    expect(pack.code).toBe('BD');
    expect(pack.languages).toEqual(['bn']);
    expect(pack.formLanguages).toEqual(['bn', 'en']);
    expect(pack.familyFirstLanguages).toEqual([]);
    expect(pack.nameReading).toBe(false);
    expect(pack.address).toEqual({ splitNumber: false, registered: true });
    expect(pack.usEqualOpportunity).toBe(false);
    expect(pack.resume).toEqual({ photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' });
    expect(pack.verified).toBe(false);
    expect(pack.sources.length).toBeGreaterThanOrEqual(5);
  });

  it('hands over Bangladeshi ID numbers, on any form', () => {
    for (const label of [
      'NID',
      'NID No.',
      'NID Number',
      'National ID Number',
      'Birth Registration No.',
      'Birth Registration Number',
      'TIN',
      'e-TIN',
      'e-TIN Number',
      'Passport No.',
      'Driving Licence No.',
      'Smart Card Number',
    ])
      expect(reason(label), label).toBe('id');
    for (const label of ['জাতীয় পরিচয়পত্র নম্বর', 'এনআইডি নম্বর', 'জন্ম নিবন্ধন নম্বর', 'পাসপোর্ট নম্বর'])
      expect(reason(label, 'bn'), label).toBe('id');
    expect(yourselfReason('NID Number', 'en', 'US')).toBe('id');
    expect(yourselfReason('এনআইডি নম্বর', 'bn', 'IN')).toBe('id');
  });

  it('hands over the sensitive questions of Bangladeshi forms', () => {
    for (const label of [
      "Father's Name",
      "Mother's Name",
      "Spouse's Name",
      "Guardian's Name",
      'Religion',
      'Gender',
      'Marital Status',
      'Date of Birth',
      'Age',
      'Place of Birth',
      'Home District',
      'Nationality',
      'Quota',
      'Freedom Fighter Quota',
      'Blood Group',
      'Height',
      'Weight',
    ])
      expect(reason(label), label).toBe('sensitive');
    for (const label of [
      'পিতার নাম',
      'মাতার নাম',
      'স্বামী/স্ত্রীর নাম',
      'ধর্ম',
      'লিঙ্গ',
      'বৈবাহিক অবস্থা',
      'জন্ম তারিখ',
      'নিজ জেলা',
      'জাতীয়তা',
      'কোটা',
      'রক্তের গ্রুপ',
    ])
      expect(reason(label, 'bn'), label).toBe('sensitive');
  });

  it("leaves a father, mother, spouse or guardian to the person on any form, never the person's own name", () => {
    for (const label of [
      "Father's Name",
      "Mother's Name",
      "Guardian's name",
      'পিতার নাম',
      'মাতার নাম',
    ])
      for (const country of ['BD', 'US', 'IN', null]) {
        expect(isSensitiveLabel(label, undefined, 'fill'), `${label} ${country}`).toBe(true);
        expect(
          checkFill(
            { field: { label, type: 'text' }, value: 'Maya Okafor', source: { kind: 'user' } },
            { items: fullProfile, answers: [], jobCountry: country, language: 'en' },
          ),
          `${label} ${country}`,
        ).toEqual({ ok: false, reason: 'left_to_person' });
      }
  });

  it('never takes an ordinary field for one of them', () => {
    for (const label of [
      'Full Name',
      'Email',
      'Mobile',
      'Present Address',
      'Permanent Address',
      'District',
      'Post Code',
      'Expected Salary',
      'Total experience',
      'Sales quota achieved',
    ])
      expect(reason(label), label).toBeNull();
    for (const label of [
      'পুরো নাম',
      'মোবাইল নম্বর',
      'বর্তমান ঠিকানা',
      'স্থায়ী ঠিকানা',
      'জেলা',
      'পোস্ট কোড',
    ])
      expect(reason(label, 'bn'), label).toBeNull();
    // Vietnamese "Thông tin" (information) holds the word "tin": no tax number.
    expect(yourselfReason('Thông tin liên hệ', 'vi', 'VN')).toBeNull();
  });

  it('lists an ID label for every ID item and a sensitive label for every sensitive item in each form language', () => {
    const pack = packFor('BD')!;
    for (const language of pack.formLanguages)
      for (const { id, labels, exact } of [...pack.idFields, ...pack.sensitiveQuestions])
        expect(
          (labels[language]?.length ?? 0) + (exact?.[language]?.length ?? 0),
          `${id} in ${language}`,
        ).toBeGreaterThan(0);
  });

  it('never keeps a sensitive answer, an ID or a date of birth', () => {
    for (const label of ['Home District', 'Freedom Fighter Quota', "Mother's Name", 'নিজ জেলা'])
      expect(mayKeep(label, 'X'), label).toBe(false);
    expect(isNeverKept('NID Number', '')).toBe(true);
    expect(isNeverKept('জন্ম নিবন্ধন নম্বর', '')).toBe(true);
    expect(isNeverKept('e-TIN', '')).toBe(true);
  });

  it('never fills a sensitive question from Your details', () => {
    for (const label of ['Gender', 'Religion', 'Home District', 'Nationality'])
      expect(resolveField({ label, type: 'text' }, profile('en')), label).toEqual({
        kind: 'yourself',
        reason: 'sensitive',
      });
  });

  it('still answers the US equal-opportunity questions on US forms, with the Bangladesh pack loaded', () => {
    expect(Object.keys(COUNTRY_PACKS)).toContain('BD');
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

describe('Bangladeshi form fields Alex fills', () => {
  it('reads the present address as the street and the permanent one as the registered address', () => {
    expect(labelKey('Present Address', 'en')).toBe('street');
    expect(labelKey('বর্তমান ঠিকানা', 'bn')).toBe('street');
    expect(asksRegisteredAddress('বর্তমান ঠিকানা', 'bn')).toBe(false);
    expect(labelKey('Permanent Address', 'en')).toBe('registeredAddress');
    expect(labelKey('স্থায়ী ঠিকানা', 'bn')).toBe('registeredAddress');
    expect(labelKey('Address as per NID', 'en')).toBe('registeredAddress');
  });

  it('reads the district and post code', () => {
    expect(labelKey('District', 'en')).toBe('region');
    expect(labelKey('জেলা', 'bn')).toBe('region');
    expect(labelKey('Post Code', 'en')).toBe('postalCode');
    expect(labelKey('পোস্ট কোড', 'bn')).toBe('postalCode');
    expect(labelKey('Mobile', 'en')).toBe('phone');
  });

  const present = item('address', {
    street: 'House 12, Road 5, Dhanmondi',
    area: 'Dhanmondi',
    city: 'Dhaka',
    region: 'Dhaka',
    postalCode: '1205',
    country: 'Bangladesh',
  });
  const permanent = item('address', {
    street: 'Zindabazar',
    city: 'Sylhet',
    region: 'Sylhet',
    postalCode: '3100',
    country: 'Bangladesh',
    registered: true,
  });
  const others = fullProfile.filter(({ kind }) => kind !== 'address');
  const withItems = (items: PersonalItem[], language: LanguageCode = 'en', country = 'BD') => ({
    ...profile(language, country),
    items,
  });

  it('fills the district from the region where addresses call it a district, and from the area where they have a state or area', () => {
    const bd = resolveField({ label: 'District', type: 'text' }, withItems([...others, present]));
    expect(bd.kind === 'fill' && bd.value).toBe('Dhaka');
    const bn = resolveField({ label: 'জেলা', type: 'text' }, withItems([...others, present], 'bn'));
    expect(bn.kind === 'fill' && bn.value).toBe('Dhaka');
    // India's and Pakistan's addresses have a state or area: "District" stays the area.
    for (const country of ['IN', 'PK', null]) {
      const elsewhere = resolveField(
        { label: 'District', type: 'text' },
        withItems([...others, present], 'en', country as string),
      );
      expect(elsewhere.kind === 'fill' && elsewhere.value, String(country)).toBe('Dhanmondi');
    }
  });

  it('fills the permanent address only from the one marked registered, never the home one', () => {
    const asked = resolveField(
      { label: 'Permanent Address', type: 'text' },
      withItems([...others, present]),
    );
    expect(asked.kind).toBe('ask');
    for (const [label, language] of [
      ['Permanent Address', 'en'],
      ['স্থায়ী ঠিকানা', 'bn'],
    ] as const) {
      const filled = resolveField(
        { label, type: 'text' },
        withItems([...others, present, permanent], language),
      );
      expect(filled.kind, label).toBe('fill');
      if (filled.kind === 'fill') {
        expect(filled.value, label).toContain('Sylhet');
        expect(filled.value, label).not.toContain('Dhanmondi');
      }
    }
    const street = resolveField(
      { label: 'বর্তমান ঠিকানা', type: 'text' },
      withItems([...others, present, permanent], 'bn'),
    );
    expect(street.kind === 'fill' && street.value).toContain('Dhanmondi');
  });
});

describe('Bangladeshi labels in text before a model reads it', () => {
  it('takes out the labels', () => {
    for (const line of [
      `NID: ${SMART_NID}`,
      "Father's Name: Abdul Karim",
      "Mother's Name: Rokeya Begum",
      'Religion: Islam',
      'Blood Group: B+',
      'Home District: Sylhet',
      `Birth Registration No: ${BRN}`,
      `e-TIN: ${ETIN}`,
      'পিতার নাম: আব্দুল করিম',
      'মাতার নাম: রোকেয়া বেগম',
      'জাতীয় পরিচয়পত্র নম্বর: ১২৩৪৫৬৭৮৯০',
      'রক্তের গ্রুপ: বি+',
    ])
      expect(removed(line), line).toBe(true);
  });

  it('keeps ordinary resume lines', () => {
    for (const line of [
      'Experience: 5 years',
      'Skills: Python, SQL',
      'Education: BSc in CSE, BUET',
      'District: Dhaka',
      'City: Dhaka',
    ])
      expect(removeForbidden(line), line).toBe(line);
  });
});

describe("Bangladesh's NID and birth registration numbers by their shape", () => {
  it('refuses a 17-digit NID or birth registration number, labelled or not', () => {
    for (const answer of [
      LONG_NID,
      BRN,
      `My birth registration number is ${BRN}`,
      `NID ${LONG_NID}`,
      'জন্ম নিবন্ধন নম্বর: ২০০৫২৬১২৩৪৫৬৭৮৯০১',
    ])
      expect(never(answer), answer).toBe(true);
    expect(
      checkFill(
        { field: { label: 'Notes', type: 'text' }, value: BRN, source: { kind: 'user' } },
        { items: fullProfile, answers: [], jobCountry: 'BD', language: 'en' },
      ),
    ).toEqual({ ok: false, reason: 'never_kept' });
  });

  it('refuses a 10- or 13-digit NID only next to an ID label', () => {
    for (const answer of [
      `NID: ${SMART_NID}`,
      `NID No. ${SMART_NID}`,
      `National ID ${SMART_NID}`,
      `My NID is ${SMART_NID}`,
      `NID: ${OLD_NID}`,
      `Smart card number: ${SMART_NID}`,
      'এনআইডি নম্বর: ৪২৭৩৬১৯০৮৫',
      `জাতীয় পরিচয়পত্র ${OLD_NID}`,
      `e-TIN: ${ETIN}`,
      `TIN ${ETIN}`,
    ])
      expect(never(answer), answer).toBe(true);
    // Bare 10 and 13 digits are too common to refuse (13 digits starting 1 to 8 read as a CNIC).
    for (const answer of [SMART_NID, OLD_NID, `Call 0${SMART_NID}`, `Ref ${SMART_NID}`])
      expect(never(answer), answer).toBe(false);
  });

  it('refuses an NID or tax number under any of its English names, in any case', () => {
    for (const answer of [
      `National Identification Number: ${SMART_NID}`,
      `Taxpayer Identification Number: ${ETIN}`,
      `Tax ID ${ETIN}`,
      `Tin: ${ETIN}`,
      `tin no. ${ETIN}`,
    ])
      expect(never(answer), answer).toBe(true);
    expect(
      checkFill(
        {
          field: { label: 'Notes', type: 'text' },
          value: `Tin: ${ETIN}`,
          source: { kind: 'user' },
        },
        { items: fullProfile, answers: [], jobCountry: 'BD', language: 'en' },
      ),
    ).toEqual({ ok: false, reason: 'never_kept' });
  });

  it('refuses a number whose name is at the end of the line before', () => {
    expect(never(`NID\n${SMART_NID}`)).toBe(true);
    expect(never(`NID:\n${OLD_NID}`)).toBe(true);
    expect(never(`Order no.\n${SMART_NID}`)).toBe(false);
  });

  it('never reads the Vietnamese word "tin" as the tax number', () => {
    for (const answer of [
      'Thông tin liên hệ: 0912345678',
      'Tin học văn phòng: 1234567890',
      'thông tin 4273619085',
      'Thông tin: 0912345678',
      'thong tin no. 4273619085',
    ])
      expect(never(answer), answer).toBe(false);
  });

  it('never refuses Bangladeshi mobiles in a phone field', () => {
    for (const answer of ['01712-345678', '+880 1712 345678', '01712345678'])
      for (const question of ['Mobile', 'Phone', 'মোবাইল নম্বর'])
        expect(never(answer, question), `${answer} ${question}`).toBe(false);
  });

  it('never refuses dates, years or order numbers', () => {
    for (const answer of [
      '2024-01-15',
      '15/01/2024',
      '২০২৪-০১-১৫',
      '2019-2024',
      // Not 20231234567890123: a twelve-digit window of it passes an older check already.
      'Order 20190412345678905',
      'Order no. 20190412345678905',
      'Timestamp 20190412345678905',
      'Tracking 2019 0412 3456 7890 5',
      'Order 4273619085',
      // An order number after an NID on the same line: the nearest label wins.
      `NID given; order 9876543210`,
      // No birth year: 1899 is before 1900. (Many other 17-digit runs hold a twelve-digit window
      // that passes Aadhaar's or My Number's check, refused for that.)
      '18990412345678905',
    ])
      expect(never(answer), answer).toBe(false);
  });

  it('an ID word nearer the number wins over an order word', () => {
    expect(never(`Order ref, NID ${SMART_NID}`)).toBe(true);
    expect(never(`Invoice for my NID ${OLD_NID}`)).toBe(true);
  });
});
