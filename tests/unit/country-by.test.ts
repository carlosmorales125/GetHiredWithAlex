import { describe, expect, it } from 'vitest';
import { COUNTRY_PACKS, packFor } from '@shared/countries';
import type { LanguageCode } from '@shared/languages';
import type { PersonalItem } from '@shared/personal';
import { addressLayout } from '@shared/countries/address';
import { labelKey } from '../../src/main/fill/field-labels';
import { resolveField, type FormField, type Profile } from '../../src/main/fill/resolve';
import { yourselfReason } from '../../src/main/fill/yourself';
import { checkFill } from '../../src/main/harness/guards/fill';
import { isNeverKept, removeForbidden } from '../../src/main/harness/guards/private-details';
import { mayKeep } from '../../src/main/personal/draft';
import { commonFields, fullProfile, item } from '../fixtures/forms/common-fields';

const reason = (label: string, language: LanguageCode = 'ru') =>
  yourselfReason(label, language, 'BY');
const removed = (line: string) => removeForbidden(`Keep\n${line}\nAnd this`) === 'Keep\nAnd this';
const never = (answer: string, question = 'Anything', phones: string[] = []) =>
  isNeverKept(question, answer, { phones });

// Every number here is made up to fit the shape; none is a real person's.
const BY_ID = '3010190A001PB1';

describe('the Belarus pack', () => {
  it('is registered, unchecked, with its languages and conventions', () => {
    const pack = packFor('BY')!;
    expect(pack.code).toBe('BY');
    expect(pack.languages).toEqual(['ru']);
    expect(pack.formLanguages).toEqual(['ru', 'en']);
    expect(pack.familyFirstLanguages).toEqual(['ru']);
    expect(pack.nameReading).toBe(false);
    expect(pack.address).toEqual({ splitNumber: true, registered: true });
    expect(pack.usEqualOpportunity).toBe(false);
    expect(pack.resume).toEqual({ photo: 'avoid', dateOfBirth: 'common', pageSize: 'A4' });
    expect(pack.verified).toBe(false);
    expect(pack.sources.length).toBeGreaterThanOrEqual(6);
  });

  it('lists an ID label for every ID item and a sensitive label for every sensitive item in each form language', () => {
    const pack = packFor('BY')!;
    for (const language of pack.formLanguages)
      for (const { id, labels, exact } of [...pack.idFields, ...pack.sensitiveQuestions])
        expect(
          (labels[language]?.length ?? 0) + (exact?.[language]?.length ?? 0),
          `${id} in ${language}`,
        ).toBeGreaterThan(0);
  });

  it('hands over Belarusian ID numbers, on any form', () => {
    for (const label of [
      'Идентификационный номер',
      'Личный номер',
      'Личный (идентификационный) номер',
      'Номер паспорта',
      'Серия и номер паспорта',
      'Паспортные данные',
    ])
      expect(reason(label), label).toBe('id');
    for (const label of ['Personal identification number', 'Personal number', 'Passport number'])
      expect(reason(label, 'en'), label).toBe('id');
    expect(yourselfReason('Личный номер', 'ru', 'US')).toBe('id');
  });

  it('never takes a personal phone for the identification number', () => {
    for (const label of ['Личный номер телефона', 'Номер телефона', 'Мобильный телефон'])
      expect(reason(label), label).toBeNull();
  });

  it('hands over the sensitive questions of Belarusian forms', () => {
    for (const label of [
      'Дата рождения',
      'Место рождения',
      'Пол',
      'Семейное положение',
      'Гражданство',
      'Национальность',
      'Судимость',
      'Отношение к воинской обязанности',
      'Состояние здоровья',
      'Фото',
    ])
      expect(reason(label), label).toBe('sensitive');
    for (const label of ['Date of Birth', 'Citizenship', 'Criminal record'])
      expect(reason(label, 'en'), label).toBe('sensitive');
  });

  it('never takes an ordinary field for one of them', () => {
    for (const label of [
      'ФИО',
      'Отчество',
      'Телефон',
      'Электронная почта',
      'Адрес регистрации',
      'Адрес фактического проживания',
      'Почтовый индекс',
      'Город',
      'Улица',
      'Дом',
      'Квартира',
      'Желаемая зарплата',
    ])
      expect(reason(label), label).toBeNull();
  });

  it('never keeps a sensitive answer, an ID or a date of birth', () => {
    expect(mayKeep('Национальность', 'X')).toBe(false);
    for (const label of ['Идентификационный номер', 'Личный номер', 'Дата рождения'])
      expect(isNeverKept(label, ''), label).toBe(true);
  });

  it('still answers the US equal-opportunity questions on US forms, with the pack loaded', () => {
    expect(Object.keys(COUNTRY_PACKS)).toContain('BY');
    const eeo = commonFields.filter(({ key }) =>
      ['gender', 'ethnicity', 'disability', 'veteran'].includes(key ?? ''),
    );
    for (const field of eeo)
      expect(resolveField(field, withItems(fullProfile, 'en', 'US')).kind, field.label).toBe(
        'fill',
      );
  });
});

