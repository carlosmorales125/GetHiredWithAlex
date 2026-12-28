import { describe, expect, it } from 'vitest';
import { namedPlaces } from '../../src/main/fill/named-countries';
import { isNeverDrafted, yourselfReason } from '../../src/main/fill/yourself';
import { isNeverKept, removeForbidden } from '../../src/main/harness/guards/private-details';
import { jobCountryOf } from '../../src/main/jobs/country';
import { mayKeep } from '../../src/main/personal/draft';
import { isPrivateTopic } from '../../src/main/personal/private-topics';

/** What the review of the twelve Caribbean countries found, each line as it was found. */
const CODES = ['JM', 'BS', 'BZ', 'GY', 'TT', 'BB', 'GD', 'VC', 'AG', 'DM', 'KN', 'LC'] as const;
const place = (location: string, formLanguage = 'en') =>
  jobCountryOf({ location, url: '', formLanguage, home: null });
const kept = (line: string) =>
  removeForbidden(`Jo Murphy\nEngineer\n${line}\nBuilt bridges`).includes(line.split('\n').at(-1)!);

describe('places', () => {
  it.each([
    ['Castries, St. Lucia, WI', 'LC'],
    ['St. Lucia, WI', 'LC'],
    ['Basseterre, St. Kitts, WI', 'KN'],
    ['Nevis, WI', 'KN'],
    ["St. John's, Antigua, WI", 'AG'],
    ['Antigua and Barbuda, WI', 'AG'],
    ['Roseau, Dominica, WI', 'DM'],
    ['Nassau, Bahamas, WI', 'BS'],
    ['Milwaukee, WI', 'US'],
    ['Nassau, Germany', 'DE'],
    ['Nassau, Rheinland-Pfalz', 'DE'],
    ['Bridgetown, Cape Town', 'ZA'],
    ['Harbour Island', 'BS'],
    ['Cat Island', 'BS'],
    ['Kingston & St. Andrew', 'JM'],
    ['Kingston and St. Andrew', 'JM'],
    ['Mona, Kingston', 'JM'],
    ['Kingston, JA', 'JM'],
    ['Antigua, Guatemala City', 'GT'],
    ['Grenada, Spain', 'ES'],
    ['Kingston, NY', 'US'],
    ['Kingston, Ontario', 'CA'],
    ['Reykjavik, Island', 'IS'],
  ])('reads "%s" as %s', (location, country) => expect(place(location)).toBe(country));

  it('settles a shared name by the language tag of the posting', () => {
    expect(place('Kingston', 'en-JM')).toBe('JM');
    expect(place('Georgetown', 'en-GY')).toBe('GY');
    expect(place('Kingston')).toBeNull();
  });
});

describe('leave to work', () => {
  it.each([
    ['Trinidad & Tobago', 'TT'],
    ['Trinidad/Tobago', 'TT'],
    ['Antigua/Barbuda', 'AG'],
    ['Antigua & Barbuda', 'AG'],
    ['St Kitts/Nevis', 'KN'],
    ['St. Kitts & Nevis', 'KN'],
    ['St. Vincent & the Grenadines', 'VC'],
  ])('reads "%s" as one country', (name, country) => {
    const { countries, elsewhere } = namedPlaces(`Are you authorized to work in ${name}?`);
    expect([...countries]).toEqual([country]);
    expect(elsewhere).toBe(false);
  });
  it.each(['Nevis, MN', 'Bridgetown, NJ', 'Jamaica, NY', 'Grenada, MS', 'Jamaica, New York'])(
    'never takes "%s" for the island',
    (name) => {
      const { countries } = namedPlaces(`Are you authorized to work in ${name}?`);
      for (const code of CODES) expect(countries.has(code)).toBe(false);
    },
  );
});

