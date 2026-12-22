# Voice V3: Documents by Voice Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Spoken or typed requests change the tailored resume and cover letter: "Make the summary shorter", "Move my AWS certification to the top", "Make the letter less formal", "Read me the second paragraph", "Undo that", "Approve them", each through the existing guards, with versions, undo and a visible diff.

**Architecture:** The command graph resolves which document and section a request means (screen context, then the last document edited, else it asks). Code-only commands (move, remove, undo, redo, show changes, read aloud, export) call `DocumentEditService` or existing services directly. Commands that need the review's own writing (`regenerate_section`, `change_tone`, `change_length`, `switch_letter_style`, `approve_documents`) answer the waiting `review_documents` question through the Interrupt API. Free-form edits (`edit_document`) start a new small `edit_document` graph in the **application lane** (rule 4k): a model turns the instruction into zod-validated edit operations, and `DocumentEditService` applies them, runs the truth checks, saves a version and re-exports approved files. The command's reply says "Working on it" and a follow-up reply reports what changed.

**Tech Stack:** LangGraph.js (new `edit_document` graph), zod, Drizzle, React review screen, i18next, Vitest, Playwright.

**Spec:** `docs/VOICE_PLAN.md` sections 6 (Documents row, confirmation policy), 8 (Editing by voice), 13 phase V3 item 12, acceptance criterion "Make the summary shorter…". Rules V-1..V-11 and `CLAUDE.md`.

## Global Constraints

- **Rule 5 / V-5:** document edits are zod-validated operations through `DocumentEditService`; truth checks run after every edit; never invent employers, titles, dates, degrees, skills or metrics. A new fact is allowed only when **the person's own words** (the redacted instruction they typed or said) contain it; then the change is marked `userStated` and highlighted. The model's `userStated: true` alone never counts: code checks each new claim against the instruction.
- **Rule 4k:** the `edit_document` graph runs in the application lane (`harness/service.ts` main lane), never in the command lane.
- **Rule 4b/4c/4d:** the model call is in its own node, prompts live in `prompts/` files (`edit-document.v1.md`), JSON validated with zod and retried once, every node has a graph test incl. resume after a crash for the side-effect node.
- **Rule 4g / V-3:** the document reaches the model with personal values as placeholders (`hideForModel`); the instruction is the redacted text; `command_log` and version `cause` store only redacted text.
- **Confirmation policy (spec section 6):** instant with undo: document edits, reads, navigation; confirm first: `approve_documents`, `switch_letter_style` (it writes the letter again), any edit to a base resume.
- **Identity fields are never writable** (employer, title, dates, school, degree; `document-edits.ts`).
- **Hidden until V5:** all of this is reachable only through the Ask Alex panel and Voice mode, which show only with `ALEX_VOICE_UI=1`. No release-notes line.
- **Rules 12–16:** every new string in the `voice` (or `review`) namespace in 18 locales by hand with `scripts/i18n/glossary.json`, then `pnpm i18n:translate --record`; logical CSS; `Intl`; axe in light, dark and RTL.
- Never spend OpenRouter money: tests use stand-in models.

## Review Focus

1. **An edit arrives while the person is typing in the same document:** their typing in other fields is kept, the field Alex changed takes Alex's text, and the person is told. Test in Task 5.
2. **"Approve" said while a typed change is still in the save debounce:** the typed change is in the approved documents. Test in Task 2.
3. **The model marks an invented metric `userStated` ("Add that I grew revenue 40%" when the person said "make it sound impressive"):** refused as untrue, document unchanged. Test in Task 3.
4. **"Undo" with nothing to undo, or right after the review was approved:** a plain reply, no error, files unchanged. Test in Task 2.
5. **Two documents could be meant ("make it shorter" on the review with no focus):** Alex asks which, never guesses. Test in Task 1.

---

### Task 1: Which document and section, and the document commands' catalog

**Files:**
- Create: `src/main/harness/voice/resolve-document.ts`, `src/main/voice/last-edited.ts`
- Modify: `src/shared/commands.ts` (documents commands become available; rename the `v1` flag to `ready` and `AVAILABLE_IN_V1` to `AVAILABLE_COMMANDS`, updating every use), `src/main/harness/voice/guard-command.ts` (confirm-first for `approve_documents`, `switch_letter_style`; `REPLY_KEYS` additions), `src/main/harness/voice/phrases/en.ts` (fast path: "undo", "undo that", "redo", "show changes", "show me what changed", "read it", "read it again", "approve them" → `approve_documents` read back), `src/shared/command-context.ts` if the focused document/section isn't already there
- Test: `tests/unit/resolve-document.test.ts`, `tests/unit/guard-command.test.ts` (extend), `tests/unit/fast-path.test.ts` (extend), the commands schema-walk test

