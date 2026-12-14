import { describe, expect, it } from 'vitest';
import { checkLocales } from '../../scripts/lib/check-locales';

const en = {
  home: {
    title: 'Alex is ready',
    jobs: '{count, plural, one {# job} other {# jobs}}',
    nested: { hello: 'Hello {name}' },
  },
};

describe('checkLocales', () => {
  it('accepts matching locales', () => {
    const es = {
      home: {
        title: 'Alex está listo',
        jobs: '{count, plural, one {# empleo} many {# de empleos} other {# empleos}}',
        nested: { hello: 'Hola {name}' },
      },
    };
    expect(checkLocales({ en, es })).toEqual({ errors: [], warnings: [] });
  });

  it.each([
    ['invalid ICU', { home: { jobs: '{count, plural, one {# job}' } }, 'home:jobs'],
    ['a key English lacks', { home: { extra: 'x' } }, 'home:extra'],
    ['a file English lacks', { other: { a: 'x' } }, 'other:a'],
    [
      'a renamed placeholder',
      { home: { nested: { hello: 'Hola {nombre}' } } },
      'home:nested.hello',
    ],
    ['a dropped placeholder', { home: { nested: { hello: 'Hola' } } }, 'home:nested.hello'],
    ['a translated Alex', { home: { title: 'Alejandro está listo' } }, 'home:title'],
    ['an empty text', { home: { title: ' ' } }, 'home:title'],
    ['a non-text value', { home: { title: 3 } }, 'home:title'],
  ])('rejects %s', (_name, es, where) => {
    const { errors } = checkLocales({ en, es });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain(`es/${where}`);
  });

  it('rejects broken English and unknown languages', () => {
    expect(checkLocales({ en: { home: { a: '{' } } }).errors).toHaveLength(1);
    expect(checkLocales({ en, xx: {} }).errors).toEqual(['xx: not one of the 18 languages']);
  });

  it('only warns about missing translations, unless strict', () => {
    const loose = checkLocales({ en, de: {} });
    expect(loose.errors).toEqual([]);
    expect(loose.warnings).toHaveLength(3);

    const strict = checkLocales({ en, de: {} }, { strict: true });
    // Three missing keys in German, and 16 languages with no files at all.
    expect(strict.errors).toHaveLength(3 + 16);
  });
});
