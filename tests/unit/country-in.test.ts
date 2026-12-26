import { describe, expect, it } from 'vitest';
import { packFor } from '@shared/countries';
import type { LanguageCode } from '@shared/languages';
import { labelKey } from '../../src/main/fill/field-labels';
import { resolveField, unusableAnswer } from '../../src/main/fill/resolve';
import { isSensitiveLabel, namesReservation, yourselfReason } from '../../src/main/fill/yourself';
import { checkFill } from '../../src/main/harness/guards/fill';
import { isNeverKept } from '../../src/main/harness/guards/private-details';
import { draftDetails, draftRefusal, mayKeep } from '../../src/main/personal/draft';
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
      'PAN number',
      'PAN card',
      'PAN card number',
      'PAN no.',
      'Permanent Account Number',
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
      'Reservation category',
      'Caste category',
      'Social category',
      'Category (SC/ST/OBC)',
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
        'जात प्रवर्ग',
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
        'రిజర్వేషన్ కేటగిరీ',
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
        'সংরক্ষণ শ্রেণি',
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
        'ریزرویشن زمرہ',
        'ذات/برادری',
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

describe('India, fix round 1', () => {
  const profile = {
    items: fullProfile,
    bank: () => null,
    language: 'en' as const,
    now: new Date('2026-12-15T12:00:00Z'),
    jobCountry: 'IN',
  };

  it('asks for the pay a person earns now, whatever words go with it', () => {
    for (const [label, language] of [
      ['Last drawn salary', 'en'],
      ['Present CTC', 'en'],
      ['Current annual CTC', 'en'],
      ['Current fixed CTC', 'en'],
      ['Previous salary', 'en'],
      ['Existing CTC', 'en'],
      ['वर्तमान CTC', 'hi'],
      ['मौजूदा वेतन', 'hi'],
      ['ప్రస్తుత జీతం', 'te'],
      ['Salario actual', 'es'],
    ] as const)
      expect(resolveField({ label, type: 'text' }, { ...profile, language }), label).toEqual({
        kind: 'ask',
        key: 'salary',
        reason: 'missing',
      });
    for (const label of ['Expected CTC', 'Salary expectation', 'Desired salary'])
      expect(resolveField({ label, type: 'text' }, profile), label).toEqual(
        expect.objectContaining({ kind: 'fill', key: 'salary', value: '150000' }),
      );
  });

  it('hands over more ways of asking the sensitive questions', () => {
    for (const [label, language] of [
      ['Sex', 'en'],
      ['Father/Husband name', 'en'],
      ['Father / Husband name', 'en'],
      ["Father's/Husband's name", 'en'],
      ["Father's / Husband's name", 'en'],
      ['Guardian name', 'en'],
      ["Guardian's name", 'en'],
      ['Spouse name', 'en'],
      ["Spouse's name", 'en'],
      ['पिता/पति का नाम', 'hi'],
      ['पिता / पति का नाम', 'hi'],
      ['కులము', 'te'],
      ['పుట్టిన తేది', 'te'],
    ] as const)
      expect(reason(label, language), label).toBe('sensitive');
    expect(reason('व्होटर आयडी', 'mr')).toBe('id');
  });

  it('never reads PAN in other words', () => {
    for (const country of ['US', 'IN'])
      for (const label of [
        'Experience with PAN-OS',
        'Pan-European experience',
        'Open to PAN India relocation?',
      ])
        expect(yourselfReason(label, 'en', country), `${label} (${country})`).toBeNull();
  });

  it('reads a reservation category only when the label or the choices say so', () => {
    expect(reason('Job category')).toBeNull();
    expect(reason('اپنی ذات کے بارے میں بتائیں', 'ur')).toBeNull();
    const choices = (options: string[]) => ({ field: { type: 'radio' as const, options } });
    for (const country of ['IN', 'US', null]) {
      expect(
        yourselfReason('Category', 'en', country, choices(['General', 'OBC', 'SC', 'ST', 'EWS'])),
      ).toBe('sensitive');
      expect(
        yourselfReason('Belongs to', 'en', country, {
          field: { type: 'select', options: ['Scheduled Caste', 'Scheduled Tribe', 'None'] },
        }),
      ).toBe('sensitive');
    }
    // One "St." in a list of places is no reservation category.
    expect(
      yourselfReason('Preferred office', 'en', 'US', choices(['St. Louis', 'Austin', 'Remote'])),
    ).toBeNull();
  });

  it("knows every pack's sensitive questions, on any form", () => {
    expect(isSensitiveLabel('Religion')).toBe(true);
    expect(isSensitiveLabel("Father's name")).toBe(true);
    expect(isSensitiveLabel('जाति')).toBe(true);
    expect(isSensitiveLabel('Badge color')).toBe(false);
    expect(isSensitiveLabel('Job category')).toBe(false);
  });

  it('never keeps or drafts a sensitive answer, and sends none to a model', () => {
    for (const label of ['Religion', "Father's name", 'Caste', 'Marital status', 'धर्म'])
      expect(mayKeep(label), label).toBe(false);
    expect(draftRefusal('Religion')).toBe('forbidden');
    const details = draftDetails([
      item('custom', { question: 'Religion', answer: 'Hindu' }),
      item('answer', { question: "Father's name", answer: 'Ravi Kumar' }),
      item('answer', {
        question: 'Preferred shift?',
        answer: 'Nights, since our busiest patients come in after dark',
      }),
    ]).join('\n');
    expect(details).not.toContain('Hindu');
    expect(details).not.toContain('Ravi');
    expect(details).toContain('Nights');
  });

  it("never keeps a date of birth, in any pack's words", () => {
    for (const label of ['जन्म दिनांक', 'పుట్టిన తేదీ', 'জন্ম তারিখ', 'تاریخ پیدائش', 'DOB'])
      expect(isNeverKept(label, ''), label).toBe(true);
  });

  it('knows the card forms of Indian IDs in every form language', () => {
    for (const [label, language] of [
      ['పాన్ కార్డ్', 'te'],
      ['పాన్ కార్డు', 'te'],
      ['প্যান কার্ড', 'bn'],
      ['پین کارڈ', 'ur'],
      ['ఆధార్', 'te'],
      ['আধার', 'bn'],
      ['آدھار', 'ur'],
    ] as const)
      expect(reason(label, language), label).toBe('id');
  });

  it('never keeps a PAN or an Aadhaar number, whatever the question', () => {
    // Made-up numbers: the Aadhaar ones pass or fail the Verhoeff check on purpose.
    for (const answer of [
      'ABCDE1234F',
      'Mine is ABCPK9876Z.',
      '234567890124',
      '2345 6789 0124',
      '9876-5432-1096',
    ])
      expect(isNeverKept('Anything', answer), answer).toBe(true);
    for (const answer of [
      'ABCDE12345',
      '234567890125',
      '2345 6789 0125',
      '123456789012',
      'Call +91 98765 43210',
      '15 years',
    ])
      expect(isNeverKept('Anything', answer), answer).toBe(false);
  });
});

