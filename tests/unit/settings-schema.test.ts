import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SETTINGS,
  interfacePatchSchema,
  isAccelerator,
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
    { voice_idle_timeout_min: 10 },
    { voice_shortcut: 'V' },
    { voice_shortcut: 'Shift+Shift+V' },
    { voice_shortcut: 'Hyper+V' },
    { ptt_shortcut: 'Space+' },
    { stt_engine: 'cloud' },
    { stt_language: 'tlh' },
    { tts_engine: 'espeak' },
    { tts_rate: 0.25 },
    { tts_rate: 3 },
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

  it('starts with Voice mode off, local speech and nothing personal read aloud', () => {
    expect(DEFAULT_SETTINGS).toMatchObject({
      voice_start_on: false,
      voice_idle_timeout_min: 5,
      voice_require_name: false,
      voice_sounds: true,
      voice_shortcut: 'CommandOrControl+Shift+V',
      global_shortcut_enabled: false,
      listen_mode: 'hands_free',
      ptt_shortcut: 'Space',
      stt_engine: 'local',
      stt_model: null,
      stt_language: 'auto',
      tts_engine: 'local',
      tts_model: null,
      tts_voice: null,
      tts_rate: 1,
      voice_replies: null,
      read_personal_details: false,
      mic_device_id: null,
      voice_notice_seen: false,
      voice_downloads_paused: false,
    });
    expect(settingsPatchSchema.safeParse({ voice_idle_timeout_min: null }).success).toBe(true);
    expect(settingsPatchSchema.safeParse({ stt_language: 'zh-Hans' }).success).toBe(true);
  });

  it.each([
    ['CommandOrControl+Shift+V', true, true],
    ['Alt+F12', true, true],
    ['CmdOrCtrl+Plus', true, true],
    ['Space', false, true],
    ['Space', true, false],
    ['Shift+', false, false],
    ['Ctrl+Shift', false, false],
    ['ctrl+v', false, false],
  ])('reads %j as an accelerator (modifier needed: %s): %s', (value, modifier, valid) => {
    expect(isAccelerator(value, { modifier })).toBe(valid);
  });
});
