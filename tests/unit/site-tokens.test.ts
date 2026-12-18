import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/** The marketing site's own colors (site/src/styles/tokens.css), apart from the app's. */
const css = readFileSync('site/src/styles/tokens.css', 'utf8');

function block(name: string): Record<string, string> {
  const body = new RegExp(`/\\* palette: ${name} \\*/[^{]*\\{([^}]*)\\}`).exec(css)?.[1];
  if (!body) throw new Error(`No palette "${name}" in site tokens.css`);
  return Object.fromEntries(
    [...body.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})\s*;/g)].map((m) => [m[1], m[2]]),
  ) as Record<string, string>;
}

const light = block('light');
const dark = block('dark');
const palettes = {
  light,
  dark,
  'high-contrast light': { ...light, ...block('high-contrast light') },
  'high-contrast dark': { ...dark, ...block('high-contrast dark') },
};

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

/** Text on background: 4.5:1 (7:1 in high contrast). Every pair the site uses belongs here. */
const TEXT = [
  ['foreground', 'background'],
  ['foreground', 'card'],
  ['muted-foreground', 'background'],
  ['muted-foreground', 'card'],
  ['primary', 'background'],
  ['primary', 'card'],
  ['primary-hover', 'background'],
  ['primary-hover', 'card'],
  ['primary-foreground', 'primary'],
  ['primary-foreground', 'primary-hover'],
  ['accent-foreground', 'accent'],
  ['highlight-foreground', 'highlight'],
  ['success', 'card'],
  ['warning', 'card'],
  ['destructive', 'card'],
  ['destructive', 'background'],
] as const;

/** Focus rings, control borders, icons and small brand marks: 3:1. */
const SHAPES = [
  ['ring', 'background'],
  ['ring', 'card'],
  ['input', 'background'],
  ['input', 'card'],
  ['accent', 'background'],
  ['accent', 'card'],
  ['success', 'card'],
  ['warning', 'card'],
] as const;

describe.each(Object.entries(palettes))('site %s palette', (name, palette) => {
  const textMinimum = name.startsWith('high-contrast') ? 7 : 4.5;

  it.each(TEXT)(`%s on %s reaches ${textMinimum}:1`, (fg, bg) => {
    expect(contrast(palette[fg]!, palette[bg]!)).toBeGreaterThanOrEqual(textMinimum);
  });

  it.each(SHAPES)('%s on %s reaches 3:1', (fg, bg) => {
    expect(contrast(palette[fg]!, palette[bg]!)).toBeGreaterThanOrEqual(3);
  });
});

describe('site colors stay apart from the app', () => {
  it('uses none of the retired cobalt and yellow outside high contrast', () => {
    for (const palette of [light, dark]) {
      expect(Object.values(palette)).not.toContain('#2a3fb4');
      expect(Object.values(palette)).not.toContain('#ffe45c');
    }
  });
});
