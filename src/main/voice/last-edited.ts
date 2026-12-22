import type { DocumentKind, DocumentPart } from '@shared/document-edits';
import type { LastEditedDocument } from '../harness/voice/resolve-document';

/** What was read aloud last in an application, so "read it again" reads the same. */
export interface LastReadDocument extends LastEditedDocument {
  item: number | undefined;
}

/**
 * The document and part each application last changed by request, so "make it shorter" after an
 * edit means the same place again. In memory only; forgotten when the application is removed.
 */
export class LastEdited {
  private readonly byApplication = new Map<string, LastEditedDocument>();
  private readonly readIn = new Map<string, LastReadDocument>();

  set(applicationId: string, kind: DocumentKind, section: DocumentPart | null): void {
    this.byApplication.set(applicationId, { applicationId, kind, section });
  }

  get(applicationId: string): LastEditedDocument | null {
    return this.byApplication.get(applicationId) ?? null;
  }

  /** Kept apart from the last change, so a read never steers which document Undo means. */
  setRead(read: LastReadDocument): void {
    this.readIn.set(read.applicationId, read);
  }

  getRead(applicationId: string): LastReadDocument | null {
    return this.readIn.get(applicationId) ?? null;
  }

  forget(applicationId: string): void {
    this.byApplication.delete(applicationId);
    this.readIn.delete(applicationId);
  }
}
