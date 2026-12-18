import { describe, expect, it } from 'vitest';
import { LANGUAGE_CODES, type LanguageCode } from '@shared/languages';
import { FIELD_LABELS, labelKey, SOMEONE_ELSE_WORDS } from '../../src/main/fill/field-labels';
import { isSensitiveLabel } from '../../src/main/fill/yourself';

/**
 * In each of Alex's 18 languages: an emergency phone, a reference's email, a supervisor's or
 * manager's phone, a relative's phone and a company's address. Each asks for someone else's
 * details, never the person's own.
 */
const SOMEONE_ELSE: Record<LanguageCode, { emergency: string[]; others: string[] }> = {
  en: {
    emergency: ['Emergency phone', 'Emergency contact phone', 'Phone in case of emergencies'],
    others: [
      'Reference email',
      "Referee's phone",
      'Supervisor phone',
      "Manager's email",
      "Boss's phone",
      'Relative phone',
      'Alternate contact phone',
      'Company address',
      "Employer's phone",
    ],
  },
  es: {
    emergency: ['Teléfono de emergencia', 'Teléfono para emergencias'],
    others: [
      'Correo de la referencia',
      'Teléfono de referencias',
      'Teléfono del supervisor',
      'Correo del jefe',
      'Teléfono de un familiar',
      'Dirección de la empresa',
      'Teléfono del empleador',
    ],
  },
  fr: {
    emergency: ["Téléphone en cas d'urgence", "Téléphone d'urgence"],
    others: [
      'E-mail de la référence',
      'Téléphone du superviseur',
      'Téléphone du responsable',
      "Téléphone d'un proche",
      "Adresse de l'entreprise",
      "Téléphone de l'employeur",
    ],
  },
  de: {
    emergency: ['Telefon für Notfälle', 'Notfall Telefon'],
    others: [
      'E-Mail der Referenz',
      'Telefon des Vorgesetzten',
      'E-Mail des Managers',
      'Telefon eines Angehörigen',
      'Adresse des Unternehmens',
      'Telefon des Arbeitgebers',
    ],
  },
  'pt-BR': {
    emergency: ['Telefone de emergência', 'Telefone para emergências'],
    others: [
      'E-mail da referência',
      'Telefone das referências',
      'Telefone do supervisor',
      'E-mail do gestor',
      'Telefone de um parente',
      'Endereço da empresa',
      'Telefone do empregador',
    ],
  },
  'pt-PT': {
    emergency: ['Telefone de emergência', 'Telemóvel para emergências'],
    others: [
      'E-mail da referência',
      'Telefone da chefia',
      'Telefone do superior hierárquico',
      'Telefone de um familiar',
      'Morada da empresa',
      'Telefone da entidade empregadora',
    ],
  },
  id: {
    emergency: ['Nomor telepon darurat'],
    others: [
      'Email referensi',
      'Nomor telepon atasan',
      'Email manajer',
      'Nomor telepon kerabat',
      'Alamat perusahaan',
      'Nomor telepon pemberi kerja',
    ],
  },
  vi: {
    emergency: ['Số điện thoại khẩn cấp'],
    others: [
      'Email người tham chiếu',
      'Số điện thoại cấp trên',
      'Email người quản lý',
      'Số điện thoại người thân',
      'Địa chỉ công ty',
    ],
  },
  ru: {
    emergency: ['Телефон для экстренной связи', 'Экстренный телефон'],
    others: [
      'Email рекомендателя',
      'Телефон руководителя',
      'Телефон начальника',
      'Телефон родственника',
      'Адрес компании',
      'Телефон работодателя',
    ],
  },
  ar: {
    emergency: ['رقم هاتف الطوارئ'],
    others: [
      'البريد الإلكتروني للمرجع',
      'رقم هاتف المشرف',
      'رقم هاتف المدير',
      'رقم هاتف أحد الأقارب',
      'عنوان الشركة',
      'رقم هاتف صاحب العمل',
    ],
  },
  arz: {
    emergency: ['رقم الطوارئ', 'رقم الموبايل للطوارئ'],
    others: ['رقم موبايل المدير', 'رقم موبايل المشرف', 'رقم موبايل أحد الأقارب', 'عنوان الشركة'],
  },
  ur: {
    emergency: ['ہنگامی فون نمبر', 'ایمرجنسی فون نمبر'],
    others: [
      'حوالہ ای میل',
      'نگران کا فون نمبر',
      'مینیجر کا فون نمبر',
      'رشتہ دار کا فون نمبر',
      'کمپنی کا پتہ',
      'آجر کا فون نمبر',
    ],
  },
  hi: {
    emergency: ['आपातकालीन फ़ोन नंबर', 'आपात फ़ोन'],
    others: [
      'संदर्भ फ़ोन',
      'संदर्भ ईमेल',
      'पर्यवेक्षक का फ़ोन',
      'प्रबंधक का ईमेल',
      'मैनेजर का फ़ोन',
      'रिश्तेदार का फ़ोन नंबर',
      'कंपनी का पता',
      'नियोक्ता का फ़ोन',
    ],
  },
  mr: {
    emergency: ['आपत्कालीन फोन नंबर'],
    others: [
      'संदर्भ ईमेल',
      'पर्यवेक्षकाचा फोन नंबर',
      'व्यवस्थापकाचा फोन',
      'नातेवाईकाचा फोन नंबर',
      'कंपनीचा पत्ता',
      'नियोक्त्याचा फोन',
    ],
  },
  bn: {
    emergency: ['জরুরি ফোন নম্বর'],
    others: [
      'রেফারেন্স ইমেল',
      'সুপারভাইজারের ফোন নম্বর',
      'ম্যানেজারের ফোন',
      'আত্মীয়ের ফোন নম্বর',
      'কোম্পানির ঠিকানা',
      'নিয়োগকর্তার ফোন',
    ],
  },
  te: {
    emergency: ['అత్యవసర ఫోన్ నంబర్'],
    others: [
      'రిఫరెన్స్ ఇమెయిల్',
      'పర్యవేక్షకుని ఫోన్ నంబర్',
      'మేనేజర్ ఫోన్',
      'బంధువు ఫోన్ నంబర్',
      'కంపెనీ చిరునామా',
      'యజమాని ఫోన్',
    ],
  },
  ja: {
    emergency: ['緊急時の電話番号', '緊急電話番号'],
    others: [
      '推薦者のメールアドレス',
      '照会先の電話番号',
      '上司の電話番号',
      'マネージャーのメールアドレス',
      '親戚の電話番号',
      '会社の住所',
      '雇用主の電話番号',
    ],
  },
  'zh-Hans': {
    emergency: ['紧急电话', '紧急联系电话'],
    others: [
      '推荐人邮箱',
      '证明人电话',
      '上级电话',
      '主管电话',
      '直属领导电话',
      '经理邮箱',
      '亲属电话',
      '公司地址',
      '雇主电话',
    ],
  },
};

