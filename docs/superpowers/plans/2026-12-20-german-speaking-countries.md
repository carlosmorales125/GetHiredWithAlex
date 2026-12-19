# Germany, Austria, Switzerland, Liechtenstein, Luxembourg and Belgium: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** country packs for the six countries where German is official at the national level, which finishes `de`. Switzerland, Luxembourg and Belgium also count toward `fr`.

**Architecture:** this plan uses the same template as Russia (`2026-12-19-classify-fields-and-russian.md`). Each country gets:
- a pack in `src/shared/countries/<code>.ts`;
- its labels in `fill/field-labels.ts`;
- its ID shape checks in `guards/private-details.ts`;
- its places in `jobs/country.ts`;
- a mock form with an E2E row;
- a post (`draft: true` until the release).

Two shared changes:
- **Dutch as a form language (Task 5).** Belgium's largest region writes its forms in Dutch, and Dutch isn't one of Alex's 18 languages. Under the spec's rule, a pack may add a form language only together with its submit-blocker words and tests. So Task 5 adds `nl` to the submit blocker, its tests and the field labels. The app itself isn't translated into Dutch.
- **The salutation (Anrede, Civilité, Aanhef).** Nearly every form in these countries asks "Herr/Frau" or "Monsieur/Madame". That is gender, so Alex leaves it to the person every time, as in every other pack. The release notes and posts say so plainly.

**Tech Stack:** TypeScript, zod, React, i18next, Vitest, Playwright, Astro.

**Spec:** `docs/superpowers/specs/2026-12-16-country-support-design.md`, order row 6: "Germany, Austria, Switzerland, Liechtenstein, Luxembourg, Belgium | de | 6", the form-language rule ("A pack may add its country's form languages (for example Dutch for Belgium…), but only together with submit-blocker words and tests for that language"), and "Decided with Carlos".

