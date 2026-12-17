import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  LevelFormat,
  Packer,
  Paragraph,
  TextRun,
  type IRunOptions,
} from 'docx';
import type { Block } from './blocks';
import { marginsOf, textSizeOf, type PageOptions, type Template } from './html';

/** Sizes in half points, as Word counts them. */
const SIZES: Record<Template, { text: number; name: number; heading: number; gap: number }> = {
  clear: { text: 21, name: 44, heading: 25, gap: 220 },
  compact: { text: 20, name: 36, heading: 22, gap: 160 },
};
/** Twentieths of a point. */
const PAGES = { Letter: { width: 12240, height: 15840 }, A4: { width: 11906, height: 16838 } };
const INCH = 1440;

/**
 * Word has no fallback between fonts, so these are the ones most computers have. The PDF uses the
 * fonts Alex ships.
 */
function fontsFor(language: string) {
  const eastAsia =
    language === 'ja' ? 'Yu Gothic' : language.startsWith('zh') ? 'Microsoft YaHei' : 'Arial';
  return { ascii: 'Arial', hAnsi: 'Arial', cs: 'Arial', eastAsia };
}

/** A Word file with the same text as the PDF, using Word's own headings and lists. */
export async function documentDocx(
  blocks: readonly Block[],
  options: Omit<PageOptions, 'fontCss'>,
): Promise<Buffer> {
  const rtl = options.dir === 'rtl';
  const own = textSizeOf(options.layout);
  const size = {
    ...SIZES[options.template],
    ...(own === null ? {} : { text: Math.round(own * 2) }),
  };
  const run = (text: string, extra: IRunOptions = {}) =>
    new TextRun({ text, ...(rtl ? { rightToLeft: true } : {}), ...extra });
  const paragraph = (
    text: string,
    extra: Partial<ConstructorParameters<typeof Paragraph>[0] & object> = {},
  ) => new Paragraph({ children: [run(text)], ...(rtl ? { bidirectional: true } : {}), ...extra });

  const children = blocks.flatMap((block): Paragraph[] => {
    switch (block.kind) {
      case 'title':
        return [paragraph(block.text, { heading: HeadingLevel.HEADING_1 })];
      case 'subtitle':
        return [paragraph(block.text, { spacing: { after: 60 } })];
      case 'contact':
        return [
          new Paragraph({
            ...(rtl ? { bidirectional: true } : {}),
            spacing: { after: size.gap },
            children: block.items.flatMap((item, index) => [
              ...(index > 0 ? [run('   |   ')] : []),
              // Addresses and numbers read left to right, also in a right-to-left letter.
              new TextRun({ text: item }),
            ]),
          }),
        ];
      case 'heading':
        return [paragraph(block.text, { heading: HeadingLevel.HEADING_2 })];
      case 'entry':
        return [
          ...(block.title
            ? [paragraph(block.title, { heading: HeadingLevel.HEADING_3, keepNext: true })]
            : []),
          ...(block.meta
            ? [paragraph(block.meta, { keepNext: true, spacing: { after: 40 } })]
            : []),
        ];
      case 'bullets':
        return block.items.map((item) =>
          paragraph(item, {
            numbering: { reference: 'bullets', level: 0 },
            spacing: { after: 40 },
          }),
        );
      case 'paragraph':
        return [paragraph(block.text, { spacing: { after: size.gap } })];
      case 'date':
        return [paragraph(block.text, { spacing: { before: size.gap * 2, after: size.gap } })];
      case 'closing':
        return [paragraph(block.text, { spacing: { before: size.gap } })];
      case 'signature':
        return [paragraph(block.text, { spacing: { before: size.gap * 3 } })];
      case 'spot': {
        const line = { style: BorderStyle.SINGLE, size: 6, color: '777777', space: 4 };
        return block.name === 'photo'
          ? // A framed box with room for a passport-size photo.
            [
              paragraph(block.text, {
                border: { top: line, bottom: line, left: line, right: line },
                spacing: { before: 120, after: 1400 },
                indent: { end: 7200 },
              }),
            ]
          : [
              new Paragraph({
                ...(rtl ? { bidirectional: true } : {}),
                spacing: { before: 120, after: 120 },
                children: [run(`${block.text} `), run('\u00a0'.repeat(30), { underline: {} })],
              }),
            ];
      }
    }
  });

  const language = {
    value: options.language,
    ...(rtl ? { bidirectional: options.language } : {}),
    ...(/^(zh|ja)/.test(options.language) ? { eastAsia: options.language } : {}),
  };
  const font = fontsFor(options.language);
  const heading = (points: number, extra: object = {}) => ({
    run: { font, size: points, bold: true, color: '000000' },
    paragraph: { spacing: { before: 0, after: 60 } },
    ...extra,
  });
  const standard = (options.template === 'compact' ? 0.55 : 0.7) * INCH;
  const mm = marginsOf(options.layout);
  const twips = (value: number) => Math.round((value * INCH) / 25.4);
  const margins = mm
    ? { top: twips(mm.top), right: twips(mm.right), bottom: twips(mm.bottom), left: twips(mm.left) }
    : { top: standard, right: standard, bottom: standard, left: standard };

  const document = new Document({
    title: options.title,
    creator: 'Alex',
    styles: {
      default: {
        document: {
          run: { font, size: size.text, language },
          paragraph: { spacing: { line: 276 } },
        },
        heading1: heading(size.name),
        heading2: heading(size.heading, {
          paragraph: {
            spacing: { before: size.gap, after: 80 },
            ...(options.template === 'clear'
              ? {
                  border: {
                    bottom: { style: BorderStyle.SINGLE, size: 6, color: '777777', space: 2 },
                  },
                }
              : {}),
          },
        }),
        heading3: heading(size.text, { paragraph: { spacing: { before: 120, after: 0 } } }),
      },
    },
    numbering: {
      config: [
        {
          reference: 'bullets',
          levels: [
            {
              level: 0,
              format: LevelFormat.BULLET,
              text: '•',
              alignment: AlignmentType.START,
              style: { paragraph: { indent: { start: 360, hanging: 260 } } },
            },
          ],
        },
      ],
    },
    sections: [
      {
        properties: {
          page: {
            size: PAGES[options.pageSize],
            margin: margins,
          },
        },
        children,
      },
    ],
  });
  return Packer.toBuffer(document);
}
