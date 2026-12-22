import type { MenuItemConstructorOptions } from 'electron';
import type { TFunction } from 'i18next';
import type { ExternalLink } from '@shared/ipc-contract';
import { LANGUAGES, type LanguageCode } from '@shared/languages';
import { FONT_SCALE, stepFontScale, type Settings } from '@shared/settings';

export interface MenuContext {
  t: TFunction<'menu'>;
  /** Asked again on every click, since the menu can be older than the last change. */
  settings: () => Settings;
  /** Languages that have translation files. */
  languages: readonly LanguageCode[];
  platform: NodeJS.Platform;
  development: boolean;
  updateSettings: (patch: Partial<Settings>) => void;
  openLink: (link: ExternalLink) => void;
  /**
   * Voice mode's menu item, which carries its shortcut (`voice_shortcut`) while Alex is in front.
   * During the first setup (`setUp` false) it can only turn Voice mode off.
   */
  voice?: {
    on: boolean;
    setUp: boolean;
    /** The user's own toggle (`toggleVoiceMode`). */
    toggle: () => void;
  };
}

type Item = MenuItemConstructorOptions;
const separator: Item = { type: 'separator' };

/** "Paste as plain text" on every system: macOS's "Paste and Match Style" key. */
export const PASTE_PLAIN_ACCELERATOR = 'Alt+Shift+CmdOrCtrl+V';

/** The application menu. On macOS, copy and paste only work because this menu has them. */
export function buildMenuTemplate(context: MenuContext): Item[] {
  const { t, settings, languages, development, updateSettings, openLink } = context;
  const mac = context.platform === 'darwin';

  const appMenu: Item = {
    // macOS shows the app's own name here, whatever the label says.
    label: 'Alex',
    submenu: [
      { role: 'about', label: t('app.about') },
      separator,
      { role: 'services', label: t('app.services') },
      separator,
      { role: 'hide', label: t('app.hide') },
      { role: 'hideOthers', label: t('app.hideOthers') },
      { role: 'unhide', label: t('app.showAll') },
      separator,
      { role: 'quit', label: t('app.quit') },
    ],
  };

  const theme = (value: Settings['theme'], label: string): Item => ({
    label,
    type: 'radio',
    checked: settings().theme === value,
    click: () => updateSettings({ theme: value }),
  });
  const language = (value: LanguageCode | null, label: string): Item => ({
    label,
    type: 'radio',
    checked: settings().ui_language === value,
    click: () => updateSettings({ ui_language: value }),
  });
  const larger = () => updateSettings({ font_scale: stepFontScale(settings().font_scale, 1) });

  return [
    mac ? appMenu : { label: t('file'), submenu: [{ role: 'quit', label: t('app.quit') }] },
    {
      label: t('edit.title'),
      submenu: [
        { role: 'undo', label: t('edit.undo') },
        { role: 'redo', label: t('edit.redo') },
        separator,
        { role: 'cut', label: t('edit.cut') },
        { role: 'copy', label: t('edit.copy') },
        { role: 'paste', label: t('edit.paste') },
        // macOS's own key everywhere: Electron's default off macOS (Shift+CmdOrCtrl+V) is the
        // Voice mode shortcut.
        {
          role: 'pasteAndMatchStyle',
          label: t('edit.pastePlain'),
          accelerator: PASTE_PLAIN_ACCELERATOR,
        },
        { role: 'delete', label: t('edit.delete') },
        { role: 'selectAll', label: t('edit.selectAll') },
      ],
    },
    {
      label: t('view.title'),
      submenu: [
        { label: t('view.larger'), accelerator: 'CmdOrCtrl+Plus', click: larger },
        // The same key without Shift. Hidden items keep their shortcut.
        {
          label: t('view.larger'),
          accelerator: 'CmdOrCtrl+=',
          click: larger,
          visible: false,
          acceleratorWorksWhenHidden: true,
        },
        {
          label: t('view.smaller'),
          accelerator: 'CmdOrCtrl+-',
          click: () => updateSettings({ font_scale: stepFontScale(settings().font_scale, -1) }),
        },
        {
          label: t('view.resetSize'),
          accelerator: 'CmdOrCtrl+0',
          click: () => updateSettings({ font_scale: FONT_SCALE.min }),
        },
        separator,
        {
          label: t('view.theme'),
          submenu: [
            theme('system', t('view.themeSystem')),
            theme('light', t('view.themeLight')),
            theme('dark', t('view.themeDark')),
          ],
        },
        {
          label: t('view.highContrast'),
          type: 'checkbox',
          checked: settings().high_contrast,
          click: () => updateSettings({ high_contrast: !settings().high_contrast }),
        },
        {
          label: t('view.language'),
          submenu: [
            language(null, t('view.languageSystem')),
            ...LANGUAGES.filter(({ code }) => languages.includes(code)).map(({ code, name }) =>
              language(code, name),
            ),
          ],
        },
        ...(context.voice
          ? ([
              separator,
              {
                id: 'voice-mode',
                label: t('view.voiceMode'),
                type: 'checkbox',
                checked: context.voice.on,
                enabled: context.voice.setUp || context.voice.on,
                accelerator: settings().voice_shortcut,
                // With the global shortcut on, the system already brings the key to Alex.
                registerAccelerator: !settings().global_shortcut_enabled,
                click: context.voice.toggle,
              },
            ] satisfies Item[])
          : []),
        separator,
        { role: 'togglefullscreen', label: t('view.fullScreen') },
        ...(development
          ? ([
              separator,
              { role: 'reload', label: t('view.reload') },
              { role: 'toggleDevTools', label: t('view.devTools') },
            ] satisfies Item[])
          : []),
      ],
    },
    {
      label: t('window.title'),
      submenu: [
        { role: 'minimize', label: t('window.minimize') },
        ...(mac ? ([{ role: 'zoom', label: t('window.zoom') }] satisfies Item[]) : []),
        { role: 'close', label: t('window.close') },
        ...(mac ? ([separator, { role: 'front', label: t('window.front') }] satisfies Item[]) : []),
      ],
    },
    {
      role: 'help',
      label: t('help.title'),
      submenu: [
        { label: t('help.website'), click: () => openLink('website') },
        { label: t('help.privacy'), click: () => openLink('privacy') },
        { label: t('help.report'), click: () => openLink('report') },
      ],
    },
  ];
}