const others = fullProfile.filter(({ kind }) => kind !== 'address' && kind !== 'person');
const olga = item('person', {
  firstName: 'Ольга',
  lastName: 'Ковалёва',
  middleName: 'Сергеевна',
  country: 'BY',
});
const home = item('address', {
  street: 'пр. Независимости',
  number: '95',
  unit: '12',
  city: 'Минск',
  region: 'горад Мінск',
  postalCode: '220043',
  country: 'BY',
});
const registered = item('address', {
  street: 'ул. Советская',
  number: '21',
  unit: '3',
  city: 'Гомель',
  region: 'Гомельская вобласць',
  postalCode: '246050',
  country: 'BY',
  registered: true,
});
function withItems(
  items: PersonalItem[],
  language: LanguageCode = 'ru',
  jobCountry: string | null = 'BY',
): Profile {
  return { items, bank: () => null, language, now: new Date('2026-12-19T12:00:00Z'), jobCountry };
}
const fill = (field: FormField, profile: Profile) => {
  const result = resolveField(field, profile);
  return result.kind === 'fill' ? result.value : result;
};

describe('names on Belarusian forms in Russian', () => {
  it('writes ФИО family name, given name and patronymic', () => {
    const profile = withItems([...others, olga]);
    for (const label of ['ФИО', 'Фамилия, имя, отчество'])
      expect(fill({ label, type: 'text' }, profile), label).toBe('Ковалёва Ольга Сергеевна');
    expect(fill({ label: 'Отчество', type: 'text' }, profile)).toBe('Сергеевна');
  });

  it('asks Отчество when Your details has none', () => {
    const none = item('person', { firstName: 'Ольга', lastName: 'Ковалёва', country: 'BY' });
    expect(resolveField({ label: 'Отчество', type: 'text' }, withItems([...others, none]))).toEqual(
      { kind: 'ask', key: 'middleName', reason: 'missing' },
    );
  });

  it('keeps the order Your details uses on an English form', () => {
    expect(fill({ label: 'Full name', type: 'text' }, withItems([...others, olga], 'en'))).toBe(
      'Ольга Сергеевна Ковалёва',
    );
  });
});

describe('addresses on Belarusian forms', () => {
  const both = withItems([...others, olga, home, registered]);

  it('fills the registration address only from the one marked registered', () => {
    for (const label of ['Адрес регистрации', 'Адрес регистрации по месту жительства']) {
      expect(labelKey(label, 'ru'), label).toBe('registeredAddress');
      const value = fill({ label, type: 'text' }, both);
      expect(value, label).toEqual(expect.stringContaining('Советская'));
      expect(value, label).not.toEqual(expect.stringContaining('Независимости'));
    }
  });

  it('fills where the person lives from the other address', () => {
    const value = fill({ label: 'Адрес фактического проживания', type: 'text' }, both);
    expect(value).toEqual(expect.stringContaining('Независимости'));
    expect(value).not.toEqual(expect.stringContaining('Советская'));
  });
});

