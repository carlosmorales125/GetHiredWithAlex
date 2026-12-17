# Country Support (US-first wording, groundwork, India) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Say plainly that Alex is US-first. Then build the country groundwork (home country, bundled address and phone data, country packs, the job's country, "fill this yourself") and ship India as the first country pack.

**Architecture:**
- **Bundled data:** address layouts come from a snapshot of open address metadata, and phone rules from `libphonenumber-js`'s bundled metadata. Nothing is fetched while Alex runs.
- **Country packs:** each country gets a hand-researched, zod-validated data file in `src/shared/countries/` that lists its ID fields, sensitive questions and resume conventions.
- **Form filling:** a field that matches a pack's ID or sensitive question resolves to a new `yourself` kind. Alex never fills it and lists it at the review. The stored US equal-opportunity answers are used only when the job's country is the US.

**Tech Stack:** TypeScript, zod, React, i18next, `libphonenumber-js` (MIT), Vitest, Playwright, Astro (site texts).

**Spec:** `docs/superpowers/specs/2026-12-16-country-support-design.md`

## Global Constraints
- **Never stored (rule 4g, the spec's "Decided with Carlos"):** government ID numbers, date of birth, photo, marital status, nationality, religion, father's or mother's name, caste or reservation category, and other countries' equal-opportunity answers. Alex never fills them; the person does.
- **US answers:** the existing US answers (`eeo` kind) are used only on forms whose job country is `US`.
- **No new network destinations (rule 9):** address and phone data are bundled. The fetch script runs only at development time.
- **Every new UI text** goes through `t()` and is translated into all 17 other languages, then checked blind (rule 12). `pnpm i18n:check` and the site i18n check must pass.
- **The submit blocker** must know every language in a pack's `formLanguages`; for India those are all already among Alex's 18 languages.
- **Countries are ISO 3166-1 alpha-2 codes,** upper case (`IN`, `US`, `JP`).
- **Unchecked packs** show "Not yet checked by someone in {country}" with "Report a problem" (`mailto:carlos@quanhex.com`).
- **Gate:** lint, typecheck, `i18n:check`, unit tests, build, E2E (and `pnpm site:check` for site changes). Merge each green task into local `main`; never push.

## Review Focus
1. **US answers on a foreign job:** a person with US equal-opportunity answers saved applies to an Indian job whose form is in English. The gender, ethnicity, disability and veteran fields must go to "fill yourself", not be answered. (Test in Task 7.)
2. **Address saved before this change:** an address with free-text country "United States" or "India" still fills correctly and gets the right layout. (Test in Task 6.)
3. **"PIN":** a bare "PIN" (a secret number) stays never-kept, while "PIN code" or "Pincode" next to an address is the postal code. (Test in Task 7.)
4. **Location without the country name:** a job at "Bengaluru, Karnataka" or "Pune" with no country named must still count as India. (Test in Task 8.)
5. **Phone numbers:** a phone typed without a country code, by someone whose home country differs from their address country, is checked against the address country first, then the home country, and is never rejected, only flagged. (Test in Task 4.)

---

### Task 1: US-first wording on the site, in the README and in Your details

**Files:**
- Modify: `site/src/i18n/en.json`: add `faq.countries.q` and `faq.countries.a`, and change `home.languages.text`
- Modify: `site/src/i18n/<17 codes>.json`, `scripts/i18n/site-sources.json`
- Modify: the FAQ page under `site/src/pages/[...locale]/` that lists FAQ entries (add `countries` after `systems`)
- Modify: `README.md` (Status paragraph)
- Test: `tests/site/site.spec.ts`

- [ ] **Step 1: Write the failing test.** Add `test('FAQ says form filling is US-first', ...)`: for `/faq/` and `/de/faq/`, the page has an element `#faq-countries` whose text is non-empty. For `/faq/`, it contains "United States".
- [ ] **Step 2: Run** `pnpm site:check --no-lighthouse`. Expected: FAIL (no `#faq-countries`).
- [ ] **Step 3: Write the English texts.** Exact copy:
  - `faq.countries.q`: "Does Alex work for job applications outside the United States?"
  - `faq.countries.a`: "Alex's documents work anywhere, in 18 languages. Your details and form filling are built for applications in the United States so far. Other countries are coming one at a time, starting with India, and each one gets a post on the blog."
  - `home.languages.text`: "Alex and this site speak 18 languages, including Arabic and Urdu written right to left. Alex can write your documents in any of them. Form filling is built for the United States so far, with more countries coming."
  - README Status: add "Your details and form filling are built for US job applications so far; other countries follow, one release at a time."
- [ ] **Step 4: Translate** the three texts into 17 languages. Check them blind (a separate model translates back; any drift of 2 or more is translated again), then `npx tsx scripts/site-i18n-check.ts --record`.
- [ ] **Step 5: Run** `pnpm site:check`. Expected: PASS (Lighthouse included).
- [ ] **Step 6: Commit** `docs(site): say form filling is US-first`

### Task 2: Country packs, the US pack and language coverage

**Files:**
- Create: `src/shared/countries/schema.ts`, `src/shared/countries/us.ts`, `src/shared/countries/index.ts`, `src/shared/countries/targets.ts`
- Test: `tests/unit/country-packs.test.ts`

**Interfaces:**
- Produces:
  - `type CountryCode = string` (checked by `/^[A-Z]{2}$/`)
  - `countryPackSchema` (zod) and `type CountryPack`, with these fields:
    - `code`;
    - `languages: LanguageCode[]`;
    - `formLanguages: LanguageCode[]`;
    - `idFields: { id: string; labels: Partial<Record<LanguageCode, string[]>> }[]`;
    - `sensitiveQuestions: { id: string; labels: Partial<Record<LanguageCode, string[]>> }[]`;
    - `usEqualOpportunity: boolean`;
    - `resume: { photo: 'expected' | 'common' | 'avoid'; dateOfBirth: 'expected' | 'common' | 'avoid'; pageSize: 'A4' | 'Letter' }`;
    - `sources: { url: string; read: string /* YYYY-MM-DD */; covers: string }[]` (at least 1);
    - `verified: boolean`.
  - `COUNTRY_PACKS: Readonly<Record<CountryCode, CountryPack>>` and `packFor(code: CountryCode): CountryPack | null`
  - `LANGUAGE_COUNTRIES: Record<LanguageCode, CountryCode[]>`: the spec's ranking table, with countries where the language is official nationally.
  - `coverage(language: LanguageCode): { covered: CountryCode[]; missing: CountryCode[] }`

- [ ] **Step 1: Write the failing tests:**
  - every pack parses with `countryPackSchema`;
  - `packFor('US')!.usEqualOpportunity === true`, and every other pack has `false`;
  - every `formLanguages` entry is in `LANGUAGE_CODES`;
  - `LANGUAGE_COUNTRIES` matches the spec:
    - `hi`, `mr` and `te` are `['IN']`;
    - `bn` is `['BD','IN']`;
    - `ur` is `['IN','PK']`;
    - `ja` is `['JP']`;
    - `es` has 21 entries and `ar` has 22;
  - `coverage('ja')` is `{ covered: [], missing: ['JP'] }`;
  - `coverage('en').covered` contains `'US'`.
- [ ] **Step 2: Run** `npx vitest run tests/unit/country-packs.test.ts`. Expected: FAIL (module not found).
- [ ] **Step 3: Implement the modules.**
  - **The US pack:**
    - `idFields`: the US items from today's `NEVER_KEPT_QUESTION` (SSN, ITIN, driver's license);
    - `sensitiveQuestions`: `[]`, since the US answers are handled by `usEqualOpportunity`;
    - `resume`: `{ photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'Letter' }`;
    - `verified: true`;
    - sources: the EEOC self-identification form page.
  - `fr` and `en` country lists come from the ISO official-language lists, with a source comment in `targets.ts`.
