import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LANGUAGE_CODES } from '../../src/shared/languages';
import {
  MODELS_RELEASE_TAG,
  UPSTREAM_ARCHIVES,
  VOICE_MODELS,
  modelUrl,
  sttModelFor,
  ttsModelFor,
  voiceModel,
} from '../../src/shared/voice-models';
import { CC_BY_4_0, MIT_PERMISSION, licenseNotice } from '../../src/shared/voice-model-notices';

const files = VOICE_MODELS.flatMap((model) => model.files.map((file) => ({ model, file })));
const HUGGING_FACE = /^https:\/\/huggingface\.co\/[\w.-]+\/[\w.-]+\/resolve\/[0-9a-f]{40}\/.+/;
const K2_RELEASE =
  /^https:\/\/github\.com\/k2-fsa\/sherpa-onnx\/releases\/download\/[\w-]+\/[^#/]+/;

describe('the voice model manifest', () => {
  it('names every model once', () => {
    const ids = VOICE_MODELS.map((model) => model.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('pins every file by SHA-256 and size', () => {
    expect(files.length).toBeGreaterThan(0);
    for (const { file } of files) {
      expect(file.sha256, file.name).toMatch(/^[0-9a-f]{64}$/);
      expect(file.bytes, file.name).toBeGreaterThan(0);
    }
  });

  it('reads every file from a pinned upstream: a Hugging Face commit or a k2-fsa release', () => {
    for (const { file } of files) {
      const pinned = HUGGING_FACE.test(file.upstream) || K2_RELEASE.test(file.upstream);
      expect(pinned, file.upstream).toBe(true);
      // A file inside an archive names it, and the archive itself is pinned too.
      const [archive, member] = file.upstream.split('#');
      if (member !== undefined) {
        expect(archive, file.upstream).toMatch(K2_RELEASE);
        expect(UPSTREAM_ARCHIVES[archive!]?.sha256, archive).toMatch(/^[0-9a-f]{64}$/);
        expect(UPSTREAM_ARCHIVES[archive!]?.bytes, archive).toBeGreaterThan(0);
      }
    }
  });

  it('gives each file a flat release asset name that starts with its model and repeats nowhere', () => {
    const names = files.map(({ file }) => file.name);
    expect(new Set(names).size).toBe(names.length);
    for (const { model, file } of files) {
      expect(file.name.startsWith(`${model.id}__`), file.name).toBe(true);
      expect(file.name, file.name).toMatch(/^[A-Za-z0-9._-]+$/);
      expect(file.path, file.name).not.toMatch(/^\/|\.\.|\\/);
    }
  });

  it('bundles the listening models, the phonemizer data and the English voice', () => {
    expect(VOICE_MODELS.filter((model) => model.bundled).map((model) => model.id)).toEqual([
      'vad-silero',
      'stt-moonshine-en',
      'tts-espeak-data',
      'tts-piper-en',
    ]);
  });

  it('listens with Moonshine in English and Whisper small in every other language', () => {
    expect(sttModelFor('en')).toBe('stt-moonshine-en');
    expect(sttModelFor('ja')).toBe('stt-whisper-small');
    expect(sttModelFor('arz')).toBe('stt-whisper-small');
  });

  it('speaks with a Piper voice only where one may ship', () => {
    // No Piper voice (bn, ja, mr, te), or none under a licence Alex may ship (ar, arz, hi, id).
    for (const language of ['bn', 'ja', 'mr', 'te', 'ar', 'arz', 'hi', 'id'] as const)
      expect(ttsModelFor(language), language).toBeNull();
    expect(ttsModelFor('en')).toBe('tts-piper-en');
    expect(ttsModelFor('pt-PT')).toBe('tts-piper-pt-PT');
  });

  it('ships only models whose licence allows it, with the credit it asks for', () => {
    for (const model of VOICE_MODELS) {
      const { spdx, attribution, source } = model.license;
      expect(spdx.trim(), model.id).not.toBe('');
      expect(spdx, model.id).not.toMatch(/NC/);
      expect(spdx.toLowerCase(), model.id).not.toBe('unknown');
      expect(source, model.id).toMatch(/^https:\/\//);
      if (/^(CC-BY|MIT)/.test(spdx)) expect(attribution?.trim(), model.id).toBeTruthy();
    }
  });

  it('resolves every app language to models that exist', () => {
    for (const language of LANGUAGE_CODES) {
      expect(voiceModel(sttModelFor(language)).kind).toBe('stt');
      const tts = ttsModelFor(language);
      if (tts !== null) {
        const model = voiceModel(tts);
        expect(model.kind).toBe('tts');
        expect(model.languages).toContain(language);
      }
    }
  });

  it('downloads models from the Alex release that holds them', () => {
    expect(MODELS_RELEASE_TAG).toBe('voice-models-1');
    const file = voiceModel('stt-whisper-small').files[0]!;
    expect(modelUrl(file)).toBe(
      `https://github.com/carlosmorales125/GetHiredWithAlex/releases/download/voice-models-1/${file.name}`,
    );
    expect(modelUrl(file, 'http://127.0.0.1:4000/')).toBe(`http://127.0.0.1:4000/${file.name}`);
  });
});

describe('the speech models’ licences', () => {
  /** Words that would give a voice (or Alex) a gender (V-8). */
  const GENDERED = /\b(male|female|man|woman|men|women|girl|boy|gentleman|lady)\b/i;

  it('credit and notices never give a voice a gender (V-8)', () => {
    for (const { id, license } of VOICE_MODELS) {
      for (const text of [license.attribution, license.copyright, licenseNotice(license)]) {
        if (text) expect(GENDERED.test(text), `${id}: ${text}`).toBe(false);
      }
    }
  });

  it('ships the notice each licence asks for', () => {
    for (const { id, license } of VOICE_MODELS) {
      if (license.spdx === 'MIT') {
        expect(license.copyright, id).toMatch(/^Copyright \(c\) /);
        expect(licenseNotice(license), id).toContain(MIT_PERMISSION);
      }
      if (license.spdx === 'CC-BY-4.0') {
        expect(license.attribution, id).toBeTruthy();
        expect(licenseNotice(license), id).toContain(CC_BY_4_0);
      }
    }
    expect(VOICE_MODELS.some(({ license }) => license.spdx.startsWith('GPL-3.0'))).toBe(true);
    const gpl = readFileSync(
      join(__dirname, '../../src/renderer/src/components/legal/gpl-3.0.txt'),
      'utf8',
    );
    expect(gpl).toMatch(/^\s*GNU GENERAL PUBLIC LICENSE\s+Version 3, 29 June 2007/);
    expect(gpl).toContain('END OF TERMS AND CONDITIONS');
  });
});
