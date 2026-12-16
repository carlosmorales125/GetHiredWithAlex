import { describe, expect, it } from 'vitest';
import { checkLocales, sourceHash } from '../../scripts/lib/check-locales';
import { keyContexts } from '../../scripts/lib/key-context';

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
    [
      'a plural turned into a select',
      { home: { jobs: '{count, select, one {# empleo} other {# empleos}}' } },
      'home:jobs',
    ],
    [
      'a placeholder given a format English lacks',
      { home: { nested: { hello: 'Hola {name, number}' } } },
      'home:nested.hello',
    ],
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

describe('checkLocales with a glossary', () => {
  const glossary = {
    terms: [
      {
        id: 'resume',
        english: '\\bresumes?\\b',
        skip: ['home:resumeQueue'],
        forms: { de: ['Lebensl'], es: ['currículum', 'currículos'] },
      },
    ],
  };
  const english = { home: { open: 'Open your resume', resumeQueue: 'Resume' } };

  it('accepts a text that uses an accepted form, in any case', () => {
    const de = { home: { open: 'Öffne deinen lebenslauf', resumeQueue: 'Fortsetzen' } };
    expect(checkLocales({ en: english, de }, { glossary }).errors).toEqual([]);
  });

  it('rejects a text that uses another word for the term', () => {
    const de = { home: { open: 'Öffne deine Vita', resumeQueue: 'Fortsetzen' } };
    const { errors } = checkLocales({ en: english, de }, { glossary });
    expect(errors).toEqual(['de/home:open must use the glossary word for "resume" (Lebensl)']);
  });

  it('ignores languages the term lists no forms for', () => {
    const fr = { home: { open: 'Ouvrez votre CV', resumeQueue: 'Reprendre' } };
    expect(checkLocales({ en: english, fr }, { glossary }).errors).toEqual([]);
  });
});

describe('checkLocales between language variants', () => {
  const english = {
    home: {
      screen: 'This screen shows your files',
      a: 'Add a job posting from its link',
      b: 'Prepare the documents for you',
      c: 'Your details stay on this computer',
    },
  };

  it('rejects Brazilian words in European Portuguese, and the other way round', () => {
    const ptPT = { home: { screen: 'Esta tela mostra os seus ficheiros' } };
    const ptBR = { home: { screen: 'Esta tela mostra seus ficheiros' } };
    const { errors } = checkLocales({ en: english, 'pt-PT': ptPT, 'pt-BR': ptBR });
    expect(errors).toContain('pt-PT/home:screen uses the Brazilian word "tela"');
    expect(errors).toContain('pt-BR/home:screen uses the European word "ficheiros"');
  });

  it('rejects Egyptian Arabic that mostly repeats Modern Standard Arabic', () => {
    const ar = { home: { screen: 'س١', a: 'س٢', b: 'س٣', c: 'س٤' } };
    const same = { home: { screen: 'س١', a: 'س٢', b: 'س٣', c: 'مصري' } };
    expect(checkLocales({ en: english, ar, arz: same }).errors).toEqual([
      'arz: 3 of 4 texts are the same as Modern Standard Arabic (at most half may be)',
    ]);
    const own = { home: { screen: 'س١', a: 'م٢', b: 'م٣', c: 'م٤' } };
    expect(checkLocales({ en: english, ar, arz: own }).errors).toEqual([]);
  });
});

describe('checkLocales warnings', () => {
  const english = { home: { title: 'Settings saved', short: 'OK' } };

  it('warns about a text more than twice as long as the English', () => {
    const de = {
      home: { title: 'Die Einstellungen wurden erfolgreich gespeichert', short: 'In Ordnung' },
    };
    expect(checkLocales({ en: english, de }).warnings).toEqual([
      'de/home:title is 3.4 times as long as the English: check the layout',
    ]);
  });

  it('measures plurals by their longest form, not by all their forms together', () => {
    const plural = { home: { jobs: '{count, plural, one {# job} other {# jobs}}' } };
    const ar = {
      home: {
        jobs: '{count, plural, zero {لا وظائف} one {وظيفة} two {وظيفتان} few {# وظائف} many {# وظيفة} other {# وظيفة}}',
      },
    };
    expect(checkLocales({ en: plural, ar }).warnings).toEqual([]);
  });

  it('warns when the English changed since the translation', () => {
    const de = { home: { title: 'Gespeichert', short: 'OK' } };
    const sources = {
      de: { 'home:title': sourceHash('Settings saved'), 'home:short': sourceHash('Okay') },
    };
    expect(checkLocales({ en: english, de }, { sources }).warnings).toEqual([
      'de/home:short was translated from an older English text',
    ]);
  });
});

describe('keyContexts', () => {
  const sources = [
    {
      file: 'queue.tsx',
      text: "<Button>{t('queue.resume')}</Button>\n<p>{t(`queue.waiting.${item.waitingFor}`)}</p>",
    },
    { file: 'menu.ts', text: "label: t('menu:tray.resume')," },
  ];

  it('finds a key by its name, by its namespace and name, or by the template that builds it', () => {
    const found = keyContexts(
      ['jobs:queue.resume', 'menu:tray.resume', 'jobs:queue.waiting.notice', 'jobs:gone'],
      sources,
      { 'jobs:queue.resume': 'A verb: go on with the paused queue.' },
    );
    expect(found['jobs:queue.resume']).toEqual({
      screen: 'jobs',
      uses: ["queue.tsx: <Button>{t('queue.resume')}</Button>"],
      note: 'A verb: go on with the paused queue.',
    });
    expect(found['menu:tray.resume']!.uses).toEqual(["menu.ts: label: t('menu:tray.resume'),"]);
    expect(found['jobs:queue.waiting.notice']!.uses[0]).toContain('queue.waiting.${');
    expect(found['jobs:gone']!.uses).toEqual([]);
  });
});
