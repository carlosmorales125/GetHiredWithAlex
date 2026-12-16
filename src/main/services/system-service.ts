import { copyFile, writeFile } from 'node:fs/promises';
import { basename, extname, join } from 'node:path';
import {
  app,
  BrowserWindow,
  dialog,
  Notification,
  powerSaveBlocker,
  shell,
  type NativeImage,
} from 'electron';
import type { ExternalLink } from '@shared/ipc-contract';
import { PSEUDO_RTL, type UiLanguage } from '@shared/languages';
import { RpcError } from '@shared/rpc';
import { RELEASES_PAGE } from '@shared/updates';
import { isSafeExternalUrl } from '../security';

const SITE = 'https://gethiredwithalex.com';

/** Operating system features that only the main process can use. */
interface SystemOptions {
  platform: NodeJS.Platform;
  /** The main window, if one is open. */
  window: () => Pick<BrowserWindow, 'setOverlayIcon'> | null;
  /** Windows' badge: a dot on the task bar button, and words that say the number. */
  badge: { image: () => NativeImage; text: (count: number) => string };
}

export class SystemService {
  private blocker: number | null = null;
  private badgeCount = 0;

  constructor(private readonly options: SystemOptions) {}

  /** Opens a file in the program the user chose for its type. */
  async openFile(path: string): Promise<boolean> {
    return (await shell.openPath(path)) === '';
  }

  showInFolder(path: string): void {
    shell.showItemInFolder(path);
  }

  /**
   * Asks where to save a CSV file, in the user's Documents to begin with, and writes it as UTF-8
   * with a byte order mark, which spreadsheets need to read accents right.
   */
  async saveText(
    text: string,
    words: { title: string; fileType: string; name: string },
  ): Promise<'saved' | 'canceled'> {
    const window = BrowserWindow.getFocusedWindow();
    const options = {
      title: words.title,
      defaultPath: join(app.getPath('documents'), words.name),
      filters: [{ name: words.fileType, extensions: ['csv'] }],
    };
    const { canceled, filePath } = window
      ? await dialog.showSaveDialog(window, options)
      : await dialog.showSaveDialog(options);
    if (canceled || !filePath) return 'canceled';
    await writeFile(filePath, `\uFEFF${text}`, 'utf8');
    return 'saved';
  }

  /** Asks where to save a file, then makes it. Nothing is made when the user cancels. */
  async saveMade(
    make: () => Promise<Buffer>,
    words: { title: string; fileType: string; name: string; extension: string },
  ): Promise<'saved' | 'canceled'> {
    const window = BrowserWindow.getFocusedWindow();
    const options = {
      title: words.title,
      defaultPath: join(app.getPath('documents'), words.name),
      filters: [{ name: words.fileType, extensions: [words.extension] }],
    };
    const { canceled, filePath } = window
      ? await dialog.showSaveDialog(window, options)
      : await dialog.showSaveDialog(options);
    if (canceled || !filePath) return 'canceled';
    await writeFile(filePath, await make());
    return 'saved';
  }

  /** Asks where to put a copy of a file, in the user's Documents to begin with. */
  async saveCopy(
    path: string,
    words: { title: string; fileType: string },
  ): Promise<'saved' | 'canceled'> {
    const window = BrowserWindow.getFocusedWindow();
    const options = {
      title: words.title,
      defaultPath: join(app.getPath('documents'), basename(path)),
      filters: [{ name: words.fileType, extensions: [extname(path).slice(1)] }],
    };
    const { canceled, filePath } = window
      ? await dialog.showSaveDialog(window, options)
      : await dialog.showSaveDialog(options);
    if (canceled || !filePath) return 'canceled';
    await copyFile(path, filePath);
    return 'saved';
  }

  notify(title: string, body: string, onClick?: () => void): void {
    if (!Notification.isSupported()) return;
    const notification = new Notification({ title, body });
    if (onClick) notification.on('click', onClick);
    notification.show();
  }

  /**
   * The number on the app's icon. Windows has no number badge, so it gets a dot on the task bar
   * button, with the number in words for screen readers.
   */
  setBadge(count: number): void {
    this.badgeCount = count;
    if (this.options.platform !== 'win32') {
      app.setBadgeCount(count);
      return;
    }
    const { badge } = this.options;
    this.options
      .window()
      ?.setOverlayIcon(count > 0 ? badge.image() : null, count > 0 ? badge.text(count) : '');
  }

  /** Windows' badge belongs to a window: a window opened later needs it again. */
  refreshBadge(): void {
    if (this.options.platform === 'win32' && this.badgeCount > 0) this.setBadge(this.badgeCount);
  }

  keepAwake(active: boolean): void {
    if (active && this.blocker === null) {
      this.blocker = powerSaveBlocker.start('prevent-app-suspension');
    } else if (!active && this.blocker !== null) {
      powerSaveBlocker.stop(this.blocker);
      this.blocker = null;
    }
  }

  async openExternal(url: string): Promise<void> {
    if (!isSafeExternalUrl(url)) throw new RpcError('forbidden');
    await shell.openExternal(url);
  }

  /**
   * Opens the user's email app with a report about a translation, to Quanhex. The interface writes
   * the subject and body in the user's language; only the address is fixed here.
   */
  async reportTranslation({ subject, body }: { subject: string; body: string }): Promise<void> {
    const query = `subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    await shell.openExternal(`mailto:carlos@quanhex.com?${query}`);
  }

  /** Opens one of the app's own links, in the language the app is using. */
  async openLink(link: ExternalLink, language: UiLanguage): Promise<void> {
    // The site's addresses use lowercase codes (`/pt-br/`); the test-only pseudo language is English.
    const prefix = language === 'en' || language === PSEUDO_RTL ? '' : `/${language.toLowerCase()}`;
    switch (link) {
      case 'website':
        return this.openExternal(`${SITE}${prefix}/`);
      case 'privacy':
        return this.openExternal(`${SITE}${prefix}/privacy`);
      case 'quanhex':
        return this.openExternal('https://www.quanhex.com');
      case 'openRouterKeys':
        return this.openExternal('https://openrouter.ai/settings/keys');
      case 'openRouterPrivacy':
        return this.openExternal('https://openrouter.ai/settings/privacy');
      case 'ollama':
        return this.openExternal('https://ollama.com/download');
      case 'lmStudio':
        return this.openExternal('https://lmstudio.ai/download');
      case 'releases':
        return this.openExternal(RELEASES_PAGE);
      case 'report':
        // A fixed address, so it can skip the web-only check.
        return shell.openExternal('mailto:carlos@quanhex.com?subject=Alex');
    }
  }
}
