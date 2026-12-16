import { describe, expect, it } from 'vitest';
import { notWrittenIn } from '../../src/main/harness/guards/script';

describe('notWrittenIn', () => {
  it.each([
    ['ja', '救急看護の経験を活かし、Peachtree Valley Hospitalに貢献します。'],
    ['zh-Hans', '我在急诊科工作了八年，带领 9 名护士。'],
    ['hi', 'मैंने आठ साल तक आपातकालीन विभाग में काम किया।'],
    ['mr', 'मी आठ वर्षे आपत्कालीन विभागात काम केले.'],
    ['bn', 'আমি আট বছর জরুরি বিভাগে কাজ করেছি।'],
    ['te', 'నేను ఎనిమిది సంవత్సరాలు అత్యవసర విభాగంలో పనిచేశాను.'],
    ['ar', 'عملت ثماني سنوات في قسم الطوارئ في Peachtree.'],
    ['arz', 'اشتغلت تمن سنين في الطوارئ.'],
    ['ur', 'میں نے آٹھ سال ایمرجنسی میں کام کیا۔'],
    ['ru', 'Я восемь лет работала в отделении неотложной помощи.'],
  ])('accepts a text written in %s, with names in Latin letters', (language, text) => {
    expect(notWrittenIn([text], language)).toBe(false);
  });

  it.each(['ja', 'zh-Hans', 'hi', 'mr', 'bn', 'te', 'ar', 'arz', 'ur', 'ru'])(
    'finds a text in English when %s was asked for',
    (language) => {
      expect(
        notWrittenIn(
          ['Dear Hiring Team,', 'I led 9 nurses on night shifts at Peachtree Valley.'],
          language,
        ),
      ).toBe(true);
    },
  );

  it('finds a text mostly in English with a few words in the language asked for', () => {
    expect(
      notWrittenIn(
        ['敬具', 'I am writing to express my strong interest in the Night Charge Nurse position.'],
        'ja',
      ),
    ).toBe(true);
  });

  it.each([
    ['ja', 'Python、Kubernetes、PostgreSQLで開発。'],
    ['ru', 'Опыт: Python, Kubernetes, PostgreSQL, Go и React.'],
    ['hi', 'Python, Kubernetes और PostgreSQL में अनुभव।'],
  ])('accepts %s with many tool names in Latin letters', (language, text) => {
    expect(notWrittenIn([text], language)).toBe(false);
  });

  it("doesn't judge languages in Latin letters, or a text with no letters", () => {
    expect(notWrittenIn(['I led nurses.'], 'es')).toBe(false);
    expect(notWrittenIn(['I led nurses.'], 'en')).toBe(false);
    expect(notWrittenIn(['42'], 'ja')).toBe(false);
  });
});

describe('long names in Latin letters', () => {
  it.each([
    ['ja', 'University of Texas Health Science Center で看護学を学んだ。'],
    ['ru', 'Работала с Amazon Web Services Elastic Kubernetes Service три года.'],
    ['hi', 'Peachtree Valley Medical Center Emergency Department में काम किया।'],
  ])('accepts a long name in a %s text', (language, text) => {
    expect(notWrittenIn([text], language)).toBe(false);
  });

  it('still finds an English sentence written with capitals', () => {
    expect(notWrittenIn(['Led a team of nine nurses on night shifts.'], 'ja')).toBe(true);
    expect(notWrittenIn(['経験豊富。 I Led The Night Team Of Nine Nurses Every Week.'], 'ja')).toBe(
      true,
    );
  });
});
