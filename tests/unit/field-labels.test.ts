import { describe, expect, it } from 'vitest';
import { LANGUAGE_CODES, type LanguageCode } from '@shared/languages';
import {
  FIELD_KEYS,
  FIELD_LABELS,
  ADDRESS_PART_KEYS,
  asksNumberToo,
  fieldKey,
  labelKey,
  PORTUGUESE_FALSE_FRIENDS,
  READING_KEYS,
  YES_NO,
} from '../../src/main/fill/field-labels';
import { labelLanguage } from '../../src/main/fill/yourself';

describe.each(LANGUAGE_CODES)('form labels in %s', (language) => {
  const labels = FIELD_LABELS[language];

  it('has a label for every field, and each one finds its own field', () => {
    // Name readings are asked for only in some countries: English and Japanese have their labels.
    // The parts of an address (house number, complement, registered address) likewise: English
    // and the languages of the countries that ask for them.
    const readings: readonly string[] = READING_KEYS;
    const parts: readonly string[] = ADDRESS_PART_KEYS;
    for (const key of FIELD_KEYS) {
      const own = labels[key] ?? [];
      const needed = readings.includes(key)
        ? language === 'en' || language === 'ja'
        : !parts.includes(key) || language === 'en';
      if (needed) expect(own.length, key).toBeGreaterThan(0);
      for (const label of own) expect([label, labelKey(label, language)]).toEqual([label, key]);
    }
  });

  it('finds a field through the stars and notes forms add', () => {
    const first = labels.email[0]!;
    expect(labelKey(`${first.toUpperCase()} *`, language)).toBe('email');
    expect(labelKey(`  ${first}: (required)`, language)).toBe('email');
  });

  it('has words for yes and no', () => {
    expect(YES_NO[language].yes.length).toBeGreaterThan(0);
    expect(YES_NO[language].no.length).toBeGreaterThan(0);
  });
});

