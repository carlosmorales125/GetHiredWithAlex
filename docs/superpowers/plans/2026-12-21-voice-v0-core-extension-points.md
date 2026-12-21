# Voice V0: Core Extension Points Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the six places voice will plug into Alex (section 3, items 1–6 of the voice plan) with no audio and no command graph yet, each useful and tested on its own.

**Architecture:** Main gets three small services (voice mode state, document edits with versions and undo, a single interrupt API) and a screen-context store; the apply graph gets a directive mailbox, a pause interrupt and a "together" pace; the browser guard's output becomes a branded type that the browser wrapper alone accepts. The renderer gets a hidden top-bar slot, a "what changed" view on the review screen and a screen-context provider.

**Tech Stack:** Electron, TypeScript strict, zod, LangGraph.js, Drizzle/SQLite, React + TanStack Query, i18next, Vitest, Playwright.

**Spec:** `docs/VOICE_PLAN.md` (sections 3, 7, 8, 9, 13 V0, 14). Read `CLAUDE.md` too.

## Where the real code differs from the spec (decided here)

- **The fill subgraph is planned by code, not by a model.** `plan_step` calls `planPage` (`src/main/fill/plan-page.ts`); there is no model that "must follow" free-text directives. So `userDirectives[]` are **structured directives** (zod), applied by code in a new `take_directives` node before `plan_step`: a value for a field becomes a `given` entry with source `user`, a skip becomes a `given` entry with value `null`, "skip optional questions" becomes a state flag `planPage` honors.
- **There is no `next_page` action.** Moving on is a `click` judged by `clickKind` (`guards/submit.ts`): apply words after a field was filled are `submit`, unknown buttons go to `takeover`. Typing already sends `submit: false`, `browser_press_key` isn't in `MCP_TOOLS`, and `browser_evaluate` runs only `McpClient.describe`'s fixed reader. Item 5 is therefore: the `GuardedCall` brand, plus regression tests pinning each of those blocks so they can't silently go.
- **Interrupts already have two answer paths** (`ApplicationService.answer`, `ApplyService.answer`, one run per application id). The interrupt API wraps both; it never reaches into graphs.
- **Undo** marks versions `undone` instead of writing copies, so Undo restores the earlier version byte for byte.

## Global Constraints

- Voice rules V-1 … V-11 from `docs/VOICE_PLAN.md` section 14 go into `CLAUDE.md` under a "Voice" heading in Task 1.
- No new network destinations, no telemetry, no new model calls in V0 (no AI feature is added).
- Every IPC channel in `src/shared/ipc-contract.ts` with zod input and output, validated in the handler (rule 2).
- No hard-coded UI text; new English strings in `locales/en/`, translated into the other 17 by hand with `scripts/i18n/glossary.json`, then `pnpm i18n:translate --record`; `pnpm i18n:check` passes (rule 12). Never spend on OpenRouter.
- Logical CSS only, `rem` sizes, theme tokens only, target size ≥ 24px, axe in light, dark and RTL for changed screens (rules 13, 15, 16).
- Node rules 4c/4d: each interrupt in its own node with nothing before it; each new node and edge gets a graph test, side-effect nodes a resume-after-crash test.
- The `submitted` apply answer and anything submit-like are never offered to commands (V-1).
- After each task: `pnpm lint`, `pnpm typecheck`, the task's tests. Before merging: `pnpm test`, `pnpm test:graph`, `pnpm i18n:check`, `pnpm build && pnpm test:e2e`.
- Visible changes get a line in `docs/release-notes/next.md`.

## Review Focus

1. **A document edit arrives while Alex is rewriting the documents** (run `running`, not at `review_documents`): the edit must be refused (`busy`), never saved over what Alex writes next. Test in Task 3.
2. **Undo after the user typed their own change** in the review editor: undo removes only the latest edit-service version, never the user's typed version. Test in Task 3.
3. **A directive names a field that isn't on the current page** (the page moved on): it is kept for the next pages, and dropped when the run ends, never applied to another field with a similar label. Test in Task 5.
4. **Answering an interrupt that changed meanwhile** (the question moved on between `pending` and `answer`): the answer is refused, not applied to the new question. Test in Task 4.
5. **"Skip optional questions" on a page whose only fields are required**: nothing is skipped, required fields still fill or ask. Test in Task 5.

---

### Task 1: Voice mode state, hidden top-bar slot, voice rules in CLAUDE.md

