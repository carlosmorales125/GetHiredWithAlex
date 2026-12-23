/** Names Windows keeps for devices, with or without an extension. */
const DEVICE = /^(?:con|prn|aux|nul|com[\d¹²³]|lpt[\d¹²³])$/i;
/** Characters one of Windows, macOS or Linux refuses in a file name, and control characters. */
const REFUSED = /[<>:"/\\|?*\p{Cc}]/gu;
/** Graphemes, so that a letter and its marks are never cut apart. */
const MAX_LENGTH = 80;
/** Linux takes 255 bytes at most, and one letter of Hindi or Telugu can take 12. */
const MAX_BYTES = 200;

const graphemes = new Intl.Segmenter('und', { granularity: 'grapheme' });

/** The first graphemes of a text that fit both limits, never part of one. */
function firstOf(text: string, length: number, bytes: number): string {
  let result = '';
  let left = bytes;
  let count = 0;
  for (const { segment } of graphemes.segment(text)) {
    left -= Buffer.byteLength(segment);
    if (count++ >= length || left < 0) break;
    result += segment;
  }
  return result;
}

/**
 * A file or folder name from words, joined with underscores, that every system accepts. It keeps
 * letters of any script, and is empty when nothing usable is left.
 */
export function safeName(parts: readonly string[]): string {
  const words = parts.join(' ').replace(REFUSED, '').split(/\s+/u).filter(Boolean).join('_');
  const short = firstOf(words, MAX_LENGTH, MAX_BYTES);
  const trimmed = short.replace(/^[._]+/u, '').replace(/[._\s]+$/u, '');
  return DEVICE.test(trimmed.split('.')[0]!) ? `_${trimmed}` : trimmed;
}

/** `Ana_María_López_Resume_Acme.pdf` */
export function documentFileName(
  words: { name: string; document: string; company: string },
  extension: 'pdf' | 'docx',
): string {
  const name = safeName([words.name, words.document, words.company]) || safeName([words.document]);
  return `${name || 'document'}.${extension}`;
}

/** How many names `uniqueFileName` tries before it gives up. */
const MAX_TRIES = 20;

/** The start of a name, cut so that `_` and `ending` still fit, without a trailing `_`. */
function cut(stem: string, ending: string): string {
  const length = MAX_LENGTH - [...graphemes.segment(ending)].length - 1;
  const bytes = MAX_BYTES - Buffer.byteLength(ending) - 1;
  return firstOf(stem, Math.max(1, length), bytes).replace(/[._\s]+$/u, '');
}

/**
 * A document's file name that `taken` doesn't have yet: the plain name, else the name with the
 * document's kind, then with a number too. The part that tells it apart is always kept: the name
 * is cut before it, so it fits the length limit. Gives up after a fixed number of tries rather
 * than overwrite a file.
 */
export function uniqueFileName(
  words: { name: string; document: string; company: string },
  extension: 'pdf' | 'docx',
  kind: string,
  taken: (fileName: string) => boolean,
): string {
  const plain = documentFileName(words, extension);
  if (!taken(plain)) return plain;
  const stem = plain.slice(0, -(extension.length + 1));
  const tag = safeName([kind]) || 'file';
  for (let tries = 1; tries <= MAX_TRIES; tries++) {
    const ending = tries === 1 ? tag : `${tag}_${tries}`;
    const name = `${cut(stem, ending)}_${ending}.${extension}`;
    if (!taken(name)) return name;
  }
  throw new Error('No free file name');
}

/**
 * One folder per application, so documents for two jobs at one company never overwrite. A long
 * name is cut before the id, which tells the folders apart.
 */
export function folderName({ company, title, id }: { company: string; title: string; id: string }) {
  const tag = id.slice(0, 8);
  const stem = cut(safeName([company, title]), tag);
  return stem ? `${stem}_${tag}` : tag;
}
