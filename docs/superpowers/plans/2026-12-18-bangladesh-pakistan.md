# Bangladesh and Pakistan Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship country packs for Pakistan and Bangladesh. With India already done, they finish Alex's last two half-done languages, ur and bn.

**Architecture:**
- **Same template as Japan through Vietnam** (`2026-12-17-next-countries.md`, Part B). Each country gets:
  - a hand-researched pack in `src/shared/countries/<code>.ts` (`countryPackSchema`, registered in `index.ts`);
  - its field labels in `fill/field-labels.ts`;
  - checks on the shape of its ID numbers in `guards/private-details.ts`;
  - its well-known places in `jobs/country.ts`;
  - a mock form with a row in `tests/e2e/apply-countries.spec.ts`;
  - a blog post (`draft: true`).
- **No new shared pieces.** Both countries ask for a present and a permanent address; the permanent one is the address printed on the CNIC (Pakistan) or the NID (Bangladesh). That is the existing `address.registered` flag, which Indonesia and Vietnam already use.
- **Shared languages:** ur is also an Indian language, and bn is too. An Urdu or Bengali form, or a label in those scripts, never decides the job's country by itself; the location and the site do.

**Tech Stack:** TypeScript, zod, React, i18next, Vitest, Playwright, Astro (blog posts).

**Spec:** `docs/superpowers/specs/2026-12-16-country-support-design.md` (order row 3: "Bangladesh, Pakistan | bn, ur | 1 each").

