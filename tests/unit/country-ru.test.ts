import { describe, expect, it } from 'vitest';
import { COUNTRY_PACKS, packFor } from '@shared/countries';
import { orderedName } from '@shared/countries/person-name';
import type { LanguageCode } from '@shared/languages';
import type { PersonalItem } from '@shared/personal';
import { asksRegisteredAddress, labelKey } from '../../src/main/fill/field-labels';
import { resolveField, type FormField, type Profile } from '../../src/main/fill/resolve';
import { isSensitiveLabel, yourselfReason } from '../../src/main/fill/yourself';
import { checkFill } from '../../src/main/harness/guards/fill';
import { isNeverKept, removeForbidden } from '../../src/main/harness/guards/private-details';
import { contactFor } from '../../src/main/personal/contact';
import { mayKeep } from '../../src/main/personal/draft';
import { commonFields, fullProfile, item } from '../fixtures/forms/common-fields';

const reason = (label: string, language: LanguageCode = 'ru') =>
  yourselfReason(label, language, 'RU');
const removed = (line: string) => removeForbidden(`Keep\n${line}\nAnd this`) === 'Keep\nAnd this';
const never = (answer: string, question = 'Anything', phones: string[] = []) =>
  isNeverKept(question, answer, { phones });

/**
 * СНИЛС's check number: the first nine digits weighed 9 to 1 from the left, the sum taken modulo
 * 101, and 100 written 00 (sources in `ru.ts`).
 */
function snils(nine: string): string {
  const sum = [...nine].reduce((total, digit, at) => total + Number(digit) * (9 - at), 0);
  const rest = sum % 101;
  return nine + String(rest === 100 ? 0 : rest).padStart(2, '0');
}
/** A personal ИНН's two check digits, each a weighted sum modulo 11, then modulo 10. */
function inn(ten: string): string {
  const check = (digits: string, weights: number[]) =>
    ([...digits].reduce((total, digit, at) => total + Number(digit) * weights[at]!, 0) % 11) % 10;
  const eleven = ten + check(ten, [7, 2, 4, 10, 3, 5, 9, 4, 6, 8]);
  return eleven + check(eleven, [3, 7, 2, 4, 10, 3, 5, 9, 4, 6, 8]);
}

describe('the check numbers the tests use', () => {
  it('match the worked examples quoted on Wikipedia', () => {
    // ru.wikipedia.org, "Контрольное число": СНИЛС 112-233-445 95 and ИНН 500100732259.
    expect(snils('112233445')).toBe('11223344595');
    expect(inn('5001007322')).toBe('500100732259');
  });
});

// Every number here is made up to fit the shape; none is a real person's.
const SNILS = snils('147258369');
const SNILS_GROUPED = `${SNILS.slice(0, 3)}-${SNILS.slice(3, 6)}-${SNILS.slice(6, 9)} ${SNILS.slice(9)}`;
const INN = inn('7713579246');
/** An 11-digit Russian mobile, written bare, whose last two digits pass the СНИЛС check. */
const PHONE_LIKE_SNILS = snils('891234000');

