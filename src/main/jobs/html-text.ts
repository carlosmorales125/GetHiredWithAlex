const NAMED: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  ndash: '–',
  mdash: '—',
  lsquo: '‘',
  rsquo: '’',
  ldquo: '“',
  rdquo: '”',
  bull: '•',
  hellip: '…',
  euro: '€',
  pound: '£',
};

export function decodeEntities(text: string): string {
  return text.replace(/&(?:#(\d{1,7})|#x([\da-f]{1,6})|([a-z]{2,6}));/gi, (all, dec, hex, name) => {
    if (name) return NAMED[(name as string).toLowerCase()] ?? all;
    const code = dec ? Number(dec) : parseInt(hex as string, 16);
    return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : '';
  });
}

const MAX_HTML = 2_000_000;
const BLOCK = /^(?:p|div|section|article|h[1-6]|ul|ol|table|blockquote|header|footer)$/;

/** The text of a piece of HTML, with its lines and bullets. Reads tag by tag, so it can't get stuck. */
export function htmlToText(whole: string): string {
  const html = whole.slice(0, MAX_HTML);
  let text = '';
  let position = 0;
  while (position < html.length) {
    const open = html.indexOf('<', position);
    if (open === -1) {
      text += html.slice(position);
      break;
    }
    text += html.slice(position, open);
    // Plain text has this sign too, as in "GPA < 3.0".
    const isTag = /[a-z/!?]/i.test(html.charAt(open + 1));
    const close = isTag ? html.indexOf('>', open) : open;
    if (close === -1) {
      text += html.slice(open);
      break;
    }
    if (!isTag) text += '<';
    position = close + 1;
    if (!isTag) continue;
    const [, slash, rawName] = /^<(\/?)([a-z][a-z\d]*)/i.exec(html.slice(open, open + 20)) ?? [];
    const name = rawName?.toLowerCase();
    if (!name) continue;
    if (!slash && (name === 'script' || name === 'style')) {
      const end = name === 'script' ? /<\/script/gi : /<\/style/gi;
      end.lastIndex = position;
      const found = end.exec(html);
      if (!found) break;
      position = found.index;
    } else if (name === 'br' || name === 'tr') text += '\n';
    else if (name === 'li') text += slash ? '' : '\n- ';
    else if (BLOCK.test(name)) text += '\n\n';
  }
  return tidyText(decodeEntities(text));
}

/** At most one empty line in a row, and bullets next to their text. */
export function tidyText(text: string): string {
  return text
    .replace(/[^\S\n]+/g, ' ')
    .replace(/ ?\n ?/g, '\n')
    .replace(/\n-\s+/g, '\n- ')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/\n\n(?=- )/g, '\n')
    .trim();
}
