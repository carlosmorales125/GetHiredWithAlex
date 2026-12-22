import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { letterLayoutSchema } from '@shared/letters';
import { net } from 'electron';
import { createNetworkLog } from '../main/network-log';
import type { z } from 'zod';
import { RpcError, RpcPeer, type Endpoint } from '@shared/rpc';
import {
  harnessMethods,
  hostEvents,
  hostMethods,
  workerEvents,
  workerMethods,
  type Secrets,
} from '@shared/worker-protocol';
import type { Handlers } from '@shared/rpc';
import { DocumentError, readDocument, readLayout } from '../main/documents/read';
import { removeForbidden } from '../main/harness/guards/private-details';
import { createHarness } from '../main/harness/service';
import { createOpenRouterAudio, OPENROUTER_API } from '../main/harness/voice/openrouter-audio';
import { createAgentBrowser } from '../main/mcp/agent-browser';
import { sherpaEngines } from './voice/engines';
import { Speaker } from './voice/tts';
import { VoiceService } from './voice/voice-service';

/** In memory only. */
const memory: { secrets: Secrets | null } = { secrets: null };

type ReadReply = z.infer<(typeof workerMethods)['documents:read']['output']>;

type Harness = ReturnType<typeof createHarness>;

function serve(endpoint: Endpoint): void {
  // Saved runs are opened with the database key, which comes with the first secrets.
  let harness: Harness | null = null;
  // Test builds note every address the worker asks for (models, speech); packaged apps never do.
  const network = createNetworkLog();
  const workerFetch =
    process.env.ALEX_TEST_HOOKS === '1'
      ? network.wrap((url, init) => net.fetch(url, init))
      : (url: string, init?: RequestInit) => net.fetch(url, init);
  let harnessReady: (value: Harness) => void = () => {};
  const ready = new Promise<Harness>((resolve) => (harnessReady = resolve));
  // Nothing starts until a run fills a form.
  const agentBrowser = createAgentBrowser({
    // Electron, run as Node, starts Playwright MCP and the browser download.
    command: process.execPath,
    folders: {
      browsers: process.env.ALEX_BROWSER_DIR!,
      profile: process.env.ALEX_BROWSER_PROFILE!,
      output: process.env.ALEX_AGENT_OUTPUT!,
      documents: process.env.ALEX_DOCUMENTS_DIR!,
    },
    allowPrivate: process.env.ALEX_PRIVATE_PAGES === '1',
    headless: process.env.ALEX_AGENT_HEADLESS === '1',
  });
  const startHarness = (secrets: Secrets, checkpointsFile = process.env.ALEX_CHECKPOINTS_FILE!) =>
    createHarness({
      checkpointsFile,
      checkpointsKey: secrets.databaseKey,
      secrets: () => memory.secrets,
      // Electron's fetch follows the system's proxy settings. Node's doesn't.
      fetch: (url, init) => workerFetch(url, init),
      readPage: async (url, signal) => {
        const stop = () => void main.call('page:cancel', {}).catch(() => {});
        signal.addEventListener('abort', stop);
        try {
          return await main.call('page:read', { url }, { timeoutMs: 90_000 });
        } finally {
          signal.removeEventListener('abort', stop);
        }
      },
      openJob: async (url) => {
        await main.call('external:open', { url });
      },
      browser: agentBrowser,
      // Held values travel to main only here, never into a saved run.
      executeCommand: (runId, command, held) =>
        main.call('command:execute', { runId, command, held }, { timeoutMs: 60_000 }),
      documents: {
        forEdit: (input) => main.call('documents:forEdit', input, { timeoutMs: 30_000 }),
        // Checking and saving takes main a moment; the files are written after it answers.
        applyEdits: (input) => main.call('documents:applyEdits', input, { timeoutMs: 60_000 }),
      },
      emit: ({ type, payload }) => main.emit(type, payload),
    });
  // Calls wait for the harness rather than fail.
  const harnessHandlers = Object.fromEntries(
    Object.keys(harnessMethods).map((name) => [
      name,
      async (input: never) =>
        ((await ready).handlers as Record<string, (input: never) => unknown>)[name]!(input),
    ]),
  ) as Handlers<typeof harnessMethods>;
  // OpenRouter's speech endpoints, only for people who chose them. The key is read per request.
  const openRouterAudio = createOpenRouterAudio({
    apiBase: process.env.ALEX_OPENROUTER_API || OPENROUTER_API,
    fetch: (url, init) => workerFetch(url, init),
    secrets: () => memory.secrets,
    // Each request is its own row in `llm_usage`, with task `voice` and no run of its own.
    onUsage: (usage) => main.emit('harness:usage', { runId: randomUUID(), ...usage }),
  });
  // Engines load on the first `voice:start` or `voice:speak`, never here.
  const voice = new VoiceService({
    engines: sherpaEngines,
    emit: (type, payload) => main.emit(type, payload),
    cloud: {
      available: () => Boolean(memory.secrets?.openRouterKey),
      transcribe: (input) => openRouterAudio.transcribe(input),
    },
  });
  const speaker = new Speaker({ engines: sherpaEngines, cloud: openRouterAudio });
  const main = new RpcPeer(endpoint, {
    calls: hostMethods,
    serves: workerMethods,
    emits: workerEvents,
    hears: hostEvents,
    handlers: {
      ...harnessHandlers,
      'voice:start': (input) => voice.start(input),
      'voice:stop': () => voice.stop(),
      'voice:heard': (input) => voice.heard(input),
      'voice:mute': (input) => voice.mute(input),
      'voice:speak': (input) => speaker.speak(input),
      'voice:speakCancel': ({ id }) => speaker.cancel(id),
      'documents:read': async ({ path, kind, letter = false }): Promise<ReadReply> => {
        try {
          const data = new Uint8Array(await readFile(path));
          const text = await readDocument(data, kind, { paragraphs: letter });
          if (!letter) return { ok: true, text: removeForbidden(text) };
          const layout = letterLayoutSchema
            .nullable()
            .catch(null)
            .parse(await readLayout(data, kind));
          return { ok: true, text: removeForbidden(text), layout };
        } catch (error) {
          return { ok: false, problem: error instanceof DocumentError ? error.problem : 'damaged' };
        }
      },
      ping: () => ({ pid: process.pid }),
      'agent:closeBrowser': () => agentBrowser.close(),
      'secrets:set': (next) => {
        memory.secrets = next;
        if (!harness) {
          try {
            harness = startHarness(next);
          } catch (error) {
            // Saved runs can't be opened: Alex still works, without picking up earlier runs,
            // rather than leave every call waiting.
            console.error('Saved runs could not be opened:', (error as { code?: string }).code);
            harness = startHarness(next, ':memory:');
          }
          harnessReady(harness);
        }
      },
      shutdown: async () => {
        memory.secrets = null;
        harness?.close();
        // The agent's browser closes with Alex, so its profile is free next time.
        await Promise.race([
          agentBrowser.close().catch(() => {}),
          // Main stops waiting after 2 seconds.
          new Promise((resolve) => setTimeout(resolve, 1_500)),
        ]);
        // Leave time for the reply to be sent.
        setImmediate(() => process.exit(0));
      },
      'test:network': () => {
        if (process.env.ALEX_TEST_HOOKS !== '1') throw new RpcError('forbidden');
        return network.all();
      },
      'test:busy': ({ ms }) => {
        if (process.env.ALEX_TEST_HOOKS !== '1') throw new RpcError('forbidden');
        const end = Date.now() + ms;
        while (Date.now() < end);
      },
    },
  });
  main.on('voice:frames', (frames) => voice.frames(frames));
  main.emit('ready', {});
}

process.parentPort.once('message', ({ ports: [port] }) => {
  if (!port) throw new Error('The worker was started without a port');
  serve({
    postMessage: (message) => port.postMessage(message),
    onMessage: (listener) => {
      port.on('message', (event) => listener(event.data));
      port.start();
    },
  });
});
