import { extname } from 'node:path';

export const DOCUMENT_KINDS = ['pdf', 'docx', 'text'] as const;
export type DocumentKind = (typeof DOCUMENT_KINDS)[number];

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
