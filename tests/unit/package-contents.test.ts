import { describe, expect, it } from 'vitest';
import { packageProblems } from '../../scripts/lib/package-contents.mjs';

const good = [
  // The archive lists its folders too.
  '/out',
  '/node_modules',
  '/package.json',
  '/out/main/index.js',
  '/node_modules/zod/index.js',
  '/node_modules/better-sqlite3/prebuilds/darwin-arm64.node',
  '/node_modules/better-sqlite3/prebuilds/darwin-x64.node',
  '/node_modules/sherpa-onnx-node',
  '/node_modules/sherpa-onnx-node/addon.js',
  '/node_modules/sherpa-onnx-darwin-arm64',
  '/node_modules/sherpa-onnx-darwin-arm64/sherpa-onnx.node',
  '/node_modules/sherpa-onnx-darwin-x64/libonnxruntime.dylib',
];

describe('packageProblems', () => {
  it('accepts the built app, its package file and its dependencies', () => {
    expect(packageProblems(good, 'darwin')).toEqual([]);
  });

  it('refuses project files: sources, tests, notes and settings', () => {
    expect(
      packageProblems(
        [...good, '/src/main/index.ts', '/.claude/settings.local.json', '/CLAUDE.md'],
        'darwin',
      ),
    ).toEqual(['/src/main/index.ts', '/.claude/settings.local.json', '/CLAUDE.md']);
  });

  it("refuses another system's SQLite binary", () => {
    expect(
      packageProblems([...good, '/node_modules/better-sqlite3/prebuilds/win32-x64.node'], 'darwin'),
    ).toEqual(['/node_modules/better-sqlite3/prebuilds/win32-x64.node']);
    expect(
      packageProblems(
        [
          '/node_modules/better-sqlite3/prebuilds/linuxmusl-x64.node',
          '/node_modules/x/prebuilds/linux-x64.node',
        ],
        'linux',
      ),
    ).toEqual([]);
  });

  it("refuses another system's speech engine, and keeps its own", () => {
    expect(packageProblems(good, 'darwin')).toEqual([]);
    expect(
      packageProblems(
        [
          ...good,
          '/node_modules/sherpa-onnx-win-x64',
          '/node_modules/sherpa-onnx-win-x64/sherpa-onnx.node',
          '/node_modules/sherpa-onnx-linux-arm64/libonnxruntime.so',
        ],
        'darwin',
      ),
    ).toEqual([
      '/node_modules/sherpa-onnx-win-x64',
      '/node_modules/sherpa-onnx-win-x64/sherpa-onnx.node',
      '/node_modules/sherpa-onnx-linux-arm64/libonnxruntime.so',
    ]);
    expect(
      packageProblems(
        ['/node_modules/sherpa-onnx-win-x64/sherpa-onnx.node', '/node_modules/sherpa-onnx-node'],
        'win32',
      ),
    ).toEqual([]);
    expect(
      packageProblems(['/node_modules/sherpa-onnx-darwin-x64/sherpa-onnx.node'], 'linux'),
    ).toEqual(['/node_modules/sherpa-onnx-darwin-x64/sherpa-onnx.node']);
  });
});
