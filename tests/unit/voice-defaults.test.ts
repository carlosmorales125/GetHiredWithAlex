import { describe, expect, it } from 'vitest';
import { LANGUAGE_CODES } from '@shared/languages';
import { DEFAULT_VOICE, voiceLabel } from '@shared/voice-defaults';
import { ttsModelFor, voiceModel } from '@shared/voice-models';

describe('DEFAULT_VOICE', () => {
  it('has an entry for every language', () => {
    expect(Object.keys(DEFAULT_VOICE).toSorted()).toEqual([...LANGUAGE_CODES].toSorted());
  });

  it('is null exactly where no voice may ship', () => {
    const none = LANGUAGE_CODES.filter((code) => DEFAULT_VOICE[code] === null).toSorted();
    expect(none).toEqual(['ar', 'arz', 'bn', 'hi', 'id', 'ja', 'mr', 'te']);
  });

  it("uses each language's own voice from the manifest", () => {
    for (const code of LANGUAGE_CODES) {
      const voice = DEFAULT_VOICE[code];
      expect(voice?.model ?? null).toBe(ttsModelFor(code));
      if (voice) {
        expect(voiceModel(voice.model).kind).toBe('tts');
        expect(voiceModel(voice.model).languages).toContain(code);
        expect(voice.speaker).toBe(0);
      }
    }
  });

  it('speaks English with ljspeech', () => {
    expect(DEFAULT_VOICE.en).toEqual({ model: 'tts-piper-en', speaker: 0 });
  });
});

describe('voiceLabel', () => {
  it('numbers voices from 1, never by gender, and names the one Alex speaks with unless asked', () => {
    // The first is what Alex speaks with when no voice was picked.
    expect(voiceLabel(0)).toEqual({ key: 'voice:settings.voiceDefault', values: { n: 1 } });
    expect(voiceLabel(4)).toEqual({ key: 'voice:settings.voiceN', values: { n: 5 } });
  });
});
