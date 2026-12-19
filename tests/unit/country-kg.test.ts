import { describe, expect, it } from 'vitest';
import { COUNTRY_PACKS, packFor } from '@shared/countries';
import type { LanguageCode } from '@shared/languages';
import type { PersonalItem } from '@shared/personal';
import { labelKey } from '../../src/main/fill/field-labels';
import { resolveField, type FormField, type Profile } from '../../src/main/fill/resolve';
import { yourselfReason } from '../../src/main/fill/yourself';
import { checkFill } from '../../src/main/harness/guards/fill';
import { isNeverKept, removeForbidden } from '../../src/main/harness/guards/private-details';
import { mayKeep } from '../../src/main/personal/draft';
import { commonFields, fullProfile, item } from '../fixtures/forms/common-fields';

const reason = (label: string, language: LanguageCode = 'ru') =>
  yourselfReason(label, language, 'KG');
const removed = (line: string) => removeForbidden(`Keep\n${line}\nAnd this`) === 'Keep\nAnd this';
const never = (answer: string, question = 'Anything', phones: string[] = []) =>
  isNeverKept(question, answer, { phones });

// Every number here is made up to fit the shape; none is a real person's. ПЧЧММГГГГРНННК: a woman
// (1), born 15 March 1990, registration mark 5, serial 012 and a check digit (unknown, any).
const PIN = '11503199050123';

