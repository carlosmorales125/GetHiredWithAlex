import { describe, expect, it, vi } from 'vitest';
import {
  allowMedia,
  installPermissionHandlers,
  micAccess,
  type MediaRequest,
} from '../../src/main/voice/mic-permission';

const audio: MediaRequest = {
  origin: 'app://alex/index.html',
  isMainWindow: true,
  permission: 'media',
  mediaTypes: ['audio'],
};

describe('allowMedia', () => {
  it.each<[string, MediaRequest, boolean, boolean]>([
    ['audio from the main window', audio, true, true],
    ['audio and video', { ...audio, mediaTypes: ['audio', 'video'] }, true, false],
    ['video only', { ...audio, mediaTypes: ['video'] }, true, false],
    ['no media types', { ...audio, mediaTypes: undefined }, true, false],
    ['another origin', { ...audio, origin: 'https://jobs.example.com/apply' }, true, false],
    ['another app host', { ...audio, origin: 'app://other/index.html' }, true, false],
    ['another window', { ...audio, isMainWindow: false }, true, false],
    ['the voice interface hidden', audio, false, false],
    ['geolocation', { ...audio, permission: 'geolocation' }, true, false],
    ['the screen', { ...audio, permission: 'display-capture' }, true, false],
  ])('%s', (_name, request, shown, expected) => {
    expect(allowMedia(request, shown)).toBe(expected);
  });

  it('takes the dev server only when it is given', () => {
    const dev = { ...audio, origin: 'http://localhost:5173/' };
    expect(allowMedia(dev, true)).toBe(false);
    expect(allowMedia(dev, true, 'http://localhost:5173')).toBe(true);
  });
});

function fakeSession() {
  let request: ((...args: unknown[]) => void) | null = null;
  let check: ((...args: unknown[]) => boolean) | null = null;
  return {
    setPermissionRequestHandler: (handler: typeof request) => void (request = handler),
    setPermissionCheckHandler: (handler: typeof check) => void (check = handler),
    request: (contents: unknown, permission: string, details: object) =>
      new Promise<boolean>((done) => request!(contents, permission, done, details)),
    check: (contents: unknown, permission: string, origin: string, details: object) =>
      check!(contents, permission, origin, details),
  };
}

describe('installPermissionHandlers', () => {
  const main = { id: 1 };
  const other = { id: 2 };
  const setup = (shown = true) => {
    const session = fakeSession();
    installPermissionHandlers(session as never, {
      isMainWindow: (contents) => contents === main,
      voiceUiShown: () => shown,
    });
    return session;
  };
  const details = { requestingUrl: 'app://alex/index.html', isMainFrame: true };

  it('grants the main window the microphone, and nothing else', async () => {
    const session = setup();
    expect(await session.request(main, 'media', { ...details, mediaTypes: ['audio'] })).toBe(true);
    expect(await session.request(main, 'media', { ...details, mediaTypes: ['video'] })).toBe(false);
    expect(await session.request(main, 'notifications', details)).toBe(false);
    expect(await session.request(other, 'media', { ...details, mediaTypes: ['audio'] })).toBe(
      false,
    );
    expect(
      await session.request(main, 'media', {
        ...details,
        isMainFrame: false,
        mediaTypes: ['audio'],
      }),
    ).toBe(false);
  });

  it('answers checks the same way', () => {
    const session = setup();
    const audioCheck = { ...details, mediaType: 'audio' };
    expect(session.check(main, 'media', 'app://alex', audioCheck)).toBe(true);
    expect(session.check(main, 'media', 'app://alex', { ...details, mediaType: 'video' })).toBe(
      false,
    );
    expect(session.check(null, 'media', 'app://alex', audioCheck)).toBe(false);
    expect(session.check(other, 'media', 'app://alex', audioCheck)).toBe(false);
    expect(session.check(main, 'geolocation', 'app://alex', details)).toBe(false);
  });

  it('refuses everything while the voice interface is hidden', async () => {
    const session = setup(false);
    expect(await session.request(main, 'media', { ...details, mediaTypes: ['audio'] })).toBe(false);
    expect(session.check(main, 'media', 'app://alex', { ...details, mediaType: 'audio' })).toBe(
      false,
    );
  });
});

describe('micAccess', () => {
  const system = (status: string, granted = true) => ({
    getMediaAccessStatus: vi.fn(() => status),
    askForMediaAccess: vi.fn(() => Promise.resolve(granted)),
  });

  it('asks macOS the first time', async () => {
    const yes = system('not-determined');
    expect(await micAccess(yes as never, 'darwin')).toEqual({ ok: true });
    expect(yes.askForMediaAccess).toHaveBeenCalledWith('microphone');
    const no = system('not-determined', false);
    expect(await micAccess(no as never, 'darwin')).toEqual({ ok: false, problem: 'denied' });
  });

  it('never asks again once the person said no', async () => {
    const denied = system('denied');
    expect(await micAccess(denied as never, 'darwin')).toEqual({ ok: false, problem: 'denied' });
    expect(denied.askForMediaAccess).not.toHaveBeenCalled();
    expect(await micAccess(system('restricted') as never, 'darwin')).toEqual({
      ok: false,
      problem: 'restricted',
    });
  });

  it('goes on when granted, and on Windows only reads the setting', async () => {
    expect(await micAccess(system('granted') as never, 'darwin')).toEqual({ ok: true });
    const windows = system('denied');
    expect(await micAccess(windows as never, 'win32')).toEqual({ ok: false, problem: 'denied' });
    expect(await micAccess(system('granted') as never, 'win32')).toEqual({ ok: true });
    const linux = system('unknown');
    expect(await micAccess(linux as never, 'linux')).toEqual({ ok: true });
    expect(linux.getMediaAccessStatus).not.toHaveBeenCalled();
  });
});
