// Stands in for `playwright install chromium`: prints progress like it, then makes the folder.
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
const folder = process.env.PLAYWRIGHT_BROWSERS_PATH!;
const mode = process.env.FAKE_INSTALL ?? 'ok';
console.log(
  'Downloading Chrome for Testing 160.0.8195.19 (playwright chromium v1259) from https://cdn.playwright.dev/',
);
let percent = 0;
const timer = setInterval(() => {
  percent += 25;
  process.stdout.write(`|■■■■■■■■                                | ${percent}% of 165.4 MiB\n`);
  if (mode === 'fail' && percent === 50) {
    console.error('Error: download failed');
    process.exit(1);
  }
  if (percent === 100) {
    clearInterval(timer);
    if (mode === 'hang') return setInterval(() => {}, 1000);
    mkdirSync(join(folder, 'chromium-1259'), { recursive: true });
    console.log(
      'Chrome for Testing 160.0.8195.19 (playwright chromium v1259) downloaded to ' + folder,
    );
  }
}, 20);
