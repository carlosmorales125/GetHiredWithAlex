import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  hideContacts,
  hideDetails,
  isNeverKept,
  removeForbidden,
} from '../../src/main/harness/guards/private-details';

const spanish = readFileSync('tests/fixtures/resumes/teacher-es.txt', 'utf8');
const nurse = `Maya Okafor
Registered Nurse
1420 Juniper Street, Apt 3B, Decatur, GA 30030
(404) 555-0142 | maya.okafor@example.com | linkedin.com/in/maya-okafor-example
Experience
Charge Nurse\tJune 2020 – Present
Peachtree Valley Medical Center, Atlanta, GA
Maya Okafor was named nurse of the year in 2019-2021.`;

describe('hideDetails', () => {
  it('replaces who the person is and how to reach them', () => {
    const { text, details } = hideDetails(nurse);
    expect(text).not.toMatch(/Maya|Okafor|Juniper|555|@|linkedin/i);
    expect(text).toContain('Registered Nurse');
    expect(text).toContain('June 2020 – Present');
    expect(text).toContain('Peachtree Valley Medical Center, Atlanta, GA');
    expect(text).toContain('2019-2021');
    expect(details).toMatchObject({
      name: 'Maya Okafor',
      email: 'maya.okafor@example.com',
      phone: '(404) 555-0142',
      location: '1420 Juniper Street, Apt 3B, Decatur, GA 30030',
      links: ['linkedin.com/in/maya-okafor-example'],
    });
  });

  it('puts the real values back', () => {
    const { text, restore } = hideDetails(nurse);
    expect(restore({ lines: text.split('\n') })).toEqual({ lines: nurse.split('\n') });
    expect(restore('{{email_9}} {{other}}')).toBe(' {{other}}');
  });

  it('covers a Spanish resume, with the contact details of a reference', () => {
    const { text, details } = hideDetails(removeForbidden(spanish));
    expect(text).not.toMatch(/Lucía|Olmo|612|913|@|1988|12345678Z|casada/);
    expect(text).toContain('Profesora de Matemáticas, septiembre de 2017 - actualidad');
    expect(details.name).toBe('Lucía Fernández Ortega');
  });

  it.each([
    ['+44 20 7946 0018'],
    ['+91-98765-43210'],
    ['06 12 34 56 78'],
    ['٠١٠١٢٣٤٥٦٧٨'],
    ['090-1234-5678'],
    ['512/555/0177'],
    ['512–555–0177'],
    ['512‑555‑0177'],
    ['512\u00a0555\u00a00177'],
  ])('finds the phone number %s', (phone) => {
    expect(hideDetails(`Jane Doe\n${phone}`).text).toBe('{{name}}\n{{phone_1}}');
  });

  it.each([
    ['2015 - 2019'],
    ['03.2015 – 11.2019'],
    ['2015-03-01 – 2019-11-30'],
    ['01/2015 - 03/2019'],
    ['2015/2016 2016/2017'],
    ['Built with Node.js and ASP.NET'],
    ['Grew revenue to $12,500,000'],
    ['GPA 3.9/4.0 and 2016'],
  ])('leaves %s alone', (line) => {
    expect(hideDetails(`Jane Doe\njane.doe@example.com\n${line}`).text).toContain(line);
  });

  it.each([
    ['山田 太郎', '山田 太郎'],
    ['RÉSUMÉ\nANNA-MARIA O’NEIL', 'ANNA-MARIA O’NEIL'],
    ['Dr. Nguyễn Văn An, PhD', 'Dr. Nguyễn Văn An'],
    ['محمد علي حسن', 'محمد علي حسن'],
  ])('finds the name in %j', (start, name) => {
    expect(hideDetails(`${start}\nEngineer 2`).details.name).toBe(name);
  });

  it('hides two phone numbers that stand next to each other', () => {
    const { text, restore } = hideDetails('Jane Doe\n(404) 555-0142 (404) 555-0199');
    expect(text).not.toMatch(/\d{3}/);
    expect(restore(text)).toBe('Jane Doe\n(404) 555-0142 (404) 555-0199');
  });

  it('hides a number with a short first part', () => {
    const { text } = hideDetails('Jane Doe\nCall 0141 (555) 01772 or +44 (0)20 7946 0018');
    expect(text).not.toMatch(/0141|555|7946/);
  });

  it.each(['(11) 2012-2013', '+20 2 2012 1990', '+20 10 2012 1990'])(
    'hides %s, although it looks like years',
    (phone) => {
      expect(hideDetails(`Jane Doe\nCall ${phone}`).text).toBe('{{name}}\nCall {{phone_1}}');
    },
  );

  it('stays fast on long runs of digits', () => {
    const begin = performance.now();
    hideDetails(`Jane Doe\n${'1 '.repeat(3_000)}x\n${'2019-12-'.repeat(3_000)}x`);
    expect(performance.now() - begin).toBeLessThan(500);
  });

  it('hides the name when the email address names something else', () => {
    const top = 'Registered Nurse\nMaya Okafor\nnurse.jobs@example.com';
    expect(hideDetails(`${top}\nMercy Hospital 2`).text).not.toMatch(/Okafor/);
  });

  it('hides an address that has other details around it', () => {
    const line = '1420 Juniper Street, Decatur, GA 30030, jane@example.com, (404) 555-0142';
    const { text, details, restore } = hideDetails(`Jane Doe\n${line}`);
    expect(text).not.toMatch(/Juniper|Decatur|30030/);
    expect(details.location).toBe('1420 Juniper Street, Decatur, GA 30030');
    expect(restore(text)).toBe(`Jane Doe\n${line}`);
  });

  it.each([
    ['Registered Nurse\nMaya Okafor\nmaya.okafor@example.com', 'Maya Okafor'],
    ['Personal Details\nName: Maya Okafor\n+1 404 555 0142', 'Maya Okafor'],
    ['maya okafor\nmokafor@example.com', 'maya okafor'],
    ['Okafor\nokafor@example.com', 'Okafor'],
  ])('finds the name by its label or the email address in %j', (top, name) => {
    const { text, details } = hideDetails(`${top}\nMercy Hospital`);
    expect(details.name).toBe(name);
    expect(text).not.toMatch(/okafor/i);
  });

  it('hides every line that could be the name when it is not sure', () => {
    const { text, restore } = hideDetails('Registered Nurse\nMaya Okafor\nMercy Hospital 2');
    expect(text).not.toMatch(/Okafor/);
    expect(restore(text)).toBe('Registered Nurse\nMaya Okafor\nMercy Hospital 2');
  });

  it('keeps a title after the name apart from the address', () => {
    const { text, details } = hideDetails(
      'Jane Doe, RN | jane.doe@example.com | (404) 555-0142\nAtlanta, GA\nNurse',
    );
    expect(details).toMatchObject({ name: 'Jane Doe', location: 'Atlanta, GA' });
    expect(text).toMatch(/^\{\{name\}\}, RN/);
  });

  it('finds the name below a sidebar, with the help of the email address', () => {
    const sidebar = ['jane.doe@example.com', ...Array<string>(20).fill('Skill number one')];
    const { text, details } = hideDetails([...sidebar, 'JANE DOE', 'Nurse'].join('\n'));
    expect(details.name).toBe('JANE DOE');
    expect(text).not.toMatch(/jane|doe/i);
  });

  it("doesn't take the contact details of a reference for the person's own", () => {
    const body = Array<string>(12).fill('Cared for patients.').join('\n');
    const reference = 'REFERENCES\nCarla Ruiz, carla@example.org, (404) 555-0199, or 555-0142';
    const { text, details } = hideDetails(`Jane Doe\n${body}\n${reference}`);
    expect(details).toMatchObject({ name: 'Jane Doe', email: '', phone: '' });
    expect(text).not.toMatch(/carla@|0199|0142/);
  });

  it.each([
    ['at the top', 'Maya Okafor\nSales Manager\nsales@acme.example'],
    ['whole title', 'Sales Manager\nMaya Okafor\nsales.manager@acme.example'],
    ['an unusual title', 'Human Resources\nMaya Okafor\nhuman.resources@acme.example'],
    ['another', 'Maya Okafor\nProduct Owner\nproduct.owner@acme.example'],
    ['in Spanish', 'Gerente Ventas\nMaya Okafor\ngerente.ventas@acme.example'],
    ['before the name', 'Sales Manager\nMaya Okafor\nsales@acme.example'],
    ['far below', `Maya Okafor\nSales Manager\n${'Sold things.\n'.repeat(12)}sales@acme.example`],
  ])('hides the name when a shared mailbox spells the job title: %s', (_, resume) => {
    expect(hideDetails(resume).text).not.toMatch(/Maya|Okafor/);
  });

  it.each([
    ['a surname that is also a job', 'Minnie Driver\nhello@acme.example', /Minnie|Driver/],
    ['in German', 'Anna Lehrer\nkontakt@acme.example', /Anna|Lehrer/],
    ['in Spanish', 'Luis Contador', /Luis|Contador/],
    ['with the title on the same line', 'Maya Okafor Registered Nurse\nx1@acme.example', /Maya/],
    ['next to a title mailbox', 'Sales Manager\nAnna Driver\nsales.manager@a.example', /Anna/],
  ])('hides a name that has the words of a job title: %s', (_, resume, name) => {
    expect(hideDetails(resume).text).not.toMatch(name);
  });

  it('shows the model an obvious job title', () => {
    const top = 'Maya Okafor\nRegistered Nurse\nmaya.okafor@example.com';
    expect(hideDetails(top).text).toBe('{{name}}\nRegistered Nurse\n{{email_1}}');
  });

  it('prefers the first line over a job title that a shared mailbox spells', () => {
    const text = 'Maya Okafor\nSales Manager\nsales@acme.example';
    expect(hideDetails(text).details.name).toBe('Maya Okafor');
  });

  it("takes the person's own contact details from the end of the text", () => {
    const body = Array<string>(12).fill('Cared for patients.').join('\n');
    const { details } = hideDetails(`Jane Doe\n${body}\njane.doe@example.com\n(404) 555-0142`);
    expect(details).toMatchObject({ email: 'jane.doe@example.com', phone: '(404) 555-0142' });
  });

  it('works without any details', () => {
    expect(hideDetails('3 years of experience in sales and marketing').details).toEqual({
      name: '',
      email: '',
      phone: '',
      location: '',
      links: [],
    });
  });
});

