import { describe, expect, it } from 'vitest';
import { COUNTRY_PACKS, packFor } from '@shared/countries';
import type { LanguageCode } from '@shared/languages';
import type { PersonalItem } from '@shared/personal';
import { asksRegisteredAddress, labelKey } from '../../src/main/fill/field-labels';
import { resolveField } from '../../src/main/fill/resolve';
import { isSensitiveLabel, yourselfReason } from '../../src/main/fill/yourself';
import { checkFill } from '../../src/main/harness/guards/fill';
import { isNeverKept, removeForbidden } from '../../src/main/harness/guards/private-details';
import { mayKeep } from '../../src/main/personal/draft';
import { commonFields, fullProfile, item } from '../fixtures/forms/common-fields';

const reason = (label: string, language: LanguageCode = 'zh-Hans') =>
  yourselfReason(label, language, 'CN');
const removed = (line: string) => removeForbidden(`Keep\n${line}\nAnd this`) === 'Keep\nAnd this';
const profile = (language: LanguageCode, jobCountry: string | null = 'CN') => ({
  items: fullProfile,
  bank: () => null,
  language,
  now: new Date('2026-12-18T12:00:00Z'),
  jobCountry,
});
const never = (answer: string, question = 'Anything') => isNeverKept(question, answer);

/** GB 11643's check character: ISO 7064 MOD 11-2 over the first 17 digits. */
function withCheck(body: string): string {
  const weights = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];
  const sum = [...body].reduce((total, digit, at) => total + Number(digit) * weights[at]!, 0);
  return body + '10X98765432'[sum % 11];
}
/** The same 17 digits with any other check character. */
function wrongCheck(body: string): string {
  const right = withCheck(body).at(-1);
  return body + (right === '0' ? '1' : '0');
}

// Every ID number here is made up to fit the shape; none is a real person's. 310115 is
// Shanghai's Pudong district code. Both were checked to pass no older check (most 18-digit runs
// hold a window that passes CPF's, Aadhaar's or My Number's check, and are refused for that), so
// only the Chinese ID check refuses them.
const CN_ID = withCheck('31011519900101102'); // ends in 1
const CN_ID_X = withCheck('31011519900101103'); // ends in X

describe('the check character the tests use', () => {
  it("matches GB 11643's worked examples as quoted by Wikipedia", () => {
    expect(withCheck('63280119790817003')).toBe('632801197908170036');
    expect(withCheck('34262219840209049')).toBe('34262219840209049X');
  });
});