describe('India, fix round 2', () => {
  // Made up: 91 and ten digits that happen to pass the Verhoeff check.
  const mobile = '919876543216';

  it('never reads a phone number as an Aadhaar number', () => {
    expect(isNeverKept('Mobile number', mobile)).toBe(false);
    expect(isNeverKept('मोबाइल नंबर', mobile)).toBe(false);
    expect(isNeverKept('Anything', `+${mobile}`)).toBe(false);
    expect(isNeverKept('Anything', mobile, { phones: ['+91 98765 43216'] })).toBe(false);
  });

  it('still never keeps the same number elsewhere', () => {
    expect(isNeverKept('Aadhaar', mobile)).toBe(true);
    expect(isNeverKept('Anything', mobile)).toBe(true);
    expect(isNeverKept('Anything', '9198 7654 3216')).toBe(true);
  });

  it("fills the person's own mobile number", () => {
    const phone = item('phone', { number: mobile, primary: true });
    const context = { items: [phone], answers: [], jobCountry: 'IN' };
    const fill = (label: string) =>
      checkFill(
        {
          field: { label, type: 'text' },
          value: mobile,
          source: { kind: 'personal', itemIds: [phone.id] },
        },
        context,
      );
    expect(fill('Mobile number')).toEqual({ ok: true });
    expect(fill('Aadhaar')).toEqual({ ok: false, reason: 'never_kept' });
    // Stored as the phone in Your details, so it is no Aadhaar number in any field.
    const typed = (items: (typeof context)['items']) =>
      checkFill(
        { field: { label: 'Contact', type: 'text' }, value: mobile, source: { kind: 'user' } },
        { ...context, items },
      );
    expect(typed([phone])).toEqual({ ok: true });
    expect(typed([])).toEqual({ ok: false, reason: 'never_kept' });
  });
});

