import { inflateSync } from 'node:zlib';

/**
 * Reads the text of a PDF the way screen readers and Acrobat do: a span's `/ActualText` replaces
 * the glyphs inside it, and `/ReversedChars` puts right-to-left runs back in reading order. pdf.js
 * ignores both, so it can't check Arabic or Devanagari, whose letters are drawn from several
 * glyphs. Only for the simple PDFs Chromium writes: no object streams, one content stream a page.
 */

interface PdfObject {
  dict: string;
  stream: Buffer | null;
}

function readObjects(pdf: Buffer): Map<number, PdfObject> {
  const text = pdf.toString('latin1');
  const objects = new Map<number, PdfObject>();
  for (const match of text.matchAll(/(\d+) 0 obj\b/g)) {
    const start = match.index + match[0].length;
    const end = text.indexOf('endobj', start);
    const body = text.slice(start, end);
    const streamAt = body.search(/stream\r?\n/);
    if (streamAt === -1) {
      objects.set(Number(match[1]), { dict: body, stream: null });
      continue;
    }
    const dataStart = start + streamAt + /stream\r?\n/.exec(body.slice(streamAt))![0].length;
    const dataEnd = text.lastIndexOf('endstream', end);
    let data = pdf.subarray(dataStart, dataEnd);
    while (data.length > 0 && (data.at(-1) === 0x0a || data.at(-1) === 0x0d)) {
      data = data.subarray(0, -1);
    }
    const dict = body.slice(0, streamAt);
    objects.set(Number(match[1]), {
      dict,
      stream: dict.includes('/FlateDecode') ? inflateSync(data) : Buffer.from(data),
    });
  }
  return objects;
}

const reference = (dict: string, key: string) => {
  const match = new RegExp(`/${key}\\s+(\\d+) 0 R`).exec(dict);
  return match ? Number(match[1]) : null;
};

const fromHex = (hex: string) => Buffer.from(hex.replace(/\s/g, ''), 'hex');

/** UTF-16 with a byte order mark, as text strings in a PDF are. */
function textString(bytes: Buffer): string {
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return bytes.subarray(2).swap16().toString('utf16le');
  return bytes.toString('latin1');
}

/** A font's map from character codes to text. */
interface ToUnicode {
  bytes: number;
  map: Map<number, string>;
}

function readToUnicode(cmap: string): ToUnicode {
  const map = new Map<number, string>();
  const space = /begincodespacerange\s*<([\da-f]+)>/i.exec(cmap);
  const bytes = space ? space[1]!.length / 2 : 1;
  const unicode = (hex: string) => fromHex(hex).swap16().toString('utf16le');
  for (const [, block = ''] of cmap.matchAll(/beginbfchar([\s\S]*?)endbfchar/g)) {
    for (const [, code = '', text = ''] of block.matchAll(/<([\da-f]+)>\s*<([\da-f]+)>/gi)) {
      map.set(parseInt(code, 16), unicode(text));
    }
  }
  for (const [, block = ''] of cmap.matchAll(/beginbfrange([\s\S]*?)endbfrange/g)) {
    for (const [, from = '', to = '', target = ''] of block.matchAll(
      /<([\da-f]+)>\s*<([\da-f]+)>\s*(<[\da-f]+>|\[[^\]]*\])/gi,
    )) {
      const start = parseInt(from, 16);
      const end = parseInt(to, 16);
      if (target.startsWith('[')) {
        [...target.matchAll(/<([\da-f]+)>/gi)].forEach(([, hex = ''], index) =>
          map.set(start + index, unicode(hex)),
        );
      } else {
        const first = fromHex(target.slice(1, -1));
        for (let code = start; code <= end; code++) {
          const value = Buffer.from(first);
          value.writeUInt16BE(
            value.readUInt16BE(value.length - 2) + code - start,
            value.length - 2,
          );
          map.set(code, value.swap16().toString('utf16le'));
        }
      }
    }
  }
  return { bytes, map };
}

type Token =
  | { kind: 'name'; value: string }
  | { kind: 'string'; value: Buffer }
  | { kind: 'number'; value: number }
  | { kind: 'open' | 'close' | 'dictOpen' | 'dictClose' }
  | { kind: 'operator'; value: string };

function* tokens(content: string): Generator<Token> {
  let at = 0;
  while (at < content.length) {
    const character = content[at]!;
    if (/\s/.test(character)) {
      at++;
    } else if (character === '%') {
      at = content.indexOf('\n', at) === -1 ? content.length : content.indexOf('\n', at);
    } else if (content.startsWith('<<', at)) {
      yield { kind: 'dictOpen' };
      at += 2;
    } else if (content.startsWith('>>', at)) {
      yield { kind: 'dictClose' };
      at += 2;
    } else if (character === '<') {
      const end = content.indexOf('>', at);
      yield { kind: 'string', value: fromHex(content.slice(at + 1, end)) };
      at = end + 1;
    } else if (character === '(') {
      let depth = 0;
      let value = '';
      for (at++; at < content.length; at++) {
        const next = content[at]!;
        if (next === '\\') {
          const escaped = content[++at]!;
          const octal = /^[0-7]{1,3}/.exec(content.slice(at))?.[0];
          if (octal) {
            value += String.fromCharCode(parseInt(octal, 8));
            at += octal.length - 1;
          } else {
            value +=
              ({ n: '\n', r: '\r', t: '\t', b: '\b', f: '\f' } as Record<string, string>)[
                escaped
              ] ?? escaped;
          }
        } else if (next === '(') {
          depth++;
          value += next;
        } else if (next === ')') {
          if (depth === 0) break;
          depth--;
          value += next;
        } else {
          value += next;
        }
      }
      at++;
      yield { kind: 'string', value: Buffer.from(value, 'latin1') };
    } else if (character === '[') {
      yield { kind: 'open' };
      at++;
    } else if (character === ']') {
      yield { kind: 'close' };
      at++;
    } else if (character === '/') {
      const name = /^\/[^\s/<>[\]()]*/.exec(content.slice(at))![0];
      yield { kind: 'name', value: name.slice(1) };
      at += name.length;
    } else {
      const word = /^[^\s/<>[\]()%]+/.exec(content.slice(at))![0];
      const number = Number(word);
      yield Number.isNaN(number)
        ? { kind: 'operator', value: word }
        : { kind: 'number', value: number };
      at += word.length;
    }
  }
}

