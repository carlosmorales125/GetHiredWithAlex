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
