import type { ClaimProblem } from '@shared/application';
import { digitsOf, NUMBER } from '../guards/claims';
import { numberWords } from '../guards/number-words';

/** Claims a person can state in their own words: numbers, names, skills and parts. */
const STATABLE: ReadonlySet<ClaimProblem['kind']> = new Set([
  'number',
  'name',
  'title',
  'skill',
  'entry',
]);

/** Scripts written without spaces between words. */
const WITHOUT_SPACES = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}]/u;
/** In those scripts a claim this short could be part of any word. */
const MIN_UNSPACED = 3;
/** How far from a number its words may be, in words. */
const NEAR = 3;

/** Words that name a place in the document, so a number beside them counts places, not facts. */
const PLACES = new Set([
  // en
  'bullet',
  'bullets',
  'item',
  'items',
  'line',
  'lines',
  'point',
  'points',
  'paragraph',
  'paragraphs',
  'highlight',
  'highlights',
  'one',
  'ones',
  'entry',
  'entries',
  'part',
  'parts',
  'section',
  'sections',
  'job',
  'jobs',
  'sentence',
  'sentences',
  'number',
  'no',
  // es, pt
  'viñeta',
  'viñetas',
  'punto',
  'puntos',
  'línea',
  'líneas',
  'párrafo',
  'párrafos',
  'elemento',
  'elementos',
  'ponto',
  'pontos',
  'linha',
  'linhas',
  'parágrafo',
  'parágrafos',
  'tópico',
  'tópicos',
  'frase',
  'frases',
  'número',
  'nº',
  // fr
  'puce',
  'puces',
  'ligne',
  'lignes',
  'paragraphe',
  'paragraphes',
  'élément',
  'éléments',
  'phrase',
  'phrases',
  'numéro',
  // de
  'punkt',
  'punkte',
  'zeile',
  'zeilen',
  'absatz',
  'absätze',
  'stichpunkt',
  'stichpunkte',
  'satz',
  'nummer',
  'nr',
]);
/** Ordinals: a place in a list, never a fact. */
const ORDINAL =
  /^(?:\p{Nd}+(?:st|nd|rd|th|º|ª|er|re|e|ème|\.)|first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|last|primer[oa]?|segund[oa]|tercer[oa]?|cuart[oa]|quint[oa]|primeir[oa]|terceir[oa]|quart[oa]|premier|première|deuxième|second[e]?|troisième|quatrième|cinquième|erste[nmrs]?|zweite[nmrs]?|dritte[nmrs]?|vierte[nmrs]?|fünfte[nmrs]?)$/iu;
/** Before "one", these make it a pointer ("this one"), not a count. */
const POINTERS = new Set([
  'this',
  'that',
  'the',
  'which',
  'each',
  'every',
  'last',
  'next',
  'other',
]);
/** Words too common to tie a number to what it counts. */
const STOPWORDS = new Set([
  'the',
  'and',
  'for',
  'with',
  'that',
  'this',
  'add',
  'make',
  'say',
  'said',
  'put',
  'mention',
  'write',
  'change',
  'was',
  'were',
  'are',
  'has',
  'have',
  'had',
  'from',
  'into',
  'about',
  'more',
  'less',
  'our',
  'your',
  'his',
  'her',
  'its',
  'their',
  'all',
  'any',
  'also',
  'just',
  'then',
  'than',
  'very',
  'can',
  'please',
  'alex',
  'there',
  'here',
  'what',
  'who',
  'how',
  'when',
  'sound',
  'look',
  'seem',
  'stronger',
  'better',
  'shorter',
  'longer',
  'impressive',
  'over',
  'per',
  'but',
  'not',
  'only',
  'some',
  'they',
  'them',
  'one',
  // es, pt, fr, de
  'que',
  'con',
  'por',
  'para',
  'los',
  'las',
  'del',
  'una',
  'uno',
  'mis',
  'com',
  'dos',
  'das',
  'uma',
  'les',
  'des',
  'une',
  'pour',
  'avec',
  'dans',
  'mes',
  'und',
  'der',
  'die',
  'das',
  'den',
  'dem',
  'ein',
  'eine',
  'mit',
  'für',
  'von',
  'meine',
  'mein',
]);

/** Without accents on Latin letters ("José" is "Jose"); marks in other scripts are vowels. */
const unaccent = (text: string) =>
  text
    .normalize('NFKD')
    .replace(/(\p{Script=Latin})\p{M}+/gu, '$1')
    .normalize('NFC');
const lower = (text: string) => unaccent(text).toLowerCase();
/** "engineers" and "engineer" are the same word here. */
const stem = (word: string) => (word.length > 4 ? word.replace(/(?:es|s)$/u, '') : word);

interface Token {
  text: string;
  /** Right after a "#": a place ("#2"). */
  hashed: boolean;
  /** The first word of a sentence or line, whose capital says nothing. */
  starts: boolean;
}

function tokensOf(text: string, language: string): Token[] {
  const tokens: Token[] = [];
  let previous = '';
  /** What came between the last word and this one. */
  let between = '';
  const segmenter = new Intl.Segmenter(language, { granularity: 'word' });
  for (const { segment, isWordLike } of segmenter.segment(text)) {
    if (isWordLike) {
      tokens.push({
        text: segment,
        hashed: previous.trimEnd().endsWith('#'),
        starts: tokens.length === 0 || /[.!?:;\n。！？]/u.test(between),
      });
      between = '';
    } else between += segment;
    previous = segment;
  }
  return tokens;
}