/** Marks where one text object ends and the next begins. */
const RUN = '\u0000';

interface Frame {
  actualText: string | null;
  reversed: boolean;
  pieces: string[];
}

/** The text of each text object on each page, in the order the page draws them. */
export function readPdfRuns(pdf: Buffer): string[][] {
  const objects = readObjects(pdf);
  const pages = [...objects.values()].filter(({ dict }) => /\/Type\s*\/Page\b/.test(dict));
  return pages.map((page) => {
    const fonts = new Map<string, ToUnicode>();
    const fontDict = /\/Font\s*<<([^>]*)>>/.exec(page.dict)?.[1] ?? '';
    for (const [, name = '', number = ''] of fontDict.matchAll(/\/(\S+)\s+(\d+) 0 R/g)) {
      const font = objects.get(Number(number));
      const toUnicode = font ? reference(font.dict, 'ToUnicode') : null;
      const cmap = toUnicode === null ? null : objects.get(toUnicode)?.stream;
      if (cmap) fonts.set(name, readToUnicode(cmap.toString('latin1')));
    }
    const contents = reference(page.dict, 'Contents');
    const content =
      (contents === null ? null : objects.get(contents)?.stream)?.toString('latin1') ?? '';

    const frames: Frame[] = [{ actualText: null, reversed: false, pieces: [] }];
    const top = () => frames.at(-1)!;
    const replaced = () => frames.some(({ actualText }) => actualText !== null);
    let font: ToUnicode | undefined;
    let operands: Token[] = [];
    let array: Token[] | null = null;
    let dict: Token[] | null = null;
    const show = (bytes: Buffer) => {
      if (replaced() || !font) return;
      for (let at = 0; at + font.bytes <= bytes.length; at += font.bytes) {
        const code = font.bytes === 2 ? bytes.readUInt16BE(at) : bytes[at]!;
        top().pieces.push(font.map.get(code) ?? '');
      }
    };
    for (const token of tokens(content)) {
      if (dict) {
        if (token.kind === 'dictClose') {
          operands.push({ kind: 'name', value: JSON.stringify(dict.map(describe)) });
          dict = null;
        } else {
          dict.push(token);
        }
        continue;
      }
      if (array) {
        if (token.kind === 'close') {
          for (const item of array) if (item.kind === 'string') show(item.value);
          array = null;
          operands = [];
        } else {
          array.push(token);
        }
        continue;
      }
      if (token.kind === 'dictOpen') {
        dict = [];
        continue;
      }
      if (token.kind === 'open') {
        array = [];
        continue;
      }
      if (token.kind !== 'operator') {
        operands.push(token);
        continue;
      }
      const name = (index: number) => {
        const operand = operands[index];
        return operand?.kind === 'name' ? operand.value : '';
      };
      switch (token.value) {
        case 'Tf':
          font = fonts.get(name(0));
          break;
        case 'Tj':
        case "'":
        case '"': {
          const text = operands.at(-1);
          if (text?.kind === 'string') show(text.value);
          break;
        }
        case 'BMC':
          frames.push({ actualText: null, reversed: name(0) === 'ReversedChars', pieces: [] });
          break;
        case 'BDC': {
          const properties =
            operands[1]?.kind === 'name' ? (JSON.parse(operands[1].value) as string[]) : [];
          const at = properties.indexOf('name:ActualText');
          const actual = at === -1 ? null : properties[at + 1]!;
          frames.push({
            actualText: actual?.startsWith('string:') ? textString(fromHex(actual.slice(7))) : null,
            reversed: false,
            pieces: [],
          });
          break;
        }
        case 'EMC': {
          const frame = frames.length > 1 ? frames.pop()! : null;
          if (frame) {
            const pieces = frame.actualText === null ? frame.pieces : [frame.actualText];
            top().pieces.push(...(frame.reversed ? pieces.toReversed() : pieces));
          }
          break;
        }
        case 'ET':
          top().pieces.push(RUN);
          break;
      }
      operands = [];
    }
    return frames[0]!.pieces
      .join('')
      .split(RUN)
      .filter((run) => run !== '');
  });
}

function describe(token: Token): string {
  switch (token.kind) {
    case 'name':
      return `name:${token.value}`;
    case 'string':
      return `string:${token.value.toString('hex')}`;
    case 'number':
      return `number:${token.value}`;
    case 'operator':
      return `operator:${token.value}`;
    case 'open':
    case 'close':
    case 'dictOpen':
    case 'dictClose':
      return token.kind;
  }
}

/**
 * The words of a one-line PDF in reading order. Chromium draws each run left to right, so in a
 * right-to-left text the runs come last word first.
 */
export function readPdfLine(pdf: Buffer, dir: 'ltr' | 'rtl'): string {
  const runs = readPdfRuns(pdf).flat();
  return (dir === 'rtl' ? runs.toReversed() : runs).join('').replace(/\s+/g, ' ').trim();
}
