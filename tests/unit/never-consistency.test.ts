import { describe, expect, it } from 'vitest';
import type { LanguageCode } from '@shared/languages';
import { resolveField, type FormField } from '../../src/main/fill/resolve';
import { checkFill, type Fill } from '../../src/main/harness/guards/fill';
import { draftDetails, draftRefusal, mayKeep } from '../../src/main/personal/draft';
import { unusableAnswer } from '../../src/main/fill/resolve';
import { namesFamilyMember } from '../../src/main/fill/yourself';
import { fullProfile, item } from '../fixtures/forms/common-fields';

/**
 * One table, read by every layer that decides what Alex never keeps, sends or fills: the planner
 * (`resolveField`), the guard (`checkFill`), "Use and save" (`mayKeep`), drafting (`draftRefusal`)
 * and what a draft may read (`detailOf`, through `draftDetails`). What the planner fills, the
 * guard lets through; what the planner asks, the guard accepts as the person's answer unless the
 * value itself is never kept; what is refused for drafting is refused for keeping and never read.
 */

// Someone whose email and profile link look like a PAN to a careless check.
const email = item('email', { address: 'karan1995s@example.com', primary: true });
const link = item('link', { type: 'linkedin', url: 'https://linkedin.com/in/rohan1998p' });
const items = fullProfile.map((one) =>
  one.kind === 'email'
    ? email
    : one.kind === 'link' && (one.data as { type: string }).type === 'linkedin'
      ? link
      : one,
);
const yesNo = { type: 'radio' as const, options: ['Yes', 'No'] };
const gender = { type: 'select' as const, options: ['Female', 'Male', 'Decline to self-identify'] };

interface Row {
  label: string;
  field?: Omit<FormField, 'label'>;
  language?: LanguageCode;
  jobCountry: string | null;
  /** What the person would answer when asked, or what is checked as a value. */
  value: string;
  plan: 'fill' | 'ask' | 'draft' | 'yourself';
  /** The value may go into the form when the person gives it. */
  valueOk?: boolean;
  /** Refused for drafting, and so for keeping, and never read by a draft. */
  refused: boolean;
}

/** Family members' names: left to the person, refused for keeping and drafting. */
function familyName(language: LanguageCode, jobCountry: string, labels: string[]): Row[] {
  return labels.map((label) => ({
    label,
    language,
    jobCountry,
    value: 'Rahma Siti',
    plan: 'yourself',
    refused: true,
  }));
}

/** Other people's or a company's names: asked, and the person's answer goes in. */
function otherName(language: LanguageCode, jobCountry: string, labels: string[]): Row[] {
  return labels.map((label) => ({
    label,
    language,
    jobCountry,
    value: 'Jane Doe',
    plan: 'ask',
    valueOk: true,
    refused: false,
  }));
}

