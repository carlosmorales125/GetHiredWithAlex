import { createServer, request as forward } from 'node:http';
import type { AddressInfo } from 'node:net';

/**
 * A web proxy that notes every server the app tries to reach beyond this computer. Plain requests
 * go to `route(path)`. Encrypted ones are noted and refused, since no test should make any.
 */
export async function startRecordingProxy(route: (path: string) => string) {
  const hosts = new Set<string>();
  const server = createServer((request, response) => {
    const url = new URL(request.url!);
    hosts.add(url.hostname);
    const target = new URL(route(url.pathname));
    request.pipe(
      forward(
        {
          hostname: target.hostname,
          port: target.port,
          path: url.pathname,
          method: request.method,
          headers: request.headers,
        },
        (reply) => {
          response.writeHead(reply.statusCode!, reply.headers);
          reply.pipe(response);
        },
      ),
    );
  });
  server.on('connect', (request, socket) => {
    hosts.add(request.url!.split(':')[0]!);
    socket.end('HTTP/1.1 403 Forbidden\r\n\r\n');
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  return {
    hosts,
    /** Chromium's network stack follows the flag, and Node's own fetch follows the variables. */
    flags: [`--proxy-server=${address}`, '--disable-component-update'],
    env: {
      NODE_USE_ENV_PROXY: '1',
      HTTP_PROXY: address,
      HTTPS_PROXY: address,
      NO_PROXY: 'localhost,127.0.0.1',
    },
    close: () =>
      new Promise<void>((resolve) => {
        server.close(() => resolve());
        server.closeAllConnections();
      }),
  };
}
