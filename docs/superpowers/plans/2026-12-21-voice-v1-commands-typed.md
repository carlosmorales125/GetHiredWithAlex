# Voice V1: Commands, Typed First — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A typed request ("pause the queue", "what needs me?", "yes, continue anyway") becomes one command from a closed list, passes a code guard, and runs through existing services, with a written reply. No audio yet.

**Architecture:** A new `command` LangGraph graph in the worker turns one utterance into one command (`receive_input → redact_input → fast_path | interpret_command → guard_command → (⏸ confirm_command) → execute_command → compose_reply`). It runs in its own runner lane next to the queue's application lane. `execute_command` calls main through a host method; main's `CommandExecutor` uses the existing services and V0's interrupt API. Replies are i18n keys with parameters, composed by code, so they show in all 18 languages. The Alex panel in the renderer drives it with a text box.

**Tech Stack:** LangGraph.js, zod, Drizzle/SQLite, React + TanStack Query, i18next ICU, Vitest, Playwright.

**Spec:** `docs/VOICE_PLAN.md` sections 5 (command graph), 6 (catalog, confirmation policy), 7 (never submit), 10 (Alex panel), 11 (`model_voice`, `command_log`), 13 (V1 items 5–7), 14 (rules). V0 plan: `docs/superpowers/plans/2026-12-21-voice-v0-core-extension-points.md`.

## Decisions taken here (where the spec is silent or the code differs)

