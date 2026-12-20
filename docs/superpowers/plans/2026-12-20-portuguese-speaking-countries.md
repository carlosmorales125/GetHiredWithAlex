# Portugal, Angola, Mozambique, Cape Verde, Guinea-Bissau, São Tomé and Príncipe, Timor-Leste and Equatorial Guinea: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** country packs for the eight countries where Portuguese is official at the national level outside Brazil, which finishes `pt-PT`. Equatorial Guinea also counts toward `es` and `fr` (it is in both lists in `targets.ts`).

**Architecture:** the same template as the German-speaking countries (`2026-12-20-german-speaking-countries.md`). Each country gets:
- a pack in `src/shared/countries/<code>.ts`;
- its labels in `fill/field-labels.ts`;
- its ID numbers in `guards/private-details.ts` (by shape where a shape or check is published, else only next to their names);
- its places in `jobs/country.ts`;
- a mock form at `/<code>/apply` with an E2E row;
- a post `alex-in-<country>` (`draft: true` until the release).

Three shared changes:
- **Which Portuguese (Task 1).** Today a Portuguese posting is read as whatever tag the model wrote for it (`job.language`), and a bare `pt` or a regional tag such as `pt-AO` isn't one of the 18 codes, so `fillSetup` in `src/main/index.ts` falls back to the documents' language or to `en`. From now on the job's country decides: Brazil is `pt-BR`, the eight are `pt-PT`, for form labels and for the documents.
- **Shared Portuguese questions (Task 2).** As Russia's `RUSSIAN_FORM_QUESTIONS` serves Belarus, Kazakhstan and Kyrgyzstan, one list of Portuguese sensitive questions (`PORTUGUESE_FORM_QUESTIONS`, in `src/shared/countries/pt.ts`) serves the seven Portuguese-speaking packs. Each country adds its own ID numbers and the few questions only its forms ask. Its labels include the spellings from before the 1990 spelling agreement (`actual`, `electrónico`, `direcção`, `seleccionar`), which Angolan and Mozambican forms still use.
- **Spanish questions (Task 6).** Equatorial Guinea's forms are mostly in Spanish. Spanish is already a form language, with submit-blocker words and field labels for all 18 app languages, but no pack has used its sensitive labels yet. Task 6 writes them as a shared `SPANISH_FORM_QUESTIONS` that the Spanish release (spec row 8) will reuse.

**Tech Stack:** TypeScript, zod, React, i18next, Vitest, Playwright, Astro.

**Spec:** `docs/superpowers/specs/2026-12-16-country-support-design.md`, order row 7: "Portugal, Angola, Mozambique, Cape Verde, Guinea-Bissau, São Tomé and Príncipe, Timor-Leste, Equatorial Guinea | pt-PT | 8". It also covers the form-language rule ("A pack may add its country's form languages…, but only together with submit-blocker words and tests"), "The builder may combine small neighbouring countries into one release", and "Decided with Carlos".

**Lessons from earlier rulings, applied here** (`2026-12-20-german-speaking-countries-rulings.md`, `2026-12-19-classify-fields-and-russian-rulings.md`):
- No "Alex says so" for a country without a pack. The app has no such note, so this plan promises none.
- A city in the location beats the site's country, so this plan never says "the site wins".
- Payment details are refused everywhere. An IBAN is never allowed outside payment fields, and that holds for `PT50…`, `ST…`, `TL…` and the unlisted `AO`, `MZ`, `CV`, `GW` and `GQ` IBANs too.
- A phone of the job's or the person's own country, typed into a phone field, is let off even when its digits pass an ID check. The cost is that an ID typed into that field is kept, as it already is for Germany.
- Military service is left to the person on forms only (`formOnly`), never taken out of a resume.
- Count posts exactly: there are **eight**.
- Write posts fresh in each language, never from a template. The German posts needed a retranslation round for template grammar errors in 12 languages.
- New Portuguese posts write "Alex" without an article, as the 1.4.0 ruling set.
- Don't over-specify places: where this plan says "never X", null is an allowed answer.

