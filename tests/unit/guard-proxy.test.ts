import { createServer, request, type Server } from 'node:http';
import { connect, type AddressInfo } from 'node:net';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { proxyRuleOf, startGuardProxy, type GuardProxy } from '../../src/main/jobs/guard-proxy';

let site: Server;
let port: number;
let hits: string[];
let guard: GuardProxy;
/** What the names in these tests stand for. Each lookup takes the next answer. */
let answers: string[][];
const start = async (isPrivate: (address: string) => boolean) => {
  guard = await startGuardProxy({
    isPrivate,
    resolve: () => Promise.resolve((answers.length > 1 ? answers.shift() : answers[0]) ?? []),
  });
};

beforeEach(async () => {
  hits = [];
  answers = [['127.0.0.1']];
  site = createServer((incoming, response) => {
    hits.push(`${incoming.headers.host} ${incoming.url}`);
    response.end('posting');
  });
  await new Promise<void>((resolve) => site.listen(0, '127.0.0.1', resolve));
  port = (site.address() as AddressInfo).port;
});
afterEach(async () => {
  await guard.close();
  site.closeAllConnections();
  await new Promise((resolve) => site.close(resolve));
});

const plain = (url: string) =>
  new Promise<{ status: number; body: string }>((resolve, reject) => {
    const outgoing = request(
      { host: '127.0.0.1', port: guard.port, path: url, headers: { host: new URL(url).host } },
      (reply) => {
        let body = '';
        reply.on('data', (part: Buffer) => (body += part.toString()));
        reply.on('end', () => resolve({ status: reply.statusCode!, body }));
      },
    );
    outgoing.on('error', reject);
    outgoing.end();
  });
const tunnel = (target: string) =>
  new Promise<string>((resolve) => {
    const socket = connect(guard.port, '127.0.0.1');
    let text = '';
    socket.on('data', (part) => {
      text += part.toString();
      if (text.endsWith('\r\n\r\n') && text.startsWith('HTTP/1.1 200')) {
        socket.write('GET /inside HTTP/1.1\r\nHost: jobs.example\r\nConnection: close\r\n\r\n');
      }
    });
    socket.on('close', () => resolve(text));
    socket.on('error', () => {});
    socket.write(`CONNECT ${target} HTTP/1.1\r\nHost: ${target}\r\n\r\n`);
  });

describe('the guard that job pages go through', () => {
  it('passes on what is allowed', async () => {
    await start(() => false);
    expect(await plain(`http://jobs.example:${port}/a?b=1`)).toEqual({
      status: 200,
      body: 'posting',
    });
    expect(await tunnel(`jobs.example:${port}`)).toContain('posting');
    expect(hits).toEqual([`jobs.example:${port} /a?b=1`, 'jobs.example /inside']);
  });

  it.each([
    ['a private address', [['127.0.0.1']]],
    ['one private address among others', [['8.8.8.8', '127.0.0.1']]],
    ['no address at all', [[]]],
  ])('refuses a name with %s', async (_, given) => {
    answers = given;
    await start((address) => address === '127.0.0.1');
    expect((await plain(`http://jobs.example:${port}/`)).status).toBe(502);
    expect(await tunnel(`jobs.example:${port}`)).toMatch(/^HTTP\/1\.1 502/);
    expect(hits).toEqual([]);
  });

  it('refuses private addresses written out', async () => {
    await start((address) => address === '127.0.0.1');
    answers = [['8.8.8.8']];
    expect((await plain(`http://127.0.0.1:${port}/`)).status).toBe(502);
    expect(await tunnel(`127.0.0.1:${port}`)).toMatch(/^HTTP\/1\.1 502/);
    expect(hits).toEqual([]);
  });

  it('looks a name up once and connects to what it checked', async () => {
    const checked: string[] = [];
    answers = [['127.0.0.1'], ['10.0.0.1']];
    await start((address) => checked.push(address) < 0);
    expect((await plain(`http://jobs.example:${port}/`)).status).toBe(200);
    expect(checked).toEqual(['jobs.example', '127.0.0.1']);
    expect(answers).toEqual([['10.0.0.1']]);
  });

  it('survives nonsense', async () => {
    await start(() => false);
    expect(await tunnel('')).toMatch(/^HTTP\/1\.1 (400|502)/);
    expect(await tunnel('jobs.example:99999')).toMatch(/^HTTP\/1\.1 502/);
    expect((await plain(`http://jobs.example:${port}/`)).status).toBe(200);
  });
});

describe('proxyRuleOf', () => {
  it.each([
    ['PROXY 10.0.0.1:8080', 'http://10.0.0.1:8080'],
    ['PROXY proxy.corp:3128; DIRECT', 'http://proxy.corp:3128'],
    ['HTTPS proxy.corp:443; PROXY other:80', 'https://proxy.corp:443'],
    ['SOCKS5 127.0.0.1:1080', 'socks5://127.0.0.1:1080'],
    ['socks 10.1.1.1:1080', 'socks4://10.1.1.1:1080'],
    ['PROXY [2001:db8::1]:8080', 'http://[2001:db8::1]:8080'],
  ])('uses the first proxy of %s', (route, rule) => {
    expect(proxyRuleOf(route)).toBe(rule);
  });

  // The route comes from the network's setup, so it can't be trusted to hold one address only.
  it.each([
    'PROXY a.example:1,direct://',
    'PROXY a.example=b:1',
    'PROXY http://a.example:1',
    'PROXY a.example',
    'PROXY a.example:99999',
    'PROXY a.example:1 b',
  ])('refuses the odd entry %j', (route) => {
    expect(proxyRuleOf(route)).toBeNull();
  });

  it.each(['DIRECT', 'DIRECT; PROXY a:1', '', 'QUIC a:443', 'PROXY'])(
    'gives no rule for %j',
    (route) => {
      expect(proxyRuleOf(route)).toBeNull();
    },
  );
});
