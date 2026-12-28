import { describe, expect, it } from 'vitest';
import { labelKey } from '../../src/main/fill/field-labels';
import { PACIFIC } from '../../src/main/fill/pacific-questions';
import { isNeverDrafted, yourselfReason } from '../../src/main/fill/yourself';
import { isNeverKept, removeForbidden } from '../../src/main/harness/guards/private-details';
import { draftDetails } from '../../src/main/personal/draft';
import { clickKind } from '../../src/main/harness/guards/submit';
import { jobCountryOf } from '../../src/main/jobs/country';

/** What the review of the Pacific support found, each example kept so that it stays fixed. */
const ELSEWHERE = ['US', 'GB', 'CA', 'IN', 'AU', 'NZ', null];

describe('essay questions that hold a list', () => {
  it('are drafted on other forms', () => {
    const lost = [
      'Describe a dashboard you built (KPIs, status, alerts)',
      'Describe a recent project: goal, status, and outcome.',
      'What information do you include in weekly reports? Status, risks, blockers.',
      'Describe your logistics experience (origin, destination)',
      'What is your experience with local, national, and global campaigns?',
      'Describe the culture you thrive in (local, remote, hybrid)',
      'What is your experience with HTTP: status, headers, caching?',
      'Describe your leadership experience (school, church, work, etc.)',
      'Describe your experience in public health (vaccination, screening)',
      'Describe your nursing experience: illness, injury, trauma',
      'Describe your agile set-up: squad, tribe, chapter.',
      'Describe your work with stakeholders (landowner, council, contractor)',
      'Describe your reporting line: chief, director, manager',
    ].flatMap((label) =>
      ELSEWHERE.filter((code) => isNeverDrafted(label, code)).map((code) => `${code}: ${label}`),
    );
    // With no known country an illness in the question is left to the person.
    expect(lost).toEqual(['null: Describe your nursing experience: illness, injury, trauma']);
  });

  it('are drafted with no known country when they are about data or the job', () => {
    const lost = [
      'How would you design storage for 100 TB of data?',
      'Can you store 2 TB of data?',
      'Have you migrated a 5 TB database?',
      'Describe the largest database (in TB) you have managed.',
      'Describe your research on HIV.',
      'What is your experience with TB screening?',
      'How do you handle illness on your team?',
      "Tell us about a time you handled a workers' comp case.",
    ].filter((label) => isNeverDrafted(label));
    expect(lost).toEqual([]);
  });

  it.each([
    'How do you manage your tuberculosis?',
    'Tell us about a time you had TB while on your team',
    'Can you work with patients while pregnant?',
  ])('but never when "%s" asks about the person', (label) => {
    expect(isNeverDrafted(label)).toBe(true);
  });
});

describe('personal questions on the forms of the eleven', () => {
  const PERSONAL = [
    'Have you ever had a work-related injury?',
    'Have you ever made a claim for an injury at work?',
    'Give details of any injury claims',
    'Have you had a chest X-ray in the last 12 months?',
    'Have you ever received ACC payments?',
    'Do you have back problems?',
    'Do you take any prescription medicine?',
    'Do you have gout?',
    'Are you expecting a baby?',
    'Have you been jabbed?',
    'Share your testimony',
    'Describe your relationship with Jesus Christ',
    'Do you believe in God?',
    'Who is your bishop?',
    'Are you Assemblies of God?',
    'Are you EFKS?',
    'Have you ever been subject to a domestic violence order?',
    'Do you have a loan with the bank?',
    'Do you have any garnishments?',
    'Have you ever been in custody?',
    'Do you have any outstanding fines?',
    'Are you a student loan defaulter?',
    'Do you have child support obligations?',
    'Where do you originally come from?',
    'Which island do you call home?',
    'Is one of your parents Marshallese?',
    "Are you fa'afafine?",
    'Are you a fakaleiti?',
    'Did you serve in the Bougainville crisis?',
    'Tell us about your health',
    'Are you diabetic?',
    'Have you had surgery in the last five years?',
    'Do you have rheumatic heart disease?',
    'Have you ever been to court?',
    'Have the police ever questioned you?',
    'How many doses of the COVID-19 vaccine have you received?',
    'Are you a customary landowner?',
    'Is your spouse Palauan?',
    'Where does your family come from?',
    'Were you or your family affected by the nuclear tests?',
  ];
  it('are never drafted, in any of them', () => {
    const drafted = PERSONAL.flatMap((label) =>
      [...PACIFIC]
        .filter((code) => !isNeverDrafted(label, code))
        .map((code) => `${code}: ${label}`),
    );
    expect(drafted).toEqual([]);
  });

  it('are never drafted with no known country, for the plainest of them', () => {
    const drafted = [
      'What clan does your mother belong to?',
      'Are you a member of the LDS church?',
      'Do you belong to the Congregational Christian Church?',
      'Are you diabetic?',
      'Tell us about your health',
    ].filter((label) => !isNeverDrafted(label));
    expect(drafted).toEqual([]);
  });

  it('leave work questions to a draft', () => {
    const lost = [
      'How do you communicate with parents?',
      'Describe your experience in small business lending',
      'What does a good customer service team look like?',
      'How would you design storage for 100 TB of data?',
    ].flatMap((label) =>
      [...PACIFIC].filter((code) => isNeverDrafted(label, code)).map((code) => `${code}: ${label}`),
    );
    expect(lost).toEqual([]);
  });

  it('read a Christian name as a first name', () => {
    for (const code of [...PACIFIC, 'GB', 'JM'])
      for (const label of ['Christian Name', 'Christian name(s)', 'Christian Names'])
        expect(yourselfReason(label, 'en', code), `${code} ${label}`).toBeNull();
  });
});

