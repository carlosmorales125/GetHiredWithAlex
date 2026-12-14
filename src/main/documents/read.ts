import { extname } from 'node:path';
import JSZip from 'jszip';
import mammoth from 'mammoth';
import { getDocumentProxy } from 'unpdf';
import { MAX_TEXT_LENGTH, type DocumentProblem } from '@shared/resume';
import { arrangeLines } from './arrange';

export type DocumentKind = 'pdf' | 'docx' | 'text';

export class DocumentError extends Error {
  constructor(readonly problem: DocumentProblem) {
    super(problem);
    this.name = 'DocumentError';
  }
}

/** Goes by the content where it can, because names can be wrong. Null when Alex can't read it. */
export function kindOf(fileName: string, data: Uint8Array): DocumentKind | null {
  const extension = extname(fileName).toLowerCase();
  const start = Buffer.from(data.subarray(0, 1_000)).toString('latin1');
  if (start.includes('%PDF-')) return 'pdf';
  if (start.startsWith('PK')) return extension === '.docx' ? 'docx' : null;
  const isText = ['.txt', '.md', '.markdown', '.text'].includes(extension);
  const isUtf16 = /^(ÿþ|þÿ)/.test(start);
  return isText && (isUtf16 || !start.includes('\0')) ? 'text' : null;
}

async function readPdf(data: Uint8Array): Promise<string> {
  // It takes over the bytes it is given.
  const pdf = await getDocumentProxy(data.slice()).catch((error: unknown) => {
    const locked = error instanceof Error && error.name === 'PasswordException';
    throw new DocumentError(locked ? 'locked' : 'damaged');
  });
  try {
    const lines: string[] = [];
    const links = new Set<string>();
    for (let number = 1; number <= pdf.numPages; number++) {
      const page = await pdf.getPage(number);
      const { items } = await page.getTextContent();
      lines.push(
        ...arrangeLines(
          items.flatMap((item) => {
            if (!('str' in item)) return [];
            const [a, b, , , x, y] = item.transform as number[];
            const size = Math.hypot(a!, b!) || item.height || 10;
            return [{ text: item.str, x: x!, y: y!, width: item.width, size, dir: item.dir }];
          }),
        ),
      );
      const notes = (await page.getAnnotations()) as { url?: string }[];
      for (const { url } of notes) if (url) links.add(url);
      if (lines.join('\n').length > MAX_TEXT_LENGTH) throw new DocumentError('too_long');
    }
    return withLinks(lines.join('\n'), links);
  } finally {
    await pdf.loadingTask.destroy();
  }
}

/** Adds the addresses behind words such as "LinkedIn" when they aren't in the text themselves. */
function withLinks(text: string, links: Iterable<string>): string {
  const hidden = [...links].filter((url) => {
    const address = url.replace(/^(https?:\/\/(www\.)?|mailto:|tel:)/, '').replace(/\/$/, '');
    return address && !text.includes(address);
  });
  return [text, ...hidden].join('\n');
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const decodeEntities = (text: string) =>
  text.replace(/&(amp|lt|gt|quot|apos);/g, (_, name: string) => ENTITIES[name]!);

async function readDocx(data: Uint8Array): Promise<string> {
  const buffer = Buffer.from(data);
  let html: string;
  const headers: string[] = [];
  try {
    const result = await mammoth.convertToHtml(
      { buffer },
      { convertImage: mammoth.images.imgElement(() => Promise.resolve({ src: '' })) },
    );
    html = result.value;
    // Many people put their contact details in the page header, which mammoth leaves out.
    for (const file of (await JSZip.loadAsync(buffer)).file(/^word\/header\d*\.xml$/)) {
      const xml = await file.async('string');
      const header = xml
        .replace(/<w:tab\/>/g, '\t')
        .replace(/<\/w:p>|<w:br\/>/g, '\n')
        .replace(/<[^>]+>/g, '');
      headers.push(decodeEntities(header));
    }
  } catch {
    throw new DocumentError('damaged');
  }
  const links = [...html.matchAll(/<a href="([^"#][^"]*)"/g)].map(([, url]) =>
    decodeEntities(url!),
  );
  const body = html
    .replace(/<li>/g, '- ')
    .replace(/<br \/>|<\/(p|li|h\d)>/g, '\n')
    .replace(/<[^>]+>/g, '');
  return withLinks([...new Set(headers), decodeEntities(body)].join('\n'), links);
}

function decodeText(data: Uint8Array): string {
  const [first, second] = data;
  if (first === 0xff && second === 0xfe) return new TextDecoder('utf-16le').decode(data);
  if (first === 0xfe && second === 0xff) return new TextDecoder('utf-16be').decode(data);
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(data);
  } catch {
    return new TextDecoder('windows-1252').decode(data);
  }
}

/** Reads the text of a document, one line per line. Runs in the worker: files can be hostile. */
export async function readDocument(data: Uint8Array, kind: DocumentKind): Promise<string> {
  const read = { pdf: readPdf, docx: readDocx, text: (bytes: Uint8Array) => decodeText(bytes) };
  const text = (await read[kind](data))
    .normalize('NFC')
    .split(/\r\n|\r|\n/)
    .map((line) => line.replace(/[ \u00a0]+/g, ' ').replace(/^[\s]+|[\s]+$/g, ''))
    // "•<tab>text" is a bullet, not two columns.
    .map((line) => line.replace(/^([•●▪◦·*-])\s+/, '- '))
    .filter(Boolean)
    .join('\n');
  if (!text) throw new DocumentError('no_text');
  if (text.length > MAX_TEXT_LENGTH) throw new DocumentError('too_long');
  return text;
}
