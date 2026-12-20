# Portuguese-speaking countries (1.5.0): rulings and deferred minors

Plan: `2026-12-20-portuguese-speaking-countries.md`. Each ruling is what was decided, why, and its cost if wrong.

## Rulings

1. Tasks run in order 1–9. Cost: none.
2. A job whose location is only "Sal", "Maio", "Fogo", "Brava" or "Bata" gets no country. With their country beside them, they count. Cost: such a job gets no country.
3. When the job's country is unknown, "Apelido(s)" and "Distrito(s)" are asked. Cost: one more question.
4. A remote job tagged `ja-JP` keeps Japan, because the tag is normalised before the country is read from the language. Cost: none.
5. A NIF typed into a Portuguese phone field is let off only when written like a phone (after +351 or 00351, or grouped). Nine digits run together that pass the NIF check are refused. Cost: a Lisbon landline typed with its digits run together, about 1 in 11, is asked again.
6. Mozambican mobiles are 82–87 only. A Movitel 88 number is asked when its digits pass another country's ID check. Cost: an extra question for a few 88 numbers.
7. Spanish and French sensitive questions are left to the person on every form, for the US too. Nothing that filled before stops filling. Cost: none; these fields were already asked.
8. Equatorial Guinea's 333 landlines are kept in a GQ phone field, so a Portuguese NIF written 3-3-3 there is kept. Cost: such a NIF typed into a GQ phone field.
9. "#", "-" and "." count as separators after an ID's name (privacy over precision; this reverses an earlier call). Cost: a few ordinary lines, such as "Migrated BI #4500000", are refused.
10. The Marathi "Not yet checked by someone in {country}" note is reworded in the app and in 19 posts ("{country} या देशासाठीचे…"), because the postposition was detached. This reverses an earlier call to leave it. Cost: none.
11. Quote marks are left as each post was written, except Indonesian (“”). Cost: quote style varies between posts.
12. The seven posts were written natively per language by nine writers, then checked blind. Task 8's own review was folded into the final review. Cost: a post error is found later rather than sooner.
13. Urdu keeps "استوائی گیانا" for Equatorial Guinea, CLDR's name, which the app shows. Cost: an Urdu reader may mistake it for Guyana.
14. Final review fixes: imported resumes drop lines holding these countries' IDs; "B.I." and "C.C." with dots count as ID names; so do "Passport", driving licence names and hyphenated numbers ("L-1234567"). Cost: lines like "Utente 123456 patients" are dropped from imported resumes.

## Deferred minors

- **Salary fields (fix before long):** in a salary field, a nine-digit pay amount that passes the NIF check, such as "130000000" (IDR or VND), is refused, in any country. Fix: skip the bare-NIF check for pay keys.
- **"BI" and "CC" on a whole line:** with an 8- or 9-digit number anywhere on the line, the line is refused in any country ("Led a BI migration of 12000000 records"). Fix: count them only right before the number.
- **Place names:** "Praia da Rocha" (Portugal) is read as Cape Verde, and "Porto Rico" as Portugal.
- **Spanish "Municipio" and Chilean "Comuna":** a model can never place them, in any language. Limit this to Portuguese forms before the Spanish release.
- **Missing tests:** none for the `languageFor`, `countryOf` and `fillSetup` wiring in `src/main/index.ts`.
- **Countries from tags:** a tag's region (pt-AO) is not used for the country.
- **Nine-digit numbers:**
  - a 3-3-3 nine-digit number that passes the NIF check is refused in any country's phone field;
  - on a line with "utente", any nine-digit number is refused.
- **"Nome" alone:** it fills only the given name.
- **Cartão de Cidadão:** a CC whose version is all digits is refused only next to its name. The English Portugal post says "by its own check" for CC.
- **DIRE:** a DIRE line refuses an 8-digit date.
- **"CC":** it counts as an ID name. A phone label with "CC" (country code) turns off the phone let-offs for that field.
- **Angola's município:** Your details labels it "City".
- **"NUIT n.º":** this pattern never matches after normalisation; a NUIT is still refused by its name.
- **Unverified phone ranges:** Timor-Leste 72 and Equatorial Guinea 555/335.
- **Mock helper name:** `fillDachForm` now serves 11 countries.