- [ ] **Step 4: Run** the tests. Expected: PASS.
- [ ] **Step 5: Commit** `feat(countries): country pack schema, US pack and language coverage`

### Task 3: Home country setting and the coverage note

**Files:**
- Modify: `src/shared/settings.ts` (`home_country: z.string().regex(/^[A-Z]{2}$/).nullable()`, default `null`, meaning "follow this computer's region")
- Create: `src/shared/countries/home.ts`
- Create: `src/renderer/src/components/personal/country-note.tsx`, `src/renderer/src/components/country-select.tsx`
- Modify: the Settings Language section and the onboarding Your details step (both get the country select); the Your details screen header (the note)
- Modify: `src/renderer/src/locales/en/personal.json` and `settings.json`, then the 17 other languages
- Test: `tests/unit/home-country.test.ts`, `tests/e2e/personal.spec.ts`, `tests/e2e/a11y.spec.ts` (the existing Your details and Settings entries cover the new controls)

**Interfaces:**
- Consumes: `packFor` (Task 2).
- Produces:
  - `homeCountryFor(setting: CountryCode | null, system: string): CountryCode | null`, where `system` is `app.getLocaleCountryCode()` and an empty or invalid value gives `null`;
  - `countryName(code: CountryCode, uiLanguage: LanguageCode): string`, using `Intl.DisplayNames`;
  - IPC: the settings payload carries `home_country`; the resolved country reaches the renderer through the existing settings query as `homeCountry` (add it to the contract in `ipc-contract.ts`).

