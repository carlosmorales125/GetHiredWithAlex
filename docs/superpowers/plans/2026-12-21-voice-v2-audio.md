# Voice V2: Audio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Alex hears and speaks: microphone capture while Voice mode is on, local speech recognition and Alex's voice in the worker (sherpa-onnx), optional OpenRouter speech, a model download manager, and every "Voice mode is on" indicator, all still hidden behind `ALEX_VOICE_UI=1` until V5.

**Architecture:** The renderer captures 16 kHz mono PCM with an AudioWorklet only while Voice mode is on and sends frames to main, which checks the sender and Voice mode and relays them to the worker. The worker's `VoiceService` runs Silero VAD and speech-to-text (Moonshine for English, Whisper `small` for the other languages, or OpenRouter), and hands each finished, filtered transcript to main, which starts the existing command graph with `inputKind: 'voice'`. Replies are formatted in main and spoken by Piper in the worker (or the OS voice in the renderer, or OpenRouter), with the mic muted while Alex speaks.

**Tech Stack:** Electron 45 (`utilityProcess`, `powerMonitor`, `globalShortcut`, `systemPreferences`), `sherpa-onnx-node` **1.13.8** (pinned), Web Audio `AudioWorklet`, React, zod, Drizzle, Vitest, Playwright (Chromium fake audio capture).

**Spec:** `docs/VOICE_PLAN.md` (sections 3, 4, 5, 10, 11, 12; phase V2 items 8–11). Rules V-1 to V-11 and the base rules in `CLAUDE.md`.

## Findings that change the spec's numbers (checked 2026-12-21)

- `sherpa-onnx-node` 2.x dropped the built-in espeak-ng phonemizer: Piper voices fail with "phoneme_codepoints is empty". **1.13.8** (2026-09-10, last 1.x) runs both Moonshine v2 and Piper under `ELECTRON_RUN_AS_NODE` on Electron 45.0 (spike: 3.8 s clip decoded in 47 ms, Piper sentence in 341 ms, M-series CPU). Pin it exactly.
- Electron refuses external buffers: every sherpa call that returns samples takes `enableExternalBuffer: false` (`readWave(path, false)`, `vad.front(false)`, `tts.generateAsync({ …, enableExternalBuffer: false })`).
- English STT: **Moonshine tiny English, quantized (2026-02-27)**: 42 MB (encoder `encoder_model.ort`, `decoder_model_merged.ort`, `tokens.txt`; config `moonshine: { encoder, mergedDecoder }`), not Whisper `base.en` (160 MB int8).
- Multilingual STT: **Whisper `small` int8 is 375 MB** (`small-encoder.int8.onnx` 112 MB, `small-decoder.int8.onnx` 262 MB, `small-tokens.txt`), not 250 MB.
- Piper int8 voices are ~18 MB each plus one shared `espeak-ng-data` folder (18 MB). Piper int8 voices exist for en, es, fr, de, pt-BR, pt-PT, ru, ar (ar_JO, used for ar and arz), hi, ur, id, vi, zh-Hans. **None for bn, ja, mr, te**: those use the OS voice or text only.
- Budget (V-9): app 334 MB (mac arm64 1.5.0) + addon 34 MB + Moonshine 42 MB + espeak data 18 MB + English voice 18 MB + Whisper small 375 MB + 12 more voices × 18 MB ≈ **1.04 GB**, under 1.9 GB.

## Global Constraints

- **V-3:** Raw audio is never saved or logged. Transcripts are redacted before any model sees them; `command_log` stores only redacted text. Cloud speech is opt-in.
- **V-4:** Every spoken reply is shown as text; Alex's voice defaults off when a screen reader is running (`app.isAccessibilitySupportEnabled()`).
- **V-6:** With Voice mode off the microphone stream is closed (tracks stopped, not muted). Nothing but the user (button, shortcut or settings) turns Voice mode on.
- **V-7:** While on, the top-bar button, listening bar, floating pill and tray icon all show it. No way to hide them while listening.
- **V-8:** Voices are labelled "Voice 1, Voice 2…", never by gender; no copy gives Alex a gender.
- **V-9:** Installed app plus every downloadable voice model under 1.9 GB (`pnpm size:check`).
- **V-11:** Only the user's own input produces commands.
- **Hidden until V5:** every new surface (button, bar, pill, tray icon, Voice settings, downloads, the mic itself) works only when `voice:uiShown` is true (`ALEX_VOICE_UI=1` in unpackaged builds). With it false, no voice model download, no mic, no new network request. No release-notes line while hidden.
- **Rule 9:** no new network destinations. Models come from `https://github.com/carlosmorales125/GetHiredWithAlex/releases/download/voice-models-1/<file>` (same host as updates); OpenRouter audio goes through `fetchOnlyFrom` to `https://openrouter.ai`. Tests use a 127.0.0.1 stand-in (`ALEX_TEST_VOICE_MODELS_URL`, ignored in packaged apps), never the real hosts; never spend OpenRouter money.
- **Rule 2:** every new IPC channel is in the contract (`src/shared/voice-ipc.ts`) with zod schemas, validated in its handler, main-window sender checked (the pill window has its own two channels).
- **Rule 12/13/14/15/16:** strings via `t()` in the `voice` namespace in all 18 languages (by hand with `scripts/i18n/glossary.json`, then `pnpm i18n:translate --record`), logical CSS, `Intl`, axe in light/dark/RTL, `rem` sizes, theme tokens only.
- **Defaults (spec):** Voice mode off at every start unless `voice_start_on`; idle timeout 5 minutes (choices 5, 15, 30, 60, never); shortcut `CommandOrControl+Shift+V`; button at least 2.75rem square, `aria-pressed`; sounds on; `voice_require_name` off; `listen_mode` `hands_free`; `read_personal_details` false (spec: "Don't read personal details aloud" on).
- **Capture:** `getUserMedia({ audio: { channelCount: 1, sampleRate: 16000, echoCancellation: true, noiseSuppression: true, autoGainControl: true, deviceId } , video: false })`, `AudioContext({ sampleRate: 16000 })`.

