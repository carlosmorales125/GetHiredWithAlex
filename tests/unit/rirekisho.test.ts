import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';
import type { Letter, TailoredResume } from '@shared/application';
import {
  personalKinds,
  type PersonalItem,
  type PersonalKind,
  type SavedAnswer,
} from '@shared/personal';
import { rirekishoPersonFor } from '../../src/main/personal/rirekisho';
import {
  rirekishoDocx,
  rirekishoHtml,
  rirekishoOf,
  rirekishoText,
  type RirekishoPerson,
} from '../../src/main/templates/rirekisho';

let position = 0;
function item<K extends PersonalKind>(kind: K, data: Record<string, unknown>): PersonalItem {
  return {
    id: crypto.randomUUID(),
    kind,
    data: personalKinds[kind].parse(data),
    source: 'typed',
    position: position++,
    createdAt: 0,
    updatedAt: 0,
    lastUsedAt: null,
  };
}

function answer(question: string, text: string, source: SavedAnswer['source'] = 'user') {
  return {
    id: crypto.randomUUID(),
    question,
    answer: text,
    source,
    company: null,
    timesUsed: 0,
    updatedAt: 0,
  } as SavedAnswer;
}

/** Entries out of order, as resumes often list them newest first. */
const resume: TailoredResume = {
  label: 'Backend Developer',
  summary: 'Backend developer.',
  work: [
    {
      company: 'Acme株式会社',
      position: 'バックエンドエンジニア',
      location: '東京',
      start: '2021年4月',
      end: '現在',
      highlights: ['APIを設計した。'],
    },
    {
      company: 'Globex',
      position: 'Software Engineer',
      location: 'Osaka',
      start: 'Apr 2018',
      end: '2021/03',
      highlights: [],
    },
  ],
  education: [
    {
      institution: '東京大学',
      degree: '学士',
      field: '工学部',
      start: '2014-04',
      end: '2018-03',
      details: [],
    },
    {
      institution: '都立西高等学校',
      degree: '',
      field: '',
      start: '2011-04',
      end: '2014-03',
      details: [],
    },
  ],
  skills: [],
  projects: [],
  certifications: [
    { name: '応用情報技術者試験 合格', issuer: 'IPA', date: '2019年10月' },
    { name: '普通自動車第一種運転免許', issuer: '', date: '2016-08' },
  ],
  awards: [],
  languages: [],
  other: [{ title: '生年月日', items: ['1995年5月5日'] }],
};

const letter: Letter = {
  greeting: '採用ご担当者様',
  paragraphs: ['貴社のAPI基盤に関心があります。', '前職では決済システムを作りました。'],
  closing: '敬具',
};

const person: RirekishoPerson = {
  name: '山田 花子',
  nameReading: 'やまだ はなこ',
  postalCode: '100-0001',
  address: '東京都 千代田区 千代田 1-1 千代田ハイツ101',
  addressReading: '',
  phone: '+81 90-1234-5678',
  email: 'hanako.yamada@example.com',
};

const today = new Date(2026, 11, 17);
const rows = (list: { year: string; month: string; text: string }[]) =>
  list.map(({ year, month, text }) => [year, month, text].join('|'));