const kept = (lines: string[]) => lines.filter((line) => removeForbidden(line).trim() !== line);
describe('lines of a resume', () => {
  it('that name no ID are kept', () => {
    expect(
      kept([
        'Buyer, State of Ohio: RFB No. 23-10456, road salt',
        'RFB No. 2021-0045',
        'Responded to RFB No. 123456 (Request for Bids)',
        'Wrote RFB number 45678',
        'RFB: 12345',
        'RFB #202300145 | Bridge repair | $2.4M',
        'FNPF: 330 7811',
        'Referee: Ravi Kumar, FNPF: 9991234',
        'Referee: Ravi Kumar, FNPF: 679 999 1234',
        'Referee: Ravi Kumar, FNPF: 679-9991234',
        'Referee: Peter Yama, Nambawan Super: 3095200',
        'Referee: Ana Leota, SNPF: 64900',
        'Referee: John Bosco, SINPF: 21659',
        'Referee: Sione Tau, Retirement Fund Board: 26255',
        'CTSL: 312 1999',
        'Contact FNPF: 330 7811',
        'Nambawan Super: 309 5200',
        'City Retirement Fund: 404-555-1234',
        "Chicago Teachers' Retirement Fund: 312.641.4464",
        'Teachers Retirement Fund: 404 555 1234',
        'Superannuation: 1800 640 886',
        'AustralianSuper, Superannuation: 1300 300 273',
        'Palau Social Security 488-2457',
        'FSM Social Security 320-2706',
        'RMI Social Security 625-3101',
        'Drupal nid: 4567890',
        'Drupal: fixed nid #1234567',
        'NID #12345',
        'HL7 NID: 12345',
        'Cisco NID No. 45678',
        'Surgeon, FRCS No. 45678',
        'Mr Khan, FRCS # 7012345',
        'HSBC account 1250000',
        'Barclays Bank account 2500000',
        'Bank of America account: 1500000',
        'Scotiabank account 250000',
        'Bank account 125000',
        'Grew the Westpac account 250000 to 900000',
        'Westpac account 350000 FJD',
        'KPF: 100000 AUD portfolio',
        'I-94 number 100000 filings',
        'Highway I-94 #12345',
        'I-94 #12345 paving project',
        'Employees Provident Fund Number 45000 claims',
        'Provident fund number 45000 employees',
        'National digital identity number 120000 enrolments',
        'Tax #12345',
      ]),
    ).toEqual([]);
  });

  const IDS = [
    'Bank South Pacific account 1001234567',
    'Bank of the South Pacific account 1001234567',
    'BSP: 1001234567',
    'BSP Kundu account 1001234567',
    'NBS account 1234567',
    'F.N.P.F. No. 1234567',
    'N.P.F. number: 123456',
    'National Provident Fund (NPF) 123456',
    'FNPF ID 1234567',
    'FNPF Joint Card No. 1234567',
    'FRCS Joint Card 1234567',
    'ROP ID No. 123456',
    'Samoa Digital ID 1234567890',
    'National Digital ID: 1234567890',
    'MiCare Card: 123456',
    'EVR Card: 123456789012',
    'VoterCard: 123456789012',
    'FNPF 1234567',
    'Nasfund 1234567',
    'NPF 123456',
    'KPF 12345',
    'Samoa National Provident Fund 123456',
    'Kiribati Provident Fund 12345',
    'MISSA 04-123456',
    'MISSA: 04-123456',
    'MiCare 123456',
    'ROP ID 123456',
    'VKB 123456',
    'Seaman Book 12345',
    'NID 1234567890',
    'I-94 12345678901',
    'I-94: 12345678901',
    'FNPF | 1234567',
    'FNPF:\t1234567',
    'Nasfund | 1234567',
    'SINPF | 123456',
    'NID | 1234567890',
    'SSN | 04-123456',
    'BSP Account | 1001234567',
    'CellMoni | 70123456',
    'M-PAiSA | 9991234',
    'TongaPass | 1234567890',
    'I-94 No. | 12345678901',
    'IRC No. 500123456',
    'NSL No. 1234567',
    'Birth Reg No. 1234567',
    'Seafarer Identity Document No. 12345',
    'Super fund number 123456',
    'Digicel Mobile Money 7212345',
    'Vodafone M-Tala 7212345',
  ];
  it('that hold an ID are taken out, and never kept as an answer', () => {
    expect(IDS.filter((line) => /\d/.test(removeForbidden(line)))).toEqual([]);
    expect(IDS.filter((line) => !isNeverKept('Additional information', line))).toEqual([]);
  });
});

