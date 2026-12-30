import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ICON_FILES, renderIcons } from '../../scripts/lib/icons';
import { within } from '../speed';

const root = join(__dirname, '../..');

describe('app icons', () => {
  // Drawing thirteen images takes a few seconds on a busy computer.
  it('are drawn from build/icon.svg and up to date', { timeout: within(30_000) }, () => {
    const files = renderIcons(
      readFileSync(join(root, 'build/icon.svg')),
      readFileSync(join(root, 'site/public/favicon.svg')),
    );
    expect(Object.keys(files).sort()).toEqual([...ICON_FILES].sort());
    for (const [path, png] of Object.entries(files)) {
      expect(readFileSync(join(root, path)).equals(png), `${path} is stale: run pnpm icons`).toBe(
        true,
      );
    }
  });

  it('include a 1024 px icon for the installers and every Linux size', () => {
    expect(ICON_FILES).toContain('build/icon.png');
    for (const size of [16, 32, 48, 64, 128, 256, 512])
      expect(ICON_FILES).toContain(`build/icons/${size}x${size}.png`);
  });

  it('give the tray a 1x and a 2x image, also for Voice mode, and Windows a badge dot', () => {
    expect(ICON_FILES).toEqual(
      expect.arrayContaining([
        'build/resources/tray.png',
        'build/resources/tray@2x.png',
        'build/resources/tray-listening.png',
        'build/resources/tray-listening@2x.png',
        'build/resources/badge.png',
        'build/resources/window.png',
      ]),
    );
  });
});