- [ ] **Step 1: Write the failing unit tests:**
  - `homeCountryFor(null, 'IN')` is `'IN'`;
  - `homeCountryFor('JP', 'US')` is `'JP'`;
  - `homeCountryFor(null, '')` is `null`;
  - `countryName('IN', 'hi')` is `'भारत'`.
- [ ] **Step 2: Write the failing E2E test** `'Your details says when a country is not supported yet'`:
  - with `home_country` `'JP'`, the Your details page shows the text from `personal.country.notYet` naming Japan;
  - with `'US'`, no note shows;
  - axe is clean in light, dark and RTL.
- [ ] **Step 3: Run** both. Expected: FAIL.
- [ ] **Step 4: Implement it.** English copy:
  - `personal.country.notYet`: "Alex doesn't fully support job applications in {country} yet. Addresses and phone numbers work, but other questions on forms there may be left for you."
  - `personal.country.unchecked`: "These details for {country} haven't been checked by someone who lives there yet."
  - `personal.country.report`: "Report a problem"
  - `settings.language.country`: "Your country"
  - `settings.language.countryAuto`: "Same as this computer ({country})"

  The select lists every code in the bundled address data (Task 5), sorted by `countryName` in the UI language.
- [ ] **Step 5: Translate** the new keys (17 languages, blind check, `pnpm i18n:translate --record`), then run the unit tests, `pnpm build` and the E2E tests. Expected: PASS.
- [ ] **Step 6: Commit** `feat(countries): your country setting and support note`

### Task 4: Phone numbers by country

**Files:**
- Modify: `package.json` (`libphonenumber-js` pinned to the version current at install)
- Create: `src/shared/countries/phone.ts`
- Modify: the phone field editor in `src/renderer/src/components/personal/` (a hint under the field, never a block)
- Test: `tests/unit/phone.test.ts`

**Interfaces:**
- Produces: `checkPhone(number: string, countries: CountryCode[]): { ok: true; country: CountryCode; international: string } | { ok: false }`. It tries `countries` in order (the address country, then the home country). A number starting with `+` is checked on its own.

- [ ] **Step 1: Write the failing tests:**
  - `checkPhone('+91 98765 43210', [])` gives `{ ok: true, country: 'IN', international: '+91 98765 43210' }`;
  - `checkPhone('090-1234-5678', ['JP'])` is ok for `JP`;
  - `checkPhone('98765 43210', ['US','IN'])` is ok for `IN` (US fails, then India fits);
  - `checkPhone('12345', ['IN'])` is `{ ok: false }`.