describe('India, fix round 2: exact labels, answers and old rows', () => {
  it('reads a bare PAN or Category only when it is the whole label', () => {
    for (const label of ['PAN', 'PAN *', 'PAN (Permanent Account Number)', 'PAN / Aadhaar'])
      expect(reason(label), label).toBe('id');
    expect(yourselfReason('PAN', 'en', 'US')).toBe('id');
    expect(reason('पॅन', 'mr')).toBe('id');
    for (const label of ['PAN India relocation', 'PAN-OS', 'Experience with PAN-OS'])
      expect(reason(label), label).toBeNull();
    expect(reason('Category')).toBe('sensitive');
    expect(reason('Category *')).toBe('sensitive');
    expect(reason('Job category')).toBeNull();
    for (const [label, language] of [
      ['जात', 'mr'],
      ['ذات', 'ur'],
      ['زمرہ', 'ur'],
      ['కేటగిరీ', 'te'],
      ['ক্যাটাগরি', 'bn'],
    ] as const)
      expect(reason(label, language), label).toBe('sensitive');
    expect(reason('اپنی ذات کے بارے میں بتائیں', 'ur')).toBeNull();
    expect(yourselfReason('Category', 'en', 'US')).toBeNull();
  });

  it('reads ID numbers written in other digits, widths and cases', () => {
    for (const answer of [
      '２３４５６７８９０１２４',
      '२३४५ ६७८९ ०१२४',
      '2345\u00a06789\u00a00124',
      '2345\u20116789\u20110124',
      'abcde1234f',
      'My PAN is abcpk9876z',
      'ABCDE 1234 F',
      'ABCDE-1234-F',
      'ＡＢＣＤＥ１２３４Ｆ',
    ])
      expect(isNeverKept('Anything', answer), answer).toBe(true);
    for (const answer of ['Since 2019 I led the team', 'since 2019 i led it', 'Hello 1234 world'])
      expect(isNeverKept('Anything', answer), answer).toBe(false);
  });

  it('sends no old saved answer that holds an ID number to a model', () => {
    const details = draftDetails([
      item('answer', { question: 'Tax details', answer: 'ABCDE1234F' }),
      item('custom', { question: 'Notes', answer: 'Aadhaar 2345 6789 0124' }),
      item('answer', {
        question: 'Preferred shift?',
        answer: 'Nights, since our busiest patients come in after dark',
      }),
    ]).join('\n');
    expect(details).not.toContain('ABCDE');
    expect(details).not.toContain('2345');
    expect(details).toContain('Nights');
  });

  it('never keeps a reservation category given as an answer', () => {
    for (const [question, answer] of [
      ['Job category', 'OBC'],
      ['Category of applicant', 'SC'],
      ['Applicant category', 'Scheduled Tribe'],
      ['श्रेणी', 'EWS'],
    ] as const)
      expect(mayKeep(question, answer), `${question}: ${answer}`).toBe(false);
    expect(mayKeep('Job category', 'Engineering')).toBe(true);
    expect(mayKeep('Badge color', 'Steel')).toBe(true);
  });
});

