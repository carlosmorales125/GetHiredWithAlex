import { describe, expect, it } from 'vitest';
import { checkClaims, type ClaimSources } from '../../src/main/harness/guards/claims';

const sources: ClaimSources = {
  resume: [
    'Charge Nurse, Emergency Department',
    'Peachtree Valley Medical Center',
    'Lead a team of 9 nurses on night shifts in a 42-bed emergency department.',
    'Cut average triage time from 14 to 9 minutes by redesigning the intake checklist.',
    'Epic EHR',
    'Advanced Cardiovascular Life Support (ACLS)',
  ].join('\n'),
  job: ['Grady Health System', 'Night Charge Nurse', 'Pediatric Advanced Life Support (PALS)'].join(
    '\n',
  ),
  keywords: ['ACLS', 'PALS', 'Epic', 'triage'],
  language: 'en',
};
const kinds = (text: string, given = sources) =>
  checkClaims(text, given).map(({ kind, text: found }) => `${kind}: ${found}`);

describe('checkClaims', () => {
  it("doesn't take contractions or possessives for names", () => {
    expect(
      kinds('In short, I’ve led nurses, and I’m sure Grady Health System’s night team is a fit.'),
    ).toEqual([]);
  });

  it('lets through rewording of what the resume says', () => {
    expect(
      kinds(
        'Led 9 nurses through night shifts in a busy 42-bed Emergency Department, and cut triage time from 14 to 9 minutes. I use Epic every day.',
      ),
    ).toEqual([]);
  });

  it('finds numbers that the resume does not have', () => {
    expect(kinds('Led 12 nurses and cut triage time by 35%.')).toEqual([
      'number: 12',
      'number: 35',
    ]);
  });

  it('finds names of employers, schools and tools that are nowhere in the sources', () => {
    expect(kinds('Worked with the trauma team at Emory Healthcare using Cerner.')).toEqual([
      'name: Emory Healthcare',
      'name: Cerner',
    ]);
  });

  it('allows names from the posting, such as the company', () => {
    expect(kinds('I would bring this to Grady Health System as a Night Charge Nurse.')).toEqual([]);
  });

  it('finds skills from the posting that the resume does not show', () => {
    expect(kinds('Certified in ACLS and PALS, with strong triage skills.')).toEqual([
      'skill: PALS',
    ]);
  });

  it('counts a skill as shown when the resume has each of its words, in any form', () => {
    const given = {
      ...sources,
      keywords: ['ACLS certification', 'emergency nursing', 'night team', 'PALS certification'],
    };
    expect(
      kinds(
        'I hold ACLS certification, love emergency nursing, and lead the night team. PALS certification is next.',
        given,
      ),
    ).toEqual(['skill: PALS certification']);
  });

  it("doesn't take the job's own company, title or place for skills", () => {
    const given = {
      ...sources,
      job: `${sources.job}\nAtlanta, GA`,
      keywords: ['Grady Health System', 'Night Charge Nurse', 'Atlanta', 'PALS'],
      notSkills: ['Grady Health System', 'Night Charge Nurse', 'Atlanta, GA'],
    };
    expect(
      kinds('I would bring this to Grady Health System in Atlanta as Night Charge Nurse.', given),
    ).toEqual([]);
  });

  it('finds placeholders that stand for nothing', () => {
    expect(kinds('Reach me at {{email_3}}.')).toEqual(['placeholder: {{email_3}}']);
  });

  it('leaves alone words that start a sentence, and names of months and days', () => {
    expect(
      kinds('Since January, I have led night shifts. Every Monday I teach new nurses.'),
    ).toEqual([]);
  });

  it("doesn't take every noun for a name where nouns are written with capitals", () => {
    const german = { ...sources, language: 'de' };
    expect(kinds('Leitung eines Teams von 9 Pflegekräften in der Notaufnahme.', german)).toEqual(
      [],
    );
    expect(kinds('Leitung von 12 Pflegekräften.', german)).toEqual(['number: 12']);
  });
});

describe('checkClaims in scripts without capitals', () => {
  const ja = { ...sources, language: 'ja' };
  const hi = { ...sources, language: 'hi' };

  it('finds a tool in Latin letters that the sources lack, in any case', () => {
    expect(kinds('Epic EHRとkubernetesを使って、救急部門を運営しました。', ja)).toEqual([
      'name: kubernetes',
    ]);
    expect(kinds('मैंने Epic EHR और Cerner का उपयोग किया।', hi)).toEqual(['name: Cerner']);
  });

  it('lets through Latin-script words from the resume or the posting', () => {
    expect(kinds('Grady Health SystemでACLSとEpicを使いました。', ja)).toEqual([]);
    expect(kinds('मैंने Peachtree Valley Medical Center में ACLS के साथ काम किया।', hi)).toEqual([]);
  });
});

