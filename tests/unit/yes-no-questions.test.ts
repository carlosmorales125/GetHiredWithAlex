import { describe, expect, it } from 'vitest';
import type { FormLanguage } from '@shared/languages';
import { YES_NO } from '../../src/main/fill/field-labels';
import { resolveField } from '../../src/main/fill/resolve';
import { fullProfile } from '../fixtures/forms/common-fields';

const now = new Date('2026-12-15T12:00:00Z');
const answer = (label: string, language: FormLanguage, jobCountry: string | null) => {
  const { yes, no } = YES_NO[language];
  const field = {
    ref: 'e1',
    label,
    type: 'radio' as const,
    required: true,
    options: [yes[0]!, no[0]!],
  };
  return resolveField(field, {
    items: fullProfile,
    bank: () => null,
    language,
    now,
    jobCountry,
  }).kind;
};

/** Plain questions on the age, which the age saved answers. */
const PLAIN: [FormLanguage, string][] = [
  ['en', 'Are you at least 18 years of age?'],
  ['en', 'Are you over 18?'],
  ['en', 'Are you 18 years of age or older? *'],
  ['en', 'Please confirm that you are over 18 years old'],
  ['es', '¿Eres mayor de edad?'],
  ['es', '¿Tiene más de 18 años?'],
  ['fr', 'Avez-vous plus de 18 ans ?'],
  ['fr', 'Êtes-vous majeur(e) ?'],
  ['de', 'Sind Sie mindestens 18 Jahre alt?'],
  ['de', 'Sind Sie volljährig?'],
  ['pt-BR', 'Você tem mais de 18 anos?'],
  ['pt-PT', 'É maior de idade?'],
  ['id', 'Apakah Anda berusia minimal 18 tahun?'],
  ['vi', 'Bạn có đủ 18 tuổi không?'],
  ['ru', 'Вам есть 18 лет?'],
  ['ar', 'هل عمرك 18 سنة أو أكثر؟'],
  ['hi', 'क्या आपकी आयु 18 वर्ष या उससे अधिक है?'],
  ['ja', 'あなたは18歳以上ですか？'],
  ['zh-Hans', '您是否年满18岁？'],
  ['nl', 'Ben je 18 jaar of ouder?'],
];
/** Questions that ask something else too, or the opposite. */
const MORE: [FormLanguage, string][] = [
  ['en', 'Are you a US citizen and over 18?'],
  ['en', 'Are you Lebanese and over 18?'],
  ['en', 'Are you over 18 and able to work nights?'],
  ['en', 'Are you at least 18 years old and free of convictions?'],
  ['en', 'Are you under 18 years old?'],
  ['en', 'Are you over 18 and do you have a valid driving licence?'],
  ['en', 'Are you at least 18 years old, or 21 to serve alcohol?'],
  ['es', '¿Eres mayor de edad y tienes carné de conducir?'],
  ['fr', 'Avez-vous plus de 18 ans et êtes-vous disponible le week-end ?'],
  ['de', 'Sind Sie volljährig und vorbestraft?'],
  ['pt-BR', 'Você tem mais de 18 anos e disponibilidade para viajar?'],
  ['ru', 'Вам есть 18 лет и есть водительские права?'],
  ['ar', 'هل أنت مواطن وعمرك 18 سنة أو أكثر؟'],
  ['ja', '18歳以上で運転免許をお持ちですか？'],
  ['zh-Hans', '您是否年满18岁并持有驾照？'],
];

describe('a question on being 18 or older', () => {
  it.each(PLAIN)('is answered from Your details (%s): %s', (language, label) => {
    expect(answer(label, language, 'US')).toBe('fill');
  });
  it.each(MORE)('is never answered when it asks more (%s): %s', (language, label) => {
    for (const country of ['US', 'GB', 'LB', 'IN', null])
      expect(answer(label, language, country), String(country)).not.toBe('fill');
  });
});

