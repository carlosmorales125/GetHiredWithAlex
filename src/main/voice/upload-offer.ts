import type { FormUpload } from '@shared/harness';
import type { Reply } from '@shared/replies';

/**
 * The reply to a change to a document: what changed, and, when the form being filled already
 * holds the document's old file, where. On the page open now Alex offers to upload the new file
 * (guarded like any upload); on an earlier page Alex can't go back, so the person replaces it
 * there themselves.
 */
export function editedReply(
  changes: string,
  upload: Omit<FormUpload, 'file'> | null,
  key: 'reply.edited' | 'reply.statedOffer' = 'reply.edited',
): Reply {
  if (upload === null) return { key, params: { changes } };
  if (upload.here) return { key: 'reply.editedUpload', params: { changes, field: upload.label } };
  // An earlier page Alex can't name: nothing to offer on this one.
  if (upload.page < 1) return { key, params: { changes } };
  return {
    key: 'reply.editedUploadEarlier',
    params: { changes, field: upload.label, page: upload.page },
  };
}
