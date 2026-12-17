# Next Countries (Japan, Brazil, Egypt, Indonesia, Vietnam) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship country packs for Japan, Brazil, Egypt, Indonesia and Vietnam, one release each. Each pack finishes one of Alex's languages: ja, pt-BR, arz, id and vi. Before the packs, build the few pieces they share: names written family name first, name readings in kana, house number and address complement, and an ID card's registered address.

**Architecture:**
- **Same template as India.** Each country gets:
  - a hand-researched pack in `src/shared/countries/<code>.ts` (`countryPackSchema`);
  - field labels in `fill/field-labels.ts`;
  - checks on the shape of its ID numbers in `guards/private-details.ts`;
  - its well-known cities in `jobs/country.ts`;
  - a mock form with a row in one shared E2E spec;
  - a blog post saved as a draft.
- **New pack fields:**
  - `familyFirstLanguages`: the languages in which this country writes names family name first;
  - `nameReading`: its forms ask for the name's reading;
  - `address.splitNumber`: its forms ask for the house number and complement separately;
  - `address.registered`: its forms ask for the address on the ID card or household registration as well as the current one.

  Code reads these fields; the UI shows the extra fields only when the person's home country (or an address's own country) asks for them.

**Tech Stack:** TypeScript, zod, React, i18next, Vitest, Playwright, Astro (blog posts).

**Spec:** `docs/superpowers/specs/2026-12-16-country-support-design.md`. Same decisions as the India plan (`docs/superpowers/plans/2026-12-16-country-support.md`), whose "Follow-ups" list this plan partly closes.

