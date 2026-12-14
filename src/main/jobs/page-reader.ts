import { BrowserWindow, session, type Session, type WebContents } from 'electron';
import Readability from '@mozilla/readability/Readability.js?raw';
import { MIN_JOB_TEXT } from '@shared/job';
import { allowWebPages } from '../window';
import { boardFor } from './boards';
import inPage from './in-page.js?raw';
import { judgePage, rawPageSchema, type PageResult } from './page-content';
import { startGuardProxy, type GuardProxy } from './guard-proxy';
import { isPrivateAddress } from './private-address';

const LOAD_MS = 30_000;
const SETTLE_MS = 10_000;
const POLL_MS = 400;
/** Any number but 0 and 999, which the page and Electron use. */
const OWN_WORLD = 1_001;
const NEEDED = new Set(['mainFrame', 'subFrame', 'script', 'stylesheet', 'xhr']);

interface Options {
  fetch: (url: string, init: RequestInit) => Promise<Response>;
  /** Tests serve their pages from this computer. */
  allowPrivate?: boolean;
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Opens job postings the way a browser would, without showing them. The pages can't keep anything,
 * ask for anything, open or download anything, or reach this computer and the local network.
 */
export class PageReader {
  private session: Session | null = null;
  private guard: Promise<GuardProxy> | null = null;
  private stop = () => {};

  constructor(private readonly options: Options) {}

  /** Ends what is being read now, if anything. */
  cancel(): void {
    this.stop();
  }

  async read(url: string): Promise<PageResult> {
    this.cancel();
    const { promise: stopped, resolve } = Promise.withResolvers<PageResult>();
    const stop = new AbortController();
    this.stop = () => {
      stop.abort();
      resolve({ ok: false, problem: 'unreachable' });
    };
    const unreachable = (): PageResult => ({ ok: false, problem: 'unreachable' });
    return Promise.race([this.find(url, stop.signal).catch(unreachable), stopped]);
  }

  private async find(url: string, signal: AbortSignal): Promise<PageResult> {
    if (this.isRefused(new URL(url).hostname)) return { ok: false, problem: 'unreachable' };
    const page = await this.askBoard(url, signal);
    if (page) return page;
    return signal.aborted ? { ok: false, problem: 'unreachable' } : this.openPage(url, signal);
  }

  private async askBoard(url: string, stop: AbortSignal): Promise<PageResult | null> {
    const board = boardFor(url);
    if (!board) return null;
    try {
      const reply = await this.options.fetch(board.url, {
        headers: { accept: 'application/json' },
        credentials: 'omit',
        redirect: 'error',
        signal: AbortSignal.any([stop, AbortSignal.timeout(15_000)]),
      });
      const page = reply.ok ? board.read(await reply.json()) : null;
      return page && page.text.length >= MIN_JOB_TEXT ? { ok: true, page } : null;
    } catch {
      return null;
    }
  }

  private async openPage(url: string, signal: AbortSignal): Promise<PageResult> {
    const pages = this.prepareSession();
    await this.chooseRoute(pages, url);
    const window = new BrowserWindow({
      show: false,
      width: 1280,
      height: 1600,
      webPreferences: {
        session: pages,
        sandbox: true,
        contextIsolation: true,
        nodeIntegration: false,
        webgl: false,
        disableDialogs: true,
        backgroundThrottling: false,
        devTools: false,
      },
    });
    const contents = window.webContents;
    const close = () => {
      if (!window.isDestroyed()) window.destroy();
    };
    signal.addEventListener('abort', close);
    allowWebPages(contents);
    contents.setAudioMuted(true);
    // Direct connections could tell the page about the local network.
    contents.setWebRTCIPHandlingPolicy('disable_non_proxied_udp');
    let status = 200;
    contents.on('did-navigate', (_event, _url, code) => {
      status = code;
    });
    try {
      const loaded = await Promise.race([
        contents.loadURL(url).then(
          () => true,
          // A page that sends the reader on to another one "fails" like this.
          (error: { code?: string }) => error.code === 'ERR_ABORTED',
        ),
        // Some pages never finish loading, but their text is there.
        wait(LOAD_MS).then(() => true),
      ]);
      if (!loaded) return { ok: false, problem: 'unreachable' };
      if (status !== 404 && status !== 410) await this.settle(contents);
      const run = contents.executeJavaScriptInIsolatedWorld(OWN_WORLD, [
        { code: `${Readability}\n${inPage}` },
      ]);
      const raw = rawPageSchema.parse(await Promise.race([run, wait(SETTLE_MS).then(() => null)]));
      return judgePage({ ...raw, status });
    } catch {
      return { ok: false, problem: 'unreachable' };
    } finally {
      signal.removeEventListener('abort', close);
      close();
      await pages.clearStorageData().catch(() => {});
      await pages.clearCache().catch(() => {});
    }
  }

  /** Many sites put the posting on the page with a script. Waits until the text stops growing. */
  private async settle(contents: WebContents): Promise<void> {
    const end = Date.now() + SETTLE_MS;
    let before = -1;
    while (Date.now() < end && !contents.isDestroyed()) {
      const length = (await Promise.race([
        contents
          .executeJavaScriptInIsolatedWorld(OWN_WORLD, [
            { code: 'document.body?.innerText.length ?? 0' },
          ])
          // The page may be moving on to another one.
          .catch(() => -1),
        wait(POLL_MS * 5).then(() => -1),
      ])) as number;
      if (length === before && length >= MIN_JOB_TEXT) return;
      before = length;
      await wait(POLL_MS);
    }
  }

  private prepareSession(): Session {
    if (this.session) return this.session;
    // Without "persist:", so it is in memory only.
    const pages = session.fromPartition('job-pages', { cache: false });
    pages.setPermissionRequestHandler((_contents, _permission, done) => done(false));
    pages.setPermissionCheckHandler(() => false);
    pages.on('will-download', (event) => event.preventDefault());
    // Sites don't need to know which app is reading.
    pages.setUserAgent(
      pages
        .getUserAgent()
        .split(' ')
        .filter((part) => !/^(?:Electron|Alex|alex|gethiredwithalex)\//i.test(part))
        .join(' '),
    );
    pages.webRequest.onBeforeRequest((details, done) => {
      const { protocol, hostname } = new URL(details.url);
      if (protocol === 'data:' || protocol === 'blob:') return done({});
      if (!/^https?:$/.test(protocol) || !NEEDED.has(details.resourceType)) {
        return done({ cancel: true });
      }
      done({ cancel: this.isRefused(hostname) });
    });
    this.session = pages;
    return pages;
  }

  /**
   * Everything goes through the guard, which checks where each name leads. On a network with a proxy
   * of its own, that proxy has to be used, and it is the one that looks names up.
   */
  private async chooseRoute(pages: Session, url: string): Promise<void> {
    const route = await session.defaultSession.resolveProxy(url);
    if (route !== 'DIRECT') return pages.setProxy({ mode: 'system' });
    this.guard ??= startGuardProxy({ isPrivate: (host) => this.isRefused(host) });
    const { port } = await this.guard.catch((error: unknown) => {
      this.guard = null;
      throw error;
    });
    await pages.setProxy({
      proxyRules: `127.0.0.1:${port}`,
      // Without this, addresses on this computer would skip the guard.
      proxyBypassRules: '<-loopback>',
    });
  }

  private isRefused(host: string): boolean {
    return !this.options.allowPrivate && isPrivateAddress(host);
  }
}
