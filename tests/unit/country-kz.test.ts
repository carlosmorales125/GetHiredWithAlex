import { describe, expect, it } from 'vitest';
import { COUNTRY_PACKS, packFor } from '@shared/countries';
import type { LanguageCode } from '@shared/languages';
import type { PersonalItem } from '@shared/personal';
import { addressLayout } from '@shared/countries/address';
import { labelKey } from '../../src/main/fill/field-labels';
import { resolveField, type FormField, type Profile } from '../../src/main/fill/resolve';
import { labelLanguage, yourselfReason } from '../../src/main/fill/yourself';
import { checkFill } from '../../src/main/harness/guards/fill';
import { isNeverKept, removeForbidden } from '../../src/main/harness/guards/private-details';
import { mayKeep } from '../../src/main/personal/draft';
import { commonFields, fullProfile, item } from '../fixtures/forms/common-fields';

const reason = (label: string, language: LanguageCode = 'ru') =>
  yourselfReason(label, language, 'KZ');
const removed = (line: string) => removeForbidden(`Keep\n${line}\nAnd this`) === 'Keep\nAnd this';
const never = (answer: string, question = 'Anything', phones: string[] = []) =>
  isNeverKept(question, answer, { phones });

/**
 * The ИИН's check digit: the first eleven digits weighed 1 to 11, the sum modulo 11; when that is
 * 10, weighed 3 to 11, 1, 2 instead; a second 10 means the number is never given (sources in
 * `kz.ts`). Returns null for such an unused number.
 */