describe('removeForbidden', () => {
  it.each([
    'Date of birth: 14/03/1988',
    'SSN: 123-45-6789',
    'Passport No.: X1234567',
    'Geburtsdatum: 14.03.1988',
    'Né le 14/03/1988',
    'Дата рождения: 14.03.1988',
    '生年月日：1988年3月14日',
    '出生日期：1988年3月',
    'تاريخ الميلاد: 14/03/1988',
    'जन्म तिथि: 14/03/1988',
    'জন্ম তারিখ: 14/03/1988',
    'తేదీ పుట్టిన: 14/03/1988'.replace('తేదీ పుట్టిన', 'పుట్టిన తేదీ'),
    'Ngày sinh: 14/03/1988',
    'Tanggal lahir: 14 Maret 1988',
    'تاریخ پیدائش: 14/03/1988',
    'CPF: 123.456.789-00',
    'Marital status: Single',
    'Religion: None',
  ])('removes %s', (line) => {
    expect(removeForbidden(`Jane Doe\n${line}\nNurse`)).toBe('Jane Doe\nNurse');
  });
  it('removes only the part that matters, and a value on the next line', () => {
    expect(removeForbidden('Jane | Born: 1988-03-14 | Austin')).toBe('Jane | Austin');
    expect(removeForbidden('Date of birth:\n14/03/1988\nNurse')).toBe('Nurse');
  });
  it.each([
    'Date of birth:\t14/03/1988\tAustin',
    'Date of birth: | 14/03/1988 | Austin',
    'Austin | Date of birth:\n14/03/1988',
    'Date of birth:\nGender:\n14/03/1988\nFemale\nAustin',
    'Date of birth: | Gender: | 14/03/1988 | Female | Austin',
    'Date of birth:\nGender: Female\n14/03/1988\nAustin',
  ])('removes a value that stands apart from its label in %j', (text) => {
    expect(removeForbidden(`${text}\nNurse`)).toBe('Austin\nNurse');
  });
  it('keeps work that uses the same words', () => {
    const line = 'Religion teacher\nGender studies, Yale\nManaged passport services: 20 staff';
    expect(removeForbidden(line)).toBe(line);
  });
});

