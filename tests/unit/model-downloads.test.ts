import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { createServer, type Server, type ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { openDatabase, type AlexDatabase } from '../../src/main/db';
import { voiceModels } from '../../src/main/db/schema';
import {
  ModelDownloads,
  voiceModelHandlers,
  type VoiceModelStatus,
} from '../../src/main/voice/model-downloads';
import type { LanguageCode } from '../../src/shared/languages';
import type { VoiceModel, VoiceModelId } from '../../src/shared/voice-models';

const DAY = 24 * 60 * 60 * 1000;

const bytesOf = (seed: number, size: number) => {
  const buffer = Buffer.alloc(size);
  for (let index = 0; index < size; index += 1) buffer[index] = (index * 31 + seed) % 251;
  return buffer;
};
const sha = (buffer: Buffer) => createHash('sha256').update(buffer).digest('hex');

/** The files the stand-in server holds, by release asset name. */
const BODIES = new Map<string, Buffer>();

function model(
  id: VoiceModelId,
  kind: VoiceModel['kind'],
  languages: LanguageCode[],
  files: { path: string; size: number }[],
  bundled = false,
): VoiceModel {
  return {
    id,
    kind,
    languages,
    bundled,
    license: { spdx: 'MIT', attribution: null, source: 'https://example.com' },
    files: files.map(({ path, size }, index) => {
      const body = bytesOf(id.length + index, size);
      const name = `${id}__${path.replaceAll('/', '__')}`;
      BODIES.set(name, body);
      return { name, path, sha256: sha(body), bytes: size, upstream: 'https://example.com' };
    }),
  };
}

const MODELS: VoiceModel[] = [
  model('vad-silero', 'vad', ['en'], [{ path: 'silero_vad.onnx', size: 100 }], true),
  model('tts-piper-en', 'tts', ['en'], [{ path: 'en.onnx', size: 100 }], true),
  model('stt-whisper-small', 'stt', ['es', 'fr', 'de'], [{ path: 'small.onnx', size: 300_000 }]),
  model('tts-piper-es', 'tts', ['es'], [{ path: 'es.onnx', size: 50_000 }]),
  model('tts-piper-fr', 'tts', ['fr'], [{ path: 'fr.onnx', size: 50_000 }]),
  model(
    'tts-piper-de',
    'tts',
    ['de'],
    [
      { path: 'de.onnx', size: 40_000 },
      { path: 'espeak-ng-data/de_dict', size: 5_000 },
    ],
  ),
  model('tts-piper-ru', 'tts', ['ru'], [{ path: 'ru.onnx', size: 1_000_000 }]),
];

type Mode = 'ok' | 'wrong' | 'cut' | 'slow' | 'ignoreRange';
let mode: Mode;
let requests: { name: string; range: string | undefined }[];
/** Requests the server is answering right now, and the most at once. */
let open: { now: number; most: number };
/** While set, the server holds every request until it settles. */
let gate: Promise<void> | null;
let server: Server;
let base: string;

/** `last` runs right before the last bytes leave: after them the client may already ask for the next file. */
function send(response: ServerResponse, body: Buffer, start: number, last: () => void) {
  const part = body.subarray(start);
  const headers = { 'content-length': String(part.length) };
  if (start > 0) {
    response.writeHead(206, {
      ...headers,
      'content-range': `bytes ${start}-${body.length - 1}/${body.length}`,
    });
  } else {
    response.writeHead(200, headers);
  }
  if (mode === 'wrong') {
    response.end(Buffer.alloc(part.length, 7));
  } else if (mode === 'cut') {
    // Half the file, then the connection drops.
    response.write(part.subarray(0, Math.floor(part.length / 2)), () =>
      setTimeout(() => response.socket?.destroy(), 20),
    );
  } else if (mode === 'slow') {
    let at = 0;
    const next = () => {
      if (response.destroyed) return;
      const piece = part.subarray(at, at + 16_384);
      at += 16_384;
      if (at >= part.length) {
        last();
        return void response.end(piece);
      }
      response.write(piece);
      setTimeout(next, 15);
    };
    next();
  } else {
    last();
    response.end(part);
  }
}

beforeEach(async () => {
  mode = 'ok';
  requests = [];
  // This test's own: a connection of the last one may close only now, and must not count here.
  const counter = { now: 0, most: 0 };
  open = counter;
  gate = null;
  server = createServer((request, response) => {
    counter.now += 1;
    counter.most = Math.max(counter.most, counter.now);
    // Counted done right before the last bytes leave (`send`), or when the connection closes early.
    let counted = true;
    const done = () => {
      if (counted) counter.now -= 1;
      counted = false;
    };
    response.on('close', done);
    const name = decodeURIComponent((request.url ?? '').split('/').pop() ?? '');
    const range = request.headers.range;
    requests.push({ name, range });
    const answer = () => {
      const body = BODIES.get(name);
      if (!body) return void response.writeHead(404).end();
      const start =
        range && mode !== 'ignoreRange' ? Number(/bytes=(\d+)-/.exec(range)?.[1] ?? 0) : 0;
      send(response, body, start, done);
    };
    if (gate) void gate.then(answer);
    else answer();
  });
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/voice-models-1/`;
});
afterEach(async () => {
  server.closeAllConnections();
  await new Promise((done) => server.close(done));
});

let folder: string;
let database: AlexDatabase;
let language: LanguageCode;
let paused: boolean;
let setUp: boolean;
let events: VoiceModelStatus[][];
let downloads: ModelDownloads;

function create(now = () => Date.now()) {
  downloads = new ModelDownloads({
    database,
    folder: join(folder, 'voice-models'),
    bundledDir: join(folder, 'resources voice'),
    baseUrl: base,
    fetch: (url, init) => fetch(url, init),
    language: () => language,
    paused: () => paused,
    setUp: () => setUp,
    setPaused: (value) => {
      paused = value;
    },
    onChange: (list) => events.push(list),
    now,
    models: MODELS,
  });
}

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'alex models '));
  database = openDatabase({
    file: join(folder, 'alex.db'),
    migrationsFolder: 'src/main/db/migrations',
  });
  language = 'en';
  paused = false;
  setUp = true;
  events = [];
  create();
});
afterEach(() => {
  database.close();
  rmSync(folder, { recursive: true, force: true });
});

const statusOf = (id: VoiceModelId) => downloads.list().find((entry) => entry.id === id)!;
const rows = () => database.db.select().from(voiceModels).all();
const fileOf = (id: VoiceModelId, path: string) =>
  join(folder, 'voice-models', id, ...path.split('/'));

describe('downloads', () => {
  it('writes the files where the worker looks, checks them and keeps a row', async () => {
    await downloads.ensure(['tts-piper-de'], { reason: 'user' });
    const model = MODELS.find((entry) => entry.id === 'tts-piper-de')!;
    for (const file of model.files) {
      expect(sha(readFileSync(fileOf('tts-piper-de', file.path)))).toBe(file.sha256);
      expect(existsSync(`${fileOf('tts-piper-de', file.path)}.part`)).toBe(false);
    }
    expect(statusOf('tts-piper-de')).toMatchObject({ state: 'ready', bytes: 45_000 });
    expect(rows()).toEqual([
      expect.objectContaining({ id: 'tts-piper-de', state: 'ready', bytes: 45_000 }),
    ]);
    expect(downloads.pathFor('tts-piper-de')).toBe(join(folder, 'voice-models', 'tts-piper-de'));
    expect(requests.map((request) => request.name)).toEqual([
      'tts-piper-de__de.onnx',
      'tts-piper-de__espeak-ng-data__de_dict',
    ]);
    expect(events.at(-1)?.find((entry) => entry.id === 'tts-piper-de')?.state).toBe('ready');
  });

  it('lists bundled models as bundled and others as missing', () => {
    expect(statusOf('vad-silero')).toMatchObject({ state: 'bundled', languages: ['en'] });
    expect(statusOf('tts-piper-es')).toMatchObject({ state: 'missing', bytes: 50_000 });
    expect(downloads.pathFor('tts-piper-en')).toBe(join(folder, 'resources voice', 'tts-piper-en'));
    expect(downloads.pathFor('tts-piper-es')).toBe(null);
  });

  it('deletes a file whose SHA-256 is wrong and says it was damaged', async () => {
    mode = 'wrong';
    await downloads.ensure(['tts-piper-es'], { reason: 'user' });
    expect(existsSync(fileOf('tts-piper-es', 'es.onnx'))).toBe(false);
    expect(existsSync(`${fileOf('tts-piper-es', 'es.onnx')}.part`)).toBe(false);
    expect(statusOf('tts-piper-es')).toMatchObject({ state: 'missing', problem: 'damaged' });
    expect(downloads.pathFor('tts-piper-es')).toBe(null);
    expect(events.at(-1)?.find((entry) => entry.id === 'tts-piper-es')).toMatchObject({
      state: 'missing',
      problem: 'damaged',
    });
    expect(rows()).toEqual([]);
  });

  it('goes on from where a cut connection stopped', async () => {
    mode = 'cut';
    await downloads.ensure(['stt-whisper-small'], { reason: 'user' });
    const status = statusOf('stt-whisper-small');
    expect(status.state).toBe('paused');
    expect(status.problem).toBe('failed');
    const received = status.received!;
    expect(received).toBeGreaterThan(0);
    expect(received).toBeLessThan(300_000);
    expect(statSync(`${fileOf('stt-whisper-small', 'small.onnx')}.part`).size).toBe(received);

    mode = 'ok';
    await downloads.resume();
    expect(requests.at(-1)).toEqual({
      name: 'stt-whisper-small__small.onnx',
      range: `bytes=${received}-`,
    });
    expect(statusOf('stt-whisper-small')).toMatchObject({ state: 'ready' });
    const file = MODELS.find((entry) => entry.id === 'stt-whisper-small')!.files[0]!;
    expect(sha(readFileSync(fileOf('stt-whisper-small', 'small.onnx')))).toBe(file.sha256);
  });

  it('checks a part that is already whole without asking the server again', async () => {
    const file = MODELS.find((entry) => entry.id === 'tts-piper-es')!.files[0]!;
    mkdirSync(join(folder, 'voice-models', 'tts-piper-es'), { recursive: true });
    writeFileSync(`${fileOf('tts-piper-es', 'es.onnx')}.part`, BODIES.get(file.name)!);
    await downloads.ensure(['tts-piper-es'], { reason: 'user' });
    expect(requests).toHaveLength(0);
    expect(statusOf('tts-piper-es').state).toBe('ready');
    expect(sha(readFileSync(fileOf('tts-piper-es', 'es.onnx')))).toBe(file.sha256);
  });

  it('starts the part over when the server answers a Range request with the whole file', async () => {
    const file = MODELS.find((entry) => entry.id === 'tts-piper-es')!.files[0]!;
    mkdirSync(join(folder, 'voice-models', 'tts-piper-es'), { recursive: true });
    // A part that doesn't match the file: kept, it would make the hash fail.
    writeFileSync(`${fileOf('tts-piper-es', 'es.onnx')}.part`, Buffer.alloc(10_000, 9));
    mode = 'ignoreRange';
    await downloads.ensure(['tts-piper-es'], { reason: 'user' });
    expect(requests).toEqual([{ name: file.name, range: 'bytes=10000-' }]);
    expect(statusOf('tts-piper-es')).toMatchObject({ state: 'ready' });
    expect(statusOf('tts-piper-es').problem).toBeUndefined();
    expect(sha(readFileSync(fileOf('tts-piper-es', 'es.onnx')))).toBe(file.sha256);
  });

  it('stops within one chunk of a pause, and keeps what it has', async () => {
    mode = 'slow';
    const done = downloads.ensure(['tts-piper-ru'], { reason: 'user' });
    await expect
      .poll(() => statusOf('tts-piper-ru').received ?? 0, { interval: 5 })
      .toBeGreaterThan(0);
    await downloads.pause();
    const atPause = statusOf('tts-piper-ru').received!;
    await done;
    await new Promise((wait) => setTimeout(wait, 80));
    const part = statSync(`${fileOf('tts-piper-ru', 'ru.onnx')}.part`).size;
    expect(part).toBeLessThanOrEqual(atPause + 16_384);
    expect(part).toBeLessThan(1_000_000);
    expect(statusOf('tts-piper-ru')).toMatchObject({ state: 'paused', received: part });
    expect(paused).toBe(true);
    expect(rows()).toEqual([expect.objectContaining({ id: 'tts-piper-ru', state: 'partial' })]);

    mode = 'ok';
    await downloads.resume();
    expect(paused).toBe(false);
    expect(requests.at(-1)?.range).toBe(`bytes=${part}-`);
    expect(statusOf('tts-piper-ru').state).toBe('ready');
  });

  it('sends progress at most four times a second', async () => {
    mode = 'slow';
    const started = Date.now();
    await downloads.ensure(['tts-piper-ru'], { reason: 'user' });
    const seconds = (Date.now() - started) / 1000;
    const progress = events.filter(
      (list) => list.find((entry) => entry.id === 'tts-piper-ru')?.state === 'downloading',
    );
    expect(progress.length).toBeLessThanOrEqual(Math.ceil(seconds * 4) + 2);
  });

  it('downloads one model at a time, and lists the one waiting its turn as downloading', async () => {
    mode = 'slow';
    // The server holds the first file until the test has looked, so nothing finishes first.
    let release = () => {};
    gate = new Promise<void>((done) => (release = done));
    const both = Promise.all([
      downloads.ensure(['tts-piper-es'], { reason: 'user' }),
      downloads.ensure(['tts-piper-fr'], { reason: 'user' }),
    ]);
    await vi.waitFor(() =>
      expect(requests.map(({ name }) => name)).toEqual(['tts-piper-es__es.onnx']),
    );
    // Never "missing" while it waits: it is on its way, with what is on disk so far.
    expect(statusOf('tts-piper-es').state).toBe('downloading');
    expect(statusOf('tts-piper-fr')).toMatchObject({ state: 'downloading', received: 0 });
    gate = null;
    release();
    await both;
    expect(open.most).toBe(1);
    expect(statusOf('tts-piper-es').state).toBe('ready');
    expect(statusOf('tts-piper-fr').state).toBe('ready');
  });

  it('lists a waiting model as it is while downloads are paused', async () => {
    mode = 'slow';
    // The first file is held at the server, so the pause comes before anything is done.
    let release = () => {};
    gate = new Promise<void>((done) => (release = done));
    const both = Promise.all([
      downloads.ensure(['tts-piper-es'], { reason: 'user' }),
      downloads.ensure(['tts-piper-fr'], { reason: 'user' }),
    ]);
    await vi.waitFor(() => expect(requests).toHaveLength(1));
    expect(statusOf('tts-piper-es').state).toBe('downloading');
    await downloads.pause();
    gate = null;
    release();
    await both;
    expect(statusOf('tts-piper-fr').state).toBe('missing');
  });
});

describe('removing', () => {
  it('removes a model’s folder and row', async () => {
    await downloads.ensure(['tts-piper-es'], { reason: 'user' });
    await downloads.remove('tts-piper-es');
    expect(existsSync(join(folder, 'voice-models', 'tts-piper-es'))).toBe(false);
    expect(rows()).toEqual([]);
    expect(statusOf('tts-piper-es').state).toBe('missing');
  });

  it('removes every downloaded model and leaves the bundled ones', async () => {
    await downloads.ensure(['tts-piper-es', 'tts-piper-fr'], { reason: 'user' });
    await downloads.removeAllDownloaded();
    expect(rows()).toEqual([]);
    expect(existsSync(join(folder, 'voice-models', 'tts-piper-es'))).toBe(false);
    expect(existsSync(join(folder, 'voice-models', 'tts-piper-fr'))).toBe(false);
    expect(statusOf('vad-silero').state).toBe('bundled');
    expect(statusOf('tts-piper-en').state).toBe('bundled');
    expect(statusOf('tts-piper-fr').state).toBe('missing');
  });

  it('lists a ready model whose file was deleted by hand as missing', async () => {
    await downloads.ensure(['tts-piper-es'], { reason: 'user' });
    rmSync(fileOf('tts-piper-es', 'es.onnx'));
    expect(statusOf('tts-piper-es').state).toBe('missing');
    expect(downloads.pathFor('tts-piper-es')).toBe(null);
  });
});

describe('sweep', () => {
  it('removes voices of other languages unused for 30 days, never bundled or the interface’s', async () => {
    const now = Date.UTC(2027, 0, 31);
    await downloads.ensure(['tts-piper-es', 'tts-piper-fr', 'tts-piper-de', 'stt-whisper-small'], {
      reason: 'user',
    });
    language = 'de';
    const used = (id: VoiceModelId, at: number) => {
      create(() => at);
      downloads.markUsed(id);
    };
    used('tts-piper-es', now - 31 * DAY);
    used('tts-piper-fr', now - 29 * DAY);
    used('tts-piper-de', now - 90 * DAY);
    used('stt-whisper-small', now - 90 * DAY);
    create(() => now);
    await downloads.sweep(now);
    expect(statusOf('tts-piper-es').state).toBe('missing');
    expect(existsSync(join(folder, 'voice-models', 'tts-piper-es'))).toBe(false);
    expect(statusOf('tts-piper-fr').state).toBe('ready');
    expect(statusOf('tts-piper-de').state).toBe('ready');
    expect(statusOf('stt-whisper-small').state).toBe('ready');
    expect(statusOf('tts-piper-en').state).toBe('bundled');
  });
});

describe('background downloads', () => {
  it('fetch the interface language’s models when not paused', async () => {
    language = 'es';
    await downloads.startBackground();
    expect(requests.map((request) => request.name).toSorted()).toEqual([
      'stt-whisper-small__small.onnx',
      'tts-piper-es__es.onnx',
    ]);
  });

  it('wait until the first setup is done and the User Agreement accepted', async () => {
    language = 'es';
    setUp = false;
    await downloads.startBackground();
    expect(requests).toHaveLength(0);
    // What the person asks for still downloads.
    await downloads.ensure(['tts-piper-fr'], { reason: 'user' });
    expect(requests.map((request) => request.name)).toEqual(['tts-piper-fr__fr.onnx']);
    setUp = true;
    await downloads.startBackground();
    expect(requests).toHaveLength(3);
  });

  it('wait while downloads are paused', async () => {
    language = 'es';
    paused = true;
    await downloads.startBackground();
    expect(requests).toHaveLength(0);
  });

  it('skip what is bundled', async () => {
    language = 'en';
    await downloads.startBackground();
    expect(requests).toHaveLength(0);
  });
});

describe('IPC handlers', () => {
  it('answer only the main window', async () => {
    let main = false;
    const handlers = voiceModelHandlers(downloads, () => main);
    const event = {} as Electron.IpcMainInvokeEvent;
    await expect(handlers.list(undefined, event)).rejects.toMatchObject({ code: 'forbidden' });
    await expect(handlers.download({ ids: ['tts-piper-es'] }, event)).rejects.toMatchObject({
      code: 'forbidden',
    });
    expect(requests).toHaveLength(0);
    main = true;
    expect(await handlers.list(undefined, event)).toHaveLength(MODELS.length);
  });
});

it('lists a partial row as paused, with what is on disk', () => {
  mkdirSync(join(folder, 'voice-models', 'tts-piper-es'), { recursive: true });
  writeFileSync(join(folder, 'voice-models', 'tts-piper-es', 'stray'), 'x');
  database.db
    .insert(voiceModels)
    .values({
      id: 'tts-piper-es',
      state: 'partial',
      bytes: 10,
      lastUsedAt: null,
      downloadedAt: null,
    })
    .run();
  expect(statusOf('tts-piper-es')).toMatchObject({ state: 'paused', received: 0 });
});