## Global Constraints
- **Never stored (rule 4g, the spec's "Decided with Carlos"):** these are never kept and never filled by Alex; they go to "Fill these in yourself":
  - government ID numbers;
  - date of birth, age and place of birth;
  - photo, gender, marital status, dependants, nationality, religion and ethnicity;
  - father's or mother's name, and any name that holds them (Egypt's four-part name);
  - residence status, military service status, political or party membership;
  - height, weight, blood type and health;
  - Brazil's color/race, PcD (disability) and "nome social".
- **Not sensitive, stored like the name and address:**
  - a name's reading in kana (`firstNameReading`, `lastNameReading`);
  - house number and complement;
  - a "registered address" flag on an address.
- **US answers** (`eeo` kind) are used only on forms whose job country is `US`. Unchanged.
- **Form languages:** ja, pt-BR, ar, arz, id, vi and en. All are among Alex's 18, so the submit blocker already knows them; no new form language.
- **Facts need sources.** Every pack fact is backed by `sources` (URL, date read, what it covers). A resume convention that no reputable source settles is `'avoid'` (no note, no spot), with a code comment saying so. No made-up claims in packs or posts.
- **Test ID numbers** are generated to pass the check digits; they are never a real person's number.
- **Every new UI text** goes through `t()` and is translated into the 17 other languages, then checked blind (rule 12). `pnpm i18n:check` must pass.
- **Countries are ISO 3166-1 alpha-2 codes,** upper case.
- **No OpenRouter spending; never push.** Gate per task: lint, typecheck, `i18n:check`, unit tests, build and E2E, plus `pnpm site:check` for posts. Merge each green task into local `main`. Tagging and publishing releases stay with Carlos.

## Review Focus
1. **Place names shared with the US:**
   - "Cairo, GA", "Alexandria, VA" and "Pittsburgh, PA" stay the US;
   - "Cairo", "Alexandria, Egypt", "Belém, PA", "São Paulo, SP" and "Natal, RN" are not the US.

   (Task 5)
2. **ID number shapes against ordinary numbers:** phone numbers in each country's own format, dates, order numbers and years must never be refused. A 12-digit My Number or CCCD, a 16-digit NIK, a 14-digit Egyptian national ID and an 11-digit CPF are refused, with or without separators. (Task 4)
3. **Name order on mixed forms:**
   - a Japanese job's English-language form gets "Taro Yamada";
   - its Japanese form gets "山田 太郎";
   - separate 姓 and 名 fields are unaffected;
   - an empty reading is asked for, never made up from the Latin spelling.

   (Task 2)
4. **Addresses saved before this change:** a Brazilian form's "Número" asks when the house number is empty, never cut out of the street line. A form's registered-address field asks unless an address is marked registered. (Task 3)
5. **Names that hold more than Alex keeps:** "Nome social", "الاسم رباعي" and "Nama ibu kandung" go to "Fill these in yourself". They are never filled with the preferred name or with first plus last name. (Tasks 8 and 10)

---

## Part A: shared groundwork

### Task 1: New pack fields

**Files:**
- Modify: `src/shared/countries/schema.ts`, `us.ts`, `in.ts`
- Test: `tests/unit/country-packs.test.ts`

**Interfaces:**
- Produces, on `countryPackSchema`:
  - `familyFirstLanguages: LanguageCode[]`;
  - `nameReading: boolean`;
  - `address: { splitNumber: boolean; registered: boolean }`.
- Produces `familyFirst(code: CountryCode | null, language: LanguageCode): boolean` in `src/shared/countries/person-name.ts`. It is true when the pack lists the language in `familyFirstLanguages`.
- US and IN packs: `familyFirstLanguages: []`, `nameReading: false`, `address: { splitNumber: false, registered: false }`.

- [ ] **Step 1: Write failing tests:**
  - the schema rejects a pack missing any of the new fields;
  - `familyFirst('US','en')` is false;
  - `familyFirst(null,'ja')` is false;
  - with a stand-in pack `{ code: 'JP', familyFirstLanguages: ['ja'] }`, `familyFirst('JP','ja')` is true and `familyFirst('JP','en')` is false.
- [ ] **Step 2: Run** `npx vitest run tests/unit/country-packs.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** the schema fields, `person-name.ts`, and the US and IN values.
- [ ] **Step 4: Run** `npx vitest run tests/unit`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(countries): pack fields for name order, readings and address parts`

### Task 2: Name order and name readings

**Files:**
- Modify: `src/shared/personal.ts` (`person` gains `firstNameReading`, `lastNameReading`: `text(200)`)
- Modify: the Your details person editor (the two reading fields, shown when the home country's pack has `nameReading`, or when either field already holds a value), `locales/en/personal.json`, then the other 17 languages
- Modify: `src/main/fill/field-labels.ts` (new `FieldKey`s `firstNameReading`, `lastNameReading`, `fullNameReading`; ja labels セイ, メイ, フリガナ, ふりがな, 氏名（フリガナ）, 姓（フリガナ）, 名（フリガナ）)
- Modify: `src/main/fill/resolve.ts` (`fullName` and `fullNameReading` follow `familyFirst(jobCountry, formLanguage)`)
- Modify: `src/shared/countries/person-name.ts` (`orderedName`, `toHiragana`)
- Modify: the resume and letter header rendering in `src/main/templates/` (family name first when `familyFirst(jobCountry, documentLanguage)`)
- Test: `tests/unit/person-name.test.ts`, `tests/unit/resolve.test.ts`, `tests/unit/templates.test.ts`

**Interfaces:**
- Consumes: `familyFirst` (Task 1).
- Produces:
  - `orderedName(first: string, last: string, familyFirst: boolean): string`: joined with one space, skipping empty parts;
  - `toHiragana(kana: string): string`: maps katakana U+30A1–U+30F6 to hiragana and leaves everything else as it is;
  - `FieldKey`s `firstNameReading`, `lastNameReading`, `fullNameReading`.

- [ ] **Step 1: Write failing tests:**
  - `orderedName('太郎','山田',true)` is `'山田 太郎'`;
  - `orderedName('Taro','Yamada',false)` is `'Taro Yamada'`;
  - `orderedName('','山田',true)` is `'山田'`;
  - `toHiragana('ヤマダ タロウ')` is `'やまだ たろう'`;
  - `labelKey('フリガナ','ja')` is `'fullNameReading'`, `labelKey('セイ','ja')` is `'lastNameReading'` and `labelKey('姓','ja')` is still `'lastName'`;
  - with a stand-in JP pack (`familyFirstLanguages: ['ja']`, `nameReading: true`), resolving on a JP form:
    - `fullName` is `'山田 太郎'` in ja and `'太郎 山田'` on an en form;
    - `fullNameReading` with the label ふりがな gives hiragana, and with the label フリガナ gives the katakana as stored;
    - an empty reading resolves to `missing` (asked), never a value;
  - the resume header for a JP job in ja puts the family name first; in en, it puts the given name first.
- [ ] **Step 2: Run** them. Expected: FAIL.
- [ ] **Step 3: Implement.** The reading fields go to models only as placeholders, like the name (`personal/known.ts`). Then translate the new texts.
- [ ] **Step 4: Run** `npx vitest run tests/unit` and `pnpm i18n:check`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(countries): name order and name readings`

### Task 3: House number, complement and the registered address

**Files:**
- Modify: `src/shared/personal.ts` (`address` gains `number: text(30)`, `unit: text(200)`, `registered: z.boolean().default(false)`)
- Modify: the address editor (number and unit shown when the address country's pack has `address.splitNumber`; the checkbox "This is the address on my ID card" shown when the home country's pack has `address.registered`; each shown anyway once it holds a value), `locales/en/personal.json`, then the 17 languages
- Modify: `src/main/fill/field-labels.ts` (`FieldKey`s `streetNumber`, `unit`, `registeredAddress`)
- Modify: `src/main/fill/resolve.ts`
- Modify: the address formatter, so documents show the number and unit in the country's order
- Test: `tests/unit/resolve.test.ts`, `tests/unit/field-labels.test.ts`, `tests/unit/personal.test.ts`, `tests/e2e/personal.spec.ts`

**Interfaces:**
- Produces `FieldKey`s `streetNumber`, `unit` and `registeredAddress`.
  - `registeredAddress` resolves to the whole address on one line, from the address item with `registered: true`.
  - With no such item, it resolves to `missing`.
- Labels at least:
  - pt-BR: `Número` (only the whole label), `Complemento`;
  - id: `Alamat sesuai KTP`, `Alamat KTP`;
  - vi: `Địa chỉ thường trú`, `Hộ khẩu thường trú`;
  - ja: `建物名`, `部屋番号`, `建物名・部屋番号` → `unit`.

- [ ] **Step 1: Write failing tests:**
  - an address saved before (no `number`, `unit` or `registered`) parses, with `''`, `''` and `false`;
  - `labelKey('Número','pt-BR')` is `'streetNumber'`, while `labelKey('Número de telefone','pt-BR')` is `'phone'`;
  - `labelKey('Complemento','pt-BR')` is `'unit'`;
  - `labelKey('Alamat sesuai KTP','id')` and `labelKey('Địa chỉ thường trú','vi')` are `'registeredAddress'`;
  - `streetNumber` with an empty `number` resolves to `missing`, even when `street` is `'Rua das Flores, 123'`;
  - `registeredAddress` with no registered item resolves to `missing`;
  - with one, it resolves to that item's address on one line;
  - E2E: the address editor shows Número and Complemento for country BR, but not for US, and stays axe clean in light, dark and RTL.
- [ ] **Step 2: Run** them. Expected: FAIL.
- [ ] **Step 3: Implement,** then translate.
- [ ] **Step 4: Run** the unit tests, `pnpm build && npx playwright test tests/e2e/personal.spec.ts`, and `pnpm i18n:check`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(countries): house number, complement and registered address`

### Task 4: ID number shapes, and the own-email gap

**Files:**
- Modify: `src/main/harness/guards/private-details.ts` (`isNeverKept`)
- Test: `tests/unit/private-details.test.ts`, `tests/unit/never-consistency.test.ts`

**Interfaces:**
- Produces new checks inside `isNeverKept`. A value that matches is refused on every form (as Aadhaar is today):
  - **CPF:** 11 digits, plain or `000.000.000-00`, passing both mod-11 check digits; never all one digit;
  - **Japan's My Number:** 12 digits, plain or `0000 0000 0000`, passing its check digit (weights 2–7 from the right);
  - **Egypt's national ID:** 14 digits; the first digit is 2 or 3 (the century); then a real date YYMMDD; then a governorate code from the official list;
  - **Indonesia's NIK:** 16 digits; digits 7–12 are a real date DDMMYY, where women's day is +40;
  - **Vietnam's CCCD:** 12 digits; the first three are a province code from the official list; the 4th is the century and gender digit (0–9).
- Fixes the follow-up: a value equal to one of the person's own emails or links skips only the PAN check, not the others.

- [ ] **Step 1: Write failing tests:**
  - one valid, generated example of each shape is refused, plain and with separators;
  - the same example with a wrong check digit or impossible date is not refused, where the shape has one;
  - these are not refused:
    - `+81 90-1234-5678`, `090-1234-5678`;
    - `+55 11 91234-5678`;
    - `+20 10 1234 5678`;
    - `+62 812-3456-7890`;
    - `+84 912 345 678`, `0912345678`;
    - `2024-01-15`, `20240115`, `Order 123456789012`;
  - an own email item whose value holds a valid CPF is still refused.
- [ ] **Step 2: Run** them. Expected: FAIL.
- [ ] **Step 3: Implement.** Check digit algorithms and code lists come from the official sources named in the packs (Receita Federal, Digital Agency, Egypt's civil registry, Dukcapil, the Ministry of Public Security); cite each in a comment.
- [ ] **Step 4: Run** `npx vitest run tests/unit`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(guards): ID number shapes for five countries`

### Task 5: The job's country for the five countries

**Files:**
- Modify: `src/main/jobs/country.ts` (`CITIES` for JP, BR, EG, ID, VN, in Latin and their own scripts; `REGION_CODES` for BR; `PLACES` entries where a US state code clashes)
- Test: `tests/unit/job-country.test.ts`

- [ ] **Step 1: Write failing tests.** Expected results:

  | Location | Country |
  |---|---|
  | `Tokyo` | JP |
  | `東京都港区` | JP |
  | `Osaka, Japan` | JP |
  | `São Paulo, SP` | BR |
  | `Belém, PA` | BR |
  | `Curitiba, PR` | BR |
  | `Natal, RN` | BR |
  | `Cairo` | EG |
  | `القاهرة` | EG |
  | `Alexandria, Egypt` | EG |
  | `Jakarta Selatan` | ID |
  | `Surabaya` | ID |
  | `Hà Nội` | VN |
  | `TP. Hồ Chí Minh` | VN |
  | `HCMC` | VN |
  | `Da Nang` | VN |
  | `Cairo, GA` | US |
  | `Cairo, IL` | US |
  | `Alexandria, VA` | US |
  | `Pittsburgh, PA` | US |
  | `San Juan, PR` | US |

  `Alexandria` alone is `null`: two countries claim it.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** `npx vitest run tests/unit`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(countries): job locations in Japan, Brazil, Egypt, Indonesia and Vietnam`

---

## Part B: one release per country

Each country takes two tasks. The second task of each country adds one row to `tests/e2e/apply-countries.spec.ts`. The first row (Japan, Task 7) creates that spec from `apply-india.spec.ts`: one test per row, each with a mock form at `/<code>/apply` in `tests/fixtures/mock-ats.ts`.

Each row's test is `'fills a <country> form and leaves ID and sensitive fields'`. Your details holds:
- an address in that country;
- a phone with its country code;
- the US equal-opportunity answers.

"Fill it for me" must reach the review with:
- the listed address, name and phone fields filled;
- every listed ID and sensitive field empty, and listed under "Fill these in yourself before you send";
- Submit never clicked;
- axe clean on the review in light, dark and RTL.

Each country's second task also:
- updates `CLAUDE.md` Status: the pack and the languages it finishes;
- writes `site/src/content/blog/en/alex-in-<country>.md` (`draft: true`, tags from the existing list) and its 17 translations, by hand with the glossary and the blind back-check;
- runs `pnpm site:check`;
- adds that country's release checklist to the end of this plan.

### Task 6: Japan pack

**Files:**
- Create: `src/shared/countries/jp.ts` (registered in `index.ts`)
- Modify: `src/main/fill/field-labels.ts` (ja labels the pack needs)
- Test: `tests/unit/country-jp.test.ts`

- [ ] **Step 1: Research.** Sources:
  - the Digital Agency and the Personal Information Protection Commission (My Number);
  - MHLW's 公正な採用選考 guidance (questions employers shouldn't ask: 本籍, 家族, 宗教, 支持政党 and so on);
  - MHLW's 2021 example 履歴書 (gender optional);
  - the Immigration Services Agency (在留カード);
  - two large Japanese job sites' application forms.

  Record each source in `sources`.
- [ ] **Step 2: Write failing tests.** `yourselfReason(label, lang, 'JP')` is:
  - `'id'` for:
    - マイナンバー, 個人番号;
    - 在留カード番号;
    - 運転免許証番号;
    - パスポート番号, 旅券番号;
    - 基礎年金番号;
    - 雇用保険被保険者番号;
    - `My Number`, `Residence card number`;
  - `'sensitive'` for:
    - 生年月日, 年齢;
    - 性別;
    - 写真, 証明写真;
    - 本籍, 本籍地;
    - 配偶者, 配偶者の扶養義務, 扶養家族数, 家族構成;
    - 国籍, 在留資格;
    - 宗教, 支持政党;
    - 健康状態, 血液型;
    - `Date of birth`, `Visa status`.

  The pack must also satisfy:
  - `formLanguages` is `['ja','en']`;
  - `familyFirstLanguages` is `['ja']`;
  - `nameReading` is `true`;
  - `address` is `{ splitNumber: false, registered: false }`;
  - `resume` is `{ photo: 'expected', dateOfBirth: 'expected', pageSize: 'A4' }`, if the research backs it;
  - `verified` is `false`.

  Also: `labelKey('最寄り駅','ja')` is `null` (asked as a question, never guessed).
- [ ] **Step 3: Run.** Expected: FAIL.
- [ ] **Step 4: Write `jp.ts`.**
- [ ] **Step 5: Run** `npx vitest run tests/unit`. Expected: PASS.
- [ ] **Step 6: Commit** `feat(countries): Japan`

### Task 7: Japan end to end and the post

**Files:**
- Modify: `tests/fixtures/mock-ats.ts`: a `/jp/apply` page with:
  - 姓, 名, セイ, メイ;
  - メールアドレス, 電話番号;
  - 郵便番号, 都道府県, 市区町村, 番地, 建物名・部屋番号;
  - マイナンバー, 生年月日, 性別, 本籍, 写真;
  - a 送信 button
- Create: `tests/e2e/apply-countries.spec.ts` (the Japan row)
- Modify: `src/renderer/src/locales/*/applications.json` only if the review note needs wording for `expected` (the India follow-up)
- Create: `site/src/content/blog/<18 codes>/alex-in-japan.md`

- [ ] **Step 1: Write the failing E2E row.** The fields filled are the name, the readings, email, phone and the address parts.
- [ ] **Step 2: Write the failing E2E test** `'resume for a Japanese job has photo and birth date spots'`. The exported resume for a job in "Tokyo" holds the labelled empty spots for both.
- [ ] **Step 3: Run** `pnpm build && npx playwright test tests/e2e/apply-countries.spec.ts`. Expected: FAIL.
- [ ] **Step 4: Implement** whatever the tests show is missing.
- [ ] **Step 5: Write the post, CLAUDE.md and the release checklist, then run the full gate and `pnpm site:check`.** Expected: all green.
- [ ] **Step 6: Commit** `feat(countries): Japan end to end` and `blog: Alex now works for job applications in Japan`, then merge into local `main`.

### Task 8: Brazil pack

**Files:** create `src/shared/countries/br.ts`; modify `field-labels.ts` (pt-BR); test `tests/unit/country-br.test.ts`.

- [ ] **Step 1: Research.** Sources:
  - Receita Federal (CPF);
  - Caixa and the Ministry of Labour (PIS/NIS, CTPS);
  - IBGE (cor ou raça categories);
  - Lei 8.213/1991 art. 93 (PcD quota);
  - Decreto 8.727/2016 (nome social);
  - the ANPD and LGPD art. 5 II (sensitive data);
  - two large Brazilian job boards' forms.
- [ ] **Step 2: Write failing tests.** `yourselfReason(label, lang, 'BR')` is:
  - `'id'` for CPF, RG, PIS, PIS/PASEP, NIS, CTPS, Título de eleitor, CNH (the number), Certificado de reservista and Passaporte;
  - `'sensitive'` for Cor/raça, Raça/cor, Etnia, PcD, Pessoa com deficiência, Nome social, Nome da mãe, Nome do pai, Estado civil, Data de nascimento, Naturalidade, Nacionalidade, Religião, Gênero, Sexo and Orientação sexual.

  Also:
  - `labelKey('CEP','pt-BR')` is `'postalCode'`;
  - `labelKey('Bairro','pt-BR')` is `'area'`;
  - `labelKey('Pretensão salarial','pt-BR')` is `'salary'`;
  - the pack has `formLanguages: ['pt-BR','en']`, `familyFirstLanguages: []`, `nameReading: false`, `address: { splitNumber: true, registered: false }` and `verified: false`;
  - its `resume` values come from the research.
- [ ] **Steps 3–6:** run (FAIL), write `br.ts`, run (PASS), commit `feat(countries): Brazil`.

### Task 9: Brazil end to end and the post

`/br/apply` has these fields:
- Nome completo, Nome social;
- E-mail, Celular;
- CEP, Logradouro, Número, Complemento, Bairro, Cidade, Estado;
- CPF, RG, Data de nascimento, Cor/raça, PcD;
- Pretensão salarial;
- an Enviar button.

The person's address has number `123` and complement `apto 45`.
- **Filled:** the name, email, phone, the address parts (Número `123`) and the salary.
- **Left to the person:** Nome social and all the ID and sensitive fields.

Post: `alex-in-brazil`. Steps as in Task 7. Commit `feat(countries): Brazil end to end`, then `blog: …`, then merge.

### Task 10: Egypt pack

**Files:** create `src/shared/countries/eg.ts`; modify `field-labels.ts` (ar, arz); test `tests/unit/country-eg.test.ts`.

- [ ] **Step 1: Research.** Sources:
  - the Civil Status Organization (the national ID and its digits);
  - the Labour Law (Law 14 of 2025, or the one in force when read);
  - military service law (التجنيد);
  - two large Egyptian job boards' forms (Wuzzuf, Forasna).
- [ ] **Step 2: Write failing tests.** `yourselfReason(label, lang, 'EG')` is:
  - `'id'` for الرقم القومي, رقم البطاقة, رقم جواز السفر, الرقم التأميني, رقم رخصة القيادة and `National ID`;
  - `'sensitive'` for:
    - الديانة;
    - موقف التجنيد, الموقف من التجنيد, الخدمة العسكرية, `Military status`;
    - الحالة الاجتماعية;
    - تاريخ الميلاد, محل الميلاد;
    - الجنس, النوع;
    - الجنسية;
    - الاسم رباعي, الاسم الرباعي, الاسم ثلاثي, الاسم كما في البطاقة;
    - اسم الأب, اسم الأم.

  Also:
  - `labelKey('المحافظة','ar')` is `'region'`;
  - the pack has `languages: ['arz','ar','en']`, `formLanguages: ['ar','arz','en']`, `address: { splitNumber: false, registered: false }` and `verified: false`.
- [ ] **Steps 3–6:** as in Task 8. Commit `feat(countries): Egypt`.

### Task 11: Egypt end to end and the post

`/eg/apply`, with the form in Arabic, has these fields:
- الاسم الأول, اسم العائلة, الاسم رباعي;
- البريد الإلكتروني, رقم الموبايل;
- العنوان, المدينة, المحافظة;
- الرقم القومي, موقف التجنيد, الديانة, تاريخ الميلاد;
- a إرسال button.

- **Filled:** the first and last name, email, phone and the address.
- **Left to the person:** the four-part name and the ID and sensitive fields.
- **RTL:** the review is axe clean in RTL.

Post: `alex-in-egypt`. The CLAUDE.md coverage line notes that Egypt also counts toward ar. Commit, then merge.

### Task 12: Indonesia pack

**Files:** create `src/shared/countries/id.ts`; modify `field-labels.ts` (id); test `tests/unit/country-id.test.ts`.

- [ ] **Step 1: Research.** Sources:
  - Dukcapil (NIK and KTP);
  - DJP (NPWP, which now uses the NIK);
  - BPJS;
  - UU 27/2022 (personal data protection, specific data);
  - two large Indonesian job boards' forms.
- [ ] **Step 2: Write failing tests.** `yourselfReason(label, lang, 'ID')` is:
  - `'id'` for NIK, Nomor KTP, No. KTP, NPWP, Nomor KK, BPJS Kesehatan, BPJS Ketenagakerjaan, Nomor SIM and Nomor paspor;
  - `'sensitive'` for:
    - Agama;
    - Suku;
    - Status pernikahan;
    - Tanggal lahir, Tempat lahir, Tempat, tanggal lahir, TTL;
    - Jenis kelamin;
    - Tinggi badan, Berat badan, Golongan darah;
    - Nama ibu kandung, Nama ayah;
    - Kewarganegaraan.

  Also:
  - `labelKey('Alamat domisili','id')` is `'street'`;
  - `labelKey('Kode pos','id')` is `'postalCode'`;
  - the pack has `formLanguages: ['id','en']`, `address: { splitNumber: false, registered: true }` and `verified: false`.
- [ ] **Steps 3–6:** as in Task 8. Commit `feat(countries): Indonesia`.

### Task 13: Indonesia end to end and the post

`/id/apply` has these fields:
- Nama lengkap;
- Email, Nomor HP;
- Alamat domisili, Kota, Provinsi, Kode pos, Alamat sesuai KTP;
- NIK, Agama, Tempat, tanggal lahir, Nama ibu kandung, Tinggi badan;
- a Kirim button.

Your details holds one current address and one marked registered.
- **Filled:** both addresses.
- **Left to the person:** every ID and sensitive field.

Post: `alex-in-indonesia`. Commit, then merge.

### Task 14: Vietnam pack

**Files:** create `src/shared/countries/vn.ts`; modify `field-labels.ts` (vi); test `tests/unit/country-vn.test.ts`.

- [ ] **Step 1: Research.** Sources:
  - the Ministry of Public Security (CCCD and căn cước, and the 2024 Identity Law);
  - the 2025 change of administrative units (two levels, province and commune). Use the units in force when read; the address layout's labels must match them;
  - Decree 13/2023 (sensitive personal data);
  - two large Vietnamese job boards' forms.
- [ ] **Step 2: Write failing tests.** `yourselfReason(label, lang, 'VN')` is:
  - `'id'` for Số CCCD, CCCD, CMND, Số căn cước, Mã số thuế, Số sổ BHXH, Số hộ chiếu and Số giấy phép lái xe;
  - `'sensitive'` for:
    - Dân tộc, Tôn giáo;
    - Quê quán, Nơi sinh, Ngày sinh;
    - Giới tính;
    - Tình trạng hôn nhân;
    - Đảng viên, Đoàn viên;
    - Tình trạng sức khỏe, Chiều cao, Cân nặng;
    - Quốc tịch.

  Also:
  - `labelKey('Họ và tên','vi')` is `'fullName'`, resolved family name first on a vi form for a VN job;
  - the pack has `formLanguages: ['vi','en']`, `familyFirstLanguages: ['vi']`, `nameReading: false`, `address: { splitNumber: false, registered: true }` and `verified: false`.
- [ ] **Steps 3–6:** as in Task 8. Commit `feat(countries): Vietnam`.

### Task 15: Vietnam end to end and the post

`/vn/apply` has these fields:
- Họ và tên, Họ, Tên;
- Email, Số điện thoại;
- Chỗ ở hiện tại, Tỉnh/Thành phố, Địa chỉ thường trú;
- Số CCCD, Dân tộc, Tôn giáo, Ngày sinh, Quê quán;
- a Gửi button.

- **Filled:** Họ và tên with the family name first (for example `Nguyễn Văn An`), Họ, Tên, email, phone, and both addresses.
- **Left to the person:** the rest.

Post: `alex-in-vietnam`. The CLAUDE.md coverage line marks ja, pt-BR, arz, id and vi as finished. Commit, then merge.

---

## Part C: optional

### Task 16: Japan's 履歴書 export (Carlos decides: keep or cut)
A second export for Japanese jobs: the standard rirekisho layout, based on MHLW's example form, as PDF and DOCX.
- **Filled:**
  - education and work history in date order, from resume entries (code fills the facts, as for resumes);
  - licences and certifications;
  - a 志望動機 (reason for applying) section from the cover letter;
  - the address with its reading;
  - the name with its reading.
- **Left empty and labelled:** the photo, date of birth and gender boxes.
- **Tests:**
  - unit tests on the rows;
  - an E2E export for a Tokyo job;
  - a check that no field Alex never keeps appears filled.
- **Post:** its own, `rirekisho`.

## Calls made in this plan (Claude's, correctable)
- **Name order follows the form's language as well as the country:** a Japanese job's English form gets the given name first.
- **Name readings are stored like the name.** They are personal details like the name itself, not sensitive data. Alex never makes them up from the Latin spelling.
- **House number, complement and the "registered address" flag are new Your details fields.** Alex never cuts a number out of the street line.
- **Sensitive in these countries, handed to the person:**
  - **all five:** age and place of birth;
  - **Japan:** residence status and 本籍;
  - **Egypt:** military service status;
  - **Vietnam:** party or youth-union membership;
  - **Indonesia and Vietnam:** height, weight, blood type and health;
  - **Brazil:** "nome social".
- **Egypt's four-part name is handed over.** It holds the father's and grandfather's names, which Alex never keeps.
- **Japanese forms' address reading and 最寄り駅 (nearest station)** are asked as normal questions and kept in saved answers if the person chooses.
- **One shared E2E spec with a row per country,** instead of five copies of the India spec.
- **The 履歴書 export is optional** and comes last, so it can't hold up the other four countries.

## Release checklists (Carlos)

### Japan
- After India's release (Japan's post says it comes second, after India): set `draft: false` in the 18 `alex-in-japan.md` files.
- Change the FAQ answer about countries (`site/src/i18n/<code>.json`, "starting with India", or "now in India" after India's release) to name Japan too, in 18 languages.
- Confirm the blog tags `privacy` and `resumes`.
- Confirm the review note for Japan (`applications:review.country.spots`, 18 languages): "Your resume has a labeled empty space for each; add them yourself in the Word file."
- Before setting `verified: true` in `jp.ts`: someone who lives in Japan checks the Japanese labels (IDs, sensitive questions, address parts, readings) on real forms, and reads the Immigration Services Agency, PPC and doda pages that Alex's research couldn't read automatically.
- By hand: "Fill it for me" on a real Japanese application form (Japanese and English labels), and an exported resume for a Tokyo job opened in Word, with the photo box and the date of birth line.

### Brazil
- After Japan's release (Brazil's post says it is the fourth country, after the US, India and Japan): set `draft: false` in the 18 `alex-in-brazil.md` files.
- Change the FAQ answer about countries (`site/src/i18n/<code>.json`) to name Brazil too, in 18 languages.
- Confirm the blog tags `privacy` and `resumes`.
- Confirm the review note for Brazil (`applications:review.country.note`, 18 languages): "Written for a job in Brazil. If employers there expect a photo or date of birth, add them yourself; Alex leaves them out." Brazil's pack says `dateOfBirth: 'common'`, `photo: 'avoid'`.
- Before setting `verified: true` in `br.ts`: someone who lives in Brazil checks the Portuguese labels (IDs, sensitive questions, address parts, salary) on real forms, such as Gupy's and InfoJobs', and reads the Caixa page and the ABNT NBR 14724 PDF that Alex's research couldn't read automatically.
- By hand: "Fill it for me" on a real Brazilian application form (Portuguese and English labels), with a house number and complement saved in Your details, and an exported resume for a São Paulo job on A4.

### Egypt
- After Brazil's release (Egypt's post says it is the fifth country, after the US, India, Japan and Brazil): set `draft: false` in the 18 `alex-in-egypt.md` files.
- Change the FAQ answer about countries (`site/src/i18n/<code>.json`) to name Egypt too, in 18 languages.
- Confirm the blog tags `privacy` and `resumes`.
- Confirm the review note for Egypt (`applications:review.country.note`, 18 languages): "Written for a job in Egypt. If employers there expect a photo or date of birth, add them yourself; Alex leaves them out." Egypt's pack says `photo: 'common'`, `dateOfBirth: 'common'`, from one source only (Africarrières' CV guide); the post says "often".
- Before setting `verified: true` in `eg.ts`: someone who lives in Egypt checks the Arabic labels (IDs, the four-part name, military service status, religion, the address and governorate) on real forms, in Modern Standard and Egyptian wording, such as Wuzzuf's and Forasna's, and reads the Civil Status Organization (cso.gov.eg), Forasna and NATLEX pages that Alex's research couldn't read automatically.
- By hand: "Fill it for me" on a real Egyptian application form (Arabic and English labels), and an exported resume for a Cairo job on A4.