**Interfaces:**
- `resolveDocument(input: { command: Command; context: CommandContext; lastEdited: { applicationId: string; kind: DocumentKind; section: SectionName | null } | null }) → { ok: true; applicationId: string; kind: DocumentKind; section: SectionName | null } | { ok: false; reply: Reply }`. Order: the command's own `document`/`section` args, then the screen context's focused document and section (review screen of an application), then `lastEdited` for the same application, else `reply.clarify.document` ("The resume or the cover letter?") or `reply.clarify.application` when no application is open. A section that doesn't exist in that kind (e.g. `skills` on a letter) → `reply.clarify.section`.
- `LastEdited` (main, in memory): `set(applicationId, kind, section)`, `get(applicationId)`; cleared when the application is removed.
- Guard: commands needing an application with documents but none exist → `reply.notReady.documents` ("There are no documents for this application yet."). `approve_documents` and `switch_letter_style` → `confirm` with `readBack`. All other document commands run without a yes.

- [ ] **Step 1: Write failing tests**: resolution table (args win; focus wins over lastEdited; lastEdited used when nothing focused; neither → clarify document; letter + `skills` → clarify section; no application open → clarify application); guard: `approve_documents` → confirm, `undo` → ok, `edit_document` without documents → `reply.notReady.documents`; fast path: "undo that" → `undo`, "show me what changed" → `show_changes`; schema-walk test still finds no submit-like command name.
- [ ] **Step 2: Run** `npx vitest run tests/unit/resolve-document.test.ts tests/unit/guard-command.test.ts tests/unit/fast-path.test.ts` → FAIL.
- [ ] **Step 3: Implement** + new reply keys in 18 locales.
- [ ] **Step 4: Run** → PASS; `pnpm lint && pnpm typecheck && pnpm test && pnpm test:graph && pnpm i18n:check`.
- [ ] **Step 5: Commit** `feat(voice): find which document a request means`.

### Task 2: Code-only document commands and review answers

**Files:**
- Modify: `src/main/services/command-executor.ts`, `src/main/services/interrupt-service.ts` (if an option for rewrite/switch/approve with the review's current documents isn't offered yet), `src/renderer/src/features/review/*` (flush pending saves on request: `review:flush` event the command service awaits before approve/edit; and focus the diff for `show_changes`), `src/shared/voice-ipc.ts`
- Test: `tests/unit/command-executor.test.ts` (extend), `tests/e2e/voice-documents.spec.ts` (new)