/** Work permission, sponsorship and relocating: `fullProfile` saves an answer to each. */
describe('the other yes or no answers kept in Your details', () => {
  it.each([
    'Are you legally authorized to work in the United States?',
    'Are you legally authorized to work in the United States for any employer?',
    'Are you legally authorized to work in the country in which this job is located? *',
    'Are you authorized to work in the US?',
    'Will you now or in the future require sponsorship?',
    'Will you now, or in the future, require sponsorship for employment visa status (e.g., H-1B visa status)?',
    'Do you now or will you in the future require visa sponsorship to continue working in the United States?',
    'Do you require visa sponsorship?',
    'Are you willing to relocate?',
    'Are you open to relocation for this role?',
    'Are you willing to relocate to Austin, TX?',
    'Would you be willing to relocate if required?',
  ])('are given to the plain question: %s', (label) => {
    expect(answer(label, 'en', 'US')).toBe('fill');
  });
  it.each([
    'Are you not authorized to work in the United States?',
    'Are you authorized to work in the United States without a visa?',
    'Are you authorized to work in the United States without sponsorship?',
    'Are you legally authorized to work in the United States and over 21?',
    'Are you a US citizen authorized to work in the United States?',
    'Are you authorized to work in the United States and do you have a clean record?',
    'Can you work without sponsorship?',
    'Do you require sponsorship or have a disability?',
    'Do you not require sponsorship?',
    'Are you unwilling to relocate?',
    'Are you willing to relocate and travel 50% of the time?',
    'Are you willing to relocate at your own expense?',
    'Would you need help to relocate?',
    'Are you married and willing to relocate?',
    'Have you ever had to relocate for work?',
  ])('are never given to one that asks more, or the opposite: %s', (label) => {
    for (const country of ['US', 'GB', 'CA', 'IN', null])
      expect(answer(label, 'en', country), String(country)).not.toBe('fill');
  });
  it.each([
    ['es', '¿Estás dispuesto a trasladarte y a viajar?'],
    ['es', '¿Está autorizado para trabajar en los Estados Unidos sin visa?'],
    ['fr', 'Êtes-vous autorisé à travailler aux États-Unis sans visa ?'],
    ['de', 'Dürfen Sie in den USA ohne Visum arbeiten?'],
  ] as const)('are never given to such a question in %s: %s', (language, label) => {
    expect(answer(label, language, 'US')).not.toBe('fill');
  });
});

describe('what a review found', () => {
  it.each([
    ['es', '¿Tiene menos de 18 años?'],
    ['es', '¿No tiene 18 años?'],
    ['fr', 'Avez-vous moins de 18 ans ?'],
    ['pt-BR', 'Você tem menos de 18 anos?'],
    ['pt-PT', 'Não tem 18 anos?'],
    ['ru', 'Вам менее 18 лет?'],
    ['ru', 'Вам нет 18 лет?'],
    ['de', 'Sind Sie unter 18 Jahre alt?'],
    ['de', 'Sind Sie nicht volljährig?'],
    ['nl', 'Ben je jonger dan 18 jaar?'],
    ['id', 'Apakah usia Anda kurang dari 18 tahun?'],
    ['vi', 'Bạn chưa đủ 18 tuổi?'],
    ['vi', 'Bạn dưới 18 tuổi?'],
    ['ar', 'هل عمرك أقل من 18 سنة؟'],
    ['hi', 'क्या आपकी आयु 18 वर्ष से कम है?'],
    ['mr', 'तुमचे वय 18 वर्षांपेक्षा कमी आहे का?'],
    ['bn', 'আপনার বয়স কি ১৮ বছরের কম?'],
    ['te', 'మీ వయస్సు 18 సంవత్సరాలు కంటే తక్కువ?'],
    ['ur', 'کیا آپ کی عمر 18 سال سے کم ہے؟'],
    ['ja', '18歳未満ですか？'],
    ['zh-Hans', '您是否未满18岁？'],
  ] as const)('"under 18" is never answered with "over 18" (%s): %s', (language, label) => {
    expect(answer(label, language, 'US')).not.toBe('fill');
    expect(answer(label, language, null)).not.toBe('fill');
  });
  it.each(['de', 'es', 'fr', 'nl', 'pt-BR', 'ru', 'ja', 'ar'] as const)(
    'a question in English is read as English on a form in %s',
    (language) => {
      for (const label of [
        'Are you authorized to work in the United States and over 21?',
        'Are you not authorized to work in the United States?',
        'Are you authorized to work in the United States without a visa?',
        'Are you unwilling to relocate?',
        'Are you willing to relocate or travel?',
        'Are you a citizen and over 18?',
      ])
        expect(answer(label, language, 'US'), label).not.toBe('fill');
    },
  );
  it.each([
    'Are You Authorized To Work In The United States Without Sponsorship?',
    'Are You Legally Authorized to Work in the United States Without A Visa?',
    'Are You Authorized To Work In The United States And Over 21?',
    'Are You Willing To Relocate And Travel?',
    'Are You Willing to Relocate for Work and Travel Often?',
    'ARE YOU AUTHORIZED TO WORK IN THE UNITED STATES WITHOUT SPONSORSHIP?',
    'Are you authorized to work in the United States Without Restriction?',
    'Are you willing to relocate to Austin and Travel?',
  ])('capital letters hide nothing: %s', (label) => {
    for (const country of ['US', 'GB', null])
      expect(answer(label, 'en', country), String(country)).not.toBe('fill');
  });
  it.each([
    'Are You Legally Authorized To Work In The United States?',
    'ARE YOU LEGALLY AUTHORIZED TO WORK IN THE UNITED STATES?',
    'Are You Willing To Relocate?',
    'Will You Now Or In The Future Require Sponsorship?',
  ])('a plain question in capitals still fills: %s', (label) => {
    expect(answer(label, 'en', 'US')).toBe('fill');
  });
});