**Files:**
- Create: `src/main/voice/voice-mode.ts`, `src/shared/voice-ipc.ts`, `src/renderer/src/features/voice/voice-mode-button.tsx`, `src/renderer/src/features/voice/use-voice-mode.ts`
- Modify: `src/shared/ipc-contract.ts` (spread `voiceIpc` and `voiceEvents` in), the IPC handler registration in `src/main/ipc/`, `src/preload/` (expose `window.api.voice`), `src/renderer/src/app.tsx` (slot at the end of `<header>`), `CLAUDE.md`
- Test: `tests/unit/voice-mode.test.ts`

**Interfaces:**
- Produces: `class VoiceModeService { get(): VoiceModeState; set(on: boolean, by: 'user'): VoiceModeState; turnOff(reason: VoiceOffReason): VoiceModeState; onChange(listener): () => void }`; `VoiceModeState = { on: boolean; since: number | null; offReason: VoiceOffReason | null }`; `VoiceOffReason = 'user' | 'idle' | 'sleep' | 'lock' | 'mic_lost' | 'quit'`. IPC `voice:get` (void → state), `voice:set` (`{ on: boolean }` → state), event `voice:changed`. Renderer `useVoiceMode(): VoiceModeState`. Constant `VOICE_BUTTON_SHOWN = false` in `voice-mode-button.tsx` (V2 flips it).

- [ ] **Step 1:** Write failing tests: starts off; `set(true,'user')` turns on and sets `since`; `turnOff('idle')` turns off with `offReason: 'idle'`; there is no method that turns it on for any reason but the user (type-level: `set` takes only `'user'`); listeners get each change once; `turnOff` when already off emits nothing.
- [ ] **Step 2:** Run `pnpm vitest run tests/unit/voice-mode.test.ts`; expect FAIL (module missing).
- [ ] **Step 3:** Implement the service (in-memory, never persisted: off at every start, V-6), the IPC pair and event, preload bridge, `useVoiceMode` (TanStack Query + event, like `useQueueUpdates`), and `VoiceModeButton` returning `null` while `VOICE_BUTTON_SHOWN` is false. Add the "Voice" rules section (V-1 … V-11 verbatim from the spec) and a Status line "Voice (2.0.0): V0 in progress, plan `docs/superpowers/plans/2026-12-21-voice-v0-core-extension-points.md`" to `CLAUDE.md`. Commit `docs/VOICE_PLAN.md` with it.
- [ ] **Step 4:** Run the test, `pnpm lint`, `pnpm typecheck`; expect PASS.
- [ ] **Step 5:** Commit `feat(voice): voice mode state and the top bar's slot; voice rules in CLAUDE.md`.

### Task 2: Document edit operations and the diff

**Files:**
- Create: `src/shared/document-edits.ts`
- Test: `tests/unit/document-edits.test.ts`

