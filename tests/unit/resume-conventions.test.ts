import { describe, expect, it } from 'vitest';
import { resumeConventions } from '@shared/countries/resume';
import { COUNTRY_PACKS, countryPackSchema, type CountryPack } from '@shared/countries';

describe('resumeConventions', () => {
  it('notes India, where a photo and date of birth are common, and leaves no spot', () => {
    expect(resumeConventions('IN')).toEqual({ note: true, spots: [] });
  });

  it('says nothing for the US, where both are left out', () => {
    expect(resumeConventions('US')).toEqual({ note: false, spots: [] });
  });

  it('notes Brazil, where a date of birth is common, and leaves no spot', () => {
    expect(resumeConventions('BR')).toEqual({ note: true, spots: [] });
  });

  it('says nothing for a country without a pack, or an unknown one', () => {
    expect(resumeConventions('DE')).toEqual({ note: false, spots: [] });
    expect(resumeConventions(null)).toEqual({ note: false, spots: [] });
  });

  it('leaves a spot for what a country expects', () => {
    const expected: CountryPack = countryPackSchema.parse({
      ...COUNTRY_PACKS.IN,
      code: 'ZZ',
      resume: { photo: 'expected', dateOfBirth: 'expected', pageSize: 'A4' },
    });
    expect(resumeConventions('ZZ', { ZZ: expected })).toEqual({
      note: true,
      spots: ['photo', 'dateOfBirth'],
    });
    const onlyBirth = countryPackSchema.parse({
      ...expected,
      resume: { photo: 'avoid', dateOfBirth: 'expected', pageSize: 'A4' },
    });
    expect(resumeConventions('ZZ', { ZZ: onlyBirth })).toEqual({
      note: true,
      spots: ['dateOfBirth'],
    });
  });
});
