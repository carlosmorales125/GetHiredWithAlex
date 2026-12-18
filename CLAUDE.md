# CLAUDE.md

**Alex** (site: GetHiredWithAlex.com) is a free, open-source Electron desktop app (Windows, macOS, Linux) that tailors resumes and cover letters with AI, using either the user's own OpenRouter key or local models on their computer (Ollama, LM Studio, other OpenAI-compatible servers), then, optionally, fills job applications in a real browser through Playwright MCP, stopping before submit. The browser agent is optional: the user can apply manually with the generated documents, or turn the agent off in Settings, and every other feature must work without it. All AI work runs inside a LangGraph.js agent harness (explicit state graph, SQLite checkpoints, human-in-the-loop interrupts). It ships in 18 languages (3 right-to-left), with light and dark mode, and targets WCAG 2.2 AA accessibility.

Published by **Quanhex LLC** (Roswell, Georgia; https://www.quanhex.com; contact carlos@quanhex.com). Use "Quanhex LLC" for copyright, `appId` (`com.quanhex.alex`) and legal documents.

The full plan with milestones and acceptance criteria is in `docs/IMPLEMENTATION_PLAN.md`. Read it before starting a milestone.

## Status
- Current milestone: none; M0–M11 are built. Next: the first public release (see "Still to set up" in the README).
- Done: country support, with India (spec `docs/superpowers/specs/2026-12-16-country-support-design.md`)
  - Built: country packs (`src/shared/countries/`, `packFor`): each country's ID numbers, sensitive questions, resume conventions and sources. A home country setting (Settings and the first setup), bundled address and phone data (no network), and the job's country from its location, site and form language (`jobs/country.ts`). US equal-opportunity answers fill only US forms. ID numbers, dates of birth and other countries' sensitive questions (caste or category, religion, father's name and so on) are never kept or filled: the apply review lists them under "Fill these in yourself before you send". Current pay ("Current CTC") is asked, never filled with the pay the person wants.
  - Resumes follow the job's country: its page size, a note at the review where resumes there often hold a photo or date of birth (India), and a labelled empty spot in the exported resume where they are expected (Japan), which the review names (`review.country.spots`).
  - India (`in.ts`, `verified: false`): Aadhaar, PAN and other IDs, reservation category and the other sensitive questions, PIN code, notice period, in en, hi, mr, te, bn and ur. The permanent address is the registered one (`address.registered`), so Indian Your details shows the "Address on your ID card" form too. Your details shows "Not yet checked by someone in India" with "Report a problem".
  - Japan (`jp.ts`, `verified: false`): My Number and the other ID numbers; MHLW's questions not to ask (本籍, family, religion, party and so on), date of birth, age, gender, photo (an upload too), nationality and status of residence are left to the person. Name readings (セイ, メイ) fill from Your details, never made up; the address fills in parts (番地 and 建物名・部屋番号 apart); names family first on Japanese forms. Labels in ja and en; a label in the job country's script is read in that form language (`labelLanguage`), so a Japanese form for a job posted in English still fills. Post `alex-in-japan`.
    - The 履歴書 (rirekisho): for a job in Japan, main writes a third document beside the resume and letter, as PDF and Word, after approval (`templates/rirekisho.ts`, `personal/rirekisho.ts`; listed as "Rirekisho (Japanese resume form)"; its file name says `履歴書_定型`, since the Japanese resume is also 履歴書, and the export never gives two files one name). Laid out after MHLW's 2021 example form; code fills it, no model: the name family first with its reading (hiragana, only from Your details), the address (its reading only from the person's own saved answer in kana), phone and email, 学歴・職歴 from the resume's entries in date order (入学, 卒業, 入社, 退社, 現在に至る, 以上; Western years; 卒業 and 退社 only for a readable past end date, 在学中 or 卒業見込み otherwise, nothing for an unreadable one), 免許・資格 from certifications, and the reason for applying from the approved letter's body, word for word, trimmed to whole sentences that fit. The photo, date of birth and gender boxes stay empty and labelled; 本人希望記入欄 stays empty. Post `rirekisho`.
  - Brazil (`br.ts`, `verified: false`): CPF, RG, PIS/PASEP/NIS, CTPS, título de eleitor, the CNH number, reservist certificate and passport number; LGPD's sensitive data (cor/raça, PcD, religion, politics and union membership, gender, sexual orientation), nome social, parents' names, marital status, date and place of birth and nationality are left to the person. The address fills in parts (CEP, logradouro, número, complemento, bairro, cidade, estado; the número only from Your details, never cut out of the street), and Pretensão salarial from the pay wanted. Labels in pt-BR and en; a Latin-letter label only the job country's other form language knows is read in it (`labelLanguage`), so a Portuguese form for a job posted in English still fills. Resumes: A4, and the review's note (date of birth often given). Post `alex-in-brazil`.
  - Egypt (`eg.ts`, `verified: false`): the national ID (الرقم القومي), passport, social insurance and driving licence numbers; the four-part name (الاسم رباعي, with the father's and grandfather's names), parents' names, military service status (موقف التجنيد), religion, marital status, gender, nationality, age and date and place of birth are left to the person. First and family name, email, phone, address, city and governorate (المحافظة) fill. Labels in ar (Modern Standard and Egyptian wording, the same list for ar and arz, spellings folded by `normalizeLabel`) and en; an Arabic RTL form (`/eg/apply`) fills end to end. Resumes: A4, and the review's note (photo and date of birth often given, one source). Post `alex-in-egypt`.
  - Indonesia (`id.ts`, `verified: false`): the NIK (KTP number), NPWP, family card (KK), BPJS, SIM and passport numbers; religion, ethnicity (suku), marital status, date and place of birth (TTL), age, gender, height, weight, blood type, mother's and father's names and nationality are left to the person. Full name, email, phone, the domicile address with city, province and postal code fill; "Alamat sesuai KTP" (and its parts) fills only from the address marked registered, never the home one. Your details keeps two addresses: the home one and, where the home country's pack has `address.registered`, an "Address on your ID card" form of its own while the home address isn't marked as on the card (`Addresses` in `components/personal/category.tsx`; the service keeps one address per mark). Fields and documents take the address not marked registered, else the only one. Labels in id and en; an Indonesian form (`/id/apply`) fills end to end. Resumes: A4, and the review's note (photo and date of birth, one commercial source). Post `alex-in-indonesia`.
  - Vietnam (`vn.ts`, `verified: false`): the personal identification number (CCCD, căn cước, the old CMND, with the date and place of issue), the tax code (MST), social and health insurance (BHXH, BHYT), driving licence and passport numbers; ethnicity (dân tộc), religion, Party and Youth Union membership, hometown (quê quán), place and date of birth, age, gender, marital status, health, height, weight, blood type, military service, children and dependants, the photo, parents' names and nationality are left to the person. Full name (family name first on Vietnamese forms, "Nguyễn Văn An"), family and given name, email, phone, where the person lives now (chỗ ở hiện tại) with its province or city fill; "Địa chỉ thường trú" (the permanent registered residence) fills only from the address marked registered, as in Indonesia. Labels in vi and en (ID and sensitive labels also without accents; other labels only with them), "Tỉnh/Thành phố" from the province; a Vietnamese form (`/vn/apply`) fills end to end. Resumes: A4, and the review's note (photo and date of birth often given, CareerLink and VietnamWorks). Post `alex-in-vietnam`.
  - Pakistan (`pk.ts`, `verified: false`): the CNIC (with the NICOP and B-Form, which share its 13 digits, and its dates of issue and expiry), NTN, passport and driving licence numbers; the father's or husband's name (and spouse, guardian, S/O, D/O, W/O), domicile and quota claims, religion, sect, caste or biradari, Hafiz-e-Quran, gender, marital status, date and place of birth, age, nationality, disability, body data, dependants and the photo are left to the person. Full name, email, mobile, the present address with city, province and postal code fill; "Permanent Address" and "Address as per CNIC" (and "Address as per NID") fill only from the address marked registered, as in Indonesia; on forms of a country whose pack has no `address.registered` (US, unknown), "Permanent Address" is the home address again. Your details asks for the province (`FORM_OVERRIDES`, as Bangladesh's district). Labels in en and ur; an English form (`/pk/apply`) fills end to end. Resumes: A4, no review note (no reputable source on photo or date of birth). Post `alex-in-pakistan` (draft).
  - Bangladesh (`bd.ts`, `verified: false`): the NID (10, 13 or 17 digits), the 17-digit birth registration number, e-TIN, TIN and BIN, passport and driving licence numbers; the father's, mother's, spouse's and guardian's names, home district and quota claims (freedom fighter and others), religion, gender, marital status, date and place of birth, age, nationality, disability, body data and the photo are left to the person. Full name, email, mobile, the present address with its post code and district fill (Your details' Bangladeshi address form asks for the district as its region, an override of the bundled layout in `address.ts`; "District" fills from it); "Permanent Address" (স্থায়ী ঠিকানা) and "Address as per NID" fill only from the address marked registered, as in Indonesia. Labels in en and bn; a form in English with Bengali address labels (`/bd/apply`) fills end to end. Resumes: A4, no review note (no reputable source on photo or date of birth). Post `alex-in-bangladesh` (draft).
  - Release model: the first public release is US-first; after that each country is its own release with a blog post ("Alex now works for job applications in India", `alex-in-india`).
  - Coverage: hi, mr and te are finished (India is their only country), ja (Japan), pt-BR (Brazil), arz (Egypt is its only country), id (Indonesia is its only country), vi (Vietnam is its only country) ur (India and Pakistan) and bn (India and Bangladesh); Egypt also counts toward ar, whose other countries are still to come. Order of the next countries: in the spec.
  - Still to check by hand: the Indian labels in hi, mr, te, bn and ur, the Japanese ones, the Brazilian ones, the Egyptian ones, the Indonesian ones, the Vietnamese ones, the Pakistani ones (en and ur) and the Bangladeshi ones (en and bn), by someone who speaks them.
- Done: M11 (legal, website, email sign-up and tips)
  - Legal: `legal/terms.md` and `legal/privacy.md` (AGPL-3.0, Georgia law), reviewed by a lawyer (December 2026). The agreement says Quanhex may change it at any time and in any way, and may sell Alex or release future versions under another license, including as closed source; versions already released under the AGPL-3.0 stay under it. The app and the site render the same files (`src/shared/legal-text.ts`); a site test checks they match. Setup can't finish without accepting the User Agreement; a new version (front matter) asks again. Settings → About lists the open-source licenses.
  - Email sign-up (optional, setup step and Settings → Email; the site's Support page): only email, consent version, source and language go to the Worker in `worker/` (D1, a row per sign-up, removal only with that row's token, Turnstile for the site, a rate limit). Skipping sends nothing. No emails are sent yet; double opt-in before any.
  - "Support Alex" tips: Stripe Payment Links for $3, $5, $10 and any amount (`SUPPORT_LINKS` in `src/shared/support.ts`, still null: Alex and the site say tips open soon). The banner shows once after 3 applications sent, never after "Don't show again".
  - Site (`site/`, Astro): Home, Privacy by design, Download (newest GitHub release and its `SHA256SUMS.txt`, read at build time), FAQ, Privacy Policy, User Agreement, Accessibility, Changelog, Support, Blog with RSS, in 18 languages (`site/src/i18n/<code>.json`, translated and back-checked like the app's; `scripts/i18n/site-sources.json`). No cookies or trackers; localStorage keeps only a picked language. The Pages Function on `/` sends a browser to its language (`Accept-Language`) unless a language was picked; deep links never redirect.
  - `pnpm site:check`: build with test releases, posts and email address (`SITE_*` variables), site i18n check, secrets scan, Playwright tests on the installed Chrome (hreflang, links, axe in light, dark and RTL, 200% text at 390 px, the email form, Turnstile only on Support) and Lighthouse (95+ for performance and accessibility, light and dark). The Site workflow deploys to Cloudflare Pages when a release is published or by hand; it has never run.
  - `pnpm blog:translate <slug>` translates posts with the app's checked pipeline, plus checks for links, image paths, lists and headings; tested with a fake model only.
  - Not done here: the domain, Cloudflare and Stripe accounts, the Turnstile key and D1 id.
- Done: M10 (hardening and polish)
  - Built so far: a crash screen per screen (`components/screen-boundary.tsx`; the error is never shown), the window's page reloads after a crash (at most 3 a minute, `crash-reload.ts`), an offline note, and the queue goes on by itself when the computer is back online (`queue:online`).
  - Settings → Your data: "Export all data" (a zip: every `alex.db` table as JSON and the files in `Documents/Alex`; no keys, no checkpoints; not encrypted, and it says so) and "Delete all data" (optionally with `Documents/Alex`). Home offers "Start over" when Alex can't read its data: the unreadable files move to `unreadable <date>` in the data folder. Both run on the next start, synchronously before the app is ready (`services/data-reset.ts`); a delete that can't remove everything tries only what is left again, and Settings says so. In E2E tests Alex quits instead of relaunching.
  - Letters get the company-claims check drafts had: a sentence about what the company aims for that its posting doesn't back is sent back (prompt write-letter.v4) and shown at the review (`company` claims).
  - Eval suite: `pnpm eval` (`tests/evals/`, `vitest.evals.config.ts`), ten pairs in six languages (one RTL, one that doesn't fit), options in `ALEX_EVAL_*` variables; writes `report.md`. Local models only so far (no OpenRouter key here, and no spending).
  - Security review against the Electron checklist: no high findings. Fixed: a held file stopped "Delete all data"; signed Mac builds no longer turn off library validation. Left: the `runAsNode` fuse stays on, because Playwright MCP runs on Electron's Node; moving MCP to a `utilityProcess` from main would allow turning it off.
  - CI (still by hand) now runs the end-to-end tests, with their axe checks, on all three systems.
- Done: M9 (packaging, icons and updates)
  - Built: the app icon (`build/icon.svg`, `pnpm icons` draws every size, the tray icon, Windows' badge dot and Linux's window icon; a unit test fails while they are stale). Windows shows a dot on the task bar button with the count in words for screen readers.
  - Installers: `electron-builder.config.mjs`, passed with `--config` (electron-builder doesn't look for `.mjs` itself). macOS dmg and zip for Apple silicon and Intel, Windows NSIS x64 (one click, per user), Linux AppImage and deb x64; all build from a Mac, since SQLite ships ready binaries for every system. A system's own `files` replaces the shared list, so each repeats it whole; `afterPack` (`scripts/lib/package-contents.mjs`) stops the build if the archive holds anything but `out/`, `package.json` and `node_modules`, or another system's SQLite binary.
  - Signing is optional and driven by secrets (macOS Developer ID and notarization with an App Store Connect key; Windows Azure Trusted Signing), listed in `.github/workflows/release.yml` and the README. Never set `CSC_IDENTITY_AUTO_DISCOVERY=false`: it turns off `CSC_LINK` signing too. Without a certificate, Mac builds get a local signature only.
  - Updates (`services/update-service.ts`): electron-updater against the GitHub Releases of `carlosmorales125/GetHiredWithAlex` (`src/shared/updates.ts`, and `RELEASES` in the builder config). On start and once a day, unless Settings → Updates turns it off; "Check for updates" works either way. Only installed copies check. Alex downloads only what a check found, installs on restart or quit, and shows a note on every screen. It installs itself on Windows and from an AppImage; on macOS only in a Developer ID build (`alexMacSigned` in the packaged `package.json`), because Squirrel accepts only an update signed like the running app; macOS without one and the deb open the download page. E2E tests stand in with `ALEX_FAKE_UPDATE` (ignored in packaged apps); `ALEX_TEST_UPDATE_URL` at build time points a test build at a server on 127.0.0.1.
  - electron-updater sends a random id kept in `<userData>/.updaterId` with every request; Alex overrides it with one shared all-zero id (`SHARED_STAGING_ID`), so GitHub can't follow a copy. "Delete all data" deletes `.updaterId` too. An AppImage uses `AppImageUpdater` explicitly, because electron-updater would read the `package-type` file the deb build leaves beside it.
  - Release: push a tag `v<version>` matching `package.json`; the Release workflow checks, builds on the three systems, uploads to a draft release with `SHA256SUMS.txt`; publishing the draft is by hand. It has never run (no GitHub repo yet).
  - Checked on macOS arm64: all five installers build; both Mac apps start (Intel through Rosetta) and encrypt their data; an unsigned 0.1.0 finds 0.1.1 on a stand-in server and offers the download page; a copy marked signed downloads and checks it, and macOS refuses it for lack of a real signature, as expected.
  - Not checked (no machines or certificates here): installing and starting on clean Windows 11 and Ubuntu, Playwright MCP from the packaged app there, and an update installing itself (Windows, AppImage, or a Developer ID Mac build).
- Done: M8 (translations and accessibility audit)
  - Built: all 18 languages, translated by Claude with `scripts/i18n/glossary.json` and per-key context (`pnpm i18n:context`), then translated back blind by a second model and scored; texts whose meaning moved were translated again. `scripts/i18n/sources.json` records the English each translation came from. `pnpm i18n:check` is strict: a missing text or language is an error; it also checks glossary terms, kept names, the Portuguese and Arabic varieties, and warns about long texts and out-of-date translations.
  - `pnpm i18n:translate` translates new or changed English texts with OpenRouter (`OPENROUTER_API_KEY`) or a local server (`--base-url`), checks them in code, translates back and retries drifted ones; it shows the cost and asks first. Without a key, Claude translates by hand the same way, then `pnpm i18n:translate --record`.
  - Settings → Language and About: "Report a translation problem" opens the user's email app (`mailto:`, nothing sent by Alex).
  - Draft checks (`companyClaims`) and truth checks work in every language: number words count as numbers; in scripts without capitals every Latin-letter word must be in the sources; documents not written in the script of the language asked for are sent back (`guards/script.ts`) and shown after three tries. Requests name the language ("Japanese (ja)"). Languages in Latin letters aren't checked for language: a small model can leave a Spanish resume's summary in English.
  - Audits: axe on every screen and first-setup step in light, dark, high contrast and forced colors, left to right, Arabic and pseudo right to left (`a11y.spec.ts`); layout in every language at 100% and 200% text in the smallest window (`languages.spec.ts`); keyboard only from the first setup to the review before sending (`keyboard.spec.ts`); reduced motion (`motion.spec.ts`). Wide tables scroll in a focusable region (`components/scroll-x.tsx`).
  - Translator rulings: gendered verb agreement with Alex follows the word for "app" (pronouns never); US equal-opportunity texts may say "(US categories)"; examples such as the salary currency may use a local one.
  - Checked with `qwen3:4b`: Spanish and Japanese documents.
  - Still to check by hand: screen readers with `docs/accessibility-checklist.md` (VoiceOver, NVDA, Orca), and a few screens read by someone who knows the language.
- Done: M7 (job queue and application tracker)
  - Built: one queue (`services/queue-service.ts`) that decides what the worker runs next: answers first, then resume imports and letter styles, then jobs in their order; work the user starts goes next in line. It lives in main, not in the worker as the plan said, because main owns the database and the list of runs and outlives a worker crash. The worker still runs one graph at a time. Queue items are jobs (`jobs.queue_position`, `batch`: read, documents or fill); what each job does next comes from its job, application and runs, never a stored queue state.
  - The Jobs screen shows the queue: what Alex works on, the jobs waiting for the user (oldest first, announced), and those up next with Move up, Move down and Take out. Pause cancels the running queue run; it goes on from its checkpoint. Stop takes a job out of the queue; Continue puts it next. Limits: rate limits and service errors back off 1, 2, 4… minutes (at most 30), the daily free limit waits until midnight UTC, setup problems (no model, key, credits, offline) wait for a model setting change or Resume; any other failure parks only that job. Same company and title as another job parks as a duplicate. With `queue_on_start: 'ask'` a restart starts paused.
  - Notifications only when the window isn't in front, naming the company only (`notifications` namespace, read by main); the badge counts jobs waiting for the user (macOS and Linux; Windows shows a dot, M9); the computer stays awake only while a run works. Settings → Queue: cap (default 25, at most 50), on start, and the tray (Windows and Linux).
  - History: every application with status, dates and cost (reading the posting, documents, browser agent, from `llm_usage`), filter, search, week and month totals, and CSV export (UTF-8 with BOM, every text cell quoted, formula starts made safe). Statuses after sending: interviewing, offer, turned down. Each application has notes (never sent to a model) and the last fill log (labels, sources and results, never values).
  - The apply choice offers up to three cheaper OpenRouter models with tool use when a paid one fills forms, from live prices.
  - E2E tests add jobs to read only (`ALEX_QUEUE_BATCH=read`, ignored in packaged apps) unless a test chooses more.
  - Still to check by hand: open an exported CSV in Excel and Numbers; notifications and the badge; VoiceOver on the queue; the tray on Windows and Linux.
- Done: M6 (browser agent, optional)
  - Built: the `apply` graph (a separate run with the application's id, started by Apply once the files are written): applying by hand, or "Fill it for me" with Playwright MCP (`mcp/`), Chrome or Edge as installed or a one-time Chromium download after consent. Code fills every field it can from Your details and saved answers (`fill/plan-page.ts`); models only draft open questions (reviewed before typing) and pick the way on when code can't tell. Questions: a missing answer ("Use and save" keeps it in Your details or saved answers), drafts, sign-in and CAPTCHA takeover, cost limit, and the review of every value with its source. Checked on macOS arm64 with `qwen3:4b` on the mock job site and in the packaged app.
  - The submit blocker (`guards/submit.ts`, 18 languages) runs on every click, choice and upload, and again on the element as it is right before a click. Only nine MCP tools are allowed, typing never presses Enter, and `browser_evaluate` runs only Alex's own fixed reader. The agent goes only to the job's site, known application sites and sign-in pages; its browser goes through the guard proxy, which connects directly: on a network that only works through its own proxy, the agent can't reach job sites yet (the worker can't read Electron's proxy settings).
  - MCP starts in Alex's documents folder, so it can upload only from there; the guard allows only the application's own files. Its environment holds only listed system variables.
  - After a restart or a browser crash the graph opens the page again and fills what it lost. Each browser start has its own session id.
  - "Use and save" keeps an answer as the user's own question, except demographic answers, pay and work permits (`mayKeep`), which belong in their own part of Your details. Drafts never get a kept answer to a field Alex knows, such as Email or Gender.
  - Once a run filled anything, apply words mean sending on every page. Back buttons never lead on. The minutes limit counts only time Alex works, not time it waits for the user.
  - With "Always fill it for me", the agent starts unasked only when filling sends nothing off this computer or the notice was read (`shared/provider-notice.ts`, used by the interface and main).
  - Drafts follow prompt v4. A small model still says what the company aims for and puts facts under the wrong employer; code marks the first (`companyClaims`, every language), the user reviews every draft.
  - Still to check by hand: "Fill it for me" on a real Greenhouse and a real Lever posting with your own Chrome, and the Chromium download on a computer without Chrome or Edge.
- Done: M5 (personal data and answer bank)
  - Built: encryption of `alex.db` and `checkpoints.db` (key from `SecretsService`, plain files encrypted in place on first start), the Your details screen (10 categories, import from a resume with per-item confirmation, saved answers, an onboarding step), document headers from Your details, the provider notice (onboarding, Settings, before the first cloud Prepare documents), form-field answers in code (`fill/field-labels.ts`, `fill/resolve.ts`), the fill guard (`guards/fill.ts`), and the `draft_answer` graph with "Draft with Alex". Checked on macOS arm64 with `qwen3:4b` and in the packaged app.
  - Values in Your details reach models only as placeholders (`personal/known.ts`, `hideForModel`), which hides the whole request and restores only what was hidden. Demographic answers, pay, work permits and supervisors never go into a draft request at all.
  - Without a safe keychain (Linux without a keyring) the data stays plain and Your details says so. A keychain that can't be read never leads to a new key over old data.
  - Moved to M6 and done there: the two E2E criteria on the mock form site, `checkFill` in `guard_action` with the form's company, and the provider notice before the first fill.
  - Drafts follow prompt v3: a small model made up whole stories for "Describe a mistake", so it now leaves a bracketed note for the user's own example. Notes aren't checked as claims.
  - If the database key is gone for good (secrets file deleted, keychain reset), Alex keeps the encrypted files closed and shows "Closed, because Alex can't read its key", with "Start over" (M10).
  - Still to check by hand: filling in Your details yourself, and reading the notice texts.
- Done: M4 (tailored resume and cover letter)
  - Built: "Prepare documents" on a job, the fit check (`fit_check` asks before any writing when a hard requirement is missing), the tailored resume and cover letter with plain-code truth checks and up to 2 retries, the review screen (edit, rewrite a part with a wish, switch resume, language or style, versions), PDF and Word export to `Documents/Alex/<company_title_id>/`, and cover letter styles learned from past letters (Settings → Cover letters and an optional setup step). Checked on macOS arm64 in the packaged app with `qwen3:4b`, from resume and letters to exported files.
  - The model only points to resume entries and rewrites text; code fills in employers, titles, schools and dates. Code decides fit and groups letters into styles; the model only judges what code can't measure.
  - Past letters are always redacted, whatever the provider (`guards/letter-samples.ts`), and a letter mostly in a script without capitals goes to no model, since its names can't be found. Truth checks find names by capitals; in scripts without capitals they check Latin-letter words and numbers instead (M8).
  - Exported files are written by main after approval, and again on start if Alex was closed before. Contact details come from the base resume until M5 brings personal data.
  - Still to check by hand: an exported DOCX in Word and LibreOffice, and the tone of a tailored resume.
- Done: M3 (job intake)
  - Built: the Jobs screen (links or pasted text), reading pages in a hidden window, public data of Greenhouse, Lever, Ashby and Workday, and the first nodes of the application graph (`ingest_job`, `extract_job`, `check_job`). Checked on macOS arm64 in the packaged app with five real public postings and `qwen3:4b`.
  - A job's `run_id` is the run that reads it. Preparing documents is a separate run of the same `application` graph, whose id is the `applications` row's id; services only touch finished runs whose id is their own.
- Done: M2 (base resume library)
  - Built: import of PDF, DOCX, TXT and MD, the resume library (Resumes screen and Settings), the form editor, and the first setup. Checked on macOS arm64 with stand-ins and with `qwen3:4b` on a real Ollama.
  - Small models such as `llama3.2` (3B) leave things out or fail on some resumes. Alex shows what is missing.
  - Contact details are found with rules (`harness/guards/private-details.ts`), which can miss some. Privacy texts must say "the details it finds", never promise all.
- Done: M1 (AI providers and settings)
  - Built: OpenRouter sign-in and keys, model list with live prices, a model per task, Ollama, LM Studio and custom servers, the agent harness with checkpoints, and the Settings sections that have something to set. "Try Alex" was removed in M4; the small `hello` graph stays only for harness tests.
  - Still to check by hand: writing with a free OpenRouter model, the real LM Studio app, VoiceOver and NVDA
- Done: M0 (scaffold), checked on macOS arm64 only
- Still open from M0: CI has never run (`.github/workflows/ci.yml` starts by hand only, to save Actions minutes), so Windows and Linux are untested; manual checks of Cmd+C/V, OS display scaling and multiple monitors
- Notes:
  - `better-sqlite3` is an alias for `better-sqlite3-multiple-ciphers` (see `pnpm-workspace.yaml`), ready for encryption in M5. It ships N-API binaries, so nothing is rebuilt for Electron. The override also covers `langgraph-checkpoint-sqlite`, which asks for v12 but works with v13, also in the packaged app.
  - TypeScript stays on 6.0 (typescript-eslint) and ESLint on 9 (eslint-plugin-jsx-a11y) until those plugins support newer versions.
  - Only languages with translation files are offered or auto-detected. E2E tests use a right-to-left pseudo-locale (`ALEX_PSEUDO_RTL=1`, ignored in packaged apps).
  - OpenRouter's `/credits` needs a management key, so a normal key can't read the account's credit balance. Settings shows what `/key` gives: spend, the key's own limit, and free requests left today.
  - Model requests go through `fetchOnlyFrom` in `harness/models.ts`, which refuses any other server. LangChain's own token counter downloads a file, so `tokens.ts` replaces it. Keep both when upgrading LangChain.
  - A local server's key is saved with its address and only sent there. That is why `settings:set` can't change `local_server`.
  - Promise privacy ("Private mode") only for models with `runs: 'this_computer'`. Ollama can pass requests on to its cloud.
  - `RUN_LIVE_TESTS=1 npx vitest run tests/live` runs the harness on a real Ollama model. E2E tests never use the real Ollama or OpenRouter.
  - Job pages are untrusted. `jobs/page-reader.ts` opens them in a session that is only in memory, and all their traffic goes through `jobs/guard-proxy.ts`, which refuses addresses on this computer and the local network. On a network with its own proxy that proxy is used instead, and only names that skip it are checked. App events go to the main window only, never to all windows.
  - Opening job links and the four job boards' data addresses is covered by "job sites the user opens" (rule 9), and must be in `legal/privacy.md`.
  - Anything a model reads out of a text is checked with `factsOf` (`guards/truth.ts`) before it is kept.
  - Screens with fields that save as the user types share `components/editing.tsx`.
  - Use the native `<dialog>` (`components/confirm-dialog.tsx`), not Radix dialogs, which inject styles the CSP blocks.
  - New color pairs go in `tests/unit/tokens.test.ts`. The theme follows `prefers-color-scheme`, which main sets through `nativeTheme`.
  - E2E tests skip the first setup (`ALEX_SKIP_ONBOARDING=1` in `tests/e2e/app.ts`). Use `violationsOn` and `showTheme` from `tests/e2e/layout.ts` for axe checks.
  - After deleting personal data, call `forgetDeleted()` (`alex.db`) or `forget()` (checkpoints), or it stays in the write-ahead log.
  - A callback given to `mutate()` doesn't run when its component is gone by then. Navigate before saving, not in `onSuccess`.
  - Run `pnpm build` before `pnpm test:e2e`; the tests use the built app. `app.close()` in those tests is replaced in `tests/e2e/app.ts`, because Playwright's own version can crash Electron on macOS.
  - Before documents are exported for real (M4): give each application its own folder, and refuse file names Windows reserves, such as `CON.pdf`.

## Commands
- `pnpm install`: install dependencies
- `pnpm dev`: run the app with hot reload
- `pnpm lint` / `pnpm typecheck` / `pnpm test`: run after every task
- `pnpm test:e2e`: Playwright E2E against the built app
- `pnpm i18n:check`: verify all 18 locale files have every key, valid ICU messages and glossary terms
- `pnpm i18n:translate --only-changed`: translate new or changed English texts (see M8 in Status)
- `pnpm test:graph`: harness graph tests with fake models
- `pnpm eval`: harness eval suite with real local models (`ALEX_EVAL_MODELS`, `ALEX_EVAL_RUNS`, `ALEX_EVAL_AGENT`, `ALEX_EVAL_PAIRS`, `ALEX_EVAL_OUT`); takes hours
- `pnpm db:generate`: create a Drizzle migration after changing `src/main/db/schema.ts`
- `pnpm build` then `pnpm package`: build installers for the current OS (`pnpm package --mac --win --linux` for all three, from a Mac)
- `pnpm icons`: draw every icon from `build/icon.svg`
- `pnpm site:dev` / `pnpm site:build`: run or build the marketing site
- `pnpm blog:translate <slug> --model <id>`: AI-translate an English blog post into the other 17 languages, with automated checks (OpenRouter key from `OPENROUTER_API_KEY`, or `--base-url` for a local server; shows the cost and asks first)
- `pnpm site:check`: site build, site i18n check, secrets scan, links, axe and alt-text checks, Lighthouse (`--no-lighthouse` to skip)

## Stack
Electron + electron-vite, TypeScript (strict), React, Tailwind, shadcn/ui (Radix), TanStack Query, i18next + react-i18next + i18next-icu, SQLite (better-sqlite3 + Drizzle), zod, LangGraph.js (`@langchain/langgraph`, `@langchain/langgraph-checkpoint-sqlite`, `@langchain/openai` pointed at `https://openrouter.ai/api/v1`, `@langchain/ollama` for local Ollama models), Astro for the site, `openai` SDK for simple calls, `@modelcontextprotocol/sdk`, `@playwright/mcp`, electron-builder, electron-updater, Vitest, Playwright.

## Layout
- **Process model:** the renderer (UI) talks only to main; main owns Electron-only APIs (safeStorage, windows, printToPDF, notifications, tray); the LangGraph harness, queue, model providers and Playwright MCP run in a `utilityProcess` harness worker, reached over a typed MessagePort. Never run long AI or browser work in main.
- `src/main/`: Node side. Services in `services/`, IPC handlers in `ipc/`, agent harness in `harness/` (state, graphs, nodes, guards, prompts, checkpointer) and Playwright MCP client in `mcp/`, both loaded by the worker entry in `src/worker/`, DB in `db/`, document templates in `templates/`.
- `src/preload/`: the only bridge; exposes `window.api` via contextBridge.
- `src/shared/`: zod schemas and the IPC contract, imported by both sides.
- `src/renderer/`: React UI. No Node APIs here.
- `src/renderer/src/locales/<code>/`: translations; English (`en`) is the source of truth.
- `src/renderer/src/styles/tokens.css`: the app's light, dark and high-contrast color tokens (the site has its own, see "Brand colors").
- `legal/`: User Agreement and Privacy Policy (Markdown with version front matter), the single source for both the app and the site. Never edit legal text in two places.
- `site/`: Astro marketing site for GetHiredWithAlex.com (downloads, FAQ, legal pages, blog). Same accessibility rules as the app. Blog posts: `site/src/content/blog/<code>/<slug>.md`, images in `site/src/assets/blog/<slug>/` (see "Writing blog posts").
- `tests/fixtures/`: sample resumes, saved job pages, and the mock ATS site for agent tests.

## Rules (must follow)
0. **Branding:** the app and its AI agent are both "Alex". Never give Alex gendered pronouns in any language, never translate the name, and never present Alex as human.
1. **The OpenRouter key never leaves the main process and the harness worker.** Main decrypts it and passes it to the worker over the private MessagePort; never send it to the renderer, log it, write it decrypted to disk, or type it into a web page. Store it only via `SecretsService` (Electron `safeStorage`). Do not use keytar.
2. **Every IPC channel is defined in `src/shared/ipc-contract.ts`** with zod input/output schemas and validated in the handler.
3. **Renderer security stays on:** `contextIsolation: true`, `sandbox: true`, `nodeIntegration: false`, strict CSP, deny `window.open`, guard navigation. Don't loosen these to make something work.
4. **The agent never submits an application.** The submit blocker in `src/main/harness/guards/` runs in the `guard_action` node, must stay in code (not only in prompts) and have tests in all 18 languages. The graph always goes through the `review_before_submit` interrupt; the person clicks Submit.
4b. **All AI work goes through the harness.** No LLM calls from services, IPC handlers or the renderer outside a graph node (except the key test and model list). Control flow lives in graph edges, not in prompts.
4c. **Node rules:** one responsibility per node; every side effect (LLM call, file write, browser action) in its own node; each `interrupt()` in its own node with nothing before it, because an interrupted node re-runs from the start on resume. Big data goes in files, with paths in state.
4d. **Every run is resumable:** compile graphs with the SQLite checkpointer and `thread_id` = application id. Add a graph test whenever you add a node or edge, including a resume-after-crash test for side-effect nodes.
4e. **LangSmith/LangChain tracing stays off** in the app (set the env vars to false at startup). Opt-in only for local development.
4f. **Alex never makes up form answers.** Every fill value needs a `source` (personal data, answer bank, calculation, user answer, or a reviewed open-ended draft); `guard_action` blocks anything else and asks the user, offering to save the answer to personal data. Never infer or guess EEO/demographic answers.
4g. **Personal values stay local.** The model sees placeholders (`{{phone.primary}}`), and real values are substituted only in `execute_action` and in local document rendering. Contact details, address, supervisor contacts and EEO answers are never sent to any model. Page snapshots go through redaction before reaching the model. Never store government ID numbers, date of birth, payment details or passwords.
4h. **Fresh context per application.** Each application is its own graph run and `thread_id`; build every model request from that application's state only. Never share chat history, memory or messages across applications; earlier work reaches a new application only through base resumes, personal data and the answer bank.
4i. **Marketing claims match the code.** If you change privacy behavior, update `site/` (Privacy by design page) and `legal/privacy.md` in the same change.
4j. **Check fit before tailoring.** `assess_fit` runs before any tailoring; an obvious mismatch (missing hard requirements such as a license or degree) must interrupt at `fit_check` and offer to add or pick another resume. Fit is judged only on the job's stated requirements, never on EEO or other personal characteristics.
4k. **One job at a time.** The queue worker runs a single application graph at a time; an interrupt parks the job as "Needs you" and the worker moves to the next. Never run two applications' model calls or browser fills concurrently.
4l. **Past cover letters are style references only.** Never take facts, company names or long passages from them; facts come from resumes and personal data. Redact names and contact details before sending samples to a cloud model.
5. **AI output must be truthful.** Tailoring may rephrase, reorder and emphasize, but never invent employers, titles, dates, degrees, skills or metrics. Keep the truthfulness checker passing and extend its tests when changing prompts.
6. **Prompts live in files** under `prompts/` folders, not inline strings.
7. **Validate all LLM JSON with zod** and retry once on failure before surfacing an error.
8a. **Provider-agnostic nodes:** harness nodes get their chat model from `harness/models.ts` by task; never import `ChatOpenAI`/`ChatOllama` or check the provider inside a node. Every AI feature must work with OpenRouter only, local only, or a mix, and the app must be fully usable without an OpenRouter key.
8. **Model IDs are settings**, one per task (`model_resume`, `model_cover_letter`, `model_apply`), never hard-coded outside `model-defaults.ts`. Defaults are free models chosen from the live OpenRouter model list. Prices always come from the live `/models` data, never from constants.
9. **No telemetry and no new network destinations** beyond OpenRouter, the local model server address the user configured, job sites the user opens, the update check, and the email sign-up Worker (only when the user opts in or removes their email; the only data sent is email, consent version, source and language). No login is ever required. No emails are sent for now. Never ship any secret or API key in the app or site. If a change adds any new data flow, update `legal/privacy.md` in the same change and bump its version.
10. **Logs are redacted:** no keys, no full resume text, no personal profile data.
11. Long operations stream progress and must be cancellable.
12. **No hard-coded UI text.** Every user-visible string, including aria-labels, alt text, tooltips, errors and window titles, goes through `t()` with a key in `locales/en/`. Write the English, then translate it into the other 17 languages (`pnpm i18n:translate --only-changed`, or by hand with the glossary and `--record`); run `pnpm i18n:check`. Never concatenate translated fragments; use ICU placeholders and plurals.
12b. **The site is multilingual too.** Every site page and UI string ships in all 18 languages (`site/src/i18n/`), blog posts live under `site/src/content/blog/<code>/`, and shared terms come from the common glossary. Both the app and site auto-detect the language and always offer a visible switcher.
13. **RTL-safe layout:** use logical CSS only (`ms-`/`me-`/`ps-`/`pe-`/`start-`/`end-`/`text-start`), never `ml-`/`mr-`/`pl-`/`pr-`/`left-`/`right-`/`text-left`/`text-right`. Mirror directional icons. Wrap user content in `dir="auto"`.
14. **Format with `Intl`**, never by hand (dates, numbers, currency, lists).
15. **Accessibility is part of done:** semantic elements, labeled inputs, visible focus, keyboard support, live-region announcements for async results, no color-only meaning, target size at least 24px. Each new screen needs an axe check in E2E that passes in light, dark and RTL.
16. **Sizes in `rem`**, never fixed `px` for text or containers that hold text, so the 100–200% font scale works. Colors come only from theme tokens; never hard-code hex values in components.
17. Unit tests mock the LLM and MCP. Real-model tests are opt-in (`RUN_LIVE_TESTS=1`) and never run in CI by default.

## Brand colors (marketing site)
The site (`site/`) has its own palette, "Robot C: royal blue + lavender", in `site/src/styles/tokens.css`, checked by `tests/unit/site-tokens.test.ts`. It comes from Alex's mascot: a friendly floating robot with a white body, a deep navy visor, cyan eyes and chest core, and royal blue ear pods. The old cobalt (`#2a3fb4`) and yellow highlighter (`#ffe45c`) look is retired on the site.

| Token | Light | Dark |
|---|---|---|
| --background | #f3f2f8 | #14132a |
| --card | #ffffff | #201f3d |
| --foreground | #1b1a3a | #f0eff9 |
| --muted-foreground | #52516c | #bdbbd6 |
| --border | #d9d7e6 | #3a385e |
| --input | #75738f | #8f8dae |
| --primary | #3346a8 | #b3bdff |
| --primary-hover | #27378a | #ccd3ff |
| --primary-foreground | #ffffff | #14132a |
| --accent | #24225e | #5fd6f2 |
| --accent-foreground | #ffffff | #14132a |
| --highlight | #e4e1f3 | #2e2b57 |
| --highlight-foreground | #1b1a3a | #f0eff9 |
| --success | #1f6b3e | #86d9a8 |
| --warning | #7a5200 | #f2c46b |
| --destructive | #b0182c | #ffb1b8 |
| --ring | #3346a8 | #b3bdff |
| --brand-tile | #3346a8 | #3346a8 |
| --mascot-cyan (logo and illustrations only, never text) | #2fbde6 | #5fd6f2 |

- `--accent` (with `--accent-foreground`) for small brand marks: highlighted words in headings, the numbered step circles, the current page's underline, note borders. `--primary` for buttons and links.
- `--warning`, not `--destructive`, for "Missing" items in the fit-check example, always with its icon and the visible "Missing:" label.
- High contrast keeps its own palettes (7:1 for text): light sets `--primary` and `--ring` to `#1f2a7a`, dark sets `--primary` to `#c9d0ff`; the rest is unchanged.
- No hard-coded colors in components; where a token can't be used (favicon, the theme-color meta tag: `#f3f2f8` light, `#14132a` dark), use these values.
- Logo and pictures: the header logo is Alex's head (`site/src/assets/brand/alex-logo.svg`, inlined by `Brand.astro`); the tab icon is a simpler head (`site/public/favicon.svg`), from which `pnpm icons` draws `apple-touch-icon.png` and `favicon-48.png`. Page pictures are in `site/src/assets/marketing/` (the home page's two, and one above the title of Download, FAQ, Privacy by design, Blog and Support); they are decorative (`alt=""`). The link preview card (`site/public/og.png`, 1200 × 630) is a picture of Alex drawn by hand, not by `pnpm icons`.
- Hyphens only for German and Russian (`:lang(de)`, `:lang(ru)`); every other language wraps between words.
- The desktop app's colors are separate and unchanged (`src/renderer/src/styles/tokens.css`, `tests/unit/tokens.test.ts`). The app icon (`build/icon.svg`) is Alex's head on a royal blue tile; the tray (Windows and Linux) uses the tab icon's simpler head.

## Writing blog posts
Blog posts for GetHiredWithAlex.com are usually written by Claude on request ("write a blog post about…"). Follow these steps every time.

**1. Write the English post first**
- Create `site/src/content/blog/en/<slug>.md`. The slug is short, lowercase, hyphenated and in English (for example `tailor-resume-without-lying`). Translations reuse the same slug under their language folder.
- Front matter (all fields required unless noted):
  ```yaml
  ---
  title: "Under 60 characters, clear and specific"
  description: "Under 155 characters; used for search results and social previews."
  date: 2027-01-15            # publish date, YYYY-MM-DD
  updated: 2027-01-20         # optional
  author: "Quanhex"           # or the named author Carlos gives
  tags: ["resumes", "privacy"] # 1–4 tags from the existing tag list; ask before adding a new tag
  translationKey: "tailor-resume-without-lying"  # same as the English slug
  translatedFrom: null        # null for English; set automatically for translations
  heroImage: "./hero.png"     # optional; image in site/src/assets/blog/<slug>/
  heroAlt: "Describe the image for screen-reader users"  # required if heroImage is set
  draft: false
  ---
  ```
- **Length and structure:** 800–1,500 words unless Carlos asks otherwise. Start with a short intro that states the reader's problem, then `##` sections (never `#` in the body; the title is the only H1), short paragraphs, and lists where they help. End with a brief takeaway and a call to action linking to `/download` (and `/privacy-by-design` when privacy is relevant).
- **Voice:** helpful, confident, plain language, like a knowledgeable friend. Written for job seekers of every background, not just developers. Refer to the app as "Alex" (no gendered pronouns), and don't oversell: Alex helps people apply; it doesn't guarantee jobs.
- **Honesty:** no made-up statistics, quotes, studies or customer stories. Any fact or number needs a reputable source linked inline. If you can't verify something, leave it out or ask Carlos.
- **Product claims must match the app** (rule 4i): only describe features that exist, and privacy claims must match `legal/privacy.md` and the Privacy by design page.
- **Accessibility:** descriptive link text (never "click here"), alt text for every image (empty `alt=""` only for decorative images), captions or transcripts for video, headings in order, no text inside images.
- **Links:** link to other posts and site pages with relative paths without a language prefix (`/download`); the site adds the reader's language automatically.
- **Images:** put them in `site/src/assets/blog/<slug>/`, use Astro's `<Image>` (or Markdown images, which Astro optimizes), and keep each under 300 KB. Only use images Quanhex has rights to (own screenshots, generated images, or properly licensed images with credit).

**2. Translate**
- Run `pnpm blog:translate <slug> --model <id>`. It creates the other 17 languages in `site/src/content/blog/<code>/<slug>.md` with AI, using the shared glossary, and runs the automated checks (front matter preserved, links and image paths intact, back-translation drift check, "Alex" untranslated). There is no human review step.
- Don't hand-edit translations. If something is wrong, fix the English and rerun the command, or fix the glossary.

**3. Check and finish**
- Run `pnpm site:check` (site build, `i18n:check` for the site, link checker, axe on the new post in LTR and RTL, image alt-text check).
- Commit the English post, its translations and images together in one commit: `blog: <title>`.
- Tell Carlos the post's URL path (`/blog/<slug>`) and summarize it in two or three lines.

## Workflow
- **Release notes:** every change a person using Alex would notice gets a plain-English line in `docs/release-notes/next.md` in the same change (the site's Changelog shows the GitHub release notes, which come from that file). Every new country gets its blog post (`alex-in-<country>`, a draft until its release), and each country post's "What's next" stays true.
- Work one milestone at a time, task by task. After each task run lint, typecheck and the relevant tests.
- Before using a library API or a `@playwright/mcp` flag, check the installed version's docs or `--help`; don't rely on memory.
- Keep cross-platform in mind: use `path.join`, `app.getPath`, no shell-specific commands, test file paths with spaces.
- Prefer small, focused commits with clear messages.
- When a milestone's acceptance criteria pass, update the Status section above.
