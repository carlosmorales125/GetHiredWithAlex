import { join } from 'node:path';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { builderConfig } from '../../electron-builder.config.mjs';
import { VOICE_MODELS } from '../../src/shared/voice-models';
import { BUNDLED_VOICE_MODELS, checkPackage } from '../../scripts/lib/package-contents.mjs';
import { infoPlistStrings, LPROJ, LPROJ_DIR, micUsage } from '../../scripts/voice/info-plist.mjs';
import { LANGUAGE_CODES } from '../../src/shared/languages';

interface Config {
  appId: string;
  files: string[];
  afterPack: unknown;
  extraMetadata: { alexMacSigned: boolean };
  asarUnpack: string[];
  publish: { provider: string; owner: string; repo: string; releaseType: string }[];
  mac: {
    identity?: string | null;
    hardenedRuntime: boolean;
    notarize: boolean;
    entitlements?: string;
    target: { target: string; arch: string[] }[];
    files: string[];
    extendInfo?: Record<string, string>;
    extraResources?: { from: string; to: string; filter?: string[] }[];
  };
  win: { azureSignOptions?: Record<string, string>; target: unknown; files: string[] };
  linux: { icon: string; files: string[] };
  extraResources: { from: string; to: string; filter?: string[] }[];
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
    expect(mac.files).toEqual([
      ...files,
      '!**/prebuilds/{win32,linux,linuxmusl}-*.node',
      '!**/node_modules/sherpa-onnx-{win,linux}-*{,/**}',
    ]);
    expect(win.files).toEqual([
      ...files,
      '!**/prebuilds/{darwin,linux,linuxmusl}-*.node',
      '!**/node_modules/sherpa-onnx-{darwin,linux}-*{,/**}',
    ]);
    expect(linux.files).toEqual([
      ...files,
      '!**/prebuilds/{darwin,win32}-*.node',
      '!**/node_modules/sherpa-onnx-{darwin,win}-*{,/**}',
    ]);
    expect(files.slice(0, 2)).toEqual(['out/**', 'package.json']);
  });

  it('ships the speech engine outside the archive and the bundled voice models', () => {
    const { asarUnpack, extraResources } = config();
    // The engine's addon loads its libraries from beside it, which can't be inside the archive.
    expect(asarUnpack).toContain('**/node_modules/sherpa-onnx-*/**');
    expect(extraResources).toContainEqual({
      from: 'resources/voice',
      to: 'voice',
      filter: [...BUNDLED_VOICE_MODELS.map((id) => `${id}/**`), '!**/*.part'],
    });
    // Only the bundled ones, even when every model was fetched for testing.
    expect(BUNDLED_VOICE_MODELS).toEqual(
      VOICE_MODELS.filter((model) => model.bundled).map((model) => model.id),
    );
  });

  it('says why macOS asks for the microphone, and lets a signed build use it', () => {
    expect(config().mac.extendInfo).toEqual({
      NSMicrophoneUsageDescription: 'Alex listens only while Voice mode is on.',
    });
    const plist = readFileSync(
      join(import.meta.dirname, '../../build/entitlements.mac.plist'),
      'utf8',
    );
    expect(plist).toContain('<key>com.apple.security.device.audio-input</key>');
  });

  it("asks for the microphone in each of Alex's languages macOS has", () => {
    expect(config().mac.extraResources).toEqual([
      { from: 'build/lproj', to: '.', filter: ['*.lproj/InfoPlist.strings'] },
    ]);
    // Every language but Egyptian Arabic, which macOS reads as Arabic.
    expect(Object.keys(LPROJ).sort()).toEqual(LANGUAGE_CODES.filter((c) => c !== 'arz').sort());
    for (const [code, name] of Object.entries(LPROJ)) {
      const file = join(LPROJ_DIR, `${name}.lproj`, 'InfoPlist.strings');
      // Stale after a translation changed: run `node scripts/voice/info-plist.mjs`.
      expect(readFileSync(file, 'utf8'), code).toBe(infoPlistStrings(micUsage(code)));
      expect(micUsage(code), code).toContain('Alex');
    }
    expect(infoPlistStrings('Say "stop"')).toContain('= "Say \\"stop\\"";');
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
