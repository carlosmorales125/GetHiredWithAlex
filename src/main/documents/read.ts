import JSZip from 'jszip';
import mammoth from 'mammoth';
import { getDocumentProxy } from 'unpdf';
import { MAX_TEXT_LENGTH, type DocumentProblem } from '@shared/resume';
import { arrangeLines } from './arrange';
import type { DocumentKind } from './kind';

export class DocumentError extends Error {
  constructor(readonly problem: DocumentProblem) {
    super(problem);
    this.name = 'DocumentError';
  }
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

async function readDocx(data: Uint8Array, paragraphs = false): Promise<string> {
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
    .replace(/<\/(p|h\d)>/g, paragraphs ? '\n\n' : '\n')
    .replace(/<br \/>|<\/li>/g, '\n')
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

/**
 * Reads the text of a document, one line per line. With `paragraphs`, as for a letter, one empty
 * line is kept between paragraphs. Runs in the worker: files can be hostile.
 */
export async function readDocument(
  data: Uint8Array,
  kind: DocumentKind,
  { paragraphs = false }: { paragraphs?: boolean } = {},
): Promise<string> {
  const read = {
    pdf: readPdf,
    docx: (bytes: Uint8Array) => readDocx(bytes, paragraphs),
    text: (bytes: Uint8Array) => decodeText(bytes),
  };
  const lines = (await read[kind](data))
    .normalize('NFC')
    .split(/\r\n|\r|\n/)
    .map((line) => line.replace(/[ \u00a0]+/g, ' ').replace(/^[\s]+|[\s]+$/g, ''))
    // "•<tab>text" is a bullet, not two columns.
    .map((line) => line.replace(/^([•●▪◦·*-])\s+/, '- '));
  const text = paragraphs
    ? lines
        .filter((line, at) => line || (at > 0 && lines[at - 1]))
        .join('\n')
        .trim()
    : lines.filter(Boolean).join('\n');
  if (!text) throw new DocumentError('no_text');
  if (text.length > MAX_TEXT_LENGTH) throw new DocumentError('too_long');
  return text;
}

/** Page margins in millimeters, and the size of body text in points. */
export interface Layout {
  fontSize?: number;
  margins?: { top: number; bottom: number; left: number; right: number };
}

const attribute = (tag: string, name: string) => {
  const value = new RegExp(`w:${name}="(-?\\d+)"`).exec(tag)?.[1];
  return value === undefined ? null : Number(value);
};

/**
 * How a Word file is laid out: its margins and text size, read from the file itself. Other
 * kinds of files have nothing to read reliably.
 */
export async function readLayout(data: Uint8Array, kind: DocumentKind): Promise<Layout | null> {
  if (kind !== 'docx') return null;
  try {
    const zip = await JSZip.loadAsync(data);
    const document = (await zip.file('word/document.xml')?.async('string')) ?? '';
    const styles = (await zip.file('word/styles.xml')?.async('string')) ?? '';
    const layout: Layout = {};
    // The last section's margins are the ones of the page with the signature.
    const margin = [...document.matchAll(/<w:pgMar\b[^>]*>/g)].at(-1)?.[0];
    if (margin) {
      const side = (name: string) => {
        const twips = attribute(margin, name);
        return twips === null ? null : Math.round((Math.abs(twips) * 254) / 1440) / 10;
      };
      const [top, bottom, left, right] = ['top', 'bottom', 'left', 'right'].map(side);
      if (top !== null && bottom !== null && left !== null && right !== null) {
        layout.margins = { top: top!, bottom: bottom!, left: left!, right: right! };
      }
    }
    const normal = /<w:style\b[^>]*w:default="1"[^>]*>[\s\S]*?<\/w:style>/.exec(styles)?.[0];
    const defaults = /<w:docDefaults>[\s\S]*?<\/w:docDefaults>/.exec(styles)?.[0];
    const size = [normal, defaults]
      .map((part) => (part ? /<w:sz\b[^>]*>/.exec(part)?.[0] : undefined))
      .map((tag) => (tag ? attribute(tag, 'val') : null))
      .find((value) => value !== null);
    // Half points; sizes outside what a letter uses are left out.
    if (size && size >= 16 && size <= 32) layout.fontSize = size / 2;
    return Object.keys(layout).length > 0 ? layout : null;
  } catch {
    return null;
  }
}
