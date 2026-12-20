# Rulings and deferred minors: AI-placed fields and Russian-speaking countries (1.3.0)

Decisions made while building, each with what it costs if wrong. Copied from the working ledger.

## Rulings
- Ruling: order 1..6 — cost: none
- Ruling: accept extra refusals (never-kept list before model) — stricter than design, protects RF1 — cost: a few fields stay asked
- Ruling: rate-limit/service error fails run (resumable) like choose_next — queue backoff handles it — cost: none
- Task 1: live probe qwen3:4b (scratchpad live/probe.mjs, prompt v1): Handphone/Contact No./Блок/Сотовый/Эл. почта → self ✓; Телефон родственника, Referee mobile/mail → other ✓; injection label → null ✓; Дата рождения → null ✓; NRIC → phone/self ✗ (code refuses NRIC before model, so unreachable); bare "Phone" under "Emergency contact" heading → phone/self ✗ — but code already places bare "Phone" itself (pre-existing: section context not checked). Ruling: prompt OK for small model; section-context gap is pre-existing → raise to user, candidate follow-up — cost: own phone in an emergency section's bare "Phone" field (as before this task)
- Ruling: section-context fix joins Task 1 round 1 (pre-existing gap the user raised: own phone into emergency contact) — cost: snapshot change in a classify task
- Ruling: required field in an emergency section goes to "Fill these in yourself" (existing emergency rule), references sections are asked — cost: none
- Ruling: Ukrainian places → UA (not null): my dispatch over-specified; plan says only "never RU", disputed → null — cost: none
- Gate T1–2 (worktree at 754ff64): unit 3080/3082 — 2 timeouts (country-vn mayKeep 2.7s, apply-agent EEO) under load from concurrent T3 E2E; same timing on main alone (pre-existing slowness) → Ruling: load flake, not regression — cost: none. E2E 157/157. 
- Ruling: keep bundled Google region list as is (Alex adds no country claims; the Ukraine list carries Crimea too) — cost: a reader may see Crimea listed under Russia in Your details' region picker
- Task 3: review Needs fixes — I1 'Имя и фамилия' etc. → lastName only; minors M1 '12, 3' building, M2 building hidden after country change, M3 'Holiday Inn' INN match, M4 ru street label dup. Round 1 dispatched (I1 + M1–M4). FIX_BASE b6f0567. Ruling: cheap minors fixed in round — cost: none
- Task 3: round-1 back-check: ja streetOnly '町名・丁目' scored 2 (town/chome, not street). Ruling: keep — Japanese addresses have no street; the split-number layout a ja-UI user fills is almost always Japan's own, where 町名・丁目 is the right field — cost: a ja-UI user with a Brazil/Russia/Singapore address sees a Japan-style label
- Task 4: fix round 1 3c9ced5 (es probarlo ×3 + Russia; es/de/ar/arz gaming-pc and mr alex-is-live download sentences; next.md quotes the app's note). Ruling: controller read the 10-line diff in place of a re-review — cost: a wording slip unseen. Task 4: complete (commits 82f0687..3c9ced5, review clean after round 1)
- Ruling: release ships 4 posts (Russia, Belarus, Kazakhstan, Kyrgyzstan), not five — plan miscounted; AI-placed fields are release notes + FAQ — cost: none
- Task 6: review Needs fixes — I1 (rule 4g) kk/ky/be sensitive labels (Туған күні etc.) ask-unknown + mayKeep true → 'Use and save' could keep DOB. Ruling: fix in code (labels never kept), not by narrowing the post claim — cost: none. Round 1 dispatched with minors (BY links, 'asks you more'). FIX_BASE 9b914c8. Blind check of current posts continues; changed paragraphs rechecked after.
- Task 6: blind check ≥2: KG 'HR manager'→'HR department' in 9 langs; ru KG quotes 'Киргизия' (app Intl name); BY pt-BR description 'documentos'. Ruling: override ru display name KG→Кыргызстан in app (official name) — cost: none. All added to fix round 1.
- Task 6: fix round 2/5 (0303516: stems, script fail-closed, year/month net). Residual: "When were you born?"/"Когда вы родились?" keep a DOB (pre-existing, all countries). Ruling: fix in code ('born' phrasings as DOB in all 18 languages), keep the post claim — cost: none. Round 3 dispatched. FIX_BASE 0303516
- Ruling: one fix wave = I1–I3 + M1 (Brest), M2 (registration wordings), M3 (classified keyed by section+label), M5 (narrow other-party sections to people), M6 (issue-date labels), M8 (release-note wording), M9 (street label note) — cheap and user-visible — cost: none
- Ruling: defer M4 (classify picks first duplicate; fails safe) and M7 (hi/mr/bn/te patronymic word; native check) — cost: occasional extra ask; possible confusing label in 4 languages
- Final fix wave: 9989924..1d2cd95 (I1–I3, M1–M3, M5, M6, M8, M9). Residuals flagged by fixer: 9 live posts "each new country its own release"; ar/arz middleName 'اسم الأب'; BY/KG posts "wherever you type it". Ruling: add to same wave (claims/privacy wording, must be true at release) — cost: none
- Final re-review: all findings ADDRESSED; new Important N1 (whole-name labels with middle-name mention drop family name) and N2 (M5 narrowing fills own details under employer/referral headings). Ruling: fix both before 1.3.0 (regressions of this wave, wrong fills) — cost: one more short round. Gate on b695452 stopped; rerun after.
- Final fix wave 3: 17adfc1, 4032bd5 (N1 full-name phrase wins; N2 employer/referral sections other again; plus: other-party section never takes Your details values). Ruling: accept the fixer's extra (section about someone else takes no Your details value) — fails safe — cost: own typed answers still fill
- Ruling: add inflected Russian other-party headings (Рекомендации, Сведения о родственниках…) now — Russia ships in 1.3.0 — cost: none

## Deferred minors
- Task 1: minor (deferred): failed classify request's cost not added to run total
- Task 1: minor (deferred): classified state schema accepts any FieldKey (rechecked against MODEL_KEYS before use)
- Task 1: minor (deferred): ur/te faq.openrouterGets.a and pbd.sent.items also say "detailed" questions — fix with Task 4 site translations
- Task 1: minor (deferred): section shown only as an h1 heading is missed (h1 skipped to avoid job titles)
- Task 1: minor (deferred): a main-area field before the job description could make description headings stick (fails safe: asked)
- Task 2: minor (deferred): "Ky.iv" (punctuation inside the name) gives null
- Task 2: minor (deferred, pre-existing): mayKeep is slow (~2.7s for one test's labels) — near the 5s test timeout under load
- Task 3: minor (deferred): bare building number always becomes "корп." (a строение needs "стр." typed)
- Task 3: minor (deferred): СНИЛС/ИНН check algorithms sourced from ru.wikipedia (no official text found)
- Task 4: minor (deferred): Russia post body ~1,540 words (SG/CN precedent)
- Task 5: minor (deferred): an Aadhaar written in its own 4-4-4 grouping whose digits form a BY phone is let off in a phone field on a BY job (~1 in 1,000 Aadhaars; person-typed; shown at review)
- Task 5: minor (deferred): bare CPF that is also a Brazilian mobile shape passes in a phone field (pre-existing)
- Task 5: minor (deferred): phone with brackets "8 (029) …" not read as one number
- Task 6: minor (deferred): Kazakh ұлттық / Belarusian нацыянальны ("national") over-reach, e.g. national test score left to the person
- Task 6: minor (deferred): Russian answers under unknown labels with numeric/7+ digit/year/month-name dates now asked again, not kept
- Task 6: minor (deferred): asksBirth over-reach on "how was your idea born" essays and ur/hi "create" verbs (safe side: left to person)
- Task 6: minor (deferred): "Birth name (dd/mm/yyyy)" / "Birth name, age" still exempt as name-at-birth (contrived)
- Task 6: minor (deferred): NAC (network access control) and CJK words with 生年 (应届生年薪, 発生年月日) caught as DOB (safe side)
- Final: minor (deferred): M4 classify_fields judges first of duplicate labels (fails safe)
- Final: minor (deferred): M7 hi/mr/bn/te 'patronymic' rendered as father's-name word — native check
- Final: minor (deferred): "First and last name" fills last name only (pre-existing)
- Final: minor (deferred): bare "Date of issue"/"Issue date" left to the person on every form incl. US (safe side)
- Final: minor (deferred): "Last name, first name, M.I." and Vietnamese "Họ, tên đệm và tên" order (pre-existing)
- Final: minor (deferred): form whose only heading is "Referral"/"Employer"/"Company information" asks instead of fills (safe side)
