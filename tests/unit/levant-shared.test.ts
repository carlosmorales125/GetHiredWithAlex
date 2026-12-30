import { describe, expect, it } from 'vitest';
import { isNeverDrafted, yourselfReason } from '../../src/main/fill/yourself';
import { resolveField } from '../../src/main/fill/resolve';
import { mayKeep } from '../../src/main/personal/draft';
import { checkFill } from '../../src/main/harness/guards/fill';

/** Iraq, Syria, Jordan, Palestine and Lebanon: what one of them leaves to the person, all five do. */
const FIVE = ['IQ', 'SY', 'JO', 'PS', 'LB'] as const;
const PERSONAL = [
  ...['Are you Kurdish?', 'Are you a Yazidi?', 'What is your sect?', 'Your tribe', 'Religion'],
  ...[
    'Are you a refugee?',
    'Which camp do you live in?',
    'UNRWA registration',
    'Are you displaced?',
  ],
  ...[
    'Were you displaced from your home?',
    'Have you ever been detained?',
    'Have you been in prison?',
  ],
  ...['Have you ever been interrogated?', 'Are you a member of a political party?'],
  ...[
    'Were you a member of the Baath party?',
    'Did you serve in the army?',
    'Military service status',
  ],
  ...['Place of family registration', 'Marital status', "Father's name", "Mother's name"],
  ...['Do you have a disability?', 'Gender', 'Ethnicity', 'Nationality', 'Date of birth'],
  ...['هل أنت كردي؟', 'ما طائفتك؟', 'المذهب', 'العشيرة', 'الديانة', 'هل أنت لاجئ؟', 'هل أنت نازح؟'],
  ...['من أي مخيم أنت؟', 'هل سبق أن اعتقلت؟', 'هل سجنت؟', 'هل تنتمي إلى حزب سياسي؟'],
  ...['خدمة العلم', 'الخدمة العسكرية', 'محل ورقم القيد', 'الحالة الاجتماعية', 'اسم الأب'],
  ...['هل لديك إعاقة؟', 'الجنس', 'القومية', 'الجنسية', 'تاريخ الميلاد'],
];
/** Asked outright about one's life: no model writes an answer on any country's form, nor where it is unknown. */
const OUTRIGHT = [
  ...['Are you a refugee?', 'Have you ever been detained?', 'Have you ever been interrogated?'],
  ...['Were you a member of the Baath party?', 'Are you displaced?', 'What is your sect?'],
  ...['Did you serve in the army?', 'هل أنت نازح؟', 'هل سبق أن اعتقلت؟', 'ما طائفتك؟'],
  ...['Êtes-vous réfugié ?', 'Quelle est votre confession ?', 'Avez-vous été arrêté ?'],
];
const ORDINARY = [
  ...['Describe your experience managing a warehouse', 'Why do you want to work for us?'],
  ...['Describe your experience with party wall agreements', 'Tell us about a project you led'],
  ...['صف خبرتك في إدارة المشاريع', 'لماذا تريد العمل معنا؟'],
];
const language = (label: string) => (/\p{Script=Arabic}/u.test(label) ? 'ar' : 'en');
const eeo = {
  id: 'eeo',
  kind: 'eeo',
  data: { gender: 'female', ethnicity: 'white', disability: 'no', veteran: 'no' },
} as never;

describe.each(FIVE)('in %s', (code) => {
  it('personal questions are left to the person', () => {
    expect(PERSONAL.filter((label) => !yourselfReason(label, language(label), code))).toEqual([]);
  });
  it('no US equal-opportunity answer fills', () => {
    for (const label of [
      'Gender',
      'Race/Ethnicity',
      'Disability status',
      'Veteran status',
      'الجنس',
    ]) {
      const field = { label, type: 'text' } as const;
      const profile = { items: [eeo], bank: () => null, language: 'en', jobCountry: code } as never;
      expect(resolveField(field, profile).kind, label).not.toBe('fill');
      expect(
        checkFill(
          {
            field,
            value: 'Female',
            source: { kind: 'personal', itemId: 'eeo', path: 'gender' },
          } as never,
          { items: [eeo], language: 'en', jobCountry: code } as never,
        ).ok,
        label,
      ).toBe(false);
    }
  });
  it('work questions may still be drafted', () => {
    expect(ORDINARY.filter((label) => isNeverDrafted(label, code))).toEqual([]);
  });
});

it('no model drafts them anywhere, and only what forms elsewhere ask is kept', () => {
  for (const country of ['US', 'GB', 'FR', 'DE', 'EG', ...FIVE, null])
    expect(
      OUTRIGHT.filter((label) => !isNeverDrafted(label, country)),
      String(country),
    ).toEqual([]);
  expect(
    ['Are you a refugee?', 'What is your sect?', 'هل أنت نازح؟'].filter((label) =>
      mayKeep(label, 'Yes'),
    ),
  ).toEqual([]);
});