describe('hideContacts', () => {
  const resume = {
    work: [{ company: 'Lantern', highlights: ['Cut costs 40% in 2019-2021', 'Wrote 3,000 tests'] }],
    projects: [{ name: 'Trailhead', url: 'https://trailhead.example.org/map' }],
    other: [{ title: 'References', items: ['Dana Lee, dana.lee@example.com, +1 404 555 0199'] }],
  };

  it('hides email addresses, phone numbers and links, and leaves dates and numbers', () => {
    const { value } = hideContacts(resume);
    const text = JSON.stringify(value);
    for (const hidden of ['dana.lee@example.com', '404 555 0199', 'trailhead.example.org']) {
      expect(text).not.toContain(hidden);
    }
    expect(value.work[0]!.highlights).toEqual(resume.work[0]!.highlights);
    expect(value.other[0]!.items[0]).toBe('Dana Lee, {{email_1}}, {{phone_1}}');
  });

  it('puts the values back in an answer', () => {
    const { restore } = hideContacts(resume);
    expect(restore({ said: ['Write to {{email_1}}', '{{link_1}}', '{{phone_9}}'] })).toEqual({
      said: ['Write to dana.lee@example.com', 'https://trailhead.example.org/map', ''],
    });
  });
});

describe('isNeverKept', () => {
  it('keeps a secret PIN out, but not a postal PIN code', () => {
    expect(isNeverKept('PIN', '')).toBe(true);
    expect(isNeverKept('Your card PIN', '')).toBe(true);
    expect(isNeverKept('PIN code', '')).toBe(false);
    expect(isNeverKept('Pincode', '')).toBe(false);
    expect(isNeverKept('PIN-code', '')).toBe(false);
    expect(isNeverKept('Postal PIN code', '')).toBe(false);
    expect(isNeverKept('Postal PIN', '')).toBe(false);
    expect(isNeverKept('पिन कोड', '')).toBe(false);
  });

  it("knows every country pack's ID numbers", () => {
    expect(isNeverKept("Driver's license number", '')).toBe(true);
    expect(isNeverKept('Individual Taxpayer Identification Number', '')).toBe(true);
    expect(isNeverKept('Email', 'maya@example.com')).toBe(false);
  });
});

