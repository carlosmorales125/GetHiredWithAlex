/**
 * Serves the built site (`site/dist`) the way Cloudflare Pages does, for the site's E2E tests:
 * `/` goes through the real Pages Function (`site/functions/index.ts`), whose replies `_headers`
 * doesn't reach (Pages doesn't apply it to Functions); `_headers` applies to every other page (so
 * the Content-Security-Policy is tested); a folder's page without its final slash redirects to it
 * (`/support` → `/support/`, with 308); and missing pages get 404.html. `/test-email/*` stands in
 * for the email Worker and records what it receives.
 */
import { readFileSync, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { onRequest } from '../../site/functions/index';

export const SITE_PORT = 4329;
const dist = join(import.meta.dirname, '../../site/dist');

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
};

/** `_headers` rules: a path pattern (`*` matches anything), headers to set, and `! Name` to drop. */
function readHeaders() {
  const rules: { pattern: RegExp; set: [string, string][]; drop: string[] }[] = [];
  const file = join(dist, '_headers');
  if (!existsSync(file)) return rules;
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    if (line.trim() === '' || line.trim().startsWith('#')) continue;
    if (!/^\s/.test(line)) {
      const source = line
        .trim()
        .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
        .replaceAll('*', '.*');
      rules.push({ pattern: new RegExp(`^${source}$`), set: [], drop: [] });
      continue;
    }
    const rule = rules.at(-1)!;
    const text = line.trim();
    if (text.startsWith('!')) rule.drop.push(text.slice(1).trim().toLowerCase());
    else {
      const at = text.indexOf(':');
      rule.set.push([text.slice(0, at).trim().toLowerCase(), text.slice(at + 1).trim()]);
    }
  }
  return rules;
}

function headersFor(path: string, rules: ReturnType<typeof readHeaders>) {
  const headers = new Map<string, string>();
  for (const rule of rules) {
    if (!rule.pattern.test(path)) continue;
    for (const name of rule.drop) headers.delete(name);
    for (const [name, value] of rule.set) headers.set(name, value);
  }
  return headers;
}

function fileFor(pathname: string): string | null {
  const clean = normalize(decodeURIComponent(pathname)).replace(/^(\.\.[/\\])+/, '');
  for (const candidate of [
    join(dist, clean),
    join(dist, clean, 'index.html'),
    join(dist, `${clean}.html`),
  ]) {
    if (!candidate.startsWith(dist)) return null;
    if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
  }
  return null;
}

export const received: unknown[] = [];

export function startSiteServer(port = SITE_PORT) {
  const rules = readHeaders();
  const server = createServer((incoming, outgoing) => {
    void (async () => {
      const url = new URL(incoming.url ?? '/', `http://127.0.0.1:${port}`);
      const headers = new Headers();
      for (const [name, value] of Object.entries(incoming.headers)) {
        if (typeof value === 'string') headers.set(name, value);
      }

      if (url.pathname.startsWith('/test-email/')) {
        let body = '';
        for await (const chunk of incoming) body += String(chunk);
        received.push({ path: url.pathname, body: JSON.parse(body || 'null') as unknown });
        outgoing.writeHead(200, { 'content-type': 'application/json' });
        outgoing.end(JSON.stringify({ token: 'a'.repeat(64) }));
        return;
      }
      if (url.pathname === '/test-email-received') {
        outgoing.writeHead(200, { 'content-type': 'application/json' });
        outgoing.end(JSON.stringify(received.splice(0)));
        return;
      }

      // Pages serves `support/index.html` at `/support/` and redirects `/support` there.
      const folder = normalize(decodeURIComponent(url.pathname));
      if (
        url.pathname !== '/' &&
        !url.pathname.endsWith('/') &&
        existsSync(join(dist, folder, 'index.html'))
      ) {
        outgoing.writeHead(308, { location: `${url.pathname}/${url.search}` });
        outgoing.end();
        return;
      }

      const serve = (withHeaders: boolean): Promise<Response> => {
        const file = fileFor(url.pathname);
        const status = file ? 200 : 404;
        const path = file ?? join(dist, '404.html');
        const response = new Response(readFileSync(path), {
          status,
          headers: { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' },
        });
        if (withHeaders) {
          for (const [name, value] of headersFor(url.pathname, rules))
            response.headers.set(name, value);
        }
        return Promise.resolve(response);
      };
      const response =
        url.pathname === '/'
          ? await onRequest({ request: new Request(url, { headers }), next: () => serve(false) })
          : await serve(true);
      outgoing.writeHead(response.status, Object.fromEntries(response.headers));
      outgoing.end(Buffer.from(await response.arrayBuffer()));
    })();
  });
  return new Promise<typeof server>((resolve) =>
    server.listen(port, '127.0.0.1', () => resolve(server)),
  );
}

if (process.argv[1]?.endsWith('server.ts')) {
  void startSiteServer().then(() => console.log(`Site at http://127.0.0.1:${SITE_PORT}`));
}
