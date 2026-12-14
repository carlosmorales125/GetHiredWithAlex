import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  contentSecurityPolicy,
  isAppUrl,
  isExportRequestAllowed,
  isSafeExternalUrl,
  resolveAppFile,
} from '../../src/main/security';

describe('isSafeExternalUrl', () => {
  it.each(['https://openrouter.ai/keys', 'http://example.com'])('allows %s', (url) => {
    expect(isSafeExternalUrl(url)).toBe(true);
  });
  it.each([
    'file:///etc/passwd',
    'javascript:alert(1)',
    'smb://server/share',
    'ms-msdt:/id',
    'https://user:pass@example.com',
    'not a url',
    '',
  ])('refuses %s', (url) => {
    expect(isSafeExternalUrl(url)).toBe(false);
  });
});

describe('isAppUrl', () => {
  it('accepts only the app itself', () => {
    expect(isAppUrl('app://alex/index.html')).toBe(true);
    expect(isAppUrl('app://other/index.html')).toBe(false);
    expect(isAppUrl('https://alex/index.html')).toBe(false);
    expect(isAppUrl('http://localhost:5173/')).toBe(false);
    expect(isAppUrl('nonsense')).toBe(false);
  });
  it('accepts the dev server only when there is one', () => {
    expect(isAppUrl('http://localhost:5173/x', 'http://localhost:5173')).toBe(true);
    expect(isAppUrl('http://localhost:51730/x', 'http://localhost:5173')).toBe(false);
  });
});

describe('resolveAppFile', () => {
  const root = resolve('/some app/renderer');
  it('finds files in the app folder', () => {
    expect(resolveAppFile(root, 'app://alex/')).toBe(join(root, 'index.html'));
    expect(resolveAppFile(root, 'app://alex/assets/a%20b.js?x=1')).toBe(
      join(root, 'assets', 'a b.js'),
    );
  });
  it.each([
    'app://alex/..%2f..%2fsecrets.bin',
    'app://alex/%2e%2e%2fsecrets.bin',
    'app://alex/..%5c..%5csecrets.bin',
    'app://other/index.html',
    'app://alex/%zz',
    'app://alex/a%00.js',
  ])('refuses %s', (url) => {
    expect(resolveAppFile(root, url)).toBeNull();
  });
});

it('keeps the policy strict', () => {
  expect(contentSecurityPolicy).toContain("default-src 'none'");
  expect(contentSecurityPolicy).not.toMatch(/unsafe|https?:|\*/);
});

describe('isExportRequestAllowed', () => {
  const pages = new Set(['file:///tmp/alex-1.html']);
  it('lets a document load itself and embedded data', () => {
    expect(isExportRequestAllowed('file:///tmp/alex-1.html', pages)).toBe(true);
    expect(isExportRequestAllowed('data:image/png;base64,AA==', pages)).toBe(true);
  });
  it.each([
    'file://attacker.example/share/alex-1.html',
    'file:///tmp/alex-2.html',
    'file:///etc/passwd',
    'https://example.com/x.png',
    'ws://example.com',
  ])('refuses %s', (url) => {
    expect(isExportRequestAllowed(url, pages)).toBe(false);
  });
});
