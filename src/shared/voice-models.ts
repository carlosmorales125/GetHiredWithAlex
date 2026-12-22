// The speech models Alex runs on this computer (sherpa-onnx in the harness worker): voice
// activity, speech to text and Alex's voice. Every file is pinned by SHA-256 and size; a file
// that doesn't match is deleted and never loaded.
//
// Where they come from: `pnpm voice:fetch [--all]` reads each file from its pinned upstream (a
// Hugging Face commit, or a k2-fsa release archive whose own SHA-256 is pinned below) into
// `resources/voice/<model>/<path>`. Bundled models ship inside the app (`process.resourcesPath/
// voice`); the others are release assets of Alex's own GitHub release `voice-models-1`, named
// `<model>__<path>`, which the app downloads when the user asks (rule 9: the same host as
// updates).
//
// Voices (Piper, int8): one per language that has a Piper voice under a licence Alex may ship
// (`license`; never non-commercial or unknown). None for ar, arz, bn, hi, id, ja, mr or te:
// those use the system's voice or text only.

import { LANGUAGE_CODES, type LanguageCode } from './languages';
import { RELEASES_REPO } from './updates';
import { ESPEAK_NG_DATA_FILES } from './voice-models-espeak';

export type PiperLanguage =
  'en' | 'es' | 'fr' | 'de' | 'pt-BR' | 'pt-PT' | 'ru' | 'ur' | 'vi' | 'zh-Hans';

export type VoiceModelId =
  | 'vad-silero'
  | 'stt-moonshine-en'
  | 'stt-whisper-small'
  | 'tts-espeak-data'
  | `tts-piper-${PiperLanguage}`;

export interface VoiceModelFile {
  /** The release asset's name, flat: `<modelId>__<path>`, with `/` as `__`. */
  name: string;
  /** Where the file sits in the model's folder, with `/` between folders. */
  path: string;
  sha256: string;
  bytes: number;
  /** The pinned upstream `pnpm voice:fetch` reads; `<archive>#<member>` for a file in an archive. */
  upstream: string;
}

/** What a model's licence allows and asks for, as its model card or licence file states it. */
export interface VoiceModelLicense {
  /** An SPDX identifier, or `public-domain`. Never a non-commercial or unknown licence. */
  spdx: string;
  /**
   * The credit the licence asks for (CC BY, MIT): the author, the licence and a link. Never the
   * work's own title where that gives the voice a gender (V-8).
   */
  attribution: string | null;
  /** An MIT licence's copyright line, as its licence file (or, without one, its card) gives it. */
  copyright?: string;
  /** Where the licence is stated. */
  source: string;
}

export interface VoiceModel {
  id: VoiceModelId;
  kind: 'vad' | 'stt' | 'tts' | 'tts-data';
  languages: readonly LanguageCode[];
  /** Ships inside the app; otherwise downloaded on request. */
  bundled: boolean;
  license: VoiceModelLicense;
  files: readonly VoiceModelFile[];
}

/** Alex's GitHub release that holds the downloadable models. */
export const MODELS_RELEASE_TAG = 'voice-models-1';

const MODELS_BASE = `https://github.com/${RELEASES_REPO.owner}/${RELEASES_REPO.repo}/releases/download/${MODELS_RELEASE_TAG}/`;

/** Where the app downloads a file; tests pass a stand-in on 127.0.0.1. */
export function modelUrl(file: VoiceModelFile, base: string = MODELS_BASE): string {
  return `${base.endsWith('/') ? base : `${base}/`}${file.name}`;
}

const K2_RELEASES = 'https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/';