## Review Focus

1. **Voice mode turned off mid-utterance or mid-reply:** the half-heard segment is dropped (no command starts), TTS stops, the mic track is stopped within one frame batch. Test in Task 6 (`drops a segment that ends after Voice mode went off`) and Task 5 E2E.
2. **Alex hears itself:** a transcript that matches Alex's last spoken sentence (case, punctuation and spacing folded; ≥ 0.8 token overlap) is dropped. Test in Task 2.
3. **Model missing or damaged** (download cut, wrong SHA-256, deleted by hand): Voice mode still turns on, the bar says the language isn't ready and offers the download; a file with the wrong hash is deleted and never loaded. Tests in Task 4 and Task 2.
4. **No microphone / permission denied / device unplugged while on:** Voice mode turns off with reason `mic_lost` or a notice explaining how to allow the mic per OS; it never turns itself back on. Tests in Task 5 and Task 8.
5. **Frames from anything but the main window, or while off:** dropped in main before the worker sees them. Test in Task 5.

---

### Task 1: Speech engine dependency, model manifest, fetch script and packaging

**Files:**
- Modify: `package.json` (dependency `"sherpa-onnx-node": "1.13.8"` exact; scripts `voice:fetch`, `size:check`), `pnpm-workspace.yaml` (`supportedArchitectures: { os: [current, darwin, win32, linux], cpu: [current, x64, arm64] }` so packaging from a Mac gets every system's addon), `electron-builder.config.mjs`, `build/entitlements.mac.plist`, `scripts/lib/package-contents.mjs`, `.gitignore` (`resources/voice/`)
- Create: `src/shared/voice-models.ts`, `scripts/voice/fetch-models.mjs`, `scripts/size-check.mjs`
- Test: `tests/unit/voice-models.test.ts`, `tests/unit/package-contents.test.ts` (extend), `tests/unit/size-check.test.ts`

**Interfaces:**
- Produces:
  - `type VoiceModelId` = `'vad-silero' | 'stt-moonshine-en' | 'stt-whisper-small' | 'tts-espeak-data' | 'tts-piper-<lang>'` (one per Piper language above).
  - `interface VoiceModelFile { name: string; sha256: string; bytes: number; upstream: string }` (`name` is the release asset name, flat: `<modelId>__<file>`; `upstream` the pinned HuggingFace `resolve/<commit>/` URL the fetch script reads).
  - `interface VoiceModel { id: VoiceModelId; kind: 'vad' | 'stt' | 'tts' | 'tts-data'; languages: readonly LanguageCode[]; bundled: boolean; files: readonly VoiceModelFile[] }`
  - `VOICE_MODELS: readonly VoiceModel[]`, `voiceModel(id)`, `sttModelFor(language: LanguageCode): VoiceModelId` (`en` → moonshine, everything else → whisper-small), `ttsModelFor(language): VoiceModelId | null` (null for bn, ja, mr, te), `MODELS_RELEASE_TAG = 'voice-models-1'`, `modelUrl(file, base?)`.
  - Bundled (`bundled: true`): `vad-silero`, `stt-moonshine-en`, `tts-espeak-data`, `tts-piper-en`. Bundled files live at `process.resourcesPath/voice/<modelId>/<file>` (packaged) and `resources/voice/<modelId>/<file>` (dev, tests).
  - `pnpm voice:fetch [--all]`: downloads bundled models (or all with `--all`, for the release assets and local testing) into `resources/voice/`, checks each SHA-256, prints sizes. Dev-side network only.
  - `pnpm size:check`: measures the unpacked app for the current OS (`dist/<os>-unpacked` or `dist/mac*/Alex.app`) plus the sum of every non-bundled model's `bytes`; exits 1 above 1.9 GB (`1_900_000_000`), prints the breakdown. Exported `budgetReport({ appBytes, models }) → { total, ok, lines }`.
- Pick and pin these (record commit and SHA-256 in the manifest by running the fetch script once): Moonshine `csukuangfj/sherpa-onnx-moonshine-tiny-en-quantized-2026-02-27` (or the k2-fsa release archive's files), `csukuangfj/sherpa-onnx-whisper-small` int8 files, Silero `silero_vad.onnx` (v4, 644 KB), Piper `*-medium-int8` voices (or `low-int8` where no medium). The `espeak-ng-data` folder ships as its own model with one file entry per file.

- [ ] **Step 1: Write failing tests**: `voice-models.test.ts`: every id unique; every file has a 64-hex `sha256`, `bytes > 0`, an `https://huggingface.co/` `upstream` pinned to a 40-hex commit; `sttModelFor('en') === 'stt-moonshine-en'`, `sttModelFor('ja') === 'stt-whisper-small'`; `ttsModelFor('bn') === null`, `ttsModelFor('arz') === 'tts-piper-ar'`; every `LANGUAGE_CODES` entry resolves; `modelUrl` gives `https://github.com/carlosmorales125/GetHiredWithAlex/releases/download/voice-models-1/<name>`. `size-check.test.ts`: `budgetReport` with app 334 MB + manifest passes; with app 900 MB fails. `package-contents.test.ts`: an archive holding another system's `sherpa-onnx-<os>-<arch>` folder fails, the own one passes.
- [ ] **Step 2: Run** `npx vitest run tests/unit/voice-models.test.ts tests/unit/size-check.test.ts tests/unit/package-contents.test.ts` → FAIL.
- [ ] **Step 3: Implement** manifest, fetch script (Node `fetch` + `crypto` streaming hash, writes to a `.part` then renames), size check, package-contents rule; builder: `asarUnpack` adds `'**/node_modules/sherpa-onnx-*/**'`, `extraResources` adds `{ from: 'resources/voice', to: 'voice' }`, mac `extendInfo.NSMicrophoneUsageDescription` (English text: "Alex listens only while you turn on Voice mode."), entitlement `com.apple.security.device.audio-input`; each OS's `files` excludes the other systems' `sherpa-onnx-*` packages, as for SQLite. Run `pnpm voice:fetch` and commit only the manifest values (not the models).
- [ ] **Step 4: Run** the three tests → PASS; `pnpm install`; `pnpm build && pnpm package` (mac only) then `pnpm size:check` → prints total under 1.9 GB, exit 0. Unpack check: `Alex.app/Contents/Resources/app.asar.unpacked/node_modules/sherpa-onnx-darwin-arm64/sherpa-onnx.node` exists.
- [ ] **Step 5: Commit** `feat(voice): pin sherpa-onnx, voice model manifest, size check and packaging`.

### Task 2: Settings keys and the worker's VoiceService (VAD + local speech-to-text)

**Files:**
- Modify: `src/shared/settings.ts` (+ defaults), `src/shared/worker-protocol.ts`, `src/worker/index.ts`
- Create: `src/worker/voice/voice-service.ts`, `src/worker/voice/engines.ts`, `src/worker/voice/filters.ts`
- Test: `tests/unit/voice-filters.test.ts`, `tests/unit/voice-service.test.ts`, `tests/live/voice-engine.test.ts` (opt-in, `RUN_LIVE_TESTS=1`; uses `resources/voice` and a committed fixture `tests/fixtures/voice/pause-the-queue.wav`, 16 kHz mono, synthesized with the bundled Piper voice by `scripts/voice/make-fixtures.mjs`)

**Interfaces:**
- Produces settings (zod, with defaults): `voice_start_on: false`, `voice_idle_timeout_min: 5 | 15 | 30 | 60 | null` (null = never), `voice_require_name: false`, `voice_sounds: true`, `voice_shortcut: 'CommandOrControl+Shift+V'` (validated Electron accelerator), `global_shortcut_enabled: false`, `listen_mode: 'hands_free' | 'hold_to_talk'`, `ptt_shortcut: 'Space'`, `stt_engine: 'local' | 'openrouter'` (`local`), `stt_model: string | null`, `stt_language: 'auto' | LanguageCode`, `tts_engine: 'local' | 'system' | 'openrouter'` (`local`), `tts_voice: string | null`, `tts_rate: 0.5–2` (1), `voice_replies: boolean | null` (null = on, unless a screen reader runs), `read_personal_details: false`, `mic_device_id: string | null`, `voice_notice_seen: false`. `voice_replies` and `tts_rate` already exist as `set_setting` values in `commands.ts`: map `voice_speed` → `tts_rate`.
- Worker methods (`workerMethods`): `'voice:start': { language: LanguageCode, stt: { engine: 'local' } | { engine: 'openrouter', model: string }, requireName: boolean, modelsDir: string, bundledDir: string } → { ready: boolean, missing: VoiceModelId[] }` (loads engines lazily, once per session and language); `'voice:stop': void → void` (drops buffers, keeps engines loaded); `'voice:heard': { text: string } → void` (Alex's last spoken sentence, for the echo filter); `'voice:mute': { muted: boolean } → void`.
- Worker events: `'voice:frames'` is a host→worker **event** carrying `{ samples: Float32Array }` (≤ 16 000 samples; add `hears` support for it in the worker's `RpcPeer`); worker→main events `'voice:transcript': { text: string, engine: 'local' | 'openrouter', costUsd: number | null }`, `'voice:activity': { speaking: boolean }` (VAD start/end, drives the idle timer and "Hearing you"), `'voice:engineError': { problem: 'model_missing' | 'model_damaged' | 'engine_failed' }`.
- `filters.ts`: `isEcho(transcript: string, lastSpoken: string | null): boolean` (fold case, punctuation, whitespace, NFKC; token overlap ≥ 0.8 of the shorter), `addressedToAlex(transcript: string): string | null` (returns the rest after a leading "Alex" in any case, with optional comma, or null), `meaningful(text): boolean` (false for empty, only punctuation or a known Whisper hallucination like "Thank you." under 1 s; list in the file).
- `engines.ts`: `createLocalStt(model: VoiceModel, dir, language) → { transcribe(samples: Float32Array): Promise<string> }`, `createVad(dir) → { accept(samples): void; segments(): Float32Array[]; speaking(): boolean; reset(): void }` (Silero: threshold 0.5, minSilenceDuration 0.5, minSpeechDuration 0.25, windowSize 512, buffer 30 s), using `enableExternalBuffer: false`. Before loading, verify each file's size; a size mismatch → `model_damaged` (full SHA-256 is checked at download time, Task 4).
- `bundledDir` (main passes it): `app.isPackaged ? join(process.resourcesPath, 'voice') : join(app.getAppPath(), 'resources', 'voice')`; tests and E2E need `pnpm voice:fetch` first (say so in the README's development section).
- Segment rules: drop segments while muted, segments shorter than 0.3 s or longer than 30 s, and any segment that ends after `voice:stop`. Whisper's language is the 2-letter code (`arz` → `ar`, `zh-Hans` → `zh`, `pt-BR`/`pt-PT` → `pt`).

- [ ] **Step 1: Write failing tests**: `voice-filters.test.ts`: `isEcho('Voice mode is on, Alex is listening', 'Voice mode is on. Alex is listening.')` true; `isEcho('pause the queue', 'Voice mode is on.')` false; `addressedToAlex('alex, pause the queue') === 'pause the queue'`; `addressedToAlex('Alexander called') === null`; `meaningful('...')` false. `voice-service.test.ts` with fake engines: frames → one segment → one `voice:transcript`; muted → none; `requireName` on and "pause the queue" → none, "Alex pause the queue" → "pause the queue"; echo of `voice:heard` → none; a segment whose end arrives after `voice:stop` → none; missing model → `voice:start` returns `{ ready: false, missing: [...] }` and no transcript; a size mismatch → `voice:engineError { problem: 'model_damaged' }`.
- [ ] **Step 2: Run** `npx vitest run tests/unit/voice-filters.test.ts tests/unit/voice-service.test.ts` → FAIL.
- [ ] **Step 3: Implement** settings, protocol, filters, engines, `VoiceService` (owned by `serve()` in `src/worker/index.ts`; engines built on first `voice:start`, not at startup).
- [ ] **Step 4: Run** the unit tests → PASS; `RUN_LIVE_TESTS=1 npx vitest run tests/live/voice-engine.test.ts` → the fixture transcribes to text containing "pause the queue" (case-folded) in under 1.5 s. `pnpm lint && pnpm typecheck && pnpm test`.
- [ ] **Step 5: Commit** `feat(voice): settings and VoiceService with VAD and local speech recognition`.

### Task 3: Alex's voice (Piper, OS voices, OpenRouter) and OpenRouter speech-to-text

**Files:**
- Create: `src/worker/voice/tts.ts`, `src/main/harness/voice/openrouter-audio.ts`, `src/shared/voice-defaults.ts`
- Modify: `src/worker/voice/voice-service.ts`, `src/worker/voice/engines.ts`, `src/shared/worker-protocol.ts`, `src/main/harness/models.ts` (export the `fetchOnlyFrom` used for OpenRouter, if not already)
- Test: `tests/unit/voice-tts.test.ts`, `tests/unit/openrouter-audio.test.ts`, `tests/unit/voice-defaults.test.ts`

**Interfaces:**
- `voice-defaults.ts`: `DEFAULT_VOICE: Record<LanguageCode, { model: VoiceModelId; speaker: number } | null>` (null for bn, ja, mr, te), `voiceLabel(index: number)` → i18n key `voice:settings.voiceN` with `{ n }` ("Voice {n}"). Pick each default voice by its model card (a single-speaker voice not named for a person where one exists, e.g. `en_US-lessac`); record "needs a listening test" in a comment per language (listening tests are a V5 manual check).
- `tts.ts`: `ttsPlan(input: { engine: 'local' | 'system' | 'openrouter'; language: LanguageCode; installed: ReadonlySet<VoiceModelId>; openrouterModel: string | null }) → { engine: 'local'; model: VoiceModelId; speaker: number } | { engine: 'system' } | { engine: 'openrouter'; model: string } | { engine: 'text' }` (local without a voice for the language → system; openrouter without a model → local or system).
- Worker method `'voice:speak': { text: string; language: LanguageCode; plan: TtsPlan; rate: number } → { samples: Float32Array; sampleRate: number; costUsd: number | null } | { engine: 'system' | 'text' }`. Text over 1 000 characters is cut at a sentence end.
- `openrouter-audio.ts` (worker; key from `secrets()` only, never logged): `transcribe({ samples, sampleRate, model, language, signal }) → { text, costUsd }` posting a WAV (16-bit PCM, built in memory) as multipart to `POST https://openrouter.ai/api/v1/audio/transcriptions` (fields `file`, `model`, `language`); `speak({ text, model, voice, signal }) → { samples, sampleRate, costUsd }` to `POST /api/v1/audio/speech` with `response_format: 'pcm'` (24 kHz 16-bit mono, converted to Float32). Cost from `usage.cost` when present, else null. Both through `fetchOnlyFrom`. Audio over 25 MB or 60 s is refused before sending. Each call with a cost writes an `llm_usage` row with task `voice` (through the same event the worker already uses for model usage). Check the current OpenRouter docs for both endpoints before writing; change field names only to match them and note it in the report.
- VoiceService: with `stt.engine === 'openrouter'`, segments go to `transcribe` instead of the local engine; errors surface as `voice:engineError { problem: 'engine_failed' }` and never fall back to sending more audio.

- [ ] **Step 1: Write failing tests**: `ttsPlan` table (local+en → piper-en; local+ja → system; system → system; openrouter+null model+fr → local piper-fr); `voice-defaults`: every language has an entry, null exactly for bn/ja/mr/te; `openrouter-audio` with a stubbed `fetch`: request goes to `https://openrouter.ai/api/v1/audio/transcriptions` with `Authorization: Bearer <key>`, multipart with a `RIFF` WAV; a call to any other host throws through `fetchOnlyFrom`; `usage.cost: 0.0004` → `costUsd 0.0004`; 61 s of audio refused without a request; the key never appears in a thrown error's message. `voice-tts.test.ts` with a fake Piper: long text cut at a sentence end ≤ 1 000 chars.
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement.** **Step 4: Run** → PASS; live opt-in test synthesizes "Voice mode is on." with the bundled English voice (samples > 0, 22 050 Hz). `pnpm lint && pnpm typecheck && pnpm test`.
- [ ] **Step 5: Commit** `feat(voice): Piper voices, OS voice fallback and OpenRouter speech adapters`.

### Task 4: Model download manager

**Files:**
- Create: `src/main/voice/model-downloads.ts`, `src/main/db/migrations/<next>` via `pnpm db:generate` (table `voice_models`)
- Modify: `src/main/db/schema.ts`, `src/shared/voice-ipc.ts`, `src/main/index.ts` (wire), `src/main/ipc/` voice handlers file
- Test: `tests/unit/model-downloads.test.ts` (real local HTTP server on 127.0.0.1 and a temp folder)

**Interfaces:**
- Table `voice_models`: `id` (VoiceModelId, primary), `state` (`ready` | `partial`), `bytes`, `last_used_at`, `downloaded_at`. Only downloaded models; bundled ones are never rows.
- `class ModelDownloads` (main; files in `app.getPath('userData')/voice-models/<id>/`): `list() → VoiceModelStatus[]` (`{ id, languages, bytes, state: 'bundled' | 'ready' | 'downloading' | 'paused' | 'missing', received?: number }`), `ensure(ids, { reason: 'user' | 'background' })`, `pause()`, `resume()`, `remove(id)`, `removeAllDownloaded()`, `markUsed(id)`, `sweep(now)` (deletes Piper voices whose language isn't the interface language and unused for 30 days; never bundled, never Whisper while a non-English language is chosen), `pathFor(id) → string | null` (null unless ready or bundled).
- Downloads use Electron `net.fetch` (main; follows the system proxy) with `Range` resume on `.part` files, streaming SHA-256; a hash mismatch deletes the file and reports `damaged`; progress events throttled to 4 per second. One download at a time. The base URL is `modelUrl()` or `ALEX_TEST_VOICE_MODELS_URL` (only when `!app.isPackaged`).
- Gate: every method except `list` and `remove*` does nothing unless voice UI is shown (`voice:uiShown`). Background download (`reason: 'background'`) of `sttModelFor(ui language)` and `ttsModelFor(ui language)` runs at start and on language change only when the voice UI is shown and downloads aren't paused (`voice_downloads_paused` setting, default false).
- IPC (`voice-ipc.ts`): `'voiceModels:list'`, `'voiceModels:download' { ids }`, `'voiceModels:pause'`, `'voiceModels:resume'`, `'voiceModels:remove' { id }`, `'voiceModels:removeAll'`; event `'voiceModels:changed'` (the list). Main-window sender only.
- Settings → Your data "Delete all data" also deletes `voice-models/` (extend `data-reset.ts`).

- [ ] **Step 1: Write failing tests**: download from the local server writes the file, row `ready`, SHA-256 checked; a server that sends wrong bytes → file deleted, status `missing`, event with `damaged`; a cut connection then `resume()` sends `Range: bytes=<received>-` and finishes; `pause()` stops within one chunk; `remove` deletes the folder and row; `removeAllDownloaded` leaves bundled ones listed as `bundled`; `sweep` removes a Piper voice unused for 31 days and keeps one used 29 days ago and the interface language's voice; voice UI hidden → `ensure` makes no request (server sees 0 hits).
- [ ] **Step 2: Run** `npx vitest run tests/unit/model-downloads.test.ts` → FAIL. **Step 3: Implement** (+ `pnpm db:generate`). **Step 4: Run** → PASS; `pnpm lint && pnpm typecheck && pnpm test`.
- [ ] **Step 5: Commit** `feat(voice): download, check and remove voice models`.

### Task 5: Microphone capture, permission and frames to the worker

**Files:**
- Create: `src/renderer/src/features/voice/capture.worklet.ts`, `src/renderer/src/features/voice/microphone.ts`, `src/renderer/src/features/voice/use-microphone.ts`, `src/main/voice/mic-permission.ts`, `src/main/voice/audio-relay.ts`
- Modify: `src/main/window.ts` (permission handlers), `src/preload/index.ts`, `src/shared/voice-ipc.ts`
- Test: `tests/unit/mic-permission.test.ts`, `tests/unit/audio-relay.test.ts`, `tests/unit/microphone.test.ts`, `tests/e2e/voice-mic.spec.ts`

**Interfaces:**
- `mic-permission.ts`: `allowMedia(request: { origin: string; isMainWindow: boolean; permission: string; mediaTypes?: string[] }, voiceUiShown: boolean) → boolean` (true only for `permission === 'media'`, `mediaTypes` exactly `['audio']`, the app's own origin (`app://` as in `app-protocol.ts`, or the dev server URL when unpackaged), the main window, voice UI shown). The permission *check* handler answers the same for `'media'`. macOS: `systemPreferences.askForMediaAccess('microphone')` on the first turn-on (status `not-determined`); `denied` → reply `{ ok: false, problem: 'denied' }` without opening the mic. The agent's browser and job-page sessions keep refusing everything (assert in test).
- IPC: renderer→main one-way `'voice:frames'` (contract entry with `samples: z.instanceof(Float32Array).refine(len ≤ 16_000)`; preload `voice.sendFrames(samples)` uses `ipcRenderer.send`); `'voice:micStatus' { status: 'open' | 'denied' | 'no_device' | 'lost' }` (renderer → main; `lost` turns Voice mode off with `mic_lost`); `'voice:micAccess' → { ok: true } | { ok: false, problem: 'denied' | 'restricted' }` (macOS prompt). `'voice:devices'` is not needed: the renderer lists devices itself with `enumerateDevices()`.
- `audio-relay.ts`: `relayFrames(sender, samples)` drops frames unless sender is the main window and Voice mode is on (muting while Alex speaks is the worker's job, Task 6, since barge-in needs those frames); forwards to the worker as the `voice:frames` event.
- `microphone.ts` (renderer): `openMicrophone({ deviceId, onFrames, onLevel, onLost }) → Promise<{ close(): void }>` (AudioWorklet loaded via `import workletUrl from './capture.worklet.ts?worker&url'` so CSP `'self'` covers it; the worklet batches 100 ms = 1 600 samples; `onLevel` is RMS 0–1 at most 15 times a second; `track.onended` and `devicechange` without the chosen device → `onLost`); `close()` stops every track and closes the context. `use-microphone.ts` opens it exactly while Voice mode is on and the voice UI is shown, and maps `NotAllowedError` → `denied`, `NotFoundError`/`OverconstrainedError` → `no_device` (falls back to the default device once when the saved one is gone).

- [ ] **Step 1: Write failing tests**: `allowMedia` table (audio from main window → true; `['audio','video']` → false; other origin → false; voice UI hidden → false; `geolocation` → false); `relayFrames` drops frames from another webContents and while off, forwards otherwise; `microphone.test.ts` with fake `MediaStream`/`AudioContext`: `close()` stops every track (`readyState === 'ended'`). `voice-mic.spec.ts` (turns Voice mode on with `window.api.voice.set({ on: true })`, since the button arrives in Task 7; Electron launched with `--use-fake-ui-for-media-stream --use-fake-device-for-media-stream --use-file-for-fake-audio-capture=tests/fixtures/voice/pause-the-queue.wav` and `ALEX_VOICE_UI=1`; add these launch args through `tests/e2e/app.ts` options): Voice mode off → no live audio track (expose a test-only `window.__alexAudioTracks()` count under `ALEX_TEST_HOOKS=1`); on → 1 live track; off → 0 again; a job page opened in a page-reader window gets `NotAllowedError`.
- [ ] **Step 2: Run** unit tests → FAIL. **Step 3: Implement.** **Step 4: Run** unit → PASS; `pnpm build && npx playwright test tests/e2e/voice-mic.spec.ts` → PASS. `pnpm lint && pnpm typecheck`.
- [ ] **Step 5: Commit** `feat(voice): open the microphone only while Voice mode is on`.

### Task 6: Spoken requests through the command graph, and spoken replies

**Files:**
- Create: `src/main/voice/voice-session.ts`, `src/renderer/src/features/voice/playback.ts`
- Modify: `src/worker/voice/voice-service.ts` (muted segments ≤ 1.5 s go out as `duringSpeech`), `src/shared/worker-protocol.ts`, `src/shared/harness.ts` (command input `inputKind: z.enum(['typed','voice'])`, `sttEngine`), `src/main/harness/graphs/command.ts` (state `inputKind` enum; nothing else changes: no audio in state), `src/main/services/command-service.ts` (`sendVoice(text, engine, costUsd)`; `ignore` from voice: no log row, no reply), `src/main/services/command-executor.ts` (`stop_listening` → `voiceMode.turnOff('user')`), `src/main/i18n.ts` (load the `voice` namespace in main), `src/shared/voice-ipc.ts`
- Test: `tests/unit/voice-session.test.ts`, `tests/graph/command-voice.test.ts`, `tests/unit/command-service.test.ts` (extend)

**Interfaces:**
- `VoiceSession` (main) owns the loop: on Voice mode on → `ensure` models (Task 4) → `voice:start` (Task 2) → if not ready, event `voice:status { phase: 'preparing', missing }`; worker `voice:transcript` → `commandService.sendVoice(...)` unless Voice mode went off since; reply → `speakReply(reply, language)`; Voice mode off → `voice:stop`, stop playback.
- Phases (event `'voice:status'`, shown by the bar in Task 7): `{ phase: 'off' | 'preparing' | 'listening' | 'hearing' | 'thinking' | 'speaking'; cloud: boolean; missing: VoiceModelId[]; heard: string | null }`. `heard` is the **redacted** text (placeholders), like the panel history.
- `speakReply`: text = main's `t()` of the reply in the interface language; placeholders `{{…}}` become the `voice:speech.savedDetail` word unless `read_personal_details` (values are never in replies anyway); `voice_replies` false, or null with `app.isAccessibilitySupportEnabled()` → no speech. Plan from `ttsPlan`; `local`/`openrouter` → worker `voice:speak` → event `'voice:play' { samples: Float32Array; sampleRate; id }` to the main window; `system` → event `'voice:speakSystem' { text; lang: string; rate; id }` (renderer `speechSynthesis`, BCP-47 from `intlLocale`). While speaking: `voice:mute { muted: true }` and `voice:heard { text }`; renderer reports `'voice:played' { id }` (IPC in) → unmute.
- Barge-in: the bar's Stop button, `Escape` in the app, or a short utterance whose fast-path match is `stop` while speaking. Mic stays open but muted for commands while speaking; the worker still runs VAD on muted audio only for a keyword check: a muted segment ≤ 1.5 s is transcribed and passed to main as `voice:transcript { …, duringSpeech: true }`; main stops playback if the fast path says `stop`/`cancel` and drops everything else.
- `playback.ts` (renderer): `play(samples, sampleRate, onEnd) → { stop() }` with a 16-bit-safe `AudioBuffer`; `speakSystem(text, lang, rate, onEnd) → { stop() }`.

- [ ] **Step 1: Write failing tests**: graph test: input `{ inputKind: 'voice', text: 'pause the queue', … }` runs fast path to `pause_queue` and the checkpoint holds no field named `audio`/`samples`; command-service: `sendVoice` logs `input_kind 'voice'` and `stt_engine 'local'`; an `ignore` command from voice leaves no `command_log` row and no reply; voice-session with fakes: transcript after `turnOff` → no `sendVoice`; reply with `voice_replies: null` and screen reader on → no `voice:speak`; with `read_personal_details: false`, text holding `{{phone.primary}}` speaks the "saved detail" word; while speaking a `duringSpeech` "stop" stops playback and starts no command, a `duringSpeech` "pause the queue" is dropped; `stop_listening` turns Voice mode off with reason `user`.
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement.** **Step 4: Run** → PASS (`pnpm test && pnpm test:graph`); lint, typecheck.
- [ ] **Step 5: Commit** `feat(voice): spoken requests run the command graph and Alex answers aloud`.

### Task 7: Voice mode button, listening bar, captions, sounds and first-time notice (renderer)

**Files:**
- Create: `src/renderer/src/features/voice/listening-bar.tsx`, `src/renderer/src/features/voice/voice-notice.tsx`, `src/renderer/src/features/voice/sounds.ts`, `src/renderer/src/features/voice/level-meter.tsx`, `src/renderer/src/features/voice/use-voice-status.ts`
- Modify: `src/renderer/src/features/voice/voice-mode-button.tsx`, the app shell (bar under the top bar), `src/renderer/src/locales/*/voice.json` (18), `scripts/i18n/sources.json` via `--record`
- Test: `tests/unit/voice-button.test.tsx` (if the repo has component tests; else E2E only), `tests/e2e/voice-mode.spec.ts`

**Interfaces / copy (English, keys in `voice`):**
- Button: `mode.button.off` "Voice mode: Off" (crossed-out mic icon), `mode.button.on` "Voice mode: On" (mic icon, filled high-contrast pill, `level-meter` live; static icon under reduced motion); `aria-pressed`; min `2.75rem` square; tooltip `mode.button.shortcut` "Shortcut: {shortcut}" (accelerator shown with the OS's key names). Renders nothing unless `useVoiceUiShown()`.
- Bar (every screen, under the top bar, while on): `bar.listening` "Alex is listening. Say \"Stop listening\" or click to turn off.", state words `bar.state.listening` "Listening", `.hearing` "Hearing you", `.thinking` "Thinking", `.speaking` "Speaking", `.preparing` "Getting speech ready…" with model progress (`Intl.NumberFormat` percent), `bar.cloud` "Cloud speech", `bar.heard` "Alex heard: {text}", `bar.turnOff` "Turn off", `bar.stopSpeaking` "Stop speaking". Mic problems: `bar.problem.denied` (per OS: macOS "Allow Alex in System Settings → Privacy & Security → Microphone.", Windows "Allow microphone access in Settings → Privacy & security → Microphone.", Linux "Check that a microphone is connected and allowed in your sound settings."), `bar.problem.noDevice`.
- Announcements: assertive live region "Voice mode on. Alex is listening." / "Voice mode off." (+ reason: `off.idle` "Voice mode turned off after {minutes} minutes of silence.", `off.sleep`, `off.lock`, `off.micLost`); state changes in a polite region.
- `sounds.ts`: `playCue('on' | 'off')`: two short soft tones synthesized with an `OscillatorNode` (≤ 200 ms, gain ≤ 0.15), only with `voice_sounds`. No audio files.
- First-time notice (native `<dialog>` via `components/confirm-dialog.tsx`), shown on the first turn-on attempt while `voice_notice_seen` is false, before the mic opens: what Alex hears, that audio isn't saved, where speech is processed (local or OpenRouter, from `stt_engine`), how to turn it off; buttons "Turn on Voice mode" and "Not now". Only "Turn on Voice mode" sets `voice_notice_seen` and turns it on.
- Everything works in RTL (button at the logical end of the bar, logical CSS only).

- [ ] **Step 1: Write failing E2E** `voice-mode.spec.ts` (`ALEX_VOICE_UI=1`, fake audio): the button shows "Voice mode: Off", `aria-pressed="false"`; first click opens the notice; "Not now" leaves it off with no live track; "Turn on Voice mode" → button "Voice mode: On", bar visible on Jobs, Resumes and Settings, live region says "Voice mode on. Alex is listening."; after the fake file plays, the bar shows "Alex heard: pause the queue" (case-folded match) and the queue is paused (Jobs screen shows paused); clicking "Turn off" → "Voice mode off." and 0 live tracks; axe passes with the bar shown in light, dark and pseudo-RTL; without `ALEX_VOICE_UI` there is no button and no bar.
- [ ] **Step 2: Run** `pnpm build && npx playwright test tests/e2e/voice-mode.spec.ts` → FAIL. **Step 3: Implement** + translations (17 by hand with the glossary; Alex never gendered; then `pnpm i18n:translate --record`). **Step 4: Run** → PASS; `pnpm i18n:check` 0 errors; lint, typecheck.
- [ ] **Step 5: Commit** `feat(voice): Voice mode button, listening bar, captions and notice`.

### Task 8: Floating pill, tray icon, window title, shortcuts, hold-to-talk and auto-off

**Files:**
- Create: `src/main/voice/pill-window.ts`, `src/renderer/pill.html`, `src/renderer/src/pill/main.tsx`, `src/preload/pill.ts`, `src/main/voice/auto-off.ts`, `src/main/voice/shortcuts.ts`
- Modify: `src/main/tray.ts`, `scripts/icons.mjs` (+ `build/resources/tray-listening*.png`), `electron.vite.config.ts` (pill entry and preload), `src/main/window.ts` (title), `src/main/menu.ts` (accelerator), `src/main/index.ts`
- Test: `tests/unit/auto-off.test.ts`, `tests/unit/voice-shortcuts.test.ts`, `tests/unit/tray.test.ts` (extend), `tests/unit/icons.test.ts` (extend staleness), `tests/e2e/voice-indicators.spec.ts`

**Interfaces:**
- Pill: a `BrowserWindow` `{ alwaysOnTop: true (level 'floating' on macOS, 'screen-saver' avoided), focusable: false, skipTaskbar: true, frame: false, resizable: false, movable: true, width/height from rem at the current font scale }` with the same security settings as the main window (`contextIsolation`, `sandbox`, CSP, deny `window.open`, guarded navigation) and its own preload exposing only `pill.onStatus(cb)` and `pill.turnOff()`. Channels: `'pill:status'` (event, main → pill only) and `'pill:turnOff'` (accepted only from the pill's webContents; calls `voiceMode.set(false, 'user')`). Shown exactly while Voice mode is on; can't be closed or hidden by itself (no close button; `close` event prevented while on). Position remembered in memory for the session.
- Tray: while Voice mode is on, a tray/menu bar icon shows on **every OS** (macOS too, only while on) with the listening icon and menu item `menu:tray.voiceOff` "Turn off Voice mode"; when off, macOS removes it and Windows/Linux return to the normal tray (or none, as today). Window title gets " (listening)" (`menu:window.listening`, ICU `{title} (listening)`).
- `auto-off.ts`: `createAutoOff({ voiceMode, powerMonitor, now, setTimer, idleMinutes: () => number | null })`: `suspend` → `turnOff('sleep')`; `lock-screen` → `'lock'`; `voice:activity { speaking: true }` resets the idle timer; no speech for `idleMinutes` → `'idle'`; app `before-quit` → `'quit'`; never calls `set(true, …)` (grep-able test: the module doesn't reference `set(`).
- `shortcuts.ts`: `voice_shortcut` as the app menu accelerator (works while Alex is focused); with `global_shortcut_enabled`, also `globalShortcut.register` (works while Chrome has focus); re-registers on setting change; an invalid or taken accelerator → setting change refused with `shortcut_taken`. Toggle = user action (`set(!on, 'user')`, after the first-time notice rules of Task 7: if the notice wasn't seen, the shortcut focuses Alex and opens the notice instead of turning on).
- Hold-to-talk (`listen_mode: 'hold_to_talk'`): inside Voice mode, frames are relayed only while `ptt_shortcut` is held in Alex's window (renderer keydown/keyup, ignoring auto-repeat and text fields) or the bar's "Hold to talk" button is pressed (pointer down/up, also Space/Enter on it). Main tracks `'voice:ptt' { held: boolean }` from the main window; the relay (Task 5) drops frames unless held. Indicators stay on the whole time Voice mode is on.
- `voice_start_on`: main turns Voice mode on at start only through the same user path the setting stands for (`set(true, 'user')` is called once at start when `voice_start_on` is true and the notice was seen); document that this is the user's own setting (V-6).

- [ ] **Step 1: Write failing tests**: auto-off with fake timers (idle 5 min → off with `idle` at 5:00, speech at 4:59 resets; `null` → never; suspend → `sleep`; lock → `lock`; never turns on); shortcuts (register/unregister on toggle of `global_shortcut_enabled`, refused when `globalShortcut.register` returns false); tray template while on contains "Turn off Voice mode"; icons test covers the listening icons. E2E `voice-indicators.spec.ts`: turning on shows the pill window (a second window with title from `voice:pill.title`), the tray (via a test hook listing tray state), window title ends with "(listening)"; the pill's "Turn off" turns Voice mode off and the pill hides; the shortcut toggles; axe on the pill page in light, dark, RTL.
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement** (+ `pnpm icons`, translations in 18). **Step 4: Run** → PASS; `pnpm i18n:check`; lint, typecheck.
- [ ] **Step 5: Commit** `feat(voice): floating pill, tray icon, shortcuts, hold to talk and auto-off`.

### Task 9: Settings → Voice

**Files:**
- Create: `src/renderer/src/features/voice/voice-settings.tsx`, `src/renderer/src/features/voice/mic-test.tsx`, `src/renderer/src/features/voice/voice-models-list.tsx`
- Modify: the Settings screen's section list (section shown only with `useVoiceUiShown()`), `src/main/services/model-catalog.ts` (OpenRouter models with `output_modalities=transcription` and `speech`, live per-minute and per-character prices), `voice.json` ×18
- Test: `tests/e2e/voice-settings.spec.ts`, `tests/unit/model-catalog.test.ts` (extend)

**Contents (spec section 11):** Voice mode on/off (same as the button); "Start Alex with Voice mode on"; idle timeout (5, 15, 30, 60 minutes, Never; `Intl` durations); "Only respond when I say 'Alex' first"; on/off sounds; Voice mode shortcut (recorder field, shows conflicts); global shortcut opt-in; hands-free or hold-to-talk (+ its key); microphone picker (`enumerateDevices`, labels only after permission) with level meter and "Test microphone" (opens the mic for 5 s only while this button is active, shows level, transcribes nothing); speech recognition: "On this computer (private, free)" or "OpenRouter (cloud)" with model picker and live price per minute (from `/models`, never constants), language (auto = interface language); Alex's voice: on/off (default off with a screen reader, says so), engine (this computer / system voices / OpenRouter), voice picker labelled "Voice 1, Voice 2…" with a Preview button, speed; privacy: "Don't read personal details aloud" (on); downloaded voice models: list with language, size (`Intl` bytes), state, progress, Delete, "Pause downloads", "Remove downloaded voice models" (keeps the bundled English). Choosing OpenRouter for speech recognition shows the cloud notice first (what is sent: everything the mic hears while Voice mode is on, after voice detection) and needs a confirm.

- [ ] **Step 1: Write failing E2E** `voice-settings.spec.ts`: section hidden without `ALEX_VOICE_UI`; with it, each control saves its setting (read back through `settings:get`); voice picker shows "Voice 1" and no gendered word (assert against a list: male, female, man, woman); OpenRouter STT needs the confirm; "Remove downloaded voice models" with a stand-in download present leaves only bundled models; axe in light, dark, RTL; 200% text at the smallest window doesn't overflow (use `languages.spec.ts`' helper).
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement** + translations. **Step 4: Run** → PASS; `pnpm i18n:check`; lint, typecheck, unit.
- [ ] **Step 5: Commit** `feat(voice): Voice settings`.

### Task 10: Close-out

**Files:** `CLAUDE.md` (Status: V2 done with sub-bullets: engine pin and why, models and sizes, hidden gate, what's still to check by hand), `docs/accessibility-checklist.md` (Voice mode rows), `tests/e2e/voice-network.spec.ts`

- [ ] **Step 1: Write E2E** `voice-network.spec.ts`: with Voice mode on, local engines, bundled models only, speaking the fixture makes **no** network request (Electron `session.webRequest` log plus the worker's `fetchOnlyFrom` counter under `ALEX_TEST_HOOKS=1`) other than 127.0.0.1 stand-ins.
- [ ] **Step 2: Run** the full suite: `pnpm lint && pnpm typecheck && pnpm test && pnpm test:graph && pnpm i18n:check && pnpm build && pnpm test:e2e` → all pass; `pnpm package` (mac) and `pnpm size:check` → under 1.9 GB.
- [ ] **Step 3: Update `CLAUDE.md`** Status and Notes (`enableExternalBuffer: false`; sherpa-onnx stays on 1.x until 2.x has a phonemizer path). Still to check by hand: the default voice per language by listening (genderless), real microphones on Windows and Linux, the OS mic indicator going off, the pill over a real Chrome, a signed Mac build with the audio entitlement.
- [ ] **Step 4: Commit** `docs: voice V2 status`.
