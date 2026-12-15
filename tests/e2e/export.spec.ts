import { copyFileSync, readFileSync } from 'node:fs';
import { readPdfLine } from '../fixtures/pdf-text';
import { expect, test } from './app';

/** Text in each script Alex writes documents in, with the direction it reads in. */
const SAMPLES = [
  { language: 'en', dir: 'ltr', text: 'Registered Nurse – São Paulo, Zürich' },
  { language: 'ar', dir: 'rtl', text: 'ممرضة مسجلة في قسم الطوارئ' },
  { language: 'hi', dir: 'ltr', text: 'पंजीकृत नर्स, आपातकालीन विभाग' },
  { language: 'zh-Hans', dir: 'ltr', text: '注册护士，急诊科' },
];

test('a PDF shows every script with the fonts Alex ships, offline', async ({ launch }, info) => {
  const { app } = await launch();
  for (const { language, dir, text } of SAMPLES) {
    const path = await app.evaluate(
      async (_, { language, dir, text }) => {
        const css = await globalThis.alexTest.documentFontCss(text, language);
        const html = `<!DOCTYPE html><html lang="${language}" dir="${dir}"><head><meta charset="utf-8">
          <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; font-src data:">
          <style>${css} body { font-family: 'Noto Sans', 'Noto Sans Arabic', 'Noto Sans Devanagari',
          'Noto Sans SC', serif; font-size: 14pt; }</style>
          </head><body><p>${text}</p></body></html>`;
        const done = await globalThis.alexTest.hostServices['pdf:export']({
          html,
          fileName: `fonts-${language}.pdf`,
        });
        return done.path;
      },
      { language, dir, text },
    );
    copyFileSync(path, info.outputPath(`fonts-${language}.pdf`));
    const pdf = readFileSync(path);
    const raw = pdf.toString('latin1');
    // The words come back out as they went in, so they can be searched and read aloud.
    expect(readPdfLine(pdf, dir as 'ltr' | 'rtl'), language).toBe(text);
    // The text is drawn with the fonts embedded from the app, not a system font.
    expect(raw, language).toMatch(/FontName\s*\/[A-Z]{6}\+NotoSans/);
    // As TrueType, which systems that read resumes handle well, not as Type 3.
    expect(raw, language).toContain('/FontFile2');
    expect(raw, language).not.toContain('/Subtype /Type3');
    expect(raw, language).not.toMatch(/FontName\s*\/[A-Z]{6}\+(?!NotoSans|NotoNastaliq)/);
  }
});