## Global Constraints
- **Never stored (rule 4g, the spec's "Decided with Carlos"):** never kept and never filled by Alex; they go to "Fill these in yourself":
  - government ID numbers (CNIC, NICOP, B-Form, NTN; NID, birth registration number, TIN, BIN; passport and driving licence numbers);
  - date of birth, age, place of birth;
  - photo, gender, marital status, dependants, nationality, religion, sect, caste;
  - father's, mother's, husband's or spouse's name ("Father's/Husband's name", "পিতার নাম", "والد کا نام");
  - domicile (Pakistan's province and district of domicile) and home district (Bangladesh's নিজ জেলা), which decide quotas;
  - quota claims (freedom fighter quota, minority, disability, provincial or regional quota);
  - height, weight, blood group and health; Hafiz-e-Quran.
- **US answers** (`eeo` kind) are used only on forms whose job country is `US`. Unchanged.
- **Form languages:** Pakistan `['ur','en']`, Bangladesh `['bn','en']`. Both are among Alex's 18; no new form language.
- **Facts need sources.** Every pack fact is backed by `sources` (URL, date read, what it covers). A resume convention no reputable source settles is `'avoid'`, with a code comment. No made-up claims in packs or posts.
- **Test ID numbers** are made up to fit the shape and are never a real person's number.
- **Every new UI text** goes through `t()` and is translated into the 17 other languages, then checked blind (rule 12). `pnpm i18n:check` must pass.
- **No OpenRouter spending; never push.** Gate per task: lint, typecheck, `i18n:check`, unit and graph tests, build and E2E, plus `pnpm site:check` for posts. Merge each green task into local `main`. Tagging and publishing releases stay with Carlos.

## Review Focus
1. **Place names shared with India:** "Hyderabad, Telangana" and bare "Hyderabad" stay `IN`; "Hyderabad, Sindh" and "Hyderabad, Pakistan" are `PK`. "Lahore, Punjab" is `PK`; "Ludhiana, Punjab" and "Amritsar, Punjab" stay `IN`. "Kolkata, West Bengal" stays `IN`; "Dhaka" and "Chattogram" are `BD`. (Task 1)
2. **ID shapes against ordinary numbers:** a CNIC `35202-1234567-1` and the same 13 digits bare are refused; Pakistani mobiles (`0300 1234567`, `+92 300 1234567`) and Bangladeshi mobiles (`01712-345678`, `+880 1712 345678`) are never refused in a phone field; a 17-digit NID or birth registration number is refused; dates, years and order numbers are never refused. (Tasks 2 and 4)
3. **Father's or husband's name:** "Father's/Husband's Name", "S/O, D/O, W/O" and "Guardian's name" are left to the person on any form, in en, ur and bn, and never get the person's own name. (Tasks 2 and 4)
4. **Present and permanent address:** "Present address" and "Mailing address" fill from the address not marked registered; "Permanent address" (مستقل پتہ, স্থায়ী ঠিকানা) only from the one marked registered, never the home one. (Tasks 3 and 5)
5. **Bengali and Urdu labels in Indian forms keep working:** India's bn and ur labels (from `in.ts`) give the same results before and after. (Tasks 2 and 4)

---

### Task 1: The job's country for Pakistan and Bangladesh

**Files:** modify `src/main/jobs/country.ts`; test `tests/unit/job-country.test.ts`.

- [ ] **Step 1: Write failing tests** for every case in Review Focus 1, plus:
  - `PK`: "Karachi", "Lahore", "Islamabad", "Rawalpindi", "Faisalabad", "Peshawar", "Multan", "Quetta", "Sialkot", "Karachi, Sindh", "Remote - Pakistan", a `.pk` site;
  - `BD`: "Dhaka", "Chittagong", "Chattogram", "Sylhet", "Khulna", "Rajshahi", "Gazipur", "Narayanganj", "Dhaka, Bangladesh", a `.bd` site;
  - stays `US`: "Lahore, PA" is not a place; bare codes "PK" and "BD" after a comma read as the countries;
  - an Urdu form for a job whose location is "Lucknow" stays `IN`; an Urdu form with no location and no site is `null` (not guessed).
- [ ] **Step 2: Run** `npx vitest run tests/unit/job-country.test.ts`. Expected: FAIL.
- [ ] **Step 3: Add the places** (the 15 largest cities of each, and the province names Sindh, Khyber Pakhtunkhwa, Balochistan, Gilgit-Baltistan, and Bangladesh's eight divisions). Hyderabad and Punjab are read by their neighbours, as in Review Focus 1.
- [ ] **Step 4: Run** `npx vitest run tests/unit`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(countries): job country for Pakistan and Bangladesh`.

### Task 2: Pakistan pack

**Files:** create `src/shared/countries/pk.ts`; modify `field-labels.ts` (ur, en), `guards/private-details.ts` (CNIC shape); test `tests/unit/country-pk.test.ts`.

- [ ] **Step 1: Research.** Sources:
  - NADRA (CNIC, NICOP, B-Form; the 13-digit number and its `xxxxx-xxxxxxx-x` form);
  - FBR (NTN, now the CNIC for individuals);
  - the Federal Public Service Commission's application form and domicile rules;
  - the Prevention of Electronic Crimes Act and the draft Personal Data Protection Bill (sensitive data);
  - two large Pakistani job boards' forms (Rozee.pk, Mustakbil).
- [ ] **Step 2: Write failing tests.** `yourselfReason(label, lang, 'PK')` is:
  - `'id'` for CNIC, CNIC No., CNIC Number, NIC, NICOP, B-Form, NTN, Passport No., Driving licence No., شناختی کارڈ نمبر, قومی شناختی کارڈ نمبر, پاسپورٹ نمبر;
  - `'sensitive'` for Father's Name, Father's/Husband's Name, Husband's Name, Guardian's Name, S/O, D/O, W/O, Domicile, Province of Domicile, District of Domicile, Religion, Sect, Caste, Gender, Marital Status, Date of Birth, Age, Place of Birth, Nationality, Disability, Hafiz-e-Quran, CNIC issue date, CNIC expiry date, والد کا نام, شوہر کا نام, ڈومیسائل, مذہب, جنس, ازدواجی حیثیت, تاریخ پیدائش, قومیت.

  Also:
  - `labelKey('Present Address','en')` and `labelKey('موجودہ پتہ','ur')` are `'street'`;
  - `labelKey('Permanent Address','en')` and `labelKey('مستقل پتہ','ur')` read as the registered address;
  - `labelKey('Postal Code','en')` is `'postalCode'`; `labelKey('Province','en')` is `'region'`;
  - the pack has `formLanguages: ['ur','en']`, `familyFirstLanguages: []`, `nameReading: false`, `address: { splitNumber: false, registered: true }`, `verified: false`, and `resume` values from the research;
  - `removeForbidden` takes out resume lines "CNIC: 35202-1234567-1", "Father's Name: …", "Domicile: Punjab" and "Religion: Islam";
  - the CNIC shape (13 digits, with or without dashes) is refused in free text and form fills; the cases in Review Focus 2 hold;
  - India's existing ur tests still pass (Review Focus 5).
- [ ] **Step 3: Run.** Expected: FAIL.
- [ ] **Step 4: Write `pk.ts`, the labels and the shape check.**
- [ ] **Step 5: Run** `npx vitest run tests/unit` and `pnpm test:graph`. Expected: PASS.
- [ ] **Step 6: Commit** `feat(countries): Pakistan`.

### Task 3: Pakistan end to end and the post

`/pk/apply` has these fields:
- Full Name; Email; Mobile Number;
- Present Address, City, Province, Postal Code, Permanent Address;
- CNIC Number, Father's/Husband's Name, Domicile, Religion, Date of Birth;
- a Submit button.

Your details holds one present address in Lahore and one marked registered in Multan, a `+92` mobile, and the US equal-opportunity answers.
- **Filled:** name, email, mobile, both addresses with their parts.
- **Left to the person:** every ID and sensitive field, listed under "Fill these in yourself before you send"; Submit never clicked; axe clean in light, dark and RTL.

Then:
- update `CLAUDE.md` Status: the Pakistan pack; ur is finished;
- write `site/src/content/blog/en/alex-in-pakistan.md` (`draft: true`, tags `privacy`, `resumes`; "eighth country, after the United States, India, Japan, Brazil, Egypt, Indonesia and Vietnam") and its 17 translations (three translators, blind back-check, scorer; fix every score of 2 or more);
- run the full gate and `pnpm site:check`;
- add Pakistan's release checklist to the end of this plan.

Commit, then merge.

### Task 4: Bangladesh pack

**Files:** create `src/shared/countries/bd.ts`; modify `field-labels.ts` (bn, en), `guards/private-details.ts` (NID and birth registration shapes); test `tests/unit/country-bd.test.ts`.

- [ ] **Step 1: Research.** Sources:
  - the Election Commission (NID: 10-digit smart card and 13- and 17-digit older numbers);
  - the Office of the Registrar General (17-digit birth registration number);
  - the National Board of Revenue (12-digit e-TIN);
  - the Bangladesh Public Service Commission's online application form (quotas, home district);
  - the Digital Security / Cyber Security Act and the draft Personal Data Protection Ordinance (sensitive data);
  - two large Bangladeshi job boards' forms (Bdjobs, Chakri).
- [ ] **Step 2: Write failing tests.** `yourselfReason(label, lang, 'BD')` is:
  - `'id'` for NID, NID No., National ID Number, Birth Registration No., TIN, e-TIN, Passport No., Driving Licence No., জাতীয় পরিচয়পত্র নম্বর, এনআইডি নম্বর, জন্ম নিবন্ধন নম্বর, পাসপোর্ট নম্বর;
  - `'sensitive'` for Father's Name, Mother's Name, Spouse's Name, Guardian's Name, Religion, Gender, Marital Status, Date of Birth, Age, Place of Birth, Home District, Nationality, Quota, Freedom Fighter Quota, Blood Group, Height, Weight, পিতার নাম, মাতার নাম, স্বামী/স্ত্রীর নাম, ধর্ম, লিঙ্গ, বৈবাহিক অবস্থা, জন্ম তারিখ, নিজ জেলা, জাতীয়তা, কোটা, রক্তের গ্রুপ.

  Also:
  - `labelKey('Present Address','en')` and `labelKey('বর্তমান ঠিকানা','bn')` are `'street'`;
  - `labelKey('Permanent Address','en')` and `labelKey('স্থায়ী ঠিকানা','bn')` read as the registered address;
  - `labelKey('District','en')` and `labelKey('জেলা','bn')` are `'region'` (only as an address part; "Home District" stays sensitive); `labelKey('Post Code','en')` and `labelKey('পোস্ট কোড','bn')` are `'postalCode'`;
  - the pack has `formLanguages: ['bn','en']`, `familyFirstLanguages: []`, `nameReading: false`, `address: { splitNumber: false, registered: true }`, `verified: false`, and `resume` values from the research;
  - `removeForbidden` takes out resume lines "NID: …", "Father's Name: …", "Mother's Name: …", "Religion: Islam" and "Blood Group: B+";
  - the 17-digit NID or birth registration shape is refused; a 10- or 13-digit NID only next to an ID label (bare 10 and 13 digits are too common to refuse); the cases in Review Focus 2 hold;
  - India's existing bn tests still pass (Review Focus 5).
- [ ] **Step 3: Run.** Expected: FAIL.
- [ ] **Step 4: Write `bd.ts`, the labels and the shape check.**
- [ ] **Step 5: Run** `npx vitest run tests/unit` and `pnpm test:graph`. Expected: PASS.
- [ ] **Step 6: Commit** `feat(countries): Bangladesh`.

### Task 5: Bangladesh end to end and the post

`/bd/apply` has these fields:
- Full Name; Email; Mobile;
- বর্তমান ঠিকানা (present address), District, Post Code, স্থায়ী ঠিকানা (permanent address);
- NID Number, Father's Name, Mother's Name, Religion, Date of Birth, Home District;
- a Submit button.

Your details holds one present address in Dhaka and one marked registered in Sylhet, a `+880` mobile, and the US equal-opportunity answers.
- **Filled:** name, email, mobile, both addresses with their parts.
- **Left to the person:** every ID and sensitive field, as in Task 3.

Then, as in Task 3: `CLAUDE.md` (Bangladesh pack; bn is finished), the post `alex-in-bangladesh` ("ninth country, after … and Pakistan") with 17 translations and the blind check, the full gate and `pnpm site:check`, and Bangladesh's release checklist. Commit, then merge.

## Calls made in this plan (Claude's, correctable)
- Pakistan before Bangladesh: Pakistan's forms are mostly in English, so its labels are the smaller step; both finish a language.
- Domicile and home district are sensitive: they decide quotas, like India's reservation category.
- Permanent address uses the existing registered-address flag, like Indonesia's KTP address.
- A bare 10- or 13-digit number is not refused as a Bangladeshi NID without an ID label; the 13-digit CNIC is, because it has its own dashed form and Pakistani phone numbers have 11 digits (or 12 with 92).

## Release checklists (Carlos)

### Pakistan
- After Vietnam's release (Pakistan's post says it is the eighth country, after the US, India, Japan, Brazil, Egypt, Indonesia and Vietnam): set `draft: false` in the 18 `alex-in-pakistan.md` files.
- Change the FAQ answer about countries (`site/src/i18n/<code>.json`) to name Pakistan too, in 18 languages.
- Confirm the blog tags `privacy` and `resumes`.
- Confirm there is no review note for Pakistan: its pack says `photo: 'avoid'`, `dateOfBirth: 'avoid'`, since only commercial CV guides and government templates (NACTA) speak of them; the post says the review adds no note and why. If a reputable source turns up, change both to `'common'` and the post with them.
- With Pakistan (or India, which now has `address.registered` too) as home country, try both forms in Your details: typing the CNIC address in "Address on your ID card", and marking the home address as on the card.
- Before setting `verified: true` in `pk.ts`: someone who lives in Pakistan checks the English and Urdu labels (CNIC, NICOP and B-Form, NTN, father's or husband's name, S/O D/O W/O, domicile, quota, religion, sect, caste, Hafiz-e-Quran, present and permanent address) on real forms, such as Rozee.pk's, Mustakbil's and FPSC's, and reads the NADRA, FPSC and MoITT (draft Personal Data Protection Bill) pages that Alex's research couldn't read automatically.
- By hand: "Fill it for me" on a real Pakistani application form (English and Urdu labels), with a present address and a different CNIC address saved in Your details, and an exported resume for a Lahore job on A4.

### Bangladesh
- After Pakistan's release (Bangladesh's post says it is the ninth country, after the US, India, Japan, Brazil, Egypt, Indonesia, Vietnam and Pakistan): translate the post (`pnpm blog:translate alex-in-bangladesh`), then set `draft: false` in the 18 `alex-in-bangladesh.md` files.
- Change the FAQ answer about countries (`site/src/i18n/<code>.json`) to name Bangladesh too, in 18 languages.
- Confirm the blog tags `privacy` and `resumes`.
- Confirm there is no review note for Bangladesh: its pack says `photo: 'avoid'`, `dateOfBirth: 'avoid'`, since only sample CVs (Daffodil International University's) and a commercial résumé builder speak of personal details; the post says the review adds no note and why. If a reputable source turns up, change both to `'common'` and the post with them.
- Your details' Bangladeshi address form asks for the district (free text, kept as the region; `FORM_OVERRIDES` in `src/shared/countries/address.ts`, while written addresses keep the bundled format), and "District" fields fill from it. The post claims only the city and post code; if the district is wanted there, add it (the post is near its 1,500-word cap). Consider offering the 64 districts as a list.
- With Bangladesh as home country, try both forms in Your details: typing the NID address in "Address on your ID card", and marking the home address as on the card.
- Before setting `verified: true` in `bd.ts`: someone who lives in Bangladesh checks the English and Bengali labels (NID, birth registration, e-TIN, TIN and BIN, father's and mother's names, home district, freedom fighter and other quotas, religion, present and permanent address, District, Post Code) on real forms, such as Bdjobs', Chakri's and BPSC's (Teletalk), and reads the Election Commission (nidw.gov.bd), NBR and BPSC pages that Alex's research couldn't read automatically, and the gazetted Personal Data Protection Ordinance.
- By hand: "Fill it for me" on a real Bangladeshi application form (English and Bengali labels), with a present address and a different NID address saved in Your details, and an exported resume for a Dhaka job on A4.