describe('India, fix round 3', () => {
  it('exempts a phone number only where it stands, never a whole answer', () => {
    expect(isNeverKept('Anything', '+1 555 0100, Aadhaar 2345 6789 0124')).toBe(true);
    expect(isNeverKept('Phone', '+1 555 0100 or 2345 6789 0124')).toBe(true);
    expect(isNeverKept('Mobile number', '+91 98765 43210')).toBe(false);
    expect(isNeverKept('Mobile number', '+919876543216')).toBe(false);
    expect(isNeverKept('Anything', 'Call +919876543216')).toBe(false);
    // The Indian mobile shape alone, in a field that isn't for a phone, is not enough.
    expect(isNeverKept('Anything', 'Call 919876543216')).toBe(true);
  });

  it('reads a PAN with any separators or hidden characters, but not ordinary words', () => {
    for (const answer of [
      'ABCDE1234 F',
      'ABCDE 1234F',
      'ABCDE\u200b1234\u200dF',
      'abcpe1234f',
      'My PAN: abcpe1234f',
      'Mine is ABCPE 1234 F',
    ])
      expect(isNeverKept('Anything', answer), answer).toBe(true);
    for (const answer of [
      'since 2019 I led it',
      'Since 2019 I led the team',
      'Mine is ABCDE 1234 F, I think',
      'about 2020 a lot changed',
    ])
      expect(isNeverKept('Anything', answer), answer).toBe(false);
  });

  it("reads a reservation category given in any of India's languages", () => {
    for (const [question, answer] of [
      ['Category', 'O.B.C.'],
      ['Category', 'S.C.'],
      ['Category', 'Scheduled Castes'],
      ['Category', 'OBCs'],
      ['आवेदक की श्रेणी', 'ओबीसी'],
      ['आवेदक की श्रेणी', 'अनुसूचित जनजाति'],
      ['अर्जदाराचा प्रवर्ग', 'इतर मागास वर्ग'],
      ['దరఖాస్తుదారు కేటగిరీ', 'షెడ్యూల్డ్ కులం'],
      ['আবেদনকারীর শ্রেণি', 'তফসিলি জাতি'],
      ['درخواست گزار کا زمرہ', 'درج فہرست ذات'],
    ])
      expect(namesReservation(question!, answer!), `${question}: ${answer}`).toBe(true);
    expect(namesReservation('Job category', 'Engineering')).toBe(false);
  });

  it('refuses short questions about the person', () => {
    for (const label of ['Religion', 'Your caste', 'धर्म', "Father's name *"]) {
      expect(isSensitiveLabel(label), label).toBe(true);
      expect(mayKeep(label), label).toBe(false);
    }
  });

  it('reads a reservation category from choices that are only the codes', () => {
    const select = (options: string[]) => ({ field: { type: 'select' as const, options } });
    expect(
      yourselfReason(
        'Preferred office',
        'en',
        'US',
        select(['Charleston, SC', 'St. Louis, MO', 'Austin, TX']),
      ),
    ).toBeNull();
    expect(yourselfReason('State', 'en', 'US', select(['GA', 'SC', 'TX']))).toBeNull();
    expect(
      yourselfReason('Applicant type', 'en', null, select(['General', 'SC', 'ST', 'OBC'])),
    ).toBe('sensitive');
    expect(
      yourselfReason(
        'Applicant type',
        'en',
        null,
        select(['General', 'SC - Scheduled Caste', 'ST - Scheduled Tribe']),
      ),
    ).toBe('sensitive');
  });

  it('never fills a form from an old saved answer Alex would not keep now', () => {
    const religion = {
      id: '9e0f0f0e-0000-4000-8000-000000000002',
      question: 'Religion',
      answer: 'Hindu',
      source: 'user' as const,
      company: null,
      timesUsed: 0,
      updatedAt: 0,
    };
    const us = {
      items: fullProfile,
      bank: (question: string) => (question === 'Religion' ? religion : null),
      language: 'en' as const,
      now: new Date('2026-12-15T12:00:00Z'),
      jobCountry: 'US',
    };
    expect(resolveField({ label: 'Religion', type: 'text' }, us).kind).not.toBe('fill');
    const own = item('custom', { question: 'Religion', answer: 'Hindu' });
    const pan = item('custom', { question: 'Tax number of record', answer: 'ABCPE1234F' });
    const withOwn = { ...us, bank: () => null, items: [...fullProfile, own, pan] };
    expect(resolveField({ label: 'Religion', type: 'text' }, withOwn).kind).not.toBe('fill');
    expect(resolveField({ label: 'Tax number of record', type: 'text' }, withOwn).kind).not.toBe(
      'fill',
    );
    expect(
      checkFill(
        {
          field: { label: 'Religion', type: 'text' },
          value: 'Hindu',
          source: { kind: 'answer_bank', answerId: religion.id },
        },
        { items: fullProfile, answers: [religion], jobCountry: 'US' },
      ),
      // Any country's sensitive question is the person's, on any form, before the source is read.
    ).toEqual({ ok: false, reason: 'left_to_person' });
  });
});