describe('the Russia pack', () => {
  it('is registered, unchecked, with its languages and conventions', () => {
    const pack = packFor('RU')!;
    expect(pack.code).toBe('RU');
    expect(pack.languages).toEqual(['ru']);
    expect(pack.formLanguages).toEqual(['ru', 'en']);
    expect(pack.familyFirstLanguages).toEqual(['ru']);
    expect(pack.nameReading).toBe(false);
    expect(pack.address).toEqual({ splitNumber: true, registered: true, building: true });
    expect(pack.usEqualOpportunity).toBe(false);
    expect(pack.resume).toEqual({ photo: 'common', dateOfBirth: 'common', pageSize: 'A4' });
    expect(pack.verified).toBe(false);
    expect(pack.sources.length).toBeGreaterThanOrEqual(6);
  });

  it('lists an ID label for every ID item and a sensitive label for every sensitive item in each form language', () => {
    const pack = packFor('RU')!;
    for (const language of pack.formLanguages)
      for (const { id, labels, exact } of [...pack.idFields, ...pack.sensitiveQuestions])
        expect(
          (labels[language]?.length ?? 0) + (exact?.[language]?.length ?? 0),
          `${id} in ${language}`,
        ).toBeGreaterThan(0);
  });

  it('hands over Russian ID numbers, on any form', () => {
    for (const label of [
      'Серия и номер паспорта',
      'Паспорт',
      'Паспортные данные',
      'Кем выдан паспорт',
      'Код подразделения',
      'СНИЛС',
      'Номер СНИЛС',
      'ИНН',
      'Полис ОМС',
      'Номер полиса ОМС',
      'Военный билет',
      'Номер военного билета',
      'Номер водительского удостоверения',
    ])
      expect(reason(label), label).toBe('id');
    for (const label of ['Passport series and number', 'SNILS', 'INN', 'OMS policy number'])
      expect(reason(label, 'en'), label).toBe('id');
    expect(yourselfReason('СНИЛС', 'ru', 'US')).toBe('id');
  });

  it('hands over the passport’s date of issue with the passport, in the four packs that leave it to the person', () => {
    const labels: [string, LanguageCode][] = [
      ['Дата выдачи', 'ru'],
      ['Когда выдан', 'ru'],
      ['Дата выдачи паспорта', 'ru'],
      ['Date of issue', 'en'],
      ['Issue date', 'en'],
      ['Passport issue date', 'en'],
    ];
    for (const country of ['RU', 'BY', 'KZ', 'KG'])
      for (const [label, language] of labels) {
        expect(yourselfReason(label, language, country), `${label} (${country})`).toBe('id');
        expect(mayKeep(label, '01.02.2015'), label).toBe(false);
        expect(isNeverKept(label, ''), label).toBe(true);
      }
    // Only as the whole label: a certification's issue date is no passport's.
    expect(reason('Certification issue date', 'en')).toBeNull();
    expect(reason('Дата выдачи диплома')).toBeNull();
    // A resume's "Issue date" line, under a certification, stays for the model to read.
    expect(removed('Issue date: 2020')).toBe(false);
  });

  it('hands over the sensitive questions of Russian forms', () => {
    for (const label of [
      'Дата рождения',
      'Место рождения',
      'Возраст',
      'Пол',
      'Семейное положение',
      'Наличие детей',
      'Состав семьи',
      'Гражданство',
      'Национальность',
      'Вероисповедание',
      'Судимость',
      'Наличие судимости',
      'Отношение к воинской обязанности',
      'Воинская обязанность',
      'Состояние здоровья',
      'Фото',
      'Фотография',
      'Контактное лицо для экстренной связи',
      'Политические взгляды',
    ])
      expect(reason(label), label).toBe('sensitive');
    for (const label of [
      'Date of Birth',
      'Citizenship',
      'Criminal record',
      'Military service status',
      'Marital Status',
    ])
      expect(reason(label, 'en'), label).toBe('sensitive');
  });

  it('never takes an ordinary field for one of them', () => {
    for (const label of [
      'ФИО',
      'Фамилия',
      'Имя',
      'Отчество',
      'Телефон',
      'Электронная почта',
      'Адрес регистрации',
      'Фактический адрес',
      'Индекс',
      'Регион',
      'Город',
      'Улица',
      'Дом',
      'Корпус',
      'Квартира',
      'Желаемая зарплата',
      'Опыт работы',
      'Учебное заведение',
    ])
      expect(reason(label), label).toBeNull();
  });

  it('never keeps a sensitive answer, an ID or a date of birth', () => {
    for (const label of ['Судимость', 'Национальность', 'Отношение к воинской обязанности'])
      expect(mayKeep(label, 'X'), label).toBe(false);
    expect(isNeverKept('СНИЛС', '')).toBe(true);
    expect(isNeverKept('Серия и номер паспорта', '')).toBe(true);
    expect(isNeverKept('Дата рождения', '')).toBe(true);
  });

  it('never fills a sensitive question from Your details', () => {
    for (const label of ['Пол', 'Гражданство', 'Национальность'])
      expect(resolveField({ label, type: 'text' }, { ...withItems(fullProfile) }), label).toEqual({
        kind: 'yourself',
        reason: 'sensitive',
      });
  });

  it('still answers the US equal-opportunity questions on US forms, with the Russia pack loaded', () => {
    expect(Object.keys(COUNTRY_PACKS)).toContain('RU');
    const eeo = commonFields.filter(({ key }) =>
      ['gender', 'ethnicity', 'disability', 'veteran'].includes(key ?? ''),
    );
    expect(eeo).toHaveLength(4);
    for (const field of eeo) {
      const result = resolveField(field, withItems(fullProfile, 'en', 'US'));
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

const others = fullProfile.filter(({ kind }) => kind !== 'address' && kind !== 'person');
const ivan = item('person', {
  firstName: 'Иван',
  lastName: 'Иванов',
  middleName: 'Иванович',
  country: 'RU',
});
const noMiddle = item('person', { firstName: 'Иван', lastName: 'Иванов', country: 'RU' });
const home = item('address', {
  street: 'ул. Тверская',
  number: '7',
  building: 'стр. 2',
  unit: '15',
  city: 'Москва',
  region: 'Москва',
  postalCode: '125009',
  country: 'RU',
});
const registered = item('address', {
  street: 'ул. Ленина',
  number: '12',
  building: 'корп. 3',
  unit: '45',
  city: 'Казань',
  region: 'Республика Татарстан',
  postalCode: '420111',
  country: 'RU',
  registered: true,
});
function withItems(
  items: PersonalItem[],
  language: LanguageCode = 'ru',
  jobCountry: string | null = 'RU',
): Profile {
  return {
    items,
    bank: () => null,
    language,
    now: new Date('2026-12-19T12:00:00Z'),
    jobCountry,
  };
}
const fill = (field: FormField, profile: Profile) => {
  const result = resolveField(field, profile);
  return result.kind === 'fill' ? result.value : result;
};

describe('names on Russian forms (Review Focus 5)', () => {
  it('writes a name-and-surname field in the label’s own order, without the patronymic', () => {
    const profile = withItems([...others, ivan, home]);
    const expected: [string, string][] = [
      ['Имя и фамилия', 'Иван Иванов'],
      ['Имя Фамилия', 'Иван Иванов'],
      ['Фамилия и имя', 'Иванов Иван'],
      ['Фамилия, имя', 'Иванов Иван'],
      ['Фамилия, имя, отчество', 'Иванов Иван Иванович'],
      ['Имя, отчество, фамилия', 'Иван Иванович Иванов'],
    ];
    for (const [label, value] of expected) {
      expect(labelKey(label, 'ru'), label).toBe('fullName');
      expect(fill({ label, type: 'text' }, profile), label).toBe(value);
    }
    // The fill guard finds the same value again.
    const field = { label: 'Имя и фамилия', type: 'text' } as const;
    const result = resolveField(field, profile);
    if (result.kind === 'fill')
      expect(
        checkFill(
          { field, value: result.value, source: result.source },
          { items: [...others, ivan, home], answers: [], jobCountry: 'RU', language: 'ru' },
        ),
      ).toEqual({ ok: true });
  });

  it('writes ФИО family name, given name and patronymic', () => {
    const profile = withItems([...others, ivan, home]);
    for (const label of ['ФИО', 'Ф.И.О.', 'Фамилия, имя, отчество', 'Фамилия Имя Отчество'])
      expect(fill({ label, type: 'text' }, profile), label).toBe('Иванов Иван Иванович');
  });

  it('fills Отчество from the middle name, and asks it when Your details has none', () => {
    expect(fill({ label: 'Отчество', type: 'text' }, withItems([...others, ivan]))).toBe(
      'Иванович',
    );
    expect(
      fill({ label: 'Отчество (при наличии)', type: 'text' }, withItems([...others, ivan])),
    ).toBe('Иванович');
    expect(
      resolveField({ label: 'Отчество', type: 'text' }, withItems([...others, noMiddle])),
    ).toEqual({ kind: 'ask', key: 'middleName', reason: 'missing' });
    // Never made up from the father's given name or anything else.
    expect(fill({ label: 'ФИО', type: 'text' }, withItems([...others, noMiddle]))).toBe(
      'Иванов Иван',
    );
  });

  it('fills a name asked in Latin letters only from a name written so', () => {
    for (const label of ['ФИО латиницей', 'Имя (латиницей)'])
      expect(
        resolveField({ label, type: 'text' }, withItems([...others, ivan])).kind,
        label,
      ).not.toBe('fill');
    const latin = item('person', {
      firstName: 'Ivan',
      lastName: 'Ivanov',
      middleName: 'Ivanovich',
    });
    expect(fill({ label: 'ФИО латиницей', type: 'text' }, withItems([...others, latin]))).toBe(
      'Ivanov Ivan Ivanovich',
    );
  });

  it('fills the family and given name apart', () => {
    const profile = withItems([...others, ivan]);
    expect(fill({ label: 'Фамилия', type: 'text' }, profile)).toBe('Иванов');
    expect(fill({ label: 'Имя', type: 'text' }, profile)).toBe('Иван');
  });

  it('keeps the order Your details uses on an English form', () => {
    for (const country of ['RU', 'US', null]) {
      const profile = withItems([...others, ivan], 'en', country);
      expect(fill({ label: 'Full name', type: 'text' }, profile), String(country)).toBe(
        'Иван Иванович Иванов',
      );
      expect(fill({ label: 'Middle name', type: 'text' }, profile)).toBe('Иванович');
      expect(fill({ label: 'Patronymic', type: 'text' }, profile)).toBe('Иванович');
    }
  });

  it('fills a middle name and a middle initial on US forms', () => {
    const jane = item('person', { firstName: 'Jane', middleName: 'Marie', lastName: 'Doe' });
    const profile = withItems([...others, jane], 'en', 'US');
    expect(fill({ label: 'Middle Name', type: 'text' }, profile)).toBe('Marie');
    for (const label of ['Middle Initial', 'M.I.', 'MI'])
      expect(fill({ label, type: 'text' }, profile), label).toBe('M');
    expect(fill({ label: 'First Name', type: 'text' }, profile)).toBe('Jane');
    expect(fill({ label: 'Full Name', type: 'text' }, profile)).toBe('Jane Marie Doe');
    const noneGiven = withItems(fullProfile, 'en', 'US');
    expect(resolveField({ label: 'Middle Name', type: 'text' }, noneGiven)).toEqual({
      kind: 'ask',
      key: 'middleName',
      reason: 'missing',
    });
    // The filled value is checked again against Your details before it is typed.
    const field = { label: 'Middle Initial', type: 'text' } as const;
    const result = resolveField(field, profile);
    expect(result.kind).toBe('fill');
    if (result.kind === 'fill')
      expect(
        checkFill(
          { field, value: result.value, source: result.source },
          { items: [...others, jane], answers: [], jobCountry: 'US', language: 'en' },
        ),
      ).toEqual({ ok: true });
  });

  it('reads a label listing the patronymic with other parts as the whole name, in its order', () => {
    const ru = withItems([...others, ivan, home]);
    const ruExpected: [string, string][] = [
      ['Имя и отчество', 'Иван Иванович'],
      ['Имя, отчество', 'Иван Иванович'],
      ['Имя Отчество', 'Иван Иванович'],
      ['Фамилия Имя Отчество', 'Иванов Иван Иванович'],
    ];
    for (const [label, value] of ruExpected) {
      expect(labelKey(label, 'ru'), label).toBe('fullName');
      expect(fill({ label, type: 'text' }, ru), label).toBe(value);
    }
    const en = withItems([...others, ivan, home], 'en', 'RU');
    const enExpected: [string, string][] = [
      ['Surname, Name, Patronymic', 'Иванов Иван Иванович'],
      ['Last name, first name, middle name', 'Иванов Иван Иванович'],
      ['First, middle and last name', 'Иван Иванович Иванов'],
      ['First and middle name', 'Иван Иванович'],
      ['First name / Middle name', 'Иван Иванович'],
    ];
    for (const [label, value] of enExpected) {
      expect(labelKey(label, 'en'), label).toBe('fullName');
      expect(fill({ label, type: 'text' }, en), label).toBe(value);
    }
    // Without a middle name, the parts there are, never asked as a missing middle name.
    expect(
      fill(
        { label: 'Surname, Name, Patronymic', type: 'text' },
        withItems([...others, noMiddle], 'en'),
      ),
    ).toBe('Иванов Иван');
    // The middle name alone stays the middle name.
    expect(labelKey('Middle name', 'en')).toBe('middleName');
    expect(labelKey('Отчество', 'ru')).toBe('middleName');
    expect(fill({ label: 'Отчество', type: 'text' }, ru)).toBe('Иванович');
    // A US form: the whole name with the middle name, and the guard finds it again.
    const jane = item('person', { firstName: 'Jane', middleName: 'Marie', lastName: 'Doe' });
    const us = withItems([...others, jane], 'en', 'US');
    expect(fill({ label: 'First, middle and last name', type: 'text' }, us)).toBe('Jane Marie Doe');
    expect(fill({ label: 'First name, middle initial, last name', type: 'text' }, us)).toBe(
      'Jane M Doe',
    );
    const field = { label: 'Last name, first name, middle name', type: 'text' } as const;
    const result = resolveField(field, us);
    expect(result.kind).toBe('fill');
    if (result.kind === 'fill') {
      expect(result.value).toBe('Doe Jane Marie');
      expect(
        checkFill(
          { field, value: result.value, source: result.source },
          { items: [...others, jane], answers: [], jobCountry: 'US', language: 'en' },
        ),
      ).toEqual({ ok: true });
    }
  });

  it('reads a whole-name label that mentions the middle name as the whole name, in the usual order', () => {
    const jane = item('person', { firstName: 'Jane', middleName: 'Marie', lastName: 'Doe' });
    const janeOnly = item('person', { firstName: 'Jane', lastName: 'Doe' });
    const cases: [string, LanguageCode][] = [
      ['Full name (including middle name)', 'en'],
      ['Full legal name (including middle name)', 'en'],
      ['Full name with middle name', 'en'],
      ['Nombre completo (incluido segundo nombre)', 'es'],
      ['Nome completo (com nome do meio)', 'pt-BR'],
    ];
    for (const [label, language] of cases) {
      expect(labelKey(label, language), label).toBe('fullName');
      expect(
        fill({ label, type: 'text' }, withItems([...others, jane], language, 'US')),
        label,
      ).toBe('Jane Marie Doe');
    }
    expect(
      fill(
        { label: 'Full name (including middle name)', type: 'text' },
        withItems([...others, janeOnly], 'en', 'US'),
      ),
    ).toBe('Jane Doe');
    expect(
      fill({ label: 'Полное имя, включая отчество', type: 'text' }, withItems([...others, ivan])),
    ).toBe('Иванов Иван Иванович');
    // Labels that list the parts keep their order, and the middle name alone stays itself.
    const ru = withItems([...others, ivan]);
    expect(fill({ label: 'Фамилия Имя Отчество', type: 'text' }, ru)).toBe('Иванов Иван Иванович');
    expect(fill({ label: 'Имя и отчество', type: 'text' }, ru)).toBe('Иван Иванович');
    expect(
      fill(
        { label: 'Surname, Name, Patronymic', type: 'text' },
        withItems([...others, ivan], 'en'),
      ),
    ).toBe('Иванов Иван Иванович');
    expect(
      fill({ label: 'Middle name', type: 'text' }, withItems([...others, jane], 'en', 'US')),
    ).toBe('Marie');
  });

  it('finds the middle name in every language’s own words', () => {
    expect(labelKey('Отчество', 'ru')).toBe('middleName');
    expect(labelKey('Middle name', 'en')).toBe('middleName');
    expect(labelKey('Segundo nombre', 'es')).toBe('middleName');
    expect(labelKey('Nome do meio', 'pt-BR')).toBe('middleName');
    expect(labelKey('ミドルネーム', 'ja')).toBe('middleName');
  });

  it('never fills a father’s name or patronymic from the person’s own', () => {
    for (const label of ['Имя отца', 'ФИО отца', "Father's middle name"])
      expect(
        resolveField({ label, type: 'text' }, withItems([...others, ivan])).kind,
        label,
      ).not.toBe('fill');
  });

  it('writes the header of a Russian document family name first, with the patronymic', () => {
    const items = [...others, ivan];
    expect(contactFor(items, null, 'ru', { jobCountry: 'RU' }).contact.name).toBe(
      'Иванов Иван Иванович',
    );
    expect(contactFor(items, null, 'en', { jobCountry: 'RU' }).contact.name).toBe('Иван Иванов');
  });

  it('places the patronymic in orderedName', () => {
    expect(orderedName('Иван', 'Иванов', true, 'ru', 'Иванович')).toBe('Иванов Иван Иванович');
    expect(orderedName('Иван', 'Иванов', false, 'en', 'Иванович')).toBe('Иван Иванович Иванов');
    expect(orderedName('An', 'Nguyễn', true, 'vi', 'Văn')).toBe('Nguyễn Văn An');
    expect(orderedName('Иван', 'Иванов', true, 'ru', '')).toBe('Иванов Иван');
  });
});

describe('addresses on Russian forms', () => {
  const both = withItems([...others, ivan, home, registered]);

  it('fills the registration address only from the one marked registered', () => {
    for (const label of ['Адрес регистрации', 'Адрес по прописке', 'Адрес прописки']) {
      expect(labelKey(label, 'ru'), label).toBe('registeredAddress');
      const value = fill({ label, type: 'text' }, both);
      expect(value, label).toEqual(expect.stringContaining('Ленина'));
      expect(value, label).not.toEqual(expect.stringContaining('Тверская'));
      expect(
        resolveField({ label, type: 'text' }, withItems([...others, ivan, home])).kind,
        label,
      ).toBe('ask');
    }
  });

  it('fills where the person lives from the address not marked registered', () => {
    for (const label of [
      'Фактический адрес',
      'Адрес проживания',
      'Адрес фактического проживания',
    ]) {
      expect(asksRegisteredAddress(label, 'ru'), label).toBe(false);
      const value = fill({ label, type: 'text' }, both);
      expect(value, label).toEqual(expect.stringContaining('Тверская'));
      expect(value, label).not.toEqual(expect.stringContaining('Ленина'));
    }
  });

  it('fills each part of the address in its own field', () => {
    const parts: [string, string][] = [
      ['Индекс', '125009'],
      ['Почтовый индекс', '125009'],
      ['Регион', 'Москва'],
      ['Область', 'Москва'],
      ['Регион/область', 'Москва'],
      ['Город', 'Москва'],
      ['Улица', 'ул. Тверская'],
      ['Дом', '7'],
      ['Корпус', 'стр. 2'],
      ['Строение', 'стр. 2'],
      ['Корпус/строение', 'стр. 2'],
      ['Квартира', '15'],
    ];
    // A page that asks for every part apart, as Russian forms do.
    const page = { streetNumber: true, building: true, unit: true };
    for (const [label, value] of parts)
      expect(fill({ label, type: 'text' }, { ...both, page }), label).toBe(value);
  });

  it('writes the building with the house number on a page without a field for it', () => {
    const page = { streetNumber: true, building: false, unit: true };
    expect(fill({ label: 'Дом', type: 'text' }, { ...both, page })).toBe('7, стр. 2');
    // A bare building number is named, so "12, 3" is never ambiguous.
    const bare = item('address', { ...registered.data, building: '3', registered: false });
    const bareProfile = { ...withItems([...others, ivan, bare]), page };
    expect(fill({ label: 'Дом', type: 'text' }, bareProfile)).toBe('12, корп. 3');
    expect(fill({ label: 'Адрес проживания', type: 'text' }, withItems([...others, bare]))).toEqual(
      expect.stringContaining('12, корп. 3'),
    );
    // On an English form it is written as typed.
    expect(
      fill({ label: 'Address', type: 'text' }, withItems([...others, bare], 'en', 'RU')),
    ).toEqual(expect.stringContaining('12, 3'));
  });

  it('fills the parts of the registration address from the one marked registered', () => {
    expect(fill({ label: 'Индекс по прописке', type: 'text' }, both)).toBe('420111');
    expect(fill({ label: 'Город регистрации', type: 'text' }, both)).toBe('Казань');
  });

  it('reads other wordings of the registration address, in English and Russian', () => {
    const en = withItems([...others, ivan, home, registered], 'en', 'RU');
    expect(fill({ label: 'City of registration', type: 'text' }, en)).toBe('Казань');
    expect(fill({ label: 'Street (registration)', type: 'text' }, en)).toEqual(
      expect.stringContaining('Ленина'),
    );
    for (const [label, profile] of [
      ['Address as per passport', en],
      ['Registration address', en],
      ['Адрес (как в паспорте)', both],
      ['Адрес по паспорту', both],
    ] as const) {
      const value = fill({ label, type: 'text' }, profile);
      expect(value, label).toEqual(expect.stringContaining('Ленина'));
      expect(value, label).not.toEqual(expect.stringContaining('Тверская'));
    }
    // US forms are unchanged: these are the home address there.
    const us = withItems([...others, ivan, home, registered], 'en', 'US');
    expect(fill({ label: 'City of registration', type: 'text' }, us)).toBe('Москва');
    expect(fill({ label: 'Address as per passport', type: 'text' }, us)).toEqual(
      expect.stringContaining('Тверская'),
    );
    expect(asksRegisteredAddress('Street (registration)', 'en', false)).toBe(false);
  });

  it('writes the house number, building and flat into a one-line address', () => {
    const value = fill({ label: 'Адрес проживания', type: 'text' }, withItems([...others, home]));
    expect(value).toEqual(expect.stringContaining('7'));
    expect(value).toEqual(expect.stringContaining('стр. 2'));
    expect(value).toEqual(expect.stringContaining('15'));
  });
});

describe('pay on Russian forms', () => {
  const withPay = withItems([
    ...fullProfile.filter(({ kind }) => kind !== 'availability'),
    item('availability', { salaryAmount: 250000 }),
  ]);

  it('fills the pay wanted, and never puts it in a current pay field', () => {
    for (const label of ['Желаемая зарплата', 'Ожидаемая зарплата', 'Зарплатные ожидания'])
      expect(resolveField({ label, type: 'text' }, withPay), label).toEqual(
        expect.objectContaining({ kind: 'fill', key: 'salary', value: '250000' }),
      );
    for (const label of ['Текущая зарплата', 'Зарплата на последнем месте работы'])
      expect(resolveField({ label, type: 'text' }, withPay), label).toEqual({
        kind: 'ask',
        key: 'salary',
        reason: 'missing',
      });
  });
});

describe('Russian labels in text before a model reads it', () => {
  it('takes out the labels', () => {
    for (const line of [
      `СНИЛС: ${SNILS_GROUPED}`,
      `ИНН: ${INN}`,
      'Паспорт: 45 08 123456',
      'Дата рождения: 01.02.1990',
      'Семейное положение: женат',
      'Национальность: русский',
      'Отношение к воинской обязанности: военнообязанный',
      'Судимость: нет',
    ])
      expect(removed(line), line).toBe(true);
  });

  it('keeps ordinary resume lines', () => {
    for (const line of ['Опыт работы: 5 лет', 'Навыки: Python, SQL', 'Город: Москва'])
      expect(removeForbidden(line), line).toBe(line);
  });
});

describe('Russian ID numbers by their shape (Review Focus 4)', () => {
  it('refuses a СНИЛС with its check number, bare or labelled', () => {
    for (const answer of [SNILS, SNILS_GROUPED, `СНИЛС ${SNILS_GROUPED}`, `My SNILS is ${SNILS}`])
      expect(never(answer), answer).toBe(true);
    expect(
      checkFill(
        {
          field: { label: 'Комментарий', type: 'text' },
          value: SNILS_GROUPED,
          source: { kind: 'user' },
        },
        { items: fullProfile, answers: [], jobCountry: 'RU', language: 'ru' },
      ),
    ).toEqual({ ok: false, reason: 'never_kept' });
  });

  it('refuses a personal ИНН with its two check digits, bare or labelled', () => {
    for (const answer of [INN, `ИНН ${INN}`, `ИНН: ${INN}`, `INN ${INN}`])
      expect(never(answer), answer).toBe(true);
  });

  it('refuses a passport series and number next to its name', () => {
    for (const answer of [
      'Паспорт 4508 123456',
      'паспорт: 45 08 123456',
      'Серия и номер: 4508 123456',
      'Passport 4508 123456',
    ])
      expect(never(answer), answer).toBe(true);
  });

  it('never refuses a number whose check digits are wrong', () => {
    const badSnils =
      SNILS.slice(0, 9) + String((Number(SNILS.slice(9)) + 1) % 100).padStart(2, '0');
    const badInn = INN.slice(0, 11) + String((Number(INN[11]) + 1) % 10);
    for (const answer of [badSnils, badInn]) expect(never(answer), answer).toBe(false);
  });

  it('never refuses Russian mobiles', () => {
    for (const answer of ['+7 912 345-67-89', '8 912 345 67 89', '89123456789', '+79123456789'])
      for (const question of ['Anything', 'Телефон', 'Мобильный телефон', 'Phone'])
        expect(never(answer, question), `${answer} ${question}`).toBe(false);
  });

  it('reads only ИНН, or INN in capitals, as the name of an ID before a number', () => {
    // The person's own phone right after a hotel's name: no ID's name, so still their phone.
    const mine = [PHONE_LIKE_SNILS];
    expect(never(`Holiday Inn ${PHONE_LIKE_SNILS}`, 'Anything', mine)).toBe(false);
    expect(never(`holiday inn ${PHONE_LIKE_SNILS}`, 'Anything', mine)).toBe(false);
    // Right after the ИНН's name it is never let off as a phone.
    for (const label of ['ИНН', 'Инн', 'INN', 'ИНН:', 'INN no.'])
      expect(never(`${label} ${PHONE_LIKE_SNILS}`, 'Anything', mine), label).toBe(true);
  });

  it('never refuses a mobile that passes the СНИЛС check where it is a phone', () => {
    expect(PHONE_LIKE_SNILS).toMatch(/^89\d{9}$/);
    const spaced = `8 ${PHONE_LIKE_SNILS.slice(1, 4)} ${PHONE_LIKE_SNILS.slice(4, 7)}-${PHONE_LIKE_SNILS.slice(7, 9)}-${PHONE_LIKE_SNILS.slice(9)}`;
    for (const question of ['Телефон', 'Мобильный телефон', 'Phone'])
      expect(never(PHONE_LIKE_SNILS, question), question).toBe(false);
    expect(never(`+7${PHONE_LIKE_SNILS.slice(1)}`)).toBe(false);
    expect(never(spaced), spaced).toBe(false);
    expect(never(PHONE_LIKE_SNILS, 'Anything', [spaced])).toBe(false);
  });

  it('never refuses 6-digit postal codes', () => {
    for (const answer of ['125009', '420111', 'Индекс 125009'])
      for (const question of ['Индекс', 'Почтовый индекс', 'Anything'])
        expect(never(answer, question), `${answer} ${question}`).toBe(false);
  });
});

describe('labels Alex reads for any country', () => {
  it('leaves a father’s name to the person on any form', () => {
    for (const country of ['RU', 'US', null])
      expect(isSensitiveLabel('ФИО отца', undefined, 'fill'), String(country)).toBe(true);
  });
});
