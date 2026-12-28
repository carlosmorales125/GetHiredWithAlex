import { describe, expect, it } from 'vitest';
import {
  companyClaims,
  draftDetails,
  draftInput,
  draftRefusal,
  mayKeep,
} from '../../src/main/personal/draft';
import { fullProfile, item } from '../fixtures/forms/common-fields';

describe('the input for drafting an answer', () => {
  const question = item('answer', { question: 'Tell us about a hard shift.', answer: '' });
  const supervised = item('job', {
    company: 'Peachtree Valley',
    title: 'Charge Nurse',
    start: '2019-03',
    current: true,
    responsibilities: 'Ran the night shift.',
    supervisorName: 'Linda Park',
    supervisorContact: 'linda.park@example.com',
  });
  const items = [...fullProfile, question, supervised];
  const input = draftInput(question, items, null, 'en')!;

  it('needs a question', () => {
    expect(draftInput(item('answer', { question: ' ', answer: '' }), items, null, 'en')).toBeNull();
    expect(draftInput(fullProfile[0], items, null, 'en')).toBeNull();
  });

  it('leaves out an earlier answer with a Kenyan ID number in it', () => {
    const told = item('answer', {
      question: 'Tell us about yourself',
      answer: 'I am a nurse in Kisumu who loves the night shift. ID: 12345678',
    });
    const text = JSON.stringify(draftInput(question, [...items, told], null, 'en'));
    expect(text).not.toContain('12345678');
  });

  it('asks the saved question, in the given language', () => {
    expect(input).toMatchObject({ question: 'Tell us about a hard shift.', language: 'en' });
  });

  it('gives work, schools, skills and earlier answers as facts', () => {
    const details = input.details.join('\n');
    expect(details).toContain('Charge Nurse');
    expect(details).toContain('Peachtree Valley');
    expect(details).toContain('Ran the night shift.');
    expect(details).toContain('Python');
  });

  it('leaves out contact details, pay, supervisors and demographic answers', () => {
    const sent = JSON.stringify(input.details);
    for (const kept of [
      'maya.okafor@example.com',
      'Linda Park',
      'linda.park@example.com',
      '150000',
      'decline',
      'Roswell',
    ]) {
      expect(sent).not.toContain(kept);
    }
    expect(input.details.join('\n')).not.toContain('Tell us about a hard shift.');
  });

  it('still hides any known value that turns up in the text', () => {
    expect(input.known.map(({ value }) => value)).toContain('Linda Park');
  });

  it('refuses a question that holds or asks for what Alex never keeps', () => {
    expect(draftRefusal('Why this job?')).toBeNull();
    expect(draftRefusal('   ')).toBe('no_question');
    expect(draftRefusal('What is your Social Security number?')).toBe('forbidden');
    expect(draftRefusal('My SSN is 123-45-6789, why do you need it?')).toBe('forbidden');
    expect(draftRefusal('Card 4111 1111 1111 1111 for the fee')).toBe('forbidden');
  });
});

describe('what a draft says about the company', () => {
  it("finds sentences about the company's own aims, which Alex can't know", () => {
    const text = [
      "I'm excited to join Acme because my experience aligns with your focus on scalable systems.",
      'At Lantern Freight Systems, I moved 14 services to Kubernetes.',
      "I'm particularly drawn to Acme's commitment to innovation in distributed systems.",
      'This directly supports your mission to deliver reliable software.',
      'I want to build software at Acme that keeps freight moving.',
    ].join(' ');
    expect(companyClaims(text, 'Acme', 'en')).toEqual([
      "I'm excited to join Acme because my experience aligns with your focus on scalable systems.",
      "I'm particularly drawn to Acme's commitment to innovation in distributed systems.",
      'This directly supports your mission to deliver reliable software.',
    ]);
  });

  it("leaves the person's own reasons and notes alone", () => {
    expect(
      companyClaims(
        'I care about freight software, and I want to work at Acme. [Add what draws you to Acme.]',
        'Acme',
        'en',
      ),
    ).toEqual([]);
    expect(companyClaims('Your team asked for Python.', null, 'en')).toEqual([]);
  });
});

describe('answers kept for next time', () => {
  it('never sends answers to known fields to a model, such as gender or an email typed in a form', () => {
    const own = item('custom', {
      question: 'Badge color',
      answer: 'Blue, the color my old team chose for new nurses',
    });
    const gender = item('custom', { question: 'Gender', answer: 'Female' });
    const email = item('custom', { question: 'Email *', answer: 'maya@example.net' });
    const spanish = item('custom', { question: 'Género', answer: 'Mujer' });
    const details = draftDetails([own, gender, email, spanish]).join('\n');
    expect(details).toContain('Blue');
    for (const value of ['Female', 'maya@example.net', 'Mujer'])
      expect(details).not.toContain(value);
  });

  it('knows a field asked in kana, such as an address, and keeps it from a model', () => {
    const address = item('custom', {
      question: '住所（フリガナ）',
      answer: 'トウキョウトミナトク',
    });
    const company = item('custom', {
      question: '現在の勤務先（カナ）',
      answer: 'カブシキガイシャ',
    });
    const details = draftDetails([address, company]).join('\n');
    expect(details).not.toContain('トウキョウ');
    expect(details).not.toContain('カブシキ');
    expect(mayKeep('希望年収（カナ）')).toBe(false);
  });

  it('keeps the parts of an address from a model: house number, complement, registered address', () => {
    const number = item('custom', { question: 'Número', answer: '123' });
    const unit = item('custom', { question: 'Complemento', answer: 'Apto 45' });
    const ktp = item('custom', { question: 'Alamat sesuai KTP', answer: 'Jl. Melati No. 7' });
    const vn = item('custom', { question: 'Địa chỉ thường trú', answer: '12 Lê Lợi' });
    const city = item('custom', { question: 'Kota sesuai KTP', answer: 'Bandung' });
    const ward = item('custom', { question: 'Phường/Xã theo CCCD', answer: 'Bến Nghé' });
    const details = draftDetails([number, unit, ktp, vn, city, ward]).join('\n');
    for (const value of ['123', 'Apto 45', 'Jl. Melati', 'Lê Lợi', 'Bandung', 'Bến Nghé'])
      expect(details).not.toContain(value);
  });

  it('keeps no demographic, pay or work permit answer as a question of the user', () => {
    expect(mayKeep('Badge color')).toBe(true);
    expect(mayKeep("Do you have a valid driver's license?")).toBe(true);
    expect(mayKeep("Driver's license number")).toBe(false);
    expect(mayKeep('Email *')).toBe(true);
    for (const label of [
      'Gender',
      'Race/Ethnicity',
      'Veteran Status',
      'Disability',
      'Desired salary',
      'Will you require visa sponsorship?',
      'Are you legally authorized to work in the United States?',
      'Género',
    ]) {
      expect(mayKeep(label), label).toBe(false);
    }
  });
});