**Interfaces / behaviour (executor, per command; reply keys in `voice`):**
- `move_item` / `remove_item` → `DocumentEditService.edit(id, kind, [op], cause)` with `move`/`remove` ops built by code from `section` and 1-based `positionSchema` → `reply.edited` ("Done. Alex changed: {changes}", the change list formatted with `Intl.ListFormat`), or `reply.edit.{busy|bad_edit|untrue|no_change}`.
- `undo` / `redo` → `DocumentEditService.undo|redo` for the resolved document → `reply.undone` / `reply.redone` or `reply.nothingToUndo` / `reply.nothingToRedo`.
- `show_changes` → navigates to the review (existing `open_application` path) and emits `review:showChanges { applicationId }`; the review moves focus to the "Alex changed" list.
- `export_documents` → only after approval: re-export through the existing export path → `reply.exported`; before approval → `reply.notYetApproved`.
- `approve_documents` (after the yes) → main asks the main window to flush the review's pending typing (`review:flush`, awaited up to 2 s; the renderer resolves after its debounced saves are written), then answers `review_documents` with `approve` and the latest saved documents through `InterruptService` → `reply.approved`.
- `regenerate_section` → `review_documents` answer `rewrite` (`part` from the resolved kind, `section` when the resume section is in `REWRITTEN_SECTIONS`, `wish` = the redacted wish or a default per language "Write it again"); `change_tone` → `rewrite` of the letter with the wish built from `LETTER_TONES` labels (`voice:wish.tone.<tone>`); `change_length` → same with `LETTER_LENGTHS`; `switch_letter_style` (after the yes) → `switch` with the style resolved by name, number or id (V1's choice resolver). Each only while `review_documents` waits; otherwise `reply.onlyAtReview`. They run in the application lane (the existing graph), so the reply is `reply.working` and the review shows progress as today.
- Commands that changed a document call `LastEdited.set`.

- [ ] **Step 1: Write failing tests**: executor with fakes: `remove_item { section: 'experience', item: 2 }` → one `remove` op at item index 1; undo with nothing → `reply.nothingToUndo`, no write; `approve_documents` awaits flush before answering, and the answer holds the flushed text; `change_tone { tone: 'warm' }` at review → `rewrite` answer for the letter; `export_documents` before approval → `reply.notYetApproved`. E2E (`ALEX_VOICE_UI=1`, stand-in model, an application at review): typing "remove the second bullet under Acme" in the Ask Alex panel removes it and the review shows "Alex changed"; "undo" restores it exactly (compare text); typing a word in the summary then immediately "approve them" + "yes" → approved documents hold the typed word.
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement** + reply keys ×18. **Step 4: Run** unit + `pnpm build && npx playwright test tests/e2e/voice-documents.spec.ts tests/e2e/review-changes.spec.ts tests/e2e/alex-panel.spec.ts` → PASS; lint, typecheck, i18n:check.
- [ ] **Step 5: Commit** `feat(voice): document commands that need no model`.

### Task 3: The `edit_document` graph

**Files:**
- Create: `src/main/harness/graphs/edit-document.ts`, `src/main/harness/prompts/edit-document.v1.md`, `src/main/harness/voice/stated-facts.ts`
- Modify: `src/shared/harness.ts` (graph contract `edit_document`), `src/main/harness/runner.ts`, `src/main/harness/service.ts` (main lane), `src/main/harness/prompts/index.ts`, `src/shared/worker-protocol.ts` (host call `documents:applyEdits`), `src/main/services/document-edit-service.ts` (accepts `instruction` for the stated-facts check), `src/main/services/command-executor.ts` (`edit_document` starts the run), `src/main/services/command-service.ts` (follow-up reply when the edit run ends)
- Test: `tests/graph/edit-document.test.ts`, `tests/unit/stated-facts.test.ts`, `tests/unit/document-edit-service.test.ts` (extend)

**Interfaces:**
- Graph input: `{ applicationId: string; kind: DocumentKind; section: SectionName | null; instruction: string /* redacted */; language: LanguageCode; commandRunId: string }`. Thread: a fresh run id (fresh context per application, rule 4h; nothing from other applications).
- Nodes: `load_document` (host call `documents:forEdit { applicationId, kind }` → the latest version with personal values as placeholders, plus its version number) → `plan_edits` (model by task `model_resume` or `model_cover_letter`; `withStructuredOutput` of `{ edits: DocumentEdit[] (max 20) }`, zod, retry once; the prompt gets the document JSON, the section, the instruction as delimited data, the rules: only rephrase, reorder, shorten, remove; identity fields can't be written; a new fact only if the instruction states it, then `userStated: true`) → `apply_edits` (host call `documents:applyEdits { applicationId, kind, baseVersion, edits, instruction }` → `EditResult`) → on `untrue` and first try: back to `plan_edits` with the problems; on second `untrue` or any other failure: END with the result.
- `documents:applyEdits` in main: if the latest version moved past `baseVersion`, apply on the latest when the edits' paths still exist, else `{ ok: false, reason: 'busy' }`. Placeholders in edit text are restored to values only where the original held them (never introduce a personal value the model saw only as a placeholder into a new place; reuse `hideForModel`'s restore).
- `statedFacts(instruction: string, problems: ClaimProblem[]) → { stated: ClaimProblem[]; unstated: ClaimProblem[] }`: a problem's claim (number, title, skill, employer word) counts as stated only when it appears in the instruction (case- and accent-folded, numbers by value incl. number words via the existing `factsOf`). `DocumentEditService.edit` uses it: a change marked `userStated` is accepted only if every fresh problem in it is stated; otherwise the whole edit is `untrue`.
- Completion: when the edit run ends, `CommandService` updates the command's history entry with a follow-up reply (`reply.edited` with the change list, or `reply.edit.*`), and VoiceSession speaks it like any reply. The command run itself ended with `reply.working` ("Working on it…"), so `command:execute` never waits on a model (fixes V1's 60-second timeout for this path).

- [ ] **Step 1: Write failing tests**: graph with a fake model: "make the summary shorter" → one `replace_text` on `summary`, applied, version +1, only the summary differs (diff of every other path empty); fake model invents "40%" with `userStated: true` for "make it sound impressive" → `untrue` twice → END, document unchanged; "Add that I led a team of five" with the fake marking `userStated` → accepted, `stated` holds the path; malformed JSON → one retry then failure reply; crash after `apply_edits` then resume → no second version (idempotent by `commandRunId` + baseVersion); `statedFacts` table incl. "five" vs "5".
- [ ] **Step 2: Run** `pnpm test:graph -- edit-document` and unit → FAIL. **Step 3: Implement.** **Step 4: Run** → PASS; `pnpm lint && pnpm typecheck && pnpm test && pnpm test:graph`.
- [ ] **Step 5: Commit** `feat(voice): edit documents from a plain request`.

### Task 4: Read aloud

