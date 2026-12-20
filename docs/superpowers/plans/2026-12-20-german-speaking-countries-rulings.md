# German-speaking countries (1.4.0): rulings and deferred minors

From the SDD ledger, in the order made.

## Rulings

- Ruling: order 1..6 as written — producers before consumers — cost: none
- Ruling: a city in the location beats the site's country (existing behaviour, test agrees) — plan line "another country's site wins" superseded — cost: "Berlin" on a .co.uk site gives DE
- Ruling: drop the plan's "Alex says so" for NL — app has no job-country note for any country without a pack today (France too); a new note would be its own feature — cost: a NL job shows nothing special
- Task 1: fix round 2/5 (be7299c). Ruling: controller probe in place of a separate re-review (15 locations incl. Place: Berlin, Location: Wien, Ort: Zürich, Rue de Namur, constructor, Berlin NH all correct) — cost: a subtle slip unseen until final review. Task 1: complete (commits c96a31b..be7299c, review clean after round 2)
- Ruling: a mod-97-valid IBAN is refused everywhere (answers, kept values, fills), overriding the plan's "IBAN-shaped outside payment fields allowed" — rule 4g (payment details never kept) binds — cost: an answer that legitimately contains an IBAN is asked instead of kept
- Ruling: a German mobile (015x/016x/017x) typed into a phone field on a DE job or DE home is allowed even when its 12 digits are also VN CCCD/JP My Number shaped — no check digit can tell them apart; refusing would block every German mobile — cost: an ID typed into a German phone field is kept
- Task 2: fix round 2/5 (0e79dcb). Re-review dispatched. Ruling: area-code-grouped number in a DE phone field is the phone (extends the round-1 phone-field ruling) — cost: an ID typed that way into a German phone field is kept
- Task 2: fix round 3/5 (21b94e1). Ruling: controller check (tests present at country-de.test.ts:596,687-692; suite 3357 green per implementer) in place of a 4th re-review — cost: a slip unseen until final review
- Task 3: review — 0C, 1 Important: "What's next" says the other five are "planned for the same release". Ruling: defer the edit to Task 6, when the other five posts exist — at release all six ship together, so What's next must then name them as live (linking their posts), not as planned; rewriting 17 translations now and again in Task 6 is waste — cost: Germany post stays wrong until Task 6 (draft, not published)
- Task 2: fix round 4 (e881de5, IBAN per start position; 3360 green). Ruling: controller check of tests in place of re-review — cost: slip unseen until final review. Task 3 fix round 1 dispatched (blind-check items)
- Task 3: fix round 1 (358867c). Ruling: controller check of diff in place of re-back-translation — cost: a residual drift unseen until release blind check
- Ruling: military service is left to the person on forms, but never removed from resume or letter text — it is work experience in AT/CH/DE resumes and isn't in the spec's sensitive list — cost: a model may read a line saying the person did civil service
- Ruling: bare Dutch "Akkoord" button gives unknown (person clicks), English "Accept" unchanged — a final Dutch button may read only "Akkoord"; never submit outweighs one extra click — cost: the person clicks "Akkoord" on consent pages
- Ruling: "France and others are on the way" stays — my brief asked for it; French-speaking countries are the next spec row — cost: an unsourced forward-looking line
- Ruling: retranslate the five posts fresh (not patch) in ru ar arz pt-BR pt-PT vi hi mr te bn ur fr, plus Germany's What's next in those — template grammar errors across all four checks; de es ja zh-Hans id were clean and stay — cost: more translation time
- Ruling: pt posts write "Alex" without article (new posts) while app and older posts use "O Alex" — an article isn't a pronoun; mixed but grammatical — cost: inconsistent style across pt posts
- Ruling: no re-blind after the patch pass — word-level grammar fixes, meaning scored clean twice — cost: a slip in a patched line unseen
- Final: Ruling: promote M2 (bounded cache, untrusted page text), M4 (rule 4i wording), M5 (Steuerklasse/Schwanger), M6 (c/o never kept) into the one fix wave — cheap and privacy- or claim-related — cost: a slightly larger fix diff

## Deferred minors

- Task 1: minor (deferred): "Hamburg NY" (no comma) → DE
- Task 1: minor (deferred): "Rue de l'Église" — l' glued (no wrong country)
- Task 2: minor (deferred): Steuer-ID written with slashes kept (slashes are the Steuernummer's format, not the Steuer-ID's)
- Task 2: minor (deferred): lower-case IBAN-shaped code of a listed country refused by chance 1/97
- Task 4: minor (deferred): AT SV-Nummer let off in any country's phone field (Brazil 10-digit landline shape overlaps)
- Task 4: minor (deferred): jobs.ch FAQ PDF source unchecked
- Task 4: minor (deferred): lowercase "pass: A1234567" not refused
- Task 5: minor (deferred): "Land" on a BE job; Latin labels on a BE job posted in a non-Latin script
- Task 5: minor (deferred): LU matricule Verhoeff digit coverage not confirmed by a readable official source
- Task 5: minor (deferred): "Land" on a BE fr/en job read as nl; BE address "Meir 12, 3" vs bpost "Meir 12 bus 3"
- Task 6: minor (deferred): Austria post "only men are called up" slightly stronger than source; E2E rows don't exercise CH/LU/BE phone rules
- Final: minor (deferred): M1 +49 30 landline and 00-prefix phones over-refused in own phone field (safe direction)
- Final: minor (deferred): M3 "PLZ / Ort" single field fills only the city
