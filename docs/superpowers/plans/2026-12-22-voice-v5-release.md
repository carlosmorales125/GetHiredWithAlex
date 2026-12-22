# Voice V5: Languages, Accessibility and the 2.0.0 Release Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Voice becomes visible to every user in all 18 languages, accessible and honestly described in the Privacy Policy, the site and a blog post, and the app is ready to release as Alex 2.0.0 (everything up to, not including, tag, push, publish and deploy, which wait for Carlos).

**Architecture:** No new subsystems. Remove the `ALEX_VOICE_UI` gate, finish the items parked for V5 in V1–V4, add the per-language phrase tables and quality notes, run the accessibility pass, update legal text and the site in the same change as the behaviour they describe (rule 4i, V-10), and prepare version 2.0.0 with release notes.

**Tech Stack:** Electron, React, i18next, Astro site, Vitest, Playwright, axe, Lighthouse.

**Spec:** `docs/VOICE_PLAN.md` sections 10–13a, 15 and the reminders at the end; `CLAUDE.md` rules 4i, 9, 12, 12b, 15, V-1..V-11, "Writing blog posts" and "Workflow".

## Global Constraints

- **Stop and ask before:** git push, creating or tagging a GitHub release, publishing a release, deploying the site, any OpenRouter spending. Everything else runs without stopping.
- **No spending:** translations (app strings, phrase tables, site strings, blog post) are done by hand by Claude with `scripts/i18n/glossary.json` and recorded (`pnpm i18n:translate --record`; for the blog, the same checks `pnpm blog:translate` runs, without calling a model). Never run `pnpm i18n:translate` or `pnpm blog:translate` against OpenRouter.
- **Rule 4i / V-10:** every privacy or behaviour claim on the site and in `legal/privacy.md` matches the code at the commit it lands in.
- **Rule 9:** `legal/privacy.md` must name every voice data flow: OpenRouter speech-to-text and text-to-speech (opt-in), the GitHub release downloads of voice models (and the redirect host `objects.githubusercontent.com` / `release-assets.githubusercontent.com`), that with cloud listening everything heard after voice detection is sent even with "only when I say 'Alex' first", company names and job titles in command requests to the command model. Bump its version; Alex asks for acceptance again.
- **V-8:** no gendered words for Alex or its voices in any language. **V-4:** every spoken reply also shown as text.
- **Rule 12b:** every site page and string in 18 languages; RTL; axe; Lighthouse 95+.
- Release notes: user-visible changes go into `docs/release-notes/next.md` from this phase on (voice becomes visible).

## Review Focus

1. **A user who updates from 1.5.0:** voice is off, nothing listens, the existing E2E suite passes unchanged, data migrates (new tables only), the new User Agreement/Privacy version is asked once. Test in Task 7.
2. **A screen reader user turns Voice mode on:** spoken replies default off, every reply reaches the live region, the panel is reachable by keyboard. Test in Task 3.
3. **A Telugu-interface user opens Settings → Voice:** sees the honest quality note and the suggestion to type or use cloud speech; the fast path understands at least "stop listening" and "undo" in Telugu. Test in Task 2.
4. **The site's `/voice` page and Privacy by design Voice section say exactly what the app does** (5-minute idle default, off at start, audio never saved, cloud opt-in): a test compares the site's stated defaults with `src/shared` constants. Test in Task 5.
5. **Commands go to another application's form than the one on screen:** the reply names the company. Test in Task 1.

---

### Task 1: Show voice to everyone, and the items parked for V5

**Files:** `src/main/environment.ts` and every `voiceUiShown` use (the gate goes; `ALEX_VOICE_UI` removed), `features/voice/*`, `components/applications/apply.tsx`, `services/command-executor.ts`, `services/history*`, `features/voice/voice-models-list.tsx`, `features/voice/voice-settings.tsx`, locales, tests that set `ALEX_VOICE_UI`.

**Do (each with a test):**
- Remove the gate: Voice mode button, listening bar, pill, panel, Settings → Voice, the "together" choice and model downloads show for everyone. Voice mode stays off at every start (V-6).
- A Stop button in the Ask Alex panel for a running or waiting edit run (calls the existing `cancel_edit` path).
- Replies name the company when a browser command went to a form other than the open application's; one-company forms no longer get "no form is being filled".
- History totals include voice spend (`llm_usage` task `voice`) as its own column or line; the panel shows "voice commands left today" when the free daily limit applies.
- The Voice mode tooltip closes on Escape when opened by hovering (WCAG 1.4.13).
- The model list shows "downloading" (with progress), not "missing", during a download.
- A stale `cloud_not_ready` problem clears after switching to local engines.
- The "Chosen by Alex" (default) voice row is labelled as such in Settings → Voice.
- The screen context reporter doesn't run during first setup.
- The fill log marks a work-phone fill as "Your details", not the person's words.

- [ ] Steps: failing tests → implement (+ strings ×18 by hand, recorded) → `pnpm lint && pnpm typecheck && pnpm test && pnpm test:graph && pnpm i18n:check && pnpm build && pnpm test:e2e` (rerun flaky non-voice specs alone) → commit `feat(voice): Voice mode for everyone`.

### Task 2: Every language: phrase tables, stop words, document names, quality notes