describe('the China pack', () => {
  it('is registered, unchecked, with its languages and conventions', () => {
    const pack = packFor('CN')!;
    expect(pack.code).toBe('CN');
    expect(pack.languages).toEqual(['zh-Hans']);
    expect(pack.formLanguages).toEqual(['zh-Hans', 'en']);
    expect(pack.familyFirstLanguages).toEqual(['zh-Hans']);
    expect(pack.nameReading).toBe(false);
    expect(pack.address).toEqual({ splitNumber: false, registered: true });
    expect(pack.usEqualOpportunity).toBe(false);
    expect(pack.resume).toEqual({ photo: 'common', dateOfBirth: 'common', pageSize: 'A4' });
    expect(pack.verified).toBe(false);
    expect(pack.sources.length).toBeGreaterThanOrEqual(4);
  });

  it('hands over Chinese ID numbers, on any form', () => {
    for (const label of [
      '身份证号码',
      '身份证号',
      '证件号码',
      '护照号码',
      '港澳通行证号码',
      '社保账号',
      '公积金账号',
      '驾驶证号',
    ])
      expect(reason(label), label).toBe('id');
    for (const label of ['ID Number', 'Passport No.'])
      expect(reason(label, 'en'), label).toBe('id');
    expect(yourselfReason('身份证号码', 'zh-Hans', 'US')).toBe('id');
    expect(yourselfReason('身份证号码', 'ja', 'JP')).toBe('id');
  });

  it('hands over the sensitive questions of Chinese forms', () => {
    for (const label of [
      '民族',
      '政治面貌',
      '籍贯',
      '户口性质',
      '出生日期',
      '出生年月',
      '年龄',
      '性别',
      '婚姻状况',
      '婚育状况',
      '生育情况',
      '宗教信仰',
      '健康状况',
      '身高',
      '体重',
      '血型',
      '照片',
      '家庭成员',
      '父亲姓名',
      '母亲姓名',
      '紧急联系人',
      '紧急联系人电话',
      '国籍',
    ])
      expect(reason(label), label).toBe('sensitive');
    for (const label of [
      'Ethnicity',
      'Political Status',
      'Date of Birth',
      'Marital Status',
      'Emergency Contact',
    ])
      expect(reason(label, 'en'), label).toBe('sensitive');
  });

  it("never fills an emergency contact's phone with the person's own on a Chinese form", () => {
    for (const [label, language, country] of [
      ['紧急联系人电话', 'zh-Hans', 'CN'],
      ['Emergency Contact Phone', 'en', 'CN'],
    ] as const) {
      const result = resolveField({ label, type: 'text' }, profile(language, country));
      expect(result.kind, `${label} ${country}`).not.toBe('fill');
    }
  });

  it('never takes an ordinary field for one of them', () => {
    for (const label of [
      '姓名',
      '手机号码',
      '电子邮箱',
      '现居住地址',
      '通讯地址',
      '户籍地址',
      '户口所在地',
      '省份',
      '城市',
      '邮政编码',
      '期望薪资',
      '工作年限',
      '毕业院校',
    ])
      expect(reason(label), label).toBeNull();
    for (const label of ['Full Name', 'Mobile', 'Current Address', 'Registered Residence Address'])
      expect(reason(label, 'en'), label).toBeNull();
  });

  it('lists an ID label for every ID item and a sensitive label for every sensitive item in each form language', () => {
    const pack = packFor('CN')!;
    for (const language of pack.formLanguages)
      for (const { id, labels, exact } of [...pack.idFields, ...pack.sensitiveQuestions])
        expect(
          (labels[language]?.length ?? 0) + (exact?.[language]?.length ?? 0),
          `${id} in ${language}`,
        ).toBeGreaterThan(0);
  });

  it('never keeps a sensitive answer, an ID or a date of birth', () => {
    for (const label of ['政治面貌', '籍贯', '民族', '户口性质', '婚育状况', '紧急联系人'])
      expect(mayKeep(label, 'X'), label).toBe(false);
    expect(isNeverKept('身份证号码', '')).toBe(true);
    expect(isNeverKept('港澳通行证号码', '')).toBe(true);
    expect(isNeverKept('出生年月', '')).toBe(true);
  });

  it('never fills a sensitive question from Your details', () => {
    for (const label of ['性别', '国籍', '民族'])
      expect(resolveField({ label, type: 'text' }, profile('zh-Hans')), label).toEqual({
        kind: 'yourself',
        reason: 'sensitive',
      });
  });

  it('leaves a father or mother to the person on any form', () => {
    for (const label of ['父亲姓名', '母亲姓名'])
      for (const country of ['CN', 'US', null]) {
        expect(isSensitiveLabel(label, undefined, 'fill'), `${label} ${country}`).toBe(true);
        expect(
          checkFill(
            { field: { label, type: 'text' }, value: '王建国', source: { kind: 'user' } },
            { items: fullProfile, answers: [], jobCountry: country, language: 'zh-Hans' },
          ),
          `${label} ${country}`,
        ).toEqual({ ok: false, reason: 'left_to_person' });
      }
  });

  it('still answers the US equal-opportunity questions on US forms, with the China pack loaded', () => {
    expect(Object.keys(COUNTRY_PACKS)).toContain('CN');
    const eeo = commonFields.filter(({ key }) =>
      ['gender', 'ethnicity', 'disability', 'veteran'].includes(key ?? ''),
    );
    expect(eeo).toHaveLength(4);
    for (const field of eeo) {
      const result = resolveField(field, profile('en', 'US'));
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

describe('Chinese form fields Alex fills', () => {
  it('reads the addresses', () => {
    expect(labelKey('现居住地址', 'zh-Hans')).toBe('street');
    expect(labelKey('通讯地址', 'zh-Hans')).toBe('street');
    expect(asksRegisteredAddress('现居住地址', 'zh-Hans')).toBe(false);
    for (const label of ['户籍地址', '户口所在地', '户口所在地详细地址'])
      expect(labelKey(label, 'zh-Hans'), label).toBe('registeredAddress');
    expect(labelKey('Registered Residence Address', 'en')).toBe('registeredAddress');
    expect(labelKey('Current Address', 'en')).toBe('street');
  });

  it('reads the province, city, postal code and pay', () => {
    expect(labelKey('省份', 'zh-Hans')).toBe('region');
    expect(labelKey('城市', 'zh-Hans')).toBe('city');
    expect(labelKey('邮政编码', 'zh-Hans')).toBe('postalCode');
    for (const label of ['期望薪资', '目前薪资', '当前年薪'])
      expect(labelKey(label, 'zh-Hans'), label).toBe('salary');
  });

  const withPay = [
    ...fullProfile.filter(({ kind }) => kind !== 'availability'),
    item('availability', { salaryAmount: 300000 }),
  ];

  it('fills the pay wanted, and never puts it in a current pay field', () => {
    expect(
      resolveField({ label: '期望薪资', type: 'text' }, { ...profile('zh-Hans'), items: withPay }),
    ).toEqual(expect.objectContaining({ kind: 'fill', key: 'salary', value: '300000' }));
    for (const label of ['目前薪资', '当前年薪'])
      expect(
        resolveField({ label, type: 'text' }, { ...profile('zh-Hans'), items: withPay }),
        label,
      ).toEqual({ kind: 'ask', key: 'salary', reason: 'missing' });
  });

  const present = item('address', {
    street: '朝阳区建国路88号',
    city: '北京市',
    region: '北京市',
    postalCode: '100022',
    country: 'China',
  });
  const hukou = item('address', {
    street: '西湖区文三路100号',
    city: '杭州市',
    region: '浙江省',
    postalCode: '310012',
    country: 'China',
    registered: true,
  });
  const others = fullProfile.filter(({ kind }) => kind !== 'address');
  const withItems = (
    items: PersonalItem[],
    language: LanguageCode = 'zh-Hans',
    country = 'CN',
  ) => ({
    ...profile(language, country),
    items,
  });

  it('fills the hukou address only from the one marked registered, never the home one', () => {
    for (const [label, language] of [
      ['户籍地址', 'zh-Hans'],
      ['户口所在地详细地址', 'zh-Hans'],
      ['Registered Residence Address', 'en'],
    ] as const) {
      expect(
        resolveField({ label, type: 'text' }, withItems([...others, present], language)).kind,
        label,
      ).toBe('ask');
      const filled = resolveField(
        { label, type: 'text' },
        withItems([...others, present, hukou], language),
      );
      expect(filled.kind, label).toBe('fill');
      if (filled.kind === 'fill') {
        expect(filled.value, label).toContain('文三路');
        expect(filled.value, label).not.toContain('建国路');
      }
    }
    for (const [label, language] of [
      ['现居住地址', 'zh-Hans'],
      ['通讯地址', 'zh-Hans'],
      ['Current Address', 'en'],
    ] as const) {
      const street = resolveField(
        { label, type: 'text' },
        withItems([...others, present, hukou], language),
      );
      expect(street.kind === 'fill' && street.value, label).toContain('建国路');
      expect(street.kind === 'fill' && street.value, label).not.toContain('文三路');
    }
  });

  const han = item('person', { firstName: '小明', lastName: '王', country: 'China' });
  const latin = item('person', { firstName: 'Xiaoming', lastName: 'Wang', country: 'China' });
  const noPerson = fullProfile.filter(({ kind }) => kind !== 'person');

  it('writes a Chinese name family name first without a space, and a Latin one with it', () => {
    const name = resolveField({ label: '姓名', type: 'text' }, withItems([...noPerson, han]));
    expect(name.kind === 'fill' && name.value).toBe('王小明');
    const pinyin = resolveField({ label: '姓名', type: 'text' }, withItems([...noPerson, latin]));
    expect(pinyin.kind === 'fill' && pinyin.value).toBe('Wang Xiaoming');
  });

  it('leaves the pinyin or English name to the person unless Your details has a Latin name', () => {
    for (const label of ['姓名拼音', '英文名', '英文姓名']) {
      const asked = resolveField({ label, type: 'text' }, withItems([...noPerson, han]));
      expect(asked.kind, label).not.toBe('fill');
      const filled = resolveField({ label, type: 'text' }, withItems([...noPerson, latin]));
      expect(filled.kind === 'fill' && filled.value, label).toMatch(/Xiaoming/);
    }
  });
});

describe('Chinese labels in text before a model reads it', () => {
  it('takes out the labels', () => {
    for (const line of [
      `身份证号：${CN_ID}`,
      '民族：汉族',
      '政治面貌：群众',
      '籍贯：浙江杭州',
      '婚姻状况：未婚',
      '出生日期：1995年3月',
      '户口性质：非农业',
    ])
      expect(removed(line), line).toBe(true);
  });

  it('keeps ordinary resume lines', () => {
    for (const line of ['工作年限：5年', '技能：Python、SQL', '毕业院校：浙江大学', '城市：杭州'])
      expect(removeForbidden(line), line).toBe(line);
  });
});

describe("China's citizen ID number by its shape", () => {
  it('refuses a Chinese ID number, bare or labelled, with a digit or X last', () => {
    expect(CN_ID_X).toMatch(/X$/);
    for (const answer of [
      CN_ID,
      CN_ID_X,
      CN_ID_X.toLowerCase(),
      `身份证号码：${CN_ID}`,
      `My ID number is ${CN_ID_X}`,
      `${CN_ID.slice(0, 6)} ${CN_ID.slice(6, 14)} ${CN_ID.slice(14)}`,
      // Full-width digits, as a Chinese keyboard may type them.
      CN_ID.replace(/\d/g, (d) => String.fromCharCode(0xff10 + Number(d))),
    ])
      expect(never(answer), answer).toBe(true);
    expect(
      checkFill(
        { field: { label: '备注', type: 'text' }, value: CN_ID_X, source: { kind: 'user' } },
        { items: fullProfile, answers: [], jobCountry: 'CN', language: 'zh-Hans' },
      ),
    ).toEqual({ ok: false, reason: 'never_kept' });
  });

  it('never refuses an 18-digit number whose check character or date is wrong', () => {
    for (const answer of [
      `Order ${ORDER_BAD_CHECK}`,
      ORDER_BAD_CHECK,
      // 13th month.
      ORDER_BAD_DATE,
    ])
      expect(never(answer), answer).toBe(false);
  });

  it('never refuses Chinese mobiles or postal codes', () => {
    for (const answer of ['138 0013 8000', '+86 138 0013 8000', '13800138000', '+8613800138000'])
      for (const question of ['Anything', '手机号码', 'Mobile'])
        expect(never(answer, question), `${answer} ${question}`).toBe(false);
    for (const answer of ['100022', '310012', '邮编 100022'])
      expect(never(answer, '邮政编码'), answer).toBe(false);
  });
});

// Made up and checked to pass no other check (most 18-digit runs hold a window that passes CPF's,
// Aadhaar's or My Number's check, and are refused for that): 310115 is Shanghai's Pudong code.
// The first has a wrong check character, the second a 13th month with a right one.
const ORDER_BAD_CHECK = wrongCheck('31011519900101102');
const ORDER_BAD_DATE = withCheck('31011519901301107');

describe('China, fix round 1', () => {
  it('never refuses a Chinese mobile on a phone field, bare or spaced', () => {
    // Each passes CPF's check digits by chance: 11 digits, as a Chinese mobile has.
    for (const mobile of ['13177124043', '13361762880', '13347113055'])
      for (const answer of [
        mobile,
        `${mobile.slice(0, 3)} ${mobile.slice(3, 7)} ${mobile.slice(7)}`,
      ])
        for (const question of ['手机号码', 'Mobile'])
          expect(never(answer, question), `${answer} ${question}`).toBe(false);
    // In free text it may still be a CPF: refused, as a Brazilian mobile there would be.
    expect(never('13177124043')).toBe(true);
  });

  it('asks for the pay a person earns now, never fills it with the pay wanted', () => {
    for (const label of ['现年薪', '现月薪', '离职前月薪', '上家公司月薪', '原年薪', '以前的薪资'])
      expect(
        resolveField({ label, type: 'text' }, { ...profile('zh-Hans'), items: withPay }),
        label,
      ).toEqual({ kind: 'ask', key: 'salary', reason: 'missing' });
  });

  it("leaves an emergency contact's details to the person on every form", () => {
    for (const [label, language] of [
      ['Emergency Contact', 'en'],
      ['Emergency Contact Name', 'en'],
      ['Emergency Contact Phone', 'en'],
      ['Emergency Contact Relationship', 'en'],
      ['紧急联系人', 'zh-Hans'],
      ['紧急联系人电话', 'zh-Hans'],
      ['紧急联系地址', 'zh-Hans'],
    ] as const)
      for (const country of ['US', 'CN', null]) {
        const result = resolveField({ label, type: 'text' }, profile(language, country));
        expect(result, `${label} ${country}`).toEqual({ kind: 'yourself', reason: 'sensitive' });
        expect(mayKeep(label, 'Jane Doe'), label).toBe(false);
      }
  });

  it('reads a yes or no question about the travel permit as no ID number', () => {
    expect(reason('是否持有港澳通行证')).toBeNull();
    expect(reason('港澳通行证号码')).toBe('id');
    expect(reason('港澳通行证编号')).toBe('id');
  });
});

const withPay = [
  ...fullProfile.filter(({ kind }) => kind !== 'availability'),
  item('availability', { salaryAmount: 300000 }),
];
