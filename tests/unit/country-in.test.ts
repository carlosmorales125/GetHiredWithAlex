import { describe, expect, it } from 'vitest';
import { packFor } from '@shared/countries';
import type { LanguageCode } from '@shared/languages';
import { labelKey } from '../../src/main/fill/field-labels';
import { resolveField } from '../../src/main/fill/resolve';
import { yourselfReason } from '../../src/main/fill/yourself';
import { fullProfile, item } from '../fixtures/forms/common-fields';

const reason = (label: string, language: LanguageCode = 'en') =>
  yourselfReason(label, language, 'IN');

describe('the India pack', () => {
  it('is registered, unchecked, with its form languages and resume conventions', () => {
    const pack = packFor('IN')!;
    expect(pack.code).toBe('IN');
    expect(pack.formLanguages).toEqual(['en', 'hi', 'mr', 'te', 'bn', 'ur']);
    expect(pack.resume).toEqual({ photo: 'common', dateOfBirth: 'common', pageSize: 'A4' });
    expect(pack.verified).toBe(false);
    expect(pack.usEqualOpportunity).toBe(false);
    expect(pack.sources.length).toBeGreaterThanOrEqual(5);
  });

  it('hands over Indian ID numbers', () => {
    for (const label of [
      'Aadhaar number',
      'PAN',
      'PAN card number',
      'Voter ID',
      'EPIC number',
      'UAN',
      'Passport number',
      'Driving licence number',
    ])
      expect(reason(label), label).toBe('id');
    expect(reason('आधार संख्या', 'hi')).toBe('id');
    expect(reason('पैन', 'hi')).toBe('id');
    // On any country's form too.
    expect(yourselfReason('PAN card number', 'en', 'US')).toBe('id');
    expect(yourselfReason('Aadhaar number', 'en', null)).toBe('id');
  });

  it('matches PAN and UAN as whole words only', () => {
    for (const label of ['Company', 'Pantry access', 'Expansion', 'Japan office', 'Guanajuato'])
      expect(reason(label), label).toBeNull();
  });

  it('keeps the PIN code a postal code', () => {
    expect(reason('PIN code')).toBeNull();
    expect(reason('पिन कोड', 'hi')).toBeNull();
    expect(reason('پن کوڈ', 'ur')).toBeNull();
    expect(labelKey('PIN code', 'en')).toBe('postalCode');
  });

  it('leaves a yes or no question about an ID to Alex', () => {
    const field = { type: 'radio' as const, options: ['Yes', 'No'] };
    expect(yourselfReason('Do you have a PAN card?', 'en', 'IN', { field })).not.toBe('id');
  });

  it('hands over the sensitive questions of Indian forms', () => {
    for (const label of [
      'Category',
      'Caste',
      'SC/ST/OBC',
      'Religion',
      "Father's name",
      "Mother's name",
      'Marital status',
      'Date of birth',
      'Nationality',
      'Domicile',
      'Gender',
    ])
      expect(reason(label), label).toBe('sensitive');
    expect(reason('श्रेणी', 'hi')).toBe('sensitive');
    expect(reason('जाति', 'hi')).toBe('sensitive');
    expect(reason('पिता का नाम', 'hi')).toBe('sensitive');
    expect(reason('जन्म तिथि', 'hi')).toBe('sensitive');
    // Only on Indian forms.
    expect(yourselfReason('Religion', 'en', 'US')).toBeNull();
  });

  /** One label per ID and sensitive item, in each of India's own form languages. */
  const native: Record<'hi' | 'mr' | 'te' | 'bn' | 'ur', { id: string[]; sensitive: string[] }> = {
    hi: {
      id: [
        'आधार संख्या',
        'पैन कार्ड नंबर',
        'मतदाता पहचान पत्र संख्या',
        'यूएएन नंबर',
        'पासपोर्ट संख्या',
        'ड्राइविंग लाइसेंस संख्या',
      ],
      sensitive: [
        'श्रेणी',
        'जाति',
        'धर्म',
        'पिता का नाम',
        'माता का नाम',
        'वैवाहिक स्थिति',
        'जन्म तिथि',
        'राष्ट्रीयता',
        'अधिवास',
        'लिंग',
      ],
    },
    mr: {
      id: [
        'आधार क्रमांक',
        'पॅन क्रमांक',
        'मतदार ओळखपत्र क्रमांक',
        'यूएएन क्रमांक',
        'पासपोर्ट क्रमांक',
        'वाहन चालक परवाना क्रमांक',
      ],
      sensitive: [
        'प्रवर्ग',
        'जात',
        'धर्म',
        'वडिलांचे नाव',
        'आईचे नाव',
        'वैवाहिक स्थिती',
        'जन्म दिनांक',
        'राष्ट्रीयत्व',
        'अधिवास',
        'लिंग',
      ],
    },
    te: {
      id: [
        'ఆధార్ సంఖ్య',
        'పాన్ నంబర్',
        'ఓటరు గుర్తింపు కార్డు నంబర్',
        'యూఏఎన్ నంబర్',
        'పాస్‌పోర్ట్ నంబర్',
        'డ్రైవింగ్ లైసెన్స్ నంబర్',
      ],
      sensitive: [
        'కేటగిరీ',
        'కులం',
        'మతం',
        'తండ్రి పేరు',
        'తల్లి పేరు',
        'వైవాహిక స్థితి',
        'పుట్టిన తేదీ',
        'జాతీయత',
        'స్థానికత',
        'లింగం',
      ],
    },
    bn: {
      id: [
        'আধার নম্বর',
        'প্যান নম্বর',
        'ভোটার পরিচয়পত্র নম্বর',
        'ইউএএন নম্বর',
        'পাসপোর্ট নম্বর',
        'ড্রাইভিং লাইসেন্স নম্বর',
      ],
      sensitive: [
        'শ্রেণি',
        'জাত',
        'ধর্ম',
        'পিতার নাম',
        'মাতার নাম',
        'বৈবাহিক অবস্থা',
        'জন্ম তারিখ',
        'জাতীয়তা',
        'স্থায়ী বাসিন্দা',
        'লিঙ্গ',
      ],
    },
    ur: {
      id: [
        'آدھار نمبر',
        'پین کارڈ نمبر',
        'ووٹر شناختی کارڈ نمبر',
        'یو اے این نمبر',
        'پاسپورٹ نمبر',
        'ڈرائیونگ لائسنس نمبر',
      ],
      sensitive: [
        'زمرہ',
        'ذات',
        'مذہب',
        'والد کا نام',
        'والدہ کا نام',
        'ازدواجی حیثیت',
        'تاریخ پیدائش',
        'قومیت',
        'ڈومیسائل',
        'جنس',
      ],
    },
  };
  it.each(Object.entries(native))('recognises them in %s', (language, { id, sensitive }) => {
    for (const label of id) expect(reason(label, language as LanguageCode), label).toBe('id');
    for (const label of sensitive)
      expect(reason(label, language as LanguageCode), label).toBe('sensitive');
  });

  it('lists an ID label for every ID item and a sensitive label for every sensitive item in each form language', () => {
    const pack = packFor('IN')!;
    for (const language of pack.formLanguages)
      for (const { id, labels } of [...pack.idFields, ...pack.sensitiveQuestions])
        expect(labels[language]?.length ?? 0, `${id} in ${language}`).toBeGreaterThan(0);
  });
});

