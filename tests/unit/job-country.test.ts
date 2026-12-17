import { describe, expect, it } from 'vitest';
import { jobCountryOf } from '../../src/main/jobs/country';

const of = (
  location: string,
  url = 'https://boards.greenhouse.io/x',
  formLanguage = 'en',
  home = null as string | null,
) => jobCountryOf({ location, url, formLanguage: formLanguage as 'en', home });

describe('jobCountryOf', () => {
  it('reads a US state code after a comma', () => {
    expect(of('Austin, TX')).toBe('US');
    expect(of('Indianapolis, IN')).toBe('US');
  });
  it('reads country names and codes', () => {
    expect(of('Berlin, Germany')).toBe('DE');
    expect(of('Remote - Deutschland')).toBe('DE');
    expect(of('DE')).toBe('DE');
    expect(of('東京, 日本')).toBe('JP');
  });
  it('tells Georgia the state from the country', () => {
    expect(of('Atlanta, Georgia')).toBe('US');
    expect(of('Georgia')).toBe('GE');
  });
  it('reads regions and well-known cities', () => {
    expect(of('Bengaluru, Karnataka')).toBe('IN');
    expect(of('Pune')).toBe('IN');
    expect(of('Remote in Ontario')).toBe('CA');
  });
  it('does not read a word like "in" as a country', () => {
    expect(of('Remote in the cloud')).toBeNull();
  });
  it('uses the site domain', () => {
    expect(of('Remote', 'https://jobs.example.co.in/x')).toBe('IN');
    expect(of('Remote', 'https://jobs.example.de/x')).toBe('DE');
    expect(of('Remote', 'https://jobs.example.co.uk/x')).toBe('GB');
    expect(of('Remote', 'https://jobs.example.com.br/x')).toBe('BR');
    expect(of('Remote', 'https://jobs.example.io/x')).toBeNull();
  });
  it('falls back to the form language, then home', () => {
    expect(of('Remote', 'https://boards.greenhouse.io/x', 'ja', 'US')).toBe('JP');
    expect(of('Remote', 'https://boards.greenhouse.io/x', 'en', 'US')).toBe('US');
    expect(of('Remote', 'https://jobs.example.io/x', 'en', null)).toBeNull();
  });
});

describe('the apply setup', () => {
  it('still loads a setup saved without a job country', async () => {
    const { fillSetupSchema } = await import('../../src/shared/apply');
    const old = {
      company: null,
      language: 'en',
      files: { resume: null, cover_letter: null },
      items: [],
      answers: [],
      resume: null,
      limits: { maxSteps: 80, maxMinutes: 20, maxCost: 0.5 },
    };
    expect(fillSetupSchema.parse(old).jobCountry ?? null).toBeNull();
    expect(fillSetupSchema.parse({ ...old, jobCountry: 'IN' }).jobCountry).toBe('IN');
  });
});