describe('form labels', () => {
  it('finds questions written as sentences', () => {
    expect(labelKey('Are you legally authorized to work in the United States?')).toBe('authorized');
    expect(
      labelKey('Will you now or in the future require sponsorship for employment visa status?'),
    ).toBe('sponsorship');
    expect(labelKey('How many years of experience do you have?')).toBe('yearsExperience');
    expect(labelKey('Are you at least 18 years of age?')).toBe('atLeast18');
    expect(labelKey('Email address')).toBe('email');
    expect(labelKey('Female')).toBeNull();
  });

  it('falls back to English, which many forms use in any language', () => {
    expect(labelKey('LinkedIn Profile', 'ja')).toBe('linkedin');
    expect(labelKey('Zip code', 'de')).toBe('postalCode');
  });

  it('finds the postal code of India, and the area of an address', () => {
    expect(labelKey('PIN code', 'en')).toBe('postalCode');
    expect(labelKey('पिन कोड', 'hi')).toBe('postalCode');
    expect(labelKey('Bairro', 'pt-BR')).toBe('area');
    expect(labelKey('Colonia', 'es')).toBe('area');
    expect(labelKey('Stadtteil', 'de')).toBe('area');
    expect(labelKey('町名', 'ja')).toBe('area');
  });

  it('finds the house number only when it is the whole label', () => {
    expect(labelKey('Número', 'pt-BR')).toBe('streetNumber');
    expect(labelKey('Número *', 'pt-BR')).toBe('streetNumber');
    expect(labelKey('Número de telefone', 'pt-BR')).toBe('phone');
    expect(labelKey('Número do documento', 'pt-BR')).not.toBe('streetNumber');
    expect(labelKey('Número do endereço', 'pt-BR')).toBe('streetNumber');
    expect(labelKey('House number')).toBe('streetNumber');
  });

  it('finds the complement of an address', () => {
    expect(labelKey('Complemento', 'pt-BR')).toBe('unit');
    expect(labelKey('Address line 2')).toBe('unit');
    expect(labelKey('Apartment, suite, etc.')).toBe('unit');
    expect(labelKey('建物名', 'ja')).toBe('unit');
    expect(labelKey('部屋番号', 'ja')).toBe('unit');
    expect(labelKey('建物名・部屋番号', 'ja')).toBe('unit');
  });

  it('sends a label asking for the street and number together to the street', () => {
    expect(labelKey('Số nhà, tên đường', 'vi')).toBe('street');
    expect(labelKey('Số nhà và tên đường', 'vi')).toBe('street');
    expect(labelKey('House number and street')).toBe('street');
    expect(labelKey('Street and house number')).toBe('street');
    expect(labelKey('Logradouro e número', 'pt-BR')).toBe('street');
    expect(labelKey('Calle y número', 'es')).toBe('street');
    expect(labelKey('Straße und Hausnummer', 'de')).toBe('street');
    expect(labelKey('Street number')).toBe('streetNumber');
    expect(labelKey('Số nhà', 'vi')).toBe('streetNumber');
    expect(asksNumberToo('Logradouro e número', 'pt-BR')).toBe(true);
    expect(asksNumberToo('Straße und Hausnummer', 'de')).toBe(true);
    expect(asksNumberToo('House number and street')).toBe(true);
    expect(asksNumberToo('Street address')).toBe(false);
    expect(asksNumberToo('Endereço', 'pt-BR')).toBe(false);
  });

  it('finds the address on the ID card with other words in between', () => {
    expect(labelKey('Alamat lengkap sesuai KTP', 'id')).toBe('registeredAddress');
    expect(labelKey('Alamat sesuai KTP/identitas', 'id')).toBe('registeredAddress');
    expect(labelKey('Địa chỉ thường trú (theo căn cước)', 'vi')).toBe('registeredAddress');
    expect(labelKey('Địa chỉ thường trú theo CCCD', 'vi')).toBe('registeredAddress');
    expect(labelKey('Địa chỉ theo CCCD', 'vi')).toBe('registeredAddress');
    expect(labelKey('Alamat domisili', 'id')).toBe('street');
    expect(labelKey('Nomor KTP', 'id')).not.toBe('registeredAddress');
  });

  it('finds the registered address', () => {
    expect(labelKey('Alamat sesuai KTP', 'id')).toBe('registeredAddress');
    expect(labelKey('Alamat KTP', 'id')).toBe('registeredAddress');
    expect(labelKey('Alamat', 'id')).toBe('street');
    expect(labelKey('Địa chỉ thường trú', 'vi')).toBe('registeredAddress');
    expect(labelKey('Hộ khẩu thường trú', 'vi')).toBe('registeredAddress');
    expect(labelKey('Địa chỉ', 'vi')).toBe('street');
    expect(fieldKey('Alamat sesuai KTP', 'id')).toBe('registeredAddress');
  });

  it('reads digits from other scripts', () => {
    expect(labelKey('১৮ বছর', 'bn')).toBe('atLeast18');
    expect(labelKey('١٨ سنة', 'ar')).toBe('atLeast18');
  });
});

