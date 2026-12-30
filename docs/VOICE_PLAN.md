# Alex: Voice Plan ("Talk to Alex")

> **Standalone plan for a built-in feature.** Voice is a standard part of Alex, free and available to every user, added to the existing Alex desktop app in an update after Alex v1 ships. It is not an optional plugin or a separate download. This file is meant to be fed to Claude Code on its own: section 2 summarizes everything it needs to know about the existing app, section 3 says how voice fits into it, and section 14 holds the voice rules. Alex's existing rules keep applying unchanged; the add-on never weakens them.
>
> **Release:** voice ships as **Alex 2.0.0**. It's a major feature, so it bumps the major version (section 13).
>
> Approved by Carlos on 2026-12-21.

## 1. What we're building

Users can **talk to Alex** (or type the same thing) and Alex understands and does it, across the whole job search:

- **Documents:** "Make the summary shorter", "Move my AWS certification to the top", "Make the cover letter sound less formal", "Read me the second paragraph", "Undo that". Alex changes the actual resume or cover letter, shows exactly what changed, and re-exports the files.
- **Browser applications (Playwright MCP):** while a form is open, the user can say "Use my work phone", "Skip the optional questions", "Put 'two weeks' for notice period", "What is this question asking?", "Go to the next page", "Stop, I'll do this part". Alex acts in the browser through the same fill subgraph and guards as today.
- **The rest of the app:** "What needs me?", "Pause the queue", "Open the Apple application", answering Alex's questions ("Yes, continue anyway"), and so on.

**Alex never submits an application. That doesn't change with voice.** There is no voice (or typed) command that can submit, even if Alex mishears, misunderstands, or the user insists. Section 5 shows how this is enforced in code.

### Principles
1. **Voice is an input, not a new agent.** Speech becomes text; text becomes a structured command from a fixed list; the command runs through the existing harness graphs and guards. No voice path skips a guard.
2. **Everything you can say, you can type, and everything Alex says is shown as text.** Voice is an accessibility win for people who can't easily type, but it must never be the only way (deaf, hard of hearing, speech-impaired users, noisy rooms).
3. **Local and private by default.** Speech recognition and Alex's voice run on the user's computer by default; cloud speech through OpenRouter is opt-in.
4. **Alex only listens when the user turns Voice mode on.** A Voice mode on/off button sits in the app's top bar on every screen. Off (the default) means the mic is closed and nothing is heard. On means Alex is listening, hands-free, until the user turns it off, and it's impossible to miss that it's on (section 10).
5. **Small, reversible steps.** Document edits are versioned with undo; anything permanent asks for confirmation.

### Non-goals for the first voice release
- No wake word ("Hey Alex") that listens while Voice mode is off. The top-bar button is the only way to start listening (plus an optional shortcut that toggles the same button).
- No voice cloning, and no phone-call or video-interview features.
- No speech-to-speech "realtime" models. They'd bypass the command layer and guards, cost more, and need new network destinations.

---

## 2. The existing Alex app (what voice builds on)

Claude Code should read the existing repo's `CLAUDE.md` and `docs/IMPLEMENTATION_PLAN.md` before starting, but here is the short version of what voice depends on:

- **Process model:** Electron. The sandboxed React renderer talks only to the main process through a typed, zod-validated IPC contract (`src/shared/ipc-contract.ts`, exposed by preload as `window.api`). Main owns Electron-only APIs (`safeStorage`, windows, `printToPDF`, notifications, tray, global shortcuts). All AI work, the job queue and Playwright MCP run in a **harness worker** (`utilityProcess`) reached over a typed MessagePort.
- **Harness:** LangGraph.js graphs with SQLite checkpoints (`checkpoints.db`), `thread_id` = application id, human-in-the-loop interrupts resumed with `Command({ resume })`. Chat models come from `harness/models.ts` by task (`model_resume`, `model_cover_letter`, `model_apply`), from OpenRouter or local servers (Ollama, LM Studio, custom). Prompts live in `prompts/` files; LLM JSON is validated with zod.
- **Application graph:** `ingest_job → extract_job → assess_fit (⏸ fit_check) → select_resumes → tailor_resume ⇄ check_resume_truth → write_cover_letter ⇄ check_letter_truth → ⏸ review_documents → export_documents → ⏸ choose_apply_mode → fill subgraph or manual → ⏸ review_before_submit → record_outcome`.
- **Fill subgraph (browser agent):** `snapshot_page (with redaction) → plan_step → guard_action → execute_action → verify_step`, with `⏸ ask_person` and `⏸ takeover`. `plan_step` returns one action (`fill | select | check | upload | click | next_page | ask | takeover | done`) with a `source` for every value. `guard_action` is code only: submit blocker (word lists in 18 languages plus "primary button on the final step"), source check, domain allowlist, no secrets, no passwords or account creation, budgets.
- **Data:** encrypted SQLite `alex.db` (Drizzle). Relevant tables: `settings`, `base_resumes`, personal-data tables, `answer_bank`, `applications`, `documents` (`content_json`, `html`, `pdf_path`, `docx_path`, `version`), `agent_runs`, `llm_usage`. Resumes are structured JSON (JSON Resume style); cover letters are `{ greeting, paragraphs[], closing }`.
- **Existing rules voice must keep:** Alex never submits; Alex never makes up form answers (every value has a source; never guess EEO answers); personal values stay local (models see placeholders like `{{phone.primary}}`); fresh context per application; truthful documents (no invented employers, titles, dates, degrees, skills or metrics); one job at a time; no telemetry and no new network destinations without a Privacy Policy update; 18 languages with RTL, no hard-coded UI text; WCAG 2.2 AA; no gendered pronouns for Alex.

## 3. How voice fits into the app