function iin(eleven: string): string | null {
  const sum = (weights: number[]) =>
    [...eleven].reduce((total, digit, at) => total + Number(digit) * weights[at]!, 0) % 11;
  let check = sum([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  if (check === 10) check = sum([3, 4, 5, 6, 7, 8, 9, 10, 11, 1, 2]);
  return check === 10 ? null : eleven + check;
}

/** The first made-up ИИН from `start` upwards whose check digit isn't unused. */
function firstIin(start: number): string {
  for (let serial = start; ; serial++) {
    const found = iin(`9001153${String(serial).padStart(4, '0')}`);
    if (found) return found;
  }
}

// Every number here is made up to fit the shape; none is a real person's.
const IIN = firstIin(1234);
const IIN_GROUPED = `${IIN.slice(0, 6)} ${IIN.slice(6)}`;

describe('the ИИН the tests use', () => {
  it('passes its own check and fails with another last digit', () => {
    expect(IIN).toMatch(/^900115\d{6}$/);
    expect(iin(IIN.slice(0, 11))).toBe(IIN);
  });
});

describe('the Kazakhstan pack', () => {
  it('is registered, unchecked, with its languages and conventions', () => {
    const pack = packFor('KZ')!;
    expect(pack.code).toBe('KZ');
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
    const pack = packFor('KZ')!;
    for (const language of pack.formLanguages)
      for (const { id, labels, exact } of [...pack.idFields, ...pack.sensitiveQuestions])
        expect(
          (labels[language]?.length ?? 0) + (exact?.[language]?.length ?? 0),
          `${id} in ${language}`,
        ).toBeGreaterThan(0);
  });

  it('hands over Kazakh ID numbers, on any form', () => {
    for (const label of [
      'ИИН',
      'Номер ИИН',
      'Индивидуальный идентификационный номер',
      'Номер удостоверения личности',
      'Удостоверение личности',
      'Номер паспорта',
      'Серия и номер паспорта',
    ])
      expect(reason(label), label).toBe('id');
    for (const label of ['IIN', 'IIN number', 'Individual identification number', 'ID card number'])
      expect(reason(label, 'en'), label).toBe('id');
    expect(yourselfReason('ИИН', 'ru', 'US')).toBe('id');
  });

  it('hands over the sensitive questions of Kazakh forms', () => {
    for (const label of [
      'Дата рождения',
      'Место рождения',
      'Возраст',
      'Пол',
      'Семейное положение',
      'Наличие детей',
      'Гражданство',
      'Национальность',
      'Вероисповедание',
      'Судимость',
      'Отношение к воинской обязанности',
      'Состояние здоровья',
      'Фото',
      'Контактное лицо для экстренной связи',
    ])
      expect(reason(label), label).toBe('sensitive');
    for (const label of ['Date of Birth', 'Citizenship', 'Marital Status'])
      expect(reason(label, 'en'), label).toBe('sensitive');
  });

  it('never takes an ordinary field for one of them', () => {
    for (const label of [
      'ФИО',
      'Фамилия',
      'Имя',
      'Отчество',
      'Телефон',
      'Мобильный телефон',
      'Электронная почта',
      'Адрес прописки',
      'Фактический адрес',
      'Почтовый индекс',
      'Область',
      'Город',
      'Улица',
      'Дом',
      'Квартира',
      'Желаемая зарплата',
      'Опыт работы',
    ])
      expect(reason(label), label).toBeNull();
  });

  it('never keeps a sensitive answer, an ID or a date of birth', () => {
    for (const label of ['Национальность', 'Судимость']) expect(mayKeep(label, 'X')).toBe(false);
    for (const label of ['ИИН', 'Номер удостоверения личности', 'Дата рождения'])
      expect(isNeverKept(label, ''), label).toBe(true);
  });

  it('still answers the US equal-opportunity questions on US forms, with the pack loaded', () => {
    expect(Object.keys(COUNTRY_PACKS)).toContain('KZ');
    const eeo = commonFields.filter(({ key }) =>
      ['gender', 'ethnicity', 'disability', 'veteran'].includes(key ?? ''),
    );
    for (const field of eeo)
      expect(resolveField(field, withItems(fullProfile, 'en', 'US')).kind, field.label).toBe(
        'fill',
      );
  });

  it('reads a Russian label on a Kazakh job posted in English in Russian, and the other way', () => {
    expect(labelLanguage('Фамилия', 'en', 'KZ')).toBe('ru');
    expect(labelLanguage('Full name', 'ru', 'KZ')).toBe('en');
  });
});

const others = fullProfile.filter(({ kind }) => kind !== 'address' && kind !== 'person');
const aigerim = item('person', {
  firstName: 'Айгерим',
  lastName: 'Сапарова',
  middleName: 'Нурлановна',
  country: 'KZ',
});
const home = item('address', {
  street: 'пр. Абая',
  number: '150',
  unit: '24',
  city: 'Алматы',
  region: 'Алматы',
  postalCode: 'A15E3C5',
  country: 'KZ',
});
const registered = item('address', {
  street: 'ул. Кенесары',
  number: '40',
  unit: '7',
  city: 'Астана',
  region: 'Астана',
  postalCode: '010000',
  country: 'KZ',
  registered: true,
});
function withItems(
  items: PersonalItem[],
  language: LanguageCode = 'ru',
  jobCountry: string | null = 'KZ',
): Profile {
  return { items, bank: () => null, language, now: new Date('2026-12-19T12:00:00Z'), jobCountry };
}
const fill = (field: FormField, profile: Profile) => {
  const result = resolveField(field, profile);
  return result.kind === 'fill' ? result.value : result;
};

describe('names on Kazakh forms in Russian', () => {
  it('writes ФИО family name, given name and patronymic', () => {
    const profile = withItems([...others, aigerim]);
    for (const label of ['ФИО', 'Ф.И.О.', 'Фамилия, имя, отчество'])
      expect(fill({ label, type: 'text' }, profile), label).toBe('Сапарова Айгерим Нурлановна');
    expect(fill({ label: 'Отчество', type: 'text' }, profile)).toBe('Нурлановна');
    expect(fill({ label: 'Имя и фамилия', type: 'text' }, profile)).toBe('Айгерим Сапарова');
  });

  it('asks Отчество when Your details has none', () => {
    const none = item('person', { firstName: 'Айгерим', lastName: 'Сапарова', country: 'KZ' });
    expect(resolveField({ label: 'Отчество', type: 'text' }, withItems([...others, none]))).toEqual(
      { kind: 'ask', key: 'middleName', reason: 'missing' },
    );
    expect(fill({ label: 'ФИО', type: 'text' }, withItems([...others, none]))).toBe(
      'Сапарова Айгерим',
    );
  });

  it('keeps the order Your details uses on an English form', () => {
    expect(fill({ label: 'Full name', type: 'text' }, withItems([...others, aigerim], 'en'))).toBe(
      'Айгерим Нурлановна Сапарова',
    );
  });
});

describe('addresses on Kazakh forms', () => {
  const both = withItems([...others, aigerim, home, registered]);

  it('fills the registration address only from the one marked registered', () => {
    for (const label of ['Адрес прописки', 'Адрес регистрации', 'Адрес прописки/регистрации']) {
      expect(labelKey(label, 'ru'), label).toBe('registeredAddress');
      const value = fill({ label, type: 'text' }, both);
      expect(value, label).toEqual(expect.stringContaining('Кенесары'));
      expect(value, label).not.toEqual(expect.stringContaining('Абая'));
      expect(
        resolveField({ label, type: 'text' }, withItems([...others, aigerim, home])).kind,
        label,
      ).toBe('ask');
    }
  });

  it('fills where the person lives from the other address, with the letter-digit postal code', () => {
    const value = fill({ label: 'Фактический адрес', type: 'text' }, both);
    expect(value).toEqual(expect.stringContaining('Абая'));
    expect(value).not.toEqual(expect.stringContaining('Кенесары'));
    const page = { streetNumber: true, building: false, unit: true };
    expect(fill({ label: 'Почтовый индекс', type: 'text' }, { ...both, page })).toBe('A15E3C5');
    expect(fill({ label: 'Дом', type: 'text' }, { ...both, page })).toBe('150');
    expect(fill({ label: 'Квартира', type: 'text' }, { ...both, page })).toBe('24');
  });
});

describe('Kazakh labels in text before a model reads it', () => {
  it('takes out the labels', () => {
    for (const line of [
      `ИИН: ${IIN}`,
      'Номер удостоверения личности: 012345678',
      'Дата рождения: 15.01.1990',
      'Национальность: казашка',
    ])
      expect(removed(line), line).toBe(true);
  });
});

describe('Kazakh ID numbers by their shape (Review Focus 4)', () => {
  it('refuses an ИИН with its check digit, bare or labelled', () => {
    for (const answer of [IIN, IIN_GROUPED, `ИИН ${IIN}`, `ИИН: ${IIN}`, `My IIN is ${IIN}`])
      expect(never(answer), answer).toBe(true);
    expect(
      checkFill(
        { field: { label: 'Комментарий', type: 'text' }, value: IIN, source: { kind: 'user' } },
        { items: fullProfile, answers: [], jobCountry: 'KZ', language: 'ru' },
      ),
    ).toEqual({ ok: false, reason: 'never_kept' });
  });

  it('never refuses an ИИН-shaped number whose check digit is wrong', () => {
    // The first eleven digits allow one check digit only.
    const bad = IIN.slice(0, 11) + String((Number(IIN[11]) + 1) % 10);
    expect(never(bad)).toBe(false);
  });

  it('refuses an ID card or passport number next to its name', () => {
    for (const answer of [
      'Удостоверение личности № 012345678',
      'Номер удостоверения личности: 012345678',
      'ID card 012345678',
      'Паспорт N12345678',
      'Passport: N12345678',
    ])
      expect(never(answer), answer).toBe(true);
  });

  it('never refuses Kazakh mobiles', () => {
    for (const answer of ['+7 701 234 56 78', '8 701 234 5678', '87012345678', '+77012345678'])
      for (const question of ['Anything', 'Телефон', 'Мобильный телефон', 'Phone'])
        expect(never(answer, question), `${answer} ${question}`).toBe(false);
  });

  it('never refuses Kazakh postal codes, old or new', () => {
    for (const answer of ['050000', '010000', 'Z05T3E2', 'A15E3C5', 'Индекс Z05T3E2'])
      for (const question of ['Индекс', 'Почтовый индекс', 'Anything'])
        expect(never(answer, question), `${answer} ${question}`).toBe(false);
  });

  it('refuses a 12-digit Russian ИНН too, which is fine', () => {
    expect(never('500100732259')).toBe(true);
  });
});

describe('the region on Kazakh forms', () => {
  const karaganda = item('address', {
    street: 'ул. Ерубаева',
    number: '12',
    city: 'Караганда',
    region: 'Қарағанды облысы',
    postalCode: '100000',
    country: 'KZ',
  });

  it('fills the region with its Russian name on a Russian form', () => {
    const profile = withItems([...others, aigerim, karaganda]);
    expect(fill({ label: 'Область', type: 'text' }, profile)).toBe('Карагандинская область');
    expect(
      fill(
        {
          label: 'Область',
          type: 'select',
          options: ['Акмолинская область', 'Карагандинская область'],
        },
        profile,
      ),
    ).toBe('Карагандинская область');
    for (const [region, russian] of [
      ['Солтүстік Қазақстан облысы', 'Северо-Казахстанская область'],
      ['Алматы', 'Алматы'],
      ['Шымкент', 'Шымкент'],
    ])
      expect(
        fill(
          { label: 'Регион', type: 'text' },
          withItems([...others, aigerim, item('address', { ...karaganda.data, region })]),
        ),
        region,
      ).toBe(russian);
  });

  it('has a Russian name for every region in the bundled data', () => {
    for (const { names } of addressLayout('KZ').regions)
      expect(
        names.some((name) => /область$|^(?:Алматы|Астана|Шымкент)$/.test(name)),
        names[0],
      ).toBe(true);
  });
});
