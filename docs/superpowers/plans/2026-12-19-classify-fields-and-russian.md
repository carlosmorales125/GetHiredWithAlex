# AI-Placed Fields, and Russia, Belarus, Kazakhstan and Kyrgyzstan: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:**
- A harness node, `classify_fields`, where the model says which of the person's own details a field asks for when code can't tell.
- Country packs for the four countries where Russian is official at the national level, which finishes `ru`.

**Architecture:**
- **Part A (Task 1)** follows `docs/superpowers/specs/2026-12-19-classify-fields-design.md`: a new LLM node in the `apply` graph between `plan_step` and the fill. Code's refusals always win.
- **Part B (Tasks 2–6)** uses the same template as China and Singapore (`2026-12-18-china-singapore.md`). Each country gets:
  - a pack in `src/shared/countries/<code>.ts`;
  - labels in `fill/field-labels.ts`;
  - ID shape checks in `guards/private-details.ts`;
  - places in `jobs/country.ts`;
  - a mock form with an E2E row;
  - a post (`draft: true` until the release).
- **One shared change in Task 3:** a middle name or patronymic (Отчество) in Your details' name. Russian-language forms write the name family first: "Иванов Иван Иванович".

**Tech Stack:** TypeScript, zod, LangGraph.js, React, i18next, Vitest, Playwright, Astro.

**Spec:**
- `docs/superpowers/specs/2026-12-19-classify-fields-design.md` (Part A);
- `docs/superpowers/specs/2026-12-16-country-support-design.md`, order row 5: "Russia, Belarus, Kazakhstan, Kyrgyzstan | ru | 4" (Part B).

## Global Constraints
- **Model calls:**
  - **Never a value (rule 4g):** a model never sees a value from Your details; `classify_fields` sends labels through `pageForModel` with `knownValues`.
  - **Through the harness:** LLM calls happen only in graph nodes, through `modelFor('apply')` (rules 4b, 8a).
  - **Checked answers:** model JSON is checked with zod and retried once (rule 7). A failed answer means the person is asked, as today.
  - **Prompt location:** the prompt lives in a file under the harness `prompts/` folder (rule 6).
- **Code's refusals win:** `yourselfReason`, `isSensitiveLabel`, `isNeverKept` and `namesOtherParty` are never overridden by the model.
- **Never stored (rule 4g):** never kept or filled; these go to "Fill these in yourself".
  - **ID numbers:**
    - Russia: passport series and number, СНИЛС, ИНН, ОМС policy, military ID (военный билет), driving licence.
    - Belarus: the identification number (личный/идентификационный номер), passport.
    - Kazakhstan: ИИН, ID card and passport numbers.
    - Kyrgyzstan: ПИН (personal identification number), passport.
  - **Other details:** date and place of birth, age, gender, marital status, children, citizenship and nationality (национальность), religion, criminal record (судимость), military service status (воинская обязанность / отношение к воинской службе), health, photo, family members, and emergency contacts.
- **Facts need sources:** every pack fact has `sources` (URL, date read, what it covers), such as the labour code, the personal-data law, and large job sites' forms (hh.ru and its national sites, rabota.by, and others the researcher finds). A resume convention no reputable source settles is `'avoid'`.
- **Form languages:** `['ru','en']` for all four. Kazakh, Kyrgyz and Belarusian aren't among Alex's 18, so on a form in one of them Alex stops and the person fills it by hand, as for any other language.
- **Test numbers:** test ID numbers are made up to fit the shape, never a real person's number.
- **Every new UI text** goes through `t()` and is translated into the 17 other languages, then checked blind (rule 12). The same goes for posts and changed site text (rule 12b).
- **Release notes:** every change a person would notice gets a line in `docs/release-notes/next.md` in the same task.
- **Money and pushing:** no OpenRouter spending, and no push. Gate per task: lint, typecheck, `i18n:check`, unit and graph tests, build and E2E, plus `pnpm site:check` for posts and site text.

## Review Focus
1. **The model never overrides a refusal.** With a fake model answering `{ key: 'phone', whose: 'self' }` for every label:
   - "Emergency contact phone", "Reference's email", "Телефон контактного лица" and "Company phone" stay unfilled;
   - "Passport number" and "Дата рождения" stay with the person.

   A fake model that times out or returns invalid JSON leaves "Handphone" asked, with no crash. (Task 1)