describe('Indian form fields Alex fills', () => {
  it('reads the notice period and CTC', () => {
    expect(labelKey('Notice period', 'en')).toBe('noticePeriod');
    expect(labelKey('Notice period (in days) *', 'en')).toBe('noticePeriod');
    expect(labelKey('नोटिस अवधि', 'hi')).toBe('noticePeriod');
    expect(labelKey('Current CTC', 'en')).toBe('salary');
    expect(labelKey('Expected CTC', 'en')).toBe('salary');
    expect(labelKey('CTC', 'en')).toBe('salary');
    expect(labelKey('अपेक्षित सीटीसी', 'hi')).toBe('salary');
    expect(labelKey('ఆశించిన సీటీసీ', 'te')).toBe('salary');
  });

  const profile = {
    items: fullProfile,
    bank: () => null,
    language: 'en' as const,
    now: new Date('2026-12-15T12:00:00Z'),
    jobCountry: 'IN',
  };

  it('fills the notice period from Your details', () => {
    const items = [
      ...fullProfile.filter(({ kind }) => kind !== 'availability'),
      item('availability', { salaryAmount: 2400000, noticePeriod: '60 days' }),
    ];
    expect(resolveField({ label: 'Notice period', type: 'text' }, { ...profile, items })).toEqual(
      expect.objectContaining({ kind: 'fill', key: 'noticePeriod', value: '60 days' }),
    );
    expect(resolveField({ label: 'Expected CTC', type: 'text' }, { ...profile, items })).toEqual(
      expect.objectContaining({ kind: 'fill', key: 'salary', value: '2400000' }),
    );
  });

  it('never puts the expected pay in a current pay field', () => {
    for (const label of ['Current CTC', 'Current salary', 'वर्तमान सीटीसी'])
      expect(resolveField({ label, type: 'text' }, { ...profile, language: 'hi' }), label).toEqual({
        kind: 'ask',
        key: 'salary',
        reason: 'missing',
      });
  });
});