## What the code does today (probed 2026-12-19, `jobCountryOf` on this branch's base)
- **Right today:** "Lisbon, Portugal" → PT; "Lisbon, OH", "Lisbon, ME" and "Lisbon, Ohio" → US; "Porto Alegre" → BR; "Maputo" and "Nampula" → MZ; "Praia, Cabo Verde" → CV; "Remote - Portugal" → PT; every country name in pt, en and es → its country.
- **Wrong or missing today:**
  - "Lisboa", "Lisbon", "Porto", "Braga", "Coimbra", "Faro", "Funchal", "Luanda", "Beira", "Dili", "Malabo", "Bata", "Bissau", "Praia", "São Tomé" and "East Timor" → null.
  - **"Santiago" → CV, "Gaza" → MZ, and "Sal", "Maio" and "Fogo" → CV.** The bundled region names of Cape Verde (islands) and Mozambique (provinces) are in the region lookup. Once these countries have packs, these become wrong fills of a careful country.
- `fillSetup` reads only an exact code from the 18, so `pt` and `pt-AO` fall back to the documents' language, else `en`.
- Phones (`libphonenumber-js` 1.13.18, `/min` metadata, valid as national numbers): PT `912 345 678`, AO `923 123 456`, MZ `82 123 4567`, CV `991 12 34`, GW `955 012 345`, ST `981 2345`, TL `7721 2345`, GQ `222 123 456`.
- Bundled address data: PT has `\d{4}-\d{3}` and no region; MZ has 11 provinces and a 4-digit code; CV has 9 islands (label "island") and a 4-digit code; GW has a 4-digit code; AO, ST, TL and GQ have nothing (generic shape).

