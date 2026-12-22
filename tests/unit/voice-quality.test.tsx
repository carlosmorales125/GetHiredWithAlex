// @vitest-environment happy-dom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { LANGUAGE_CODES } from '@shared/languages';
import { DEFAULT_SETTINGS, type Settings } from '@shared/settings';
import { VOICE_QUALITY, voiceQualityNote } from '@shared/voice-quality';
import { startI18n } from '../../src/renderer/src/i18n';

const appearance = vi.hoisted(() => ({ language: 'en', settings: {} as Settings }));
vi.mock('@/lib/appearance', () => ({
  useAppearance: () => ({ language: appearance.language, settings: appearance.settings }),
}));

const { VoiceQualityNote } =
  await import('../../src/renderer/src/features/voice/voice-quality-note');
const { VoiceNotice } = await import('../../src/renderer/src/features/voice/voice-notice');

beforeAll(async () => {
  await startI18n('en');
  HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
});
beforeEach(() => {
  appearance.language = 'en';
  appearance.settings = { ...DEFAULT_SETTINGS };
});
afterEach(cleanup);

describe('voice quality', () => {
  it('rates every language for both engines, with a reason', () => {
    expect(Object.keys(VOICE_QUALITY).sort()).toEqual([...LANGUAGE_CODES].sort());
    for (const code of LANGUAGE_CODES) {
      for (const engine of ['local', 'openrouter'] as const) {
        const { quality, reason } = VOICE_QUALITY[code][engine];
        expect(['good', 'fair', 'poor']).toContain(quality);
        expect(reason).toBeTruthy();
      }
    }
    // The spec: Telugu, Marathi and Egyptian Arabic are poor on this computer; English is good.
    for (const code of ['te', 'mr', 'arz'] as const)
      expect(voiceQualityNote(code, 'local')).toBe('poor');
    expect(voiceQualityNote('en', 'local')).toBeNull();
    // Whisper small is the only model on this computer for these, and nothing measured them.
    for (const code of ['hi', 'bn', 'ja', 'id', 'ar'] as const) {
      expect(VOICE_QUALITY[code].local).toEqual({ quality: 'fair', reason: 'whisper_small_only' });
    }
  });

  it('tells a Telugu speaker that typing or OpenRouter works better, in Telugu', async () => {
    await startI18n('te');
    appearance.language = 'te';
    render(<VoiceQualityNote />);
    const note = screen.getByTestId('voice-quality-note');
    expect(note.textContent).toContain('తెలుగు');
    expect(note.textContent).toContain('OpenRouter');
    expect(note.textContent).toContain('Alex‌ని అడగండి');
    await startI18n('en');
  });

  it('follows the language chosen for listening, and says nothing while OpenRouter hears', () => {
    appearance.settings = { ...DEFAULT_SETTINGS, stt_language: 'mr' };
    const { unmount } = render(<VoiceQualityNote />);
    expect(screen.getByTestId('voice-quality-note').textContent).toMatch(/often mishears Marathi/);
    unmount();
    appearance.settings = {
      ...DEFAULT_SETTINGS,
      stt_language: 'mr',
      stt_engine: 'openrouter',
      stt_model: 'example/listen-1',
    };
    render(<VoiceQualityNote />);
    expect(screen.queryByTestId('voice-quality-note')).toBeNull();
  });

  it('names the spoken language, not its script', () => {
    appearance.settings = { ...DEFAULT_SETTINGS, stt_language: 'zh-Hans' };
    render(<VoiceQualityNote />);
    const text = screen.getByTestId('voice-quality-note').textContent;
    expect(text).toContain('mishears Chinese');
    expect(text).not.toContain('Simplified');
  });

  it('says nothing for English on this computer', () => {
    render(<VoiceQualityNote />);
    expect(screen.queryByTestId('voice-quality-note')).toBeNull();
  });

  it('shows in the first-time notice for that language', () => {
    appearance.settings = { ...DEFAULT_SETTINGS, stt_language: 'te' };
    render(
      <VoiceNotice cloud={false} shortcut="Ctrl+Shift+V" onTurnOn={() => {}} onClose={() => {}} />,
    );
    expect(screen.getByTestId('voice-quality-note').textContent).toContain('Telugu');
  });
});