- [ ] **Step 2: Run** `npx vitest run tests/unit/phone.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement it** with `parsePhoneNumberFromString` and `isValid()` from `libphonenumber-js/min`. The editor shows `personal.phone.check` ("This doesn't look like a phone number in {country}. Check it, or start it with + and the country code.") when `ok` is false and the field isn't empty. Translate it.
- [ ] **Step 4: Run** the tests, `pnpm build` and `npx playwright test tests/e2e/personal.spec.ts`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(countries): check phone numbers by country`

### Task 5: Bundled address layouts

**Files:**
- Create: `scripts/address-data.ts` (development only; writes the snapshot)
- Create: `src/shared/countries/address-data.json` (snapshot), `src/shared/countries/address.ts`
- Modify: the open-source license list in Settings → About (credit the dataset)
- Test: `tests/unit/address-layout.test.ts`

**Interfaces:**
- Produces:
  - `type AddressField = 'street' | 'area' | 'city' | 'region' | 'postalCode'`;
  - `addressLayout(country: CountryCode): { rows: AddressField[][]; required: AddressField[]; labels: { region: 'state' | 'province' | 'prefecture' | 'county' | 'emirate' | 'district' | 'region'; area: 'neighborhood' | 'district' | 'suburb' | 'village_township' | 'locality'; postalCode: 'zip' | 'postal' | 'pin' | 'eircode' }; postalPattern: RegExp | null; regions: { key: string; names: string[] }[] }`;
  - `ADDRESS_COUNTRIES: CountryCode[]`.
  - An unknown country gives the generic layout `[['street'],['city','region','postalCode']]`.

- [ ] **Step 1: Check the license (stop point).** Read the license of Google's address metadata (`https://chromium-i18n.appspot.com/ssl-address/data` and libaddressinput's repository).
  - If it is CC-BY 4.0, Apache-2.0, MIT or another AGPL-3.0-compatible license, record the license and URL in `scripts/address-data.ts` and continue.
  - If it is not, stop and ask Carlos.
- [ ] **Step 2: Write the failing tests:**
  - `addressLayout('US').labels` is `{ region: 'state', postalCode: 'zip', … }`;
  - `addressLayout('IN').labels.postalCode` is `'pin'`, and `postalPattern.test('560001')` is true;
  - `addressLayout('JP').rows[0]` contains `'postalCode'`, and region comes before city (largest first);
  - `addressLayout('BR').rows.flat()` contains `'area'`, with `labels.area === 'neighborhood'`;
  - `addressLayout('GB').rows.flat()` doesn't contain `'region'`;
  - `addressLayout('IN').regions` has a region whose names include `'Karnataka'`;
  - a test that no file under `src/` other than the snapshot import references `chromium-i18n`.
- [ ] **Step 3: Run** them. Expected: FAIL.
- [ ] **Step 4: Write the script and the module.**
  - The script fetches each country's metadata once and keeps `fmt`, `lfmt`, `require`, `zip`, `state_name_type`, `sublocality_name_type`, `zip_name_type` and the `sub_keys`/`sub_names`/`sub_lnames` names.
  - Map `%A` to street, `%D` to area, `%C` to city, `%S` to region and `%Z` to postalCode. Drop `%N`, `%O` and `%R`. Use `lfmt` when present, for Latin-script order.
- [ ] **Step 5: Run** the script, then the tests. Expected: PASS. Commit the snapshot (check that its size stays under 1 MB).
- [ ] **Step 6: Commit** `feat(countries): bundled address layouts`

### Task 6: The address in Your details follows its country