## Global Constraints
- **Never stored (rule 4g).** These are never kept or filled; they go to "Fill these in yourself".
  - **ID numbers:**
    - Germany: the tax ID (Steuer-ID, Steueridentifikationsnummer), the social insurance or pension insurance number (Sozialversicherungsnummer / Rentenversicherungsnummer), the ID card and passport numbers, and the driving licence number.
    - Austria: the social insurance number (SV-Nummer, Sozialversicherungsnummer), ID card and passport numbers.
    - Switzerland and Liechtenstein: the AHV/AVS number (756.xxxx.xxxx.xx in Switzerland; Liechtenstein's own AHV number), ID card and passport numbers.
    - Luxembourg: the national identification number (matricule, 13 digits), ID card and passport numbers.
    - Belgium: the national register number (rijksregisternummer / numéro de registre national, 11 digits), ID card and passport numbers.
    - In every pack: bank account and IBAN (payment details, rule 4g).
  - **Other details:** date and place of birth, age, gender and the salutation (Anrede / Civilité / Aanhef), marital status (Familienstand), children, nationality and citizenship (Staatsangehörigkeit), residence or work permit (Aufenthaltstitel, Swiss permit B/C/L/G), religion and church tax (Konfession, Kirchensteuer), disability (Schwerbehinderung, GdB), health, photo, the family, and emergency contacts. These rest on the AGG in Germany and the GDPR Art. 9 in all six countries.
- **Facts need sources.** Every pack fact has `sources` (URL, date read, what it covers): each country's anti-discrimination law and data-protection authority, and its large job sites' forms (StepStone, Indeed DE, karriere.at, jobs.ch, jobs.lu, VDAB/Actiris/Forem). A resume convention that no reputable source settles is `'avoid'`.
- **Form languages:**
  - Germany, Austria, Liechtenstein: `['de','en']`.
  - Switzerland: `['de','fr','en']`. Italian isn't one of Alex's languages, so on an Italian form (Ticino) Alex fills less and asks more, like Kazakh forms.
  - Luxembourg: `['fr','de','en']`.
  - Belgium: `['nl','fr','de','en']` (Task 5 adds `nl`).
- **Test numbers** are made up to fit the shape, never a real person's number.
- **Every new UI text** goes through `t()` and is translated into the 17 other languages, then checked blind (rule 12). The same goes for posts and changed site text (rule 12b). No pronoun for Alex in any language.
- **Release notes:** every change a person would notice gets a line in `docs/release-notes/next.md` in the same task.
- **Money and pushing:** no OpenRouter spending and no push. Gate per task: lint, typecheck, `i18n:check`, unit and graph tests, build and E2E, plus `pnpm site:check` for posts and site text.

## Review Focus
1. **Places:**
   - "Berlin", "München", "Munich, Germany", "Wien", "Vienna", "Zürich", "Genève", "Vaduz", "Luxembourg, Luxembourg", "Bruxelles", "Brussel" and "Antwerpen" give their countries.
   - "Berlin, NH", "Vienna, VA", "Geneva, IL", "Zurich, IL" and "Hanover, NH" give `US`.
   - Bare "Luxembourg" gives `LU`, while "Luxembourg province" or "Arlon" gives `BE`.
   - "Freiburg" gives `DE` and "Fribourg" gives `CH`.
   - "Frankfurt (Oder)" gives `DE`.
   - A job in the Netherlands gives `NL`, which has no pack, and Alex says so. (Task 1)
2. **ID shapes against ordinary numbers:**
   - These are refused, bare and labelled: a valid Steuer-ID (11 digits with its ISO 7064 check digit), a German social insurance number (12 characters: 2 digits, birth date DDMMYY, a letter, 2 digits and a check digit), an Austrian SV-Nummer (10 digits, check digit 4th), a Swiss AHV number `756.1234.5678.97` (EAN-13 check), a Luxembourg matricule (13 digits), and a Belgian national number (11 digits, mod-97 check, before and after 2000).
   - These are never refused, written in their usual ways: German mobiles `+49 151 23456789` and `0151 23456789`, Austrian `+43 664 1234567`, Swiss `+41 79 123 45 67` and `079 123 45 67`, Belgian `+32 470 12 34 56`, Luxembourg `+352 621 123 456`, 5-digit German and 4-digit Austrian, Swiss, Liechtenstein, Belgian and `L-1234` postal codes, and a German IBAN-shaped number in a field that isn't about payment. (Tasks 2, 4 and 5)
3. **The salutation and the name:**
   - "Anrede", "Civilité", "Aanhef" and "Titel/Anrede" go to "Fill these in yourself" and are never kept.
   - "Akademischer Titel" / "Titel" (Dr., Prof.) is asked, not taken from the salutation.
   - "Vorname" and "Nachname" fill. "Name" alone on a German form is the family name only when the form also has "Vorname"; otherwise it is the full name. (Task 2)
4. **The address:**
   - "Straße" and "Hausnummer" fill apart where the form splits them ("Musterstraße" and "12a"), and together as "Musterstraße 12a" in a single "Straße und Hausnummer" field.
   - "PLZ" and "Ort" fill.
   - Belgian "Bus"/"Boîte" (box number) fills from the address's flat or unit part.
   - Swiss and German "c/o" lines are asked, never filled from the person's name. (Tasks 2 and 5)
5. **Dutch forms are safe (rule 4):**
   - On a Dutch form, "Solliciteer", "Verzenden", "Versturen", "Indienen" and "Sollicitatie versturen" are blocked as sending.
   - "Volgende" and "Opslaan" (save, without sending) are not.
   - "Voornaam", "Achternaam", "E-mailadres", "Telefoonnummer", "Straat", "Huisnummer", "Postcode" and "Woonplaats" fill.
   - "Geboortedatum", "Rijksregisternummer", "Geslacht" and "Nationaliteit" go to "Fill these in yourself". (Task 5)

---

### Task 1: The job's country for the six countries
**Files:** `src/main/jobs/country.ts`, `src/shared/countries/names.ts` and `tests/unit/job-country.test.ts`.
- [ ] Write the tests first (Review Focus 1).
- [ ] Add the main cities in their local and English forms, the sites (`.de`, `.at`, `.ch`, `.li`, `.lu`, `.be`, `stepstone.de`, `karriere.at`, `jobs.ch`, `jobs.lu`, `vdab.be`) and the country names in de, fr, nl and en. NL becomes a known country without a pack.
- [ ] Use a whole-word match. A US state or another country's site always wins over a bare city.
- [ ] Gate, commit.

### Task 2: The Germany pack
**Files:**
- `src/shared/countries/de.ts`, registered in `index.ts`;
- `fill/field-labels.ts`: German and English labels for Germany;
- `guards/private-details.ts`: Steuer-ID and social insurance number, with phone shapes exempt;
- `fill/yourself.ts`, for the salutation;
- tests and release notes.
- [ ] Write the tests first (Review Focus 2 for Germany, 3 and 4). Also:
  - "Gehaltsvorstellung" and "Gehaltswunsch" fill from the pay wanted;
  - "Aktuelles Gehalt" and "Derzeitiges Gehalt" are asked;
  - "Kündigungsfrist" fills like India's notice period;
  - "Frühestmöglicher Eintrittstermin" is asked or kept as an ordinary saved answer.
- [ ] Research the pack, with sources: ID numbers, the sensitive questions (Global Constraints), and the resume convention. The Lebenslauf often has a photo and date of birth, but the AGG makes both optional. Set the review note from sources; A4.
- [ ] The address splits street and house number (`address.houseNumber`, as Brazil and Russia do), and the PLZ is 5 digits.
- [ ] Gate, commit.

### Task 3: Germany end to end and the post
**Files:**
- the mock `/de/apply` in `tests/fixtures/mock-ats.ts` and a row in `tests/e2e/apply-countries.spec.ts`;
- the CLAUDE.md Status;
- release notes;
- `site/src/content/blog/<18>/alex-in-germany.md` (`draft: true`);
- this plan's release checklist.
- [ ] The E2E row checks:
  - the exact "Fill these in yourself" list, including Anrede, Geburtsdatum, Staatsangehörigkeit and Steuer-ID;
  - Vorname and Nachname;
  - Straße and Hausnummer apart;
  - axe in light, dark and RTL.
- [ ] Post: English first, then translated by Claude into 17 languages and checked blind. Run `pnpm site:check`.
- [ ] Gate, commit.

### Task 4: Austria, Switzerland and Liechtenstein packs
**Files:** `at.ts`, `ch.ts` and `li.ts`; labels (fr for Switzerland); ID shapes (Austria's SV-Nummer, the Swiss and Liechtenstein AHV numbers); tests; release notes.
- [ ] Write the tests first (Review Focus 2 for these countries). Also:
  - a French Swiss form ("Nom", "Prénom", "NPA", "Localité", "Numéro AVS") behaves like a German one;
  - a Swiss permit question ("Aufenthaltsbewilligung", "Permis de séjour", "Bewilligung B/C") goes to "Fill these in yourself".
- [ ] Research the packs, with sources. Switzerland's resume convention may differ from Germany's; follow the sources.
- [ ] Gate, commit.

### Task 5: Dutch as a form language, and the Luxembourg and Belgium packs
**Files:**
- `harness/guards/submit.ts` and its tests (Dutch words, Review Focus 5);
- `fill/field-labels.ts` (`nl` labels for the fields Alex fills, and the sensitive and ID labels);
- the language detection that `labelLanguage` and `formLanguages` use;
- `lu.ts` and `be.ts`;
- the Luxembourg matricule and the Belgian national number in `private-details.ts`;
- tests and release notes.
- [ ] Write the tests first: Review Focus 5, then Review Focus 2 for Luxembourg and Belgium. Also:
  - a Belgian French form and a Luxembourg form in French and in German fill;
  - "Bus"/"Boîte" fills from the unit.
- [ ] The submit blocker's Dutch words come with tests in the same style as the 18 languages. A Dutch form whose send button Alex can't classify stops, and the person clicks.
- [ ] Research the packs, with sources. Belgium's ID card number and national number are both refused.
- [ ] Gate, commit.

### Task 6: The other five end to end, and their posts
- [ ] A mock form and E2E row for each: `/at/apply`, `/ch/apply` (French), `/li/apply`, `/lu/apply` (French) and `/be/apply` (Dutch). Each row checks:
  - the "Fill these in yourself" list;
  - the address split;
  - the salutation left to the person;
  - axe.
- [ ] A post for each country in 18 languages (`draft: true`), checked blind.
- [ ] CLAUDE.md Status: `de` is finished, and `fr` counts Switzerland, Luxembourg and Belgium.
- [ ] Release notes, release checklist, gate, commit.

## Calls made in this plan (Claude's, correctable)
- **Dutch, yes; Italian, no.** Belgium's forms are mostly Dutch (Flanders), so the Belgium pack adds Dutch as a form language, with submit-blocker words and tests. Swiss Italian forms (Ticino) are a small share, so Italian isn't added. On them Alex fills less and asks more.
- **The salutation is gender.** Alex leaves "Herr/Frau" to the person every time, as with gender in every pack. It costs one click per form.
- **One release at the end:** all six countries ship together as 1.4.0, with six posts, following Carlos's standing rule (release, changelog, posts, deploy).

## Release checklist
After the final review, Claude:
- bumps the version to 1.4.0;
- moves `next.md` to `v1.4.0.md`;
- sets the six posts to `draft: false`;
- updates the home page and FAQ country lists in 18 languages, checked blind;
- makes sure the Russian and Kyrgyzstan posts' "What's next" are still true;
- runs `site:check`;
- merges, pushes, tags `v1.4.0`, publishes the release with its notes, and checks the live Changelog and posts.
