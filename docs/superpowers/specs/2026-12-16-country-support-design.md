# Country support: personal details for every country Alex's languages reach

Status: design, for approval. Date: 2026-12-16.

## Intent

Alex ships in 18 languages so people outside the US can use it, but its personal details were designed with US job applications in mind. The US-specific parts are the equal-opportunity questions (US census ethnicity groups, veteran status), the assumed address shape, and the questions about forms with ID numbers. A person in Japan, Brazil or India can read Alex in their language but can't fill in their own country's application forms properly.

The goal is that, for each language, **every country that speaks it** gets the personal details its job applications ask for, in the shape that country uses.

## Release plan (decided)

- **The first public release ships US-first.** The site and README say plainly that personal details and form filling are built for US applications so far, and that more countries are coming.
- After that, **each country pack is its own release with a blog post** ("Alex now works for job applications in India").
- A language counts as **finished** only when every country that speaks it is covered.

## Which countries count (proposal, Claude's call)

A country counts for a language if that language is official at the national level. Without that rule the lists never end: Russian is spoken in Ukraine and Spanish in the US. Traditional Chinese (Taiwan, Hong Kong, Macau) isn't one of Alex's languages, so those places don't count for `zh-Hans`. The US is already covered.

## Order (decided: fewest countries left per language first)

Changed by Carlos on 2026-12-27: after French (finished in 2.6.0), the English-speaking countries come before the Arabic-speaking ones, starting with the United Kingdom, Ireland, Australia and New Zealand.

| # | Release | Languages it finishes | Countries |
|---|---|---|---|
| 1 | India | hi, mr, te (and half of bn and ur) | 1 |
| 2 | Japan, Brazil, Egypt, Indonesia, Vietnam (one release each) | ja, pt-BR, arz, id, vi | 1 each |
| 3 | Bangladesh, Pakistan | bn, ur | 1 each |
| 4 | China, Singapore | zh-Hans | 2 |
| 5 | Russia, Belarus, Kazakhstan, Kyrgyzstan | ru | 4 |
| 6 | Germany, Austria, Switzerland, Liechtenstein, Luxembourg, Belgium | de | 6 |
| 7 | Portugal, Angola, Mozambique, Cape Verde, Guinea-Bissau, São Tomé and Príncipe, Timor-Leste, Equatorial Guinea | pt-PT | 8 |
| 8 | Spanish-speaking countries | es | 20 |
| 9 | French-speaking countries | fr | about 29 |
| 10 | English-speaking countries (US done) | en | about 58 |
| 11 | Arab League countries (Egypt, Chad, Djibouti and Comoros already done) | ar | 19 |

Shared wins lower the cost of later languages: Egypt counts for arz and ar, Singapore for zh-Hans and en, Switzerland and Belgium for de and fr, Canada for en and fr. The builder may combine small neighbouring countries into one release once their research is done.

## Goals

- **Personal details per country:**
  - the address, in the country's own order and with its own fields (prefecture, PIN, bairro, no region);
  - the phone number, checked and shown in the country's format;
  - name order;
  - the country's equal-opportunity and other sensitive questions, recognised and handed to the person (see "Decided with Carlos");
  - work permit questions;
  - the resume conventions that change what goes on a resume.
- **ID numbers:** the forms of each country ask for its ID numbers (CPF, PAN, Aadhaar, NIK, CNIC and so on). Alex recognises them and hands them to the person ("fill this yourself"). They are never stored, as today.
- **Form filling** (`fill/field-labels.ts`, `fill/resolve.ts`, the guards) recognises each country's field labels in that country's languages.
- **Each release** is small, researched with sources, tested, and comes with a blog post.

## Non-goals

- Translating Alex into new languages (Traditional Chinese, Italian and so on).
- Country-specific job boards or ATS integrations beyond the ones Alex reads now.
- Legal advice about work permits.

## Anti-goals (a failure even if it works)

- **Storing anything rule 4g forbids:** government ID numbers, date of birth, payment details, passwords. Country support must not become a reason to keep them.
- **Guessing equal-opportunity answers,** or carrying the US set into a country with other categories.
- **New network traffic:** address and phone data are bundled, never fetched at runtime (rule 9).
- **Hiding missing coverage:** a country without a pack falls back to the generic shape and says so, never pretends.

## Approaches considered

- **A. Hybrid (chosen):** address and phone formats come from open data covering about 240 countries, bundled in the app. Everything else (ID fields, equal-opportunity questions, work permits, resume conventions) is a small hand-researched data file per country with tests. Address and phone are fixed for every country on day one, so each pack is mostly research.
- **B. All hand-written data per country:** same shape, but address and phone rules written by hand. About three times the research, and address mistakes are likely for countries nobody here can check.
- **C. Custom screens per country:** the most flexible, but code and tests grow with every country. Only Japan's set resume form might need it, and A can handle that as an exception.

## Design

