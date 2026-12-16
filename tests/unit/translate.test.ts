import { describe, expect, it } from 'vitest';
import { sourceHash } from '../../scripts/lib/check-locales';
import { jsonIn, messageFor, promptFor } from '../../scripts/lib/openai-chat';
import { translateLanguage, type Chat } from '../../scripts/lib/translate';

const english = new Map([
  ['home:title', 'Alex is ready'],
  ['home:jobs', '{count, plural, one {# job} other {# jobs}}'],
  ['home:hello', 'Hello {name}'],
  ['jobs:open', 'Open'],
]);

/** A stand-in model: "translates" to upper case, and answers each step from its prompt. */
function fakeChat(options: { breakOnce?: string; drift?: string } = {}) {
  const calls: { role: string; keys: string[] }[] = [];
  let broken = false;
  const chat: Chat = ({ role, texts }) => {
    calls.push({ role, keys: Object.keys(texts) });
    const out: Record<string, string | number> = {};
    for (const [key, text] of Object.entries(texts)) {
      if (role === 'translate' || role === 'retranslate') {
        const upper = text.replace(/\b(?:jobs?|is|ready|Hello|Open)\b/g, (word) =>
          word.toUpperCase(),
        );
        out[key] = key === options.breakOnce && !broken ? ((broken = true), 'Hallo') : upper;
      } else if (role === 'back') {
        out[key] = key === options.drift ? 'Close' : text.toLowerCase();
      } else {
        out[key] = key === options.drift ? 3 : 0;
      }
    }
    return Promise.resolve(out);
  };
  return { chat, calls };
}

describe('translateLanguage', () => {
  it('translates, checks, translates back and records the English it came from', async () => {
    const { chat, calls } = fakeChat();
    const result = await translateLanguage({ language: 'de', english, chat });
    expect(result.texts.get('home:hello')).toBe('HELLO {name}');
    expect(result.texts.get('home:title')).toBe('Alex IS READY');
    expect(result.sources['home:hello']).toBe(sourceHash('Hello {name}'));
    expect(result.problems).toEqual([]);
    expect(calls.map(({ role }) => role)).toEqual(['translate', 'back', 'score']);
  });

  it('never shows the back-translation step the English', async () => {
    const seen: string[] = [];
    const { chat } = fakeChat();
    await translateLanguage({
      language: 'de',
      english,
      chat: async (request) => {
        if (request.role === 'back') seen.push(...Object.values(request.texts));
        return chat(request);
      },
    });
    expect(seen).not.toContain('Hello {name}');
    expect(seen).toContain('HELLO {name}');
  });

  it('asks again for a text that broke a placeholder', async () => {
    const { chat, calls } = fakeChat({ breakOnce: 'home:hello' });
    const result = await translateLanguage({ language: 'de', english, chat });
    expect(result.texts.get('home:hello')).toBe('HELLO {name}');
    expect(calls[1]).toEqual({ role: 'retranslate', keys: ['home:hello'] });
  });

  it('translates again a text whose meaning drifted, once', async () => {
    const { chat, calls } = fakeChat({ drift: 'jobs:open' });
    const result = await translateLanguage({ language: 'de', english, chat });
    expect(calls.filter(({ role }) => role === 'retranslate')).toEqual([
      { role: 'retranslate', keys: ['jobs:open'] },
    ]);
    // Still drifting after the second try: kept, and reported.
    expect(result.problems).toEqual(['jobs:open: meaning drifted (score 3, back: "Close")']);
  });

  it('only translates texts whose English changed, with onlyChanged', async () => {
    const { chat, calls } = fakeChat();
    const result = await translateLanguage({
      language: 'de',
      english,
      chat,
      existing: new Map([
        ['home:title', 'Alex ist bereit'],
        ['home:jobs', '{count, plural, one {# Job} other {# Jobs}}'],
        ['home:hello', 'Hallo {name}'],
        ['jobs:open', 'Öffnen'],
      ]),
      sources: {
        'home:title': sourceHash('Alex is ready'),
        'home:jobs': sourceHash('{count, plural, one {# job} other {# jobs}}'),
        'home:hello': sourceHash('Hi {name}'),
        'jobs:open': sourceHash('Open'),
      },
      onlyChanged: true,
    });
    expect(calls[0]).toEqual({ role: 'translate', keys: ['home:hello'] });
    expect(result.texts.get('home:title')).toBe('Alex ist bereit');
    expect(result.texts.get('home:hello')).toBe('HELLO {name}');
  });

  it('reports a text the model leaves out', async () => {
    const result = await translateLanguage({
      language: 'de',
      english,
      chat: ({ role, texts }) => {
        const entries = Object.entries(texts).filter(([key]) => key !== 'jobs:open');
        return Promise.resolve(
          Object.fromEntries(entries.map(([k, v]) => [k, role === 'score' ? 0 : v])),
        );
      },
    });
    expect(result.texts.has('jobs:open')).toBe(false);
    expect(result.problems).toEqual(['jobs:open: no usable translation']);
  });
});

describe('the model requests of i18n-translate', () => {
  const setup = {
    baseUrl: 'http://localhost',
    apiKey: undefined,
    model: 'm',
    checkModel: 'c',
    glossary: { terms: [{ id: 'resume', english: 'resume', forms: { de: ['Lebenslauf'] } }] },
    style: { all: 'Plain.', de: 'Use Sie.' },
    languageName: () => 'German (Deutsch)',
  };

  it('fills in the language, style and glossary', () => {
    const prompt = promptFor({ role: 'translate', language: 'de', texts: {}, context: {} }, setup);
    expect(prompt).toContain('into German (Deutsch)');
    expect(prompt).toContain('Use Sie.');
    expect(prompt).toContain('"resume": Lebenslauf');
    expect(prompt).not.toMatch(/\{\{\w+\}\}/);
  });

  it('sends the back-translation step only the translations', () => {
    expect(JSON.parse(messageFor({ role: 'back', language: 'de', texts: { a: 'Hallo' } }))).toEqual(
      {
        texts: { a: 'Hallo' },
      },
    );
  });

  it('reads a JSON object out of a fenced reply, and refuses anything else', () => {
    expect(jsonIn('```json\n{"a": "b"}\n```')).toEqual({ a: 'b' });
    expect(() => jsonIn('["a"]')).toThrow();
    expect(() => jsonIn('no')).toThrow();
  });
});

describe('isOpenRouter', () => {
  it('is true only for OpenRouter itself, over https', async () => {
    const { isOpenRouter } = await import('../../scripts/lib/openai-chat');
    expect(isOpenRouter('https://openrouter.ai/api/v1')).toBe(true);
    expect(isOpenRouter('https://openrouter.ai.example.net/v1')).toBe(false);
    expect(isOpenRouter('https://openrouter.ai@example.net/v1')).toBe(false);
    expect(isOpenRouter('http://openrouter.ai/api/v1')).toBe(false);
    expect(isOpenRouter('http://localhost:11434/v1')).toBe(false);
    expect(isOpenRouter('not a url')).toBe(false);
  });
});