describe('India, fix round 4', () => {
  const probes: [string, LanguageCode][] = [
    ['What is your religion or faith background?', 'en'],
    ['Please tell us your caste or community', 'en'],
    ['Which religion do you follow, if any?', 'en'],
    ['Religion (optional, used only for statistics)', 'en'],
    ['How do you identify your religion?', 'en'],
    ['आप किस धर्म का पालन करते हैं कृपया बताएं', 'hi'],
  ];

  it('refuses to keep, draft or refill a question about the person, however long', () => {
    for (const [label] of probes) {
      expect(isSensitiveLabel(label), label).toBe(true);
      expect(mayKeep(label), label).toBe(false);
      expect(draftRefusal(label), label).toBe('forbidden');
    }
    const saved = (question: string) => ({
      id: '9e0f0f0e-0000-4000-8000-000000000003',
      question,
      answer: 'Hindu',
      source: 'user' as const,
      company: null,
      timesUsed: 0,
      updatedAt: 0,
    });
    for (const [label, language] of probes) {
      const result = resolveField(
        { label, type: 'text' },
        { items: fullProfile, bank: () => saved(label), language, jobCountry: 'US' },
      );
      expect(result.kind, label).not.toBe('fill');
    }
  });

  it('refuses even essay prompts that mention a sensitive word: a question can hide inside one', () => {
    for (const label of [
      'How have you supported gender diversity in your teams?',
      'Tell us about a time you worked across caste, class or religion lines',
    ]) {
      expect(isSensitiveLabel(label), label).toBe(true);
      expect(mayKeep(label), label).toBe(false);
      expect(draftRefusal(label), label).toBe('forbidden');
      expect(
        resolveField(
          { label, type: 'textarea' },
          { items: fullProfile, bank: () => null, language: 'en', jobCountry: null },
        ),
        label,
      ).toEqual({ kind: 'yourself', reason: 'sensitive' });
    }
  });

  it('reads reservation categories from the words of each choice', () => {
    const select = (options: string[]) => ({ field: { type: 'select' as const, options } });
    for (const options of [
      ['General', 'OBC-NCL', 'SC', 'ST'],
      ['General', 'OBC (Non-Creamy Layer)'],
      ['General', 'SC/ST', 'Others'],
      ['General', 'SC - Scheduled Caste'],
      ['Open', 'Scheduled Tribe'],
    ])
      expect(yourselfReason('Type', 'en', 'US', select(options)), options.join('|')).toBe(
        'sensitive',
      );
    expect(
      yourselfReason('Office', 'en', 'US', select(['Charleston, SC', 'St. Louis, MO'])),
    ).toBeNull();
    expect(
      yourselfReason('Office', 'en', 'US', select(['Charleston, SC', 'Austin, TX'])),
    ).toBeNull();
  });

  it('never drafts a sensitive question, on any form', () => {
    for (const jobCountry of ['US', null])
      expect(
        resolveField(
          { label: 'Religion (optional, used only for statistics)', type: 'textarea' },
          { items: fullProfile, bank: () => null, language: 'en', jobCountry },
        ),
      ).toEqual({ kind: 'yourself', reason: 'sensitive' });
    // US equal-opportunity choices still fill from Your details on US forms.
    expect(
      resolveField(
        {
          label: 'Gender',
          type: 'select',
          options: ['Female', 'Male', 'Decline to self-identify'],
        },
        { items: fullProfile, bank: () => null, language: 'en', jobCountry: 'US' },
      ),
    ).toEqual(expect.objectContaining({ kind: 'fill', value: 'Decline to self-identify' }));
  });

  it("reads any label asking for a parent's, guardian's or spouse's name", () => {
    for (const label of [
      "What is your father's full name as per records?",
      "Father's full name",
      'Father name',
      "Mother's maiden name",
      "Guardian's full name",
      "Husband's name",
      "Spouse's full name",
    ]) {
      expect(reason(label), label).toBe('sensitive');
      expect(
        resolveField(
          { label, type: 'text' },
          { items: fullProfile, bank: () => null, language: 'en', jobCountry: 'US' },
        ).kind,
        label,
      ).not.toBe('fill');
    }
    expect(reason('Full name')).toBeNull();
  });
});

