import { Document, Packer, Paragraph } from 'docx';
import { describe, expect, it } from 'vitest';
import { readDocument, readLayout } from '../../src/main/documents/read';
import { measureLetter } from '../../src/main/harness/guards/letter-style';

async function letterDocx() {
  const document = new Document({
    styles: { default: { document: { run: { size: 23, font: 'Garamond' } } } },
    sections: [
      {
        properties: {
          page: { margin: { top: 1440, bottom: 1440, left: 1800, right: 1800 } },
        },
        children: [
          new Paragraph('Dear Hiring Manager,'),
          new Paragraph('I am writing to apply for the role. I would welcome the chance.'),
          new Paragraph('In my last job I cut errors by a third.'),
          new Paragraph('Kind regards,'),
        ],
      },
    ],
  });
  return new Uint8Array(await Packer.toBuffer(document));
}

describe('reading a letter', () => {
  it('keeps paragraphs apart in a Word file', async () => {
    const text = await readDocument(await letterDocx(), 'docx', { paragraphs: true });
    expect(text).toBe(
      'Dear Hiring Manager,\n\nI am writing to apply for the role. I would welcome the chance.\n\nIn my last job I cut errors by a third.\n\nKind regards,',
    );
  });

  it('keeps one empty line between paragraphs of a text file', async () => {
    const text = await readDocument(
      new TextEncoder().encode('Hello,\n\n\n\nA line.\r\nNext.\n\nBye,'),
      'text',
      {
        paragraphs: true,
      },
    );
    expect(text).toBe('Hello,\n\nA line.\nNext.\n\nBye,');
  });

  it('reads text size and margins from a Word file', async () => {
    expect(await readLayout(await letterDocx(), 'docx')).toEqual({
      fontSize: 11.5,
      margins: { top: 25.4, bottom: 25.4, left: 31.8, right: 31.8 },
    });
  });

  it('has no layout to read in a text file', async () => {
    expect(await readLayout(new TextEncoder().encode('Hi,'), 'text')).toBeNull();
  });
});

describe('a letter read from a PDF', () => {
  it('is split into paragraphs at short lines that end a sentence', () => {
    const pdf = [
      'Dear Hiring Manager,',
      'I am writing to apply for the nurse position at your hospital, where I would',
      'welcome the chance to bring six years of emergency care.',
      'In my current role I reduced medication errors on my unit by a third, and I',
      'trained new nurses in the handover process every spring.',
      'I would value the chance to talk.',
      'Yours sincerely,',
    ].join('\n');
    expect(measureLetter(pdf)).toMatchObject({ paragraphs: 3, signOff: 'Yours sincerely,' });
  });
});