2. **No value reaches a model.** With Your details holding phone `+7 912 345-67-89` and email `ivan@example.com`, and the page showing them prefilled, the `classify_fields` request contains neither string. (Task 1)
3. **Places:**
   - "Moscow", "Москва", "Saint Petersburg, Russia" and "Санкт-Петербург" are `RU`.
   - "Moscow, ID" and "St. Petersburg, FL" are `US`.
   - Bare "St. Petersburg" is `null`.
   - "Minsk" is `BY`; "Almaty" and "Astana" are `KZ`; "Bishkek" and "Бишкек" are `KG`.
   - Kyiv, Kharkiv, Odesa (also "Odessa, TX", which is `US`), Sevastopol, Donetsk and Luhansk are never `RU`.
   - Territories under dispute give `null`. (Task 2)
4. **ID shapes against ordinary numbers:**
   - A valid СНИЛС (with its check number), a valid 12-digit ИНН, ИИН and ПИН are refused, both bare and labelled.
   - Russian and Kazakh mobiles are never refused: `+7 912 345-67-89`, `8 912 345 67 89` and `89123456789` (an 11-digit phone that could pass the СНИЛС check).
   - 6-digit postal codes are never refused. (Tasks 3 and 5)
5. **Names:** on a Russian-language form, "ФИО" is "Иванов Иван Иванович" from Your details' family name Иванов, given name Иван and middle name Иванович. "Отчество" fills from the middle name, and is asked when Your details has none. An English form keeps the order Your details uses. (Task 3)

---

### Task 1: `classify_fields`: the AI places fields code can't
**Files:**
- `src/main/fill/plan-page.ts`: a new `{ next: 'classify'; labels }` plan;
- `src/main/fill/field-labels.ts`: export `MODEL_KEYS` and `namesOtherParty`;
- `src/main/harness/graphs/apply.ts`: the node, state `classified`, and the edges;
- the harness `prompts/` folder: a new prompt file;
- the review component that lists sources, with the "Placed by AI" text;
- `site/src/i18n/*.json`: the FAQ browser-agent answer;
- `docs/release-notes/next.md`.

**Tests:** `tests/unit/plan-page*.test.ts`, the apply graph tests (`pnpm test:graph`), and `tests/e2e/browser-agent.spec.ts` or `apply-countries.spec.ts` (a mock-form field such as "Handphone" filled through a stand-in model).

**Produces:**
- `MODEL_KEYS: readonly FieldKey[]`;
- `classifiedSchema`: zod, an array of `{ id: string, key: ModelKey | null, whose: 'self' | 'other' | 'unsure' }`;
- state `classified: Record<string, { key: FieldKey | null; whose: … }>`;
- `planPage(input & { classified })`.

- [ ] Tests first, all failing:
  - `planPage` returns `classify` for an unknown "Handphone".
  - With `classified['handphone'] = { key: 'phone', whose: 'self' }`, it plans a fill from Your details' phone, with the source `personal` marked `via: 'ai'`.
  - Review Focus 1: every refusal case.
  - Review Focus 2: no value in the request.
  - A graph test where the model is called once per label and not again after a resume from a checkpoint (rule 4d).
  - A graph test where invalid JSON is retried once, then the field is asked.
- [ ] Implement the node as the spec says. `MODEL_KEYS` is `OWN_KEYS` without the reading keys and `registeredAddress`. The cost counts toward `state.cost`. Labels per request have a cap, at most 40.
- [ ] Review screen: "Placed by AI" next to the source of fields with `via: 'ai'`. Translate it into 17 languages, check it blind, and run `pnpm i18n:check`.
- [ ] FAQ (rule 4i): add that the AI also tells Alex which of your details a field asks for when code can't tell, and never sees the details themselves. Translate it into 17 languages, check it blind, and run `--record`.
- [ ] Release-notes line, gate, commit.