describe('isNeverKept: ID numbers of Brazil, Japan, Egypt, Indonesia and Vietnam', () => {
  // Every number here is made up and generated to pass (or, on purpose, fail) its check.
  const never = (answer: string, question = 'Anything') => isNeverKept(question, answer);

  it('refuses a CPF, plain or written out, but not one with a wrong check digit', () => {
    for (const answer of ['38491572619', '384.915.726-19', 'Meu CPF: 384.915.726-19'])
      expect(never(answer), answer).toBe(true);
    for (const answer of ['38491572618', '384.915.726-10', '11111111111', '111.111.111-11'])
      expect(never(answer), answer).toBe(false);
  });

  it("refuses Japan's My Number, plain or in groups of four, but not a wrong check digit", () => {
    for (const answer of [
      '482719053615',
      '4827 1905 3615',
      '4827-1905-3615',
      '個人番号 482719053615',
    ])
      expect(never(answer), answer).toBe(true);
    for (const answer of ['482719053614', '4827 1905 3614'])
      expect(never(answer), answer).toBe(false);
  });

  it("refuses Egypt's national ID, but not an impossible date or governorate", () => {
    for (const answer of ['29503150123456', 'الرقم القومي ٢٩٥٠٣١٥٠١٢٣٤٥٦'])
      expect(never(answer), answer).toBe(true);
    for (const answer of [
      '29502300123456', // 30 February
      '29503150523456', // no governorate 05
      '49503150123456', // no century 4
      '39903150123456', // born in 2099
    ])
      expect(never(answer), answer).toBe(false);
  });

  it("refuses Indonesia's NIK, a woman's day plus 40, but not an impossible date", () => {
    for (const answer of [
      '3201011505980002',
      '3201015505980001',
      '3201 0155 0598 0001',
      'NIK: 3201015505980001',
    ])
      expect(never(answer), answer).toBe(true);
    for (const answer of [
      '3201013205980001', // day 32
      '3201011513980002', // month 13
      '1001011505980001', // no province 10
    ])
      expect(never(answer), answer).toBe(false);
  });

  it("refuses Vietnam's CCCD, but not an unknown province or a birth year to come", () => {
    for (const answer of ['079195012345', '0791 9501 2345', 'Số CCCD 001203012345'])
      expect(never(answer), answer).toBe(true);
    for (const answer of [
      '003195012345', // no province 003
      '079345012345', // born in 2045
      '079595012345', // born in the 22nd century
    ])
      expect(never(answer), answer).toBe(false);
  });

  it("never refuses phone numbers in each country's format, dates or order numbers", () => {
    for (const answer of [
      '+81 90-1234-5678',
      '090-1234-5678',
      '+55 11 91234-5678',
      '(11) 91234-5678',
      '+20 10 1234 5678',
      '+62 812-3456-7890',
      '+84 912 345 678',
      '0912345678',
      '2024-01-15',
      '20240115',
      'Order 123456789012',
    ])
      expect(never(answer), answer).toBe(false);
  });

  it('reads a number shaped like a phone as one only in a phone field, after "+" or as their own', () => {
    // Made up: phone numbers that happen to pass an ID number's check.
    const cases = [
      { phone: '11912340020', international: '+55 11912340020' }, // a Brazilian mobile, as a CPF
      { phone: '819012340000', international: '+819012340000' }, // Japan with 81, as a My Number
      { phone: '201012340007', international: '+201012340007' }, // Egypt with 20, as a My Number
      { phone: '84912340049', international: '+84912340049' }, // Vietnam with 84, as a CPF
      { phone: '082112345678', international: '+62 82112345678' }, // Indonesia, as a CCCD
    ];
    for (const { phone, international } of cases) {
      expect(never(phone, 'Mobile number'), phone).toBe(false);
      expect(never(phone, 'Telefone'), phone).toBe(false);
      expect(never(phone, '電話番号'), phone).toBe(false);
      expect(never(international), international).toBe(false);
      expect(isNeverKept('Anything', phone, { phones: [international] }), phone).toBe(false);
      // The same digits anywhere else are read as the ID number they could be.
      expect(never(phone), phone).toBe(true);
    }
    // In a phone field, an ID number that isn't shaped like a phone is still refused.
    expect(never('+1 555 0100, CPF 38491572619', 'Mobile number')).toBe(true);
    expect(never('+1 555 0100, CCCD 079195012345', 'Mobile number')).toBe(true);
  });

  it("reads ID numbers in the person's own email or link too, and only a PAN is let off", () => {
    const own = ['38491572619@gmail.com', 'https://example.com/in/abcpe1234f'];
    expect(isNeverKept('Email', '38491572619@gmail.com', { own })).toBe(true);
    expect(isNeverKept('Website', 'https://example.com/in/abcpe1234f', { own })).toBe(false);
  });
});