describe('rirekishoOf', () => {
  it('lists education, then work, each in date order, with 入学, 卒業, 入社 and 退社', () => {
    const { history } = rirekishoOf({ resume, letter, person, today });
    expect(rows(history)).toEqual([
      '||学歴',
      '2011|4|都立西高等学校 入学',
      '2014|3|都立西高等学校 卒業',
      '2014|4|東京大学 工学部 入学',
      '2018|3|東京大学 工学部 学士 卒業',
      '||職歴',
      '2018|4|Globex 入社',
      '||Software Engineer',
      '2021|3|Globex 退社',
      '2021|4|Acme株式会社 入社',
      '||バックエンドエンジニア',
      '||現在に至る',
      '||以上',
    ]);
    expect(history.at(-1)!.align).toBe('end');
    expect(history[0]!.align).toBe('center');
  });

  it('says 卒業見込み for a school finished later, and has no 現在に至る without a current job', () => {
    const { history } = rirekishoOf({
      resume: {
        ...resume,
        work: [{ ...resume.work[1]! }],
        education: [{ ...resume.education[0]!, end: '2027-03' }],
      },
      letter,
      person,
      today,
    });
    expect(rows(history)).toContain('2027|3|東京大学 工学部 学士 卒業見込み');
    expect(rows(history)).not.toContain('||現在に至る');
  });

  it('never claims a degree finished or a job left when the end date says otherwise or cannot be read', () => {
    const school = resume.education[0]!;
    const { history } = rirekishoOf({
      resume: {
        ...resume,
        work: [
          { ...resume.work[1]!, end: 'sometime' },
          { ...resume.work[0]!, company: 'Initech', start: '2022-01', end: '在籍中' },
        ],
        education: [
          { ...school, end: '在学中' },
          { ...school, institution: '京都大学', start: '2015-04', end: 'expected 2027' },
          { ...school, institution: '大阪大学', start: '2016-04', end: '2020年3月卒業予定' },
          { ...school, institution: '名古屋大学', start: '2017-04', end: 'someday' },
          { ...school, institution: '九州大学', start: '2018-04', end: 'Present' },
        ],
      },
      letter,
      person,
      today,
    });
    const lines = rows(history);
    expect(lines).toEqual([
      '||学歴',
      '2014|4|東京大学 工学部 入学',
      '2015|4|京都大学 工学部 入学',
      '2016|4|大阪大学 工学部 入学',
      '2017|4|名古屋大学 工学部 入学',
      '2018|4|九州大学 工学部 入学',
      '2027||京都大学 工学部 学士 卒業見込み',
      '||東京大学 工学部 学士 在学中',
      '||九州大学 工学部 学士 在学中',
      '||職歴',
      '2018|4|Globex 入社',
      '||Software Engineer',
      '2022|1|Initech 入社',
      '||バックエンドエンジニア',
      '||現在に至る',
      '||以上',
    ]);
    // An expected date already past, or an end that can't be read: no 卒業 and no 退社 at all.
    expect(lines.join('\n')).not.toMatch(/大阪大学.*卒業|名古屋大学.*卒業|退社/);
  });

  it('has no 退社 for a job that ends after today: it is the current one', () => {
    const { history } = rirekishoOf({
      resume: { ...resume, education: [], work: [{ ...resume.work[1]!, end: '2027-03' }] },
      letter,
      person,
      today,
    });
    expect(rows(history)).toEqual([
      '||職歴',
      '2018|4|Globex 入社',
      '||Software Engineer',
      '||現在に至る',
      '||以上',
    ]);
  });

  it('puts entries without a readable date last, never guessing one', () => {
    const { history } = rirekishoOf({
      resume: {
        ...resume,
        education: [],
        work: [{ ...resume.work[1]!, start: 'once', end: '' }, resume.work[0]!],
      },
      letter,
      person,
      today,
    });
    expect(rows(history)).toEqual([
      '||職歴',
      '2021|4|Acme株式会社 入社',
      '||バックエンドエンジニア',
      '||Globex 入社',
      '||Software Engineer',
      '||現在に至る',
      '||以上',
    ]);
  });

  it('has no rows when the resume has neither schools nor jobs', () => {
    const { history } = rirekishoOf({
      resume: { ...resume, work: [], education: [] },
      letter,
      person,
      today,
    });
    expect(history).toEqual([]);
  });

  it('lists licences and certifications in date order', () => {
    const { licences } = rirekishoOf({ resume, letter, person, today });
    expect(rows(licences)).toEqual([
      '2016|8|普通自動車第一種運転免許',
      '2019|10|応用情報技術者試験 合格',
      '||以上',
    ]);
  });

  it("takes the reason for applying from the approved letter's body, word for word", () => {
    const { motivation } = rirekishoOf({ resume, letter, person, today });
    expect(motivation).toEqual(letter.paragraphs);
  });

  it('trims a long letter to whole sentences that fit, adding nothing', () => {
    const long = Array.from({ length: 40 }, (_, index) => `これは${index}番目の文です。`);
    const { motivation } = rirekishoOf({
      resume,
      letter: { ...letter, paragraphs: [long.join(''), '次の段落です。'] },
      person,
      today,
    });
    const text = motivation.join('');
    expect(text.length).toBeLessThan(long.join('').length);
    expect(text.endsWith('文です。')).toBe(true);
    expect(long.join('').startsWith(text)).toBe(true);
    expect(motivation).toHaveLength(1);
  });

  it('leaves the box empty rather than cut a sentence in two', () => {
    const { motivation } = rirekishoOf({
      resume,
      letter: { ...letter, paragraphs: ['あ'.repeat(400) + '。'] },
      person,
      today,
    });
    expect(motivation).toEqual([]);
  });

  it('leaves 本人希望記入欄 empty, and dates the form today', () => {
    const form = rirekishoOf({ resume, letter, person, today });
    expect(form.wishes).toBe('');
    expect(form.asOf).toEqual({ year: 2026, month: 12, day: 17 });
  });
});

