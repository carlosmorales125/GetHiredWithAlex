import { describe, expect, it } from 'vitest';
import {
  LANGUAGES,
  PSEUDO_RTL,
  directionOf,
  fallbackChain,
  formLanguageOf,
  intlLocale,
  languageForModel,
  matchLanguage,
  portugueseFor,
  resolveUiLanguage,
  type LanguageCode,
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

describe('resolveUiLanguage', () => {
  const resolve = (
    setting: LanguageCode | null,
    system: string[],
    available: LanguageCode[] = ['en', 'es', 'pt-BR', 'ar'],
  ) => resolveUiLanguage({ setting, system, available });

  it('prefers the choice in settings over the system', () => {
    expect(resolve('es', ['ar-SA'])).toBe('es');
    expect(resolve(null, ['ar-SA'])).toBe('ar');
  });

  it('uses the closest language that has translations', () => {
    expect(resolve('pt-PT', [])).toBe('pt-BR');
    expect(resolve('arz', [])).toBe('ar');
    expect(resolve('de', [])).toBe('en');
  });

  it('tries the next system language when the first has no translations', () => {
    expect(resolve(null, ['de-DE', 'es-ES'])).toBe('es');
  });
});

describe('languageForModel', () => {
  it.each([
    ['ja', 'Japanese (ja)'],
    ['arz', 'Arabic (Egypt) (arz)'],
    ['pt-BR', 'Brazilian Portuguese (pt-BR)'],
    ['zh-Hans', 'Simplified Chinese (zh-Hans)'],
    ['xx', 'xx'],
  ])('names %s', (code, named) => {
    expect(languageForModel(code)).toBe(named);
  });
});

describe('which Portuguese a job is in', () => {
  it.each([
    ['pt', 'PT', 'pt-PT'],
    ['pt-BR', 'PT', 'pt-PT'],
    ['pt-AO', 'AO', 'pt-PT'],
    ['pt-BR', 'MZ', 'pt-PT'],
    ['pt', 'GQ', 'pt-PT'],
    ['pt-PT', 'BR', 'pt-BR'],
    ['pt', 'BR', 'pt-BR'],
    ['pt', null, 'pt-BR'],
    ['pt-BR', null, 'pt-BR'],
    ['pt-MZ', null, 'pt-PT'],
    ['pt-PT', null, 'pt-PT'],
    ['pt', 'US', 'pt-BR'],
    ['es', 'PT', null],
    ['', 'PT', null],
    ['pt_BR', null, null],
  ] as const)('reads %s for a job in %s as %s', (tag, country, variety) => {
    expect(portugueseFor(tag, country)).toBe(variety);
  });
});

describe('the language of a form', () => {
  it.each([
    ['pt', 'AO', 'pt-PT'],
    ['pt-BR', 'PT', 'pt-PT'],
    ['pt-PT', 'BR', 'pt-BR'],
    ['pt', null, 'pt-BR'],
    ['pt-MZ', null, 'pt-PT'],
    ['es-GQ', 'GQ', 'es'],
    ['xx', null, null],
    ['', null, null],
    ['en', 'US', 'en'],
    ['de-AT', 'AT', 'de'],
    ['zh-Hans', 'CN', 'zh-Hans'],
    ['zh-CN', 'CN', 'zh-Hans'],
    ['zh-TW', null, null],
    ['arz', 'EG', 'arz'],
    // Documents and forms in Egypt are in Modern Standard Arabic: a regional tag is no dialect.
    ['ar-EG', 'EG', 'ar'],
  ] as const)('reads %s for a job in %s as %s', (tag, country, language) => {
    expect(formLanguageOf(tag, country)).toBe(language);
  });
});
