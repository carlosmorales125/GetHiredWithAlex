import { createRequire } from 'node:module';
import { dirname, join, sep } from 'node:path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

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
    },
  ) {}

  get running(): boolean {
    return this.connection !== null;
  }

  get pid(): number | null {
    return this.connection?.transport.pid ?? null;
  }

  /** Calls one tool and gives back the text it answered. Throws when the tool reports an error. */
  async call(tool: string, args: Record<string, unknown>, signal?: AbortSignal): Promise<string> {
    const { client } = await this.connect();
    const result = await client.callTool({ name: tool, arguments: args }, undefined, {
      ...(signal ? { signal } : {}),
      timeout: 120_000,
    });
    const text = textOf(result);
    if (result.isError) throw new Error(`${tool} failed: ${text.slice(0, 500)}`);
    return text;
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
        env: { ...(process.env as Record<string, string>), ELECTRON_RUN_AS_NODE: '1' },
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
      return connection;
    })();
    return this.starting;
  }
}
