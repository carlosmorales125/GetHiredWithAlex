import type { DocumentKind, DocumentPart } from '@shared/document-edits';
import type { LastEditedDocument } from '../harness/voice/resolve-document';

/**
 * The document and part each application last changed by request, so "make it shorter" after an
 * edit means the same place again. In memory only; forgotten when the application is removed.
 */
export class LastEdited {
  private readonly byApplication = new Map<string, LastEditedDocument>();

  set(applicationId: string, kind: DocumentKind, section: DocumentPart | null): void {
    this.byApplication.set(applicationId, { applicationId, kind, section });
  }

  get(applicationId: string): LastEditedDocument | null {
    return this.byApplication.get(applicationId) ?? null;
  }

  forget(applicationId: string): void {
    this.byApplication.delete(applicationId);
  }
}
