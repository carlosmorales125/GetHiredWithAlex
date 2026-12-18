import { Resvg } from '@resvg/resvg-js';

const LINUX_SIZES = [16, 32, 48, 64, 128, 256, 512, 1024] as const;

/** Windows' small number badge: a dot, since a 16 px overlay can't hold a readable number. */
const BADGE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <circle cx="16" cy="16" r="14" fill="#ffd166" stroke="#101a45" stroke-width="3"/>
</svg>`;

/** Every file `renderIcons` writes, relative to the project root. */
export const ICON_FILES = [
  // electron-builder makes the macOS .icns and the Windows .ico from this one.
  'build/icon.png',
  ...LINUX_SIZES.map((size) => `build/icons/${size}x${size}.png`),
  // Copied into the app's resources (electron-builder.config.mjs, extraResources).
  'build/resources/tray.png',
  'build/resources/tray@2x.png',
  'build/resources/badge.png',
  'build/resources/window.png',
  // The site's preview picture for links shared in chats and social posts; no text, so one for all languages.
  'site/public/og.png',
  // From the site's tab icon (site/public/favicon.svg): iPhone home screens, and browsers without SVG icons.
  'site/public/apple-touch-icon.png',
  'site/public/favicon-48.png',
] as const;

/** The icon in the middle of a 1200 × 630 card, in the site's colors (site/src/styles/tokens.css). */
const ogCard = (svg: Buffer) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#f3f2f8"/>
  <svg x="390" y="105" width="420" height="420" viewBox="0 0 1024 1024">${svg
    .toString('utf8')
    .replace(/^[\s\S]*?<svg[^>]*>/, '')
    .replace(/<\/svg>\s*$/, '')
    .replaceAll('#3a50c8', '#3346a8')
    .replaceAll('#1f2f8c', '#27378a')
    .replaceAll('#ffd166', '#2fbde6')}</svg>
</svg>`;

const png = (svg: Buffer | string, size: number) =>
  Buffer.from(new Resvg(svg, { fitTo: { mode: 'width', value: size } }).render().asPng());

/** The tab icon on a page-colored square with a margin, since iOS fills transparency with black. */
const touchIcon = (svg: Buffer) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
  <rect width="180" height="180" fill="#f3f2f8"/>
  <svg x="22" y="22" width="136" height="136" viewBox="0 0 1024 1024">${svg
    .toString('utf8')
    .replace(/^[\s\S]*?<svg[^>]*>/, '')
    .replace(/<\/svg>\s*$/, '')}</svg>
</svg>`;

/**
 * Draws every icon file: the app's from `build/icon.svg`, the site's extra sizes from its tab icon
 * (`site/public/favicon.svg`).
 */
export function renderIcons(
  svg: Buffer,
  favicon: Buffer,
): Record<(typeof ICON_FILES)[number], Buffer> {
  const sizes = Object.fromEntries(
    LINUX_SIZES.map((size) => [`build/icons/${size}x${size}.png`, png(svg, size)]),
  );
  return {
    'build/icon.png': png(svg, 1024),
    ...sizes,
    'build/resources/tray.png': png(svg, 16),
    'build/resources/tray@2x.png': png(svg, 32),
    'build/resources/badge.png': png(BADGE_SVG, 32),
    // Linux shows this one in the window list; macOS and Windows take the app's own icon.
    'build/resources/window.png': png(svg, 512),
    'site/public/og.png': png(ogCard(svg), 1200),
    'site/public/apple-touch-icon.png': png(touchIcon(favicon), 180),
    'site/public/favicon-48.png': png(favicon, 48),
  };
}