describe('the Kyrgyzstan pack', () => {
  it('is registered, unchecked, with its languages and conventions', () => {
    const pack = packFor('KG')!;
    expect(pack.code).toBe('KG');
    expect(pack.languages).toEqual(['ru']);
    expect(pack.formLanguages).toEqual(['ru', 'en']);
    expect(pack.familyFirstLanguages).toEqual(['ru']);
    expect(pack.nameReading).toBe(false);
    expect(pack.address).toEqual({ splitNumber: true, registered: true });
    expect(pack.usEqualOpportunity).toBe(false);
    expect(pack.resume).toEqual({ photo: 'common', dateOfBirth: 'common', pageSize: 'A4' });
    expect(pack.verified).toBe(false);
    expect(pack.sources.length).toBeGreaterThanOrEqual(6);
  });

  it('lists an ID label for every ID item and a sensitive label for every sensitive item in each form language', () => {
    const pack = packFor('KG')!;
    for (const language of pack.formLanguages)
      for (const { id, labels, exact } of [...pack.idFields, ...pack.sensitiveQuestions])
        expect(
          (labels[language]?.length ?? 0) + (exact?.[language]?.length ?? 0),
          `${id} in ${language}`,
        ).toBeGreaterThan(0);
  });

  it('hands over Kyrgyz ID numbers, on any form', () => {
    for (const label of [
      'ПИН',
      'Персональный идентификационный номер',
      'ПИН (ИНН)',
      'Номер ID-карты',
      'Номер паспорта',
      'Серия и номер паспорта',
    ])
      expect(reason(label), label).toBe('id');
    for (const label of ['Personal identification number', 'ID card number', 'Passport number'])
      expect(reason(label, 'en'), label).toBe('id');
    expect(yourselfReason('ПИН', 'ru', 'US')).toBe('id');
  });

  it('never takes a town or a postal code field for the ПИН', () => {
    for (const label of ['Пинск', 'Почтовый индекс', 'Город'])
      expect(reason(label), label).toBeNull();
    // India's postal code is "PIN code": never an ID.
    expect(yourselfReason('PIN code', 'en', 'IN')).toBeNull();
  });

  it('hands over the sensitive questions of Kyrgyz forms', () => {
    for (const label of [
      'Дата рождения',
      'Место рождения',
      'Пол',
      'Семейное положение',
      'Гражданство',
      'Национальность',
      'Вероисповедание',
      'Судимость',
      'Отношение к воинской обязанности',
      'Фото',
    ])
      expect(reason(label), label).toBe('sensitive');
    for (const label of ['Date of Birth', 'Citizenship', 'Marital Status'])
      expect(reason(label, 'en'), label).toBe('sensitive');
  });

  it('never takes an ordinary field for one of them', () => {
    for (const label of [
      'ФИО',
      'Отчество',
      'Телефон',
      'Электронная почта',
      'Адрес по прописке',
      'Фактический адрес',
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
    for (const label of ['ПИН', 'Номер ID-карты', 'Дата рождения'])
      expect(isNeverKept(label, ''), label).toBe(true);
  });

  it('still answers the US equal-opportunity questions on US forms, with the pack loaded', () => {
    expect(Object.keys(COUNTRY_PACKS)).toContain('KG');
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
const azamat = item('person', {
  firstName: 'Азамат',
  lastName: 'Токтогулов',
  middleName: 'Бакытович',
  country: 'KG',
});
const home = item('address', {
  street: 'ул. Киевская',
  number: '96',
  unit: '5',
  city: 'Бишкек',
  postalCode: '720001',
  country: 'KG',
});
const registered = item('address', {
  street: 'ул. Ленина',
  number: '205',
  unit: '',
  city: 'Ош',
  postalCode: '723500',
  country: 'KG',
  registered: true,
});
function withItems(
  items: PersonalItem[],
  language: LanguageCode = 'ru',
  jobCountry: string | null = 'KG',
): Profile {
  return { items, bank: () => null, language, now: new Date('2026-12-19T12:00:00Z'), jobCountry };
}
const fill = (field: FormField, profile: Profile) => {
  const result = resolveField(field, profile);
  return result.kind === 'fill' ? result.value : result;
};

describe('names on Kyrgyz forms in Russian', () => {
  it('writes ФИО family name, given name and patronymic', () => {
    const profile = withItems([...others, azamat]);
    for (const label of ['ФИО', 'Фамилия, имя, отчество'])
      expect(fill({ label, type: 'text' }, profile), label).toBe('Токтогулов Азамат Бакытович');
    expect(fill({ label: 'Отчество', type: 'text' }, profile)).toBe('Бакытович');
  });

  it('asks Отчество when Your details has none', () => {
    const none = item('person', { firstName: 'Азамат', lastName: 'Токтогулов', country: 'KG' });
    expect(resolveField({ label: 'Отчество', type: 'text' }, withItems([...others, none]))).toEqual(
      { kind: 'ask', key: 'middleName', reason: 'missing' },
    );
  });

  it('keeps the order Your details uses on an English form', () => {
    expect(fill({ label: 'Full name', type: 'text' }, withItems([...others, azamat], 'en'))).toBe(
      'Азамат Бакытович Токтогулов',
    );
  });
});

describe('addresses on Kyrgyz forms', () => {
  const both = withItems([...others, azamat, home, registered]);

  it('fills the address by registration only from the one marked registered', () => {
    for (const label of ['Адрес по прописке', 'Адрес прописки', 'Адрес регистрации']) {
      expect(labelKey(label, 'ru'), label).toBe('registeredAddress');
      const value = fill({ label, type: 'text' }, both);
      expect(value, label).toEqual(expect.stringContaining('Ленина'));
      expect(value, label).not.toEqual(expect.stringContaining('Киевская'));
    }
  });

  it('fills where the person lives from the other address', () => {
    const value = fill({ label: 'Фактический адрес', type: 'text' }, both);
    expect(value).toEqual(expect.stringContaining('Киевская'));
    expect(value).not.toEqual(expect.stringContaining('Ленина'));
  });
});

describe('Kyrgyz labels in text before a model reads it', () => {
  it('takes out the labels', () => {
    for (const line of [`ПИН: ${PIN}`, 'Паспорт: AN1234567', 'Дата рождения: 15.03.1990'])
      expect(removed(line), line).toBe(true);
  });
});

describe('Kyrgyz ID numbers by their shape (Review Focus 4)', () => {
  it('refuses a ПИН with a real birth date, bare or labelled', () => {
    for (const answer of [PIN, `ПИН ${PIN}`, `ПИН: ${PIN}`, `My PIN is ${PIN}`])
      expect(never(answer), answer).toBe(true);
    expect(
      checkFill(
        { field: { label: 'Комментарий', type: 'text' }, value: PIN, source: { kind: 'user' } },
        { items: fullProfile, answers: [], jobCountry: 'KG', language: 'ru' },
      ),
    ).toEqual({ ok: false, reason: 'never_kept' });
  });

  it('never refuses a 14-digit number that is no ПИН', () => {
    // A first digit 7, a 31 February, a registration mark 7. (A window of twelve digits inside
    // a longer run may still pass Aadhaar's or My Number's check, security first: these don't.)
    for (const answer of ['71503199050120', '13102199050121', '11503199170123'])
      expect(never(answer), answer).toBe(false);
  });

  it('refuses an ID card or passport number next to its name', () => {
    for (const answer of ['ID-карта ID1234567', 'Паспорт AN1234567', 'Passport: AC 1234567'])
      expect(never(answer), answer).toBe(true);
  });

  it('never refuses Kyrgyz and Kazakh mobiles', () => {
    for (const answer of ['+996 555 123 456', '+996555123456', '+7 701 234 56 78'])
      for (const question of ['Anything', 'Телефон', 'Phone'])
        expect(never(answer, question), `${answer} ${question}`).toBe(false);
    for (const answer of ['0555 123 456', '0555123456'])
      expect(never(answer, 'Телефон'), answer).toBe(false);
  });

  it('never refuses 6-digit postal codes', () => {
    for (const answer of ['720001', '723500', 'Индекс 720001'])
      for (const question of ['Индекс', 'Почтовый индекс', 'Anything'])
        expect(never(answer, question), `${answer} ${question}`).toBe(false);
  });
});
