import { describe, expect, it } from 'vitest';
import {
  LANGUAGES,
  PSEUDO_RTL,
  directionOf,
  fallbackChain,
  intlLocale,
  matchLanguage,
} from '@shared/languages';

describe('languages', () => {
  it('lists the 18 languages, three of them right-to-left', () => {
    expect(LANGUAGES).toHaveLength(18);
    expect(LANGUAGES.filter((l) => l.dir === 'rtl').map((l) => l.code)).toEqual([
      'ar',
      'ur',
      'arz',
    ]);
  });

  it('keeps the pseudo-locale out of the list users see', () => {
    expect(LANGUAGES.some((l) => (l.code as string) === PSEUDO_RTL)).toBe(false);
    expect(directionOf(PSEUDO_RTL)).toBe('rtl');
  });

  it.each([
    [['pt-PT'], 'pt-PT'],
    [['pt'], 'pt-BR'],
    [['pt-AO'], 'pt-PT'],
    [['zh-CN'], 'zh-Hans'],
    [['zh-Hans-SG'], 'zh-Hans'],
    [['ar-EG'], 'arz'],
    [['ar-SA'], 'ar'],
    [['es-MX', 'en-US'], 'es'],
    [['ko-KR', 'fr-CA'], 'fr'],
    [['in-ID'], 'id'],
    [['ko-KR'], 'en'],
    [['not a tag!', 'de'], 'de'],
    [[], 'en'],
  ])('matches system languages %j to %s', (system, expected) => {
    expect(matchLanguage(system)).toBe(expected);
  });

  it('falls back through the closest language before English', () => {
    expect(fallbackChain('pt-PT')).toEqual(['pt-BR', 'en']);
    expect(fallbackChain('arz')).toEqual(['ar', 'en']);
    expect(fallbackChain('de')).toEqual(['en']);
    expect(fallbackChain('en')).toEqual([]);
  });

  it('gives Intl a tag it knows for every language', () => {
    expect(intlLocale('arz')).toBe('ar-EG');
    for (const { code } of LANGUAGES) {
      expect(Intl.DateTimeFormat.supportedLocalesOf(intlLocale(code)), code).toHaveLength(1);
    }
  });
});