/** The k2-fsa archives some voices come from (development only), pinned by SHA-256 and size. */
const ARCHIVES: Readonly<Record<string, { sha256: string; bytes: number }>> = {
  'vits-piper-en_US-ljspeech-medium-int8.tar.bz2': {
    sha256: '24dc3bd77dd48c291e52c297878d3437c9492f245d823d7f6a06c4bbb67f4b6b',
    bytes: 21_090_429,
  },
  'vits-piper-es_ES-davefx-medium-int8.tar.bz2': {
    sha256: '8bb8ac1cefb727caec9bd9c6c3185c673c8b42c53bd29bb25d5a7715dac37125',
    bytes: 21_171_632,
  },
  'vits-piper-fr_FR-siwis-medium-int8.tar.bz2': {
    sha256: '3909cff9b3cfd4820c66aa13bf554315c82e34899c161f0b446ece372bc4b5ec',
    bytes: 20_914_888,
  },
  'vits-piper-de_DE-thorsten-medium-int8.tar.bz2': {
    sha256: '07e240b7b9c1fc9211d5a69512f8cbe11b3286c2ed79c15c076ac6ed427fdf13',
    bytes: 20_949_833,
  },
  'vits-piper-pt_PT-tugao-medium-int8.tar.bz2': {
    sha256: '8f4c5e4a5994d0d1a2c10fb3035631add0460ea5c776f5ea40d3d6051140dbc3',
    bytes: 21_253_211,
  },
  'vits-piper-ru_RU-denis-medium-int8.tar.bz2': {
    sha256: 'd710e29eb7854c42461d16d65d3cef753cc559639ca75806edc75ba71f23af66',
    bytes: 21_058_905,
  },
  'vits-piper-ur_PK-fasih-medium-int8.tar.bz2': {
    sha256: '5b4481d8fd03b849f9c9b7b484a51b34014ca7308c2aabd7f0f2688ed8721234',
    bytes: 21_167_855,
  },
  'vits-piper-vi_VN-vais1000-medium-int8.tar.bz2': {
    sha256: '60e8b82a27cfb9bfa527f5789f0879d02ec73a7397659973b937c823c326d5dd',
    bytes: 21_574_925,
  },
};

/** The same, by URL: what `pnpm voice:fetch` checks before it opens an archive. */
export const UPSTREAM_ARCHIVES: Readonly<Record<string, { sha256: string; bytes: number }>> =
  Object.fromEntries(Object.entries(ARCHIVES).map(([name, pin]) => [K2_RELEASES + name, pin]));

type Entry = readonly [path: string, sha256: string, bytes: number];

type Files = (model: VoiceModelId) => VoiceModelFile[];

const assetName = (model: VoiceModelId, path: string): string =>
  `${model}__${path.replaceAll('/', '__').replace(/[^A-Za-z0-9._-]/g, '_')}`;

const file = (model: VoiceModelId, [path, sha256, bytes]: Entry, upstream: string) => ({
  name: assetName(model, path),
  path,
  sha256,
  bytes,
  upstream,
});

/** Files of one Hugging Face repository at one commit. */
const hf =
  (repo: string, commit: string, entries: readonly Entry[]): Files =>
  (model) =>
    entries.map((entry) =>
      file(
        model,
        entry,
        `https://huggingface.co/${repo}/resolve/${commit}/${entry[0].split('/').map(encodeURIComponent).join('/')}`,
      ),
    );

/** Files inside one k2-fsa archive, in its top folder (the archive's name). */
const archive =
  (name: string, entries: readonly Entry[]): Files =>
  (model) =>
    entries.map((entry) =>
      file(model, entry, `${K2_RELEASES}${name}#${name.replace(/\.tar\.bz2$/, '')}/${entry[0]}`),
    );

const SILERO: Files = (model) => [
  file(
    model,
    [
      'silero_vad.onnx',
      '9e2449e1087496d8d4caba907f23e0bd3f78d91fa552479bb9c23ac09cbb1fd6',
      643_854,
    ],
    'https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/silero_vad.onnx',
  ),
];

const NOT_ENGLISH = LANGUAGE_CODES.filter((code) => code !== 'en');