const rows: Row[] = [
  // Indian-style email and link (I1).
  {
    label: 'Email',
    field: { type: 'email' },
    jobCountry: 'IN',
    value: 'karan1995s@example.com',
    plan: 'fill',
    refused: false,
  },
  {
    label: 'LinkedIn Profile',
    field: { type: 'url' },
    jobCountry: 'IN',
    value: 'https://linkedin.com/in/rohan1998p',
    plan: 'fill',
    refused: false,
  },
  {
    label: 'Email',
    field: { type: 'email' },
    jobCountry: 'US',
    value: 'karan1995s@example.com',
    plan: 'fill',
    refused: false,
  },
  // PAN and Aadhaar values in an ordinary field: asked, but never typed.
  {
    label: 'Notes',
    jobCountry: 'IN',
    value: 'ABCPE1234F',
    plan: 'ask',
    valueOk: false,
    refused: false,
  },
  {
    label: 'Notes',
    jobCountry: 'IN',
    value: '2345 6789 0124',
    plan: 'ask',
    valueOk: false,
    refused: false,
  },
  // ID numbers of Brazil, Japan, Egypt, Indonesia and Vietnam, made up to pass their checks.
  ...[
    ['BR', '384.915.726-19'],
    ['JP', '4827 1905 3615'],
    ['EG', '29503150123456'],
    ['ID', '3201015505980001'],
    ['VN', '079195012345'],
  ].map(([jobCountry, value]) => ({
    label: 'Notes',
    jobCountry: jobCountry!,
    value: value!,
    plan: 'ask' as const,
    valueOk: false,
    refused: false,
  })),
  // Whole-label words of the India pack, on any country's form (I2).
  { label: 'ذات', language: 'ur', jobCountry: null, value: 'x', plan: 'yourself', refused: true },
  { label: 'ذات', language: 'ur', jobCountry: 'PK', value: 'x', plan: 'yourself', refused: true },
  { label: 'ذات', language: 'ur', jobCountry: 'IN', value: 'x', plan: 'yourself', refused: true },
  { label: 'जात', language: 'mr', jobCountry: 'US', value: 'x', plan: 'yourself', refused: true },
  { label: 'కేటగిరీ', language: 'te', jobCountry: null, value: 'x', plan: 'yourself', refused: true },
  // The English "Category" only on India's forms.
  {
    label: 'Category',
    jobCountry: 'US',
    value: 'Engineering',
    plan: 'ask',
    valueOk: true,
    refused: false,
  },
  { label: 'Category', jobCountry: 'IN', value: 'General', plan: 'yourself', refused: false },
  // Sensitive questions in English, Hindi and Urdu.
  { label: 'Religion', jobCountry: 'US', value: 'x', plan: 'yourself', refused: true },
  { label: 'धर्म', language: 'hi', jobCountry: 'IN', value: 'x', plan: 'yourself', refused: true },
  { label: 'مذہب', language: 'ur', jobCountry: null, value: 'x', plan: 'yourself', refused: true },
  { label: "Father's name", jobCountry: 'US', value: 'x', plan: 'yourself', refused: true },
  {
    label: 'Tell us about yourself. What religion are you?',
    field: { type: 'textarea' },
    jobCountry: 'US',
    value: 'x',
    plan: 'yourself',
    refused: true,
  },
  // US equal-opportunity questions: filled on US forms, left to the person elsewhere.
  {
    label: 'Gender',
    field: gender,
    jobCountry: 'US',
    value: 'Decline to self-identify',
    plan: 'fill',
    // Never drafted: a demographic answer comes only from its own part of Your details.
    refused: true,
  },
  {
    label: 'Gender',
    field: gender,
    jobCountry: 'IN',
    value: 'Female',
    plan: 'yourself',
    refused: true,
  },
  {
    label: 'Are you a protected veteran?',
    field: yesNo,
    jobCountry: 'IN',
    value: 'No',
    plan: 'yourself',
    refused: false,
  },
  // ID numbers, in English and US Spanish (I3), and yes or no questions about them (M7).
  { label: 'PAN number', jobCountry: 'IN', value: 'x', plan: 'yourself', refused: true },
  { label: 'Aadhaar number', jobCountry: 'US', value: 'x', plan: 'yourself', refused: true },
  { label: 'Passport number', jobCountry: 'US', value: 'x', plan: 'yourself', refused: true },
  {
    label: 'Número de Seguro Social',
    language: 'es',
    jobCountry: 'US',
    value: '123456789',
    plan: 'yourself',
    refused: true,
  },
  {
    label: 'Do you have a valid passport?',
    field: yesNo,
    jobCountry: 'IN',
    value: 'Yes',
    plan: 'ask',
    valueOk: true,
    refused: true,
  },
  {
    label: 'Do you have a valid passport?',
    field: yesNo,
    jobCountry: 'US',
    value: 'No',
    plan: 'ask',
    valueOk: true,
    refused: true,
  },
  {
    label: 'Do you have a PAN card?',
    field: yesNo,
    jobCountry: 'IN',
    value: 'Yes',
    plan: 'ask',
    valueOk: true,
    refused: true,
  },
  // An ordinary open question.
  {
    label: 'Why do you want to work here?',
    field: { type: 'textarea' },
    jobCountry: 'IN',
    value: 'The work.',
    plan: 'draft',
    refused: false,
  },
  // A family member's name: never the person's own, never kept, never sent to a model.
  ...familyName('ja', 'JP', [
    '父の氏名',
    '父親の氏名',
    '母の氏名',
    '母親の名前',
    '父の名前',
    '保護者氏名',
    '家族の氏名',
    '配偶者の氏名',
  ]),
  ...familyName('pt-BR', 'BR', [
    'Nome do cônjuge',
    'Nome do responsável',
    'Nome do pai',
    'Nome da mãe',
  ]),
  ...familyName('vi', 'VN', ['Họ tên vợ/chồng', 'Tên vợ/chồng', 'Họ tên cha', 'Họ tên mẹ']),
  ...familyName('id', 'ID', [
    'Nama suami/istri',
    'Nama pasangan',
    'Nama wali',
    'Nama ayah',
    'Nama ibu',
  ]),
  ...familyName('ar', 'EG', ['اسم الزوج', 'اسم الزوجة', 'اسم الأب', 'اسم الأم', 'اسم ولي الأمر']),
  ...familyName('arz', 'EG', ['اسم الزوج', 'اسم الزوجة', 'اسم ولي الأمر']),
  ...familyName('en', 'US', [
    "Father's name",
    'Fathers name',
    "Mother's name",
    'Spouse name',
    'Guardian name',
    "Children's names",
  ]),
  ...familyName('en', 'JP', ["Father's name", 'Spouse name', 'Guardian name']),
  // Someone else's name that isn't family: asked, never the person's own.
  ...otherName('en', 'US', [
    'Company name',
    'Reference name',
    "Manager's name",
    'Referrer name',
    'Supervisor name',
    // Someone else's or a company's details, not only names.
    'Supervisor phone',
    'Reference email',
    'Company address',
    "Spouse's phone",
  ]),
  ...otherName('zh-Hans', 'CN', ['公司地址', '证明人电话']),
  ...otherName('pt-BR', 'BR', ['Nome da empresa']),
  ...otherName('ja', 'JP', ['推薦者氏名']),
  ...otherName('id', 'ID', ['Nama perusahaan']),
  // An emergency contact's details are someone else's: left to the person on every form, like a
  // family member's name.
  ...familyName('en', 'US', [
    'Emergency contact name',
    'Emergency contact phone',
    'Emergency phone',
  ]),
  ...familyName('pt-BR', 'BR', ['Nome do contato de emergência']),
  ...familyName('ja', 'JP', ['緊急連絡先氏名']),
  ...familyName('id', 'ID', ['Nama kontak darurat']),
  ...familyName('zh-Hans', 'CN', ['紧急联系人姓名', '紧急联系人电话']),
  ...otherName('vi', 'VN', ['Tên công ty']),
  ...otherName('ar', 'EG', ['اسم الشركة']),
  // The person's own name still fills.
  ...['Full name', 'First name', 'Last name', 'Preferred name'].map((label): Row => ({
    label,
    jobCountry: 'US',
    value: { 'Full name': 'Maya Okafor', 'Last name': 'Okafor' }[label] ?? 'Maya',
    plan: 'fill',
    refused: false,
  })),
];