describe('company claims in every language', () => {
  // A claim about what Acme aims for or values, and the person's own reason, in each language.
  it.each([
    [
      'es',
      'Me atrae su misión de mover mercancías.',
      'Quiero trabajar en Acme porque me gusta la logística.',
    ],
    [
      'fr',
      'Je partage vos valeurs de transparence.',
      'Je veux travailler chez Acme pour apprendre la logistique.',
    ],
    ['pt-BR', 'Admiro a cultura da empresa.', 'Quero trabalhar na Acme porque gosto de logística.'],
    [
      'pt-PT',
      'Identifico-me com a vossa missão.',
      'Quero trabalhar na Acme porque gosto de logística.',
    ],
    [
      'de',
      'Ihr Engagement für Kunden beeindruckt mich.',
      'Ich möchte bei Acme arbeiten, weil ich Logistik mag.',
    ],
    [
      'id',
      'Saya tertarik dengan visi perusahaan Anda.',
      'Saya ingin bekerja di Acme karena saya suka logistik.',
    ],
    [
      'vi',
      'Tôi ngưỡng mộ sứ mệnh của quý công ty.',
      'Tôi muốn làm việc tại Acme vì tôi thích hậu cần.',
    ],
    [
      'ru',
      'Меня вдохновляет миссия вашей компании.',
      'Я хочу работать в Acme, потому что люблю логистику.',
    ],
    ['zh-Hans', '我非常认同贵公司的使命。', '我想在Acme工作，因为我喜欢物流。'],
    ['ja', '貴社の理念に共感しました。', '物流が好きなので、Acmeで働きたいです。'],
    ['hi', 'मुझे आपकी कंपनी का मिशन पसंद है।', 'मैं Acme में काम करना चाहता हूँ क्योंकि मुझे लॉजिस्टिक्स पसंद है।'],
    ['mr', 'मला आपल्या कंपनीचे ध्येय आवडते.', 'मला Acme मध्ये काम करायचे आहे कारण मला लॉजिस्टिक्स आवडते.'],
    [
      'bn',
      'আপনার প্রতিষ্ঠানের মূল্যবোধ আমাকে অনুপ্রাণিত করে।',
      'আমি Acme-এ কাজ করতে চাই কারণ আমি লজিস্টিক্স পছন্দ করি।',
    ],
    ['te', 'మీ సంస్థ యొక్క లక్ష్యం నాకు నచ్చింది.', 'నాకు లాజిస్టిక్స్ ఇష్టం కాబట్టి Acme లో పని చేయాలనుకుంటున్నాను.'],
    ['ar', 'تلهمني رؤيتكم للنقل الذكي.', 'أريد العمل في Acme لأنني أحب الخدمات اللوجستية.'],
    ['arz', 'عاجبني أوي رسالة الشركة.', 'عايز أشتغل في Acme عشان بحب اللوجستيات.'],
    [
      'ur',
      'مجھے آپ کی کمپنی کا مشن پسند ہے۔',
      'میں Acme میں کام کرنا چاہتا ہوں کیونکہ مجھے لاجسٹکس پسند ہے۔',
    ],
  ])(
    'marks a claim about the company in %s, and leaves the person’s own reason',
    (code, claim, own) => {
      expect(companyClaims(`${own} ${claim}`, 'Acme', code)).toEqual([claim]);
      expect(companyClaims(own, 'Acme', code)).toEqual([]);
    },
  );

  it('reads a company name with $ and regex characters as plain text', () => {
    expect(companyClaims('Ich schätze die Werte von Ca$h&Co (US).', 'Ca$h&Co (US)', 'de')).toEqual([
      'Ich schätze die Werte von Ca$h&Co (US).',
    ]);
    expect(companyClaims('Ich schätze die Werte von Acme.', '$&', 'de')).toEqual([]);
  });

  it('reads a draft only with the words of its own language, and English', () => {
    // "passion" is an aim in French, but this English sentence is the person's own.
    const own = 'At Acme I would bring my passion for logistics.';
    expect(companyClaims(own, 'Acme', 'en')).toEqual([]);
    expect(companyClaims('Your mission inspires me.', 'Acme', 'de')).toEqual([
      'Your mission inspires me.',
    ]);
  });

  it('marks a claim that names the company, in a sentence without "your"', () => {
    expect(companyClaims('Ich schätze die Werte von Acme.', 'Acme', 'de')).toEqual([
      'Ich schätze die Werte von Acme.',
    ]);
  });
});