describe('the rest of the review', () => {
  it.each([
    'Next - Submission',
    'Proceed to submission now',
    'Proceed to online submission',
    'Proceed for final submission',
    'Proceed to submission of application',
    'Proceed to submitting',
    'Proceed to submittal',
    'Skip to submission',
    'Proceed to lodgment',
    'Continue to transmit',
    'Proceed to hand in',
    'Weiter zur Einreichung',
    'Weiter zur Übermittlung',
    'Continuar al envío',
    'Siguiente: envío',
    'Próximo: envio',
  ])('"%s" is never clicked', (name) => {
    expect(clickKind({ role: 'button', name, href: null, filledOnPage: true })).not.toBe('go_on');
  });

  it.each([
    'Have you ever received compensation for an injury?',
    'Have you ever lodged an accident compensation claim?',
    "Describe your experience managing workers' compensation claims.",
  ])('"%s" is no pay wanted', (label) => {
    expect(labelKey(label)).not.toBe('salary');
  });
  it('but compensation alone still is', () => {
    expect(labelKey('Desired compensation')).toBe('salary');
  });

  it.each([
    ['og.png', null],
    ['https://example.com/x.png', null],
    ['Tarawa Terrace, NC', 'US'],
    ['Suva, Kosovo', 'XK'],
    ['Manus Island', 'PG'],
    ['Makin Island', 'KI'],
    ['Lae, PNG', 'PG'],
  ])('%s is in %s', (location, country) => {
    expect(jobCountryOf({ location, url: '', formLanguage: 'en', home: null })).toBe(country);
  });
});

describe('questions on the person that name a workplace', () => {
  const PERSONAL = [
    'Have you been injured at your workplace?',
    'Have you had surgery that affects work on site?',
    'Have you had back problems at your workplace?',
    'Have you received prescribed medication from a clinic?',
    'Have you been taken to court by clients?',
    'Can you work on site with an injury?',
    'How did you get injured at the workplace?',
    'Describe a time you sustained an injury at a site',
    'Have you ever owed student loans to a clinic?',
    'Have you a heart condition that affects site work?',
  ];
  it.each(PERSONAL)('"%s" is never drafted on the forms of the eleven', (label) => {
    expect([...PACIFIC].filter((code) => !isNeverDrafted(label, code))).toEqual([]);
  });

  it.each(PERSONAL)('the saved answer to "%s" goes into no other draft', (question) => {
    const answer = 'It happened in 2019 and I was away for many months, then came back.';
    const items = [{ id: '1', kind: 'answer', data: { question, answer } }] as never;
    expect(draftDetails(items)).toEqual([]);
  });

  it.each(PERSONAL.filter((label) => /injur|surgery/u.test(label)))(
    '"%s" is not drafted with no known country either',
    (label) => expect(isNeverDrafted(label)).toBe(true),
  );

  it('leaves questions about others a draft', () => {
    const lost = [
      'How do you handle injuries on your team?',
      'How would you support injured workers?',
    ];
    expect(
      lost.filter((label) => [null, 'FJ', 'TO', 'PW'].some((code) => isNeverDrafted(label, code))),
    ).toEqual([]);
  });
});