## Research (checked 2026-12-19; the pack's `sources` repeat these, and each task re-reads its own)
- **Portugal**
  - **Labour Code, art. 17 and 24** (consolidated text at [pgdlisboa.pt](https://www.pgdlisboa.pt/leis/lei_mostra_articulado.php?nid=1047&tabela=leis&so_miolo=)):
    - Art. 17(1): no questions about private life, unless strictly necessary and relevant to judge fitness for the job. No questions about health or pregnancy, unless the work requires it and the reasons are given in writing.
    - Art. 24(1) lists the grounds: ancestry, age, sex, sexual orientation, gender identity, marital status, family situation, economic situation, education, social origin or condition, genetic heritage, reduced work capacity, disability, chronic illness, nationality, ethnic origin or race, territory of origin, language, religion, political or ideological beliefs, and union membership.
  - **CNPD:** no guidance on recruitment was found on cnpd.pt. The pack rests on the Labour Code and GDPR Art. 9.
  - **NIF:** the tax authority says it has nine digits, the first eight sequential and the last a check digit ([AT, "nova gama de NIF"](https://info.portaldasfinancas.gov.pt/pt/destaques/Paginas/Atribuicao_Nova_Gama_de_NIF_a_Pessoas_Singulares.aspx)). Individuals are in range 2, and range 3 started in 2019. The check-digit formula (weights 9 to 2, mod 11, 0 or 1 gives 0) is **not published by the AT**. It is published by third parties: [python-stdnum `pt/nif.py`](https://raw.githubusercontent.com/arthurdejong/python-stdnum/master/stdnum/pt/nif.py) and simula.pt (search results; simula.pt itself says the law doesn't publish it). See "Calls" for how the plan uses it.
  - **Cartão de Cidadão:** the document number is the civil ID number (8 digits), a check digit, a two-character version and a final check character ("00000000 0 ZZ4"), per [python-stdnum `pt/cc.py`](https://raw.githubusercontent.com/arthurdejong/python-stdnum/master/stdnum/pt/cc.py). That file cites AMA's PDF "Validação de Número de Documento do Cartão de Cidadão" on autenticacao.gov.pt, which returned 404 at the cited address on 2026-12-19. Task 2 must find and read it before using the check.
  - **NISS (11 digits) and the Utente number (9 digits):** no official check-digit text was found, so both are refused only next to their names.
  - **Resume:** the [Europass page in Portuguese](https://europass.europa.eu/pt/create-europass-cv) says "acrescente uma fotografia sua que seja adequada" (add a suitable photo). Neither [IEFP](https://www.iefp.pt/pt/procurar-emprego) nor Europass says anything about the date of birth. Task 2 settles both from sources; whatever no source settles stays `'avoid'`.
- **Angola**
  - **BI:** Lei n.º 3/21, art. 9 ([lex.ao](https://lex.ao/docs/assembleia-nacional/2021/lei-n-o-3-21-de-25-de-janeiro/)): 14 characters, a sequential number, then two alphanumerics, two characters for the card's version and a check digit. It is the Número Único do Cidadão. The check algorithm is not published.
  - **NIF:** an individual's NIF is the BI number (search results: angolex.com, "Regime Jurídico do NIF", and Expansão: "since October 2018").
  - **Law:** Lei Geral do Trabalho n.º 12/23 has art. 24 (protection of personal data) and art. 28 (gender equality and non-discrimination); only its table of contents was seen in search results. Lei n.º 22/11, art. 3(c), defines sensitive data: philosophical or political beliefs, party or union membership, religious faith, private life, racial or ethnic origin, health and sex life, genetic data.
- **Mozambique**
  - **Law:** Lei do Trabalho n.º 13/2023 has art. 6 (right to work without discrimination), art. 8 (protection of personal data: limits on what an employer may demand of a candidate) and art. 9 (medical tests), per [FAOLEX](https://faolex.fao.org/docs/pdf/moz221728.pdf) in search results. There is no general data-protection law, only a bill.
  - **NUIT:** 9 digits; a check digit is implemented by python-stdnum (`mz/nuit.py`), which cites at.gov.mz. Not read from an official text, so it is refused only next to its name.
  - **BI:** no official source for its format was found, so it is refused only next to its name.
- **Cape Verde**
  - **Labour code:** Decreto-Legislativo 5/2007, amended by Lei 32/X/2023 (NATLEX; text to be read in Task 5).
  - **Data protection:** Lei 133/V/2001, amended by Lei 41/VIII/2013 and Lei 121/IX/2021; the regulator is the CNPD of Cape Verde (DataGuidance, WHO CPCD, search results). Not to be confused with Portugal's CNPD.
  - **IDs:** the CNI and NIF formats are not yet sourced; both only next to their names.
- **Guinea-Bissau:** Labour Code, Lei n.º 7/2022 of 18 July (NATLEX entry 115720). No data-protection law or ID format was found.
- **São Tomé and Príncipe:** Lei n.º 3/2016 (data protection), regulator ANPDP (DataGuidance, Miranda alert). No labour-code text was found.
- **Timor-Leste**
  - **Labour law:** Lei do Trabalho n.º 4/2012 ([mj.gov.tl PDF](https://www.mj.gov.tl/jornal/public/docs/2012/traducao/Lei_do_Trabalho.pdf)), art. 6 on equal opportunity in access to employment (FAOLEX summary).
  - **IDs:** Decreto-Lei 2/2004 on civil identification gives the BI a sequential number followed by control digits (algorithm not published). The voter card (Lei 6/2016) has its own number.
  - No data-protection law was found.
- **Equatorial Guinea:** Ley General de Trabajo 4/2021 of 3 December (replacing Ley 10/2012, whose art. 1(3)(d) barred discrimination in employment, per a UN report). No data-protection law and no source for the DIP (Documento de Identidad Personal) format were found.
- **Where sources are thin** (Guinea-Bissau, São Tomé, Timor-Leste, Equatorial Guinea, and the ID formats of every country but Portugal and Angola): the packs list only what a source names or what the shared list leaves to the person anyway. They stay `verified: false`, and no check algorithm is written that no source publishes.

## Global Constraints
- **Never stored (rule 4g).** These are never kept or filled; they go to "Fill these in yourself".
  - **ID numbers:**
    - Portugal: NIF (número de contribuinte), Cartão de Cidadão and the old BI, NISS, the Utente number, passport, driving licence (carta de condução) number and the residence permit number (título/autorização de residência).
    - Angola: BI (which is also the NIF), the passport and the residence card.
    - Mozambique: BI, NUIT, the passport and DIRE (the foreigners' residence document).
    - Cape Verde: CNI, NIF and the passport.
    - Guinea-Bissau, São Tomé and Príncipe: BI, NIF and the passport.
    - Timor-Leste: BI, the voter card (cartão eleitoral) and the passport.
    - Equatorial Guinea: DIP, NIF and the passport (in es, fr, pt-PT and en).
    - In every pack: bank account, NIB and IBAN.
  - **Other details:** date and place of birth (naturalidade, "natural de"), age, gender and the salutation (Tratamento, "Sr./Sra.", "Exmo./Exma."), marital status and children (agregado familiar), parents' names (filiação), nationality, residence and work permit, ethnicity or race, religion, political opinion and party, union membership, disability (grau de incapacidade), health and pregnancy, criminal record (registo criminal), military service (`formOnly`), photo, and emergency contacts. These rest on Portugal's art. 17 and 24, GDPR Art. 9, Angola's Lei 22/11, Mozambique's art. 8, and Alex's own rule for every country.
- **Facts need sources.** Every pack fact has `sources` (URL, date read, what it covers). A resume convention no reputable source settles is `'avoid'`.
- **No check algorithm a source doesn't publish.** Where none is published, the number is refused only next to its name, or by a shape the law itself states (Angola's 14 characters).
- **Form languages:**
  - Portugal, Angola, Mozambique, Cape Verde, Guinea-Bissau, São Tomé and Príncipe, Timor-Leste: `['pt-PT','en']`.
  - Equatorial Guinea: `['es','fr','pt-PT','en']`.
  - No form-only language is added (see the Tetum call).
- **Test numbers** are made up to fit the shape, never a real person's number.
- **Every new UI text** goes through `t()` and is translated into the 17 other languages, then checked blind (rule 12). The same goes for posts and changed site text (rule 12b). No pronoun for Alex in any language.
- **Release notes:** every change a person would notice gets a line in `docs/release-notes/next.md` in the same task. Each task below names its lines.
- **Money and pushing:** no OpenRouter spending and no push. Gate per task: `pnpm lint`, `pnpm typecheck`, `pnpm i18n:check`, `pnpm test`, `pnpm test:graph`, `pnpm build` then `pnpm test:e2e`, plus `pnpm site:check` for posts and site text.

## Review Focus
1. **Which Portuguese:**
   - A form for a job in Lisboa, Luanda or Maputo is read as `pt-PT`, whatever the posting's tag (`pt`, `pt-BR`, `pt-AO`).
   - A form for a job in São Paulo is read as `pt-BR`, even when tagged `pt-PT`.
   - On a Brazilian form, "Apelido" (nickname) never gets the family name. On a Portuguese form it does.
   - With the country unknown, "Apelido" and "Distrito" are asked, never filled (the false friends).
   - The documents for a job in Portugal are written in `pt-PT` unless Settings → Documents names a language. (Task 1)
2. **Places:**
   - These give their countries: "Lisboa", "Lisbon", "Porto", "Braga", "Coimbra", "Funchal", "Ponta Delgada", "Luanda", "Benguela", "Maputo", "Beira", "Beira, Moçambique", "Praia", "Mindelo", "Bissau", "São Tomé", "Dili", "Díli", "East Timor", "Malabo", "Bata, Guinea Ecuatorial".
   - These give `US`: "Lisbon, OH", "Lisbon, ME", "Lisbon, NH", "Lisbon, Iowa".
   - These give `BR`: "Porto Alegre", "Porto Velho", "Praia Grande".
   - "Beira Interior" gives `PT`.
   - "Santiago, Chile" gives `CL`, and "Santiago, Cabo Verde" gives `CV`.
   - These are never CV, MZ or GQ (null is fine): bare "Santiago", "Gaza", "Gaza Strip", "Sal", "Maio", "Fogo", "Bata", "Timor", "São Vicente".
   - "Santiago de Compostela" is never CV. (Task 1)
3. **ID numbers against ordinary numbers:**
   - Refused:
     - a NIF `123456789`, `200245678` or `300921098`, whole or as `123 456 789`;
     - a Cartão de Cidadão `12345678 4 ZX6` (when the official check is confirmed);
     - an Angolan BI `004512345LA042` anywhere;
     - "NUIT: 400339910", "NISS 12345678901", "N.º de utente 123456789" and "DIP: 1234567" next to their names.
   - Never refused:
     - `+351 910 000 678` (its window `351910000` passes the NIF check);
     - a Lisbon landline `213 456 702` (it passes the NIF check) in a phone field for a PT job;
     - a US ZIP+4 `30303-0003` (it passes the NIF check but is written 5-4);
     - the eight countries' mobiles in their usual forms (the values in "What the code does today");
     - an Equatorial Guinea landline `333 000 005` (it passes the NIF check) in a phone field for a GQ job;
     - postal codes `1000-001`, `7600` and `2010`.
   - A NIF typed into a Portuguese phone field is let off, as for Germany. (Tasks 2, 4, 5 and 6)
4. **The salutation and the name:**
   - "Tratamento", "Sr./Sra.", "Exmo./Exma." and a choice list "Sr. / Sra. / Dr. / Dra." go to "Fill these in yourself".
   - On a Portuguese form, "Nome" and "Apelido(s)" fill, and "Nome completo" gets both.
   - A Spanish "Nombre" and "Apellidos" fill on a GQ form.
   - "Filiação", "Nome do pai" and "Nome da mãe" are left to the person. (Tasks 2 and 6)
5. **The address:**
   - Portugal: "Morada" fills; "N.º de porta" and "Andar" fill apart where the form splits them; "Código Postal" fills `1000-001`; "Localidade" fills the town; "Distrito" fills the region kept in Your details; "Concelho" and "Freguesia" are asked.
   - Angola: "Bairro", "Município" and "Província" are asked or filled from Your details (Task 4 decides with the layout).
   - Mozambique: "Distrito" is never filled with the province.
   - Cape Verde: "Ilha" fills the island. (Tasks 2, 4 and 5)
6. **Portuguese forms are safe (rule 4):**
   - These are blocked as sending: "Candidatar-me", "Enviar a candidatura", "Submeter candidatura", "Concorrer", "Enviar CV" and "Finalizar candidatura".
   - These are not: "Seguinte", "Guardar", "Seleccionar ficheiro" and "Anexar CV".
   - A Tetum button ("Haruka", "Submete") is unknown, so the agent stops and the person clicks.
   - A Spanish GQ form's "Enviar solicitud" is blocked. (Tasks 2 and 6)

---

### Task 1: Which Portuguese, and where the job is
**Files:**
- `src/shared/languages.ts`, with a new `portugueseFor(tag: string, country: CountryCode | null): 'pt-BR' | 'pt-PT' | null` and a new `formLanguageOf(tag: string, country: CountryCode | null): LanguageCode | null`;
- `src/main/index.ts` (`fillSetup`, `languageFor`);
- `src/main/fill/field-labels.ts`: `PORTUGUESE_FALSE_FRIENDS = ['apelido', 'distrito']`;
- `src/main/fill/yourself.ts` (`labelLanguage` asks a false friend when the country is unknown);
- `src/main/jobs/country.ts`;
- `src/shared/countries/names.ts`;
- `tests/unit/languages.test.ts`, `tests/unit/job-country.test.ts`, `tests/unit/fill-labels.test.ts`;
- release notes.

- [ ] Write the tests first (Review Focus 1 and 2). Also:
  - `formLanguageOf('pt', 'AO') === 'pt-PT'`;
  - `formLanguageOf('pt-BR', 'PT') === 'pt-PT'`;
  - `formLanguageOf('pt-PT', 'BR') === 'pt-BR'`;
  - `formLanguageOf('pt', null) === 'pt-BR'`;
  - `formLanguageOf('pt-MZ', null) === 'pt-PT'`;
  - `formLanguageOf('es-GQ', 'GQ') === 'es'`;
  - `formLanguageOf('xx', null) === null`.
- [ ] The job's country is found first, from the posting's tag as given. A bare `pt` has no `LANGUAGE_COUNTRIES` entry, so it gives no single-country fallback. Then `formLanguageOf` picks the variety. `fillSetup` and `languageFor` both use it; a `document_language` setting still wins for documents.
- [ ] Places:
  - add cities to `CITIES` for PT, AO, MZ, CV, GW, ST, TL and GQ (capitals, the second cities, and Madeira and the Azores);
  - add `'east timor'` and `'timor leste'` to `SHORT_FORMS`;
  - put `santiago`, `gaza`, `são vicente`, `sao vicente` and `timor` in a new `AMBIGUOUS_PLACES` set: they give no country on their own, and count only with their country or region beside them;
  - move `sal`, `maio`, `fogo`, `brava` and `bata` to `WHOLE_LOCATION_ONLY`;
  - add `gq` and `st` to `WORLD_TLDS`, since both are sold as vanity domains;
  - "Beira" is MZ only as the whole location or with Moçambique or Sofala; "Beira Alta/Baixa/Interior/Litoral" is PT.
- [ ] Release notes: "A job in Portugal, Angola, Mozambique, Cape Verde, Guinea-Bissau, São Tomé and Príncipe, Timor-Leste or Equatorial Guinea is now recognised from its location" and "Documents for a job in a Portuguese-speaking country outside Brazil are written in European Portuguese, unless you chose a document language".
- [ ] Gate, commit.

### Task 2: The Portugal pack, and the shared Portuguese questions
**Files:**
- `src/shared/countries/pt.ts` (`PT_PACK`, `PORTUGUESE_FORM_QUESTIONS`), registered in `index.ts`;
- `src/shared/countries/address.ts`: a `FORM_OVERRIDES.PT` entry for the district as region, `s: 'district'`, free text, as Bangladesh's;
- `fill/field-labels.ts` (pt-PT);
- `fill/yourself.ts` (`FORMS_OF_ADDRESS` adds `sr`, `sra`, `senhor`, `senhora`, `exmo`, `exma`, `dr`, `dra`; the "please choose" pattern adds `selecione`, `seleccione`, `escolha`, `seleccionar`, `selecciona`);
- `harness/guards/submit.ts` (pt-PT words) and its tests;
- `guards/private-details.ts` (NIF, CC, PT phones);
- tests: `country-pt.test.ts`, `submit.test.ts`, `private-details.test.ts`;
- release notes.

- [ ] Write the tests first (Review Focus 3 for Portugal, 4, 5 for Portugal, and 6). Also:
  - "Expectativa salarial", "Pretensão salarial" and "Remuneração pretendida" fill from the pay wanted;
  - "Remuneração actual" and "Vencimento atual" are asked;
  - "Habilitações literárias" fills the degree;
  - "Possui carta de condução?" is answered (yes or no), while "N.º da carta de condução" is left to the person;
  - "Telemóvel" and "Celular" fill the phone;
  - "Correio electrónico" and "Correio eletrónico" fill the email.
- [ ] pt-PT labels:
  - `streetNumber`: n.º da porta, número de porta, nº;
  - `unit`: andar, andar/lado, fração;
  - `region`: distrito (on PT jobs only, through the job's country, as `bareNameKey` reads it), província, ilha, região autónoma;
  - the pre-1990 spellings listed above.
- [ ] Submit words for pt-PT:
  - `send` adds candidatar-me, enviar a candidatura, finalizar candidatura, concorrer and enviar cv;
  - `goOn` adds seleccionar ficheiro, anexar cv and gravar;
  - every word gets a test in the existing style.
- [ ] The NIF and the CC:
  - **NIF:** first digit 1, 2 or 3, or `45`; the third-party mod-11 check; `grouped: true`, written only whole or 3-3-3 (`nifWritten`); refused bare.
  - **CC:** refused by its shape and check, anywhere, only once AMA's PDF has been read and confirms the check. Otherwise it is refused only next to its name.
  - **NISS and Utente:** only next to their names (`loneId`).
  - **Phones:** PT mobiles and landlines in `COUNTRY_PHONES` (`/^3519[1236]\d{7}$/`, `/^9[1236]\d{7}$/`, `/^3512\d{8}$/`, `/^2\d{8}$/`), and the `351` forms in `AFTER_PLUS`.
- [ ] Research and write `PORTUGUESE_FORM_QUESTIONS` (Global Constraints, in pt-PT and en, both spellings) and the Portugal pack:
  - `splitNumber: true`, `registered: false`;
  - resume: A4, photo and date of birth from sources (provisionally photo `'common'` from Europass PT, date of birth `'avoid'`);
  - sources as in Research.
- [ ] Release notes: Portugal's line (what fills, what is left to the person, NIF recognised by its check digit). Name it "Portugal" only; the release line for all eight is written at release.
- [ ] Gate, commit.

### Task 3: Portugal end to end, and its post
**Files:**
- the mock `/pt/apply` in `tests/fixtures/mock-ats.ts` and a row in `tests/e2e/apply-countries.spec.ts`;
- the CLAUDE.md Status;
- release notes;
- `site/src/content/blog/<18>/alex-in-portugal.md` (`draft: true`).

- [ ] The E2E row checks:
  - the exact "Fill these in yourself" list: Tratamento, Data de nascimento, Naturalidade, Nacionalidade, Estado civil, NIF, N.º do Cartão de Cidadão, NISS;
  - Nome and Apelidos;
  - Morada, N.º de porta and Andar apart;
  - Código Postal `1000-001`, Localidade and Distrito;
  - axe in light, dark and RTL.
- [ ] Post, English first (800–1,500 words, sources linked inline, What's next naming the other seven as coming in the same release). Then, **per language, Claude writes the post in that language from the English meaning.** It doesn't patch another post's sentences or reuse a sentence frame across posts.
- [ ] Each language is then checked blind:
  - a separate pass translates it back without seeing the English and scores the meaning;
  - a grammar pass by language checks agreement, the glossary, Alex without a pronoun, and Alex without an article in pt.
  - Any drift is rewritten, not patched.
- [ ] Run `pnpm site:check`, gate, commit.

### Task 4: The Angola and Mozambique packs
**Files:** `ao.ts` and `mz.ts`; `address.ts` overrides; labels; `private-details.ts`; tests; release notes.

- [ ] Write the tests first (Review Focus 3 and 5 for AO and MZ). Also:
  - Angola: "Número do BI", "N.º de Bilhete de Identidade" and "NIF" are left to the person; "Natural de", "Província de nascimento" and "Filiação" too;
  - Mozambique: "NUIT", "N.º do BI" and "DIRE" are left to the person;
  - "Situação militar" is left to the person on forms and stays in a resume (`formOnly`).
- [ ] Angola's BI is refused by its legal shape anywhere: `/(?<![\p{L}\p{N}])\d{9}[A-Z]{2}\d{3}(?![\p{L}\p{N}])/u`, nine digits, two letters and three digits, in Latin capitals. There is no check, since the law publishes none. Phones: `/^2449\d{8}$/` and `/^9\d{8}$/` for AO; `/^2588[2-7]\d{7}$/` and `/^8[2-7]\d{7}$/` for MZ.
- [ ] Layouts:
  - Angola's bundled entry is empty. An override asks bairro (area), município (city) and província (region), no postal code (`FORM_OVERRIDES.AO`).
  - Mozambique keeps its bundled provinces, and "Distrito" on a MZ job is asked.
- [ ] Packs: `PORTUGUESE_FORM_QUESTIONS` plus their own IDs; resume A4, photo and date of birth `'avoid'` unless a source says otherwise; sources as in Research.
- [ ] Release notes, gate, commit.

### Task 5: The Cape Verde, Guinea-Bissau, and São Tomé and Príncipe packs
**Files:** `cv.ts`, `gw.ts` and `st.ts`; labels; `private-details.ts` (phones only); tests; release notes.

- [ ] Write the tests first. Also:
  - "CNI", "NIF", "N.º do BI" and "Bilhete de Identidade" are left to the person;
  - Cape Verde's "Ilha" fills the island;
  - CV `991 12 34`, GW `955 012 345` and ST `981 2345` are phones in a phone field.
- [ ] IDs only next to their names: no shape or check is sourced. Phones: CV `/^238[59]\d{6}$/` and `/^[59]\d{6}$/`; GW `/^2459[56]\d{7}$/` and `/^9[56]\d{7}$/`; ST `/^2399\d{6}$/` and `/^9\d{6}$/`.
- [ ] Packs: `PORTUGUESE_FORM_QUESTIONS` plus IDs; resume A4, photo and date of birth `'avoid'`, no review note; sources as in Research, with "not found" stated in each file's comment where a law wasn't readable.
- [ ] Release notes, gate, commit.

### Task 6: The Timor-Leste and Equatorial Guinea packs, and the Spanish questions
**Files:**
- `tl.ts`;
- `gq.ts` and `SPANISH_FORM_QUESTIONS` (in `src/shared/countries/es-questions.ts`);
- `fill/field-labels.ts` (es: `region` provincia, `area` barrio, nothing new for name);
- `submit.test.ts` (Tetum buttons stop);
- `private-details.ts` (TL and GQ phones);
- tests and release notes.

- [ ] Write the tests first (Review Focus 6 for Tetum and Spanish). Also:
  - Timor-Leste: "Bilhete de Identidade", "Cartão eleitoral" and "N.º de eleitor" are left to the person;
  - Equatorial Guinea: "DIP", "Documento de Identidad Personal", "NIF", "Fecha de nacimiento", "Lugar de nacimiento", "Etnia", "Partido político", "Estado civil", "Nacionalidad", "Servicio militar" (formOnly) and "Nombre del padre" are left to the person;
  - French GQ labels ("Date de naissance", "Ethnie") behave alike;
  - a Tetum label ("Naran kompletu") is asked.
- [ ] Phones: TL `/^6707[2-8]\d{6}$/` and `/^7[2-8]\d{6}$/`; GQ `/^240(?:222|55[15]|33[35])\d{6}$/` and the same without 240.
- [ ] Packs:
  - **TL:** `languages: ['pt-PT']`, `formLanguages: ['pt-PT','en']`.
  - **GQ:** `languages: ['pt-PT','es','fr']`, `formLanguages: ['es','fr','pt-PT','en']`.
  - **Both:** resume A4, photo and date of birth `'avoid'`; sources as in Research.
- [ ] Release notes: TL and GQ lines, and "Spanish and French forms for jobs in Equatorial Guinea".
- [ ] Gate, commit.

### Task 7: The seven end to end
- [ ] A mock form and E2E row for each: `/ao/apply`, `/mz/apply`, `/cv/apply`, `/gw/apply`, `/st/apply`, `/tl/apply` (Portuguese, with one Tetum button that must not be clicked) and `/gq/apply` (Spanish). Each row checks:
  - the exact "Fill these in yourself" list;
  - the address fields;
  - the salutation left to the person;
  - one phone field filled;
  - axe in light, dark and RTL.
- [ ] CLAUDE.md Status: one entry per country, in the style of the German ones. `pt-PT` is finished; `es` and `fr` count Equatorial Guinea.
- [ ] Release notes, gate, commit.

### Task 8: The seven posts
- [ ] `alex-in-angola`, `alex-in-mozambique`, `alex-in-cape-verde`, `alex-in-guinea-bissau`, `alex-in-sao-tome-and-principe`, `alex-in-timor-leste` and `alex-in-equatorial-guinea`: 7 posts × 18 languages, `draft: true`. Each is written natively per language and checked blind, as in Task 3.
- [ ] Posts for thin-source countries say plainly what Alex can't recognise yet (IDs only by their names).
- [ ] Each "What's next" names the other seven as live in 1.5.0 and links them. Portugal's post is updated to match.
- [ ] Run `pnpm site:check`, gate, commit.

### Task 9: Release 1.5.0
- [ ] Follow the release checklist below.
- [ ] The CLAUDE.md Status gets the release line.
- [ ] Commit `release: Alex 1.5.0 — Portugal, Angola, Mozambique, Cape Verde, Guinea-Bissau, São Tomé and Príncipe, Timor-Leste and Equatorial Guinea`.

## Calls made in this plan (Claude's, correctable)
- **The job's country decides the Portuguese variety.** Brazil is read as pt-BR, the eight as pt-PT, whatever the posting's tag. The documents follow the same rule unless Settings names a language. With the country unknown, a bare `pt` is read as pt-BR, the larger job market, and the two false friends ("Apelido" is a nickname in Brazil and the family name in Portugal; "Distrito" is a neighbourhood in Brazil and the top region in Portugal) are asked rather than filled. *Cost:* a Portuguese form for a job Alex can't place asks two more fields.
- **Small countries share tasks, not releases.**
  - Angola and Mozambique share Task 4; they have the most research and Angola's BI shape.
  - Cape Verde, Guinea-Bissau, and São Tomé and Príncipe share Task 5: their sources are thin, their IDs are refused only by name, and their packs are mostly the shared Portuguese list.
  - Timor-Leste shares Task 6 with Equatorial Guinea, since both raise a language question.
  - Each still gets its own pack, E2E row and post. All eight ship together as 1.5.0, as the German six did.
- **Equatorial Guinea ships now, with Spanish forms.** Spanish is already a form language: its submit-blocker words and field labels exist for all 18 app languages. Only its sensitive and ID labels are new, written as `SPANISH_FORM_QUESTIONS` for the Spanish release to reuse. Deferring Equatorial Guinea would leave pt-PT unfinished for a whole extra release. *Cost:* Spanish sensitive labels researched from one country's thin sources, to be widened in row 8.
- **No Tetum form language.** Tetum isn't one of Alex's languages, and no source of Tetum job forms or a native checker is at hand. Under the spec's rule, a form-only language comes only with checked submit-blocker words. On a Tetum form, Alex reads no labels (asks) and clicks no Tetum button (stops); Timor-Leste's forms in Portuguese and English fill. Indonesian (a working language under the constitution) isn't added to `formLanguages` either: an Indonesian posting is already read as `id`. *Cost:* a Tetum form is filled mostly by hand.
- **Check digits only where a source publishes them.**
  - **Portugal's NIF:** the formula comes from public third-party sources, not the AT. The plan uses it for bare numbers only within the individual ranges (1, 2, 3, 45), written whole or 3-3-3, the same standard the 1.3.0 ruling accepted for СНИЛС and ИНН.
  - **The CC check:** used only once AMA's own PDF is read.
  - **Everything else:** refused by name or by a legal shape (Angola). Mozambique's NUIT check exists in python-stdnum but isn't used until an official text confirms it.
  - *Cost:* an unlabelled NUIT or CNI in free text is kept.
- **"Santiago", "Gaza", "São Vicente" and "Timor" alone place nothing.** Each names a bigger place elsewhere (Chile, Palestine, Brazil, Indonesia's West Timor). *Cost:* a bare "Santiago" job in Cape Verde gets no pack until its location says more.

## Release checklist
After the final review, Claude:
- bumps the version to 1.5.0 and moves `next.md` to `v1.5.0.md`;
- sets the eight posts to `draft: false`;
- updates the home page and FAQ country lists in 18 languages, written natively and checked blind;
- makes sure the 1.4.0 posts' "What's next" ("France and others are on the way") and Brazil's post are still true;
- runs `site:check`;
- merges, pushes, tags `v1.5.0`, publishes the release with its notes, and checks the live Changelog and posts.
