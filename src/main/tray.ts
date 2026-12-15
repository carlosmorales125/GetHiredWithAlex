import type { MenuItemConstructorOptions } from 'electron';

interface TrayMenuContext {
  t: (key: 'tray.show' | 'tray.pause' | 'tray.resume' | 'tray.quit') => string;
  paused: boolean;
  show: () => void;
  pause: () => void;
  resume: () => void;
  quit: () => void;
}

/** The tray icon's menu: show Alex, pause or resume the queue, quit. */
export function trayMenuTemplate(context: TrayMenuContext): MenuItemConstructorOptions[] {
  const { t, paused } = context;
  return [
    { label: t('tray.show'), click: () => context.show() },
    paused
      ? { label: t('tray.resume'), click: () => context.resume() }
      : { label: t('tray.pause'), click: () => context.pause() },
    { type: 'separator' },
    { label: t('tray.quit'), click: () => context.quit() },
  ];
}

/**
 * Whether closing the window leaves Alex working in the tray. macOS apps keep running when their
 * window closes anyway, so the setting is for Windows and Linux.
 */
export const keepsRunningInTray = (platform: NodeJS.Platform, chosen: boolean) =>
  chosen && platform !== 'darwin';

/**
 * A plain round icon, drawn in code until Alex has brand icons (M9): BGRA pixels, as
 * `nativeImage.createFromBitmap` takes them.
 */
export function trayIconBitmap(): { size: number; pixels: Buffer } {
  const size = 32;
  const pixels = Buffer.alloc(size * size * 4);
  const middle = (size - 1) / 2;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const distance = Math.hypot(x - middle, y - middle);
      if (distance > size / 2 - 1) continue;
      const at = (y * size + x) * 4;
      // A dark ring around a light middle, visible on light and dark task bars.
      const ring = distance > size / 2 - 5;
      const shade = ring ? 0x30 : 0xf0;
      pixels[at] = shade;
      pixels[at + 1] = shade;
      pixels[at + 2] = shade;
      pixels[at + 3] = 255;
    }
  }
  return { size, pixels };
}
