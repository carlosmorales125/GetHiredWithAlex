# China and Singapore: rulings and deferred minors

Decisions made while building the plan `2026-12-18-china-singapore.md`, each with what it costs if wrong. Copied from the build ledger.

## Rulings
- order 1..5 — producers before consumers — cost: none
- "Shanghai, WV" → US (brief self-contradicted; state code wins, never CN) — cost: none
- Taiwan/HK/Macau → null (per Review Focus 1), not their own codes — cost if wrong: no "not supported" country note for those jobs
- bare "Woodlands" must not be SG (The Woodlands, TX) — fix round 1/5 — cost: a bare "Woodlands" SG job gives null
- controller read the 8-line fix diff (review-r1.diff) in place of a re-review — cost if wrong: a list slip unseen. Task 1: complete (commits 51705c9..b1bceb5, review clean after round 1)
- Task 1 merges with Task 2 after one full gate (no shared working tree for a separate gate) — cost: a break found one task later
- emergency contact fields left to the person on every form (fixes pre-existing US bug filling own phone) — someone else's data — cost if wrong: one more field typed on US forms
- 'reach you in an emergency' left to person (safe) — cost: person types own phone once. 'Business/Organization email' not filled — cost: typed once.
- work-permit/residency answers never keepable on any form (rule 4f/M6 'mayKeep') — fixes pre-existing gap — cost: typed each time on forms
- removeForbidden drops NRIC/FIN and valid CN ID lines by shape (rule 4g) — cost: a resume line with a look-alike code dropped
- accept, cost none; drafts unbuilt; phone-hint claim — controller verified item-fields.tsx:391 phone hint by country ✅).
- accept as flake — cost: none seen
- fixed 4 minors though minors normally defer — cheap, user-visible, rule-bound (release notes) — cost: none

## Deferred minors
- negating notes ("Personal email (not company)") make a label asked — fails safe
- bare 18-digit numbers with wrong check still refused by older ID shapes (pre-existing)
- resume lines with NRIC-shaped codes dropped silently (ruled rule 4g first)
- "Macaubas, BA" reads as BA (Bosnia) — pre-existing country-code quirk
- "Bank Account Name" fills the full name (pre-existing; usually right).
- "Kent Ridge" and "Novena" match anywhere in a location whose last part is unknown (lower risk than Harbourfront).