describe('India, fix round 5', () => {
  const us = { items: fullProfile, bank: () => null, language: 'en' as const, jobCountry: 'US' };

  it('finds a sensitive question hidden in an essay prompt, and never drafts or fills it', () => {
    for (const label of [
      'Tell us about a time you faced bias. What religion are you?',
      'Tell us about a time you faced bias. Which caste are you from?',
      'Tell us about a time you faced bias. Religion:',
      'How have you grown? Please also mention the caste you were born into.',
      "Describe a time you led change. What is your father's full name?",
      'Describe a time you led change, and also state religion.',
    ]) {
      expect(isSensitiveLabel(label), label).toBe(true);
      expect(draftRefusal(label), label).toBe('forbidden');
      for (const type of ['text', 'textarea'] as const)
        expect(resolveField({ label, type }, us), `${label} (${type})`).toEqual({
          kind: 'yourself',
          reason: 'sensitive',
        });
    }
  });

  it("applies a pack's whole-label words only on that country's forms", () => {
    const category = {
      label: 'Category',
      type: 'select' as const,
      options: ['Engineering', 'Design'],
    };
    expect(yourselfReason('Category', 'en', 'US', { field: category })).toBeNull();
    expect(resolveField(category, us).kind).not.toBe('yourself');
    expect(isSensitiveLabel('Category')).toBe(false);
    expect(reason('Category')).toBe('sensitive');
  });

  it('fills a US "Sex" question from the equal-opportunity answers', () => {
    expect(labelKey('Sex', 'en')).toBe('gender');
    expect(
      resolveField(
        { label: 'Sex', type: 'select', options: ['Female', 'Male', 'Decline to self-identify'] },
        us,
      ),
    ).toEqual(expect.objectContaining({ kind: 'fill', value: 'Decline to self-identify' }));
  });

  it('never fills a US equal-opportunity question that also asks another sensitive one', () => {
    expect(
      resolveField(
        {
          label: 'Gender / Religion',
          type: 'select',
          options: ['Female', 'Male', 'Decline to self-identify'],
        },
        us,
      ),
    ).toEqual({ kind: 'yourself', reason: 'sensitive' });
  });

  it('reads reservation choices however they are spelled', () => {
    const select = (options: string[]) => ({ field: { type: 'select' as const, options } });
    for (const options of [
      ['General', 'SC, ST'],
      ['General', 'ST, SC'],
      ['General', 'O.B.C.'],
      ['General', 'o b c'],
      ['General', 'OBC_NCL'],
      ['General', 'S.C./S.T.'],
    ])
      expect(yourselfReason('Type', 'en', 'US', select(options)), options.join('|')).toBe(
        'sensitive',
      );
    expect(
      yourselfReason('Office', 'en', 'US', select(['Charleston, SC', 'St. Louis, MO'])),
    ).toBeNull();
  });

  it('never keeps a bare reservation category, whatever the question', () => {
    for (const answer of ['OBC', 'O.B.C.', 'SC', 'OBC-NCL', 'Scheduled Tribe', 'ओबीसी'])
      expect(mayKeep('Which group?', answer), answer).toBe(false);
    expect(mayKeep('Which group?', 'Platform team')).toBe(true);
    expect(namesReservation('Which group?', 'OBC')).toBe(true);
  });
});