describe('rirekishoPersonFor', () => {
  const tokyo = item('address', {
    street: '千代田',
    number: '1-1',
    unit: '千代田ハイツ101',
    city: '千代田区',
    region: '東京都',
    postalCode: '100-0001',
    country: 'JP',
  });
  const profile = [
    item('person', {
      firstName: '花子',
      lastName: '山田',
      firstNameReading: 'ハナコ',
      lastNameReading: 'ヤマダ',
    }),
    item('email', { address: 'hanako.yamada@example.com', primary: true }),
    item('phone', { number: '+81 90-1234-5678', primary: true }),
    tokyo,
  ];

  it('writes the name family name first, with its reading in hiragana', () => {
    const { person: found, used } = rirekishoPersonFor(profile, [], null);
    expect(found).toEqual({
      name: '山田 花子',
      nameReading: 'やまだ はなこ',
      postalCode: '100-0001',
      address: '東京都 千代田区 千代田 1-1 千代田ハイツ101',
      addressReading: '',
      phone: '+81 90-1234-5678',
      email: 'hanako.yamada@example.com',
    });
    expect(used.sort()).toEqual(profile.map(({ id }) => id).sort());
  });

  it("takes the address's reading only from the person's own saved answer, in kana", () => {
    const reading = 'とうきょうと ちよだく ちよだ';
    expect(
      rirekishoPersonFor(
        profile,
        [answer('住所（ふりがな）', 'トウキョウト チヨダク チヨダ')],
        null,
      ).person.addressReading,
    ).toBe(reading);
    // A model's draft, an answer that isn't a reading, and another question are never used.
    for (const answers of [
      [answer('住所（フリガナ）', reading, 'ai_approved')],
      [answer('住所（ふりがな）', '東京都千代田区')],
      [answer('氏名（ふりがな）', reading)],
    ]) {
      expect(rirekishoPersonFor(profile, answers, null).person.addressReading).toBe('');
    }
    // Not a reading saved before the address last changed: it may be the old address's.
    const moved = { ...tokyo, updatedAt: 10 };
    expect(
      rirekishoPersonFor(
        [...profile.filter((entry) => entry !== tokyo), moved],
        [{ ...answer('住所（ふりがな）', reading), updatedAt: 5 }],
        null,
      ).person.addressReading,
    ).toBe('');
    // Also from Your details' own questions.
    expect(
      rirekishoPersonFor(
        [...profile, item('custom', { question: 'ふりがな（現住所）', answer: reading })],
        [],
        null,
      ).person.addressReading,
    ).toBe(reading);
  });

  it('never makes up a reading', () => {
    const { person: found } = rirekishoPersonFor(
      [item('person', { firstName: 'Hanako', lastName: 'Yamada' })],
      [],
      null,
    );
    expect(found.name).toBe('Yamada Hanako');
    expect(found.nameReading).toBe('');
  });

  it('takes where the person lives, not the address on the ID card', () => {
    const registered = item('address', { city: '那覇市', region: '沖縄県', registered: true });
    expect(rirekishoPersonFor([registered, tokyo], [], null).person.address).toContain('千代田区');
  });

  it('falls back to the base resume for the name, email and phone', () => {
    const { person: found } = rirekishoPersonFor([], [], {
      name: 'Hanako Yamada',
      label: '',
      email: 'resume@example.com',
      phone: '090 0000 0000',
      location: 'Tokyo',
      links: [],
      summary: '',
    });
    expect(found).toMatchObject({
      name: 'Hanako Yamada',
      nameReading: '',
      email: 'resume@example.com',
      phone: '090 0000 0000',
      address: '',
    });
  });
});

/** Everything Alex never keeps, put where it could leak from. */
const secrets = {
  items: [
    item('eeo', { gender: 'female', ethnicity: 'asian' }),
    item('custom', { question: '生年月日', answer: '1995年5月5日' }),
    item('custom', { question: '本籍', answer: '大阪府堺市' }),
    item('custom', { question: '配偶者', answer: '有' }),
    item('custom', { question: '扶養家族数', answer: '2人' }),
    item('custom', { question: '国籍', answer: '日本' }),
    item('custom', { question: 'マイナンバー', answer: '123456789012' }),
  ],
  answers: [
    answer('性別', '女性'),
    answer('年齢', '31歳'),
    answer('在留資格', '永住者'),
    answer('配偶者の扶養義務', '無'),
  ],
};
const NEVER = [
  '1995',
  '5月5日',
  'female',
  '女性',
  '大阪府堺市',
  '永住者',
  '2人',
  '31',
  '123456789012',
  '日本',
];