### Task 2: The job's country for Russia, Belarus, Kazakhstan and Kyrgyzstan
**Files:** `src/main/jobs/country.ts` and `tests/unit/job-country.test.ts`.
- [ ] Tests first (Review Focus 3). Add the main cities, in Latin and Cyrillic letters, the sites (`.ru`, `.by`, `.kz`, `.kg`, `hh.ru`, `hh.kz`, `rabota.by`) and the country names.
- [ ] Ambiguous place names, such as bare "St. Petersburg", give `null`. Places in Ukraine and territories under dispute are never `RU`. Use a whole-word match, like `NOT_MAINLAND`.
- [ ] Gate, commit.

### Task 3: Middle name and the Russia pack
**Files:**
- `src/shared/personal.ts`: an optional `middleName` on the name item;
- the Your details name form;
- `src/shared/countries/person-name.ts`: the ФИО order;
- `src/shared/countries/ru.ts`, registered in `index.ts`;
- `fill/field-labels.ts`: `middleName` labels in all 18 languages, and `ru` and `en` labels for Russia;
- `guards/private-details.ts`: СНИЛС, ИНН and passport `4+6`, with the phone shapes exempt;
- locales;
- release notes.
- [ ] Tests first (Review Focus 4 and 5).
  - **Addresses:** "Адрес регистрации" and "Адрес по прописке" fill from the address marked registered (`address.registered: true`). "Фактический адрес" and "Адрес проживания" fill from the one not marked.
  - **Address parts:** индекс, регион/область, город, улица, дом, корпус/строение and квартира each fill their own field.
  - **Pay:** "Желаемая зарплата" fills from the pay wanted. "Текущая зарплата" is asked.
- [ ] Researched pack with sources: IDs, sensitive questions (Global Constraints), and the resume convention (photo and date of birth, as hh.ru resumes show; A4).
- [ ] A new Your details field, "Middle name or patronymic", translated into 17 languages and checked blind.
- [ ] Gate, commit.

### Task 4: Russia end to end and the post
**Files:**
- the mock `/ru/apply` in `tests/fixtures/mock-ats.ts`;
- a row in `tests/e2e/apply-countries.spec.ts`;
- the CLAUDE.md Status;
- release notes;
- `site/src/content/blog/<18>/alex-in-russia.md` (`draft: true`);
- the plan's release checklist.
- [ ] The E2E row checks:
  - the exact "Fill these in yourself" list;
  - "Иванов Иван Иванович";
  - the registered address;
  - axe in light, dark and RTL.
- [ ] Post: English first (rules in CLAUDE.md "Writing blog posts"), then translated by Claude into 17 languages and checked blind. Run `pnpm site:check`.
- [ ] Gate, commit.

