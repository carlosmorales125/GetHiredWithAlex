import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';
import type { Block } from '../../src/main/templates/blocks';
import { textOf } from '../../src/main/templates/blocks';
import { documentDocx } from '../../src/main/templates/docx';

const blocks: Block[] = [
  { kind: 'title', text: 'Ana López' },
  { kind: 'subtitle', text: 'Charge Nurse' },
  { kind: 'contact', items: ['ana@example.com', '+1 404 555 0100'] },
  { kind: 'heading', text: 'Experience' },
  { kind: 'entry', title: 'Charge Nurse, Peachtree', meta: '2020 – 2024' },
  { kind: 'bullets', items: ['Led 9 nurses & more.', 'Cut waits by 20%.'] },
];
const options = {
  language: 'en',
  dir: 'ltr' as const,
  title: 'Ana López – Resume',
  template: 'clear' as const,
  pageSize: 'Letter' as const,
  kind: 'resume' as const,
};

async function open(data: Buffer) {
  const zip = await JSZip.loadAsync(data);
  const xml = await zip.file('word/document.xml')!.async('string');
  const core = await zip.file('docProps/core.xml')!.async('string');
  const styles = await zip.file('word/styles.xml')!.async('string');
  const texts = [...xml.matchAll(/<w:p[ >][\s\S]*?<\/w:p>/g)].map(([paragraph]) =>
    [...paragraph.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>/g)]
      .map(([, text]) => text!.replaceAll('&amp;', '&'))
      .join(''),
  );
  return { xml, core, styles, texts: texts.filter(Boolean) };
}

describe('documentDocx', () => {
  it('holds the same text as the PDF, in the same order', async () => {
    const { texts } = await open(await documentDocx(blocks, options));
    const words = texts.join('\n');
    let from = 0;
    for (const piece of textOf(blocks)) {
      const at = words.indexOf(piece, from);
      expect(at, piece).toBeGreaterThanOrEqual(from);
      from = at + piece.length;
    }
  });

  it("uses Word's own headings and lists, so its outline and screen readers work", async () => {
    const { xml } = await open(await documentDocx(blocks, options));
    expect(xml).toContain('<w:pStyle w:val="Heading1"/>');
    expect(xml).toContain('<w:pStyle w:val="Heading2"/>');
    expect(xml).toContain('<w:pStyle w:val="Heading3"/>');
    expect(xml).toContain('<w:numPr>');
    expect(xml).toMatch(/<w:pgSz w:w="12240" w:h="15840"/);
  });

  it('says its title and language, and reads right to left in Arabic', async () => {
    const { xml, core, styles } = await open(
      await documentDocx(blocks, { ...options, language: 'ar', dir: 'rtl', pageSize: 'A4' }),
    );
    expect(core).toContain('<dc:title>Ana López – Resume</dc:title>');
    expect(xml).toContain('<w:bidi/>');
    expect(xml).toContain('<w:rtl/>');
    expect(styles).toMatch(/<w:lang [^>]*w:bidi="ar"/);
    expect(xml).toMatch(/<w:pgSz w:w="11906" w:h="16838"/);
  });

  it("follows the margins and text size of the user's own letters", async () => {
    const layout = { fontSize: 11.5, margins: { top: 25.4, bottom: 25.4, left: 31.8, right: 5 } };
    const { xml, styles } = await open(
      await documentDocx(blocks, { ...options, kind: 'letter', layout }),
    );
    // Margins too small to print are raised to 10 mm.
    expect(xml).toMatch(/<w:pgMar w:top="1440" w:right="567" w:bottom="1440" w:left="1803"/);
    expect(styles).toContain('<w:sz w:val="23"/>');
  });
});
