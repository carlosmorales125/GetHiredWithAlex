import { describe, expect, it } from 'vitest';
import { findBrowser } from '../../src/main/mcp/browsers';

const only =
  (...paths: string[]) =>
  (path: string) =>
    paths.includes(path);

describe('findBrowser', () => {
  it('prefers Chrome, then Edge, on each system', () => {
    const env = {
      HOME: '/Users/maya',
      PROGRAMFILES: 'C:\\Program Files',
      LOCALAPPDATA: 'C:\\Users\\maya\\AppData\\Local',
    };
    expect(
      findBrowser({
        platform: 'darwin',
        env,
        exists: only('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'),
      }),
    ).toBe('chrome');
    expect(
      findBrowser({
        platform: 'darwin',
        env,
        exists: only('/Users/maya/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'),
      }),
    ).toBe('msedge');
    expect(
      findBrowser({ platform: 'linux', env, exists: only('/usr/bin/google-chrome-stable') }),
    ).toBe('chrome');
    expect(findBrowser({ platform: 'linux', env, exists: () => false })).toBeNull();
  });
});