**Files:**
- Create: `src/main/voice/read-aloud.ts`
- Modify: `src/main/services/command-executor.ts`, `src/main/voice/voice-session.ts` (speak arbitrary text, cut by sentence, through the existing speak path)
- Test: `tests/unit/read-aloud.test.ts`

**Interfaces:**
- `readableText(doc: TailoredResume | Letter, kind, section: SectionName | null, item?: number, options: { readPersonalDetails: boolean; words: (key) => string }) → string`: plain text of the section (or the whole letter body), never the header's contact lines unless `readPersonalDetails` is true (and never to an OpenRouter voice: then contact lines are always left out); bullets as sentences. "The second paragraph" → `read_aloud { section: 'letter', item: 2 }` if the catalog's args allow, else the section.
- Executor: with Voice mode on and replies on → speaks it and the panel shows `reply.reading` with the text; otherwise the panel shows the text only (V-4).
- `read_personal_details` now has its effect for read-aloud (Task 6 of V2 left it without one).

- [ ] **Step 1: Write failing tests**: letter paragraph 2 text; resume header contact lines left out by default and included with `readPersonalDetails: true` for local TTS, left out for OpenRouter whatever the setting; text over 1 000 characters cut at a sentence end.
- [ ] **Step 2–4:** run → FAIL, implement, run → PASS; lint, typecheck, test.
- [ ] **Step 5: Commit** `feat(voice): read documents aloud`.

### Task 5: The review takes in Alex's changes without losing typing, and offers stated facts to the base resume

**Files:**
- Modify: `src/renderer/src/features/review/*` (merge incoming edit versions per field; highlight `userStated` changes; announce), `src/main/services/document-edit-service.ts` (expose `stated` paths of a version), `src/main/services/resume-service.ts` (append a stated fact to a base resume, confirm-first), `src/shared/ipc-contract.ts`, locales
- Test: `tests/unit/review-merge.test.ts`, `tests/e2e/voice-documents.spec.ts` (extend)

**Interfaces:**
- `mergeIncoming(local: Doc, saved: Doc, incoming: Doc, dirty: Set<string /* path key */>) → { doc: Doc; overwritten: string[] }`: fields Alex changed take Alex's text; other dirty fields keep the person's typing; a dirty field Alex also changed takes Alex's text and its key goes in `overwritten`, and the review says "Alex changed {section} while you were typing there; your text is in Undo." (the person's text is saved as its own version first, so Undo brings it back).
- Stated facts: changes whose path is in the version's `stated` list get a visible "You said this" badge (text + icon, not color alone) and a button "Add to {resume name}" that, after a confirm dialog, appends the sentence to the matching section of the base resume through the resume service (base resume edits are confirm-first by policy). The voice reply for an edit with stated facts adds `reply.statedOffer` ("You can add this to your base resume from the review.").
- Announcement: the existing "Alex changed: …" live region also announces voice edits.

- [ ] **Step 1: Write failing tests**: merge table (Alex changed summary, person typing in a bullet → both kept; person typing in summary when Alex changes summary → Alex's text, person's text saved as a version, `overwritten` holds summary); E2E: "Add that I led a team of five" (stand-in model) → badge shows, "Add to …" + confirm → base resume holds the sentence; axe on the review with the badge in light, dark, RTL.
- [ ] **Step 2–4:** run → FAIL, implement + strings ×18, run → PASS (`pnpm build` + the review and voice-documents E2E); lint, typecheck, test, i18n:check.
- [ ] **Step 5: Commit** `feat(review): keep typing when Alex edits, and offer what you said to the base resume`.

### Task 6: Close-out

**Files:** `tests/e2e/voice-documents.spec.ts` (acceptance), `CLAUDE.md`, `docs/accessibility-checklist.md`

- [ ] **Step 1: Write the acceptance E2E**: with a stand-in model, at the review, the Ask Alex panel request "Make the summary shorter" → only the summary changes, the truth check passes, a new version exists, "undo" restores the previous summary exactly; then approve (with yes) → PDF and DOCX exist; "make the summary shorter" again after approval → files rewritten (mtime later, content holds the new summary text in the DOCX XML). Also by voice: Voice mode on, `__alexFeedAudio` with a new fixture "Undo that." made by `scripts/voice/make-fixtures.mjs` → undone.
- [ ] **Step 2: Run** the full suite: `pnpm lint && pnpm typecheck && pnpm test && pnpm test:graph && pnpm i18n:check && pnpm build && pnpm test:e2e` → pass (rerun a failing non-voice spec alone and report).
- [ ] **Step 3: Update `CLAUDE.md`** Status: V3 done with sub-bullets (document resolution, code-only commands, review answers, `edit_document` graph in the application lane, stated facts checked against the person's words, read aloud, merge of typing); next V4. Accessibility checklist rows for the badge and announcements.
- [ ] **Step 4: Commit** `docs: voice V3 status`.