### Which country applies
- **Your country:** a new setting, `home_country`, defaulting from the computer's region the way `page_size: auto` does, changeable in Settings and in the first setup. It shapes the Your details screen: which address fields show, the equal-opportunity section, the hints about ID fields.
- **The job's country:** when filling a form, the job's country (from the posting, else the form's address or language) decides which equal-opportunity and ID questions to expect. Someone living in Germany who applies to a US job sees the US questions for that application.
- Addresses and work permits already carry their own `country` field; they keep it.

### Address and phone (bundled data)
- **Phone:** `libphonenumber-js` (MIT) with its bundled metadata, to check and format numbers by country.
- **Address input:** which fields show, their labels, their order, and postal code patterns come from a bundled snapshot of Google's address metadata (libaddressinput / Chromium address data), or an equivalent open dataset. The builder must confirm its license is compatible with AGPL-3.0 and credit it in Settings → About.
- **Address output:** for documents and forms, `@fragaria/address-formatter` (MIT, OpenCage templates) or the same metadata.
- **Data model:** the address stays one record, with extra optional fields (for example `area` for bairro or locality, `landmark` for India); fields a country doesn't use are hidden, not deleted.

### Country packs (hand-researched)
`src/shared/countries/<ISO-3166 alpha-2>.ts`, one per country, validated by a zod schema:
- `languages`: which of Alex's languages count it.
- `idFields`: the ID numbers its forms ask for, with labels in its languages and patterns, so the guards and the review can recognise and refuse them.
- `sensitiveQuestions`: the equal-opportunity and other sensitive questions its forms ask (for example the UK's ethnicity groups, Brazil's IBGE color/race groups, India's reservation category, religion, father's name), with labels in its languages, so Alex can recognise them and hand them over.
- `workPermit`: the questions its forms ask (citizen or permanent resident, needs a visa, permit type).
- `resume`: conventions (photo usual or not, date of birth usual or not, marital status, a set national form such as Japan's 履歴書 and 職務経歴書, usual page size).
- `sources`: the official or reputable pages the facts came from, with the date read.
- `verified`: whether someone who lives there has checked it (see the open questions).

A country without a pack uses the generic shape: bundled address and phone, no equal-opportunity section, the generic ID refusal list, and a note in Your details that this country isn't fully supported yet.

### Equal-opportunity and other sensitive answers
- The US set (`EEO_OPTIONS`) stays as it is, and is used only on US forms.
- Every other country's equal-opportunity and sensitive questions are never stored and never answered by Alex: they are recognised from the pack and left for the person, every time, like ID numbers.
- Rules 4f and 4g stand: never guessed, never sent to a model.

### Form filling and guards
- **Labels:** `field-labels.ts` gains the labels for each pack's fields in the country's languages (bairro, PIN code, 都道府県 and so on).
- **ID refusal:** the refusal regexes in `guards/private-details.ts` and `guards/fill.ts` are built from all packs' `idFields`, instead of one hand-kept list.
- **Equal-opportunity and sensitive questions:** on US forms, answered from the stored US answers as today; on every other country's forms, handed to the person.

### Each release
1. Research the country (sources recorded in the pack).
2. Write the pack and its tests first: the schema; ID and sensitive-question recognition in the country's languages; US answers never used on another country's form; labels.
3. Add a mock form for that country to `tests/fixtures/mock-ats.ts`, and an E2E fill up to the review.
4. New English texts are translated into all 17 languages (rule 12).
5. Update `legal/privacy.md` only if a data flow changes (it shouldn't).
6. A blog post (English plus translations), then the release.

### The first release (US-first)
Before the first public release, as its own small change:
- the site (home, FAQ, Download) and the README say that personal details and form filling are built for US applications so far, with more countries coming;
- in all 18 site languages.

## What's left to the builder
- Which address dataset to snapshot, after checking its license.
- How the job's country is detected, and the order of fallbacks.
- The exact pack schema fields beyond the list above.
- Whether small neighbouring countries share a release.
- The groundwork that has to come before the India release: the `home_country` setting, bundled address and phone data, the pack loader, equal-opportunity answers per country, and the generic fallback.

## Calls made after the builder check (Claude's, correctable)
- **Scope of the first plan:** the US-first site and README change, the groundwork, and the India release. Each later country gets its own short plan from the same template.
- **Releases:** pack data is compiled into the app, so each country pack ships as a normal app version through the Release workflow, plus its blog post.
- **Resume conventions follow the job's country,** like equal-opportunity and ID questions. A resume for a German job follows German conventions, even when the person lives elsewhere. The review screen notes the country it followed.
- **Form languages beyond Alex's 18 (safety, rule 4):** the agent only fills forms in languages the submit blocker knows. A pack may add its country's form languages (for example Dutch for Belgium, Tamil for India), but only together with submit-blocker words and tests for that language. On a form in any other language, the agent stops and the person fills it by hand.
- **India groundwork fix:** the forbidden-question pattern `\bpin\b` in `guards/private-details.ts` would also refuse India's postal "PIN code". It must tell the two apart (PIN code next to an address means a postal code).

## Decided with Carlos
- **Date of birth, photo, marital status, nationality, religion, father's name:** never stored. Alex recognises these fields and leaves them for the person to fill, like ID numbers. Exported resumes leave a marked spot for a photo or date of birth where the job's country expects one. No change to rule 4g or `legal/privacy.md`.
- **Caste or reservation category, religion, color/race and other countries' equal-opportunity questions:** never stored; handed to the person every time. Only the existing US answers are kept, and only used on US forms.
- **Checking packs:** packs ship researched from the official sources they list. Your details shows a note for an unchecked pack ("Not yet checked by someone in <country>") with "Report a problem" (`mailto:`, as for translations). Releases don't wait for reviewers.