### Task 5: Belarus, Kazakhstan and Kyrgyzstan packs
**Files:** `by.ts`, `kz.ts` and `kg.ts`; labels; ID shapes (Belarus' 14-character identification number, Kazakhstan's ИИН with its check digit, Kyrgyzstan's 14-digit ПИН); tests; release notes.
- [ ] Tests first:
  - Review Focus 4 for each country.
  - Kazakhstan's postal codes in both forms, 6 digits and the newer letter-digit codes such as `Z05T3E2`, are never refused.
  - Belarus, Kazakhstan and Kyrgyzstan forms in Russian use the Task 3 name order.
- [ ] Researched packs with sources. Each pack's `address.registered` follows what its forms ask (registration, прописка).
- [ ] Gate, commit.

### Task 6: Belarus, Kazakhstan and Kyrgyzstan end to end, and their posts
- [ ] A mock form and E2E row each (`/by/apply`, `/kz/apply`, `/kg/apply`).
- [ ] A post for each country in 18 languages (`draft: true`), checked blind.
- [ ] CLAUDE.md Status: `ru` finished.
- [ ] Release notes, release checklist, gate, commit.

## Calls made in this plan (Claude's, correctable)
- **Contested places:** Crimea, Donetsk, Luhansk and other territories under dispute give no country. Alex takes no side, and a job there isn't placed.
- **Middle name:** it's an optional part of the name in Your details for everyone, not only Russian speakers. It also fills "Middle name" on US forms.
- **One release at the end:** all four countries and the AI-placed fields ship together, as 1.3.0, with five posts. That follows Carlos' standing rule: release, Changelog, posts, deploy.

## Release checklist
After the final review, Claude:
- bumps the version to 1.3.0;
- moves `next.md` to `v1.3.0.md`;
- sets the five posts to `draft: false`;
- updates the home page and FAQ country lists in 18 languages, checked blind;
- runs `site:check`;
- merges, pushes, tags `v1.3.0`, publishes the release with the notes, and checks the live Changelog and posts.

### Russia
(Added by Task 4.)
- At 1.3.0 (Russia's post says it is the twelfth country, after the US, India, Japan, Brazil, Egypt, Indonesia, Vietnam, Pakistan, Bangladesh, China and Singapore, and that Belarus, Kazakhstan and Kyrgyzstan come next): set `draft: false` in the 18 `alex-in-russia.md` files. If Belarus, Kazakhstan or Kyrgyzstan doesn't ship in 1.3.0, change the post's "What's next" first.
- Change the FAQ answer about countries (`site/src/i18n/<code>.json`) to name Russia too, in 18 languages.
- Confirm the blog tags `privacy` and `resumes`.
- Confirm the review note for Russia: its pack says `photo: 'common'`, `dateOfBirth: 'common'` from hh.ru's own articles (a place for a photo on its resume form, though optional; age is given in a resume), not from hh.ru's resume form itself, which needs an account. If a reputable source says otherwise, change the pack and the post with it.
- Decide on the bundled address data: Your details' region picker for a Russian address offers Крым and Севастополь (Google's RU region list), which conflicts with "Alex takes no side" (Task 3 report).
- Before setting `verified: true` in `ru.ts`: someone who lives in Russia checks the Russian and English labels (ФИО, Отчество, Серия и номер паспорта, Кем выдан, Код подразделения, СНИЛС, ИНН, Полис ОМС, Военный билет, Гражданство, Национальность, Семейное положение, Состав семьи, Судимость, Отношение к воинской обязанности, Адрес регистрации, Адрес по прописке, Фактический адрес, Дом, Корпус, Строение, Квартира, Индекс, Желаемая зарплата, Зарплата на последнем месте работы) on real forms, such as hh.ru's and SuperJob's resume forms and an employer's own questionnaire (анкета), and reads the PFR's 2011 information message on the СНИЛС check number.
- By hand: "Fill it for me" on a real Russian application form, with a home address and a different registration address (with корпус) saved in Your details and a patronymic, and an exported resume for a Moscow job on A4 whose header reads ФИО in Russian.

### Belarus
(Added by Task 6.)
- At 1.3.0 (Belarus's post says it is the thirteenth country, after the US, India, Japan, Brazil, Egypt, Indonesia, Vietnam, Pakistan, Bangladesh, China, Singapore and Russia; that Kazakhstan and Kyrgyzstan arrive at the same time; that with them the countries planned for forms in Russian are done; and that the German-speaking countries, Germany, Austria, Switzerland, Liechtenstein, Luxembourg and Belgium, come next): set `draft: false` in the 18 `alex-in-belarus.md` files. If Russia, Kazakhstan or Kyrgyzstan doesn't ship in 1.3.0, change the post's country count and "What's next" first, in all three new posts.
- Change the FAQ answer about countries (`site/src/i18n/<code>.json`) to name Belarus too, in 18 languages.
- Confirm the blog tags `privacy` and `resumes`.
- Confirm the review note for Belarus: its pack says `photo: 'avoid'`, `dateOfBirth: 'common'` from HeadHunter's article (a photo is optional) and one rabota.by resume search (every resume showed the age). If a reputable source says otherwise, change the pack and the post with it.
- Unverified, said in the post: the identification number's layout for numbers issued since 2012 (the published structure is the old one; Alex assumes the same shape); the Labour Code was read in a consolidated copy (pravo.by didn't open); no Belarusian employer's own questionnaire was read.
- Before setting `verified: true` in `by.ts`: someone who lives in Belarus checks the Russian and English labels (ФИО, Отчество, Идентификационный номер, Личный номер, Серия и номер паспорта, Гражданство, Национальность, Семейное положение, Адрес регистрации, Фактический адрес, Область, Дом, Квартира, Индекс, Желаемая зарплата) on real forms, such as rabota.by's resume form and an employer's own questionnaire, checks the Belarusian ID and sensitive labels in `BELARUSIAN_IDS` and `BELARUSIAN_QUESTIONS` (by.ts; none verified), and says whether Belarusian-language forms are common enough to need all their labels.
- By hand: "Fill it for me" on a real Belarusian application form, with a home address and a different registration address saved in Your details and a patronymic, and an exported resume for a Minsk job on A4.

### Kazakhstan
(Added by Task 6.)
- At 1.3.0 (Kazakhstan's post says it is the fourteenth country, after the twelve above and Belarus; that Kyrgyzstan arrives at the same time; and the same "What's next"): set `draft: false` in the 18 `alex-in-kazakhstan.md` files. If Belarus or Kyrgyzstan doesn't ship in 1.3.0, change the count and "What's next" first.
- Change the FAQ answer about countries to name Kazakhstan too, in 18 languages.
- Confirm the blog tags `privacy` and `resumes`.
- Confirm the review note for Kazakhstan: its pack says `photo: 'avoid'`, `dateOfBirth: 'common'` from hh.kz's article and one hh.kz resume search. If a reputable source says otherwise, change the pack and the post with it.
- Unverified, said in the post: the ИИН check digit comes from Wikipedia, not the government resolution (not found); the ID card's nine digits and the passport's N and eight digits have no official description, so they count only next to their names; no Kazakh employer's own questionnaire was read.
- Before setting `verified: true` in `kz.ts`: someone who lives in Kazakhstan checks the Russian and English labels (ФИО, Отчество, ИИН, Номер удостоверения личности, Номер паспорта, Национальность, Гражданство, Семейное положение, Адрес прописки, Адрес регистрации, Фактический адрес, Область, Почтовый индекс, Дом, Квартира, Желаемая зарплата) on real forms, such as hh.kz's resume form and an employer's own questionnaire, checks the Kazakh ID and sensitive labels in `KAZAKH_IDS` and `KAZAKH_QUESTIONS` (kz.ts; only those of the gov.kz questionnaire and ЖСН are verified), and says whether Kazakh-language forms are common enough to need all their labels.
- By hand: "Fill it for me" on a real Kazakh application form, with a registration address whose postal code is a new one (such as Z05T3E2) and a home address in Karaganda, and an exported resume for an Almaty job on A4.

### Kyrgyzstan
(Added by Task 6.)
- At 1.3.0 (Kyrgyzstan's post says it is the fifteenth country, after the twelve above, Belarus and Kazakhstan, and the same "What's next"): set `draft: false` in the 18 `alex-in-kyrgyzstan.md` files. If Belarus or Kazakhstan doesn't ship in 1.3.0, change the count and "What's next" first.
- Change the FAQ answer about countries to name Kyrgyzstan too, in 18 languages.
- Confirm the blog tags `privacy` and `resumes`.
- Confirm the review note for Kyrgyzstan: its pack says `photo: 'common'`, `dateOfBirth: 'common'` from one headhunter.kg resume search (17 of 20 showed the age) and HeadHunter Central Asia's HR manager in kaktus.media. If a reputable source says otherwise, change the pack and the post with it.
- Unverified, said in the post: the new Labour Code (signed January 2025) and the Digital Code (from February 2026) couldn't be read in their official text; the ПИН check digit's algorithm isn't published, so only the shape is checked; the ID card's and passport's shapes have no official description; no Kyrgyz employer's own questionnaire was read.
- Before setting `verified: true` in `kg.ts`: someone who lives in Kyrgyzstan checks the Russian and English labels (ФИО, Отчество, ПИН, Номер ID-карты, Номер паспорта, Гражданство, Национальность, Семейное положение, Адрес по прописке, Фактический адрес, Дом, Квартира, Индекс, Желаемая зарплата) on real forms, such as headhunter.kg's resume form and an employer's own questionnaire, reads the new Labour Code's articles on documents for hiring, checks the Kyrgyz ID and sensitive labels in `KYRGYZ_IDS` and `KYRGYZ_QUESTIONS` (kg.ts; only Улуту has a source), and says whether Kyrgyz-language forms are common enough to need all their labels.
- By hand: "Fill it for me" on a real Kyrgyz application form, with a home address in Bishkek and a different registration address in Osh, and an exported resume for a Bishkek job on A4.
