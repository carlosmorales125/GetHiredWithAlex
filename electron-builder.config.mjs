// Passed with --config (electron-builder looks for other names). How `pnpm package` and the release workflow build Alex's installers (electron-builder).
// Signing is optional: without the secrets below the installers are unsigned, which the README
// explains to users. Tested in tests/unit/builder-config.test.ts.
//
// macOS: CSC_LINK (a Developer ID Application certificate, .p12 in base64) and CSC_KEY_PASSWORD
//   sign; APPLE_API_KEY (path to the .p8 file), APPLE_API_KEY_ID and APPLE_API_ISSUER notarize.
// Windows: Azure Trusted Signing with AZURE_TENANT_ID, AZURE_CLIENT_ID, AZURE_CLIENT_SECRET,
//   AZURE_SIGNING_ENDPOINT, AZURE_SIGNING_ACCOUNT and AZURE_CERTIFICATE_PROFILE.

import process from 'node:process';
import { BUNDLED_VOICE_MODELS, checkPackage } from './scripts/lib/package-contents.mjs';
import { micUsage } from './scripts/voice/info-plist.mjs';

/** Where installers are published, and where Alex looks for updates (src/shared/updates.ts). */
const RELEASES = { owner: 'carlosmorales125', repo: 'GetHiredWithAlex' };

/** The font packages documents use, in regular and bold (src/main/templates/font-files.ts). */
const FONTS = [
  'noto-sans',
  'noto-sans-arabic',
  'noto-nastaliq-urdu',
  'noto-sans-devanagari',
  'noto-sans-bengali',
  'noto-sans-telugu',
  'noto-sans-sc',
  'noto-sans-jp',
];

/** What goes into the app's archive (checked after packing by `checkPackage`). */
const APP_FILES = [
  'out/**',
  'package.json',
  // Only the files SQLite needs at run time, not its C sources.
  '!node_modules/better-sqlite3/{deps,src}/**',
  '!node_modules/node-addon-api/**',
];

/**
 * SQLite and the speech engine (sherpa-onnx, one package per system: `sherpa-onnx-win-x64`)
 * ship ready-made binaries for every system; each installer keeps its own. A system's own
 * `files` replaces the shared list rather than adding to it, so it repeats the whole list.
 */
const filesWithout = (systems, speechSystems) => [
  ...APP_FILES,
  `!**/prebuilds/{${systems}}-*.node`,
  `!**/node_modules/sherpa-onnx-{${speechSystems}}-*{,/**}`,
];

const AZURE = [
  'AZURE_TENANT_ID',
  'AZURE_CLIENT_ID',
  'AZURE_CLIENT_SECRET',
  'AZURE_SIGNING_ENDPOINT',
  'AZURE_SIGNING_ACCOUNT',
  'AZURE_CERTIFICATE_PROFILE',
];

/**
 * Tests of the update itself serve the new version from this computer (ALEX_TEST_UPDATE_URL);
 * nothing else may replace GitHub.
 */
function publishTo(env) {
  const url = env.ALEX_TEST_UPDATE_URL;
  if (!url) return [{ provider: 'github', ...RELEASES, releaseType: 'draft' }];
  if (!/^http:\/\/127\.0\.0\.1:\d+\/$/.test(url))
    throw new Error('ALEX_TEST_UPDATE_URL must be http://127.0.0.1:<port>/');
  return [{ provider: 'generic', url }];
}

