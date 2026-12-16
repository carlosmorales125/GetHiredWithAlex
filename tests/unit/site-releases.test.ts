import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readReleases, renderNotes } from '../../site/src/lib/releases';

const fixture = join(import.meta.dirname, '../fixtures/site/releases.json');

describe('releases for the site', () => {
  it('lists published releases, newest first, without pre-releases', async () => {
    const releases = await readReleases({ file: fixture });
    expect(releases.map((release) => release.version)).toEqual(['0.2.0', '0.1.0']);
    expect(releases[0]).toMatchObject({
      date: '2027-02-01T12:00:00Z',
      url: 'https://github.com/carlosmorales125/GetHiredWithAlex/releases/tag/v0.2.0',
    });
  });

  it('gives each installer its platform, size and checksum from SHA256SUMS.txt', async () => {
    const [latest] = await readReleases({ file: fixture });
    expect(latest?.downloads).toEqual([
      {
        platform: 'windows',
        name: 'Alex-0.2.0-win-x64.exe',
        url: 'https://github.com/carlosmorales125/GetHiredWithAlex/releases/download/v0.2.0/Alex-0.2.0-win-x64.exe',
        size: 104857600,
        sha256: '1'.repeat(64),
      },
      expect.objectContaining({ platform: 'macArm', sha256: '2'.repeat(64) }),
      expect.objectContaining({ platform: 'macIntel', sha256: '3'.repeat(64) }),
      expect.objectContaining({ platform: 'deb', sha256: '4'.repeat(64) }),
      expect.objectContaining({ platform: 'appImage', sha256: '5'.repeat(64) }),
    ]);
  });

  it('builds without releases when GitHub has none or can’t be reached', async () => {
    const missing = () => Promise.resolve(new Response('Not Found', { status: 404 }));
    expect(await readReleases({ fetch: missing })).toEqual([]);
    const offline = () => Promise.reject(new Error('offline'));
    expect(await readReleases({ fetch: offline })).toEqual([]);
  });

  it('renders release notes as Markdown without HTML or unsafe links', () => {
    const html = renderNotes(
      '## New\n\n[ok](https://example.com) <script>x</script> [bad](javascript:alert(1))',
    );
    expect(html).toContain('<a href="https://example.com">ok</a>');
    expect(html).not.toContain('<script>');
    expect(html).not.toContain('javascript:');
    expect(html).toContain('<h3>New</h3>');
  });
});
