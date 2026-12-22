import type { MenuItemConstructorOptions } from 'electron';

interface TrayMenuContext {
  t: (key: 'tray.show' | 'tray.pause' | 'tray.resume' | 'tray.quit' | 'tray.voiceOff') => string;
  paused: boolean;
  /** Voice mode is on: the menu offers to turn it off first (rule V-7). */
  voiceOn: boolean;
  turnOffVoice: () => void;
  show: () => void;
  pause: () => void;
  resume: () => void;
  quit: () => void;
}

/** The tray icon's menu: turn off Voice mode while on, show Alex, pause or resume the queue, quit. */
export function trayMenuTemplate(context: TrayMenuContext): MenuItemConstructorOptions[] {
  const { t, paused, voiceOn } = context;
  return [
    ...(voiceOn
      ? ([
          { label: t('tray.voiceOff'), click: () => context.turnOffVoice() },
          { type: 'separator' },
        ] satisfies MenuItemConstructorOptions[])
      : []),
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
 * Whether the tray (the menu bar on macOS) shows an icon: on every system while Voice mode is on,
 * so it is never on unseen; otherwise only where the user keeps Alex in the tray.
 */
export const showsTray = (
  platform: NodeJS.Platform,
  { chosen, voiceOn }: { chosen: boolean; voiceOn: boolean },
) => voiceOn || keepsRunningInTray(platform, chosen);

/** The tray's image in the icons folder; Electron picks the @2x one on screens that need it. */
export const trayIconFile = (voiceOn: boolean) => (voiceOn ? 'tray-listening.png' : 'tray.png');