describe('a field about someone else never takes the person own key', () => {
  // Other people and organizations × the person's own details, in six languages.
  const others: Partial<Record<LanguageCode, string[]>> = {
    en: [
      'Reference phone',
      'Reference email',
      'Referee phone number',
      'Supervisor phone',
      "Supervisor's email",
      "Manager's email",
      'Manager phone number',
      "Spouse's phone",
      "Father's phone number",
      "Mother's email",
      'Company address',
      'Company phone',
      'Company email',
      'Employer address',
      'Business phone',
      'Emergency phone',
      'Emergency contact address',
      'Company website',
      'Company city',
      'Company postal code',
    ],
    'zh-Hans': [
      '推荐人电话',
      '证明人手机号码',
      '公司地址',
      '单位电话',
      '父亲电话',
      '配偶手机号码',
      '紧急联系人地址',
      '公司邮箱',
    ],
    es: [
      'Teléfono de la empresa',
      'Dirección de la empresa',
      'Correo electrónico del jefe',
      'Teléfono del cónyuge',
      'Teléfono de emergencia',
    ],
    de: [
      'Telefon des Arbeitgebers',
      'E-Mail des Vorgesetzten',
      'Telefon der Ehefrau',
      'Notfallkontakt Telefon',
      'Firma Adresse',
    ],
    ja: [
      '会社の電話番号',
      '勤務先住所',
      '上司のメールアドレス',
      '配偶者の電話番号',
      '緊急連絡先電話番号',
    ],
    'pt-BR': [
      'Telefone da empresa',
      'Endereço do empregador',
      'E-mail do gestor',
      'Telefone do cônjuge',
      'Telefone de emergência',
    ],
  };
  it.each(
    Object.entries(others).flatMap(([language, labels]) =>
      labels.map((label) => [language, label]),
    ),
  )('%s: %s is never filled from Your details', (language, label) => {
    expect(labelKey(label, language as LanguageCode)).toBeNull();
  });

  // The person's own details still have their keys.
  const own: [LanguageCode, string, string][] = [
    ['en', 'Phone', 'phone'],
    ['en', 'Email', 'email'],
    ['en', 'Contact phone', 'phone'],
    ['en', 'Contact email', 'email'],
    ['en', 'Your phone', 'phone'],
    ['en', 'Work email', 'email'],
    ['en', 'Home address', 'street'],
    ['en', 'Current address', 'street'],
    ['en', 'Family name', 'lastName'],
    ['en', 'Full name', 'fullName'],
    ['en', 'City', 'city'],
    ['en', 'Current company', 'currentCompany'],
    ['en', 'Current employer', 'currentCompany'],
    ['en', 'Institution', 'school'],
    ['zh-Hans', '手机号码', 'phone'],
    ['zh-Hans', '联系电话', 'phone'],
    ['zh-Hans', '电子邮箱', 'email'],
    ['zh-Hans', '现居住地址', 'street'],
    ['zh-Hans', '姓名', 'fullName'],
    ['es', 'Teléfono', 'phone'],
    ['es', 'Dirección', 'street'],
    ['de', 'Telefonnummer', 'phone'],
    ['de', 'E-Mail-Adresse', 'email'],
    ['ja', '電話番号', 'phone'],
    ['ja', '住所', 'street'],
    ['ja', 'メールアドレス', 'email'],
    ['pt-BR', 'Telefone', 'phone'],
    ['pt-BR', 'E-mail', 'email'],
    ['id', 'Nomor HP Bapak/Ibu', 'phone'],
    ['id', 'Nomor HP', 'phone'],
  ];
  it.each(own)('%s: %s is still %s', (language, label, key) => {
    expect(labelKey(label, language)).toBe(key);
  });
});

describe('Portuguese false friends', () => {
  it('lists the labels that mean another thing in Brazil', () => {
    expect(PORTUGUESE_FALSE_FRIENDS).toEqual(['apelido', 'apelidos', 'distrito', 'distritos']);
  });

  it('reads "Apelido" as the family name only in European Portuguese', () => {
    expect(labelKey('Apelido', 'pt-PT')).toBe('lastName');
    expect(labelKey('Apelido', 'pt-BR')).toBeNull();
  });

  it('asks a false friend when the job country is unknown', () => {
    for (const label of ['Apelido', 'Apelido(s) *', 'Distrito', 'Apelidos', 'Distritos']) {
      for (const language of ['pt-BR', 'pt-PT'] as const) {
        expect(labelKey(label, labelLanguage(label, language, null)), label).toBeNull();
      }
    }
  });

  it('reads a false friend in the job country Portuguese when the country is known', () => {
    expect(labelLanguage('Apelido', 'pt-PT', 'PT')).toBe('pt-PT');
    expect(labelLanguage('Apelido', 'pt-BR', 'BR')).toBe('pt-BR');
    expect(labelKey('Apelido', labelLanguage('Apelido', 'pt-PT', 'PT'))).toBe('lastName');
    expect(labelKey('Apelido', labelLanguage('Apelido', 'pt-BR', 'BR'))).toBeNull();
    // Other labels read as before with the country unknown.
    expect(labelLanguage('Nome', 'pt-PT', null)).toBe('pt-PT');
    expect(labelLanguage('Apelido', 'en', null)).toBe('en');
  });
});
