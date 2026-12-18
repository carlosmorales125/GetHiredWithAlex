# Bangladesh and Pakistan: rulings and deferred findings

Decisions made while building (plan `2026-12-18-bangladesh-pakistan.md`), copied from the run's ledger.

## Ledger

```
# SDD ledger — plan: /Users/carlos/AI-Agents-Projects/GetHiredWithAlex/docs/superpowers/plans/2026-12-18-bangladesh-pakistan.md
User (2026-12-18): "keep going on country support… keep adding more countries" — standing: make the calls, merge green tasks to local main, never push without asking.
Pre-flight: Task 1 (job country) independent; Task 2/4 consume field-labels, yourselfReason, removeForbidden, address.registered as built in next-countries; Task 3/5 consume packs from 2/4. No conflicts.
Ruling: order 1,2,3,4,5 — producers before consumers — cost: none
Task 1: dispatched (BASE c85cac9, sonnet)
Task 1: implementer DONE ad9aac0; review: spec ✅, Needs fixes; Important: Punjab skip drops IN for unlisted Punjab towns. Ruling: bare "Punjab" → null (both countries have one; Pakistan's is larger) and "<town>, Punjab" reads by the town via longer city lists — cost if wrong: an unlisted Indian Punjab town gives no job country (no country pack, fails safe). Fix round 1/5 (same implementer)
Task 1: round 1 done 69bd9c5 (RED shown). Ruling: controller verified the 21-line list-only fix diff directly instead of a re-review — cost if wrong: a bad city name slips in. Task 1: complete (commits c85cac9..69bd9c5, review clean after round 1)
Task 2: dispatched (BASE 69bd9c5, opus)
Task 2: implementer DONE_WITH_CONCERNS 42179ef (Permanent Address registered-only on IN forms too; 13-digit 1-8 refused as CNIC; resume avoid; some sources search-only)
Task 2: review spec ❌ (13-digit order numbers refused), Needs fixes; Important 1 CNIC shape too broad. Ruling: narrow per reviewer (no "+" runs; ungrouped 13 digits only as whole value, after an ID name, or 5-7-1) — cost if wrong: a CNIC typed bare inside other text slips past the shape check (labels still catch it). Ruling: India pack address.registered = true so Indian users can mark a permanent address; US keeps asking — cost if wrong: an Indian Your details shows a second address form. Fix round 1/5 (same implementer)
Task 2: round 1 done 2cc6c86 (CNIC narrowed; India registered:true; 'Ref 2019 2024 12345' still refused by pre-existing My Number check — minor (deferred): pre-existing JP My Number shape refuses a year-year-number reference)
Task 2: re-review 1: items 1-3 ADDRESSED; new Important: unlabelled/wordy CNIC fails open (also security-review MEDIUM). Ruling: refuse a lone 13-digit cnic() run by default, let off only after '+', inside longer runs, or after non-ID label words (order/ref/invoice/tracking/timestamp/EAN…) — privacy over convenience — cost if wrong: an unlabelled 13-digit non-ID number in an answer is refused and asked. Fix round 2/5
Task 2: re-review 2 ADDRESSED; new Important: 'Reference: my ID <cnic>' let off. Fix round 3/5: nearest label wins (ID word nearer than let-off word refuses)
Task 2: round 3 done cd34726. Ruling: 'Txn ID <13 digits>' refused (ID word nearer than let-off word) — cost if wrong: a transaction ID of 13 digits is asked instead of kept
Task 2: re-review 3 ADDRESSED. Task 2: complete (commits 69bd9c5..cd34726, review clean after 3 rounds; full gate runs with Task 3). Ruling: Task 2 merges with Task 3 after one full gate (Task 2 changes India's Your details) — cost: an E2E break found one task later
Task 3: dispatched (BASE daa108b, opus)
Task 3: implementer DONE 6193514,1eb9661 (unit 2033, graph 125, E2E 154/154, site 33)
Task 3: review spec ✅, Needs fixes; Important: Hafiz-e-Quran form claim unsourced. Controller fixed in post (+ minors 1-3 softened) — small text fix, no re-review; translations update the changed blocks — cost if wrong: none. minor (deferred): post ~1,560 words; Urdu permanent-address path unit-tested only
Task 3: complete (commits daa108b..9286dad, review addressed by controller fix; translations pending)
Task 4: dispatched (BASE 9286dad, opus)
Task 3: post translated (17, blind max drift 1), commit f39016f
Task 4: implementer DONE 7eea536 (unit 2054, graph 125)
Task 4: review spec ❌ / Needs fixes (I2, M6). Fix round 1/5: I1 English NID/TIN labels, I2 any-case Tin, M1 label on previous line, M3 comment, M5 JSDoc. minor (deferred): M2 'smart card' anywhere refuses; M4 'District / City' loses city; M6 '8801712345678' w/o + refused as CNIC. Carry to Task 5: BD layout has no region — District fill needs region in test address
Task 4: round 1 done 6b334f0
Task 4: re-review 1 ADDRESSED. Task 4: complete (commits 9286dad..6b334f0, review clean after round 1). minor (deferred): previous-line label reads the whole line ('NID card photo attached' above a number refuses it)
Task 5: dispatched (BASE 6b334f0, opus)
Task 5: implementer DONE_WITH_CONCERNS 1f17032,2a23a5b,0cb5306 (unit 2057, graph 125, E2E 153/155: details.spec:200, personal.spec:153 typed-value flakes, pass alone; site 33). Concern: BD Your details can't hold a district
Task 5: review spec ✅ / Needs fixes (I1 District unreachable from UI). Ruling: BD gets a district field via addressLayout override — plan gap; cost if wrong: one more field on the BD address form. Fix round 1/5. minor (deferred): post 1,480 words near cap
Task 5: round 1 done 53e8fb6 (unit 2058, graph 125, E2E specs 25)
Task 5: re-review 1 ADDRESSED. Task 5: complete (commits 6b334f0..53e8fb6, review clean after round 1; post translation pending)
Final review: With fixes (I2, M4). Fix wave dispatched at 53e8fb6: I1 US permanent address fills from home again; I2 PK Province field; M2 'address as per NID' fills; M3 PK father/mother labels. Ruling: earlier ruling 'US keeps asking for a permanent address' reversed — a regression for US users. minor (deferred): M1 District→suburb on PK/IN; M4 880-prefixed BD mobile in free text refused
Task 5: post translated (17, blind: vi block14 at 2 fixed by controller), commit a939b5f
Final: fix wave 7fc9e72..bc5ed6a re-review ADDRESSED (0 new C/I). Full gate running.
Final gate: lint/types/unit 2196/graph/build pass; format failed only on reviewer probe files deleted mid-run (rechecked clean); E2E 154/155, details.spec:200 'typed value gets stray chars' — pre-existing: main 5 fails/102 vs branch 0/102 on repeat. Ruling: merge; flag the stray-character bug to Carlos as a separate issue — cost if wrong: none for this branch
```
