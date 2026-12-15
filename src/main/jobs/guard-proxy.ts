import { lookup } from 'node:dns/promises';
import { createServer, request } from 'node:http';
import { connect, isIP, type AddressInfo } from 'node:net';
import { pipeline, type Duplex } from 'node:stream';

interface Options {
  isPrivate: (host: string) => boolean;
  resolve?: (name: string) => Promise<string[]>;
}
export interface GuardProxy {
  port: number;
  close: () => Promise<void>;
}

const lookUp = async (name: string) =>
  (await lookup(name, { all: true })).map(({ address }) => address);
const ignore = () => {};

/**
 * A web proxy on this computer that all traffic of job pages goes through. It looks each name up
 * once, refuses addresses on this computer and the local network, and connects to the very address
 * it checked. Checking before the browser connects isn't enough: a site can give its name another
 * address in between.
 */
export async function startGuardProxy({
  isPrivate,
  resolve = lookUp,
}: Options): Promise<GuardProxy> {
  const sockets = new Set<Duplex>();

  /** The address to connect to. Throws when there is none that is allowed. */
  const allowed = async (hostname: string): Promise<string> => {
    const host = hostname.replace(/^\[|\]$/g, '');
    if (!host || isPrivate(host)) throw new Error('Not allowed');
    const addresses = isIP(host) ? [host] : await resolve(host);
    if (!addresses[0] || (!isIP(host) && addresses.some(isPrivate))) throw new Error('Not allowed');
    // Not every network has IPv6, and here there is no second try.
    return addresses.find((address) => isIP(address) === 4) ?? addresses[0];
  };

  const server = createServer((incoming, response) => {
    const refuse = () => {
      if (!response.headersSent) response.writeHead(502);
      response.end();
    };
    const forward = async () => {
      const url = new URL(incoming.url!);
      if (url.protocol !== 'http:') return refuse();
      const host = await allowed(url.hostname);
      const headers = { ...incoming.headers };
      delete headers['proxy-connection'];
      const outgoing = request(
        {
          host,
          port: url.port || 80,
          path: url.pathname + url.search,
          method: incoming.method,
          headers,
        },
        (reply) => {
          response.writeHead(reply.statusCode!, reply.headers);
          pipeline(reply, response, ignore);
        },
      );
      outgoing.on('error', refuse);
      response.on('close', () => outgoing.destroy());
      incoming.pipe(outgoing);
    };
    forward().catch(refuse);
  });

  server.on('connect', (incoming, client: Duplex, head: Buffer) => {
    client.on('error', ignore);
    const tunnel = async () => {
      const [, name, port] = /^(.+):(\d{1,5})$/.exec(incoming.url ?? '') ?? [];
      const host = await allowed(name ?? '');
      const remote = connect({ host, port: Number(port) });
      sockets.add(remote);
      remote.on('close', () => sockets.delete(remote));
      remote.once('error', refuse);
      remote.once('connect', () => {
        remote.off('error', refuse);
        client.write('HTTP/1.1 200 Connection established\r\n\r\n');
        remote.write(head);
        pipeline(client, remote, client, ignore);
      });
    };
    const refuse = () => client.end('HTTP/1.1 502 Bad Gateway\r\n\r\n');
    tunnel().catch(refuse);
  });
  server.on('connection', (socket) => {
    sockets.add(socket);
    socket.on('close', () => sockets.delete(socket));
  });

  await new Promise<void>((ready, fail) => {
    server.once('error', fail);
    server.listen(0, '127.0.0.1', ready);
  });
  return {
    port: (server.address() as AddressInfo).port,
    close: () =>
      new Promise((closed) => {
        server.close(() => closed());
        for (const socket of sockets) socket.destroy();
      }),
  };
}

const SCHEMES: Record<string, string> = {
  PROXY: 'http',
  HTTP: 'http',
  HTTPS: 'https',
  SOCKS: 'socks4',
  SOCKS4: 'socks4',
  SOCKS5: 'socks5',
};

/**
 * The fixed rule for the network's own proxy, from what the system says for an address, such as
 * "PROXY 10.0.0.1:8080; DIRECT". Null when the address isn't sent to a proxy. The way around the
 * proxy is left out, so the browser never connects to anything by itself.
 */
export function proxyRuleOf(route: string): string | null {
  const [first = ''] = route.split(';').map((entry) => entry.trim());
  const [, kind = '', server = '', port = ''] =
    /^(\w+)\s+((?:[a-z\d](?:[a-z\d.-]*[a-z\d])?|\[[\da-f:.]+\]):(\d{1,5}))$/i.exec(first) ?? [];
  const scheme = SCHEMES[kind.toUpperCase()];
  // Only a name or address and a port: anything else could add rules of its own.
  return scheme && Number(port) <= 65_535 ? `${scheme}://${server}` : null;
}
