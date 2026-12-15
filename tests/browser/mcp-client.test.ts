import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { findBrowser } from '../../src/main/mcp/browsers';
import { startGuardProxy } from '../../src/main/jobs/guard-proxy';
import { isPrivateAddress } from '../../src/main/jobs/private-address';
import { McpClient, mcpArgs, mcpCliPath, mcpEnv } from '../../src/main/mcp/client';

/** Needs Google Chrome. Runs headless, in a profile kept in memory. */
const root = resolve(import.meta.dirname, '../..');
const chrome = findBrowser() === 'chrome' && process.platform !== 'win32';
let server: Server;
let url: string;
beforeAll(async () => {
  server = createServer((_, response) => {
    response.setHeader('content-type', 'text/html');
    response.end(
      '<title>Apply</title><label>First name <input name="first"></label>' +
        '<label>Resume <input type="file" name="resume"></label>',
    );
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/`;
});
afterAll(
  () =>
    new Promise((resolve) => {
      server.closeAllConnections();
      server.close(resolve);
    }),
);

/** Browsers started with this profile: their main process only. */
const browsersUsing = (profile: string) =>
  execFileSync('ps', ['-ax', '-o', 'pid=,command='], { encoding: 'utf8' })
    .split('\n')
    .filter((line) => line.includes(`--user-data-dir=${profile}`) && !line.includes('--type='));

const alive = (pid: number) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
};

describe('McpClient', () => {
  it('builds the arguments Alex starts Playwright MCP with', () => {
    expect(
      mcpArgs({
        browser: 'chrome',
        profile: '/data/browser-profile',
        output: '/data/agent-output',
        proxy: 'http://127.0.0.1:9000',
        headless: false,
      }),
    ).toEqual([
      '--browser',
      'chrome',
      '--user-data-dir',
      '/data/browser-profile',
      '--output-dir',
      '/data/agent-output',
      '--proxy-server',
      'http://127.0.0.1:9000',
      '--timeout-action',
      '15000',
      '--timeout-navigation',
      '60000',
    ]);
  });

  it('refuses tools Alex never uses, before anything starts', async () => {
    const client = new McpClient({ command: process.execPath, cliPath: mcpCliPath(), args: [] });
    for (const tool of ['browser_evaluate', 'browser_run_code_unsafe', 'browser_press_key']) {
      await expect(client.call(tool, {})).rejects.toThrow('not allowed');
    }
    expect(client.running).toBe(false);
  });

  it('gives Playwright MCP only what it needs from the environment', () => {
    const env = mcpEnv({
      PATH: '/usr/bin',
      HOME: '/Users/maya',
      OPENROUTER_API_KEY: 'sk-or-secret',
      ALEX_CHECKPOINTS_FILE: '/data/checkpoints.db',
      DISPLAY: ':0',
    });
    expect(env).toEqual({
      PATH: '/usr/bin',
      HOME: '/Users/maya',
      DISPLAY: ':0',
      ELECTRON_RUN_AS_NODE: '1',
    });
  });

  it.skipIf(!chrome)(
    'opens a page and reads it, starts again after a crash, and leaves nothing running',
    { timeout: 120_000 },
    async () => {
      const profile = mkdtempSync(join(tmpdir(), 'alex profile '));
      const client = new McpClient({
        command: process.execPath,
        cliPath: mcpCliPath(),
        args: [
          '--browser',
          'chrome',
          '--headless',
          '--user-data-dir',
          profile,
          '--output-dir',
          profile,
        ],
      });
      await client.call('browser_navigate', { url });
      const snapshot = await client.call('browser_snapshot', {});
      expect(snapshot).toContain('First name');
      // What the element really is, read by Alex's own function.
      const ref = /textbox "First name" \[ref=(e\d+)\]/.exec(snapshot)?.[1];
      expect(await client.describe(ref!)).toEqual({ tag: 'input', type: 'text', text: '' });
      expect(await client.describe('body')).toBeNull();

      const first = client.pid!;
      process.kill(first, 'SIGKILL');
      await expect.poll(() => client.running).toBe(false);
      await client.call('browser_navigate', { url });
      expect(await client.call('browser_snapshot', {})).toContain('First name');
      const second = client.pid!;
      expect(second).not.toBe(first);

      // The browser of the crashed run is gone too: none is left using the profile.
      await expect.poll(() => browsersUsing(profile), { timeout: 15_000 }).toHaveLength(1);

      await client.close();
      await expect.poll(() => alive(second)).toBe(false);
      await expect.poll(() => browsersUsing(profile)).toEqual([]);
      expect(client.running).toBe(false);
      rmSync(profile, { recursive: true, force: true });
    },
  );

  it.skipIf(!chrome)(
    'uploads only files from the folder it is started in',
    { timeout: 120_000 },
    async () => {
      const profile = mkdtempSync(join(tmpdir(), 'alex profile '));
      const documents = mkdtempSync(join(tmpdir(), 'alex documents '));
      const elsewhere = mkdtempSync(join(tmpdir(), 'alex elsewhere '));
      writeFileSync(join(documents, 'resume.pdf'), '%PDF-1.4');
      writeFileSync(join(elsewhere, 'secret.pdf'), '%PDF-1.4');
      const client = new McpClient({
        command: process.execPath,
        cliPath: mcpCliPath(),
        args: [
          '--browser',
          'chrome',
          '--headless',
          '--user-data-dir',
          profile,
          '--output-dir',
          profile,
        ],
        cwd: documents,
      });
      try {
        await client.call('browser_navigate', { url });
        const snapshot = await client.call('browser_snapshot', {});
        const ref = /button "Resume" \[ref=(e\d+)\]/.exec(snapshot)?.[1];
        const upload = async (path: string) => {
          await client.call('browser_click', { element: 'Resume', target: ref! });
          await client.call('browser_file_upload', { paths: [path] });
        };
        await upload(join(documents, 'resume.pdf'));
        await expect(upload(join(elsewhere, 'secret.pdf'))).rejects.toThrow(
          'outside allowed roots',
        );
        // Nor anything of the folder Alex itself runs in.
        // The refused upload left the file chooser open.
        await expect(
          client.call('browser_file_upload', { paths: [join(root, 'package.json')] }),
        ).rejects.toThrow('outside allowed roots');
      } finally {
        await client.close();
        for (const folder of [profile, documents, elsewhere]) {
          rmSync(folder, { recursive: true, force: true });
        }
      }
    },
  );

  it.skipIf(!chrome)(
    'keeps the agent browser away from this computer through the guard proxy',
    { timeout: 120_000 },
    async () => {
      const guard = await startGuardProxy({ isPrivate: isPrivateAddress });
      const profile = mkdtempSync(join(tmpdir(), 'alex profile '));
      const client = new McpClient({
        command: process.execPath,
        cliPath: mcpCliPath(),
        args: [
          ...mcpArgs({
            browser: 'chrome',
            profile,
            output: profile,
            proxy: `http://127.0.0.1:${guard.port}`,
            headless: true,
          }),
        ],
      });
      try {
        // The local page is there, but the agent's browser can't reach it.
        await client.call('browser_navigate', { url }).catch(() => '');
        expect(await client.call('browser_snapshot', {})).not.toContain('First name');
      } finally {
        await client.close();
        await guard.close();
        rmSync(profile, { recursive: true, force: true });
      }
    },
  );
});