/** The numbers a word stands for: its digits, or what it says as a number word. */
function valuesOf(word: string, languages: readonly string[]): string[] {
  const digits = [...word.matchAll(NUMBER)].map(([number]) => digitsOf(number));
  return digits.length > 0
    ? digits
    : numberWords(word, [...languages, 'en']).map(({ value }) => String(value));
}

/** Words that tell what a number counts: not too short, not too common, not numbers. */
function isContent(word: string): boolean {
  if (/\p{Nd}/u.test(word)) return false;
  const letters = [...word.matchAll(/\p{L}/gu)].length;
  const enough = WITHOUT_SPACES.test(word) ? letters >= 2 : letters >= 3;
  return enough && !STOPWORDS.has(lower(word));
}

/** The content words within `NEAR` words of position `at`. */
function around(tokens: Token[], at: number): Set<string> {
  const near = new Set<string>();
  for (let i = Math.max(0, at - NEAR); i <= Math.min(tokens.length - 1, at + NEAR); i++) {
    const word = tokens[i]!.text;
    if (i !== at && isContent(word)) near.add(stem(lower(word)));
  }
  return near;
}

/** Numbers in a text with what is near each, leaving out places ("2nd bullet", "#2", "this one"). */
function countsIn(
  tokens: Token[],
  languages: readonly string[],
): { value: string; near: Set<string> }[] {
  const counts: { value: string; near: Set<string> }[] = [];
  tokens.forEach((token, at) => {
    if (token.hashed || ORDINAL.test(token.text)) return;
    const before = lower(tokens[at - 1]?.text ?? '');
    // "bullet 2", "2 bullets", "the 2 sales bullets": a place word right before it or within the
    // next three words.
    const next = [1, 2, 3].map((ahead) => lower(tokens[at + ahead]?.text ?? ''));
    if (PLACES.has(before) || next.some((word) => PLACES.has(word))) return;
    if (lower(token.text) === 'one' && POINTERS.has(before)) return;
    for (const value of valuesOf(token.text, languages)) {
      counts.push({ value, near: around(tokens, at) });
    }
  });
  return counts;
}

/** Whether `claim` is in `said` as whole words, in its own case when it has capitals. */
function saysWhole(said: string, claim: string, language: string): boolean {
  const compact = claim.replace(/\s+/gu, '');
  if (WITHOUT_SPACES.test(claim)) {
    return [...compact].length >= MIN_UNSPACED && said.replace(/\s+/gu, '').includes(compact);
  }
  const keepCase = /\p{Lu}/u.test(claim);
  const form = (text: string) => (keepCase ? unaccent(text) : lower(text));
  const words = tokensOf(claim, language).map(({ text }) => form(text));
  const tokens = tokensOf(said, language);
  const heard = tokens.map(({ text }) => form(text));
  if (words.length === 0) return false;
  // A capital at the start of a sentence says nothing: "Swift, please…" isn't the language.
  const capitalFirst = /^\p{Lu}/u.test(words[0]!);
  for (let at = 0; at + words.length <= heard.length; at++) {
    if (capitalFirst && tokens[at]!.starts) continue;
    if (words.every((word, i) => heard[at + i] === word)) return true;
  }
  return false;
}

/**
 * Which of the truth checks' problems the person stated themselves: a claim counts only when it
 * is in their own words (the redacted request), never because a model said so.
 * - Names, titles, skills and parts: as whole words, in their own case when they have capitals
 *   ("Go" isn't stated by "go ahead"); in scripts without spaces, only claims of 3 characters or
 *   more.
 * - Numbers: by value ("five" is 5), and only with a word that tells what they count next to them
 *   both in the request and in the edited text (`texts`): "a team of five" states "a team of 5".
 *   Places never count: "the 2nd bullet", "my first 3 highlights", "#2", "this one".
 * - Placeholders, copied passages, another language and claims about the company: never.
 */
export function statedFacts(
  instruction: string,
  problems: readonly ClaimProblem[],
  { languages = [], texts = [] }: { languages?: readonly string[]; texts?: readonly string[] } = {},
): { stated: ClaimProblem[]; unstated: ClaimProblem[] } {
  const language = languages[0] ?? 'en';
  const said = countsIn(tokensOf(instruction, language), languages);
  const written = texts.map((text) => countsIn(tokensOf(text, language), languages));
  const isStated = ({ kind, text }: ClaimProblem): boolean => {
    if (!STATABLE.has(kind)) return false;
    if (kind !== 'number') return saysWhole(instruction, text, language);
    const values = valuesOf(text.trim(), languages);
    return (
      values.length > 0 &&
      values.every((value) =>
        said.some(
          (heard) =>
            heard.value === value &&
            written.some((counts) =>
              counts.some(
                (there) =>
                  there.value === value && [...there.near].some((word) => heard.near.has(word)),
              ),
            ),
        ),
      )
    );
  };
  const stated: ClaimProblem[] = [];
  const unstated: ClaimProblem[] = [];
  for (const problem of problems) (isStated(problem) ? stated : unstated).push(problem);
  return { stated, unstated };
}
