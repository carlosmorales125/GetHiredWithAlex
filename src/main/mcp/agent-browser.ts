import { mkdir } from 'node:fs/promises';
import type { AgentBrowser } from '../harness/graphs/context';
import { startGuardProxy, type GuardProxy } from '../jobs/guard-proxy';
import { isPrivateAddress } from '../jobs/private-address';
import { findBrowser } from './browsers';
import { McpClient, mcpArgs, mcpCliPath } from './client';
import { chromiumInstalled, installChromium, playwrightCliPath } from './install';

/**
 * The browser agent's browser: Chrome or Edge as installed, or Chromium that Alex downloaded,
 * driven by Playwright MCP in a profile of its own. Nothing starts until a run fills a form. All
 * its traffic goes through the guard proxy, which refuses this computer and the local network.
 */
export function createAgentBrowser(options: {
  /** Electron itself, run as Node. */
  command: string;
  /** `documents` holds the files the agent uploads; it may upload nothing from elsewhere. */
  folders: { browsers: string; profile: string; output: string; documents: string };
  /** Tests serve their job site on this computer. */
  allowPrivate: boolean;
  headless: boolean;
  onDownload?: (fraction: number) => void;
}): AgentBrowser {
  let client: McpClient | null = null;
  let guard: Promise<GuardProxy> | null = null;

  const started = async () => {
    if (client) return client;
    guard ??= startGuardProxy({
      isPrivate: (host) => !options.allowPrivate && isPrivateAddress(host),
    });
    const { port } = await guard.catch((error: unknown) => {
      guard = null;
      throw error;
    });
    await mkdir(options.folders.documents, { recursive: true });
    client = new McpClient({
      cwd: options.folders.documents,
      command: options.command,
      cliPath: mcpCliPath(),
      args: mcpArgs({
        browser: findBrowser() ?? 'chromium',
        profile: options.folders.profile,
        output: options.folders.output,
        proxy: `http://127.0.0.1:${port}`,
        headless: options.headless,
      }),
      env: { PLAYWRIGHT_BROWSERS_PATH: options.folders.browsers },
    });
    return client;
  };

  return {
    ready: () =>
      Promise.resolve(findBrowser() !== null || chromiumInstalled(options.folders.browsers)),
    download: (signal) =>
      installChromium({
        command: options.command,
        cliPath: playwrightCliPath(),
        folder: options.folders.browsers,
        onProgress: (fraction) => options.onDownload?.(fraction),
        signal,
      }),
    call: async ({ tool, args }, signal) => (await started()).call(tool, args, signal),
    describe: async (ref, signal) => (await started()).describe(ref, signal),
    session: () => client?.session ?? null,
    close: async () => {
      const open = client;
      const proxy = guard;
      client = null;
      guard = null;
      await open?.close();
      await (await proxy?.catch(() => null))?.close();
    },
  };
}
