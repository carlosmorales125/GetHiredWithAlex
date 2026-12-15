/** Names Windows keeps for devices, with or without an extension. */
const DEVICE = /^(?:con|prn|aux|nul|com[\d¹²³]|lpt[\d¹²³])$/i;
/** Characters one of Windows, macOS or Linux refuses in a file name, and control characters. */
const REFUSED = /[<>:"/\\|?*\p{Cc}]/gu;
/** Graphemes, so that a letter and its marks are never cut apart. */
const MAX_LENGTH = 80;

const graphemes = new Intl.Segmenter('und', { granularity: 'grapheme' });

/**
 * A file or folder name from words, joined with underscores, that every system accepts. It keeps
 * letters of any script, and is empty when nothing usable is left.
 */
export function safeName(parts: readonly string[]): string {
  const words = parts.join(' ').replace(REFUSED, '').split(/\s+/u).filter(Boolean).join('_');
  const short = [...graphemes.segment(words)]
    .slice(0, MAX_LENGTH)
    .map(({ segment }) => segment)
    .join('');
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

/** One folder per application, so documents for two jobs at one company never overwrite. */
export function folderName({ company, title, id }: { company: string; title: string; id: string }) {
  return safeName([company, title, id.slice(0, 8)]);
}
