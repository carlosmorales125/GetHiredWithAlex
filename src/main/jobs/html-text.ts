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

const BLOCK = /^(?:p|div|section|article|h[1-6]|ul|ol|table|blockquote|header|footer)$/;

/** The text of a piece of HTML, with its lines and bullets. Reads tag by tag, so it can't get stuck. */
export function htmlToText(html: string): string {
  let text = '';
  let position = 0;
  while (position < html.length) {
    const open = html.indexOf('<', position);
    if (open === -1) {
      text += html.slice(position);
      break;
    }
    text += html.slice(position, open);
    const close = html.indexOf('>', open);
    if (close === -1) break;
    position = close + 1;
    const [, slash, rawName] = /^<(\/?)([a-z][a-z\d]*)/i.exec(html.slice(open, open + 20)) ?? [];
    const name = rawName?.toLowerCase();
    if (!name) continue;
    if (!slash && (name === 'script' || name === 'style')) {
      const end = html.toLowerCase().indexOf(`</${name}`, position);
      if (end === -1) break;
      position = end;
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
    .replace(/\n{2,}(?=- )/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
