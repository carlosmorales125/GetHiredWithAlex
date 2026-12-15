import type { LetterStyle } from '@shared/letters';

export { defaultStyle, type LetterStyle } from '@shared/letters';

/** Stand-ins left by redaction, which are not words of the user's. */
const STAND_IN = /\[(?:name|contact)\]/g;
const words = new Intl.Segmenter(undefined, { granularity: 'word' });
const countWords = (text: string) =>
  [...words.segment(text.replace(STAND_IN, ' '))].filter(({ isWordLike }) => isWordLike).length;
const SENTENCE_END = /[.!?。！？؟।]+(?=\s|$)/gu;

/**
 * The paragraphs of a letter. Text from a PDF has no empty lines between them, so there a short
 * line that ends a sentence ends a paragraph, as does a greeting.
 */
function blocksOf(text: string): string[] {
  if (/\n\s*\n/.test(text)) {
    return text
      .split(/\n\s*\n/)
      .map((block) => block.trim())
      .filter(Boolean);
  }
  const lines = text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const longest = Math.max(0, ...lines.map((line) => line.length));
  const blocks: string[][] = [[]];
  for (const line of lines) {
    blocks.at(-1)!.push(line);
    const ends = /[.!?。！？؟।:]$/u.test(line) && line.length < longest * 0.8;
    if (ends || salutation(line)) blocks.push([]);
  }
  return blocks.filter((block) => block.length > 0).map((block) => block.join('\n'));
}

/** A line that greets or signs off: short, and ending with a comma, a colon or "!". */
const salutation = (line: string) =>
  /[,:!،]$/u.test(line) && countWords(line) >= 1 && countWords(line) <= 6;

/**
 * What plain code can tell about a letter: its greeting and sign-off, and the length of its
 * body. A model would only guess these.
 */
export function measureLetter(
  text: string,
): Omit<LetterStyle, 'tone' | 'opening' | 'body' | 'phrases'> {
  const blocks = blocksOf(text.replace(/\r\n?/g, '\n'));
  const first = (block: string) => block.split('\n')[0]!.trim();
  const opening = blocks.findIndex((block) => salutation(first(block)));
  // The sign-off is the last short line ending as a salutation, often with the name below it.
  let closing = -1;
  for (let at = blocks.length - 1; at > opening && closing === -1; at--) {
    if (block(at).some(salutation)) closing = at;
  }
  function block(at: number) {
    return blocks[at]!.split('\n').map((line) => line.trim());
  }
  const greeting = opening === -1 ? '' : first(blocks[opening]!);
  const signOff = closing === -1 ? '' : block(closing).find(salutation)!;
  // The greeting can share its block with the first paragraph.
  const body = blocks.slice(opening + 1, closing === -1 ? blocks.length : closing);
  const rest = opening === -1 ? '' : blocks[opening]!.split('\n').slice(1).join(' ').trim();
  const paragraphs = rest ? [rest, ...body] : body;
  const total = paragraphs.reduce((sum, paragraph) => sum + countWords(paragraph), 0);
  const sentences = paragraphs.reduce(
    (sum, paragraph) => sum + Math.max(1, paragraph.match(SENTENCE_END)?.length ?? 0),
    0,
  );
  return {
    greeting,
    signOff,
    paragraphs: Math.max(1, paragraphs.length),
    words: total,
    sentenceWords: Math.round(total / Math.max(1, sentences)),
  };
}

export interface KnownStyle {
  id: string;
  style: LetterStyle;
  letterIds: string[];
}

export interface StyleGroup {
  /** Null for a style that is new. */
  styleId: string | null;
  style: LetterStyle;
  letterIds: string[];
}

/**
 * Letters in the same tone, of about the same length and shape, are one style. The shape is
 * measured by code, so letters a small model calls the same tone still stay apart.
 */
const alike = (a: LetterStyle, b: LetterStyle) =>
  a.tone === b.tone &&
  Math.max(a.words, b.words) / Math.min(a.words, b.words) <= 1.6 &&
  Math.abs(a.paragraphs - b.paragraphs) <= 1;

const bare = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

/** The greeting and sign-off are kept as such, not again as favorite phrases. */
const tidyPhrases = (style: LetterStyle): LetterStyle => {
  const framing = [style.greeting, style.signOff].map(bare).filter(Boolean);
  return {
    ...style,
    phrases: style.phrases.filter(
      (phrase) => !framing.some((frame) => frame.includes(bare(phrase))),
    ),
  };
};

/** Adds a letter to a style: numbers become the average, the rest stays as it was. */
function merge(group: StyleGroup, id: string, style: LetterStyle): StyleGroup {
  const count = group.letterIds.length;
  const average = (key: 'paragraphs' | 'words' | 'sentenceWords') =>
    Math.round((group.style[key] * count + style[key]) / (count + 1));
  return {
    ...group,
    letterIds: [...group.letterIds, id],
    style: {
      ...group.style,
      paragraphs: average('paragraphs'),
      words: average('words'),
      sentenceWords: average('sentenceWords'),
      greeting: group.style.greeting || style.greeting,
      signOff: group.style.signOff || style.signOff,
      phrases: [...new Set([...group.style.phrases, ...style.phrases])].slice(0, 6),
    },
  };
}

/**
 * Sorts newly read letters into styles, known ones first. Plain code, so the same letters
 * always make the same styles. Returns only the styles that changed or are new.
 */
export function groupStyles(
  letters: readonly { id: string; style: LetterStyle }[],
  known: readonly KnownStyle[],
): StyleGroup[] {
  const groups: StyleGroup[] = known.map(({ id, style, letterIds }) => ({
    styleId: id,
    style,
    letterIds,
  }));
  const changed = new Set<StyleGroup>();
  for (const { id, style: found } of letters) {
    const letter = { id, style: tidyPhrases(found) };
    const at = groups.findIndex((group) => alike(group.style, letter.style));
    const group =
      at === -1
        ? { styleId: null, style: letter.style, letterIds: [letter.id] }
        : merge(groups[at]!, letter.id, letter.style);
    if (at === -1) groups.push(group);
    else {
      changed.delete(groups[at]!);
      groups[at] = group;
    }
    changed.add(group);
  }
  return groups.filter((group) => changed.has(group));
}
