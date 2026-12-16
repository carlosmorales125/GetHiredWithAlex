import { checkLocales, sourceHash, type Glossary, type Sources } from './check-locales';
import type { KeyContext } from './key-context';

export type ChatRequest =
  | {
      role: 'translate';
      language: string;
      texts: Record<string, string>;
      context: Record<string, KeyContext>;
    }
  | {
      role: 'retranslate';
      language: string;
      texts: Record<string, string>;
      context: Record<string, KeyContext>;
      problems: Record<string, string>;
    }
  /** Only the translations: the step must not see the English it would compare with. */
  | { role: 'back'; language: string; texts: Record<string, string> }
  | {
      role: 'score';
      language: string;
      texts: Record<string, string>;
      back: Record<string, string>;
    };

/** One model call: a JSON object keyed like `texts`. Values are checked here, not trusted. */
export type Chat = (request: ChatRequest) => Promise<Record<string, unknown>>;

/** Back-translations this far from the English (0 to 3) are translated again. */
export const DRIFT = 2;
const BATCH = 60;

/** Puts "ns:a.b" keys back into nested files, as the locale files are. */
export function nest(texts: Map<string, string>): Record<string, unknown> {
  const out: Record<string, Record<string, unknown>> = {};
  for (const [key, text] of texts) {
    const [file = '', path = ''] = key.split(':');
    let node: Record<string, unknown> = (out[file] ??= {});
    const parts = path.split('.');
    for (const part of parts.slice(0, -1)) node = (node[part] ??= {}) as Record<string, unknown>;
    node[parts.at(-1)!] = text;
  }
  return out;
}

/** Each text's problems: broken placeholders, a translated name, a glossary word left out. */
function problemsOf(
  language: string,
  english: Map<string, string>,
  texts: Map<string, string>,
  glossary: Glossary | undefined,
): Map<string, string> {
  const only = new Map([...english].filter(([key]) => texts.has(key)));
  const { errors } = checkLocales({ en: nest(only), [language]: nest(texts) }, { glossary });
  const out = new Map<string, string>();
  for (const error of errors) {
    const match = /^[^/]+\/(\S+) (.*)$/.exec(error);
    if (match && texts.has(match[1]!)) out.set(match[1]!, match[2]!);
  }
  return out;
}

const textsOf = (value: Record<string, unknown>, keys: string[]) =>
  new Map(
    keys.flatMap((key) => {
      const text = value[key];
      return typeof text === 'string' && text.trim() ? [[key, text] as const] : [];
    }),
  );
const pick = <T>(map: Map<string, T>, keys: Iterable<string>) =>
  Object.fromEntries([...keys].flatMap((key) => (map.has(key) ? [[key, map.get(key)!]] : [])));

export interface TranslateOptions {
  language: string;
  english: Map<string, string>;
  chat: Chat;
  glossary?: Glossary | undefined;
  contexts?: Record<string, KeyContext> | undefined;
  /** Translations there already, with the English each came from. */
  existing?: Map<string, string> | undefined;
  sources?: Record<string, string> | undefined;
  /** Translate only texts that are missing or whose English changed. */
  onlyChanged?: boolean | undefined;
  onProgress?: ((done: number, total: number) => void) | undefined;
}

/**
 * Translates one language: translates in batches, checks each text in code, asks again for any
 * that fail, translates back without the English, scores the drift, and translates again (once)
 * whatever drifted. Returns every text it has, and what it couldn't fix.
 */
export async function translateLanguage(options: TranslateOptions) {
  const { language, english, chat, glossary, contexts = {}, existing, sources = {} } = options;
  const texts = new Map<string, string>();
  const recorded: Sources[string] = {};
  for (const [key, text] of existing ?? []) {
    if (!english.has(key)) continue;
    texts.set(key, text);
    if (sources[key]) recorded[key] = sources[key];
  }
  const todo = [...english.keys()].filter(
    (key) =>
      !options.onlyChanged || !texts.has(key) || sources[key] !== sourceHash(english.get(key)!),
  );
  const problems: string[] = [];
  const context = (keys: Iterable<string>) => pick(new Map(Object.entries(contexts)), keys);

  /** Asks once more for texts with problems; returns those that came back clean, and the rest. */
  const retry = async (wrong: Map<string, string>) => {
    const keys = [...wrong.keys()];
    if (keys.length === 0)
      return { fixed: new Map<string, string>(), failed: new Map<string, string>() };
    const answer = await chat({
      role: 'retranslate',
      language,
      texts: pick(english, keys),
      context: context(keys),
      problems: Object.fromEntries(wrong),
    });
    const fixed = textsOf(answer, keys);
    const still = problemsOf(language, english, fixed, glossary);
    const failed = new Map<string, string>();
    for (const key of keys) {
      if (fixed.has(key) && !still.has(key)) continue;
      fixed.delete(key);
      failed.set(key, still.get(key) ?? 'no usable translation');
    }
    return { fixed, failed };
  };

  /** Translates back and scores; returns what drifted, with its score and back-translation. */
  const drift = async (got: Map<string, string>) => {
    const keys = [...got.keys()];
    const out = new Map<string, { score: number; back: string }>();
    if (keys.length === 0) return out;
    const back = textsOf(await chat({ role: 'back', language, texts: pick(got, keys) }), keys);
    const scores = await chat({
      role: 'score',
      language,
      texts: pick(english, keys),
      back: pick(back, keys),
    });
    for (const key of keys) {
      const score = Number(scores[key]);
      if (Number.isFinite(score) && score >= DRIFT)
        out.set(key, { score, back: back.get(key) ?? '' });
    }
    return out;
  };

  for (let start = 0; start < todo.length; start += BATCH) {
    const keys = todo.slice(start, start + BATCH);
    const answer = await chat({
      role: 'translate',
      language,
      texts: pick(english, keys),
      context: context(keys),
    });
    const got = textsOf(answer, keys);
    const wrong = problemsOf(language, english, got, glossary);
    for (const key of keys) if (!got.has(key)) wrong.set(key, 'no usable translation');
    for (const key of wrong.keys()) got.delete(key);
    const first = await retry(wrong);
    for (const [key, text] of first.fixed) got.set(key, text);
    for (const [key, reason] of first.failed) problems.push(`${key}: ${reason}`);

    const drifted = await drift(got);
    if (drifted.size > 0) {
      const reasons = new Map(
        [...drifted].map(([key, { back }]) => [key, `meaning drifted: it reads back as "${back}"`]),
      );
      // A second try that fails the checks keeps the first translation.
      for (const [key, text] of (await retry(reasons)).fixed) got.set(key, text);
      const left = await drift(new Map([...drifted.keys()].map((key) => [key, got.get(key)!])));
      for (const [key, { score, back }] of left) {
        problems.push(`${key}: meaning drifted (score ${score}, back: "${back}")`);
      }
    }
    for (const [key, text] of got) {
      texts.set(key, text);
      recorded[key] = sourceHash(english.get(key)!);
    }
    options.onProgress?.(Math.min(start + BATCH, todo.length), todo.length);
  }
  return { texts, sources: recorded, problems };
}
