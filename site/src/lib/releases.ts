/**
 * Alex's releases, for the Download and Changelog pages: read from GitHub Releases when the site
 * is built (the Release workflow rebuilds the site after each release). `SHA256SUMS.txt`, which the
 * Release workflow uploads, gives each installer's checksum. Without releases (none published yet,
 * or GitHub out of reach) the site still builds and says so.
 */
import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { Marked } from 'marked';
import { RELEASES_REPO } from '../../../src/shared/updates';

const REPO = `${RELEASES_REPO.owner}/${RELEASES_REPO.repo}`;
import { escapeHtml } from '../i18n';

export type Platform = 'windows' | 'macArm' | 'macIntel' | 'deb' | 'appImage';

export interface Download {
  platform: Platform;
  name: string;
  url: string;
  size: number;
  sha256: string | null;
}

export interface Release {
  version: string;
  date: string;
  url: string;
  notes: string;
  downloads: Download[];
}

/** The installers, in the order the page lists them, by the names electron-builder gives them. */
const PLATFORMS: [Platform, RegExp][] = [
  ['windows', /-win-x64\.exe$/],
  ['macArm', /-mac-arm64\.dmg$/],
  ['macIntel', /-mac-x64\.dmg$/],
  ['deb', /-linux-amd64\.deb$/],
  ['appImage', /-linux-x86_64\.AppImage$/],
];

const releaseSchema = (value: unknown) => {
  const release = value as {
    tag_name?: unknown;
    draft?: unknown;
    prerelease?: unknown;
    published_at?: unknown;
    html_url?: unknown;
    body?: unknown;
    assets?: { name?: unknown; size?: unknown; browser_download_url?: unknown }[];
  };
  if (typeof release.tag_name !== 'string' || typeof release.html_url !== 'string') return null;
  if (release.draft === true || release.prerelease === true) return null;
  if (typeof release.published_at !== 'string') return null;
  return {
    tag: release.tag_name,
    date: release.published_at,
    url: release.html_url,
    body: typeof release.body === 'string' ? release.body : '',
    assets: (Array.isArray(release.assets) ? release.assets : []).flatMap((asset) =>
      typeof asset.name === 'string' &&
      typeof asset.size === 'number' &&
      typeof asset.browser_download_url === 'string'
        ? [{ name: asset.name, size: asset.size, url: asset.browser_download_url }]
        : [],
    ),
  };
};

/** `hash  name` lines (`*name` for binary mode), as `sha256sum` writes them. */
function parseSums(text: string): Map<string, string> {
  const sums = new Map<string, string>();
  for (const line of text.split(/\r?\n/)) {
    const match = /^([0-9a-f]{64}) [ *](.+)$/i.exec(line.trim());
    if (match) sums.set(match[2]!, match[1]!.toLowerCase());
  }
  return sums;
}

interface Source {
  /** A file with what the GitHub API returns, for tests and offline builds. */
  file?: string | undefined;
  fetch?: (url: string, init?: RequestInit) => Promise<Response>;
}

export async function readReleases(source: Source = {}): Promise<Release[]> {
  const read = async (url: string): Promise<string | null> => {
    if (source.file) return readFile(resolve(dirname(source.file), url), 'utf8').catch(() => null);
    const headers: Record<string, string> = { accept: 'application/vnd.github+json' };
    if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    const reply = await (source.fetch ?? fetch)(url, { headers }).catch(() => null);
    if (reply?.ok) return reply.text();
    // With a token it is the build that gets deployed: better no deploy than a Download page
    // without downloads, or without the checksums people check them with.
    if (process.env.GITHUB_TOKEN)
      throw new Error(`GitHub gave no answer for ${url} (${reply?.status ?? 'no connection'})`);
    return null;
  };
  const text = source.file
    ? await readFile(source.file, 'utf8')
    : await read(`https://api.github.com/repos/${REPO}/releases?per_page=50`);
  if (text === null) {
    console.warn('[site] No releases from GitHub: the Download page will say none are out yet.');
    return [];
  }
  const releases = (JSON.parse(text) as unknown[]).flatMap((value) => releaseSchema(value) ?? []);
  releases.sort((a, b) => b.date.localeCompare(a.date));
  return Promise.all(
    releases.map(async (release): Promise<Release> => {
      const sumsAsset = release.assets.find((asset) => asset.name === 'SHA256SUMS.txt');
      const sums = parseSums((sumsAsset && (await read(sumsAsset.url))) ?? '');
      const downloads = PLATFORMS.flatMap(([platform, pattern]) => {
        const asset = release.assets.find((candidate) => pattern.test(candidate.name));
        return asset ? [{ platform, ...asset, sha256: sums.get(asset.name) ?? null }] : [];
      });
      return {
        version: release.tag.replace(/^v/, ''),
        date: release.date,
        url: release.url,
        notes: release.body,
        downloads,
      };
    }),
  );
}

const safeLink = (href: string) => /^(https?:|mailto:|\/|#)/i.test(href);

const notes = new Marked({
  gfm: true,
  renderer: {
    html: ({ text }) => escapeHtml(text),
    // The page's headings are h1 and h2, so the notes start at h3.
    heading({ tokens, depth }) {
      const level = Math.min(depth + 1, 6);
      return `<h${level}>${this.parser.parseInline(tokens)}</h${level}>\n`;
    },
    link({ href, tokens }) {
      const text = this.parser.parseInline(tokens);
      return safeLink(href) ? `<a href="${escapeHtml(href)}">${text}</a>` : text;
    },
    image: ({ text }) => escapeHtml(text),
  },
});

/** Release notes (Markdown written on GitHub) as HTML: no raw HTML, only safe links. */
export function renderNotes(markdown: string): string {
  return notes.parse(markdown, { async: false });
}

/** Read once per build. `SITE_RELEASES_FILE` stands in for GitHub in tests. */
let cached: Promise<Release[]> | undefined;
export const releases = () =>
  (cached ??= readReleases({ file: process.env.SITE_RELEASES_FILE || undefined }));