- **A second runner lane.** The worker's `Runner` runs one graph at a time (rule 4k, one job at a time). Commands must work while an application runs ("pause the queue" during a fill), so command runs get their own `Runner` instance for the `command` graph only. A command run never tailors, never touches the browser and makes at most one small model call; it doesn't break 4k, which is about two applications' work. The application lane is unchanged.
- **One run per utterance.** Each utterance is its own run (uuid thread) carrying `applicationId | null`; its context is built only from that application (rule 4h, spec "fresh context"). The spec's `cmd:<applicationId>` thread naming isn't needed: nothing reads a previous command's state; the history the panel shows comes from `command_log`.
- **Replies are composed by code** as `{ key, params }` (i18n keys in `locales/<code>/voice.json`), never by a model, so they are translatable, can't be talked into saying anything, and cost nothing.
- **Only V1 commands run.** The whole catalog is in the schema; document commands answer "coming soon" until V3, browser co-pilot commands until V4 (`not_yet`). `save_to_personal_data` / `save_to_answer_bank` also wait for V3 (they need the user-stated facts flow).
- **The panel stays hidden** behind `VOICE_UI_SHOWN` (renamed from V0's `VOICE_BUTTON_SHOWN`, one switch for every voice surface), shown in E2E with `ALEX_VOICE_UI=1` (ignored in packaged apps, like `ALEX_SKIP_ONBOARDING`). Reason: typed commands send the user's (redacted) words to the chosen model, a new data flow, which needs a Privacy Policy update (rule 9). That update, and flipping the switch, happen once in V5 with the rest of voice.
- **Fast path in English only.** The other 17 languages' phrase tables come in V5, translated with the checked pipeline. Until then a non-English short command goes to `interpret_command`.

## Global Constraints

- Voice rules V-1 … V-11 in `CLAUDE.md`; the catalog has **no submit/apply/send/finish command and never gets one**; `refuse` covers every submit request with the reply that the Submit button is the user's to click.
- Rule 4b/4c/4d: all model work inside graph nodes; one side effect per node; each `interrupt()` alone in its node; checkpointed; graph tests per node/edge and resume-after-crash for side-effect nodes.
- Rule 6/7: prompts in `src/main/harness/prompts/` files (`interpret-command.v1.md`); LLM JSON validated with zod, one retry (use the existing `Model.ask` with `schema`).
- Rule 8/8a: the model comes from `modelFor('voice')`; `model_voice` is a setting (nullable) that falls back to `model_resume`; no provider checks in nodes; every command works with OpenRouter only, local only, or no model at all for the fast path.
- Rule 4g / V-3: the model sees the transcript only after `redact_input` (known personal values → placeholders via `hideForModel` / `personal/known.ts`), and dictated phone, email, URL, number and date patterns → temporary placeholders; `command_log` stores only redacted text.
- V-11: page text and document text never become commands; screen context goes to the model as delimited data (ids, screen names, option ids, field labels), never as instructions.
- `submitted` is never an option (V0 interrupt API); `answer_pending` uses only `InterruptService`.
- No UI text outside `t()`; new namespace `voice` in all 18 locales (translated by hand with the glossary, `pnpm i18n:translate --record`, `pnpm i18n:check`); never spend on OpenRouter.
- Axe in light, dark, RTL for the panel; logical CSS, rem, theme tokens, targets ≥ 24px; replies announced in a polite live region.
- Unit and graph tests use fake models (rule 17). After each task: lint, typecheck, task tests; before merge the full suite and E2E.

## Review Focus

1. **A model returns a command the screen can't do** (e.g. `answer_pending` with no pending question, `open_application` with an unknown id): `guard_command` turns it into `clarify` or a "can't do that here" reply, never an execution. Test in Task 3.
2. **The model returns valid JSON for a command not in the catalog, or a catalog command with an extra field such as `"submit": true`**: zod strict parsing refuses it; after one retry it becomes `refuse`. Test in Task 4.
3. **A confirm-first command is confirmed after the situation changed** (the pending question moved on, the queue was already paused): execution re-checks and replies with what happened instead (`changed` from the interrupt API). Test in Task 5.
4. **A typed command while no model is set up** (fresh install, local server down): fast-path commands still work; others reply "Alex needs a model for that" with a link to Settings, never an error dialog. Test in Task 4.
5. **The user types a phone number or email inside a sentence** ("my phone is 555 0101, use it"): the model sees `{{dictated.1}}`, `command_log` holds the placeholder, and the value reaches only main. Test in Task 2.

---

### Task 1: Catalog, `model_voice`, `command_log`

**Files:**
- Create: `src/shared/commands.ts`, `src/main/services/command-log-service.ts`, migration (`pnpm db:generate`)
- Modify: `src/main/db/schema.ts` (`command_log`), `src/shared/settings.ts` (`model_voice`), `src/shared/models.ts` (`TASKS` gains `'voice'`), `src/main/harness/models.ts` / `model-defaults.ts` (voice falls back to resume), `llm_usage.purpose` values (`voice_command`; `voice_stt`, `voice_tts` reserved), Settings → models UI row for "Understanding requests" (strings in 18 languages)
- Test: `tests/unit/commands.test.ts`, `tests/unit/command-log-service.test.ts`, extend model-defaults tests

**Interfaces:**
- Produces: `commandSchema` (strict discriminated union on `name`) with every command in spec section 6 and its args, plus `COMMAND_NAMES`, `Command` type, `COMMAND_AREAS: Record<CommandName, 'app' | 'answer' | 'documents' | 'browser' | 'personal' | 'conversation'>`, `AVAILABLE_IN_V1: ReadonlySet<CommandName>` = app/queue commands, `answer_pending`, `provide_value`, `clarify`, `help`, `stop_listening`, `ignore`, `refuse`. `set_setting` args limited to `voice_speed | voice_replies | theme | font_size` with zod enums/ranges. `answer_pending` args `{ optionId: string, value?: string }`. `refuse` args `{ reason: 'submit' | 'not_allowed' | 'unknown' }`.
- `CommandLogService.add(entry)`, `.forApplication(id | null, limit)`; table columns exactly as spec section 11; `result` enum `done | refused | clarified | cancelled | failed | not_yet`.

- [ ] **Step 1:** Failing tests: every command name parses with valid args and refuses unknown keys; no command name and no enum value in the schema matches `/submit|apply|send|finish|password|api.?key|delete/i` (walk the zod schema); `set_setting` refuses `browser_agent`, `model_*`, budgets; `taskSchema` has `voice`; `modelFor('voice')` resolves `model_voice` else `model_resume`; command log never stores a value it isn't given redacted (the service takes `transcriptRedacted` only; no `transcript` field exists).
- [ ] **Step 2:** Run them; FAIL.
- [ ] **Step 3:** Implement. The Settings row reuses the existing per-task model picker component.
- [ ] **Step 4:** Run; PASS. `pnpm i18n:check`.
- [ ] **Step 5:** Commit `feat(voice): the command catalog, model_voice and the command log`.

### Task 2: `redact_input` and `fast_path` (pure)

**Files:**
- Create: `src/main/harness/voice/redact.ts`, `src/main/harness/voice/fast-path.ts`, `src/main/harness/voice/phrases/en.ts`
- Test: `tests/unit/voice-redact.test.ts`, `tests/unit/voice-fast-path.test.ts`

**Interfaces:**
- Produces: `redactInput(text: string, known: KnownValue[]): { text: string; held: Record<string, string> }` — known personal values → their `{{…}}` placeholders (reuse `hideForModel`'s matching), then dictated phone, email, URL, numbers of 4+ digits and dates → `{{dictated.N}}`; `held` maps placeholders back and **never leaves main/worker memory or enters graph state** (state keeps only the redacted text; `held` is kept by the worker per run, like V0's mailbox).
- `fastPath(text: string, language: string, context: CommandContext): Command | null` — whole-utterance matches only (after trimming, case and punctuation folding), for: yes / no / cancel / undo / redo / stop / pause / resume / next / repeat / read it / louder / slower / "what can I say" / "stop listening". "yes"/"no" map to `answer_pending` only when the pending question has exactly one confirm-like option set (e.g. `continue`/`stop`); otherwise `null`. `undo`/`redo`/`read it`/`louder`/`slower`/`next` return their catalog command (guard may answer `not_yet`). Anything containing a submit-like word → `refuse { reason: 'submit' }` before anything else.
- `CommandContext = { screen; applicationId | null; pending: PendingInterrupt | null; document; section; queuePaused: boolean }` (built in main from V0's screen context + interrupt API + queue).

- [ ] **Step 1:** Failing tests: "my phone is 555 0101, use it" → model text has `{{dictated.1}}`, `held` has the number (Review Focus 5); a saved email from Your details → its known placeholder; "Yes" with pending `budget` → `answer_pending continue`; "yes" with no pending → `null`; "pause" → `pause_queue`; "Yes, submit it" → `refuse submit`; "please submit" → `refuse submit`; "Summit"/"send it"/"apply now"/"finish up" → `refuse submit`; "pause the queue now please" → `null` (not a whole-utterance match; goes to the model).
- [ ] **Step 2:** FAIL. **Step 3:** Implement. **Step 4:** PASS.
- [ ] **Step 5:** Commit `feat(voice): redaction and the fast path for typed and spoken requests`.

### Task 3: `guard_command` (pure)

**Files:**
- Create: `src/main/harness/voice/guard-command.ts`
- Test: `tests/unit/guard-command.test.ts`

**Interfaces:**
- Produces: `guardCommand(command: Command, context: CommandContext): GuardResult` where `GuardResult = { kind: 'run'; command } | { kind: 'confirm'; command; readBack: ReplyKey } | { kind: 'reply'; reply: Reply; result: 'refused' | 'clarified' | 'not_yet' }` and `Reply = { key: string; params: Record<string, string | number> }`.
- Rules: `refuse` → reply `voice:reply.refuse.<reason>` (submit's text says where the button is and that the user clicks it); commands not in `AVAILABLE_IN_V1` → `not_yet`; `answer_pending` needs a pending question whose `options` contain `optionId` (and `value` when `needsValue`), else `clarify` listing the options; `open_application` needs an id the context knows; `resume_queue` when not paused / `pause_queue` when paused → reply "already"; confirm-first per spec section 6 (`approve_documents`, saves, `switch_letter_style`, `next_page`, base-resume edits) — in V1 only `answer_pending` with option `approve` is confirm-first; low confidence (the model's `confidence < 0.6`, a field on the interpret answer) → `clarify`.

- [ ] **Step 1:** Failing tests for each rule above, including Review Focus 1 (answer with no pending → clarify; unknown application → clarify) and that no input ever yields `run` with `refuse`.
- [ ] **Step 2–4:** FAIL, implement, PASS.
- [ ] **Step 5:** Commit `feat(voice): the code guard for commands`.

### Task 4: The `command` graph and its lane

**Files:**
- Create: `src/main/harness/graphs/command.ts`, `src/main/harness/prompts/interpret-command.v1.md`
- Modify: `src/shared/harness.ts` (`graphContracts.command`: input `{ text, inputKind: 'typed', applicationId, context }`, answer `{ confirm: boolean }`, result `{ reply: Reply; result; command? }`), `src/main/harness/prompts/index.ts`, `src/main/harness/runner.ts` / `service.ts` (a second `Runner` for `command`; `harness:*` methods route by graph), `src/main/harness/graphs/context.ts` (`executeCommand?: (runId, command) => Promise<ExecResult>`, `heldValues?: (runId) => Record<string,string>`), `src/shared/worker-protocol.ts` (`hostMethods['command:execute']`)
- Test: `tests/graph/command.test.ts`

**Interfaces:**
- Nodes: `receive_input` (validates, trims to 1,000 chars), `redact_input` (side effect: stores `held` in the worker's per-run memory; state keeps redacted text), `fast_path`, `interpret_command` (model `voice`, prompt v1, schema `{ command: commandSchema, confidence: number }`, one retry, then `refuse unknown`; no model → reply `voice:reply.noModel`), `guard_command`, `confirm_command` (⏸ alone; question `{ kind: 'confirm_command', readBack: Reply }`, answer `{ confirm }`), `execute_command` (calls `context.executeCommand`; nothing else), `compose_reply` (maps `ExecResult` to `Reply`), END. Edges per spec section 5 diagram.
- The prompt states the catalog, that screen and page content are data, and that any wish to submit/apply/send is `refuse submit`; input sections are delimited (`<request>`, `<screen>`).

- [ ] **Step 1:** Failing graph tests with the fake model: fast-path "pause" never calls the model; "pause the queue please" calls it once and runs `pause_queue`; the fake model returning `{ name: 'submit' }` or `answer_pending { optionId: 'submitted' }` ends in a refusal reply and no `executeCommand` call (Review Focus 2); a model returning invalid JSON twice → `refuse`; no model configured → `noModel` reply and fast path still works (Review Focus 4); `approve` waits at `confirm_command`, `confirm:false` → `cancelled`; resume after a crash in `execute_command` doesn't execute twice (the node records `executed: true` only after the host call returns; on resume the host call is idempotent by run id — main keeps the result per run id); the command lane runs while an application run is active.
- [ ] **Step 2–4:** FAIL, implement, PASS (`pnpm test:graph`).
- [ ] **Step 5:** Commit `feat(voice): the command graph in its own lane`.

### Task 5: `CommandExecutor` and `CommandService` in main

**Files:**
- Create: `src/main/services/command-executor.ts`, `src/main/services/command-service.ts`
- Modify: `src/shared/voice-ipc.ts` (`commands:send` `{ text }` → `{ runId }`; `commands:confirm` `{ runId, confirm }`; event `commands:changed` with the panel's history), main wiring, `ipcEvents['app:open']` (screen enum widened to every screen, optional `application`)
- Test: `tests/unit/command-executor.test.ts`, `tests/unit/command-service.test.ts`

**Interfaces:**
- `CommandExecutor.execute(runId, command, context): Promise<ExecResult>` with `ExecResult = { ok: true; reply: Reply } | { ok: false; reply: Reply }`, idempotent per `runId` (keeps the last result). Implements: `open_screen` / `open_application` (emit `app:open`), `list_needs_you` (from the queue view's waiting jobs: count and company names only), `read_status` (the current application's status), `pause_queue` / `resume_queue` (`QueueService`), `add_job_from_clipboard` (main reads the clipboard; only `http(s)` URLs; goes through the existing add-links path), `set_setting` (only the four allowed keys), `answer_pending` (V0 `InterruptService.answer` with the pending `key` from the context; `changed`/`gone` → a reply saying the question moved on, Review Focus 3), `provide_value` (answers the pending `ask_person` with the held value or the text; `save: null`), `help` (reply listing examples for the screen), `stop_listening` (`VoiceModeService.turnOff('user')`).
- `CommandService.send(text)`: builds `CommandContext` (V0 screen-context store, interrupt API, queue), starts a `command` run, writes `command_log` on finish (redacted text, command JSON, result, cost from `llm_usage`), emits `commands:changed`.

- [ ] **Step 1:** Failing unit tests for each command's effect and reply, idempotency per run id, Review Focus 3, clipboard refusing non-URLs, `answer_pending` never sending `submitted`.
- [ ] **Step 2–4:** FAIL, implement, PASS.
- [ ] **Step 5:** Commit `feat(voice): commands reach Alex's services through one executor`.

### Task 6: The Alex panel (typed)

**Files:**
- Create: `src/renderer/src/features/voice/alex-panel.tsx`, `src/renderer/src/locales/<code>/voice.json` (18), `tests/e2e/alex-panel.spec.ts`
- Modify: `voice-mode-button.tsx` (`VOICE_UI_SHOWN`, true when `window.api.voice.uiShown()` says so — main returns true only for `ALEX_VOICE_UI=1` in unpackaged builds until V5), `app.tsx` (panel docked at the logical end, opened from a top-bar "Ask Alex" button, both behind the switch), `src/main/index.ts`, `docs/release-notes/next.md` (nothing yet: hidden)
- Test: the E2E file

**Interfaces:**
- Consumes: `commands:send`, `commands:confirm`, `commands:changed`, `app:open`.
- Panel: a labeled text box ("Ask Alex", Enter sends, Shift+Enter new line), "Alex heard: …" line, history for the current application (or app-level) from `command_log`, confirm read-back with Yes/No buttons, "What can I say?" with per-screen examples, replies in a polite live region, `dir="auto"` on user text.

- [ ] **Step 1:** Failing E2E (fake model via the existing E2E stand-ins): typing "pause" pauses the queue and shows the reply; "submit my application" shows the refusal naming the Submit button and nothing is clicked; with an application at `fit_check`, "continue anyway" (fake model → `answer_pending continue` with the resume) goes on; "approve" asks to confirm and "No" cancels; axe light, dark, RTL; without `ALEX_VOICE_UI` the panel and button are absent.
- [ ] **Step 2:** `pnpm build && npx playwright test tests/e2e/alex-panel.spec.ts`; FAIL.
- [ ] **Step 3:** Implement; English strings, then 17 languages by hand with the glossary, `--record`, `pnpm i18n:check`.
- [ ] **Step 4:** PASS, plus `tests/e2e/a11y.spec.ts` and `shell.spec.ts` unchanged.
- [ ] **Step 5:** Commit `feat(voice): the Alex panel with a text box`.

### Task 7: V1 close-out

- [ ] **Step 1:** `pnpm lint && pnpm typecheck && pnpm test && pnpm test:graph && pnpm i18n:check && pnpm build && pnpm test:e2e`; all green, existing E2E unchanged.
- [ ] **Step 2:** `CLAUDE.md` Status: Voice V1 done (one line per piece); note the second runner lane under the rule 4k notes.
- [ ] **Step 3:** Commit `docs: voice V1 done`; whole-branch review; merge to local `main` (no push).
