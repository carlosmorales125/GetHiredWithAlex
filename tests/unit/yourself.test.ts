import { describe, expect, it } from 'vitest';
import { COUNTRY_PACKS, type CountryPack } from '@shared/countries';
import { resolveField } from '../../src/main/fill/resolve';
import { isIdLabel, labelLanguage, yourselfReason } from '../../src/main/fill/yourself';
import { checkFill } from '../../src/main/harness/guards/fill';
import { commonFields, fieldsIn, fullProfile } from '../fixtures/forms/common-fields';

const EEO = new Set(['gender', 'ethnicity', 'disability', 'veteran']);

/** A stand-in pack, so the rules are checked for any country, not only the US. */
const pack = (code: string, more: Partial<CountryPack> = {}): CountryPack => ({
  ...COUNTRY_PACKS.US!,
  code,
  usEqualOpportunity: false,
  idFields: [],
  sensitiveQuestions: [],
  ...more,
});
const packs = {
  ...COUNTRY_PACKS,
  IN: pack('IN', {
    idFields: [{ id: 'pan', labels: { en: ['PAN', 'PAN number'], hi: ['पैन नंबर'] } }],
    sensitiveQuestions: [
      { id: 'religion', labels: { en: ['Religion'] } },
      { id: 'father', labels: { en: ["Father's name"] } },
    ],
  }),
  JP: pack('JP', {
    idFields: [{ id: 'my-number', labels: { ja: ['個人番号'] } }],
    sensitiveQuestions: [{ id: 'domicile', labels: { ja: ['本籍'] } }],
  }),
};

describe('yourselfReason', () => {
  it("hands over every pack's ID numbers, on any country's form", () => {
    for (const country of ['US', 'IN', null]) {
      expect(yourselfReason('Social Security Number', 'en', country)).toBe('id');
      expect(yourselfReason('SSN *', 'en', country)).toBe('id');
      expect(yourselfReason('Tax ID number (optional)', 'en', country)).toBe('id');
      expect(yourselfReason("Driver's license number", 'en', country)).toBe('id');
      expect(yourselfReason('Your PAN number', 'en', country, { packs })).toBe('id');
    }
  });

  it('matches whole words, and anywhere in scripts without spaces', () => {
    expect(yourselfReason('Expansion plans', 'en', 'US', { packs })).toBeNull();
    expect(yourselfReason('Lessons learned', 'en', 'US')).toBeNull();
    expect(yourselfReason('あなたの個人番号を入力', 'ja', 'JP', { packs })).toBe('id');
    expect(yourselfReason('本籍地', 'ja', 'JP', { packs })).toBe('sensitive');
  });

  it("hands over the job country's sensitive questions, and only that country's", () => {
    expect(yourselfReason('Religion', 'en', 'IN', { packs })).toBe('sensitive');
    expect(yourselfReason("Father's name", 'en', 'IN', { packs })).toBe('sensitive');
    expect(yourselfReason('Religion', 'en', 'US', { packs })).toBeNull();
  });

  it('answers US equal-opportunity questions only on US forms; an unknown country is not the US', () => {
    const eeo = commonFields.filter(({ key }) => key && EEO.has(key));
    expect(eeo).toHaveLength(4);
    for (const { label } of eeo) {
      expect(yourselfReason(label, 'en', 'US')).toBeNull();
      expect(yourselfReason(label, 'en', 'IN')).toBe('sensitive');
      expect(yourselfReason(label, 'en', 'GB')).toBe('sensitive');
      expect(yourselfReason(label, 'en', null)).toBe('sensitive');
    }
    // In the form's own language too.
    const spanish = fieldsIn('es').filter(({ key }) => key && EEO.has(key));
    for (const { label } of spanish) expect(yourselfReason(label, 'es', 'MX')).toBe('sensitive');
  });

  it('leaves every other common field to Alex', () => {
    for (const { key, label } of commonFields.filter(({ key }) => !key || !EEO.has(key))) {
      expect(yourselfReason(label, 'en', 'IN', { packs }), `${key}: ${label}`).toBeNull();
      expect(yourselfReason(label, 'en', null), `${key}: ${label}`).toBeNull();
    }
  });
});

describe('a yes or no question is no ID number', () => {
  it('leaves license yes or no questions to Alex, in the form language or English', () => {
    const label = "Do you have a valid driver's license?";
    expect(yourselfReason(label, 'en', 'US')).toBeNull();
    expect(
      yourselfReason("Driver's license number", 'en', 'US', {
        field: { type: 'radio', options: ['Yes', 'No'] },
      }),
    ).toBeNull();
    expect(
      yourselfReason('Your PAN number', 'es', 'IN', {
        packs,
        field: { type: 'select', options: ['Sí', 'No'] },
      }),
    ).toBeNull();
    // Any other choice is still an ID question.
    expect(
      yourselfReason('Your PAN number', 'en', 'IN', {
        packs,
        field: { type: 'select', options: ['Yes', 'No', 'ABCDE1234F'] },
      }),
    ).toBe('id');
    expect(yourselfReason("Driver's license number", 'en', 'US', { field: { type: 'text' } })).toBe(
      'id',
    );
    expect(yourselfReason('DL number', 'en', 'US')).toBe('id');
    expect(yourselfReason('License number', 'en', 'US')).toBe('id');
  });
});

