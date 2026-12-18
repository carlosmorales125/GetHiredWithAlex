# China and Singapore Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship country packs for China and Singapore. Together they finish zh-Hans (Simplified Chinese is official in both), and Singapore also counts toward en.

**Architecture:**
- **Same template as Pakistan and Bangladesh** (`2026-12-18-bangladesh-pakistan.md`). Each country gets:
  - a hand-researched pack in `src/shared/countries/<code>.ts` (`countryPackSchema`, registered in `index.ts`);
  - its field labels in `fill/field-labels.ts`;
  - checks on the shape of its ID numbers in `guards/private-details.ts`;
  - its well-known places in `jobs/country.ts`;
  - a mock form with a row in `tests/e2e/apply-countries.spec.ts`;
  - a blog post (`draft: true`).
- **One small shared change:** a full name written family first in Han characters is joined without a space (王小明, not 王 小明), in `orderedName` (`src/shared/countries/person-name.ts`). Japanese and Vietnamese names keep their space.
- **China's registered address** is the hukou address (户籍地址, 户口所在地), the existing `address.registered` flag that Indonesia, Vietnam, Pakistan and Bangladesh use. Singapore forms rarely ask for the address on the NRIC, so `registered: false`.
- **Shared languages:** zh-Hans is official in both countries, and en in Singapore and many others. A Chinese form or label never decides the job's country by itself; the location and the site do.
- **Not in scope:** Hong Kong, Macau and Taiwan (Traditional Chinese isn't one of Alex's languages); Malay and Tamil forms in Singapore (not among Alex's 18: Alex stops and the person fills them by hand, as for any other language).

**Tech Stack:** TypeScript, zod, React, i18next, Vitest, Playwright, Astro (blog posts).

**Spec:** `docs/superpowers/specs/2026-12-16-country-support-design.md` (order row 4: "China + Singapore | zh-Hans | 2").

## Global Constraints
- **Never stored (rule 4g, the spec's "Decided with Carlos"):** never kept and never filled by Alex; they go to "Fill these in yourself":
  - government ID numbers (China: 居民身份证号码, passport, 港澳通行证, social security and housing fund account numbers, driving licence; Singapore: NRIC, FIN, work pass number, passport, driving licence);
  - date of birth, age, place of birth;
  - photo, gender, marital status (婚姻状况, 婚育状况, children and plans for them), nationality, religion, race (Singapore), ethnicity (民族);
  - China's 政治面貌 (political affiliation), 籍贯 (native place), 户口性质 and 户口所在地 as a yes/no or type question (the hukou address itself fills from the registered address), health, height, weight, blood type;
  - family members' names, work units and contacts (家庭成员, 父母姓名), and emergency contacts (another person's data);
  - Singapore's residency or work pass status (Singapore Citizen, PR, Employment Pass…), like other work-permit questions.
- **US answers** (`eeo` kind) are used only on forms whose job country is `US`. Unchanged.
- **Form languages:** China `['zh-Hans','en']`, Singapore `['en','zh-Hans']`. Both among Alex's 18; no new form language.
- **Facts need sources.** Every pack fact is backed by `sources` (URL, date read, what it covers): for China the PIPL (sensitive personal information) and large job sites' forms; for Singapore the Tripartite Guidelines on Fair Employment Practices (TAFEP), the Workplace Fairness Act, the PDPC's NRIC advisory guidelines, and ICA for the NRIC and FIN. A resume convention no reputable source settles is `'avoid'`, with a code comment. No made-up claims in packs or posts.
- **Test ID numbers** are made up to fit the shape (with a valid check digit where the test needs one) and are never a real person's number.
- **Every new UI text** goes through `t()` and is translated into the 17 other languages, then checked blind (rule 12). `pnpm i18n:check` must pass.
- **No OpenRouter spending; never push or deploy.** Gate per task: lint, typecheck, `i18n:check`, unit and graph tests, build and E2E, plus `pnpm site:check` for posts. Merge each green task into local `main`. Tagging, publishing and deploying stay with Carlos.

## Review Focus
1. **Places outside scope:** "Hong Kong", "Kowloon", "Macau", "Taipei", "Taiwan" give `null`, never `CN`. "Singapore" alone, "Singapore, SG", "Jurong East" and "One-North, Singapore" are `SG`; "Beijing", "北京", "Shenzhen, Guangdong" and "Shanghai, China" are `CN`. A Chinese form for a job located in Singapore is `SG`. (Task 1)
2. **ID shapes against ordinary numbers:**
   - a Chinese ID number (18 characters: 6-digit region, an 8-digit birth date, 3 digits, a check digit 0–9 or X by ISO 7064 MOD 11-2) is refused bare and labelled; an 18-digit order number whose check digit or date is wrong is not refused bare;
   - Chinese mobiles (`138 0013 8000`, `+86 138 0013 8000`) and 6-digit postal codes are never refused;
   - an NRIC or FIN (`S`, `T`, `F`, `G` or `M`, 7 digits, a letter) is refused bare and labelled, also partly masked forms such as `S****567D`;
   - Singapore phones (`9123 4567`, `+65 9123 4567`) and 6-digit postal codes are never refused. (Tasks 2 and 4)
3. **Hukou address:** "户籍地址", "户口所在地详细地址" and "Registered Residence Address" fill only from the address marked registered; "现居住地址", "通讯地址" and "Current Address" from the address not marked. "户口性质" (agricultural or not) is left to the person. (Tasks 2 and 3)
4. **Chinese names:** on a Chinese form, 姓名 is "王小明" when Your details has family name 王 and given name 小明; a Latin-letter name on a Chinese form ("Wang Xiaoming") keeps its space; on an English Singapore form the name is in the order Your details keeps. "姓名拼音" and "英文名" are left to the person unless Your details has a Latin name. (Tasks 2 and 4)
5. **Singapore addresses:** "Blk/House No." fills from the house number, "Unit No." from the unit ("#05-123"), "Postal Code" from the 6-digit code; no state field is asked and none is required in Your details. (Tasks 4 and 5)

---

### Task 1: The job's country for China and Singapore

**Files:** modify `src/main/jobs/country.ts`; test `tests/unit/job-country.test.ts`.

- [ ] **Step 1: Write failing tests** for every case in Review Focus 1, plus:
  - `CN`: Beijing, Shanghai, Shenzhen, Guangzhou, Hangzhou, Chengdu, Wuhan, Nanjing, Suzhou, Xi'an, Chongqing, Tianjin, Xiamen, their Chinese names, "Remote - China", a `.cn` site;
  - `SG`: "Singapore", "Singapore 018956", "Remote - Singapore", a `.sg` site, "Changi Business Park";
  - stays `US`: "Canton, OH", "Shanghai, WV" is not a known place and gives `null`, never `CN`; bare codes "CN" and "SG" after a comma read as the countries;
  - a Chinese form with no location and no site is `null`.
- [ ] **Step 2: Run** `npx vitest run tests/unit/job-country.test.ts`. Expected: FAIL.
- [ ] **Step 3: Add the places** (China's 20 largest cities in pinyin and Chinese, its provinces and municipalities; Singapore and its planning areas that appear in job posts: Jurong, Tampines, Woodlands, Changi, One-North, Raffles Place, Marina Bay, Tanjong Pagar).
- [ ] **Step 4: Run** `npx vitest run tests/unit`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(countries): job country for China and Singapore`.

### Task 2: China pack

**Files:** create `src/shared/countries/cn.ts`; modify `field-labels.ts` (zh-Hans, en), `guards/private-details.ts` (ID shape), `src/shared/countries/person-name.ts`; tests `tests/unit/country-cn.test.ts`, `tests/unit/person-name.test.ts`.

- [ ] **Step 1: Research.** Sources:
  - the PIPL (Personal Information Protection Law, article 28 on sensitive personal information);
  - GB 11643 (the citizen ID number and its check digit);
  - the application forms of three large job sites or ATSs used in China (Zhaopin, 51job, Moka or Beisen);
  - a reputable source on Chinese resume conventions (photo, date of birth); otherwise `'avoid'`.
- [ ] **Step 2: Write failing tests.** `yourselfReason(label, lang, 'CN')` is:
  - `'id'` for 身份证号码, 身份证号, 证件号码, 护照号码, 港澳通行证号码, 社保账号, 公积金账号, 驾驶证号, ID Number, Passport No.;
  - `'sensitive'` for 民族, 政治面貌, 籍贯, 户口性质, 出生日期, 出生年月, 年龄, 性别, 婚姻状况, 婚育状况, 生育情况, 宗教信仰, 健康状况, 身高, 体重, 血型, 照片, 家庭成员, 父亲姓名, 母亲姓名, 紧急联系人, 紧急联系人电话, 国籍, Ethnicity, Political Status, Date of Birth, Marital Status, Emergency Contact.

  Also:
  - `labelKey('现居住地址','zh-Hans')`, `labelKey('通讯地址','zh-Hans')` are `'street'`; `labelKey('户籍地址','zh-Hans')` and `labelKey('户口所在地','zh-Hans')` read as the registered address;
  - `labelKey('省份','zh-Hans')` is `'region'`, `labelKey('城市','zh-Hans')` is `'city'`, `labelKey('邮政编码','zh-Hans')` is `'postalCode'`; `labelKey('期望薪资','zh-Hans')` is the pay wanted and `labelKey('目前薪资','zh-Hans')` and `labelKey('当前年薪','zh-Hans')` are asked, never filled with the pay wanted;
  - the pack has `formLanguages: ['zh-Hans','en']`, `familyFirstLanguages: ['zh-Hans']`, `nameReading: false`, `address: { splitNumber: false, registered: true }`, `verified: false`, and `resume` values from the research;
  - `orderedName('小明', '王', true)` is `'王小明'`; `orderedName('Xiaoming', 'Wang', true)` is `'Wang Xiaoming'`; `orderedName('太郎', '山田', true)` stays `'山田 太郎'` only when the language is Japanese (pass the language, or keep Japan's behaviour by joining without a space only for Han-only names and checking Japan's existing tests);
  - `removeForbidden` takes out resume lines "身份证号：<a valid made-up number>", "民族：汉族", "政治面貌：群众", "籍贯：浙江杭州", "婚姻状况：未婚" and "出生日期：1995年3月";
  - the cases in Review Focus 2 for China hold.
- [ ] **Step 3: Run.** Expected: FAIL.
- [ ] **Step 4: Write `cn.ts`, the labels, the shape check and the name join.**
- [ ] **Step 5: Run** `npx vitest run tests/unit` and `pnpm test:graph`. Expected: PASS (Japan's and Vietnam's name tests unchanged).
- [ ] **Step 6: Commit** `feat(countries): China`.

### Task 3: China end to end and the post

`/cn/apply` (a Chinese form) has these fields:
- 姓名; 电子邮箱; 手机号码;
- 现居住地址, 城市, 省份, 邮政编码, 户籍地址;
- 身份证号码, 民族, 政治面貌, 出生日期, 婚姻状况, 期望薪资;
- a 提交 (submit) button.

Your details holds family name 王 and given name 小明, one home address in Shanghai and one marked registered in Hangzhou, a `+86` mobile, a wanted pay, and the US equal-opportunity answers.
- **Filled:** 姓名 as 王小明, email, mobile, both addresses with their parts, the wanted pay.
- **Left to the person:** every ID and sensitive field, listed under "Fill these in yourself before you send"; 提交 never clicked; axe clean in light and dark.

Then:
- update `CLAUDE.md` Status: the China pack;
- write `site/src/content/blog/en/alex-in-china.md` (`draft: true`, tags `privacy`, `resumes`; "tenth country, after the United States, India, Japan, Brazil, Egypt, Indonesia, Vietnam, Pakistan and Bangladesh") and its 17 translations (three translators, blind back-check one language at a time, scorer; fix every score of 2 or more);
- run the full gate and `pnpm site:check`;
- add China's release checklist to the end of this plan.

Commit, then merge.

### Task 4: Singapore pack

**Files:** create `src/shared/countries/sg.ts`; modify `field-labels.ts` (en, zh-Hans), `guards/private-details.ts` (NRIC and FIN shape); test `tests/unit/country-sg.test.ts`.

- [ ] **Step 1: Research.** Sources:
  - TAFEP's Tripartite Guidelines on Fair Employment Practices (what application forms shouldn't ask) and the Workplace Fairness Act 2025;
  - the PDPC's Advisory Guidelines on the NRIC and other national identification numbers;
  - ICA (NRIC and FIN format);
  - the application forms of two employers or job sites used in Singapore (MyCareersFuture, a Workday or SuccessFactors form);
  - a reputable source on Singapore resume conventions; otherwise `'avoid'`.
- [ ] **Step 2: Write failing tests.** `yourselfReason(label, lang, 'SG')` is:
  - `'id'` for NRIC, NRIC No., NRIC/FIN, FIN, Work Pass No., Passport No., 身份证号码;
  - `'sensitive'` for Race, Religion, Date of Birth, Age, Gender, Marital Status, Nationality, Residential Status, Citizenship Status, Singapore Citizen / PR, Work Pass Type, Number of Children, Pregnancy, Disability, Emergency Contact, 种族, 宗教, 出生日期, 婚姻状况, 国籍.

  Also:
  - `labelKey('Blk/House No.','en')` and `labelKey('Block No.','en')` are the house number, `labelKey('Unit No.','en')` is `'unit'`, `labelKey('Street Name','en')` is `'street'`, `labelKey('Postal Code','en')` is `'postalCode'`;
  - the pack has `formLanguages: ['en','zh-Hans']`, `familyFirstLanguages: ['zh-Hans']`, `nameReading: false`, `address: { splitNumber: true, registered: false }`, `verified: false`, and `resume` values from the research;
  - `removeForbidden` takes out resume lines "NRIC: S1234567D", "Race: Chinese", "Religion: Buddhist" and "Marital Status: Single";
  - the cases in Review Focus 2 for Singapore hold.
- [ ] **Step 3: Run.** Expected: FAIL.
- [ ] **Step 4: Write `sg.ts`, the labels and the shape check.** If Your details' Singapore address form shows a state field, hide it (`FORM_OVERRIDES` in `address.ts`, as Bangladesh's district).
- [ ] **Step 5: Run** `npx vitest run tests/unit` and `pnpm test:graph`. Expected: PASS.
- [ ] **Step 6: Commit** `feat(countries): Singapore`.

### Task 5: Singapore end to end and the post

`/sg/apply` (an English form) has these fields:
- Full Name; Email; Mobile Number;
- Blk/House No., Street Name, Unit No., Postal Code;
- NRIC/FIN, Race, Religion, Date of Birth, Residential Status, Expected Salary;
- a Submit button.

Your details holds one home address in Singapore (house number 123, street Tampines Street 11, unit #05-123, postal code 521123), a `+65` mobile, a wanted pay, and the US equal-opportunity answers.
- **Filled:** name, email, mobile, the address parts, the wanted pay.
- **Left to the person:** every ID and sensitive field, as in Task 3.

Then, as in Task 3: `CLAUDE.md` (the Singapore pack; zh-Hans is finished; Singapore counts toward en), the post `alex-in-singapore` ("eleventh country, after … and China") with 17 translations and the blind check, the full gate and `pnpm site:check`, and Singapore's release checklist. Commit, then merge.

## Calls made in this plan (Claude's, correctable)
- China before Singapore: China's forms are in Chinese, so it is the bigger step for zh-Hans; Singapore's are mostly English and reuse it.
- 籍贯 (native place) and 户口性质 are sensitive: they are asked to sort people by origin, like India's domicile and Pakistan's.
- The hukou address uses the registered-address flag, like Indonesia's KTP address.
- Singapore's residency or work pass status is left to the person, like other countries' work-permit questions.
- A Chinese ID is refused bare only with a valid check digit and birth date, so 18-digit order numbers mostly pass; an NRIC or FIN is always refused, since its letters make it rare in ordinary text.
- Emergency contacts are left to the person everywhere they are asked in these two packs: they are another person's details.

## Release checklists (Carlos)
(Added by Tasks 3 and 5.)

### China
- After Bangladesh's release (China's post says it is the tenth country, after the US, India, Japan, Brazil, Egypt, Indonesia, Vietnam, Pakistan and Bangladesh): set `draft: false` in the 18 `alex-in-china.md` files.
- Change the FAQ answer about countries (`site/src/i18n/<code>.json`) to name China too, in 18 languages.
- Confirm the blog tags `privacy` and `resumes`.
- Confirm the review note for China: its pack says `photo: 'common'`, `dateOfBirth: 'common'` from Zhaopin's privacy policy (its resume's basic information holds 头像 and 出生年月) and a CAS institute's form, not from a guide on resume conventions; the post says so. If a reputable source says otherwise, change both and the post with them.
- With China as home country, try both forms in Your details: typing the hukou address in "Address on your ID card", and marking the home address as on the card.
- Before setting `verified: true` in `cn.ts`: someone who lives in mainland China checks the Chinese and English labels (身份证号码, 港澳通行证, 社保 and 公积金 accounts, 民族, 政治面貌, 籍贯, 户口性质, 婚育, 宗教信仰, 健康状况, 家庭成员, 紧急联系人, 现居住地址, 户籍地址, 期望薪资, 目前薪资, 姓名拼音) on real forms, such as Zhaopin's, 51job's, BOSS Zhipin's and an employer's own (Moka, Beisen), and reads GB 11643-1999 and the pages Alex's research couldn't read automatically (npc.gov.cn, 51job.com).
- By hand: "Fill it for me" on a real Chinese application form, with a current address and a different hukou address saved in Your details, and an exported resume for a Shanghai job on A4 with the name 王小明 written family name first.

### Singapore
- After China's release (Singapore's post says it is the eleventh country, after the US, India, Japan, Brazil, Egypt, Indonesia, Vietnam, Pakistan, Bangladesh and China): set `draft: false` in the 18 `alex-in-singapore.md` files.
- Change the FAQ answer about countries (`site/src/i18n/<code>.json`) to name Singapore too, in 18 languages.
- Confirm the blog tags `privacy` and `resumes`.
- Confirm there is no review note for Singapore: its pack says `photo: 'avoid'`, `dateOfBirth: 'avoid'` from a government resume starter pack (leave out age and the NRIC) and TAFEP's guidance to remove photograph fields; commercial guides differ on the photo. If a reputable source says Singapore employers expect a photo or date of birth, change the pack and the post with it.
- Read the full texts Alex's research couldn't: the Tripartite Guidelines on Fair Employment Practices (PDF) and the Workplace Fairness Act 2025 itself, and check the post's lists against them.
- Before setting `verified: true` in `sg.ts`: someone who lives in Singapore checks the English and Chinese labels (NRIC/FIN, Work Pass No., Race, Dialect Group, Religion, Residential Status, Singapore Citizen / PR, Work Pass Type, National Service Liability, Blk/House No., Street Name, Unit No., Building Name, Postal Code, Expected Salary, Last Drawn Salary) on real forms, such as an employer's own, a MyCareersFuture application (needs Singpass) and an ATS form for a Singapore job.
- By hand: "Fill it for me" on a real Singapore application form with a block, street, unit and postal code saved in Your details, and an exported resume for a Singapore job on A4.