**Files:**
- Modify: `src/shared/personal.ts` (`address` gains `area: text(200)`; `country` stays text, and new values are stored as ISO codes)
- Create: `src/shared/countries/names.ts`
- Modify: `src/renderer/src/components/personal/field-specs.ts` and the address editor (rows and labels from `addressLayout`; country is a `country-select`)
- Modify: `src/main/fill/field-labels.ts` (new `FieldKey` `'area'`, with labels in all 18 languages, such as `bairro`, `barrio`, `colonia`, `quartier`, `Stadtteil`, `locality`, `kelurahan`, `phường`, `町名`, `मोहल्ला`; add `'pin code'`, `'pincode'`, `'पिन कोड'`, `'पिनकोड'` and the mr, te, bn and ur equivalents to `postalCode`)
- Modify: `src/main/fill/resolve.ts` (`area`; `country` filled as the country's name in the form language when stored as a code)
- Modify: `src/renderer/src/locales/en/personal.json` (labels: `field.address.area.<type>`, `field.address.region.<type>`, `field.address.postalCode.<type>`), then 17 languages
- Test: `tests/unit/country-names.test.ts`, `tests/unit/resolve-field.test.ts`, `tests/unit/field-labels.test.ts`, `tests/e2e/personal.spec.ts`

**Interfaces:**
- Consumes: `addressLayout` (Task 5), `countryName` (Task 3).
- Produces: `countryCodeOf(text: string): CountryCode | null`. It matches ISO codes and country names in all 18 languages through `Intl.DisplayNames`, plus common short forms (`USA`, `U.S.`, `UK`, `UAE`).

- [ ] **Step 1: Write the failing tests:**
  - `countryCodeOf('United States')`, `countryCodeOf('USA')` and `countryCodeOf('Estados Unidos')` are all `'US'`;
  - `countryCodeOf('भारत')` is `'IN'`;
  - `countryCodeOf('Narnia')` is `null`;
  - `resolveField({ label: 'Country', type: 'text' }, profile)`, with address country `'IN'` and form language `en`, fills `'India'`; with free text `'India'` it fills `'India'` (Review Focus 2);
  - `labelKey('PIN code', 'en')` and `labelKey('पिन कोड', 'hi')` are `'postalCode'`;
  - `labelKey('Bairro', 'pt-BR')` is `'area'`;
  - E2E `'address fields follow the country'`: choosing India shows the labels "State" and "PIN code"; choosing Japan puts "Postal code" first and "Prefecture" before "City"; axe is clean.
- [ ] **Step 2: Run** them. Expected: FAIL.
- [ ] **Step 3: Implement it.** The editor takes the layout from the address's own country, else the home country. Fields the layout hides keep their stored values. Translate the new labels.
- [ ] **Step 4: Run** the unit tests, `pnpm build` and the E2E tests. Expected: PASS.
- [ ] **Step 5: Commit** `feat(countries): addresses follow their country`

### Task 7: "Fill this yourself" for ID and sensitive questions; US answers only on US forms

**Files:**
- Create: `src/main/fill/yourself.ts`
- Modify: `src/main/fill/resolve.ts` (new `Resolution` kind; the `Profile` gains `jobCountry`)
- Modify: `src/main/harness/guards/fill.ts` (`FillContext` gains `jobCountry`; a US-answer fill whose `jobCountry !== 'US'` is blocked with the new reason `'not_us_form'`)
- Modify: `src/main/harness/guards/private-details.ts` (`NEVER_KEPT_QUESTION`: replace `\bpin\b` with a pattern that skips `pin ?code`, `pincode` and `postal pin`; also accept the packs' ID labels)
- Modify: `src/main/fill/plan-page.ts` (`yourself` fields are not planned, and are added to `notes.yourself: string[]`)
- Modify: the apply review UI that shows `notes`, plus `src/renderer/src/locales/en/apply.json` and the 17 other languages
- Test: `tests/unit/yourself.test.ts`, `tests/unit/resolve-field.test.ts`, `tests/unit/fill-guard.test.ts`, `tests/unit/private-details.test.ts`, `tests/graph/apply*.test.ts` (the existing apply graph test file)

**Interfaces:**
- Consumes: `COUNTRY_PACKS` (Task 2).
- Produces:
  - `yourselfReason(label: string, language: LanguageCode, jobCountry: CountryCode | null): 'id' | 'sensitive' | null`. It checks all packs' `idFields`, plus the job country's `sensitiveQuestions`. When `jobCountry !== 'US'`, the four US equal-opportunity keys (`gender`, `ethnicity`, `disability`, `veteran`) are `'sensitive'` too.
  - `Resolution` adds `{ kind: 'yourself'; reason: 'id' | 'sensitive' }`.
  - `Profile.jobCountry: CountryCode | null` and `FillContext.jobCountry?: CountryCode | null` (`null` means unknown and is treated as not US).
  - `PagePlan` notes add `yourself: string[]` (the field labels).

- [ ] **Step 1: Write the failing tests:**
  - `isNeverKept('PIN', '')` is true; `isNeverKept('PIN code', '')` and `isNeverKept('Pincode', '')` are false (Review Focus 3);
  - `resolveField({ label: 'Gender', type: 'select', options: ['Male','Female','Prefer not to say'] }, { ...profile with eeo gender 'female', jobCountry: 'IN' })` is `{ kind: 'yourself', reason: 'sensitive' }`, and with `jobCountry: 'US'` it fills `'Female'` (Review Focus 1);
  - `checkFill` of a personal-source gender fill with `jobCountry: 'IN'` is `{ ok: false, reason: 'not_us_form' }`;
  - graph test `'fields to fill yourself are listed at the review'`: a page with "Social Security Number" and "Email" fills Email, lists "Social Security Number" in `notes.yourself`, and asks nothing.
- [ ] **Step 2: Run** them. Expected: FAIL.
- [ ] **Step 3: Implement it.** `resolveField` calls `yourselfReason` first, before any lookup.
  - The review shows `apply.yourself.title` ("Fill these in yourself before you send") with the labels as a list. Under it goes `apply.yourself.why` ("Alex never keeps ID numbers, dates of birth or answers like these.").
  - Translate both texts.
- [ ] **Step 4: Run** the unit and graph tests. Expected: PASS. Then `pnpm build` and `npx playwright test tests/e2e/apply*.spec.ts`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(fill): leave ID and sensitive questions to the person`

### Task 8: The job's country

**Files:**
- Create: `src/main/jobs/country.ts`
- Modify: `src/main/services/application-service.ts` (store the country with the apply setup next to `language`)
- Modify: `src/main/harness/graphs/apply.ts` (the `setup.jobCountry` field, passed to `planPage`'s profile and to `checkFill`)
- Modify: `src/main/documents/page-size.ts` (`auto` uses the job country's pack `resume.pageSize` when there is a pack, else today's rule)
- Test: `tests/unit/job-country.test.ts`, `tests/unit/page-size.test.ts`

**Interfaces:**
- Consumes: `countryCodeOf` (Task 6), `addressLayout(...).regions` (Task 5), `LANGUAGE_COUNTRIES` (Task 2).
- Produces: `jobCountryOf(input: { location: string; url: string; formLanguage: LanguageCode; home: CountryCode | null }): CountryCode | null`. It tries these in order:
  1. a country name or code in `location`;
  2. a region name in `location` (all `ADDRESS_COUNTRIES` regions; US state codes such as `TX`, but only after a comma);
  3. a well-known city list per supported pack (India: Bengaluru, Bangalore, Mumbai, Pune, Hyderabad, Chennai, Delhi, Gurugram, Gurgaon, Noida, Kolkata, Ahmedabad);
  4. the country-code part of the URL's host (`.in`, `.co.in`, `.de`, `.co.jp`, `.com.br`; not `.io`, `.ai`, `.co`, `.me`, `.tv`);
  5. the form language, when `LANGUAGE_COUNTRIES[language]` has exactly one country;
  6. `home`.

- [ ] **Step 1: Write the failing tests:**
  - `'Austin, TX'` gives `US`;
  - `'Bengaluru, Karnataka'` gives `IN`, and so does `'Pune'` (Review Focus 4);
  - `'Remote'` with url `https://jobs.example.co.in/x` gives `IN`;
  - `'Remote'` with `https://boards.greenhouse.io/x`, form language `ja` and home `US` gives `JP`;
  - `'Remote'` with `.io`, form language `en` and home `null` gives `null`;
  - `pageSizeFor('auto', 'US', 'IN')` is `'A4'`.
- [ ] **Step 2: Run** them. Expected: FAIL.
- [ ] **Step 3: Implement it.** `pageSizeFor(setting, computerCountry, jobCountry?: CountryCode | null)` gains its third parameter.
- [ ] **Step 4: Run** the unit and graph tests. Expected: PASS.
- [ ] **Step 5: Commit** `feat(countries): find the job's country`

### Task 9: India pack

**Files:**
- Create: `src/shared/countries/in.ts` (registered in `index.ts`)
- Modify: `src/main/fill/field-labels.ts` (new `FieldKey` `'noticePeriod'` for all 18 languages; `salary` gains `'current ctc'`, `'expected ctc'`, `'ctc'` and the hi/mr/te/bn/ur equivalents)
- Modify: `src/main/fill/resolve.ts` (`noticePeriod` from `availability.noticePeriod`)
- Test: `tests/unit/country-in.test.ts`

- [ ] **Step 1: Research.** Use official sources (UIDAI, the Income Tax Department, the Election Commission, EPFO, the Ministry of Social Justice for reservation categories) and two large Indian job boards' application forms. For each fact, record the URL, the date read, and what it covers in `sources`.
- [ ] **Step 2: Write the failing tests.** `yourselfReason(label, lang, 'IN')` is:
  - `'id'` for `Aadhaar number`, `आधार संख्या`, `PAN`, `PAN card number`, `पैन`, `Voter ID`, `EPIC number`, `UAN`, `Passport number` and `Driving licence number`;
  - `'sensitive'` for `Category`, `Caste`, `SC/ST/OBC`, `श्रेणी`, `जाति`, `Religion`, `Father's name`, `पिता का नाम`, `Mother's name`, `Marital status`, `Date of birth`, `जन्म तिथि`, `Nationality`, `Domicile` and `Gender`;
  - each sensitive and ID label in hi, mr, te, bn and ur (one each at least).

  Also:
  - `labelKey('Notice period', 'en')` is `'noticePeriod'`;
  - `labelKey('Current CTC', 'en')` is `'salary'`;
  - `packFor('IN')!.formLanguages` is `['en','hi','mr','te','bn','ur']`, `resume` is `{ photo: 'common', dateOfBirth: 'common', pageSize: 'A4' }`, and `verified` is `false`;
  - the submit-blocker tests still pass in all six form languages (already covered; re-run).
- [ ] **Step 3: Run** them. Expected: FAIL.
- [ ] **Step 4: Write `in.ts`** from the research and add the labels.
- [ ] **Step 5: Run** `npx vitest run tests/unit`. Expected: PASS.
- [ ] **Step 6: Commit** `feat(countries): India`

### Task 10: India end to end, resume conventions, docs and the release post

**Files:**
- Modify: `tests/fixtures/mock-ats.ts` (an `/in/apply` page with these fields:
  - Full name, Email, Mobile number;
  - Address line, Locality, City, State, PIN code;
  - Aadhaar number, PAN, Category, Father's name, Date of birth, Gender;
  - Current CTC, Notice period;
  - a Submit button)
- Modify: `src/main/templates/` resume templates (when the job country's pack says `photo: 'expected'` or `dateOfBirth: 'expected'`, a labelled empty spot; for India, where both are `'common'`, the review shows a note instead)
- Modify: the review screen (`documents.country.note`: "Written for a job in {country}. Resumes there often include a photo and date of birth. Alex leaves these out; add them yourself if you want to.", shown only when the pack says `common` or `expected`), then the 17 languages
- Modify: `CLAUDE.md` (Status: country support, the release model, the coverage list), and `site/` only if Task 1's copy needs "starting with India" changed to "now in India"
- Create: `site/src/content/blog/en/alex-in-india.md` and its 17 translations
- Test: `tests/e2e/apply-india.spec.ts`, `tests/e2e/documents.spec.ts`

- [ ] **Step 1: Write the failing E2E test** `'fills an Indian form and leaves ID and sensitive fields'`. With Your details holding:
  - an Indian address (PIN `560001`, state Karnataka);
  - a `+91` phone;
  - US equal-opportunity answers;

  "Fill it for me" on `/in/apply` reaches the review with:
  - PIN code, State, Mobile and Notice period filled;
  - Aadhaar, PAN, Category, Father's name, Date of birth and Gender empty, and listed under "Fill these in yourself before you send";
  - Submit never clicked.

  Also axe clean on the review in light, dark and RTL.
- [ ] **Step 2: Write the failing E2E test** `'review notes Indian resume conventions'`: documents for a job located in "Pune" show `documents.country.note` naming India.
- [ ] **Step 3: Run** `pnpm build && npx playwright test tests/e2e/apply-india.spec.ts tests/e2e/documents.spec.ts`. Expected: FAIL.
- [ ] **Step 4: Implement it.** Then translate the new texts.
- [ ] **Step 5: Run the full gate and `pnpm site:check`.** Expected: all green.
- [ ] **Step 6: Write the blog post.** Follow CLAUDE.md "Writing blog posts":
  - **Facts:** what works for India, what Alex never keeps and why, the unchecked note and how to report a problem;
  - **Links:** `/download`, `/privacy-by-design`;
  - **Translations:** translate by hand with the glossary and the blind check (no OpenRouter spending).

  Then run `pnpm site:check`.
- [ ] **Step 7: Commit** `feat(countries): India end to end` and `blog: Alex now works for job applications in India`. Merge into local `main`. Tagging and publishing the release stay with Carlos.

## Left for later country plans (from the spec, not needed for India)
- **Name order** (family name first): needed for Japan, China and Vietnam. It goes into the pack schema with the Japan plan.
- **Pack `workPermit` questions:** today's `authorization` items are already per country and cover India's forms (authorized, sponsorship). Add it to the schema when a country's forms ask something they can't answer.
- **Form languages outside Alex's 18,** each with its own submit-blocker words and tests: first needed for Belgium (Dutch) and Switzerland (Italian).

## Follow-ups found while building (for the next country plans)
From the final review and the task reviews; none blocks the India release.
- **Release checklist (Carlos):** set `draft: false` in the 18 `alex-in-india.md` files and change the FAQ "starting with India" to "now in India" (18 languages); confirm the blog tags `privacy` and `resumes`.
- **Never-keep checks:** `isNeverKept` returns early when a value equals one of the person's own emails or links, which skips the Aadhaar and card checks too (apply it to the PAN check only); a PAN inside a real link or email is exempt by design.
- **Job country:** an unlisted "<Indiana town>, IN" now reads as unknown (US answers left to the person); "Lahore, Punjab" reads as India until a Pakistan pack exists; "Berlin, DE" (Delaware) reads as Germany; an old in-flight apply run has no job country (re-derive it); documents and filling work the job country out separately, and `src/main/index.ts` computes it twice; `ApplicationService.list()` parses every location on each call.
- **Texts:** `personal.country.notYet`/`unchecked` in mr and bn put a postposition after `{country}`; `review.country.note` needs its own wording for a future pack with `expected`; pt-PT shows "Localidade" twice for Ireland.
- **Labels:** "License number"/"Número de licencia" also catch professional licences; "Tax ID" can catch EIN fields; bare "SC"/"ST" answers are refused outside state questions; "Bharat" isn't read as India in free-text addresses; the EEOC source URL is the EEO-1 page.
- **UI and tests:** the "Fill these in yourself" section has no RTL axe pass and shows a label once when two pages share it; the country-note test leaves `home_country = 'ZZ'`; the region field is free text; `addressLayout` returns shared mutable objects; `AddressEntry` and the `CountryField` select markup are duplicated.
- **Before Pakistan:** review every pack's whole-label (`exact`) words against `isSensitiveLabel` again; the bare Urdu "زمرہ" (category) is now sensitive on every form.
