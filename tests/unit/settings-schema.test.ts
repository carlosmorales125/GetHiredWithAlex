import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SETTINGS,
  interfacePatchSchema,
  settingsPatchSchema,
  stepFontScale,
} from '@shared/settings';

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
    { model_resume: 'a/b' },
    { model_resume: { provider: 'other', model: 'x' } },
    { browser_agent: 'sometimes' },
    { local_server: { kind: 'custom', address: 'file:///etc' } },
  ])('rejects %j', (patch) => {
    expect(settingsPatchSchema.safeParse(patch).success).toBe(false);
  });

  it('lets Alex choose models, and leaves local models off until the user turns them on', () => {
    expect(DEFAULT_SETTINGS).toMatchObject({
      model_resume: null,
      model_cover_letter: null,
      model_apply: null,
      use_openrouter: true,
      use_local: false,
      browser_agent: 'ask',
    });
  });

  it('does not let the interface change the local server without the address check', () => {
    const local_server = { kind: 'custom', address: 'https://ai.example.com/v1' };
    expect(settingsPatchSchema.safeParse({ local_server }).success).toBe(true);
    expect(interfacePatchSchema.safeParse({ local_server }).success).toBe(false);
    expect(interfacePatchSchema.safeParse({ theme: 'dark' }).success).toBe(true);
  });

  it('steps the font scale by 10 and stops at the limits', () => {
    expect(stepFontScale(100, 1)).toBe(110);
    expect(stepFontScale(200, 1)).toBe(200);
    expect(stepFontScale(100, -1)).toBe(100);
  });
});
