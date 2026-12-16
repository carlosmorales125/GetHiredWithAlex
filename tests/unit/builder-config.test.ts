import { join } from 'node:path';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { builderConfig } from '../../electron-builder.config.mjs';
import { checkPackage } from '../../scripts/lib/package-contents.mjs';

interface Config {
  appId: string;
  files: string[];
  afterPack: unknown;
  extraMetadata: { alexMacSigned: boolean };
  publish: { provider: string; owner: string; repo: string; releaseType: string }[];
  mac: {
    identity?: string | null;
    hardenedRuntime: boolean;
    notarize: boolean;
    entitlements?: string;
    target: { target: string; arch: string[] }[];
    files: string[];
  };
  win: { azureSignOptions?: Record<string, string>; target: unknown; files: string[] };
  linux: { icon: string; files: string[] };
  extraResources: { from: string; to: string }[];
}
const config = (env: Record<string, string> = {}) => builderConfig(env) as Config;

const APPLE = { APPLE_API_KEY: '/k.p8', APPLE_API_KEY_ID: 'id', APPLE_API_ISSUER: 'issuer' };
const AZURE = {
  AZURE_TENANT_ID: 't',
  AZURE_CLIENT_ID: 'c',
  AZURE_CLIENT_SECRET: 's',
  AZURE_SIGNING_ENDPOINT: 'https://eus.codesigning.azure.net',
  AZURE_SIGNING_ACCOUNT: 'quanhex',
  AZURE_CERTIFICATE_PROFILE: 'alex',
};

describe('the installer config', () => {
  it('signs nothing for real without secrets: macOS gets a local signature only', () => {
    const { mac, win, extraMetadata } = config();
    expect(mac.identity).toBe('-');
    expect(mac.hardenedRuntime).toBe(false);
    expect(mac.notarize).toBe(false);
    expect(win.azureSignOptions).toBeUndefined();
    expect(extraMetadata.alexMacSigned).toBe(false);
  });

  it('signs and notarizes macOS with a Developer ID and an App Store Connect key', () => {
    const { mac, extraMetadata } = config({ CSC_LINK: 'base64', ...APPLE });
    expect(mac.identity).toBeUndefined();
    expect(mac.hardenedRuntime).toBe(true);
    expect(mac.entitlements).toBe('build/entitlements.mac.plist');
    expect(mac.notarize).toBe(true);
    // Only a signed copy can install its own updates on macOS.
    expect(extraMetadata.alexMacSigned).toBe(true);
  });

  it('signs without notarizing when only the certificate is there', () => {
    expect(config({ CSC_LINK: 'base64' }).mac.notarize).toBe(false);
  });

  it('signs Windows with Azure Trusted Signing only when every setting is there', () => {
    expect(config(AZURE).win.azureSignOptions).toEqual({
      publisherName: 'Quanhex LLC',
      endpoint: AZURE.AZURE_SIGNING_ENDPOINT,
      codeSigningAccountName: AZURE.AZURE_SIGNING_ACCOUNT,
      certificateProfileName: AZURE.AZURE_CERTIFICATE_PROFILE,
    });
    const partial = Object.fromEntries(
      Object.entries(AZURE).filter(([name]) => name !== 'AZURE_CLIENT_SECRET'),
    );
    expect(config(partial).win.azureSignOptions).toBeUndefined();
  });

  it('builds macOS for Apple Silicon and Intel, with the zip that updates need', () => {
    expect(config().mac.target).toEqual([
      { target: 'dmg', arch: ['arm64', 'x64'] },
      { target: 'zip', arch: ['arm64', 'x64'] },
    ]);
  });

  it('publishes drafts to the public releases repo', () => {
    expect(config().publish).toEqual([
      {
        provider: 'github',
        owner: 'carlosmorales125',
        repo: 'GetHiredWithAlex',
        releaseType: 'draft',
      },
    ]);
  });

  it("leaves out other systems' SQLite binaries, and keeps the app's own files", () => {
    const { files, mac, win, linux } = config();
    // A system's own list replaces the shared one: each repeats it whole.
    expect(mac.files).toEqual([...files, '!**/prebuilds/{win32,linux,linuxmusl}-*.node']);
    expect(win.files).toEqual([...files, '!**/prebuilds/{darwin,linux,linuxmusl}-*.node']);
    expect(linux.files).toEqual([...files, '!**/prebuilds/{darwin,win32}-*.node']);
    expect(files.slice(0, 2)).toEqual(['out/**', 'package.json']);
  });

  it('checks what got into the app after packing', () => {
    expect(config().afterPack).toBe(checkPackage);
  });

  it('ships the icons the app uses at run time', () => {
    expect(config().extraResources).toContainEqual({ from: 'build/resources', to: 'icons' });
    expect(config().linux.icon).toBe('build/icons');
  });
});

describe('a build for testing updates', () => {
  it('can look for updates on a server on this computer instead of GitHub', () => {
    expect(config({ ALEX_TEST_UPDATE_URL: 'http://127.0.0.1:8765/' }).publish).toEqual([
      { provider: 'generic', url: 'http://127.0.0.1:8765/' },
    ]);
  });

  it('refuses any other server', () => {
    expect(() => config({ ALEX_TEST_UPDATE_URL: 'https://example.com/' })).toThrow();
  });
});

it('lets a signed Mac build load only code signed by its own team', () => {
  const plist = readFileSync(
    join(import.meta.dirname, '../../build/entitlements.mac.plist'),
    'utf8',
  );
  // With it, a program that runs Alex as Node could load its own code under Alex's signature,
  // and read Alex's keychain item.
  expect(plist).not.toContain('disable-library-validation');
});