describe('resumes', () => {
  it.each([
    'NIS 2022/2555',
    'Compliance: GDPR 2016/679 | NIS 2016/1148',
    'NIS 21000 Novi Sad',
    'Reference: Ann Lee, Social Security 410-965-1234',
    'Social Security 1-800-772-1213',
    'Lynk\n404-555-1234',
    'MMG\n212-555-1234',
    'MMG +61 3 9288 0888',
    'Nautical Institute DP No. 45678',
    'DPO Certificate, DP No. 45678',
    'Skills Certificate No. 45678, Red Seal Welder',
    'Forklift driving permit No. 45678',
    'Forklift driver permit # 45678',
    'ISO registration number 210315-0042',
    'Vehicle registration 991231-4321',
    'Permit to work: Work Permit No. 4521, boiler repair',
    'PTW: work permit no. 1234',
    'Hot Work: Work Permit No. 1234',
    'hot-work permit no. 1234',
    'Building work permit No. 1234',
    'Street work permit No. 1234',
    'Reconciled bank account 125430 JMD',
    'PCI DSS No. 12345',
    'Small business, Tax ID No. 45-1234567',
    'AWS NIC # 45678',
    'Cape Registration No. 45678',
  ])('keeps "%s"', (line) => expect(kept(line)).toBe(true));

  it.each([
    'DP 123456A',
    'BIR 123456789',
    'BIR file 1234567890',
    'NIB 12345678',
    'NIS Registration No. A123456',
    'NIS Reg. No. 12345678',
    'Social Security Registration No. 123456',
    'Social Security Board Number 123456',
    'NIS-A123456',
    'NIS=A123456',
    'NIS | A123456',
    'NIS\tA123456',
    'Social Security | 000123456',
    'IRD No.\n123456',
    'Passport No.\nA1234567',
    'Passport Number\nA1234567',
    'ID: 900101-1234',
    'Identification No. 900101-1234',
    'Identification Card No. 19900101234',
    'IRD No. 123456',
    'NIDS: 123456789',
    'Medical Benefits: 123456',
    'Passport no A 123 4567',
    'Lynk account 876 555 1234',
    'MMG account: 6091234',
    'CIBC account 1001234567',
    'First Citizens account 1234567',
    'Certificate of Recognition of CARICOM Skills Qualification No. 1234',
  ])('takes "%s" out', (line) => expect(kept(line)).toBe(false));
});

describe('questions about the person', () => {
  it.each(CODES)('are left to the person in %s', (country) => {
    for (const label of [
      'CARICOM status',
      'CSME status',
      'Are you a CARICOM skilled national?',
      'Do you hold a CARICOM Skills Certificate?',
      'CSME Skills Certificate',
      'Do you have CARICOM free movement status?',
      'Do you possess a CSME certificate?',
      'Do you have any chronic illnesses?',
      'Chronic illnesses',
      'Do you have diabetes or hypertension?',
      'Are you a Seventh-day Adventist?',
      'Do you observe the Sabbath?',
      'Place of worship',
      'Name of church',
      'Church affiliation',
      'Any criminal matters pending?',
      'Are you known to the police?',
      "Children's ages",
      'Who do you live with?',
      'Do you use ganja?',
      'Do you use marijuana?',
    ]) {
      expect(yourselfReason(label, 'en', country) ?? null, label).not.toBeNull();
      expect(isNeverDrafted(label), label).toBe(true);
    }
  });
  it('are left to the person in Trinidad and Tobago by its whole name', () => {
    const label = 'Are you a Trinidad and Tobago national?';
    expect(yourselfReason(label, 'en', 'TT') ?? null).not.toBeNull();
    expect(isNeverDrafted(label)).toBe(true);
  });

  it.each([
    'Describe your work with clients who have been deported',
    'Do you have experience with clients who have been deported?',
    'Describe your experience with demerit points in fleet management',
    'Have you ever worked with certificates of character?',
    'Do you have any police report writing experience?',
    'What island are you based on?',
    'Describe your work with patients who have chronic illnesses',
    'Describe a church program you ran',
  ])('are never seen in "%s"', (label) => expect(isPrivateTopic(label)).toBe(false));

  it('keeps a British teacher’s reference number', () =>
    expect(mayKeep('Teacher Reference Number (TRN)', '1234567')).toBe(true));
});

/** Seven figures, three and four, are also a phone at home: after a number word they are the ID. */
describe('an ID written like a phone', () => {
  it.each([
    'DP No. 1234567',
    'DP No. 123-4567',
    'D.P. number: 1234567',
    'Social Security No. 1234567',
    'Social Security number: 123-4567',
    'ID card No. 1234567',
    'ID card number 123-4567',
    'NIS No. 1234567',
    'Medical Benefits No. 1234567',
  ])('"%s" is neither left on a resume nor kept as an answer', (line) => {
    expect(kept(line)).toBe(false);
    expect(isNeverKept('Other details', line)).toBe(true);
  });

  it.each(['Social Security Administration 1-800-772-1213', 'Social Security office tel 465-2838'])(
    'a phone stays: "%s"',
    (line) => expect(kept(line)).toBe(true),
  );
});
