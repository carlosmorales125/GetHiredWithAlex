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

  it('speaks with a Piper voice where there is one, and none in Bengali, Japanese, Marathi or Telugu', () => {
    expect(ttsModelFor('bn')).toBeNull();
    expect(ttsModelFor('ja')).toBeNull();
    expect(ttsModelFor('mr')).toBeNull();
    expect(ttsModelFor('te')).toBeNull();
    expect(ttsModelFor('ar')).toBe('tts-piper-ar');
    expect(ttsModelFor('arz')).toBe('tts-piper-ar');
    expect(ttsModelFor('en')).toBe('tts-piper-en');
    expect(ttsModelFor('pt-PT')).toBe('tts-piper-pt-PT');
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