function htmlText(html: string) {
  return html
    .replace(/<style>[\s\S]*?<\/style>/, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ');
}

async function docxText(data: Buffer) {
  const zip = await JSZip.loadAsync(data);
  const xml = await zip.file('word/document.xml')!.async('string');
  return [...xml.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>/g)].map(([, text]) => text).join(' ');
}

describe('a field Alex never keeps', () => {
  it('appears in no row, in neither the PDF page nor the Word file', async () => {
    const { person: found } = rirekishoPersonFor(
      [item('person', { firstName: '花子', lastName: '山田' }), ...secrets.items],
      secrets.answers,
      null,
    );
    const form = rirekishoOf({ resume, letter, person: found, today });
    const html = rirekishoHtml(form, { fontCss: '', title: '山田 花子 – 履歴書' });
    const word = await docxText(await rirekishoDocx(form, { title: '山田 花子 – 履歴書' }));
    for (const text of [rirekishoText(form), htmlText(html), word]) {
      for (const value of NEVER) expect(text).not.toContain(value);
      // The form's own labels are there, for the person to fill in.
      for (const label of ['写真をはる位置', '生年月日', '性別', '学歴・職歴', '免許・資格']) {
        expect(text).toContain(label);
      }
    }
  });

  it('leaves the photo, date of birth and gender boxes empty and labelled', () => {
    const html = rirekishoHtml(rirekishoOf({ resume, letter, person, today }), {
      fontCss: '',
      title: 't',
    });
    // The photo's size as MHLW's example form gives it.
    expect(html).toContain('縦36〜40mm');
    expect(html).toContain('横24〜30mm');
    expect(htmlText(/<td class="birth"[\s\S]*?<\/td>/.exec(html)![0])).toMatch(
      /^ ?年 月 日生 （満 歳） ?$/,
    );
    expect(htmlText(/<td class="gender"[\s\S]*?<\/td>/.exec(html)![0])).not.toMatch(/[男女]/);
  });
});

describe('rirekishoHtml', () => {
  it('is a Japanese A4 page in two halves, with the filled facts', () => {
    const form = rirekishoOf({ resume, letter, person, today });
    const html = rirekishoHtml(form, { fontCss: '/* fonts */', title: '山田 花子 – 履歴書' });
    expect(html).toContain('<html lang="ja" dir="ltr">');
    expect(html).toContain('<title>山田 花子 – 履歴書</title>');
    expect(html).toContain('/* fonts */');
    expect(html).toContain('size: A4');
    expect(html).toContain('class="page second"');
    const text = htmlText(html);
    for (const value of [
      '2026年12月17日現在',
      'やまだ はなこ',
      '山田 花子',
      '〒100-0001',
      'hanako.yamada@example.com',
      '東京大学 工学部 入学',
      '現在に至る',
      '普通自動車第一種運転免許',
      '貴社のAPI基盤に関心があります。',
    ]) {
      expect(text).toContain(value);
    }
    // No greeting or closing from the letter.
    expect(text).not.toContain('採用ご担当者様');
    expect(text).not.toContain('敬具');
  });

  it('escapes what it is given', () => {
    const html = rirekishoHtml(
      rirekishoOf({ resume, letter, person: { ...person, name: '<b>山田</b>' }, today }),
      { fontCss: '', title: 't' },
    );
    expect(html).toContain('&lt;b&gt;山田&lt;/b&gt;');
  });
});

describe('rirekishoDocx', () => {
  it('holds the same facts as the PDF', async () => {
    const form = rirekishoOf({ resume, letter, person, today });
    const word = await docxText(await rirekishoDocx(form, { title: '山田 花子 – 履歴書' }));
    for (const value of [
      '履 歴 書',
      'やまだ はなこ',
      '山田 花子',
      '100-0001',
      '東京大学 工学部 入学',
      '以上',
      '応用情報技術者試験 合格',
      '前職では決済システムを作りました。',
      '縦36〜40mm',
    ]) {
      expect(word).toContain(value);
    }
  });
});
