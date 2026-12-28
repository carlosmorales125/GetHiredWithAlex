import { describe, expect, it } from 'vitest';
import { isIdLabel, isNeverDrafted, yourselfReason } from '../../src/main/fill/yourself';
import { packFor } from '../../src/shared/countries';
import { mayKeep } from '../../src/main/personal/draft';
import { jobCountryOf } from '../../src/main/jobs/country';
import { isNeverKept, removeForbidden } from '../../src/main/harness/guards/private-details';

/** What holds in all twelve English-speaking Caribbean countries, whichever group's file a rule came from. */
const CODES = ['JM', 'BS', 'BZ', 'GY', 'TT', 'BB', 'GD', 'VC', 'AG', 'DM', 'KN', 'LC'] as const;

describe.each(CODES)('%s', (country) => {
  it.each([
    'Are you a Rastafarian?',
    'Are you Hindu?',
    'Are you Muslim?',
    'Are you Garifuna?',
    'Are you separated?',
    'Are you legally separated?',
    'Do you have a police record?',
    'Have you ever been charged with an offence?',
    'Do you have any court case pending?',
    'Are you a CARICOM national?',
    'Date of birth',
    'Marital status',
    'Religion',
  ])('leaves "%s" to the person', (label) => {
    expect(yourselfReason(label, 'en', country) ?? null).not.toBeNull();
    expect(isNeverDrafted(label)).toBe(true);
  });

  it.each(['Why did you leave your last job?', 'Describe your work with Garifuna communities.'])(
    'reads "%s" as an ordinary question',
    (label) => {
      expect(yourselfReason(label, 'en', country) ?? null).toBeNull();
      expect(mayKeep(label, 'Some words')).toBe(true);
    },
  );

  it('has a pack', () => expect(packFor(country)?.code).toBe(country));
});

describe('ID names of the twelve', () => {
  it.each([
    'NIS#',
    'NIS #',
    'TRN #:',
    'NRN#',
    'ID #',
    'Passport #',
    'National Insurance #',
    'Taxpayer Registration Number',
    'National Insurance Scheme number',
    'Guyana Unique Identification Number',
    'Medical Benefits Scheme number',
    'CARICOM skills certificate number',
  ])('never keeps an answer to "%s"', (label) => {
    expect(mayKeep(label, 'A1')).toBe(false);
    expect(isIdLabel(label)).toBe(true);
  });
  it.each(['C#', 'Years of C# experience', 'Apt #', 'Suite #', 'F#', 'Slack #general'])(
    'reads "%s" as before',
    (label) => expect(isIdLabel(label)).toBe(false),
  );
  it('takes no line about work out of a resume', () => {
    for (const line of [
      'Skills: C#, F#, SQL',
      'National Insurance Scheme, claims officer, 2015-2019',
      'NIS filing for 1200 employees',
      'NIC teaming on 12000 hosts',
      'MBS trader, 2012-2016',
      'DP 2, 45678 tonnes moved',
      'TRN 1234567, qualified teacher status',
      'Lynk, product manager, 2020-2023',
      'Registration of 12000 voters',
      'Social Security Administration 1-800-772-1213',
      'NCB, teller, 8765551234',
      'Barbados 2461234567',
      'BIR audits, 2016-2019',
      'Work permit processing for 1200 staff',
      'CSEC, 8 subjects, 2012',
    ])
      expect(removeForbidden(`Jo Murphy\n${line}\nSales`), line).toContain(line);
  });
  it('leaves the numbers of other countries as they were', () => {
    expect(isNeverKept('Anything', 'SSN: 123-45-6789', { countries: ['US'] })).toBe(true);
    expect(isNeverKept('Phone', '(876) 555-1234', { countries: ['US'] })).toBe(false);
  });
});

describe('job places in several of the twelve', () => {
  const at = (location: string) =>
    jobCountryOf({ location, url: 'https://jobs.example.com/1', formLanguage: 'en', home: null });
  it.each([
    ['Castries, Saint Lucia', 'LC'],
    ["St. John's, Antigua", 'AG'],
    ["St. George's, Grenada", 'GD'],
    ['Georgetown, Guyana', 'GY'],
    ['Georgetown, Saint Vincent and the Grenadines', 'VC'],
    ['Charlestown, Nevis', 'KN'],
    ['Roseau, Dominica', 'DM'],
    ['Kingstown, St. Vincent', 'VC'],
    ['Kingston, Jamaica', 'JM'],
    ['Santo Domingo, Dominican Republic', 'DO'],
    ['Castries or Bridgetown', null],
    ['Kingston, Jamaica or Castries, Saint Lucia', null],
    ['Barbados / Antigua and Barbuda', null],
    ['Port of Spain or Roseau', null],
    ['Georgetown', null],
  ])('%s is %s', (location, country) => expect(at(location)).toBe(country));
});
