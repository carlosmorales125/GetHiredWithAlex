import { describe, expect, it } from 'vitest';
import { COUNTRY_PACKS, packFor } from '@shared/countries';
import type { LanguageCode } from '@shared/languages';
import { labelKey } from '../../src/main/fill/field-labels';
import { fileFor } from '../../src/main/fill/plan-page';
import { resolveField } from '../../src/main/fill/resolve';
import { isSensitiveLabel, labelLanguage, yourselfReason } from '../../src/main/fill/yourself';
import { checkFill } from '../../src/main/harness/guards/fill';
import { isNeverKept, removeForbidden } from '../../src/main/harness/guards/private-details';
import { mayKeep } from '../../src/main/personal/draft';
import { commonFields, fullProfile } from '../fixtures/forms/common-fields';
import { within } from '../speed';

const reason = (label: string, language: LanguageCode = 'ar') =>
  yourselfReason(label, language, 'EG');
const removed = (line: string) => removeForbidden(`Keep\n${line}\nAnd this`) === 'Keep\nAnd this';

describe('the Egypt pack', () => {
  it('is registered, unchecked, with its languages and conventions', () => {
    const pack = packFor('EG')!;
    expect(pack.code).toBe('EG');
    expect(pack.languages).toEqual(['arz', 'ar', 'en']);
    expect(pack.formLanguages).toEqual(['ar', 'arz', 'en']);
    expect(pack.familyFirstLanguages).toEqual([]);
    expect(pack.nameReading).toBe(false);
    expect(pack.address).toEqual({ splitNumber: false, registered: false });
    expect(pack.usEqualOpportunity).toBe(false);
    expect(pack.resume.pageSize).toBe('A4');
    expect(pack.verified).toBe(false);
    expect(pack.sources.length).toBeGreaterThanOrEqual(5);
  });

  it('hands over Egyptian ID numbers, on any form', () => {
    for (const language of ['ar', 'arz'] as const)
      for (const label of [
        'الرقم القومي',
        'رقم البطاقة',
        'رقم جواز السفر',
        'الرقم التأميني',
        'رقم رخصة القيادة',
        'الرقم القومى',
        'رقم بطاقة الرقم القومي',
      ])
        expect(reason(label, language), `${language} ${label}`).toBe('id');
    expect(reason('National ID', 'en')).toBe('id');
    expect(reason('National ID number', 'en')).toBe('id');
    expect(reason('Name as on national ID', 'en')).toBe('id');
    expect(yourselfReason('الرقم القومي', 'ar', 'US')).toBe('id');
    expect(yourselfReason('الرقم القومي', 'ar', null)).toBe('id');
  });

  it('leaves a yes or no question about an ID to Alex', () => {
    const field = { type: 'radio' as const, options: ['نعم', 'لا'] };
    expect(yourselfReason('رخصة قيادة', 'ar', 'EG', { field })).toBeNull();
    expect(reason('هل لديك رخصة قيادة؟')).toBeNull();
  });

  it('hands over the sensitive questions of Egyptian forms', () => {
    for (const language of ['ar', 'arz'] as const)
      for (const label of [
        'الديانة',
        'موقف التجنيد',
        'الموقف من التجنيد',
        'الخدمة العسكرية',
        'الحالة الاجتماعية',
        'تاريخ الميلاد',
        'محل الميلاد',
        'الجنس',
        'النوع',
        'الجنسية',
        'الاسم رباعي',
        'الاسم الرباعي',
        'الاسم ثلاثي',
        'الاسم كما في البطاقة',
        'اسم الأب',
        'اسم الأم',
      ])
        expect(reason(label, language), `${language} ${label}`).toBe('sensitive');
    for (const label of [
      'Military status',
      'Military service status',
      'Religion',
      'Four-part name',
      'Name as on ID card',
    ])
      expect(reason(label, 'en'), label).toBe('sensitive');
  });

  it('reads the spellings Egyptian forms use, with or without hamza and dots', () => {
    for (const label of [
      'الإسم رباعي',
      'الإسم الرباعى',
      'الاسم ثلاثى',
      'الحالة الإجتماعية',
      'الموقف من التجنيد:',
      'الديانه',
      'اسم الأب بالكامل',
    ])
      expect(reason(label), label).toBe('sensitive');
  });

  it('never takes an ordinary field for a sensitive question', () => {
    for (const label of [
      'الاسم الأول',
      'اسم العائلة',
      'الاسم',
      'الاسم الكامل',
      'البريد الإلكتروني',
      'رقم الموبايل',
      'رقم المحمول',
      'العنوان',
      'المدينة',
      'المحافظة',
      'الراتب المتوقع',
      'نوع الوظيفة',
      'المؤهل',
      'سنوات الخبرة',
      'اسم الشركة',
      'صلاح الدين',
      'العمر المطلوب للوظيفة',
    ])
      expect(reason(label), label).toBeNull();
  });

  it('lists an ID label for every ID item and a sensitive label for every sensitive item in each form language', () => {
    const pack = packFor('EG')!;
    for (const language of pack.formLanguages)
      for (const { id, labels, exact } of [...pack.idFields, ...pack.sensitiveQuestions])
        expect(
          (labels[language]?.length ?? 0) + (exact?.[language]?.length ?? 0),
          `${id} in ${language}`,
        ).toBeGreaterThan(0);
  });

  it('never keeps a sensitive answer, an ID or a date of birth', () => {
    for (const label of ['الديانة', 'موقف التجنيد', 'الاسم رباعي', 'اسم الأم', 'Military status'])
      expect(mayKeep(label, 'X'), label).toBe(false);
    expect(isSensitiveLabel('الحالة الاجتماعية')).toBe(true);
    expect(isNeverKept('تاريخ الميلاد', '')).toBe(true);
    expect(isNeverKept('الرقم القومي', '')).toBe(true);
  });

  it('refuses a national ID number of the shape the ID check knows', () => {
    expect(isNeverKept('ملاحظات', '29001011234567')).toBe(true);
    expect(isNeverKept('ملاحظات', '٢٩٠٠١٠١١٢٣٤٥٦٧')).toBe(true);
  });

  it('never fills the four-part name from the first and last name', () => {
    const profile = {
      items: fullProfile,
      bank: () => null,
      language: 'ar' as const,
      now: new Date('2026-12-17T12:00:00Z'),
      jobCountry: 'EG',
    };
    for (const label of ['الاسم رباعي', 'الاسم كما في البطاقة'])
      expect(resolveField({ label, type: 'text' }, profile), label).toEqual({
        kind: 'yourself',
        reason: 'sensitive',
      });
    expect(
      checkFill(
        {
          field: { label: 'الديانة', type: 'select', options: ['مسلم', 'مسيحي'] },
          value: 'مسلم',
          source: { kind: 'user' },
        },
        { items: fullProfile, answers: [], jobCountry: 'EG', language: 'ar' },
      ),
    ).toEqual({ ok: false, reason: 'left_to_person' });
  });

  it('still answers the US equal-opportunity questions on US forms, with the Egypt pack loaded', () => {
    expect(Object.keys(COUNTRY_PACKS)).toContain('EG');
    const profile = {
      items: fullProfile,
      bank: () => null,
      language: 'en' as const,
      now: new Date('2026-12-17T12:00:00Z'),
      jobCountry: 'US',
    };
    const eeo = commonFields.filter(({ key }) =>
      ['gender', 'ethnicity', 'disability', 'veteran'].includes(key ?? ''),
    );
    expect(eeo).toHaveLength(4);
    for (const field of eeo) {
      const result = resolveField(field, profile);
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

describe('Egyptian form fields Alex fills', () => {
  it('reads the governorate as the region, and the ordinary fields', () => {
    for (const language of ['ar', 'arz'] as const) {
      expect(labelKey('المحافظة', language)).toBe('region');
      expect(labelKey('الاسم الأول', language)).toBe('firstName');
      expect(labelKey('اسم العائلة', language)).toBe('lastName');
      expect(labelKey('البريد الإلكتروني', language)).toBe('email');
      expect(labelKey('رقم الموبايل', language)).toBe('phone');
      expect(labelKey('رقم المحمول', language)).toBe('phone');
      expect(labelKey('العنوان', language)).toBe('street');
      expect(labelKey('المدينة', language)).toBe('city');
      expect(labelKey('الراتب المتوقع', language)).toBe('salary');
    }
  });

  it('reads an Arabic label on a job posted in English in Arabic', () => {
    expect(labelLanguage('المحافظة', 'en', 'EG')).toBe('ar');
    expect(labelLanguage('Governorate', 'ar', 'EG')).toBe('en');
  });
});

describe('Egyptian labels in text before a model reads it', () => {
  it('takes out the labels', () => {
    for (const line of [
      'الرقم القومي: 29001011234567',
      'الرقم القومى: ٢٩٠٠١٠١١٢٣٤٥٦٧',
      'الديانة: مسلم',
      'موقف التجنيد: أدى الخدمة',
      'الموقف من التجنيد: معافى',
      'الخدمة العسكرية: إعفاء نهائي',
      'الاسم رباعي: أحمد محمد علي حسن',
      'الحالة الاجتماعية: أعزب',
      'تاريخ الميلاد: 1990/01/01',
      'محل الميلاد: القاهرة',
      'الجنسية: مصري',
      'النوع: ذكر',
      'اسم الأم: فاطمة',
      'Military status: Completed',
      'National ID: 29001011234567',
    ])
      expect(removed(line), line).toBe(true);
  });

  it('keeps ordinary Arabic resume lines', () => {
    for (const line of [
      'الخبرة: 5 سنوات',
      'المهارات: Python',
      'المؤهل: بكالوريوس هندسة',
      'اللغات: العربية والإنجليزية',
      'المسمى الوظيفي: مهندس برمجيات',
      'الشركة: فودافون مصر',
      'شركة نور الدين للتجارة: محاسب',
      'Military service: US Army, 2010-2014',
    ])
      expect(removeForbidden(line), line).toBe(line);
  });
});

describe('Egypt, fix round 1: Arabic spellings', () => {
  const spellings = [
    'الحالة الاجتماعيه',
    'الحاله الإجتماعية',
    'الحالة العائلية',
    'الخدمه العسكريه',
    'الحالة التجنيدية',
    'تاريخ الولادة',
    'مكان الولادة',
    'الأسم رباعي',
  ];

  it('hands over, takes out and never keeps the spellings Egyptian forms use', () => {
    for (const label of spellings) {
      for (const language of ['ar', 'arz'] as const)
        expect(reason(label, language), `${language} ${label}`).toBe('sensitive');
      expect(removed(`${label}: X`), label).toBe(true);
      expect(mayKeep(label, 'X'), label).toBe(false);
    }
  });

  it(
    'reads every Egypt label in its other spellings, with harakat and tatweel',
    () => {
      const variants = (label: string) => [
        label.replace(/ا/g, 'أ'),
        label.replace(/ا/g, 'إ'),
        label.replace(/ة/g, 'ه'),
        label.replace(/ي/g, 'ى'),
        label.replace(/ي/g, 'ی'),
        label.replace(/[أإآ]/g, 'ا'),
        label.replace(/ه/g, 'ة'),
        label.replace(/(\p{Script=Arabic})(?=\p{Script=Arabic})/u, '$1ـ'),
        label.replace(/(\p{Script=Arabic})/u, '$1َ'),
      ];
      const pack = packFor('EG')!;
      for (const [kind, items] of [
        ['id', pack.idFields],
        ['sensitive', pack.sensitiveQuestions],
      ] as const)
        for (const { labels, exact } of items)
          for (const label of [...(labels.ar ?? []), ...(exact?.ar ?? [])])
            for (const variant of new Set(variants(label))) {
              expect(reason(variant), `${label} → ${variant}`).toBe(kind);
              expect(removed(`${variant}: X`), `${label} → ${variant}`).toBe(true);
              if (kind === 'sensitive') expect(mayKeep(variant, 'X'), variant).toBe(false);
            }
    },
    within(30_000),
  );

  it('still reads ordinary Arabic fields in any spelling', () => {
    expect(labelKey('المحافظه', 'ar')).toBe('region');
    expect(labelKey('الأسم الأول', 'ar')).toBe('firstName');
    expect(labelKey('البريد الالكتروني', 'ar')).toBe('email');
    expect(labelKey('المدينه', 'arz')).toBe('city');
    expect(reason('نور الدين')).toBeNull();
    expect(reason('الأسم الأول')).toBeNull();
  });

  it('still reads Urdu and Arabic qualifiers and conjunctions, now that letters are folded', () => {
    for (const line of ['آپ کا مذہب: X', 'میرا مذہب: X', 'ذات یا مذہب: X', 'الديانة أو الجنسية: X'])
      expect(removed(line), line).toBe(true);
  });
});

describe('Egypt, fix round 2: upload labels after Arabic folding', () => {
  it('reads Urdu and Arabic resume upload fields', () => {
    for (const label of [
      'سی وی',
      'سی وی اپ لوڈ کریں',
      'السيرة الذاتية',
      'السيره الذاتيه',
      'أرفق السيرة الذاتية',
      'سيرة ذاتية',
    ])
      expect(fileFor(label), label).toBe('resume');
  });
});
