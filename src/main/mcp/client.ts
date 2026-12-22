import { randomUUID } from 'node:crypto';
import { createRequire } from 'node:module';
import { dirname, join, sep } from 'node:path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import type { Control } from '../harness/guards/submit';
import { SCROLL_SCRIPTS } from './scroll-script';

/** Where Playwright MCP's command is: outside the app's archive, so Electron can run it as Node. */
export function mcpCliPath(): string {
  const manifest = createRequire(import.meta.url).resolve('@playwright/mcp/package.json');
  const path = join(dirname(manifest), 'cli.js');
  return path.replace(`${sep}app.asar${sep}`, `${sep}app.asar.unpacked${sep}`);
}

/** How Alex starts Playwright MCP. Checked against `--help` of the installed version. */
export function mcpArgs(options: {
  /** A browser that is installed, or Chromium. */
  browser: 'chrome' | 'msedge' | 'chromium';
  /** Kept between runs, so sign-ins to job sites last. */
  profile: string;
  output: string;
  /** Alex's guard proxy, which refuses this computer and the local network. */
  proxy: string | null;
  headless: boolean;
}): string[] {
  return [
    '--browser',
    options.browser,
    '--user-data-dir',
    options.profile,
    '--output-dir',
    options.output,
    ...(options.proxy ? ['--proxy-server', options.proxy] : []),
    ...(options.headless ? ['--headless'] : []),
    '--timeout-action',
    '15000',
    '--timeout-navigation',
    '60000',
  ];
}

/**
 * The only tools Alex calls. The guard checks each call's arguments too; this list stops anything
 * else at the lowest level, such as running code in the page or pressing keys that could submit.
 */
export const MCP_TOOLS = new Set([
  'browser_navigate',
  'browser_snapshot',
  'browser_click',
  'browser_type',
  'browser_select_option',
  'browser_file_upload',
  'browser_wait_for',
  'browser_tabs',
  'browser_close',
]);

/**
 * Running code in the page: only one of Alex's fixed scroll scripts, word for word, with at most
 * the element to scroll to. Any other `browser_evaluate` is refused like a tool not on the list.
 */
export function allowedEvaluate(args: Record<string, unknown>): boolean {
  const keys = Object.keys(args);
  return (
    typeof args.function === 'string' &&
    SCROLL_SCRIPTS.has(args.function) &&
    // A snapshot's element reference only, never a selector.
    (args.target === undefined ||
      (typeof args.target === 'string' && /^(?:f\d+)?e\d+$/.test(args.target))) &&
    keys.every((key) => key === 'function' || key === 'element' || key === 'target')
  );
}

/** What Playwright MCP and its browser need from the environment, and nothing else. */
const PASSED_ON = [
  'PATH',
  'HOME',
  'USERPROFILE',
  'APPDATA',
  'LOCALAPPDATA',
  'PROGRAMFILES',
  'PROGRAMFILES(X86)',
  'SYSTEMROOT',
  'SYSTEMDRIVE',
  'WINDIR',
  'TEMP',
  'TMP',
  'TMPDIR',
  'LANG',
  'LC_ALL',
  'DISPLAY',
  'WAYLAND_DISPLAY',
  'XDG_RUNTIME_DIR',
  'XAUTHORITY',
  'DBUS_SESSION_BUS_ADDRESS',
  'PLAYWRIGHT_BROWSERS_PATH',
];

export function mcpEnv(env: NodeJS.ProcessEnv = process.env): Record<string, string> {
  const kept = Object.fromEntries(
    PASSED_ON.flatMap((name) => (env[name] === undefined ? [] : [[name, env[name]]])),
  );
  return { ...kept, ELECTRON_RUN_AS_NODE: '1' };
}

/** Reads what an element is, and nothing else. Never changes the page. */
const DESCRIBE =
  "(element) => ({ tag: element.tagName.toLowerCase(), type: typeof element.type === 'string' ? element.type : null, text: (element.innerText || element.value || element.getAttribute('aria-label') || '').slice(0, 200) })";

