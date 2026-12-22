import { describe, expect, it } from 'vitest';
import { BUDGET_BYTES, budgetReport } from '../../scripts/size-check.mjs';
import { VOICE_MODELS } from '../../src/shared/voice-models';

const MB = 1_000_000;

describe('budgetReport', () => {
  it('stays under 1.9 GB with the app as it is (334 MB) and every downloadable model', () => {
    const report = budgetReport({ appBytes: 334 * MB, models: VOICE_MODELS });
    expect(BUDGET_BYTES).toBe(1_900_000_000);
    expect(report.ok).toBe(true);
    const downloads = VOICE_MODELS.filter((model) => !model.bundled)
      .flatMap((model) => model.files)
      .reduce((sum, file) => sum + file.bytes, 0);
    // Bundled models are already inside the app, so only the downloads are added.
    expect(report.total).toBe(334 * MB + downloads);
    expect(report.lines.join('\n')).toContain('stt-whisper-small');
  });

  it('fails once the app grows past what the budget leaves for the downloads', () => {
    const report = budgetReport({ appBytes: 1_400 * MB, models: VOICE_MODELS });
    expect(report.ok).toBe(false);
    expect(report.total).toBeGreaterThan(BUDGET_BYTES);
  });
});