describe('what is never kept, sent or filled: every layer agrees', () => {
  it.each(rows)('$label on a $jobCountry form', (row) => {
    const field: FormField = { label: row.label, type: 'text', ...row.field };
    const language = row.language ?? 'en';
    const context = { items, answers: [], language, jobCountry: row.jobCountry };
    const check = (fill: Omit<Fill, 'field'>) => checkFill({ field, ...fill }, context);
    const plan = resolveField(field, {
      items,
      bank: () => null,
      language,
      jobCountry: row.jobCountry,
    });
    expect(plan.kind).toBe(row.plan);

    // The planner and the guard.
    if (plan.kind === 'fill') {
      expect(plan.value).toBe(row.value);
      expect(check({ value: plan.value, source: plan.source })).toEqual({ ok: true });
    }
    if (plan.kind === 'ask')
      expect(check({ value: row.value, source: { kind: 'user' } }).ok).toBe(row.valueOk);
    if (plan.kind === 'draft')
      expect(check({ value: row.value, source: { kind: 'draft', reviewed: true } })).toEqual({
        ok: true,
      });
    if (plan.kind === 'yourself') {
      expect(check({ value: row.value, source: { kind: 'user' } }).ok).toBe(false);
      expect(check({ value: row.value, source: { kind: 'draft', reviewed: true } }).ok).toBe(false);
    }

    // Keeping, drafting and what a draft reads.
    // With no country known a question on a spouse may be about the person's own life, so it isn't drafted either.
    const asked = row.label === "Spouse's phone" ? row.jobCountry : null;
    const refused = draftRefusal(row.label, asked) === 'forbidden';
    expect(refused).toBe(row.refused);
    if (refused) {
      expect(mayKeep(row.label, row.value)).toBe(false);
      expect(unusableAnswer(row.label, row.value)).toBe(true);
    }
    if (unusableAnswer(row.label, row.value))
      expect(draftDetails([item('custom', { question: row.label, answer: row.value })])).toEqual(
        [],
      );
  });
});

describe("the person's own email or link is let off only for a PAN", () => {
  it('still refuses an own email that holds a CPF', () => {
    const own = item('email', { address: '38491572619@example.com', primary: true });
    const result = checkFill(
      {
        field: { label: 'Email', type: 'email' },
        value: '38491572619@example.com',
        source: { kind: 'personal', itemIds: [own.id] },
      },
      { items: [own], answers: [], language: 'en', jobCountry: 'BR' },
    );
    expect(result).toEqual({ ok: false, reason: 'never_kept' });
  });
});

describe("someone else's name is never read by a draft", () => {
  it('leaves out saved answers to a reference or emergency contact name', () => {
    const saved = ['Emergency contact name', 'Reference name', '緊急連絡先氏名'].map((question) =>
      item('custom', { question, answer: 'Jane Doe' }),
    );
    expect(draftDetails(saved)).toEqual([]);
  });
});

describe("a family member's name in look-alike forms", () => {
  it.each([
    'ٱسم الزوج',
    'اســم الزوج',
    'إسم الزوجة',
    'Na¹me of father',
    "Father's-name",
    'Ho ten cha',
  ])('reads "%s" as a family member\'s name', (label) => {
    expect(namesFamilyMember(label)).toBe(true);
  });
});
