import { createReadStream, existsSync } from 'node:fs';
import { createServer, type ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';
import { join } from 'node:path';
import { VOICE_MODELS } from '../../src/shared/voice-models';

const RESOURCES = join(import.meta.dirname, '../../resources/voice');

/**
 * A stand-in for Alex's `voice-models-1` release on 127.0.0.1: serves each release asset from the
 * files `pnpm voice:fetch --all` put in `resources/voice/`, so their SHA-256 match the manifest.
 */
export async function startVoiceModelsServer(
  options: {
    /** Sends this many bytes of each file, then holds the response open, so a model stays downloading. */
    stallAfter?: number;
  } = {},
) {
  const requests: string[] = [];
  const held: ServerResponse[] = [];
  const files = new Map(
    VOICE_MODELS.flatMap((model) =>
      model.files.map((file) => [file.name, join(RESOURCES, model.id, ...file.path.split('/'))]),
    ),
  );
  const server = createServer((request, response) => {
    const name = decodeURIComponent(new URL(request.url!, 'http://stub').pathname.slice(1));
    requests.push(name);
    const path = files.get(name);
    if (!path || !existsSync(path)) {
      response.writeHead(404, { connection: 'close' }).end();
      return;
    }
    response.writeHead(200, { 'content-type': 'application/octet-stream', connection: 'close' });
    if (options.stallAfter === undefined) {
      createReadStream(path).pipe(response);
      return;
    }
    held.push(response);
    createReadStream(path, { start: 0, end: options.stallAfter - 1 }).on('data', (chunk) =>
      response.write(chunk),
    );
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  return {
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}/`,
    requests,
    /** Whether the files of a model are there to serve. */
    has: (id: string) =>
      VOICE_MODELS.find((model) => model.id === id)!.files.every((file) =>
        existsSync(files.get(file.name)!),
      ),
    close: () => {
      for (const response of held) response.destroy();
      return new Promise((resolve) => server.close(resolve));
    },
  };
}
