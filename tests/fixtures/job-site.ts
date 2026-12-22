import { createServer, type ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';

const duties =
  'You care for patients on the night shift, keep their records, and teach new colleagues. ';
const posting = `<h1>Night Nurse</h1><p>Peachtree Valley Hospital, Atlanta</p><p>${duties.repeat(4)}</p><ul><li>Active RN license</li><li>Two years in emergency care</li></ul>`;
const html = (body: string, head = '') =>
  `<!doctype html><html lang="en"><head><title>Job</title>${head}</head><body>${body}</body></html>`;

/** A site with every kind of job page that Alex has to cope with. */
export async function startJobSite() {
  /** Every path that was asked for. */
  const hits: string[] = [];
  const held = new Set<ServerResponse>();
  const pages: Record<string, (response: ServerResponse) => void> = {
    '/plain': (r) =>
      r.end(html(`<nav>Home Careers Login</nav><main><article>${posting}</article></main>`)),
    '/data': (r) =>
      r.end(
        html(
          '<p>Loading</p>',
          `<script type="application/ld+json">${JSON.stringify({
            '@type': 'JobPosting',
            title: 'Night Nurse',
            hiringOrganization: { name: 'Peachtree Valley Hospital' },
            description: posting,
          })}</script>`,
        ),
      ),
    '/script': (r) =>
      r.end(
        html(
          '<div id="app">Loading</div>',
          `<script>setTimeout(() => { document.getElementById('app').innerHTML = ${JSON.stringify(posting)}; }, 900)</script>`,
        ),
      ),
    '/fetched': (r) =>
      r.end(
        html(
          '<div id="app">Loading</div>',
          `<script>fetch('/part').then((r) => r.text()).then((t) => { document.getElementById('app').innerHTML = t; })</script>`,
        ),
      ),
    '/part': (r) => void setTimeout(() => r.end(posting), 3_500),
    '/moved': (r) => r.writeHead(302, { location: '/plain' }).end(),
    '/moved-by-script': (r) => r.end(html('<script>location.href = "/plain"</script>')),
    '/gone': (r) => r.writeHead(404).end(html('Not here')),
    '/robot': (r) => r.writeHead(403).end(html('Please verify you are human')),
    '/empty': (r) => r.end(html('<p>Hi</p>')),
    // Tries what a page must not be able to do.
    '/rude': (r) =>
      r.end(
        html(
          `${posting}<img src="/picture.png"><script>
            alert('hi'); window.open('/popup'); localStorage.setItem('seen', 'yes');
            fetch('http://localhost:9/');
            document.body.append(' node:' + typeof process + ' require:' + typeof require + ' api:' + typeof window.api);
          </script>`,
        ),
      ),
    // Asks for the microphone, and says what it got.
    '/mic': (r) =>
      r.end(
        html(
          `${posting}<script>
            navigator.mediaDevices.getUserMedia({ audio: true }).then(
              () => document.body.append(' mic:granted'),
              (error) => document.body.append(' mic:' + error.name),
            );
          </script>`,
        ),
      ),
    '/file': (r) =>
      r.writeHead(200, { 'content-disposition': 'attachment; filename="job.zip"' }).end('zip'),
    '/slow': (r) => void held.add(r),
  };
  /** Hosts that were asked for through this site as a proxy. */
  const proxied: string[] = [];
  const server = createServer((request, response) => {
    // It also works as the web proxy of a network, which is asked for whole addresses.
    const asked = new URL(request.url!, 'http://site');
    if (request.url!.startsWith('http')) proxied.push(asked.host);
    const path = asked.pathname + asked.search;
    hits.push(path);
    response.setHeader('content-type', 'text/html; charset=utf-8');
    const page = pages[path];
    if (page) page(response);
    else response.writeHead(404).end();
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;
  return {
    port,
    url: `http://127.0.0.1:${port}`,
    hits,
    proxied,
    close: () =>
      new Promise<void>((resolve) => {
        server.close(() => resolve());
        server.closeAllConnections();
      }),
  };
}
export type JobSite = Awaited<ReturnType<typeof startJobSite>>;