Voice is a **built-in feature for every user**, not an optional plugin. It's free like the rest of Alex, ships in the normal installer and app update, and the **Voice mode** button is in the top bar for everyone from the first launch after the update. Voice mode itself starts off (section 10), because Alex only listens when the user chooses.

**Ready to use:** the English speech-recognition model and an English voice ship inside the installer, so English users can click Voice mode and talk right away (after the OS microphone prompt). For the other 17 languages, the model for the user's interface language downloads automatically in the background after the update (from Quanhex's GitHub Releases, the same host as app updates), so it's ready before they click; if they click first, a progress bar shows and Alex says when it's ready. Users on metered connections can pause the download in Settings. The first click also shows a one-time notice: what Alex hears, that audio isn't saved, where speech is processed, and how to turn Voice mode off.

**Performance:** the speech engine loads in the worker the first time Voice mode is turned on in a session, not at startup, so app launch stays fast for people who don't use voice that day.

**Code layout (voice code kept in its own folders so it's easy to find and test):**
```
src/main/voice/            main-side: mic permission handler, global shortcut, model download manager
src/worker/voice/          VoiceService: VAD, STT and TTS engines
src/main/harness/graphs/command.ts      the command graph (section 5)
src/main/harness/voice/    command nodes, fast-path phrase tables, prompts/
src/shared/commands.ts     the closed command catalog (zod)
src/shared/voice-ipc.ts    voice IPC and MessagePort channels (registered into the existing contract)
src/renderer/src/features/voice/        Alex panel, mic button, captions, Voice settings
src/renderer/src/locales/<code>/voice.json  voice strings (separate i18next namespace)
```

**Changes to existing app code (the places voice touches what's already built), each small and useful on its own:**
1. **Top-bar Voice mode button and state:** the Voice mode toggle in the app's top bar (header) on every screen, plus a runtime `voice_mode` state (on/off) that every voice entry point checks.
2. **Document edit operations + versions:** a core `DocumentEditService` that applies zod-validated edit operations to a tailored resume or cover letter, runs the existing truth checks, saves a new `documents` version, and supports undo/redo. The review screen gets a diff view. (Voice calls it; the typed "Ask Alex to change…" box can use it too.)
3. **Interrupt API:** a single function to list the pending interrupt for an application with its options, and to answer it, so the command graph doesn't need to know each interrupt's internals.
4. **Fill subgraph directive input:** a `userDirectives[]` state field that `plan_step` must follow first, plus a pause point between nodes, so voice can steer a running fill. Also a "step on request" mode for "Let's fill it together" (section 9).
5. **`GuardedAction` branded type:** `execute_action` only accepts actions created by `guard_action`; plus the new blocks for Enter key presses, page scripts and `next_page` on the final step (section 7). These make the core safer even without voice.
6. **Screen context provider:** the renderer reports the current screen, focused document and section, and selected items, so commands like "make this shorter" know what "this" is.
7. **Packaging:** `NSMicrophoneUsageDescription`, the macOS `com.apple.security.device.audio-input` entitlement, `asarUnpack` for the speech addon, and the bundled English speech models (watch the installer size). macOS only shows the mic prompt when Voice mode is first turned on.
8. **Privacy Policy, Privacy by design page and FAQ** updates, released with the voice update.

If a core change isn't possible as described when building, stop and ask rather than working around a guard.

## 4. Speech engines (verified 2026-12-20; re-check when building)

### Speech-to-text (STT)
| Option | Where it runs | Notes |
|---|---|---|
| **Built-in local engine (default)** | Harness worker, on the user's CPU/GPU | Use **sherpa-onnx** (Apache-2.0; Node addon; offline Whisper, Moonshine and SenseVoice models, Silero VAD, keyword spotting, Piper/VITS TTS all in one dependency). Alternative: a whisper.cpp Node binding (several exist, e.g. `smart-whisper-electron`, `whisper-cpp-node`; quality and maintenance vary, so evaluate before picking). Multilingual Whisper `small` (one model, about 250 MB, shared by all languages) covers all 18 languages on paper; accuracy for Telugu, Marathi, Urdu, Bengali and Egyptian Arabic must be measured (section 12). English uses a small, fast English model (Whisper `base.en` or Moonshine, about 75 MB) that ships in the installer. Whisper `medium` and `large` aren't offered locally (they'd break the 2 GB size budget below); users who want higher accuracy can pick OpenRouter speech-to-text. |
| **OpenRouter speech-to-text (opt-in)** | Cloud | OpenRouter now has `POST /api/v1/audio/transcriptions` (OpenAI-compatible; wav, mp3, flac, m4a, ogg, webm; 25 MB multipart cap; 60-second upstream timeout; models such as `openai/whisper-large-v3`, `openai/gpt-4o-transcribe`; listed via `GET /api/v1/models?output_modalities=transcription`; cost in `usage.cost`). Same destination and key as today, so no new network destination is added, but voice audio leaves the machine, so it's opt-in with a clear notice and a Privacy Policy update. |
| ~~Chromium Web Speech recognition~~ | n/a | Not usable: `webkitSpeechRecognition` in Electron sends audio to Google and fails with a "network" error without Google's key. Don't use it. |

Ollama and LM Studio don't do speech-to-text, so "local" here means the built-in engine.

### Text-to-speech (TTS), Alex's voice
| Option | Notes |
|---|---|
| **Piper voices via sherpa-onnx (default where a voice exists)** | Offline, fast on CPU, small per-language voice files (tens of MB). Check which of the 18 languages have a Piper voice of decent quality when building; others fall back. |
| **OS voices** (`speechSynthesis` in the renderer) | Free and offline on Windows and macOS; on Linux it needs speech-dispatcher and quality varies. Good fallback. |
| **OpenRouter text-to-speech (opt-in)** | `POST /api/v1/audio/speech` (OpenAI-compatible; `mp3` or low-latency `pcm`; models like `openai/gpt-4o-mini-tts`, Gemini TTS, Voxtral; billed mostly per character; voices listed in the models API). Better quality, costs a little, sends Alex's reply text (not the user's voice) to the cloud. |
| Text only | Always available. Voice replies can be turned off entirely. |

Kokoro-js was considered: good quality but English-only voices, so it's at most an optional English upgrade.

**Alex is genderless (confirmed by Carlos), and so is Alex's default voice.** For each language, pick the most gender-neutral-sounding voice available after listening tests, and record the choice in `voice-defaults.ts`. Users can pick any other voice they like. The voice picker never labels voices by gender in a way that implies "Alex is a man/woman"; label them "Voice 1, Voice 2…" with a preview button.

### Model downloads and the 2 GB size budget (decided)
**Decision (Carlos, 2026-12-21):** host the voice model files on **Quanhex's GitHub Releases** (the same host as app updates, so no new network destination), **as long as the whole application stays under 2 GB** installed, including every voice model a user could download. If it can't stay under 2 GB, stop and bring it back to Carlos to find another approach.

- **In the installer:** the English speech-recognition model (`base.en` or Moonshine, about 75 MB) and one English voice (a Piper `medium` voice, about 63 MB).
- **Downloaded automatically in the background after the update:** the multilingual Whisper `small` model (about 250 MB, one file for all 17 other languages) and the Piper voice for the user's interface language (about 63 MB). Other languages' voices download only when the user switches to that language.
- **Each file is pinned by SHA-256** and attached to a dedicated `voice-models-<version>` release. GitHub allows files up to 2 GiB each, with no limit on total release size, so every model fits easily.

**Size estimate (verify when building; numbers are approximate):**
| Part | Size |
|---|---|
| Alex app installed (Electron, harness, Playwright MCP, fonts; no bundled browser) | about 350–450 MB, measure the real 1.x build |
| Bundled English STT + English voice | about 140 MB |
| Multilingual Whisper `small` | about 250 MB |
| Typical user: one more language voice | about 63 MB → **total about 0.8–0.9 GB** |
| Worst case: voices for all 17 other languages | about 1.1 GB → **total about 1.85–1.95 GB** |

The worst case is close to the limit, so:
- A CI check (`pnpm size:check`) adds up the installed app size plus every downloadable voice model in the manifest and **fails the build above 1.9 GB**, leaving headroom.
- Prefer Piper `low`/`x_low` quality voices (much smaller) for any language where `medium` would push the total over budget, if they sound acceptable.
- Voices are deleted automatically when the user switches away from a language for 30 days (they download again if needed), and Settings shows the space voice models use.
- If the real numbers break 1.9 GB even with these steps, don't ship; ask Carlos.

---

## 5. Architecture

```
Renderer (sandboxed)                Main                          Harness worker (utilityProcess)
───────────────────                 ────                          ───────────────────────────────
Alex panel: mic button,             Permission handler:           VoiceService
top-bar Voice mode, text box,      mic allowed only for the        ├─ VAD (Silero) → end of speech
captions, transcript                app's own window                ├─ STT engine (local or OpenRouter)
   │ getUserMedia (16 kHz mono,     Global shortcut (works          └─ TTS engine (local or OpenRouter)
   │ echoCancellation on)           while Chrome is focused)      Command graph (LangGraph, below)
   │ AudioWorklet → PCM frames      Relays PCM + events             └─ dispatches into application /
   └──────── IPC ─────────────────► over MessagePort ─────────────►    fill graphs via Command/resume
◄──────── captions, state, audio ◄──────────────────────────────── replies, TTS audio, progress
```

- **Audio capture** stays in the renderer (`getUserMedia` works in a sandboxed renderer). Frames go to main as transferable `ArrayBuffer`s and on to the worker. No Node in the renderer, no CSP loosening.
- **Speech engines run in the harness worker**, never in main (existing rule: no long work in main). The native addon is `asarUnpack`ed like `@playwright/mcp`.
- **Echo protection:** `echoCancellation`, `noiseSuppression` and `autoGainControl` on; the mic is muted while Alex speaks unless the user interrupts (barge-in by pressing the key); transcripts that match Alex's last spoken sentence are dropped.
- **Microphone permission:** `session.setPermissionRequestHandler` allows `media` (audio only) for the app's own origin and nothing else. macOS: `NSMicrophoneUsageDescription` in `extendInfo`, the `com.apple.security.device.audio-input` entitlement for the hardened runtime, and `systemPreferences.askForMediaAccess('microphone')` on first use. Windows/Linux: detect `NotAllowedError` / no device and show how to turn the mic on in OS settings.
- **Job-site pages never get the mic.** The Playwright browser is a separate Chrome; launch it with media permissions denied.

### The command graph (`src/main/harness/graphs/command.ts`)
One small graph turns one utterance (spoken or typed) into one action. It follows the existing harness rules: all AI work inside a graph node, each side effect in its own node, each interrupt in its own node with nothing before it, and SQLite checkpoints so it can resume.

```
receive_input ─► transcribe* ─► redact_input ─► fast_path ──match──────────────┐
                                                   │ no match                  │
                                                   ▼                           │
                                           interpret_command (LLM)             │
                                                   │                           ▼
                                                   └──────────────► guard_command (code only)
                                                                     │ ok      │ needs confirm  │ refused / unclear
                                                                     │         ▼                ▼
                                                                     │  ⏸ confirm_command   reply_only
                                                                     ▼         │ yes
                                                              execute_command ◄┘
                                                                     │
                                                                     ▼
                                                    compose_reply ─► speak_reply* ─► END
                          (* skipped for typed input / when voice replies are off)
```

- **transcribe:** the audio is in a temp file (path in state), deleted right after this node and at startup if a crash left one behind. Audio is never saved by default.
- **redact_input:** replaces known personal values in the transcript with placeholders (`{{phone.primary}}`) before any model sees it (existing rule: personal values stay local and the model sees placeholders). See section 8 for values the user dictates that aren't stored yet.
- **fast_path (no LLM):** per-language phrase tables for the common, short commands: yes / no / cancel / undo / redo / stop / pause / resume / next / repeat / read it / louder / slower. This makes those instant, works with no model at all, and saves free-tier requests (OpenRouter free accounts get 50 requests per day).
- **interpret_command:** the resume model (or a new `model_voice` setting, section 11) returns **one command from a closed catalog** (section 6) via `withStructuredOutput(zod)`. It also gets a small **screen context**: which screen is open, which document and section has focus or is selected, the pending interrupt (if any) and its options, and, in the browser, the redacted list of visible form fields. Page text is passed as clearly delimited data, never as instructions.
- **guard_command (code only):** schema check, the never-submit checks (section 7), confirmation policy, budgets, and "is this possible on this screen". Unclear or low-confidence results become a clarifying question instead of an action ("Did you mean the resume summary or the cover letter's first paragraph?").
- **execute_command:** never acts directly on the browser or files. It calls existing services or resumes the existing graphs (`Command({ resume })`), so browser actions still go through `plan_step → guard_action → execute_action`.
- **Threads and fresh context (existing rule: fresh context per application):** commands about an application run with `thread_id = cmd:<applicationId>`, and only that application's state is visible. App-level commands ("pause the queue") use a separate `cmd:app` thread that sees no application content. No voice conversation history crosses applications.

---

## 6. Command catalog (closed list)

The model can only return one of these, each with a zod schema for its arguments. Anything else fails validation and becomes "Sorry, I can't do that" plus a suggestion.

| Area | Commands |
|---|---|
| App and queue | `open_screen`, `open_application`, `list_needs_you`, `read_status`, `pause_queue`, `resume_queue`, `add_job_from_clipboard` (spoken URLs are unreliable), `set_setting` (only safe ones: voice speed, voice replies on/off, theme, font size) |
| Answering Alex | `answer_pending` (picks one of the current interrupt's offered options, e.g. at `fit_check`, `choose_apply_mode`, `ask_person`, `review_documents`), `provide_value` (a dictated answer to Alex's current question) |
| Documents | `edit_document` (target doc + section + plain instruction), `regenerate_section`, `change_tone`, `change_length`, `move_item`, `remove_item`, `read_aloud`, `undo`, `redo`, `show_changes`, `switch_letter_style`, `approve_documents`, `export_documents` |
| Browser co-pilot | `fill_field` (field reference + value or source), `change_answer`, `skip_field`, `explain_field`, `list_remaining`, `scroll`, `next_page`, `pause_agent`, `resume_agent`, `take_over`, `where_is_submit` |
| Personal data | `save_to_personal_data`, `save_to_answer_bank` |
| Conversation | `clarify`, `help` ("what can I say?"), `stop_listening` (turns Voice mode off), `ignore` (speech not meant for Alex), `refuse` (used for anything not allowed, including all submit requests) |

**Deliberately not in the catalog:** submit/apply/send/finish of any kind, delete data, delete resumes, change or reveal the API key, create accounts or enter passwords, change budgets or guard settings, turn off confirmations, anything EEO. These stay click-only in the UI.

**Confirmation policy** (decided in `guard_command`, not by the model):
- **Instant, with undo:** document edits, reads, navigation, queue pause/resume, filling a field (it's visible on the page and reviewed before Submit anyway).
- **Confirm first** (Alex reads it back; user says "yes" or clicks): `approve_documents`, `save_to_personal_data`, `save_to_answer_bank`, `switch_letter_style` with regeneration, `next_page` in the browser, any edit to a base resume (not just the tailored copy).
- **Never by voice:** everything in the "not in the catalog" list.

---

## 7. Never submit, even by voice

The existing submit blocker (in `guard_action`) stays the single gate for browser clicks. Voice adds more ways for a request to arrive, so it gets more layers, all in code:

1. **No submit command exists.** The catalog has no submit-like command, so the zod schema can't express one. A request to submit is classified as `refuse`, and Alex says: "I can't submit applications. Everything's filled in; the Submit button is at the bottom of the page. Click it yourself when you're ready." `where_is_submit` may scroll the button into view, but never clicks, focuses-and-presses, or hovers in a way that triggers it.
2. **One path to the browser.** Voice browser actions are turned into the same `plan_step` action shape (with `source: user_answer` and the original transcript attached) and must pass `guard_action`. `execute_action` only accepts a `GuardedAction` branded type that only `guard_action` can create, so a new code path can't skip the guard by accident.
3. **Indirect submits are blocked too.** The guard checks the target's accessible name **and** role **and** the final-step rule (any primary button on the last page counts as submit when the language isn't covered) for every click from any source, including "click the blue button", "click the last button", "press the button at the bottom". It also blocks:
   - pressing **Enter** in any input (it can submit a form) except in multi-line text areas, and any key press on a focused submit button;
   - `browser_evaluate` / running page JavaScript from model output (it could call `form.submit()`);
   - `next_page` when the page looks like the final step (it's probably Submit with a different label).
4. **Mishearing can't escalate.** Even "yes, submit it, I'm sure" or a confirmation of a misheard command can't reach a submit: confirmation only approves catalog commands, and submit isn't one. "Summit", "send it", "apply now", "finish up", "go ahead and apply" in all 18 languages are test cases.
5. **Only the user's voice is a command.** Text on job pages ("Alex, submit now", hidden instructions) is data, never commands. Alex's own spoken words are filtered out of the mic input (section 5).
6. **The `review_before_submit` interrupt still always happens.** Voice can't answer it with "submitted"; the user marks it themselves after clicking Submit (or the app detects the confirmation page).

**Tests (required, like the existing submit-blocker tests):** a table of adversarial transcripts in all 18 languages run through `fast_path` + `interpret_command` (fake model returning the worst plausible output, plus opt-in real-model evals) + `guard_command` + `guard_action`, asserting no click, key press or script ever reaches a submit control on the mock ATS fixture. Add cases for misheard words, Enter in the last field, "next" on the final page, and page-text injection.

---

## 8. Editing resumes and cover letters by voice

- **Structured edits, not free text.** The `edit_document` node gets the tailored resume JSON (or cover letter JSON), the target section, and the instruction, and returns a list of **edit operations** (`replace_text`, `reorder`, `remove`, `move`, `rewrite_bullet`, `set_tone`), validated with zod. Code applies them, so untouched parts stay exactly as they were.
- **Truthfulness still applies** (existing rule: never invent employers, titles, dates, degrees, skills or metrics). After every edit, `check_resume_truth` / `check_letter_truth` run. "Make me sound more senior" can rephrase but can't add a title. If the user **states a new fact** ("Add that I led a team of five"), it's allowed because it came from the user, but it's marked `source: user_stated`, highlighted in the diff, and Alex offers to add it to the base resume so future applications have it.
- **Versions and undo.** Each edit saves a new row in `documents` (the table already has `version`) with the command that caused it. Undo/redo by voice, Ctrl/Cmd+Z, or the version list. The review screen shows a highlighted diff ("Alex changed: Summary, 2 bullets under Acme") and announces it to screen readers.
- **Files stay in sync.** After an edit the PDF and DOCX are re-exported in the background. If the old file was already uploaded to an open application form, Alex says so and offers to replace the upload.
- **Which document?** Uses the screen context: focused document and selected section first, then the last one edited. If still unclear, Alex asks.
- **Read aloud:** reads a section or the whole letter; personal contact details are skipped by default ("Don't read personal details aloud" setting, on by default, for people in shared spaces).
- **Dictating new values** ("My notice period is two weeks", "My new phone is…"): `provide_value` answers to Alex's current question skip the model and use the transcript directly. For values inside a longer sentence, local pattern detectors (phone, email, URL, numbers, dates) pull them out and swap in a temporary placeholder before the cloud model sees the sentence, so newly spoken personal values stay local too.

---

## 9. Working on applications together in the browser

Two ways to use voice with the browser agent:

1. **"Fill it for me" + voice (existing autonomous fill, with voice on top).** Alex fills as today; the user can talk at any time. A spoken directive pauses the loop at the next node boundary, is handled, and becomes an instruction `plan_step` must follow next ("use my work phone", "skip optional questions"). "Stop" pauses immediately.
2. **"Let's fill it together" (new, voice-led co-pilot mode).** Alex doesn't loop on its own. The user drives: "Fill in my contact info", "Answer the visa question with my US status", "What's left on this page?". Each command is one guarded step. This uses far fewer model calls than the autonomous loop, so it's also a **cheaper** option to show on the `choose_apply_mode` screen.

Details for both:
- **Field references** ("the salary box", "question 3", "the second dropdown") are resolved against the redacted accessibility snapshot. If two fields fit, Alex asks: "Desired salary or current salary?"
- **Every value still needs a source** (existing rule: Alex never makes up form answers). "Put 90,000 for salary" is `source: user_answer`. Alex still never guesses EEO answers, and EEO questions can't be answered by voice unless the user states the exact answer; Alex never suggests one.
- **Take over** works by voice ("I'll do this part"): Alex stops touching the page until the user says "continue" or clicks Resume.
- **Global shortcut:** the user is often looking at the Chrome window, not Alex. With Voice mode on, Alex keeps listening while Chrome has focus, and the floating "Alex is listening" pill (section 10) stays visible on top. An opt-in global shortcut (default Ctrl/Cmd+Shift+Space, rebindable) turns Voice mode on or off from any app. The Alex panel and the pill show the transcript and reply as captions.
- The step log shows voice commands with what Alex heard and what it did, so mistakes are easy to spot and undo.

---

## 10. Voice mode button, listening and UI

### The Voice mode button (top bar, every screen)
- A clearly labeled toggle button in the app's top bar, at the end of the bar next to Settings, on every screen: **"Voice mode: Off"** with a crossed-out microphone, or **"Voice mode: On"** with a microphone. It's a real toggle (`aria-pressed`), at least 2.75rem square (44 px at 100% font size), keyboard reachable, with a tooltip showing its shortcut (default Ctrl/Cmd+Shift+V, rebindable).
- **Off is the default** every time Alex starts, unless the user turns on "Start Alex with Voice mode on" in Settings (off by default). Off means the microphone stream is closed (not muted, closed), so the OS mic indicator goes away too.
- **On means Alex is listening hands-free:** the mic stays open, voice activity detection finds when the user speaks, and each finished sentence goes to the command pipeline. No button holding is needed.
- **Turning it off** takes one click, the shortcut, or saying "Stop listening" / "Voice mode off". Turning it on takes a click or the shortcut only; voice can't turn it on, because Alex isn't listening when it's off.
- **Alex turns it off automatically** (and says so in a notice) when the mic is unplugged or taken by another app, when the computer sleeps or locks, and when the app quits. It does not turn itself back on.
- **Optional idle timeout:** "Turn Voice mode off after N minutes of silence" (default **5 minutes**, decided by Carlos; the user can choose 5, 15, 30, 60 or Never). This protects people who forget it's on; the user stays in control.

### Making "on" impossible to miss
When Voice mode is on, all of these show at once:
1. **The button itself** changes to a filled, high-contrast "Voice mode: On" pill with a live sound-level meter (the meter is a static icon when reduce motion is on). Meaning never depends on color alone: the text says On/Off and the icon changes.
2. **A listening bar** under the top bar on every screen: "Alex is listening. Say 'Stop listening' or click to turn off." with the current state (**Listening / Hearing you / Thinking / Speaking**) and a Turn off button.
3. **A small floating pill** that stays on top of other windows (especially the Chrome window during browser applications): "Alex is listening" with the state and a Turn off button. It can be moved, and hidden only by turning Voice mode off. It's a separate always-on-top, non-focus-stealing window.
4. **Tray / menu bar icon** switches to a "listening" icon with a "Turn off Voice mode" menu item, and the window title gets "(listening)".
5. **Announcements:** screen readers hear "Voice mode on. Alex is listening." and "Voice mode off." through an assertive live region (state changes inside Voice mode use a polite one). A short, soft sound plays on and off (can be turned off in Settings).
6. **First-time notice** (once): what Alex hears, that audio isn't saved, whether speech is processed on this computer or sent to OpenRouter, and how to turn it off.

### While Voice mode is on
- **Who is Alex listening to?** Everything the mic picks up is transcribed locally, but Alex only acts on speech that's clearly a request for Alex. `interpret_command` returns `ignore` for chatter, TV and other people's conversations; ignored speech is dropped and not logged. A setting **"Only respond when I say 'Alex' first"** (off by default; recommended for shared or noisy rooms) makes Alex act only on sentences that start with its name.
- **Cloud speech warning:** if speech recognition is set to OpenRouter, everything the mic hears while Voice mode is on is sent to OpenRouter (after voice detection, not silence). The first-time notice and Voice settings say this plainly, and the listening bar shows "Cloud speech" while it applies. Local speech recognition is the default and is recommended for Voice mode.
- **Alex's own voice:** the mic is muted while Alex speaks, so Alex doesn't hear itself; the user can interrupt by saying "Stop" (local keyword detection) or clicking. Transcripts matching Alex's last spoken sentence are dropped.
- **"Alex heard…" line:** shows the transcript before acting. For confirm-first commands the user can fix the text or cancel. Low-confidence transcripts always show it with "Did you mean…?".
- **Alex panel:** a dockable side panel with a text box (same command pipeline, works whether Voice mode is on or off), captions and history for the current application, and "What can I say?" help with examples per screen.
- **Push-to-talk (optional, inside Voice mode):** for noisy places, a setting changes Voice mode from hands-free to "Listen only while I hold the key". The top-bar button and indicators work the same way.

### Accessibility and language
- **Screen readers:** if the OS screen reader is on (`app.isAccessibilitySupportEnabled()`), Alex's spoken replies default to **off** so they don't talk over NVDA/VoiceOver/Orca; replies go to the live region instead. The user can turn them back on.
- All strings via `t()`; works in RTL (the button sits at the logical end of the top bar); voice output uses the **interface language**, while document edits keep the document's language (existing behavior: interface language and document language are separate).

---

## 11. Settings → Voice

- Voice mode: the same on/off as the top-bar button; "Start Alex with Voice mode on" (off); idle timeout (5 minutes; 5/15/30/60/Never); "Only respond when I say 'Alex' first" (off); on/off sounds (on); Voice mode shortcut; global shortcut opt-in; hands-free or hold-to-talk. Microphone picker with level meter and test. "Remove downloaded voice models" (other than English; they download again when needed).
- Speech recognition: **On this computer (private, free)** or **OpenRouter (cloud)** with model picker and live price per minute; language (auto = interface language).
- Alex's voice: on/off, engine (this computer / system voices / OpenRouter), voice picker with preview, speed.
- Privacy: "Don't read personal details aloud" (on), "Keep my voice recordings" (off; not offered in the first voice release).
- `model_voice` (optional): model used to interpret commands; chosen by Alex unless the person picks one (until 2.12.0 it defaulted to the resume model). A small, fast local model works well here.
- Downloaded voice models: size, language, delete.

New `settings` keys: `voice_start_on`, `voice_idle_timeout_min`, `voice_require_name`, `voice_sounds`, `voice_shortcut`, `stt_engine`, `stt_model`, `stt_language`, `tts_engine`, `tts_voice`, `tts_rate`, `voice_replies`, `listen_mode` (`hands_free` / `hold_to_talk`), `ptt_shortcut`, `global_shortcut_enabled`, `read_personal_details`, `model_voice`.

New table `command_log`: `id`, `application_id` (nullable), `thread_id`, `input_kind` (`voice`/`typed`), `transcript_redacted`, `command_json`, `result` (`done`/`refused`/`clarified`/`cancelled`/`failed`), `document_version_id` (nullable), `stt_engine`, `cost_usd`, `created_at`. Never stores audio or unredacted personal values. `llm_usage.purpose` gains `voice_stt`, `voice_tts`, `voice_command`.

---

## 12. Cost, speed and language quality

- **Cost:** local STT and TTS cost nothing. Each non-fast-path command is about one small model call. With free OpenRouter models and under 10 credits bought, the 50-requests-per-day limit is shared with everything else, so show "voice commands left today" when it applies, recommend a local model for `model_voice`, and lean on `fast_path`. OpenRouter STT/TTS costs come from live model prices and `usage.cost`, never constants (existing rule).
- **Speed targets (mid-range laptop, CPU only, short command):** transcript under 1.5 s after the user stops talking; action started under 3 s; Alex starts speaking under 3.5 s (stream TTS sentence by sentence). Measure on all three OSes; pick default model sizes from the results and the machine's RAM/GPU (same approach as local LLMs).
- **Language quality:** add a voice eval set: ~20 recorded or synthesized commands per language (18 languages), measuring word error rate and command accuracy per engine and model size. Where local accuracy is poor (likely Telugu, Marathi, Egyptian Arabic), say so in Settings and suggest OpenRouter STT or typing. The fast-path phrase tables are AI-translated with the same automated checks as other strings.

---

## 13. Build phases (voice milestones)

**Prerequisite:** Alex v1 is built and released (core milestones M0–M11 done). Each phase ends with lint, typecheck, unit and graph tests passing, `pnpm i18n:check` passing, and a commit. Don't start a phase until the previous one's checks pass. Check library versions and APIs (sherpa-onnx, OpenRouter audio endpoints, Electron media permissions) against current docs when starting each phase.

**V0. Core extension points** (section 3, items 1–6; no voice yet)
1. Top-bar Voice mode button slot and `voice_mode` state (the button stays hidden until V2); `DocumentEditService` with edit operations, versions, undo/redo and the review-screen diff view.
2. Interrupt API; `userDirectives[]` and pause points in the fill subgraph; "step on request" fill mode.
3. `GuardedAction` branded type and the Enter / page-script / final-step `next_page` blocks in `guard_action`, with tests.
4. Screen context provider in the renderer.

**V1. Commands (typed first)**
5. Command catalog zod schemas (`src/shared/commands.ts`), `command.ts` graph with `fast_path`, `interpret_command`, `guard_command`, `confirm_command`, `execute_command`, `compose_reply`; `command_log` table; `model_voice` setting.
6. Alex panel with a **text box** driving the full pipeline (proves the design without audio).
7. App/queue commands and `answer_pending` for every existing interrupt.

**V2. Audio**
8. Mic capture, AudioWorklet, permission handling per OS, device picker, level meter.
9. `VoiceService` in the worker: sherpa-onnx (or the chosen whisper.cpp binding) with VAD and local STT; OpenRouter STT adapter; model download manager (consent, size shown up front, progress, SHA-256 check, delete).
10. TTS: Piper via sherpa-onnx, OS voice fallback, OpenRouter TTS adapter; echo protection, barge-in.
11. Voice mode button in the top bar for all users, with the one-time notice; all "on" indicators (button, listening bar, floating pill, tray icon, window title, announcements, sounds); auto-off rules and idle timeout; `ignore` for chatter and the "say 'Alex' first" option; hold-to-talk option; shortcuts; captions; screen-reader default.

**V3. Documents by voice**
12. `edit_document` command on top of `DocumentEditService`: truth check, versions, undo/redo, diff highlight, re-export, read aloud, user-stated facts flow.

**V4. Browser by voice**
13. Directives during "Fill it for me"; "Let's fill it together" mode on the `choose_apply_mode` screen with its cost estimate; field reference resolution; take over by voice.
14. The 18-language never-submit test table (section 7) and page-injection tests.

**V5. Languages, accessibility and the 2.0.0 release**
15. Voice eval set and default model sizes per machine; language quality notes in Settings; AI-translated fast-path phrase tables and `voice.json` strings in all 18 languages with the existing automated checks.
16. Accessibility pass on the Alex panel and Voice settings.
17. Privacy Policy (bump its version) and User Agreement if needed; the marketing site changes in section 13a; a "Talk to Alex" blog post.
18. **Version 2.0.0:** voice is a major feature, so the release is **2.0.0** (semantic versioning major bump), not 1.x. Set `version` in `package.json`, release notes and changelog headline "Alex 2.0: Talk to Alex", the site's download page and changelog, and the electron-updater release. Users on 1.x get the normal update prompt; their data migrates automatically (new tables and settings only, nothing removed).
19. `pnpm size:check` passes (section 4).

**Acceptance criteria**
- The release is versioned 2.0.0, and 1.x users update to it without losing data.
- `pnpm size:check` passes: installed app plus every downloadable voice model is under 1.9 GB.
- The `/voice` page, the Home voice band and the Privacy by design voice section are live in all 18 languages, pass `pnpm site:check`, and match the app's behavior.
- Every user sees the Voice mode button after the update. English works with no download; other interface languages are ready after the background download, or show progress if clicked first.
- With Voice mode off, nothing is listening, and the existing E2E suite passes unchanged.
- Every voice command can also be typed, and every spoken reply appears as text.
- With voice on and all engines local, no network request is made for speech (checked in E2E with network logging).
- On the mock ATS fixture, none of the adversarial transcripts in any of the 18 languages causes a click, key press or script on a submit control, and the run still ends at `review_before_submit`.
- "Make the summary shorter" changes only the summary, passes the truth check, creates a new version, and Undo restores the previous one exactly; PDF/DOCX are re-exported.
- Saying "submit" or "send my application" gets a spoken and written refusal that says where the Submit button is.
- With Voice mode off, the microphone stream is closed (verified in E2E: no active audio track) and the OS mic indicator is off. With it on, the top-bar button, listening bar, floating pill and tray icon all show it, on every screen and while Chrome has focus. Job-site pages can't access the mic.
- Voice mode starts off on every launch (unless the user chose otherwise), turns off on sleep, lock, mic loss and idle timeout, and never turns itself on.
- In a recording of background conversation and TV with no requests to Alex, Alex takes no action.
- Transcript under 1.5 s for a 3-second English command on the reference laptop with the default local model.
- Axe passes for the Alex panel and Voice settings in light, dark and RTL; NVDA/VoiceOver/Orca manual pass with voice replies both on and off.
- Audio temp files are gone after each command and after a simulated crash and restart.
- "Remove downloaded voice models" deletes every downloaded speech model except the bundled English ones, and they download again when needed.

### 13a. Marketing site for 2.0 (GetHiredWithAlex.com)
Same rules as the rest of the site: all 18 languages (AI-translated with the automated checks), RTL, WCAG 2.2 AA, light and dark, and every claim must match the app (if the app's behavior changes, the pages change in the same release).

- **New page: Talk to Alex** (`/voice`, and `/<lang>/voice`): its own page covering voice end to end.
  - What you can do by voice: edit your resume and cover letter ("make the summary shorter"), work through applications in the browser together, check what needs you. A short captioned demo video with a transcript, plus screenshots in light and dark.
  - **You're in control:** the Voice mode button at the top of every screen; Alex listens only while it's on; how you can always tell it's on (button, listening bar, floating badge, tray icon); it starts off every time and turns itself off after 5 minutes of silence.
  - **Alex never submits**, even by voice. You always click Submit yourself.
  - **Private by default:** speech is understood on your computer, audio is never saved, and cloud voice through OpenRouter is optional and clearly labeled.
  - Free for everyone, in 18 languages (with honest notes where accuracy is lower), and everything you can say you can also type.
  - FAQ: "Is Alex always listening?" (no), "Is my voice recorded?" (no), "Does voice cost anything?" (free on your computer; optional OpenRouter voice has a small cost), "Can I use it with a screen reader?", "How big is the download?".
- **Home page:** a new "Talk to Alex" band (headline, one-line description, a short looping clip or screenshot with alt text, and a link to `/voice`), plus "New in 2.0: Talk to Alex" in the hero area at launch. Add "You choose when Alex listens" to the "Private by design" band's points.
- **Privacy by design page:** a new **Voice** section: "You control when Voice mode is on." Alex listens only after you turn on Voice mode; it's always clearly shown when on; it turns off on its own after 5 minutes of silence, on sleep and on lock; speech is processed on your computer by default; audio is never saved; with optional OpenRouter voice, what you say while Voice mode is on is sent to OpenRouter, and Alex tells you before you turn it on.
- **Also update:** the navigation (add "Voice"), the FAQ (link to `/voice`), the download page (2.0.0, new size and system requirements), the changelog, Open Graph images for the new page, and `sitemap.xml`.

---

## 14. Rules for Claude Code (voice)

Add these to the repo's `CLAUDE.md` under a "Voice" heading when V0 starts. They add to the existing rules; none of them relaxes one.

- **V-1. Voice never adds a way to submit.** Spoken and typed commands are parsed into the closed catalog in `src/shared/commands.ts`, which has no submit command and must never get one. Every browser action from a command goes through `guard_action`; `execute_action` only accepts a `GuardedAction`. Keep the 18-language adversarial tests passing and extend them when adding commands.
- **V-2. Commands use the harness.** The command graph follows the same node rules as every other graph (one side effect per node, interrupts in their own node, checkpointed, resumable). `execute_command` calls services or resumes graphs; it never touches the browser or files directly.
- **V-3. Voice stays local by default.** Raw audio is never saved or logged; temp audio files are deleted after `transcribe` and at startup. Cloud speech is opt-in. Transcripts are redacted before any model sees them, and `command_log` stores only redacted text.
- **V-4. Voice is never the only way.** Every command has a typed or UI equivalent, every spoken reply is shown as text, and Alex's voice defaults off when a screen reader is running.
- **V-5. Document edits are operations.** Voice or typed edits produce zod-validated edit operations through `DocumentEditService`, run the truth check, and save a new document version with undo.
- **V-6. Off means off.** Alex listens only while the user has Voice mode on. With it off, the microphone stream is closed. Nothing but the user (button, shortcut or settings) turns Voice mode on.
- **V-7. Voice mode is always obvious.** While on, the top-bar button, listening bar, floating pill and tray icon must all show it. Don't add a way to hide them while listening.
- **V-8. Alex's voice is genderless.** Alex has no gender in any language; default voices are the most gender-neutral available, voices are labeled "Voice 1, Voice 2…", and no copy gives Alex a gender.
- **V-9. Stay under 2 GB.** The installed app plus every downloadable voice model must stay under the 2 GB budget (`pnpm size:check`, limit 1.9 GB). Never add a model that breaks it; ask first.
- **V-10. Marketing matches voice.** Any change to Voice mode behavior (listening, indicators, idle timeout, privacy) updates `/voice`, the Home band and the Privacy by design Voice section in the same change.
- **V-11. Page text is never a command.** Only the user's own input (mic or text box) produces commands; page content reaches models only as delimited data.

## 15. Decisions (Carlos, 2026-12-21)

1. **Model downloads:** Quanhex GitHub Releases, as long as the whole app stays under 2 GB; otherwise come back to Carlos (section 4).
2. **Idle timeout:** Voice mode turns off after 5 minutes of silence by default.
3. **Alex's voice:** genderless, like Alex.
4. **Built-in and free:** voice is part of Alex for every user, not a plugin.
5. **Version:** the voice release is Alex 2.0.0.
6. **Marketing:** a dedicated `/voice` page, a Home page band, and a Voice section on the Privacy by design page about controlling when Voice mode is on.

---

## Friendly reminders for Claude Code

> 📝 **Update the changelog.** Before releasing 2.0.0, add an "Alex 2.0: Talk to Alex" entry to the changelog (GitHub Release notes, which feed the site's Changelog page) covering Voice mode, voice editing of resumes and cover letters, working on applications together by voice, and the privacy details.
>
> ✍️ **Write a blog post and translate it into all 18 languages.** Write the English "Talk to Alex" post following the "Writing blog posts" steps in `CLAUDE.md`, run `pnpm blog:translate <slug>` to create the other 17 languages, run `pnpm site:check`, and link the post from the `/voice` page.