**Interfaces:**
- Produces:
  - `documentEditSchema` (zod discriminated union on `op`), paths as `DocumentPath = { section: ResumeSection | 'letter'; item?: number; line?: number }` where `ResumeSection` is a key of `resumeSectionsSchema` plus `'summary'`, and the letter's parts are `section: 'letter'` with `item` = paragraph index (`-1` greeting, `-2` closing):
    - `{ op: 'replace_text', path, text, userStated?: boolean }`
    - `{ op: 'rewrite_bullet', path (item + line), text, userStated?: boolean }`
    - `{ op: 'reorder', section, order: number[] }` (a permutation of the section's indexes)
    - `{ op: 'move', path, to: number }`
    - `{ op: 'remove', path }`
    - `{ op: 'set_tone', tone: 'more_formal' | 'less_formal' | 'warmer' | 'more_direct' }` (recorded only; the text comes in separate `replace_text` ops from the same edit)
  - `applyEdits<D extends TailoredResume | Letter>(kind, doc: D, edits: DocumentEdit[]): { ok: true; doc: D; stated: DocumentPath[] } | { ok: false; reason: 'bad_path' | 'not_permutation' | 'empty' }` — pure, never mutates its input; employers, titles, schools and dates (`company`, `position`, `institution`, `degree`, `start`, `end`, `date`) are **not** writable by `replace_text` (reason `bad_path`), as with tailoring, where code fills them.
  - `diffDocuments(kind, before, after): DocumentChange[]` with `DocumentChange = { path: DocumentPath; change: 'changed' | 'added' | 'removed' | 'moved'; before: string | null; after: string | null }`, ordered as the document reads.

- [ ] **Step 1:** Write failing tests: `replace_text` on `summary` changes only `summary` (all other sections `toStrictEqual` the input); `rewrite_bullet` on `work[1].highlights[0]`; `reorder` with a non-permutation → `not_permutation`; `move` of `certifications[2]` to 0; `remove` of a letter paragraph; `replace_text` on `work[0].company` → `bad_path`; empty `edits` → `empty`; `userStated: true` paths come back in `stated`; input object unchanged after any call. `diffDocuments` reports exactly `[{path:{section:'summary'},change:'changed',…}]` after the summary edit, `moved` after `move`, `removed` after `remove`, `[]` for identical documents.
- [ ] **Step 2:** Run `pnpm vitest run tests/unit/document-edits.test.ts`; expect FAIL.
- [ ] **Step 3:** Implement with `structuredClone` and section-wise comparison (bullets compared by text, so a reorder reads as `moved`, not as changes).
- [ ] **Step 4:** Run the test; expect PASS.
- [ ] **Step 5:** Commit `feat(documents): edit operations and a diff of two versions`.

### Task 3: DocumentEditService with versions, truth check, undo and redo

**Files:**
- Create: `src/main/services/document-edit-service.ts`, migration via `pnpm db:generate` (`documents.cause text`, `documents.undone integer not null default 0`)
- Modify: `src/main/db/schema.ts`, `src/main/services/application-service.ts` (`documents()` and `exportFiles` skip `undone` rows; `keep()` deletes `undone` rows of that kind before inserting), `src/shared/application.ts` (`documentVersionSchema` gains `cause: string | null`), `src/shared/ipc-contract.ts`, the IPC handlers, preload, the main wiring where services are built
- Test: `tests/unit/document-edit-service.test.ts`

**Interfaces:**
- Consumes: `applyEdits`, `diffDocuments` (Task 2); `checkTailored(resume, base, job, language)` from `harness/guards/tailored.ts`; `checkLetter(letter, base, job, language, samples)` from `harness/guards/letter.ts`; `ApplicationService.exportFiles(id)`.
- Produces: `class DocumentEditService { edit(id, kind, edits, cause: string): EditResult; undo(id, kind): UndoResult; redo(id, kind): UndoResult }`;
  `EditResult = { ok: true; version: number; changes: DocumentChange[]; stated: DocumentPath[] } | { ok: false; reason: 'busy' | 'no_document' | 'bad_edit' | 'untrue'; problems?: ClaimProblem[] }`;
  `UndoResult = { ok: true; version: number; changes: DocumentChange[] } | { ok: false; reason: 'busy' | 'nothing' }`.
  IPC `documents:edit` (`{ id, kind, edits, cause }`), `documents:undo` and `documents:redo` (`{ id, kind }`), event `documents:changed` (`{ id: applicationId }`).

Rules the service enforces:
- Editable only when the application is `documents_ready` or its run waits at `review_documents`; otherwise `busy`.
- Truth check runs on the edited document with the application's base resume, job, language (and letter samples for letters). Problems on paths not in `stated` → `untrue`, nothing saved. Problems only on `stated` paths are allowed (the user said it) and kept in `problems_json` with `kind` as the checker gives it, so the review shows them.
- Saves a new version with `author: 'alex'`, `round: null`, `cause` (at most 500 characters, as given; callers pass redacted text).
- After a save, undo or redo on a `documents_ready` application: `exportFiles(id)` in the background.
- Undo: marks the latest non-undone version of that kind `undone = 1`, only if it has a `cause` (an edit-service version); the user's typed versions and Alex's review versions aren't undone (`nothing`). Redo: clears `undone` on the oldest undone version of that kind. Any new version deletes that kind's undone rows (no redo after a new edit).

- [ ] **Step 1:** Write failing tests with an in-memory database (as existing service tests do): summary edit saves version n+1 with `cause`, returns one `changed`; Undo restores content `toStrictEqual` version n; Redo brings n+1 back; an edit adding an employer-like claim not in the base → `untrue`, no row; same claim with `userStated` → saved with its problem; edit while run `running` → `busy` (Review Focus 1); user-typed version after an edit, then Undo → `nothing` and the typed version stays (Review Focus 2); new edit after Undo deletes the undone row so Redo → `nothing`; `documents_ready` edit calls `exportFiles` once; `exportFiles` and `documents()` never return undone rows.
- [ ] **Step 2:** Run `pnpm vitest run tests/unit/document-edit-service.test.ts`; expect FAIL.
- [ ] **Step 3:** Implement the migration, service, IPC and wiring. Emit `documents:changed` after every save, undo and redo.
- [ ] **Step 4:** Run the test and the existing `application-service` tests; expect PASS.
- [ ] **Step 5:** Commit `feat(documents): edit service with truth check, versions, undo and redo`.

### Task 4: The interrupt API

**Files:**
- Create: `src/main/services/interrupt-service.ts`, `src/shared/interrupts.ts`
- Test: `tests/unit/interrupt-service.test.ts`

**Interfaces:**
- Consumes: `RunService.list()`, `ApplicationService.answer`, `ApplyService.answer`, `applicationQuestionSchema`, `applyQuestionSchema`.
- Produces: `PendingInterrupt = { applicationId: string; graph: 'application' | 'apply'; kind: string; key: string; options: InterruptOption[]; question: ApplicationQuestion | ApplyQuestion }`; `InterruptOption = { id: string; label: string /* i18n key */; needsValue?: 'text' | 'resume' | 'style' }`; `class InterruptService { pending(applicationId): PendingInterrupt | null; all(): PendingInterrupt[]; answer(applicationId, key: string, optionId: string, value?: string): Promise<'ok' | 'gone' | 'changed' | 'not_offered'> }`.
- `key` is a stable hash of the question JSON, so an answer to a question that moved on returns `changed`.
- Options per kind (ids are the answer `action`s): `fit_check` → `continue` (needs `resume`), `reassess`, `decline`; `review_documents` → `approve` (sends the latest versions from `ApplicationService.documents`), `rewrite_resume`, `rewrite_letter` (need `text`); `choose_letter_style` → `style` (needs `style`); `choose_apply_mode` → `myself`, `agent` (only when `agent` is true); `download_browser` → `download`, `myself`; `ask_person` → `answer` (needs `text`, `save: null`), `skip`; `review_drafts` → none (drafts are reviewed on screen); `takeover` → `continue`, `stop`; `budget` → `continue`, `stop`; `await_manual_outcome` → `not_now`; `review_before_submit` → none. **`submitted` is never an option** (V-1, spec section 7.6): only the on-screen buttons send it.

- [ ] **Step 1:** Write failing tests with stubbed services: each kind lists exactly the options above; `review_before_submit` and `await_manual_outcome` never list `submitted`; `answer(..., 'submitted')` → `not_offered` for every kind; a stale `key` → `changed` and no answer reaches the services (Review Focus 4); no question → `gone`; `continue` at `fit_check` without a resume value → `not_offered`; `approve` passes the latest resume and letter versions.
- [ ] **Step 2:** Run `pnpm vitest run tests/unit/interrupt-service.test.ts`; expect FAIL.
- [ ] **Step 3:** Implement; no IPC yet (the command graph in V1 is its first user).
- [ ] **Step 4:** Run; expect PASS.
- [ ] **Step 5:** Commit `feat(harness): one interrupt API for every question Alex asks`.

### Task 5: Directives and the pause point in the apply graph

**Files:**
- Create: `src/shared/directives.ts`
- Modify: `src/main/harness/graphs/apply.ts`, `src/main/harness/graphs/context.ts` (`takeDirectives?: (runId: string) => Directive[]`), `src/main/fill/plan-page.ts` (`skipOptional` input), `src/shared/worker-protocol.ts` (`harness:direct`), the worker's mailbox, `src/main/services/apply-service.ts` (`direct(id, directive): boolean`), `src/shared/apply.ts` (question `paused`), `src/renderer/src/components/applications/apply-agent.tsx` (render `paused`: "Alex paused" with Continue and Stop)
- Test: `tests/graph/apply-directives.test.ts`, `tests/unit/plan-page.test.ts` (extend)

**Interfaces:**
- Produces: `directiveSchema` = discriminated union on `kind`: `{ kind: 'value', label: string, value: string }` (source `user`), `{ kind: 'skip', label: string }`, `{ kind: 'skip_optional' }`, `{ kind: 'pause' }`; every directive carries `id: string` and `said: string` (the redacted transcript, for the fill log). Apply state gains `directives: Directive[]` (not yet used), `skipOptional: boolean`, `paused: boolean`. `ApplyService.direct(id, directive)` → false unless the apply run is `running` or at a question.
- New nodes: `take_directives` (code, reads the mailbox once: its only side effect) and `paused` (⏸ alone). Edges: `snapshot_page → take_directives → plan_step` and `verify_step → take_directives` when it would go to `snapshot_page`; `take_directives → paused` when a `pause` was taken; `paused → plan_step` on `continue`, `→ close_browser` on `stop`.
- Applying: `value` and `skip` whose label is on the page (exact `questionKey` match, never fuzzy) go into `given` (`{ value, source: 'user' }` / `{ value: null, source: 'user' }`); others stay in `directives` for later pages and are dropped at `record_outcome` (Review Focus 3). `skip_optional` sets `skipOptional`, which `planPage` uses to leave out fields whose snapshot isn't marked `required` (`PageField.required`, `mcp/snapshot.ts`); a required field is never skipped this way (Review Focus 5).

- [ ] **Step 1:** Write failing graph tests with the fake browser and mock ATS snapshots: a `value` directive for "Phone" fills "Phone" with it, logged with source `user_answer`; a directive for a label not on page 1 fills on page 2; one never matched is gone after the run; `skip_optional` leaves out the optional field and still fills the required ones, and on an all-required page skips nothing; `pause` reaches `paused` and `continue` goes on from the same page; resume after a crash in `take_directives` doesn't apply a directive twice; directives can never produce a click. `planPage` unit test for `skipOptional`.
- [ ] **Step 2:** Run `pnpm test:graph -- apply-directives` and the plan-page test; expect FAIL.
- [ ] **Step 3:** Implement. The worker mailbox is in memory per run id; a directive lost to a crash is lost (the user repeats it), which the code says in a comment.
- [ ] **Step 4:** Run them and the whole `pnpm test:graph`; expect PASS.
- [ ] **Step 5:** Commit `feat(apply): directives and a pause point in the fill`.

### Task 6: "Together" pace (step on request)

**Files:**
- Modify: `src/shared/apply.ts` (`fillSetupSchema.pace: z.enum(['auto','together']).default('auto')`; question `await_directive` with the page's remaining field labels), `src/main/harness/graphs/apply.ts`, `apply-agent.tsx` (render `await_directive`: the remaining fields, and "Fill the rest for me" / "Stop")
- Test: `tests/graph/apply-together.test.ts`

**Interfaces:**
- Consumes: Task 5's `directiveSchema`, `take_directives`.
- Produces: node `await_directive` (⏸ alone). With `pace: 'together'`, `plan_step` routes to `await_directive` instead of acting, unless `given` holds a user value for a field still to fill on the page, in which case it plans only those fields. The answer is `{ action: 'direct', directives: Directive[] }` (added to `applyAnswerSchema`), `{ action: 'continue' }` (switches to `auto` for the rest of the run) or `{ action: 'stop' }`. Clicks to the next page in `together` happen only after a `{ kind: 'next_page' }` directive (added to `directiveSchema`, and still judged by `guard_action`: apply words after filling are `submit`, so it goes to `review_before_submit`).

- [ ] **Step 1:** Write failing graph tests: `together` stops at `await_directive` before filling anything; a `value` directive fills exactly that field and stops again; `next_page` on page 1 clicks "Next"; `next_page` on the last page (the button says "Submit application") goes to `review_before_submit`, never clicks; `continue` fills the rest as `auto`; `auto` runs never reach `await_directive`.
- [ ] **Step 2:** Run `pnpm test:graph -- apply-together`; expect FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run with the whole graph suite; expect PASS.
- [ ] **Step 5:** Commit `feat(apply): a together pace that fills one asked step at a time`.

### Task 7: `GuardedCall` and the pinned blocks

**Files:**
- Modify: `src/main/harness/guards/browse.ts`, `src/main/harness/graphs/context.ts`, `src/main/harness/graphs/apply.ts`, `src/main/mcp/agent-browser.ts`
- Test: `tests/unit/guarded-call.test.ts`

**Interfaces:**
- Produces: `type GuardedCall = McpCall & { readonly [guarded]: true }` with a module-private `unique symbol`; `checkAction` returns `{ ok: true; calls: GuardedCall[] }`; `readCall(tool: 'browser_snapshot', args)` and `openCall(url, jobUrl): GuardedCall | null` (checks `isAllowedAddress`) are the only other makers. `AgentBrowser.call(call: GuardedCall, signal)` replaces `call(tool, args, signal)`. `open_page` uses `openCall`; a disallowed stored `pageUrl` goes to `takeover` with reason `domain`.

- [ ] **Step 1:** Write failing tests: a hand-made `{ tool, args }` doesn't type-check as `GuardedCall` (`// @ts-expect-error` in the test, checked by `pnpm typecheck`); every `browser_type` call from `checkAction` has `submit: false`; `McpClient.call('browser_press_key', …)` and `call('browser_evaluate', …)` throw "is not allowed"; a `click` on "Submit application" after a filled field is refused `submit` in every one of the 18 languages' first send word; `openCall` refuses a site that isn't the job's or an application site.
- [ ] **Step 2:** Run `pnpm vitest run tests/unit/guarded-call.test.ts`; expect FAIL.
- [ ] **Step 3:** Implement and update every caller; `pnpm typecheck` finds them all.
- [ ] **Step 4:** Run it, `pnpm typecheck`, `pnpm test:graph`; expect PASS.
- [ ] **Step 5:** Commit `refactor(guards): only the guard makes browser calls (GuardedCall)`.

### Task 8: Screen context

**Files:**
- Create: `src/shared/screen-context.ts`, `src/renderer/src/features/voice/screen-context.tsx`, `src/main/voice/screen-context-store.ts`
- Modify: `src/shared/ipc-contract.ts` (`context:report`), handlers, preload, `src/renderer/src/app.tsx` (provider around the screen), `review.tsx` (report the focused document and section on focus), `apply-agent.tsx` (report the application)
- Test: `tests/unit/screen-context.test.ts`

**Interfaces:**
- Produces: `screenContextSchema = { screen: ScreenName; applicationId: uuid | null; document: 'resume' | 'letter' | null; section: string | null; selected: string[] /* ids, at most 50 */ }`; `useReportContext(partial)` hook; `ScreenContextStore.latest(): ScreenContext` (main, in memory, the last report from the main window only).

- [ ] **Step 1:** Write failing tests: the store keeps the last valid report; a report with more than 50 selected or an unknown screen is refused by the schema; reports from other windows are ignored (handler test).
- [ ] **Step 2:** Run; expect FAIL.
- [ ] **Step 3:** Implement; reports are debounced 200 ms in the renderer, and hold ids and section names only, never document text.
- [ ] **Step 4:** Run; expect PASS.
- [ ] **Step 5:** Commit `feat(voice): the screen tells main what is open and focused`.

### Task 9: "What changed" on the review screen

**Files:**
- Create: `src/renderer/src/components/applications/changes.tsx`
- Modify: `review.tsx` (the `Editor` adopts a newer edit-service version on `documents:changed`; `Versions` shows `cause`; Cmd/Ctrl+Z and Cmd/Ctrl+Shift+Z call undo and redo when focus is outside a text field), `src/renderer/src/lib/queries.ts`, `locales/en/applications.json` (or the namespace `review.*` lives in), the other 17 locales, `docs/release-notes/next.md`
- Test: `tests/e2e/review-changes.spec.ts` (axe in light, dark, RTL)

**Interfaces:**
- Consumes: Task 3's IPC and event; `diffDocuments`.
- Produces: `<Changes changes={DocumentChange[]} />`: a list headed "Alex changed: Summary, 2 bullets under Acme" (ICU plural), each change with before and after text (`dir="auto"`), removed text struck through **and** labeled "Removed:" (no color-only meaning), announced politely through `announcer.tsx`.

- [ ] **Step 1:** Write the failing E2E test: with an application at `review_documents`, call `documents:edit` through the test hook to shorten the summary; the review shows "Alex changed: Summary", the editor shows the new summary, Undo (button and Cmd/Ctrl+Z outside a field) brings the old one back; axe passes in light, dark and RTL.
- [ ] **Step 2:** `pnpm build && pnpm test:e2e -- review-changes`; expect FAIL.
- [ ] **Step 3:** Implement; write the English strings, translate them into the 17 languages by hand with the glossary, `pnpm i18n:translate --record`; add the release-note line "The review shows what Alex changed in your resume and cover letter, with Undo and Redo."
- [ ] **Step 4:** Run the E2E test and `pnpm i18n:check`; expect PASS.
- [ ] **Step 5:** Commit `feat(review): show what changed, with undo and redo`.

### Task 10: V0 close-out

- [ ] **Step 1:** Run `pnpm lint && pnpm typecheck && pnpm test && pnpm test:graph && pnpm i18n:check && pnpm build && pnpm test:e2e`; expect all green, the existing E2E suite unchanged.
- [ ] **Step 2:** Update `CLAUDE.md` Status: "Voice V0 done" with one line per extension point and its file.
- [ ] **Step 3:** Commit `docs: voice V0 done`, merge `voice` into local `main` (no push).
