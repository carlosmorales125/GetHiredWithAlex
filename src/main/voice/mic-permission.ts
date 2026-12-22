import type { Session, WebContents } from 'electron';
import { isAppUrl } from '../security';

export interface MediaRequest {
  /** The page's address or origin. */
  origin: string;
  /** The main window's own page, in its main frame. */
  isMainWindow: boolean;
  permission: string;
  mediaTypes?: readonly string[] | undefined;
}

/**
 * The only permission Alex ever grants: the microphone (never the camera or the screen), to its
 * own page in the main window, while the voice interface shows (until V5, only in test builds).
 */
export function allowMedia(
  request: MediaRequest,
  voiceUiShown: boolean,
  devServerUrl?: string,
): boolean {
  return (
    voiceUiShown &&
    request.isMainWindow &&
    request.permission === 'media' &&
    request.mediaTypes?.length === 1 &&
    request.mediaTypes[0] === 'audio' &&
    isAppUrl(request.origin, devServerUrl)
  );
}

interface Options {
  isMainWindow: (contents: WebContents) => boolean;
  voiceUiShown: () => boolean;
  devServerUrl?: string | undefined;
}

/**
 * Sets the default session's permission handlers. Job pages and the agent's browser use other
 * sessions, which keep refusing everything.
 */
export function installPermissionHandlers(
  session: Pick<Session, 'setPermissionRequestHandler' | 'setPermissionCheckHandler'>,
  { isMainWindow, voiceUiShown, devServerUrl }: Options,
): void {
  session.setPermissionRequestHandler((contents, permission, done, details) => {
    done(
      allowMedia(
        {
          origin: details.requestingUrl,
          isMainWindow: details.isMainFrame && isMainWindow(contents),
          permission,
          mediaTypes: 'mediaTypes' in details ? details.mediaTypes : undefined,
        },
        voiceUiShown(),
        devServerUrl,
      ),
    );
  });
  session.setPermissionCheckHandler((contents, permission, origin, details) =>
    allowMedia(
      {
        origin: details.requestingUrl ?? origin,
        isMainWindow: contents !== null && details.isMainFrame && isMainWindow(contents),
        permission,
        mediaTypes: details.mediaType ? [details.mediaType] : undefined,
      },
      voiceUiShown(),
      devServerUrl,
    ),
  );
}

export type MicAccess = { ok: true } | { ok: false; problem: 'denied' | 'restricted' };

interface SystemMedia {
  getMediaAccessStatus(type: 'microphone'): string;
  askForMediaAccess(type: 'microphone'): Promise<boolean>;
}

/**
 * Whether the system lets Alex use the microphone. macOS asks the person the first time; after a
 * no, only System Settings can change it, so Alex never asks again. Windows has a setting too;
 * Linux has none.
 */
export async function micAccess(
  system: SystemMedia,
  platform: NodeJS.Platform,
): Promise<MicAccess> {
  if (platform !== 'darwin' && platform !== 'win32') return { ok: true };
  const status = system.getMediaAccessStatus('microphone');
  if (status === 'denied') return { ok: false, problem: 'denied' };
  if (status === 'restricted') return { ok: false, problem: 'restricted' };
  if (status === 'not-determined' && platform === 'darwin') {
    return (await system.askForMediaAccess('microphone'))
      ? { ok: true }
      : { ok: false, problem: 'denied' };
  }
  return { ok: true };
}