describe('Belarusian labels in text before a model reads it', () => {
  it('takes out the labels', () => {
    for (const line of [
      `Идентификационный номер: ${BY_ID}`,
      'Паспорт: MP1234567',
      'Дата рождения: 01.01.1990',
    ])
      expect(removed(line), line).toBe(true);
  });
});

describe('Belarusian ID numbers by their shape (Review Focus 4)', () => {
  it('refuses the identification number, bare or labelled, in Latin or Cyrillic letters', () => {
    for (const answer of [
      BY_ID,
      BY_ID.toLowerCase(),
      '3010190А001РВ1',
      `Личный номер ${BY_ID}`,
      `My ID is ${BY_ID}.`,
    ])
      expect(never(answer), answer).toBe(true);
    expect(
      checkFill(
        { field: { label: 'Комментарий', type: 'text' }, value: BY_ID, source: { kind: 'user' } },
        { items: fullProfile, answers: [], jobCountry: 'BY', language: 'ru' },
      ),
    ).toEqual({ ok: false, reason: 'never_kept' });
  });

  it('refuses a passport number next to its name', () => {
    for (const answer of ['Паспорт MP1234567', 'Passport: MP 1234567', 'паспорт: МР1234567'])
      expect(never(answer), answer).toBe(true);
  });

  it('never refuses other codes or a bare passport-like code', () => {
    for (const answer of ['MP1234567', 'Order AB1234567', '3010190A001PB', 'SKU 3010190A001PB12'])
      expect(never(answer), answer).toBe(false);
  });

  it('never refuses Belarusian and Russian mobiles', () => {
    for (const answer of [
      '+375 29 123-45-67',
      '+375291234567',
      '8 029 123-45-67',
      '+7 912 345-67-89',
      '8 912 345 67 89',
      '89123456789',
    ])
      for (const question of ['Anything', 'Телефон', 'Мобильный телефон', 'Phone'])
        expect(never(answer, question), `${answer} ${question}`).toBe(false);
  });

  it('never refuses 6-digit postal codes', () => {
    for (const answer of ['220043', '246050', 'Индекс 220043'])
      for (const question of ['Индекс', 'Почтовый индекс', 'Anything'])
        expect(never(answer, question), `${answer} ${question}`).toBe(false);
  });
});

describe('the region on Belarusian forms', () => {
  const minsk = item('address', {
    street: 'ул. Советская',
    number: '21',
    city: 'Гомель',
    region: 'Гомельская вобласць',
    postalCode: '246050',
    country: 'BY',
  });
  const profile = withItems([...others, olga, minsk]);

  it('fills the region with its Russian name on a Russian form', () => {
    for (const label of ['Область', 'Регион'])
      expect(fill({ label, type: 'text' }, profile), label).toBe('Гомельская область');
    expect(
      fill(
        { label: 'Область', type: 'select', options: ['Брестская область', 'Гомельская область'] },
        profile,
      ),
    ).toBe('Гомельская область');
    expect(
      fill(
        { label: 'Область', type: 'text' },
        withItems([...others, olga, item('address', { ...minsk.data, region: 'горад Мінск' })]),
      ),
    ).toBe('город Минск');
  });

  it('passes the fill guard with the Russian name', () => {
    const field = { label: 'Область', type: 'text' } as const;
    const result = resolveField(field, profile);
    expect(result.kind).toBe('fill');
    if (result.kind === 'fill')
      expect(
        checkFill(
          { field, value: result.value, source: result.source },
          { items: [...others, olga, minsk], answers: [], jobCountry: 'BY', language: 'ru' },
        ),
      ).toEqual({ ok: true });
  });

  it('keeps the region as saved on an English form', () => {
    expect(fill({ label: 'Region', type: 'text' }, withItems([...others, olga, minsk], 'en'))).toBe(
      'Гомельская вобласць',
    );
  });

  it('offers the Russian name in Your details’ region list too', () => {
    const gomel = addressLayout('BY').regions.find(({ key }) => key === 'Гомельская вобласць');
    expect(gomel?.names).toContain('Гомельская область');
  });
});
