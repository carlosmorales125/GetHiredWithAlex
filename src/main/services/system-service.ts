import { Notification, powerSaveBlocker, shell } from 'electron';
import type { ExternalLink } from '@shared/ipc-contract';
import type { UiLanguage } from '@shared/languages';
import { RpcError } from '@shared/rpc';
import { isSafeExternalUrl } from '../security';

const SITE = 'https://gethiredwithalex.com';

/** Operating system features that only the main process can use. */
export class SystemService {
  private blocker: number | null = null;

  notify(title: string, body: string): void {
    if (Notification.isSupported()) new Notification({ title, body }).show();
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

  /** Opens one of the app's own links, in the language the app is using. */
  async openLink(link: ExternalLink, language: UiLanguage): Promise<void> {
    const prefix = language === 'en' ? '' : `/${language}`;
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
      case 'report':
        // A fixed address, so it can skip the web-only check.
        return shell.openExternal('mailto:carlos@quanhex.com?subject=Alex');
    }
  }
}
