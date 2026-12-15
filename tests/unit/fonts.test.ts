import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { fontCss, parseFontFaces } from '../../src/main/templates/fonts';

const folder = mkdtempSync(join(tmpdir(), 'alex fonts '));
afterAll(() => rmSync(folder, { recursive: true, force: true }));
for (const name of ['latin.woff2', 'arabic.woff2', 'han-1.woff2', 'han-2.woff2']) {
  writeFileSync(join(folder, name), name);
}
const css = `
@font-face {
  font-family: Noto Sans;
  font-weight: 100 900;
  src: url("./latin.woff2") format("woff2-variations");
  unicode-range: U+0-FF, U+2013-2014;
}
@font-face{font-family:'Noto Sans Arabic';font-weight:100 900;src:url(./arabic.woff2) format('woff2-variations');unicode-range:U+600-6FF}
@font-face {
  font-family: Noto Sans SC;
  src: url(./han-1.woff2) format("woff2-variations");
  unicode-range: U+4E00-4E8F;
}
@font-face {
  font-family: Noto Sans SC;
  src: url(./han-2.woff2) format("woff2-variations");
  unicode-range: U+4E90-9FFF;
}
@font-face {
  font-family: Noto Sans Variable;
  src: url(./latin.woff2) format("woff2-variations");
  unicode-range: U+0-FF;
}`;
const faces = parseFontFaces(css, folder);

describe('parseFontFaces', () => {
  it('reads family, weight, ranges and the file next to the style sheet', () => {
    expect(faces).toHaveLength(5);
    expect(faces[0]).toEqual({
      family: 'Noto Sans',
      weight: '100 900',
      ranges: [
        [0, 0xff],
        [0x2013, 0x2014],
      ],
      file: join(folder, 'latin.woff2'),
    });
    expect(faces[1]).toMatchObject({
      family: 'Noto Sans Arabic',
      ranges: [[0x600, 0x6ff]],
    });
  });
});

describe('fontCss', () => {
  const base64 = (text: string) => Buffer.from(text).toString('base64');

  it('embeds only the pieces the text needs, from the document fonts', async () => {
    const out = await fontCss('Ana – مرحبا', faces);
    expect(out).toContain(`url(data:font/woff2;base64,${base64('latin.woff2')})`);
    expect(out).toContain(base64('arabic.woff2'));
    expect(out).not.toContain(base64('han-1.woff2'));
    // Interface fonts are not for documents.
    expect(out.match(/@font-face/g)).toHaveLength(2);
    expect(out).toContain("font-family: 'Noto Sans Arabic'");
    expect(out).toContain('unicode-range: U+600-6FF');
  });

  it('takes one slice of a big font, not all of them', async () => {
    const out = await fontCss('简体', faces);
    expect(out).toContain(base64('han-2.woff2'));
    expect(out).not.toContain(base64('han-1.woff2'));
  });
});
