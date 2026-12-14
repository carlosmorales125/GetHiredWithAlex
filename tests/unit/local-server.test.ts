import { describe, expect, it } from 'vitest';
import { checkAddress } from '@shared/local-server';

describe('checkAddress', () => {
  it.each([
    ['http://localhost:11434', 'http://localhost:11434', 'this_computer'],
    ['localhost:1234/v1/', 'http://localhost:1234/v1', 'this_computer'],
    ['127.0.0.1:8080', 'http://127.0.0.1:8080', 'this_computer'],
    ['http://[::1]:8080', 'http://[::1]:8080', 'this_computer'],
    ['http://192.168.1.20:11434', 'http://192.168.1.20:11434', 'local_network'],
    ['http://10.0.0.4', 'http://10.0.0.4', 'local_network'],
    ['http://172.20.1.1', 'http://172.20.1.1', 'local_network'],
    ['http://studio.local:1234', 'http://studio.local:1234', 'local_network'],
    ['https://ai.example.com/v1', 'https://ai.example.com/v1', 'internet'],
  ])('accepts %s', (text, url, scope) => {
    expect(checkAddress(text)).toEqual({ ok: true, url, scope });
  });

  it.each([
    ['http://ai.example.com', 'needs_https'],
    ['http://172.32.0.1', 'needs_https'],
    ['http://127.0.0.1.example.com', 'needs_https'],
    ['http://localhost.example.com', 'needs_https'],
    ['http://192.168.1.20.example.com', 'needs_https'],
    ['file:///etc/passwd', 'invalid'],
    ['http://user:pass@localhost:1234', 'invalid'],
    ['http://localhost:1234/?a=b', 'invalid'],
    ['', 'invalid'],
    ['not an address', 'invalid'],
  ])('refuses %s', (text, reason) => {
    expect(checkAddress(text)).toEqual({ ok: false, reason });
  });
});