describe('isIdLabel', () => {
  it("finds every pack's ID labels in a question", () => {
    expect(isIdLabel("What is your driver's license number?")).toBe(true);
    expect(isIdLabel('ITIN')).toBe(true);
    expect(isIdLabel("Do you have a valid driver's license?")).toBe(false);
    expect(isIdLabel('Email')).toBe(false);
  });
});

describe('a question asked in kana', () => {
  it('is still the question under the kana marker', () => {
    expect(yourselfReason('性別（カナ）', 'ja', 'JP')).toBe('sensitive');
    expect(yourselfReason('性別（フリガナ）', 'ja', null)).toBe('sensitive');
  });
});

describe('labelLanguage', () => {
  it("reads a label in the job country's script in that form language", () => {
    expect(labelLanguage('姓', 'en', 'JP')).toBe('ja');
    expect(labelLanguage('建物名・部屋番号', 'en', 'JP')).toBe('ja');
    expect(labelLanguage('आधार संख्या', 'en', 'IN')).toBe('hi');
  });

  it("keeps the posting's language for Latin labels, its own script and other countries", () => {
    expect(labelLanguage('Email', 'en', 'JP')).toBe('en');
    expect(labelLanguage('姓', 'ja', 'JP')).toBe('ja');
    expect(labelLanguage('姓', 'en', 'US')).toBe('en');
    expect(labelLanguage('姓', 'en', null)).toBe('en');
  });
});

describe('labelLanguage on a Japanese posting', () => {
  it("reads a Latin label in the job country's Latin form language", () => {
    expect(labelLanguage('Full name', 'ja', 'JP')).toBe('en');
    expect(labelLanguage('Email / メールアドレス', 'ja', 'JP')).toBe('ja');
    expect(labelLanguage('Full name', 'ja', null)).toBe('ja');
  });
});

describe('labelLanguage, two form languages in Latin letters', () => {
  it("reads a label the posting's language doesn't know in the job country's other one", () => {
    // A Brazilian form in Portuguese for a job posted in English.
    expect(labelLanguage('Nome completo', 'en', 'BR')).toBe('pt-BR');
    expect(labelLanguage('Logradouro', 'en', 'BR')).toBe('pt-BR');
    expect(labelLanguage('Pretensão salarial', 'en', 'BR')).toBe('pt-BR');
  });

  it("keeps the posting's language for a label it knows, and outside the job country", () => {
    expect(labelLanguage('E-mail', 'en', 'BR')).toBe('en');
    // An English label on a job posted in Portuguese: Portuguese already reads English labels,
    // so the posting's language stays.
    expect(labelLanguage('Full name', 'pt-BR', 'BR')).toBe('pt-BR');
    expect(labelLanguage('Nome completo', 'en', 'US')).toBe('en');
    expect(labelLanguage('Nome completo', 'en', null)).toBe('en');
    expect(labelLanguage('Favorite color', 'en', 'BR')).toBe('en');
  });

  it('reads a Spanish label on a US job posted in English as Spanish, and fills it from the US answers', () => {
    expect(labelLanguage('Género', 'en', 'US')).toBe('es');
    expect(labelLanguage('Raza/etnia', 'en', 'US')).toBe('es');
    // Known in English and Spanish alike: the posting's language stays.
    expect(labelLanguage('Email', 'en', 'US')).toBe('en');
    expect(labelLanguage('Gender', 'en', 'US')).toBe('en');

    const profile = {
      items: fullProfile,
      bank: () => null,
      language: 'en' as const,
      now: new Date('2026-12-17T12:00:00Z'),
      jobCountry: 'US',
    };
    // Demographic choices stay in English, as on US forms.
    const english = (key: string) => commonFields.find((field) => field.key === key)!;
    for (const [label, key] of [
      ['Género', 'gender'],
      ['Raza/etnia', 'ethnicity'],
    ] as const) {
      const field = { ...english(key), label };
      const result = resolveField(field, profile);
      expect(result, label).toMatchObject({ kind: 'fill', source: { kind: 'personal' } });
      if (result.kind !== 'fill') continue;
      // The same answer as the English label gets.
      const same = resolveField(english(key), profile);
      expect(same.kind === 'fill' && same.value, label).toBe(result.value);
      expect(
        checkFill(
          { field, value: result.value, source: result.source },
          { items: fullProfile, answers: [], jobCountry: 'US', language: 'en' },
        ),
        label,
      ).toEqual({ ok: true });
    }
  });
});

describe('yourselfReason, labels joined by hyphens', () => {
  it('leaves a hyphenated birth date or marital status to the person', () => {
    expect(yourselfReason('Date-of-Birth', 'en', 'JP')).toBe('sensitive');
    expect(yourselfReason('Marital-Status', 'en', 'BR')).toBe('sensitive');
  });
});