### Indonesia
- After Egypt's release (Indonesia's post says it is the sixth country, after the US, India, Japan, Brazil and Egypt): set `draft: false` in the 18 `alex-in-indonesia.md` files.
- Change the FAQ answer about countries (`site/src/i18n/<code>.json`) to name Indonesia too, in 18 languages.
- Confirm the blog tags `privacy` and `resumes`.
- Confirm the review note for Indonesia (`applications:review.country.note`, 18 languages): "Written for a job in Indonesia. If employers there expect a photo or date of birth, add them yourself; Alex leaves them out." Indonesia's pack says `photo: 'common'`, `dateOfBirth: 'common'`, from one commercial source only (Cake's biodata guide); the post says "some Indonesian applications still include".
- Read the new Your details texts "Address on your ID card" and its lead (`personal:registeredAddress.*`, hand-translated into 17 languages), and try both forms with Indonesia as home country: typing the KTP address first, and marking the home address as on the card.
- Before setting `verified: true` in `id.ts`: someone who lives in Indonesia checks the Indonesian labels (IDs, religion, suku, TTL, mother's name, body data, alamat domisili and alamat sesuai KTP and their parts) on real forms, such as SIAPkerja's (Karirhub), Jobstreet's, Glints' and Kalibrr's, and reads the Dukcapil, DJP, BPJS Kesehatan, Jobstreet and UU 24/2013 pages that Alex's research couldn't read automatically.
- By hand: "Fill it for me" on a real Indonesian application form (Indonesian and English labels), with a home address and a different KTP address saved in Your details, and an exported resume for a Jakarta job on A4.

### Vietnam
- After Indonesia's release (Vietnam's post says it is the seventh country, after the US, India, Japan, Brazil, Egypt and Indonesia): set `draft: false` in the 18 `alex-in-vietnam.md` files.
- Change the FAQ answer about countries (`site/src/i18n/<code>.json`) to name Vietnam too, in 18 languages.
- Confirm the blog tags `privacy` and `resumes`.
- Confirm the review note for Vietnam (`applications:review.country.note`, 18 languages): "Written for a job in Vietnam. If employers there expect a photo or date of birth, add them yourself; Alex leaves them out." Vietnam's pack says `photo: 'common'`, `dateOfBirth: 'common'`, from two job boards' CV guides (CareerLink, VietnamWorks); the post says "many Vietnamese CVs include".
- Before setting `verified: true` in `vn.ts`: someone who lives in Vietnam checks the Vietnamese labels (IDs, dân tộc, tôn giáo, Đảng and Đoàn, quê quán, nơi sinh, body data, nghĩa vụ quân sự, chỗ ở hiện tại and địa chỉ thường trú) on real forms, such as VietnamWorks', TopCV's and CareerLink's, and reads the Identity Law, Decree 13/2023 and Decree 356/2025 texts that Alex's research couldn't read automatically.
- By hand: "Fill it for me" on a real Vietnamese application form (Vietnamese and English labels, with and without accents), with a current address and a different registered address saved in Your details, and an exported resume for a Hanoi job on A4.
