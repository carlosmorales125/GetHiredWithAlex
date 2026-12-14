import { randomUUID } from 'node:crypto';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { app, BrowserWindow, session } from 'electron';

/** Turns document HTML into a tagged PDF that screen readers can follow. */
export async function exportPdf(options: {
  html: string;
  fileName: string;
  folder: string;
}): Promise<{ path: string }> {
  await mkdir(options.folder, { recursive: true });
  const page = join(app.getPath('temp'), `alex-${randomUUID()}.html`);
  const pageUrl = pathToFileURL(page).href;

  // Its own session, where only this one page may load: a document can't reach the network.
  const isolated = session.fromPartition('pdf-export');
  isolated.webRequest.onBeforeRequest((request, done) => {
    done({ cancel: !/^(file:\/\/.*\/alex-[\w-]+\.html$|data:)/.test(request.url) });
  });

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
      printBackground: true,
      preferCSSPageSize: true,
    });
    const path = join(options.folder, options.fileName);
    await writeFile(path, pdf);
    return { path };
  } finally {
    window.destroy();
    await rm(page, { force: true });
  }
}