export function builderConfig(env = process.env) {
  const macSigned = Boolean(env.CSC_LINK || env.CSC_NAME);
  const notarize =
    macSigned && Boolean(env.APPLE_API_KEY && env.APPLE_API_KEY_ID && env.APPLE_API_ISSUER);
  const azure = AZURE.every((name) => env[name]);
  return {
    appId: 'com.quanhex.alex',
    productName: 'Alex',
    copyright: 'Copyright © 2026 Quanhex LLC',
    artifactName: '${productName}-${version}-${os}-${arch}.${ext}',
    directories: { output: 'dist', buildResources: 'build' },
    // Read by the app (src/main/environment.ts): only a signed copy installs updates on macOS.
    extraMetadata: { alexMacSigned: macSigned },
    files: APP_FILES,
    // Stops the build if anything else got into the app.
    afterPack: checkPackage,
    extraResources: [
      { from: 'src/main/db/migrations', to: 'migrations' },
      // The tray icon, Windows' badge and Linux's window icon (`pnpm icons`).
      { from: 'build/resources', to: 'icons' },
      // The bundled voice models (`pnpm voice:fetch` puts them in resources/voice).
      {
        from: 'resources/voice',
        to: 'voice',
        filter: [...BUNDLED_VOICE_MODELS.map((id) => `${id}/**`), '!**/*.part'],
      },
      ...FONTS.map((name) => ({
        from: `node_modules/@fontsource/${name}`,
        to: `fonts/${name}`,
        filter: [
          '400.css',
          '700.css',
          'LICENSE',
          'files/*-400-normal.woff2',
          'files/*-700-normal.woff2',
        ],
      })),
    ],
    // SQLite ships ready-made binaries that work in Electron, so nothing is compiled here.
    npmRebuild: false,
    asarUnpack: [
      '**/*.node',
      // Playwright MCP and Playwright run as their own process, with Electron as Node, which
      // can't read files inside the archive.
      '**/node_modules/@playwright/mcp/**',
      '**/node_modules/playwright/**',
      '**/node_modules/playwright-core/**',
      // The speech engine's addon loads its own libraries (onnxruntime) from beside it.
      '**/node_modules/sherpa-onnx-*/**',
    ],
    electronFuses: {
      // Playwright MCP runs on Electron's own Node, so this one stays on.
      runAsNode: true,
      enableNodeOptionsEnvironmentVariable: false,
      enableNodeCliInspectArguments: false,
      enableEmbeddedAsarIntegrityValidation: true,
      onlyLoadAppFromAsar: true,
      grantFileProtocolExtraPrivileges: false,
    },
    publish: publishTo(env),
    mac: {
      category: 'public.app-category.productivity',
      target: [
        { target: 'dmg', arch: ['arm64', 'x64'] },
        // macOS updates install from the zip.
        { target: 'zip', arch: ['arm64', 'x64'] },
      ],
      // Without a Developer ID, a signature for this computer only: macOS needs one to start
      // an Apple Silicon app at all.
      identity: macSigned ? undefined : '-',
      hardenedRuntime: macSigned,
      ...(macSigned && {
        entitlements: 'build/entitlements.mac.plist',
        entitlementsInherit: 'build/entitlements.mac.plist',
      }),
      notarize,
      // macOS's microphone prompt: English here, every other language in its `.lproj` folder
      // (`node scripts/voice/info-plist.mjs` writes them from the locales).
      extendInfo: { NSMicrophoneUsageDescription: micUsage('en') },
      extraResources: [{ from: 'build/lproj', to: '.', filter: ['*.lproj/InfoPlist.strings'] }],
      files: filesWithout('win32,linux,linuxmusl', 'win,linux'),
    },
    dmg: { writeUpdateInfo: false },
    win: {
      target: [{ target: 'nsis', arch: ['x64'] }],
      ...(azure && {
        azureSignOptions: {
          publisherName: 'Quanhex LLC',
          endpoint: env.AZURE_SIGNING_ENDPOINT,
          codeSigningAccountName: env.AZURE_SIGNING_ACCOUNT,
          certificateProfileName: env.AZURE_CERTIFICATE_PROFILE,
        },
      }),
      files: filesWithout('darwin,linux,linuxmusl', 'darwin,linux'),
    },
    nsis: {
      // Installs for the current user, without asking for an administrator.
      oneClick: true,
      perMachine: false,
      // Uninstalling keeps the user's data, in case they install Alex again.
      deleteAppDataOnUninstall: false,
    },
    linux: {
      category: 'Office',
      maintainer: 'Quanhex LLC <carlos@quanhex.com>',
      icon: 'build/icons',
      target: [
        { target: 'AppImage', arch: ['x64'] },
        { target: 'deb', arch: ['x64'] },
      ],
      files: filesWithout('darwin,win32', 'darwin,win'),
    },
  };
}

export default builderConfig();