const PIPER_LANGUAGES: readonly LanguageCode[] = [
  'en',
  'es',
  'fr',
  'de',
  'pt-BR',
  'pt-PT',
  'ru',
  'ur',
  'vi',
  'zh-Hans',
];

const MODELS: readonly (Omit<VoiceModel, 'files'> & { files: Files })[] = [
  {
    id: 'vad-silero',
    kind: 'vad',
    languages: LANGUAGE_CODES,
    bundled: true,
    license: {
      spdx: 'MIT',
      attribution:
        'Silero VAD by the Silero Team (https://github.com/snakers4/silero-vad), MIT License.',
      source: 'https://github.com/snakers4/silero-vad/blob/master/LICENSE',
      copyright: 'Copyright (c) 2020-present Silero Team',
    },
    files: SILERO,
  },
  {
    id: 'stt-moonshine-en',
    kind: 'stt',
    languages: ['en'],
    bundled: true,
    license: {
      spdx: 'MIT',
      attribution:
        'Moonshine (tiny, English) by Useful Sensors, Inc. (dba Moonshine AI) (https://github.com/moonshine-ai/moonshine), MIT License.',
      source: 'https://github.com/moonshine-ai/moonshine/blob/main/LICENSE',
      copyright: 'Copyright (c) 2025 Useful Sensors, Inc. (dba Moonshine AI)',
    },
    files: hf(
      'csukuangfj2/sherpa-onnx-moonshine-tiny-en-quantized-2026-02-27',
      'd1e6c30921780b8508d04b492dfb3ce8a51605d4',
      [
        [
          'encoder_model.ort',
          '94e90a4654fc45cdfedb77c4c08e1739f48862998e58fada384b25118134f221',
          13_281_600,
        ],
        [
          'decoder_model_merged.ort',
          'cf524c4862d36e9e5ab032eddc73637efd822d70e868ac575cf1a46e1e4708a0',
          30_412_256,
        ],
        ['tokens.txt', '2870d843e14c1e187bf1913a521562a63b53933814bd7f2145120468f494a049', 549_350],
        ['LICENSE', '6148d7574a6554b7379b633cfd4c4fe5840c3f548d13bc83e00b52dc6fa00abd', 13_344],
      ],
    ),
  },
  {
    id: 'stt-whisper-small',
    kind: 'stt',
    languages: NOT_ENGLISH,
    bundled: false,
    license: {
      spdx: 'MIT',
      attribution: 'Whisper (small) by OpenAI (https://github.com/openai/whisper), MIT License.',
      source: 'https://github.com/openai/whisper/blob/main/LICENSE',
      copyright: 'Copyright (c) 2022 OpenAI',
    },
    files: hf('csukuangfj/sherpa-onnx-whisper-small', '8f3c18b358db4d1f2fc1eae49d75cd20989e4309', [
      [
        'small-encoder.int8.onnx',
        '4cbe7b22fa9026b843b60a68640c747de05bafb1a11b57edc0e66c232d9f33a9',
        112_442_483,
      ],
      [
        'small-decoder.int8.onnx',
        'acad50b5c782696e91b55914cc5ab4f756f1532f76e22aa6fc615f39fb69a8ee',
        262_226_114,
      ],
      [
        'small-tokens.txt',
        'b34b360dbb493e781e479794586d661700670d65564001f23024971d1f2fa126',
        816_730,
      ],
    ]),
  },
  {
    id: 'tts-espeak-data',
    kind: 'tts-data',
    languages: PIPER_LANGUAGES,
    bundled: true,
    license: {
      spdx: 'GPL-3.0-or-later',
      attribution:
        'eSpeak NG data by the eSpeak NG contributors (https://github.com/espeak-ng/espeak-ng), GPL-3.0-or-later.',
      source: 'https://github.com/espeak-ng/espeak-ng/blob/master/COPYING',
    },
    files: hf(
      'csukuangfj/vits-piper-pt_BR-cadu-medium-int8',
      '90ea5dc199ea454ea65a559be89d734672c479a9',
      ESPEAK_NG_DATA_FILES.map(([path, sha256, bytes]) => [
        `espeak-ng-data/${path}`,
        sha256,
        bytes,
      ]),
    ),
  },
  {
    id: 'tts-piper-en',
    kind: 'tts',
    languages: ['en'],
    bundled: true,
    license: {
      spdx: 'public-domain',
      attribution: null,
      source: 'https://keithito.com/LJ-Speech-Dataset/',
    },
    files: archive('vits-piper-en_US-ljspeech-medium-int8.tar.bz2', [
      [
        'en_US-ljspeech-medium.onnx',
        '206a8403baad4df7642156918a6ebe205798290d82f24d0d0119d7afa8a2738e',
        19_349_795,
      ],
      ['tokens.txt', 'ef3a7e4a8d1af0c9d4dc45aaae1a6242ebe24a7ed6f3d025a49eb29682784c6d', 940],
      ['MODEL_CARD', 'fbee1529c89d36b3fe76d7e9f3f832dce17f44900a52d76a9bda735654766b4d', 517],
    ]),
  },
  {
    id: 'tts-piper-es',
    kind: 'tts',
    languages: ['es'],
    bundled: false,
    license: {
      spdx: 'CC0-1.0',
      attribution: null,
      source: 'https://github.com/NabuCasa/voice-datasets',
    },
    files: archive('vits-piper-es_ES-davefx-medium-int8.tar.bz2', [
      [
        'es_ES-davefx-medium.onnx',
        '5bcc8b713aca175a262c793454b46082d457054a1cbdc3d18590e0a7cb5cca5a',
        18_579_718,
      ],
      ['tokens.txt', '2619c1a9de1bcf928162f40c583caf39368cfd6b2340c7bcad51dc634411ec36', 907],
      ['MODEL_CARD', '17523d253d605b262341aac23226b49686c31992af90236bd0abb7d4d154774d', 275],
    ]),
  },
  {
    id: 'tts-piper-fr',
    kind: 'tts',
    languages: ['fr'],
    bundled: false,
    license: {
      spdx: 'CC-BY-4.0',
      attribution:
        'Piper voice fr_FR siwis (medium), trained on the SIWIS French Speech Synthesis Database (University of Edinburgh DataShare, https://datashare.is.ed.ac.uk/handle/10283/2353), CC BY 4.0.',
      source: 'https://datashare.is.ed.ac.uk/handle/10283/2353',
    },
    files: archive('vits-piper-fr_FR-siwis-medium-int8.tar.bz2', [
      [
        'fr_FR-siwis-medium.onnx',
        'ac51a90dca3b6e8e601524ba7d5a6f9827449ad2a81802b64bee6d834d3af83b',
        18_579_718,
      ],
      ['tokens.txt', '87c8ef66eae5473ed0cc0366b3964c736ca6c5f676c979522ea31234e47430b9', 921],
      ['MODEL_CARD', 'bd8b8d079d4d3d2c4cc20345889bbcd586d72f021a132f93357a763eb5232cce', 284],
    ]),
  },
  {
    id: 'tts-piper-de',
    kind: 'tts',
    languages: ['de'],
    bundled: false,
    license: {
      spdx: 'CC0-1.0',
      attribution: null,
      source: 'https://github.com/thorstenMueller/Thorsten-Voice',
    },
    files: archive('vits-piper-de_DE-thorsten-medium-int8.tar.bz2', [
      [
        'de_DE-thorsten-medium.onnx',
        '27de87dd2c2ab15ae281a064d64e1482f917c78c89bb636a0a1dea14b4dc3e09',
        18_579_705,
      ],
      ['tokens.txt', '2619c1a9de1bcf928162f40c583caf39368cfd6b2340c7bcad51dc634411ec36', 907],
      ['MODEL_CARD', '5196b5ab0794e6056263a1f37c18bec407b61ac187529bee29d1c366871e5c9e', 285],
    ]),
  },
  {
    id: 'tts-piper-pt-BR',
    kind: 'tts',
    languages: ['pt-BR'],
    bundled: false,
    license: {
      spdx: 'CC0-1.0',
      attribution: null,
      source: 'https://github.com/OHF-Voice/voice-datasets',
    },
    files: hf(
      'csukuangfj/vits-piper-pt_BR-cadu-medium-int8',
      '90ea5dc199ea454ea65a559be89d734672c479a9',
      [
        [
          'pt_BR-cadu-medium.onnx',
          '47a0ac5b9a726d286f1fc42745ffbc990c2e1fe526995c2535cbddcfbe26fd6b',
          18_343_859,
        ],
        ['tokens.txt', 'e8a50ae0c75612d18cfcf3f90800dca79f961e3ed97f9574f3535194469187fd', 968],
        ['MODEL_CARD', 'b867e819f48365b592c7789f71bba5ca79e1cb3b8a499853485db417d8031427', 278],
      ],
    ),
  },
  {
    id: 'tts-piper-pt-PT',
    kind: 'tts',
    languages: ['pt-PT'],
    bundled: false,
    license: {
      spdx: 'CC0-1.0',
      attribution: null,
      source: 'https://github.com/OHF-Voice/voice-datasets',
    },
    files: archive('vits-piper-pt_PT-tugao-medium-int8.tar.bz2', [
      [
        'pt_PT-tugao-medium.onnx',
        'a3c2062dab8e09d4fbaa191d5357788ee85ba1b7ed05811c584b83adaee49e63',
        18_681_774,
      ],
      ['tokens.txt', '620e1aecf1a68fea3ba5850d137b0138fa2037c9b372dad13b95a2a215d0849a', 954],
      ['MODEL_CARD', '1d6c23095980c0c58a044f1cb23e26fdc1d27bd95b68db0b5b0c548788b99d50', 282],
    ]),
  },
  {
    id: 'tts-piper-ru',
    kind: 'tts',
    languages: ['ru'],
    bundled: false,
    license: {
      spdx: 'CC0-1.0',
      attribution: null,
      source: 'https://github.com/NabuCasa/voice-datasets',
    },
    files: archive('vits-piper-ru_RU-denis-medium-int8.tar.bz2', [
      [
        'ru_RU-denis-medium.onnx',
        '17c2e7eb5c3876e62e0028549c3a91a344c658db2eb7a2f137bf0337b9342276',
        18_579_716,
      ],
      ['tokens.txt', '2619c1a9de1bcf928162f40c583caf39368cfd6b2340c7bcad51dc634411ec36', 907],
      ['MODEL_CARD', 'f037c8ec8b6574de644bf9e5916c749e83d4ff297facd97895b56d733f6ba3fe', 275],
    ]),
  },
  {
    id: 'tts-piper-ur',
    kind: 'tts',
    languages: ['ur'],
    bundled: false,
    license: {
      spdx: 'MIT',
      attribution:
        'Piper voice “fasih” (Urdu) by Ihor Shevchuk (https://huggingface.co/IhorShevchuk/piper-voice-ur-fasih), MIT License.',
      source: 'https://huggingface.co/IhorShevchuk/piper-voice-ur-fasih',
      // The model card names no year and has no licence file.
      copyright: 'Copyright (c) Ihor Shevchuk',
    },
    files: archive('vits-piper-ur_PK-fasih-medium-int8.tar.bz2', [
      [
        'ur_PK-fasih-medium.onnx',
        'a7f96389ab4304bf1c07b1b94ab47e8857e626717a772bf26c381133dadb39c6',
        19_350_727,
      ],
      ['tokens.txt', 'e8a50ae0c75612d18cfcf3f90800dca79f961e3ed97f9574f3535194469187fd', 968],
      ['MODEL_CARD', '0d6419e74f99fdb0240180fc26067e2f71cff465c61b59e218a7cf53351cf91f', 3_017],
    ]),
  },
  {
    id: 'tts-piper-vi',
    kind: 'tts',
    languages: ['vi'],
    bundled: false,
    license: {
      spdx: 'CC-BY-4.0',
      attribution:
        'Piper voice vi_VN vais1000 (medium), trained on the VAIS-1000 Vietnamese Speech Synthesis Corpus (https://ieee-dataport.org/documents/vais-1000-vietnamese-speech-synthesis-corpus), CC BY 4.0.',
      source: 'https://ieee-dataport.org/documents/vais-1000-vietnamese-speech-synthesis-corpus',
    },
    files: archive('vits-piper-vi_VN-vais1000-medium-int8.tar.bz2', [
      [
        'vi_VN-vais1000-medium.onnx',
        '93629ce587c330f3da1f62c691175f2fbe3f1aa4d84f9a05239cb2fd97b9da95',
        18_579_717,
      ],
      ['tokens.txt', '87c8ef66eae5473ed0cc0366b3964c736ca6c5f676c979522ea31234e47430b9', 921],
      ['MODEL_CARD', '302db8a930ffc2b1c2181db26deaf8272116eca2b08b8f80da6375b0a994af7b', 361],
    ]),
  },
  {
    id: 'tts-piper-zh-Hans',
    kind: 'tts',
    languages: ['zh-Hans'],
    bundled: false,
    license: {
      spdx: 'CC0-1.0',
      attribution: null,
      source: 'https://github.com/OHF-Voice/voice-datasets',
    },
    files: hf(
      'csukuangfj2/vits-piper-zh_CN-chaowen-medium-int8',
      '19375e11252db7afffa04181e114adab3db4219b',
      [
        [
          'zh_CN-chaowen-medium.onnx',
          'd5ad252f165b26bcecb01759d07cc6cf4cf14045bac8752947a5fb35080c5e6b',
          18_652_796,
        ],
        ['tokens.txt', 'e9e6d2838a2676749adbf0376c4cf3c3cd28eb27ed953dcc2adcab8db3c33ba7', 485],
        [
          'lexicon.txt',
          '003e76f89fec389ec109b557f47cc315a1ac31a99091f0cc9d15949f9024416b',
          2_064_505,
        ],
        ['date.fst', 'eb8aa079ae3cb81d8f4404992f39d61a0cb990947512b5b8d1e54d1f6980e718', 59_154],
        ['number.fst', '743f402181fcfebf76cc2f0546b71fa26476e626fbe4e460fb7b4c3a7a8bd5bd', 64_482],
        ['phone.fst', '1ac2b6fa56b1442320c4de7db08353bab8963a2b57f365eebcdd3a2d3562f8d7', 88_630],
        ['MODEL_CARD', '7155212ec9192b1201898500621ae562dc5eeb6d90fa183f3267cd06dc7d5b6b', 273],
      ],
    ),
  },
];

export const VOICE_MODELS: readonly VoiceModel[] = MODELS.map((model) => ({
  ...model,
  files: model.files(model.id),
}));

export function voiceModel(id: VoiceModelId): VoiceModel {
  const model = VOICE_MODELS.find((candidate) => candidate.id === id);
  if (!model) throw new Error(`No voice model ${id}`);
  return model;
}

/** Moonshine listens in English; Whisper small in every other language. */
export function sttModelFor(language: LanguageCode): VoiceModelId {
  return language === 'en' ? 'stt-moonshine-en' : 'stt-whisper-small';
}

/** Alex's own voice in a language, or null where none may ship (ar, arz, bn, hi, id, ja, mr, te). */
export function ttsModelFor(language: LanguageCode): VoiceModelId | null {
  return (
    VOICE_MODELS.find((model) => model.kind === 'tts' && model.languages.includes(language))?.id ??
    null
  );
}