describe('India, final review fixes', () => {
  const profileWith = (...extra: ReturnType<typeof item>[]) => [...fullProfile, ...extra];
  const indianEmail = item('email', { address: 'karan1995s@example.com', primary: false });
  const indianLink = item('link', {
    type: 'linkedin',
    url: 'https://linkedin.com/in/rohan1998p',
  });

  it('I1: reads no PAN inside an email address or a link', () => {
    for (const [label, value] of [
      ['Email', 'karan1995s@example.com'],
      ['Email', 'priya.karan1995s@example.in'],
      ['Email', 'dev_karan1995s@example.com'],
      ['LinkedIn', 'https://linkedin.com/in/rohan1998p'],
      ['LinkedIn', 'linkedin.com/in/rohan1998p/'],
      ['Website', 'rohan1998p.github.io'],
      ['Anything', 'Write to karan1995s@example.com or see linkedin.com/in/rohan1998p'],
    ])
      expect(isNeverKept(label!, value!), value).toBe(false);
    for (const value of [
      'ABCPE1234F',
      'abcpe1234f',
      'My PAN is ABCPE1234F.',
      'PAN: abcpe1234f',
      'ABCPE 1234 F',
    ])
      expect(isNeverKept('Anything', value), value).toBe(true);
  });

  it('I1: exempts only a real email address or link, never text next to one', () => {
    for (const value of [
      'PAN/ABCPE1234F',
      'ABCPE1234F/Name',
      'PAN_ABCPE1234F',
      'ABCPE1234F,me@x.com',
      'ABCPE1234F;me@x.com',
      'ABCPE1234F me@x.com',
      'Name.ABCPE1234F',
      'ABCPE1234F.Name',
      'see linkedin.com/x,ABCPE1234F',
    ])
      expect(isNeverKept('Anything', value), value).toBe(true);
    for (const value of ['karan1995s@example.com', 'linkedin.com/in/rohan1998p'])
      expect(isNeverKept('Anything', value), value).toBe(false);
  });

  it("I1: fills and keeps the person's own email and link", () => {
    const items = profileWith(indianEmail, indianLink);
    const context = { items, answers: [], jobCountry: 'IN' };
    expect(
      checkFill(
        {
          field: { label: 'Email', type: 'email' },
          value: 'karan1995s@example.com',
          source: { kind: 'personal', itemIds: [indianEmail.id] },
        },
        context,
      ),
    ).toEqual({ ok: true });
    for (const [label, value] of [
      ['Email', 'karan1995s@example.com'],
      ['LinkedIn Profile', 'https://linkedin.com/in/rohan1998p'],
    ])
      expect(
        checkFill(
          { field: { label: label!, type: 'text' }, value: value!, source: { kind: 'user' } },
          context,
        ),
        value,
      ).toEqual({ ok: true });
    // The person's own stored values are never read as an ID number.
    expect(isNeverKept('Website', 'ABCPE1234F', { own: ['ABCPE1234F'] })).toBe(false);
    expect(isNeverKept('Website', 'ABCPE1234F')).toBe(true);
    // A real PAN is still blocked in the guard.
    expect(
      checkFill(
        { field: { label: 'Notes', type: 'text' }, value: 'ABCPE1234F', source: { kind: 'user' } },
        context,
      ),
    ).toEqual({ ok: false, reason: 'never_kept' });
  });

  it("I2: a pack's whole-label words stay sensitive on any country's form", () => {
    for (const [label, language] of [
      ['ذات', 'ur'],
      ['जात', 'mr'],
      ['زمرہ', 'ur'],
      ['కేటగిరీ', 'te'],
      ['ক্যাটাগরি', 'bn'],
    ] as const) {
      expect(isSensitiveLabel(label), label).toBe(true);
      expect(mayKeep(label, 'Something'), label).toBe(false);
      expect(draftRefusal(label), label).toBe('forbidden');
      expect(unusableAnswer(label, 'Something'), label).toBe(true);
      expect(draftDetails([item('custom', { question: label, answer: 'Something' })])).toEqual([]);
      for (const jobCountry of [null, 'US', 'PK'])
        expect(
          resolveField(
            { label, type: 'text' },
            { items: fullProfile, bank: () => null, language, jobCountry },
          ),
          `${label} ${jobCountry}`,
        ).toEqual({ kind: 'yourself', reason: 'sensitive' });
    }
    // Only the English "Category" stays to India's forms.
    expect(isSensitiveLabel('Category')).toBe(false);
    expect(mayKeep('Category', 'Engineering')).toBe(true);
    expect(
      resolveField(
        { label: 'Category', type: 'text' },
        { items: fullProfile, bank: () => null, language: 'en', jobCountry: 'US' },
      ).kind,
    ).not.toBe('yourself');
  });

  it('I3: knows the US Spanish ID labels', () => {
    for (const label of [
      'Número de Seguro Social',
      'número de seguro social',
      'SSN',
      'ITIN',
      'Número de Identificación Personal del Contribuyente',
      'número de licencia de conducir',
    ]) {
      expect(yourselfReason(label, 'es', 'US'), label).toBe('id');
      expect(isNeverKept(label, ''), label).toBe(true);
      expect(mayKeep(label, 'x'), label).toBe(false);
    }
    expect(isNeverKept('¿Cuál es su seguro social?', '', { packIds: false })).toBe(true);
  });

  it('I3: a nine-digit SSN answering an SSN question is never kept', () => {
    for (const question of ['Número de Seguro Social', 'Social Security number', 'SSN'])
      expect(isNeverKept(question, '123456789', { packIds: false, yesNo: true }), question).toBe(
        true,
      );
    // Nine digits that aren't a Portuguese NIF (123456789 is one, and refused as one).
    expect(isNeverKept('Employee number', '123456780')).toBe(false);
    expect(isNeverKept('Employee number', '987654321')).toBe(false);
  });

  it('M5: a bare "SC" is exempt only as the whole answer to a state question', () => {
    for (const [question, answer] of [
      ['State', 'SC'],
      ['State *', 'S.C.'],
      ['Estado', 'SC'],
    ])
      expect(namesReservation(question!, answer!), `${question}: ${answer}`).toBe(false);
    for (const [question, answer] of [
      ['State', 'OBC'],
      ['Region', 'ST'],
      ['Province', 'EWS'],
      ['State', 'Scheduled Caste'],
      ['Home state', 'SC'],
      ['Which group?', 'SC'],
    ])
      expect(namesReservation(question!, answer!), `${question}: ${answer}`).toBe(true);
  });

  it("M6: the guard refuses other countries' sensitive questions on a US form", () => {
    const context = { items: fullProfile, answers: [], jobCountry: 'US' };
    for (const [label, type, source] of [
      ['Religion', 'textarea', { kind: 'draft', reviewed: true }],
      ['Religion', 'text', { kind: 'user' }],
      ["Father's name", 'text', { kind: 'user' }],
      ['Gender / Religion', 'text', { kind: 'user' }],
    ] as const)
      expect(
        checkFill({ field: { label, type }, value: 'Something', source }, context),
        label,
      ).toEqual({ ok: false, reason: 'left_to_person' });
    // The US equal-opportunity answers still fill on US forms.
    expect(
      checkFill(
        {
          field: { label: 'Gender', type: 'select', options: ['Female', 'Male'] },
          value: 'Female',
          source: { kind: 'user' },
        },
        context,
      ),
    ).toEqual({ ok: true });
  });

  it('M7: a yes or no question about a passport is asked and then let through', () => {
    const field = {
      label: 'Do you have a valid passport?',
      type: 'radio' as const,
      options: ['Yes', 'No'],
    };
    for (const jobCountry of ['IN', 'US', null]) {
      expect(
        resolveField(field, { items: fullProfile, bank: () => null, language: 'en', jobCountry })
          .kind,
      ).toBe('ask');
      expect(
        checkFill(
          { field, value: 'Yes', source: { kind: 'user' } },
          { items: fullProfile, answers: [], jobCountry },
        ),
        String(jobCountry),
      ).toEqual({ ok: true });
    }
    expect(
      checkFill(
        {
          field: { label: 'Passport number', type: 'text' },
          value: 'K1234567',
          source: { kind: 'user' },
        },
        { items: fullProfile, answers: [], jobCountry: 'IN' },
      ),
    ).toEqual({ ok: false, reason: 'never_kept' });
  });
});