describe("a field about someone else's details, in every language", () => {
  it('has a table for every language', () => {
    expect(Object.keys(SOMEONE_ELSE).sort()).toEqual([...LANGUAGE_CODES].sort());
  });

  it.each(
    LANGUAGE_CODES.flatMap((language) =>
      [...SOMEONE_ELSE[language].emergency, ...SOMEONE_ELSE[language].others].map((label) => [
        language,
        label,
      ]),
    ),
  )('%s: %s is never filled from Your details', (language, label) => {
    expect(labelKey(label, language as LanguageCode)).toBeNull();
  });

  it.each(
    LANGUAGE_CODES.flatMap((language) =>
      SOMEONE_ELSE[language].emergency.map((label) => [language, label]),
    ),
  )("%s: %s is an emergency contact's, left to the person", (_language, label) => {
    expect(isSensitiveLabel(label, undefined, 'fill')).toBe(true);
  });
});

describe('words for someone else', () => {
  it('has every kind of party in every language', () => {
    for (const language of LANGUAGE_CODES)
      for (const kind of [
        'emergency',
        'reference',
        'supervisor',
        'relative',
        'organization',
      ] as const)
        expect(SOMEONE_ELSE_WORDS[language][kind].length, `${kind} in ${language}`).toBeGreaterThan(
          0,
        );
  });

  it('leaves a phone to reach someone in an emergency to the person', () => {
    expect(
      isSensitiveLabel('Phone number where we can reach you in an emergency', undefined, 'fill'),
    ).toBe(true);
  });
});

describe("the person's own details still fill, in every language", () => {
  const OWN = ['fullName', 'email', 'phone', 'street', 'city', 'postalCode'] as const;
  it.each(
    LANGUAGE_CODES.flatMap((language) =>
      OWN.flatMap((key) =>
        (FIELD_LABELS[language][key] ?? []).map((label) => [language, label, key]),
      ),
    ),
  )('%s: %s is still read', (language, label) => {
    expect(labelKey(label, language as LanguageCode)).not.toBeNull();
  });

  it('never takes a field about an emergency in general for an emergency contact', () => {
    expect(isSensitiveLabel('Do you have emergency department experience?')).toBe(false);
    expect(isSensitiveLabel('Describe an emergency you handled at work')).toBe(false);
  });
});

describe('common phone labels', () => {
  for (const label of ['Contact No.', 'Contact number', 'Contact No']) {
    it(`reads "${label}" as the phone`, () => expect(labelKey(label, 'en')).toBe('phone'));
  }
  it('still leaves an emergency contact number to the person', () =>
    expect(labelKey('Emergency contact number', 'en')).toBeNull());
});