describe('checkClaims with numbers written as words', () => {
  it.each([
    ['en', 'Led a team of twelve nurses.', 'twelve'],
    ['es', 'Dirigí un equipo de doce enfermeras.', 'doce'],
    ['de', 'Leitete ein Team aus zwölf Pflegekräften.', 'zwölf'],
    ['ru', 'Руководил командой из двенадцати медсестёр.', 'двенадцати'],
    ['ja', '十二人の看護師チームを率いました。', '十二'],
    ['zh-Hans', '带领十二名护士的团队。', '十二'],
    ['hi', 'बारह नर्सों की टीम का नेतृत्व किया।', 'बारह'],
    ['ar', 'قدت فريقًا من اثني عشر ممرضًا.', 'اثني عشر'],
  ])('finds a number the resume lacks, written as a word in %s', (language, text, word) => {
    expect(kinds(text, { ...sources, language })).toEqual([`number: ${word}`]);
  });

  it.each([
    ['en', 'Led a team of nine nurses.'],
    ['fr', 'J’ai dirigé une équipe de neuf infirmières.'],
    ['ja', '九人の看護師チームを率いました。'],
    ['te', 'తొమ్మిది మంది నర్సుల బృందానికి నాయకత్వం వహించాను.'],
  ])('accepts a number the resume has, written as a word in %s', (language, text) => {
    expect(kinds(text, { ...sources, language })).toEqual([]);
  });

  it('accepts a number the resume writes as a word, given in digits', () => {
    const resume = { ...sources, resume: 'Led a team of twelve nurses.' };
    expect(kinds('Led a team of 12 nurses.', resume)).toEqual([]);
  });

  it('never counts "one", or words that also mean something else', () => {
    expect(kinds('One of the nurses who cut triage time.', sources)).toEqual([]);
    expect(kinds('Năm 2019, tôi dẫn dắt 9 y tá.', { ...sources, language: 'vi' })).toEqual([
      'number: 2019',
    ]);
    // 十分 is "very" in Chinese and Japanese.
    expect(kinds('团队十分高效。', { ...sources, language: 'zh-Hans' })).toEqual([]);
  });
});

describe('numbers written as words, after review', () => {
  it("doesn't take an English word as a number in another language", () => {
    const given = { ...sources, resume: `${sources.resume}\nReviewed charts once a week.` };
    // "once" is 11 in Spanish.
    expect(kinds('Led a team of 11 nurses.', given)).toEqual(['number: 11']);
    expect(kinds('Led a team of eleven nurses.', given)).toEqual(['number: eleven']);
  });

  it.each([
    ['de', 'Ich habe fünfundzwanzig Pflegekräfte geleitet.', 'fünfundzwanzig'],
    ['de', 'Ich habe zweihundert Betten betreut.', 'zweihundert'],
    ['es', 'Dirigí a dieciséis enfermeras.', 'dieciséis'],
    ['es', 'Dirigí a veinticinco enfermeras.', 'veinticinco'],
    ['pt-BR', 'Liderei dezesseis enfermeiros.', 'dezesseis'],
    ['ru', 'Руководила пятнадцатью медсёстрами и пятнадцать лет работала.', 'пятнадцать'],
    ['ru', 'Работала шестьдесят смен.', 'шестьдесят'],
    ['hi', 'मैंने पंद्रह नर्सों का नेतृत्व किया।', 'पंद्रह'],
    ['en', 'Served a million patients.', 'million'],
    ['en', 'Served three thousand patients.', 'three thousand'],
    ['fr', 'J’ai dirigé dix-sept infirmières.', 'dix-sept'],
    ['zh-Hans', '服务三千名患者。', '三千'],
    ['zh-Hans', '两万名用户。', '两万'],
  ])('finds a made-up number written out in %s: %s', (language, text, word) => {
    expect(kinds(text, { ...sources, language })).toContain(`number: ${word}`);
  });

  it('knows a number the resume writes out the same way', () => {
    const given = { ...sources, resume: `${sources.resume}\nServed 3,000 patients.` };
    expect(kinds('Served three thousand patients.', given)).toEqual([]);
  });

  it.each([
    ['ja', '三月から救急部門で働いています。'],
    ['zh-Hans', '十二月加入急诊科。'],
  ])('reads a month name in %s as a month, not a number', (language, text) => {
    expect(kinds(text, { ...sources, language })).toEqual([]);
  });
});

describe('names in German, where every noun has a capital', () => {
  const de = { ...sources, language: 'de' };
  it.each([
    ['Während meiner Zeit bei Siemens leitete ich das Team.', 'Siemens'],
    ['Ich habe an der Universität Heidelberg studiert.', 'Universität Heidelberg'],
    ['Ich arbeitete für Deutsche Bahn als Pflegekraft.', 'Deutsche Bahn'],
  ])('finds a made-up employer or school: %s', (text, name) => {
    expect(kinds(text, de)).toContain(`name: ${name}`);
  });

  // From the eval suite: German documents written from an English resume and posting.
  it.each([
    'Ich bringe fünf Jahre Erfahrung in der Notaufnahme mit.',
    'Mein Fokus liegt auf der Triage, mit Fokus auf Sicherheit.',
    'Ich übernehme gern den Bau von Backend-Diensten für die Station.',
    'Sehr geehrte Damen und Herren der Personalabteilung,',
    'Als Software-Entwickler arbeite ich mit Epic-Schnittstellen.',
    'Mich überzeugt, dass Ihr Team und Ihre Station auf Sicherheit achten, wie Sie schreiben.',
  ])('takes ordinary German nouns for nouns, even when the sources are English: %s', (text) => {
    expect(kinds(text, de).filter((kind) => kind.startsWith('name'))).toEqual([]);
  });

  it('still finds a made-up tool in a German compound', () => {
    expect(kinds('Ich kenne mich mit AWS-Diensten aus.', de)).toContain('name: AWS-Diensten');
  });

  it('accepts ordinary nouns and names from the sources', () => {
    expect(
      kinds(
        'Bei Peachtree Valley Medical Center leite ich nachts ein Team aus 9 Pflegekräften in der Notaufnahme.',
        de,
      ),
    ).toEqual([]);
  });
});
