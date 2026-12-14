import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, settingsPatchSchema, stepFontScale } from '@shared/settings';

describe('settings', () => {
  it('follows the system by default', () => {
    expect(DEFAULT_SETTINGS).toMatchObject({ ui_language: null, theme: 'system', font_scale: 100 });
  });

  it.each([
    { font_scale: 90 },
    { font_scale: 210 },
    { font_scale: 105 },
    { ui_language: 'tlh' },
    { theme: 'sepia' },
    { unknown_key: 1 },
  ])('rejects %j', (patch) => {
    expect(settingsPatchSchema.safeParse(patch).success).toBe(false);
  });

  it('steps the font scale by 10 and stops at the limits', () => {
    expect(stepFontScale(100, 1)).toBe(110);
    expect(stepFontScale(200, 1)).toBe(200);
    expect(stepFontScale(100, -1)).toBe(100);
  });
});