**Files:** `src/main/harness/voice/phrases/<code>.ts` for the 17 other languages (and `index.ts`), `src/worker/voice/filters.ts` (stop words per language), `resolve-document.ts` (`documentNamed` per language), `src/shared/voice-quality.ts` (per-language quality: `good | fair | poor` per engine, with the reason), Settings → Voice note, `build/` macOS `InfoPlist.strings` for `NSMicrophoneUsageDescription` in each language electron-builder supports, the Russian "Alex heard" wording.
- Phrase tables: the same intents as `en.ts` (stop listening, undo, redo, show changes, read it, approve them, next page, what's left, where is submit, continue, stop, skip the optional questions, pause/resume queue, help), translated by hand, natural spoken forms (2–4 variants each), no submit words, checked by a test that every table has every intent and none matches any `SUBMIT_WORDS` of its language.
- Quality notes: `poor` for local te, mr, arz (spec), `fair` where Whisper small is the only local model, `good` for en; the note suggests typing or OpenRouter speech; shown in Settings → Voice and the first-time notice for that language.
- A voice eval set: `tests/evals/voice/` with ~20 commands per language synthesized by the bundled Piper voices where one exists (en, es, fr, de, pt-BR, pt-PT, ru, ur, vi, zh-Hans) and text-only (fast path + fake interpret) for the rest; `pnpm eval:voice` reports word error rate and command accuracy per language and engine into `report.md`. Opt-in, like `pnpm eval`; not in CI. Run it once locally for the Piper languages and put the numbers in the report; set `voice-quality.ts` from them.
- Default model sizes per machine: keep Moonshine tiny for en, Whisper small elsewhere; note in the report that RAM/GPU-based sizing waits for measurements on Windows and Linux.

- [ ] Steps: failing tests (every table complete; no submit words; Telugu "stop listening" fast path; quality note shown for te) → implement → tests and `pnpm eval:voice` (local, Piper languages) → commit `feat(voice): speak to Alex in every language`.

### Task 3: Accessibility pass

**Files:** `tests/e2e/a11y.spec.ts` (panel open, Settings → Voice, listening bar, pill window, apply choice, review with badge; light, dark, high contrast, forced colors, LTR, Arabic, pseudo-RTL), `tests/e2e/keyboard.spec.ts` (Voice mode on and off, panel, typed command, Stop, confirm read-back by keyboard only), `docs/accessibility-checklist.md`.
- Fix every violation found. Screen reader default: replies off while a screen reader runs; the panel's live region announces each reply once.

- [ ] Steps: write the checks → run → fix → pass → commit `test(voice): accessibility pass on voice screens`.

### Task 4: Privacy Policy and User Agreement

**Files:** `legal/privacy.md` (new Voice section and the flows in Global Constraints; version bump), `legal/terms.md` only if needed (voice adds no obligations: likely unchanged; say so), `src/shared/legal-text.ts` users, the site test that app and site render the same files.
- [ ] Steps: write → `pnpm test` (legal tests) and `pnpm site:check --no-lighthouse` → commit `legal: voice in the Privacy Policy (version N)`.

### Task 5: The site: `/voice`, Home band, Privacy by design Voice section

**Files:** `site/src/pages/[lang]/voice.astro` (and the default-language route the site uses), Home band, Privacy by design section, nav "Voice", FAQ entries linking `/voice`, download page (2.0.0, size from `pnpm size:check`, requirements), sitemap, OG image for `/voice` (`site/public/og-voice.png`, drawn like `og.png`; if a hand-drawn image can't be produced, reuse `og.png` and note it), `site/src/i18n/<code>.json` ×18 by hand, `scripts/i18n/site-sources.json`.
- Content per spec section 13a; screenshots in light and dark from the built app (Playwright screenshots of the real UI, decorative or with alt text); no demo video yet (say so in the report; a transcript-ready video is Carlos's to record).
- A site test compares stated defaults (5-minute idle, off at start) with `src/shared` constants.

- [ ] Steps: build pages → `pnpm site:check` (all checks incl. Lighthouse) → commit `site: Talk to Alex`.

### Task 6: The "Talk to Alex" blog post

**Files:** `site/src/content/blog/en/talk-to-alex.md` and 17 translations (by hand, same checks as `pnpm blog:translate`: front matter, links, images, headings, "Alex" untranslated), `draft: true` until the release.
- [ ] Steps: write (800–1,500 words, claims match the app, links `/voice`, `/download`, `/privacy-by-design`) → translate → `pnpm site:check` → commit `blog: Talk to Alex (draft)`.

### Task 7: Alex 2.0.0, ready to release

**Files:** `package.json` (`2.0.0`), `docs/release-notes/next.md` → `docs/release-notes/v2.0.0.md` with the headline "Alex 2.0: Talk to Alex" and the four areas (Voice mode, editing documents by voice, applying together by voice, privacy), `CLAUDE.md` Status (Voice done, 2.0.0 ready to release; still-to-check list), README.
- [ ] Steps: upgrade test from a 1.5.0 database (migrations add only; settings defaults; legal re-asked once) → full suite (`pnpm lint && pnpm typecheck && pnpm test && pnpm test:graph && pnpm i18n:check && pnpm build && pnpm test:e2e && pnpm site:check`) → `pnpm package` (mac) and `pnpm size:check` → commit `release: Alex 2.0.0 (not yet tagged)`.
- [ ] **Stop:** report to Carlos and ask before tagging, pushing, publishing the release, flipping the blog post's draft flag and deploying the site.
