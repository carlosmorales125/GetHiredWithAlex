import { describe, expect, it } from 'vitest';
import { batchFor } from '@shared/queue';

describe('the batch new jobs get', () => {
  it('is the chosen one', () => {
    for (const batch of ['read', 'documents', 'fill'] as const) {
      expect(batchFor({ queue_batch: batch, browser_agent: 'ask' })).toBe(batch);
    }
  });

  it('stops at the documents when the browser agent is off', () => {
    expect(batchFor({ queue_batch: 'fill', browser_agent: 'off' })).toBe('documents');
    expect(batchFor({ queue_batch: 'read', browser_agent: 'off' })).toBe('read');
  });
});