describe('India, the permanent address', () => {
  const present = item('address', {
    street: '14 MG Road',
    city: 'Bengaluru',
    region: 'Karnataka',
    postalCode: '560001',
    country: 'India',
  });
  const permanent = item('address', {
    street: '22 Civil Lines',
    city: 'Jaipur',
    region: 'Rajasthan',
    postalCode: '302006',
    country: 'India',
    registered: true,
  });
  const others = fullProfile.filter(({ kind }) => kind !== 'address');
  const resolve = (label: string, items: typeof fullProfile) =>
    resolveField(
      { label, type: 'text' },
      { items, bank: () => null, language: 'en', now: new Date(), jobCountry: 'IN' },
    );

  it('lets an Indian user mark an address as the permanent one', () => {
    expect(packFor('IN')!.address).toEqual({ splitNumber: false, registered: true });
  });

  it('fills "Permanent Address" from the address marked registered, and asks when none is', () => {
    const filled = resolve('Permanent Address', [...others, present, permanent]);
    expect(filled.kind).toBe('fill');
    if (filled.kind === 'fill') {
      expect(filled.value).toContain('Jaipur');
      expect(filled.value).not.toContain('Bengaluru');
    }
    expect(resolve('Permanent Address', [...others, present]).kind).toBe('ask');
    const current = resolve('Correspondence Address', [...others, present, permanent]);
    expect(current.kind === 'fill' && current.value).toContain('14 MG Road');
  });
});
