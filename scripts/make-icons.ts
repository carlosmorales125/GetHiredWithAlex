// Draws Alex's icons from build/icon.svg: the installers' icon, Linux sizes, the tray and the
// Windows badge. Run `pnpm icons` after changing the drawing; a unit test fails until you do.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { renderIcons } from './lib/icons';

const root = join(import.meta.dirname, '..');
const files = renderIcons(
  readFileSync(join(root, 'build/icon.svg')),
  readFileSync(join(root, 'site/public/favicon.svg')),
);
for (const [path, png] of Object.entries(files)) {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), png);
}
console.log(`Wrote ${Object.keys(files).length} icon files.`);
