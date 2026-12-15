import { randomUUID } from 'node:crypto';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { app, BrowserWindow, session, type Session } from 'electron';
import { isExportRequestAllowed } from '../security';

/** Pages being exported right now. */
const openPages = new Set<string>();

/** A session of its own, kept in memory, where a document can't reach the network. */
function isolatedSession(): Session {
  const isolated = session.fromPartition('pdf-export');
  isolated.webRequest.onBeforeRequest((request, done) => {
    done({ cancel: !isExportRequestAllowed(request.url, openPages) });
  });
  return isolated;
}

/** Turns document HTML into a tagged PDF that screen readers can follow. */
export async function exportPdf(options: {
  html: string;
  fileName: string;
  folder: string;
}): Promise<{ path: string }> {
  await mkdir(options.folder, { recursive: true });
  const page = join(app.getPath('temp'), `alex-${randomUUID()}.html`);
  const pageUrl = pathToFileURL(page).href;

  const isolated = isolatedSession();
  openPages.add(pageUrl);
  const window = new BrowserWindow({
    show: false,
    webPreferences: {
      session: isolated,
      javascript: false,
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  try {
    await writeFile(page, options.html, { encoding: 'utf8', mode: 0o600 });
    await window.loadURL(pageUrl);
    const pdf = await window.webContents.printToPDF({
      generateTaggedPDF: true,
      // Bookmarks from the headings, to move around a long resume.
      generateDocumentOutline: true,
      printBackground: true,
      preferCSSPageSize: true,
    });
    const path = join(options.folder, options.fileName);
    await writeFile(path, pdf);
    return { path };
  } finally {
    window.destroy();
    openPages.delete(pageUrl);
    await rm(page, { force: true });
  }
}