/** The text of a tool's answer. */
const textOf = (result: Record<string, unknown>) =>
  (Array.isArray(result.content) ? (result.content as { type?: string; text?: string }[]) : [])
    .filter((part) => part.type === 'text' && typeof part.text === 'string')
    .map((part) => part.text!)
    .join('\n');

/**
 * Playwright MCP, run by Electron as Node and reached over stdio. It starts on first use, starts
 * again after a crash, and is stopped with `close`.
 */
export class McpClient {
  private connection: { client: Client; transport: StdioClientTransport } | null = null;
  private starting: Promise<{ client: Client; transport: StdioClientTransport }> | null = null;

  constructor(
    private readonly options: {
      /** Electron itself, or Node in tests. */
      command: string;
      cliPath: string;
      args: string[];
      /** Added to the minimal environment, such as where Chromium was downloaded to. */
      env?: Record<string, string>;
      /**
       * The folder it starts in. Besides its output folder, Playwright MCP only uploads files
       * from here: Alex's documents folder, never the folder Alex runs in.
       */
      cwd?: string;
    },
  ) {}

  get running(): boolean {
    return this.connection !== null;
  }

  /** A new id each time Playwright MCP starts, and with it a new browser. */
  get session(): string | null {
    return this.sessionId;
  }
  private sessionId: string | null = null;

  get pid(): number | null {
    return this.connection?.transport.pid ?? null;
  }

  /** Calls one tool and gives back the text it answered. Throws when the tool reports an error. */
  async call(tool: string, args: Record<string, unknown>, signal?: AbortSignal): Promise<string> {
    const scroll = tool === 'browser_evaluate' && allowedEvaluate(args);
    if (!MCP_TOOLS.has(tool) && !scroll) throw new Error(`The tool ${tool} is not allowed`);
    const { client } = await this.connect();
    const result = await client.callTool({ name: tool, arguments: args }, undefined, {
      ...(signal ? { signal } : {}),
      timeout: 120_000,
    });
    const text = textOf(result);
    if (result.isError) throw new Error(`${tool} failed: ${text.slice(0, 500)}`);
    return text;
  }

  /**
   * What an element really is and the text it shows, read with a fixed function written here.
   * The model can never run code in the page; only this reader does.
   */
  async describe(ref: string, signal?: AbortSignal): Promise<Control | null> {
    if (!/^(?:f\d+)?e\d+$/.test(ref)) return null;
    const { client } = await this.connect();
    const result = await client.callTool(
      {
        name: 'browser_evaluate',
        arguments: { element: 'form element', target: ref, function: DESCRIBE },
      },
      undefined,
      { ...(signal ? { signal } : {}), timeout: 30_000 },
    );
    if (result.isError) return null;
    const json = /### Result\n([\s\S]*?)(?:\n### |$)/.exec(textOf(result))?.[1];
    try {
      const parsed = JSON.parse(json ?? 'null') as Partial<Control> | null;
      if (!parsed || typeof parsed.tag !== 'string') return null;
      return {
        tag: parsed.tag,
        type: typeof parsed.type === 'string' ? parsed.type : null,
        text: typeof parsed.text === 'string' ? parsed.text : null,
      };
    } catch {
      return null;
    }
  }

  async close(): Promise<void> {
    const connection = this.connection ?? (await this.starting?.catch(() => null));
    this.connection = null;
    this.starting = null;
    await connection?.client.close().catch(() => {});
  }

  private connect() {
    if (this.connection) return Promise.resolve(this.connection);
    this.starting ??= (async () => {
      const transport = new StdioClientTransport({
        command: this.options.command,
        args: [this.options.cliPath, ...this.options.args],
        env: { ...mcpEnv(), ...this.options.env },
        ...(this.options.cwd ? { cwd: this.options.cwd } : {}),
        stderr: 'ignore',
      });
      const client = new Client({ name: 'alex', version: '1' });
      const connection = { client, transport };
      // A crash ends the connection; the next call starts it again.
      client.onclose = () => {
        if (this.connection === connection) this.connection = null;
      };
      try {
        await client.connect(transport);
      } finally {
        this.starting = null;
      }
      this.connection = connection;
      this.sessionId = randomUUID();
      return connection;
    })();
    return this.starting;
  }
}
