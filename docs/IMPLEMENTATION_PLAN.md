# Alex: Implementation Plan

> **Name and brand:** the app and its AI agent are both called **Alex**. The marketing site is **GetHiredWithAlex.com** ("Get Hired With Alex" is also the tagline). Technical identifiers use `alex` (repo `alex/`, database `alex.db`, appId `com.quanhex.alex`).
>
> This plan is meant to be fed to Claude Code and worked through one milestone at a time. Each milestone has tasks and acceptance criteria. Don't start a milestone until the previous one's acceptance criteria pass.

**Publisher:** **Quanhex LLC** (Roswell, Georgia, USA; https://www.quanhex.com). Contact for legal, privacy and support: **carlos@quanhex.com**. Use "Quanhex LLC" as the copyright holder, license holder, code-signing identity and the party in the User Agreement and Privacy Policy.

**Assumption:** the original brief said "a special tailored resume for that job" twice. This plan reads the second one as a **tailored cover letter**.

---

## 1. Product summary

A free, open-source desktop app for Windows, macOS and Linux that helps a job seeker apply to jobs with AI.

1. **Onboarding:** the user chooses how to run the AI: **OpenRouter** (one-click OAuth, or pastes an API key), **local models** on their own computer (Ollama, LM Studio or another OpenAI-compatible server, no account needed), or both. Then they import one or more **base resumes**.
2. **New application:** the user pastes a **job URL** or a **job description**.
3. **Tailoring:** the AI reads the job and the base resumes and writes a **tailored resume** and a **tailored cover letter**. The user reviews and edits both.
4. **Apply (optional):** after approving the documents, the user chooses **"Fill it for me"** or **"I'll apply myself"**. With the first, an AI agent drives a real browser through **Playwright MCP**, fills in the application, uploads the documents, and **stops before submitting** so the user can review and click Submit. With the second, the app opens the job page in the user's normal browser, keeps the documents one click away (open, copy text, show in folder), and the user marks the application as submitted. The browser agent can also be turned off entirely in Settings. The rest of the app must work fully without it.
5. **Tracking:** every application is saved locally with its documents, status and cost.

### Requirements that apply everywhere (built in from M0, not bolted on later)
- **Light mode, dark mode and "follow system".**
- **18 interface languages**, with right-to-left layout for Arabic, Egyptian Arabic and Urdu (section 9).
- **Accessibility:** WCAG 2.2 level AA, screen-reader friendly, fully usable by keyboard, adjustable font size, and fonts chosen for legibility.
- **One Settings screen** where the user changes theme, language and font size, adds or deletes resumes, and replaces or removes the OpenRouter key.

The AI runs either on the user's own OpenRouter account (BYOK, bring your own key; free models available) or on local models on their own computer at no cost. The app has no backend, no accounts and no telemetry. Everything stays on the user's machine.

### Non-goals for v1
- No cloud sync, no hosted service, no mobile app.
- No mass auto-apply. Users can queue several jobs, but Alex works on one at a time and the human stays in the loop for every application. This keeps quality high and avoids breaking job-site terms of service.
- No CAPTCHA solving. The agent pauses and hands control to the user.

---

## 2. Recommended stack

| Concern | Choice | Why |
|---|---|---|
| Desktop shell | **Electron** (latest stable) | Same Chromium everywhere; Node in the main process can spawn Playwright MCP directly; mature packaging and auto-update. Tauri is lighter but would need a Node sidecar for Playwright MCP anyway. |
| Build tooling | **electron-vite** + **TypeScript** (strict) | Fast HMR for main, preload and renderer. |
| UI | **React** + **Tailwind CSS** + **shadcn/ui** | Fast to build, accessible components. |
| State / data fetching (renderer) | **TanStack Query** over a typed IPC bridge | Clean async state; no Redux. |
| Local database | **SQLite** via **better-sqlite3** + **Drizzle ORM** (migrations) | Single file, fast, queryable history. Rebuilt for Electron by electron-builder. |
| Validation | **zod** | Shared schemas for IPC, LLM JSON output and DB rows. |
| LLM API | **OpenRouter** (OpenAI-compatible) via `ChatOpenAI` in the harness, and the `openai` SDK for simple non-graph calls (key test, model list) | Chat, tool calling, structured outputs, usage and cost. |
| Local models | **Ollama** via `@langchain/ollama` (`ChatOllama`); **LM Studio** and other OpenAI-compatible servers via `ChatOpenAI` with a local `baseURL` | Private, no account, no per-use cost. See "AI providers" in section 5. |
| Agent harness | **LangGraph.js** (`@langchain/langgraph`) + `@langchain/langgraph-checkpoint-sqlite` + `@langchain/openai` (pointed at OpenRouter) | Explicit state graph, durable checkpoints, human-in-the-loop interrupts and retry policies, all in TypeScript inside the app. See section 6. |
| MCP client | `@modelcontextprotocol/sdk` (stdio transport), or `@langchain/mcp-adapters` | Talks to Playwright MCP and exposes its tools to the harness. |
| Browser automation | `@playwright/mcp` (bundled as a dependency) | The agent's browser tools. |
| Resume import | `pdf-parse` / `unpdf` for PDF, `mammoth` for DOCX, plain text and Markdown | Extract text, then the LLM structures it. |
| Document export | HTML templates → PDF via Electron `webContents.printToPDF`; DOCX via the `docx` npm package | Most ATS systems accept both. |
| Secrets | Electron **`safeStorage`** | OS-backed encryption (Keychain, DPAPI, libsecret/kwallet). `keytar` is archived; don't use it. |
| Packaging | **electron-builder** | NSIS (Win), DMG + ZIP (mac, universal), AppImage + deb (Linux). |
| Auto-update | **electron-updater** with GitHub Releases | Free hosting. |
| Internationalization | **i18next** + **react-i18next** + **i18next-icu** (plurals), `Intl` for dates, numbers and currency | Mature, loads one language at a time, and ICU handles the plural rules of all 18 languages. |
| Theming | CSS variables for color tokens + Tailwind `dark:` variant; Electron `nativeTheme` for "follow system" | One token set, two palettes, both checked for contrast. |
| Fonts (bundled, offline) | **Atkinson Hyperlegible Next** for Latin-script languages, **Noto Sans** families for the other scripts | Section 9 lists them per language. All use the SIL Open Font License, so a free app can ship them. |
| Accessible components | shadcn/ui is built on **Radix UI** primitives | Correct roles, focus handling and keyboard behavior out of the box. |
| Accessibility testing | **@axe-core/playwright** in E2E, **eslint-plugin-jsx-a11y**, manual NVDA, VoiceOver and Orca passes | Automated tools catch only part of the problems; screen-reader passes cover the rest. |
| Tests | **Vitest** (unit), **Playwright** (`_electron`) for E2E | |
| Lint / format | ESLint (typescript-eslint) + Prettier | |
| CI | GitHub Actions matrix (windows-latest, macos-latest, ubuntu-latest) | |
| Package manager | **pnpm** | |

---

## 3. Architecture

```
┌──────────────────────────── Electron app ─────────────────────────────┐
│ Renderer (React, sandboxed, no Node)                                  │
│   Onboarding · Add jobs · Queue · Review/Edit · Apply · History ·     │
│   Settings                                                            │
│            │  window.api.*  (typed, zod-validated IPC)                │
│ Preload (contextBridge, exposes a narrow API only)                    │
│            │                                                          │
│ Main process (Node): windows, menus, tray, IPC, Electron-only APIs    │
│   ├─ SecretsService    safeStorage (keys only ever decrypted here)    │
│   ├─ ExportService     printToPDF (needs a BrowserWindow), DOCX       │
│   ├─ SystemService     notifications, powerSaveBlocker, openExternal  │
│   ├─ Settings / CRUD   resumes, personal data, cover letters, history │
│   └─ WorkerHost        starts, watches and restarts the worker        │
│            │  MessagePort (typed, zod-validated)                      │
│ Harness worker (Electron utilityProcess, Node)                        │
│   ├─ Queue worker      one application graph at a time                │
│   ├─ Harness (LangGraph.js) graphs, checkpoints (SqliteSaver),        │
│   │                    interrupts, guards, redaction                  │
│   ├─ Model providers   OpenRouter, Ollama, LM Studio, custom          │
│   └─ McpClient ──stdio──► @playwright/mcp (child process)             │
│                                └─► Chrome / Chromium (headed)         │
│ Data: alex.db (encrypted SQLite, WAL) shared by main + worker;        │
│       checkpoints.db owned by the worker                              │
└───────────────────────────────────────────────────────────────────────┘
          │ HTTPS (only for cloud providers)          │ localhost
          ▼                                           ▼
     openrouter.ai                               Ollama / LM Studio
```

### Why a separate harness worker
AI runs, the queue and browser automation are long-running and CPU-heavy. Running them in Electron's main process would freeze menus, window dragging and every IPC reply while a job is processing. So they run in a **`utilityProcess`** (a separate Node process that Electron manages):
- **The UI never stutters**, even during a long queue.
- **Crash isolation:** if the worker crashes (for example a bad native call or out-of-memory with a local model), the main process restarts it and the queue resumes from checkpoints. The window stays up.
- **What stays in main:** anything that needs Electron-only APIs: `safeStorage`, `BrowserWindow` (`printToPDF` for exports), notifications, tray, `powerSaveBlocker`, `shell.openExternal`, dialogs. The worker asks main for these over the MessagePort (for example "export this HTML to PDF", "notify: Alex has a question").
- **Secrets:** main decrypts the OpenRouter key and the database key and sends them to the worker over the private MessagePort at startup (and again if they change). They're held in memory only, never written, logged or sent to the renderer.
- **Database:** both processes open `alex.db` in WAL mode with a busy timeout, and only the worker writes `checkpoints.db`. Keep write transactions short. The renderer talks only to main; main forwards harness commands (start, resume with an answer, cancel, queue changes) to the worker and relays progress events back.
- Playwright MCP is spawned from the worker (`process.execPath` with `ELECTRON_RUN_AS_NODE=1`, as before).

### Key rules
- **The API key never reaches the renderer.** The renderer asks the main process to do LLM work; only the main process reads the key.
- `contextIsolation: true`, `sandbox: true`, `nodeIntegration: false`, a strict CSP, and no remote content in app windows.
- Every IPC channel has a zod schema for input and output.
- All long-running work (generation, agent runs) streams progress events to the renderer and can be cancelled.

### Suggested repo layout
```
alex/
  CLAUDE.md
  package.json
  electron.vite.config.ts
  electron-builder.config.mjs   # installers and optional signing (passed with --config)
  drizzle.config.ts
  src/
    main/
      index.ts                 # app lifecycle, windows
      ipc/                     # one file per domain; registers handlers
      services/                # secrets, llm, resume, job, tailor, export, profile, agent
      harness/                 # LangGraph.js agent harness (runs inside the worker process)
        state.ts               # Annotation.Root state + zod schemas
        graphs/                # application.ts, fill.ts, import-resume.ts
        nodes/                 # one file per node
        guards/                # submit blocker, domain allowlist, secrets, budgets (pure code)
        checkpointer.ts        # SqliteSaver setup + pruning
        models.ts              # model factory: OpenRouter, Ollama, LM Studio, custom
        providers/             # provider adapters: discovery, capability probe, health check
        prompts/               # versioned prompt files
      mcp/                     # mcp-client.ts (spawns @playwright/mcp)
      db/                      # schema.ts, migrations/, index.ts
      templates/               # resume + cover letter HTML templates
    worker/
      index.ts                 # utilityProcess entry: MessagePort protocol, queue worker, runs harness/ and mcp/
    preload/
      index.ts                 # contextBridge API
    shared/
      schemas/                 # zod schemas shared by main + renderer
      ipc-contract.ts          # channel names + types
    renderer/
      src/
        routes/                # onboarding, resumes, applications, apply, history, settings
        components/
        lib/
        i18n/                  # i18next setup, language list, RTL helper
        locales/<code>/*.json  # one folder per language, one JSON file per screen
        styles/                # tokens.css (light, dark, high contrast), fonts.css
        assets/fonts/          # bundled OFL font files
  scripts/
    i18n-check.ts              # fails CI on missing, extra or invalid translation keys
    i18n-translate.ts          # developer tool: AI-drafted translations from English
  tests/
    unit/
    e2e/
    fixtures/                  # sample resumes, saved job pages, a local mock job form
  legal/                       # terms.md, privacy.md (shared by app and site)
  site/                        # Astro marketing site
  .github/workflows/
```

---

## 4. Data model (SQLite)

All app data lives under Electron's `app.getPath('userData')`:
`alex.db`, `files/` (imported originals and generated PDFs/DOCX), `browser-profile/` (persistent Playwright profile), `secrets.bin` (encrypted key), `checkpoints.db` (harness checkpoints).

| Table | Key columns |
|---|---|
| `settings` | `key`, `value_json`. Keys include `ui_language`, `theme` (`system` / `light` / `dark`), `high_contrast`, `font_scale` (100–200%), `font_family` (`hyperlegible` / `system` / `dyslexia`), `line_spacing`, `reduce_motion`, `document_language` (`match_job` or a language code), `browser_agent` (`ask` (default) / `always` / `off`), `model_resume`, `model_cover_letter`, `model_apply` (each `{ provider, model }`), `providers` (OpenRouter on/off; local server type, URL, context length per task) |
| `base_resumes` | `id`, `name`, `source_file_path`, `raw_text`, `structured_json`, `is_default`, `created_at`, `updated_at` |
| Personal data tables | `person`, `emails`, `phones`, `addresses`, `links`, `employment`, `education`, `certifications`, `skills`, `work_authorization`, `preferences`, `screening_answers`, `open_ended_answers`, `eeo`, `custom_fields` (see section 8) |
| `answer_bank` | `id`, `question_normalized`, `answer`, `source` (`user` / `ai_approved`), `company` (optional scope), `times_used`, `updated_at` |
| `jobs` | `id`, `url`, `page_json` (text of the posting and what the page says about it), `structured_json`, `problem`, `run_id`, `created_at`, `updated_at` |
| `applications` | `id`, `job_id`, `queue_position` (null when not queued), `queue_state` (`queued` / `running` / `needs_you` / `paused` / `done`), `waiting_for` (interrupt name), `batch_mode` (`documents_only` / `prepare_and_fill` / `follow_setting`), `base_resume_ids_json`, `apply_mode` (`agent` / `manual`, null until chosen), `status` (`draft`, `not_a_match`, `documents_ready`, `filling`, `awaiting_review`, `submitted`, `failed`, `abandoned`), `notes`, `created_at`, `submitted_at` |
| `cover_letter_samples` | `id`, `name`, `source_file_path`, `raw_text`, `style_id`, `created_at` |
| `cover_letter_styles` | `id`, `name`, `style_profile_json`, `layout_template_json`, `is_default`, `created_at`, `updated_at` |
| `documents` | `id`, `application_id`, `kind` (`resume` / `cover_letter`), `content_json`, `html`, `pdf_path`, `docx_path`, `version`, `created_at` |
| `agent_runs` | `id`, `application_id`, `thread_id` (harness checkpoint thread), `graph` (`application` / `fill` / `import_resume`), `status` (`running`, `interrupted`, `completed`, `failed`, `cancelled`), `current_node`, `prompt_versions_json`, `model_ids_json`, `log_json` (nodes, tool calls, screenshot paths), `started_at`, `ended_at` |
| `llm_usage` | `id`, `application_id` (nullable), `purpose`, `provider` (`openrouter` / `ollama` / `lmstudio` / `custom`), `model`, `prompt_tokens`, `completion_tokens`, `cost_usd` (0 for local), `duration_ms`, `created_at` |

### Structured resume JSON (zod)
Use a JSON Resume–style schema so it is easy to render and diff:
`basics` (name, label, email, phone, location, links, summary), `work[]` (company, position, start, end, location, highlights[]), `education[]`, `skills[]` (name, keywords[]), `projects[]`, `certifications[]`, `awards[]`, `languages[]`.

---

## 5. AI design

### AI providers: OpenRouter or local models
The app supports two kinds of provider, and the user can use either or both:
- **OpenRouter** (cloud): easiest to set up, many models, free models available, needs an account and key.
- **Local models**: an AI model server running on the user's own computer. Nothing leaves the machine, there's no account, and it costs nothing per use. It needs a reasonably powerful computer.

**Supported local servers** (all expose an OpenAI-compatible API, so one code path covers most of them):
| Server | Default address | Notes |
|---|---|---|
| **Ollama** | `http://localhost:11434` | Most popular. Use its native API through `ChatOllama` (`@langchain/ollama`), which lets the app set the context length (`num_ctx`), JSON-schema output and tools. `/api/tags` lists installed models, `/api/show` reports capabilities (tools, vision) and max context, `/api/pull` downloads models with progress. |
| **LM Studio** | `http://localhost:1234/v1` | OpenAI-compatible. Use `ChatOpenAI` with this `baseURL`. Supports structured output and tools on capable models. |
| **Custom** (llama.cpp server, Jan, LocalAI, vLLM, etc.) | user enters a URL | OpenAI-compatible via `ChatOpenAI`. Optional API key, stored with `safeStorage`. |

Verify each server's current endpoints and features when building; they change often.

**Per-task choice across providers.** Each task's model setting stores `{ provider, model }`. The pickers for **Resume creation**, **Cover letter creation** and **Job applying** list OpenRouter and local models together, grouped and badged ("Local · free · private" / "OpenRouter · $0.002 per use" / "OpenRouter · free"). A common setup is local models for writing and an OpenRouter model for job applying, or all local for maximum privacy.

**Capabilities and limits of local models (the app must handle these):**
- **Capability detection:** read Ollama's `/api/show` capabilities and context size; for other servers, run a quick probe (one tiny structured-output call and one tool call) when a model is first selected and cache the result. Models that fail a needed capability are hidden from that task's picker, or shown as "untested" with a warning.
- **Context length:** Ollama's default context depends on the machine's GPU memory and can be as small as 4,000 tokens, which is too small for a resume plus a job description, and far too small for browser-agent page snapshots. Set `num_ctx` per task for Ollama (for example 16k for writing, 32k–64k for applying), count prompt tokens before sending, and warn when the model or machine can't fit the task. For LM Studio and custom servers, read the loaded model's context size where available and tell the user how to raise it.
- **Structured output fallback:** if a local model doesn't support JSON-schema output or tools, fall back to JSON mode plus zod validation plus a repair retry. The harness nodes don't change; the model factory handles it.
- **Speed:** local generation can be slow, especially on CPU. Use longer timeouts for local providers, stream progress, show "Loading model…" during the first call, and keep the model loaded between steps of one run (Ollama `keep_alive`).
- **Browser agent quality:** job applying needs reliable tool calling and a large context. Small local models often struggle. The picker warns about this, the eval suite measures it, and the default recommendation for job applying stays an OpenRouter model unless the user's local model passes the probe.

**Cost display for local models:** show "Free · runs on your computer" instead of a price; cost is recorded as $0 and the estimate shows expected time instead of dollars (based on the user's past runs). Free-tier request limits don't apply. The "cheaper option" hint can suggest an installed local model.

**Privacy and security:**
- Local providers default to `localhost` only. If the user enters a non-local address, warn that resume data will be sent to that machine, and require HTTPS for anything outside the local network.
- With all three tasks on local models, the app makes no AI calls to the internet at all. Say so in the UI ("Private mode: nothing leaves your computer") and in the Privacy Policy.

**Recommended local models:** keep a small list in `src/main/harness/model-defaults.ts` with minimum RAM/VRAM per model and which tasks it suits, updated each release after running the eval suite. Show only models that fit the user's machine (read total memory with `os.totalmem()` and GPU info from `app.getGPUInfo()` where available).

### Models
- Settings has a model picker filled from `GET https://openrouter.ai/api/v1/models`, filtered to models that support `tools` and `response_format` / structured outputs.
- **One default model per task**, each set separately in Settings → AI models:
  - **Resume creation** (`model_resume`): tailoring the resume. Also used for the supporting steps (resume import, job extraction, the optional truth "claims" check, drafting form answers).
  - **Cover letter creation** (`model_cover_letter`).
  - **Job applying** (`model_apply`): the browser agent. Only models that support tool calling are offered.
  - Each picker only lists models with the capabilities that task needs (structured outputs; tool calling for applying; enough context length), and the user can still change the model for a single application.
- **Defaults are free models.** Out of the box all three tasks use free OpenRouter models, so a new user can try the app without buying credits. If the user set up only local models, each task defaults to the best installed local model that passes that task's capability check; if they set up both, writing tasks default to local and job applying to a free OpenRouter model.
  - On first run, and when a default stops working, the app picks the free models from the **live** model list: `:free` variants that support the needed capabilities, ranked by a small preference list kept in `src/main/harness/model-defaults.ts` (updated with each release), falling back to the top free model by context length.
  - `openrouter/free` (OpenRouter's free router, which picks a random capable free model per request) is the last-resort fallback only, because a different model on each call works against consistent results.
  - **Free-tier limits must be visible.** OpenRouter limits free models to 20 requests per minute, and to 50 requests per day for accounts that have bought less than 10 credits (1,000 per day after that). Writing a resume and cover letter takes only a few requests, but one browser-agent run can take 30–80, so with free models and no purchased credits the agent may hit the daily limit partway through. Show this on the `choose_apply_mode` screen, handle 429 by pausing with a clear message (not by retrying forever), and suggest the cheapest paid model as an alternative.
  - **Privacy note for free models:** some free providers may log or train on prompts, and prompts contain the user's resume. Say so in onboarding and in the model picker, link to OpenRouter's privacy settings, and handle the "no endpoints match your data policy" error with an explanation. Verify the current OpenRouter behavior when building M1.
- **Live data, not hard-coded prices.** Fetch `GET /api/v1/models` at startup and whenever a picker or cost estimate is shown (cache for up to an hour). It returns each model's live per-token prices, context length and supported parameters. Fetch the credit balance (`GET /api/v1/key`, `/api/v1/credits`) live in Settings and before agent runs.
- **Suggest cheaper models.** Each picker shows the estimated cost of that task for every model (live price × the user's typical token counts for the task, or a built-in typical count with no history), sorts by cost, and marks free models. When the selected model costs much more than a capable alternative, show a "Cheaper option" hint. The `choose_apply_mode` screen shows the same for the applying model.
- Show OpenRouter credit balance (`GET /api/v1/key` or `/credits`) in Settings and a per-application cost from response `usage`.
- **How cost is measured:** every OpenRouter response includes `usage.cost` (in USD, plus token counts and cached tokens) with no extra parameters. Record it per LLM call in `llm_usage`. LangChain's `ChatOpenAI` may not pass the `cost` field through; check `response_metadata` / `usage_metadata`, and if it is missing, look it up with `GET /api/v1/generation?id=<response id>` (returns `total_cost`). Estimates for future runs use the per-token prices from `GET /api/v1/models` multiplied by token counts from past runs.
- Send the `HTTP-Referer` and `X-Title` headers for attribution.

### Pipelines
Each pipeline below is a node (or small graph) in the harness (section 6), not a free-standing function.

1. **Resume structuring:** raw text → structured resume JSON (structured output + zod validate, retry once on failure).
2. **Job extraction:** page text or pasted text → `{ company, title, location, employment_type, responsibilities[], requirements_must[], requirements_nice[], keywords[], application_questions_seen[] }`.
3. **Tailored resume:** inputs are the selected base resumes (structured) plus the job JSON. Output is a structured resume JSON plus a short "what changed and why" list.
4. **Cover letter:** inputs are the tailored resume, the job JSON and the selected **style profile** (from the user's uploaded cover letters, or the default style). Output is `{ greeting, paragraphs[], closing }`, with length and structure following the style profile (default 250–400 words).
5. **Form answers:** for free-text questions on an application, draft an answer from the resume, profile and answer bank.

### Alex, the agent persona
- In the UI the AI is "Alex": "Alex is tailoring your resume…", "Alex has a question", "Alex filled the form. Review it and click Submit." Keep the voice friendly, brief and honest. Alex never claims to be human and never overstates results.
- **No gendered pronouns for Alex** in any language; write copy around the name ("Alex finished", not "he/she finished"). Translators get this as a glossary rule, and "Alex" is never translated.
- Alex's avatar is a simple, friendly mark (not a photo of a person), with alt text "Alex".
- Every screen still says plainly that Alex is an AI and that the user reviews everything before it is sent.

### Cover letter style matching
Users can optionally upload cover letters they've written before. Alex studies them and writes new cover letters the way the user does.

**What Alex learns (a "style profile")**
- **Writing style:** tone and formality, typical length and paragraph count, how they open (greeting and first line), how they structure the body (story-led, achievement-led, bullet points or not), how they close and sign off, sentence length, first-person voice, and phrases they like or avoid.
- **Layout:** for DOCX uploads, the font, size, margins, header block (name and contact layout), date and recipient-address placement and signature block are read directly from the file. For PDFs, Alex approximates them from the extracted layout. Exports use a template generated from this, built with the same accessible, ATS-safe rules as the built-in templates.
- The profile is stored as structured JSON (`style_profile` zod schema), shown to the user in plain language ("Formal, 3 short paragraphs, opens with why this company, signs off 'Best regards'"), and editable.

**More than one style**
- On upload, `analyze_letter_styles` groups the letters by style. If they clearly differ (for example a formal corporate style and a casual startup style), Alex shows each style with a short sample and asks the user to **name them and pick a default**.
- Settings option for applications: **use the default style**, **let Alex suggest the best style for each job** (based on the company and role, shown on the review screen), or **ask me each time** (adds a `choose_letter_style` interrupt before `write_cover_letter`).
- The user can always switch style on the review screen and regenerate.

**Rules**
- Uploaded letters are **style references only**. Facts in a new letter still come only from resumes and personal data, and the truth check applies as usual.
- No copying from old letters: a check blocks long passages copied verbatim and any company names, job titles or people from the old letters (so an Apple letter never says "Dear Google team").
- Letters are stored in the encrypted local database. With a cloud provider, the letter text is sent for style analysis once at upload, with names, contact details and addresses redacted first; only the style profile is used after that.
- With no uploaded letters, Alex uses a clear, professional default style, and the user can still adjust tone and length in Settings.

**Where it appears**
- **Onboarding (optional step):** after importing resumes, "Do you have cover letters you've written before? Alex can match your style." Upload or skip.
- **Settings → Cover letters:** upload, view, delete letters; see and edit style profiles; name styles; set the default; choose the per-application behavior above; adjust tone and length without samples.

### Interface language vs document language
These are separate settings. Someone can use the app in Hindi and still apply to a job posted in English. Documents default to **the job posting's language** (detected in pipeline 2), and the user can override that per application. Prompts always receive the target language explicitly.

### Truthfulness guardrails (put these in the system prompts and test them)
- Never invent employers, titles, dates, degrees, certifications, metrics or skills that are not in the base resumes or profile.
- Allowed: reorder, rephrase, emphasize, trim, merge bullets, and mirror the job's wording where it is truthful.
- After generation, run a deterministic check: every employer, title, school and date in the output must exist in the source resumes. Flag anything new in the UI.
- Missing must-have requirements are listed for the user in a "gaps" panel, never quietly added.

### Prompt files
Keep prompts as versioned files in `src/main/harness/prompts/` (for example `tailor_resume.v3.md`), not inline strings, so they can be reviewed, tested and recorded per run.

---

## 6. Agent harness (LangGraph.js)

Every AI workflow in the app runs inside a **harness**: an explicit state graph built with **LangGraph.js** (TypeScript, in a dedicated Electron `utilityProcess`, the "harness worker"; see section 3). The model decides *content* (wording, which field gets which answer); the graph decides *control flow* (what runs next, when to retry, when to stop and ask the person). This gives consistent results across runs and across models, lets a run survive a crash or restart, and puts human approval points in fixed places instead of relying on the model to remember them.

### Packages
- `@langchain/langgraph`: `StateGraph`, `Annotation`, `interrupt`, `Command`, `RetryPolicy`.
- `@langchain/langgraph-checkpoint-sqlite`: `SqliteSaver` for durable checkpoints (it uses better-sqlite3, which the app already ships).
- `@langchain/openai`: `ChatOpenAI` pointed at `https://openrouter.ai/api/v1` with the user's key, so any OpenRouter model works; also used for LM Studio and custom OpenAI-compatible local servers.
- `@langchain/ollama`: `ChatOllama` for Ollama (context length, JSON-schema output, tools).
- Nodes never know which provider they're using: `models.ts` returns a chat model for a task from the `{ provider, model }` setting, with per-provider timeouts, context settings and the structured-output fallback.
- `@langchain/mcp-adapters`: turns the Playwright MCP tools into LangChain tools (or wrap our own `McpClient` if the adapter doesn't fit the packaged setup).
- Check the current docs before each milestone; these packages move quickly. Python frameworks such as CrewAI are out of scope: the harness stays in TypeScript so it ships inside the app with no extra runtime.

### The application graph (`src/main/harness/graphs/application.ts`)
One graph per application. `thread_id` = the application's id.

```
START
  │
  ▼
ingest_job ──► extract_job ──► assess_fit
                                   │
                       ┌───────────┴─────────────────────────┐
                       │ strong or partial fit               │ obvious mismatch
                       │                                     ▼
                       │                  ⏸ fit_check  (interrupt: add or pick another resume /
                       │                                │      continue anyway / cancel)
                       │                                │ new resume added → back to assess_fit
                       ▼                                ▼ continue
                            select_resumes  (best-fitting resume preselected)
                                   │
                                   ▼
                            tailor_resume ◄──────────────┐
                                   │                     │ fix list (max 2 retries)
                                   ▼                     │
                          check_resume_truth ───fail─────┘
                                   │ pass (or retries used up → flagged)
                                   ▼
                  (⏸ choose_letter_style, only if "ask me each time")
                                   │
                                   ▼
                            write_cover_letter ◄─────────┐
                                   │                     │ fix list (max 2 retries)
                                   ▼                     │
                          check_letter_truth ───fail─────┘
                                   │
                                   ▼
                  ⏸ review_documents   (interrupt: person edits / approves / asks for changes)
                                   │ approve            └─ "regenerate X" → back to tailor_resume or write_cover_letter
                                   ▼
                          export_documents   (PDF + DOCX)
                                   │
                                   ▼
                  ⏸ choose_apply_mode  (interrupt: "Fill it for me" / "I'll apply myself";
                                   │    skipped and set to "myself" when the agent is turned off in Settings)
                     ┌─────────────┴──────────────┐
                     │ agent                      │ myself
                     ▼                            ▼
       ┌── fill_application (subgraph) ──┐   open_job_in_browser  (system browser via shell.openExternal)
       └─────────────┬───────────────────┘        │
                     ▼                            ▼
  ⏸ review_before_submit                     ⏸ await_manual_outcome  (interrupt: "I submitted it" / "Not now";
    (person checks the filled form and           │    can stay open for days, resumable from History)
     clicks Submit themselves)                    │
                     └─────────────┬──────────────┘
                                   ▼
                          record_outcome ──► END
```

### Fit check: is this job a match? (`assess_fit` and `fit_check`)
Before writing anything, Alex checks whether the user's resumes on file are a reasonable match for the job, so nobody spends time or tokens tailoring a software developer's resume for a doctor's job.
- **`assess_fit`** compares the job's requirements with every base resume and the user's personal data (section 8) in one structured call with the resume model, plus deterministic checks for **hard requirements** (required licenses, degrees, certifications, minimum years, legal work authorization). Output per resume: `fit` (`strong` / `partial` / `weak` / `mismatch`), a 0–100 score, matched must-haves, missing must-haves (hard requirements flagged), transferable skills, and a two-sentence plain-language explanation.
- **Strong or partial fit:** no interruption. The best-fitting resume (or combination) is preselected in `select_resumes`, and a small fit summary with missing must-haves appears on the review screen.
- **Obvious mismatch** (every resume is `mismatch`, or a hard requirement like a medical license is missing): the graph interrupts at **`fit_check`**. Alex says so kindly and directly, for example: "This role asks for a medical degree and a state medical license, and none of your resumes show them, so it's not a good match. Do you have another resume that fits this field better?" The options are:
  - **Add a resume** (import a supporting resume, which Alex re-assesses right away) or **pick a different saved resume** that may fit better and can be tailored.
  - **Continue anyway**: Alex tailors with what's there, truthfully. It won't add qualifications the user doesn't have, and it lists the gaps.
  - **Cancel this application**: the job is saved in History as "Not a match", so the user can come back to it.
- **`weak` fit** (not an obvious mismatch, but low overlap): no block, but a clear note before tailoring ("This is a stretch: you match 2 of 7 must-haves") with the same "add a resume" option.
- Alex never discourages someone based on anything other than the job's stated requirements, and never on personal data such as age, location or demographic answers (EEO data is never part of the fit check).
- Cost is small: one call per application, with resume summaries rather than full documents when there are many base resumes.

### The fill subgraph (`src/main/harness/graphs/fill.ts`)
```
open_page ──► snapshot_page ──► plan_step ──► guard_action ──► execute_action ──► verify_step
                    ▲                              │ blocked                         │
                    │                              ▼                                 │
                    │                   ⏸ ask_person / ⏸ takeover                    │
                    └────────────────────────────────────────────────────────────────┘
                                   (loop until plan_step says "form complete")
```
- **snapshot_page:** reads the accessibility snapshot from Playwright MCP (cheaper and more reliable than screenshots).
- **plan_step:** the job-applying model picks the next single action with structured output: `{ action: fill | select | check | upload | click | next_page | ask | takeover | done, target, value, source, reason }`. Values for personal fields are placeholders (`{{phone.primary}}`), and every fill needs a `source` (section 8).
- **guard_action (code only, no LLM):** the source check (no fill without a valid source; generated text only in open-ended fields), the submit blocker (multilingual word lists plus "primary button on the final step" rule), domain allowlist, secret-typing blocker, no password or account creation, and step, cost and time budgets. A blocked submit routes to `done`; anything else blocked routes to `ask_person`.
- **execute_action:** substitutes placeholders with real personal values locally, then calls exactly one Playwright MCP tool.
- **redact_snapshot** (inside `snapshot_page`): replaces known personal values in page snapshots with placeholders before the model sees them.
- **verify_step:** re-snapshots and checks that the field now holds the intended value; after 2 failed attempts on the same field it routes to `ask_person`.
- **ask_person / takeover:** `interrupt()` with the question or reason. The answer comes back through `Command({ resume })` with the user's choice: use and save to personal data (category suggested), use for this application only, or skip.
- Answers to free-text questions come from a separate `draft_answer` node (resume model, answer bank first) so the job-applying model never improvises long text.

### A fresh AI context for every application
Each job application runs in its **own clean context**. Nothing from one application's AI conversation carries into another.
- Every application is its own graph run with its own `thread_id` and checkpoint history. Nodes build each model request from scratch out of that application's state only; there is no shared chat history, memory store, or conversation object between applications, and no reuse of a previous application's messages.
- Information from earlier work reaches a new application **only** through the user's own stored data, fetched explicitly and just for what the step needs: base resumes, personal data and the answer bank. Other applications' tailored documents, job descriptions, answers and agent logs are never included.
- Inside one application, each node also starts a fresh request with only the inputs it needs (for example `write_cover_letter` gets the tailored resume and job summary, not the whole tailoring conversation). The fill subgraph keeps a short, compact step log instead of the full history, so the context stays small and focused.
- **Browser:** each "Fill it for me" run opens a new tab and closes it at the end. The browser profile (saved logins to job sites) persists so users don't sign in every time, but the AI never sees other tabs or earlier applications' pages.
- **Local models:** for Ollama, don't pass a previous request's `context`; each call is stateless. `keep_alive` only keeps the model loaded in memory, not the conversation.
- **Test:** run two applications back to back with different fixture jobs and assert that no request for the second contains any text unique to the first (company name, job title, generated answers).

### State (`src/main/harness/state.ts`)
Defined with `Annotation.Root` and zod-typed fields: `applicationId`, `jobInput`, `job`, `documentLanguage`, `baseResumeIds`, `fitAssessment`, `tailoredResume`, `resumeChanges`, `gaps`, `coverLetter`, `truthReport`, `retryCounts`, `reviewDecision`, `documentPaths`, `fillLog[]`, `pendingQuestion`, `budget` (steps, cost, started at), `promptVersions`, `modelIds`. Large blobs (page snapshots, PDFs) are stored as file paths, not in state, so checkpoints stay small.

### Checkpointing and resume
- `SqliteSaver` writes to `<userData>/checkpoints.db` (separate from `alex.db` so it can be cleared safely).
- After every node the state is saved. If the app quits or crashes, the History screen shows "Resume" for unfinished runs, which calls `graph.invoke(null, { configurable: { thread_id } })`.
- Answers to interrupts resume with `graph.invoke(new Command({ resume: answer }), config)`.
- **Resume rules** (LangGraph re-runs an interrupted node from its start):
  - Each interrupt lives in its own node with no side effects before the `interrupt()` call.
  - Every side effect (an LLM call, a file write, a browser action) is its own node, so finished work is not repeated.
  - Browser state can't be checkpointed. When the fill subgraph resumes after a restart, it reopens the page, re-snapshots, and uses `fillLog` plus `verify_step` to skip fields already filled.
- Old checkpoints are pruned when an application is submitted or deleted, and "Delete all data" removes the file.

### Consistency features
- **Schema-validated outputs:** every LLM node uses `withStructuredOutput(zodSchema)`. On a validation error the node retries once with the error message added; after that the run routes to a friendly error state instead of crashing.
- **Retry policies:** `RetryPolicy` on LLM and network nodes for 429, 5xx and timeouts, with backoff. 401 and 402 (bad key, no credits) are not retried; they interrupt with a clear message.
- **Truthfulness loop:** `check_resume_truth` and `check_letter_truth` are deterministic code (employers, titles, schools, dates, degrees, certifications must exist in the sources) plus an optional LLM "claims" check. A failure sends a concrete fix list back to the writer node, up to 2 times; if it still fails, the issues are flagged in the review screen.
- **Low temperature** for extraction, checking and planning nodes; moderate for writing. Pass `seed` where the model supports it.
- **Versioned prompts and models:** each run records `promptVersions` and `modelIds` in state and in `agent_runs`, so results can be compared and reproduced.
- **Budgets:** max steps, max cost per application (user setting) and wall-clock timeout are enforced in `guard_action` and on every LLM node.
- **Cancel:** an `AbortController` is passed into the graph's `signal`; cancelling leaves the checkpoint, so the run can be resumed or discarded.

### Job queue (several jobs, worked one at a time)
Users can add many jobs at once and let Alex work through them in the background.

**Adding jobs**
- The "Add jobs" screen accepts several URLs at once (one per line, or pasted as a list), and pasted job descriptions can be added one after another. Each becomes a queue item right away, and the user can keep adding while Alex works.
- Duplicate check: if a URL (or the same company and title) is already queued or was applied to, Alex says so and asks before adding it again.

**How the queue runs**
- **One job at a time.** A single queue worker in the harness worker process runs one application graph at a time. This keeps costs predictable, respects free-model rate limits, suits local models (one model in memory) and keeps each job in its own fresh context.
- **When Alex needs the user, the job parks and Alex moves on.** Any interrupt (`fit_check`, `review_documents`, `choose_apply_mode`, `ask_person`, `takeover`, `review_before_submit`, budget pauses) saves the checkpoint, marks the item **"Needs you"**, and the worker starts the next queued job.
- **When the user answers,** that job goes back in the queue **at the front**, so it continues as soon as the current step finishes. The user doesn't have to wait for the whole queue.
- **Browser agent in the queue:** fill runs are also one at a time. A job waiting at `review_before_submit` keeps its own browser tab open for the user while Alex works on the next job in a new tab. If a parked tab sits for a long time, the job site may time out the session; when the user returns, Alex re-checks the page and refills anything that was lost.
- **Default flow for queued jobs:** every job still stops at `review_documents` (Alex never sends documents the user hasn't seen), so in practice Alex prepares documents for all queued jobs and the user reviews them in a batch. Whether to auto-fill each one follows the "Browser agent" setting (ask, always, off). The user can also set this per batch when adding jobs ("Prepare documents only" / "Prepare and fill").
- **Pausing:** pause and resume the whole queue, reorder by drag and drop (keyboard accessible: move up and down buttons), and remove items. Queue limits on rate (OpenRouter 429 / free daily limit) or budget pause the queue with a clear message and resume automatically when the limit resets, or when the user changes the model.
- **App closed or restarted:** the queue and all checkpoints persist. On next launch Alex resumes the queue (setting: resume automatically, or ask). While the queue is running, closing the window can minimize Alex to the system tray (setting), and a power-save blocker keeps the computer awake only while a job is actively processing.
- **Soft cap:** the queue holds up to 25 jobs at a time (setting, max 50). Alex is for careful applications with a human in the loop, not mass auto-applying.

**Notifications**
- An OS notification and a badge count when a job needs the user ("Alex has a question about the Apple application") or when documents are ready to review. Notifications never include personal details.
- A **"Needs you" inbox** at the top of the Queue screen lists parked jobs with what each is waiting for, oldest first. Screen readers announce new items through a polite live region.

### Streaming to the UI
- Run graphs with `graph.stream(..., { streamMode: ["updates", "custom"] })` and forward node updates and custom progress events over IPC (`harness:progress`, `harness:interrupt`, `harness:done`, `harness:error`).
- The renderer shows a step list per node with names from the translation files, and screen readers get one announcement per finished node.

### Observability and privacy
- Each run's node history, tool calls, timings, tokens and cost are written to `agent_runs` and shown in the application's detail view.
- **LangSmith tracing is off.** Explicitly set `LANGCHAIN_TRACING_V2=false` / `LANGSMITH_TRACING=false` in the main process at startup so no data leaves the machine, even if a user has those variables set. Developers can opt in locally with a dev-only flag.

### Harness tests and evals
- **Unit:** each node with a fake chat model (`FakeListChatModel` or a scripted stub) and a fake MCP client.
- **Graph:** run the whole graph with fakes and assert the path taken: truth-check failure loops back, budgets stop the run, interrupts fire at `review_documents` and `review_before_submit`, and resume after a simulated crash continues from the right node without repeating side effects.
- **Guards:** table-driven tests of the submit blocker in all 18 languages.
- **Evals (opt-in, real models):** a fixture set of about 10 job/resume pairs run through the graph several times; measure schema-pass rate, truth-check pass rate, keyword coverage, length limits and variance between runs. Use it to pick default models and to catch prompt regressions.

---

## 7. Browser agent design (Playwright MCP)

The browser agent is an **optional** feature, mainly because of cost: driving a browser sends a page snapshot to the model on almost every step, so one application can use far more tokens than writing the documents. Users should be able to see that and choose to apply by hand.

### Cost transparency
- **Before the choice:** the `choose_apply_mode` screen shows the cost of the documents just generated and an **estimated cost for "Fill it for me"**, based on the user's own past agent runs (median) or, with no history yet, on the job-applying model's **live** OpenRouter price times a typical token count. Label it as an estimate, show the live credit balance next to it, and list up to three cheaper capable models with their estimates.
- **During a run:** a live cost meter in the Apply panel, next to the per-run budget. When 80% of the budget is used, the graph interrupts and asks whether to continue or stop and finish by hand.
- **Afterwards:** each application shows the cost split into documents and browser agent, and the History screen shows totals for the week and month.
- **Keeping it low:** free models by default and cheaper-model suggestions; trim accessibility snapshots to the form area; reuse the answer bank before calling the model; and let the user stop mid-run and finish by hand without losing what was already filled.

Nothing else in the app may depend on the agent: Playwright MCP is only spawned when a user picks "Fill it for me", and any browser download happens on first use, not at install or onboarding.

### Running Playwright MCP inside the packaged app
- Add `@playwright/mcp` as a normal dependency and mark it `asarUnpack` in electron-builder.
- Spawn it with the Electron binary in Node mode so users don't need Node installed:
  `spawn(process.execPath, [mcpCliPath, ...args], { env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' } })`.
- Connect with `StdioClientTransport` from `@modelcontextprotocol/sdk`.
- Args to start with (check them against `npx @playwright/mcp --help` for the installed version, because flags change):
  - `--browser chrome` (use the installed Chrome; fall back to `msedge` on Windows, or to bundled Chromium installed on first run with progress UI)
  - `--user-data-dir <userData>/browser-profile` so logins to Workday, Greenhouse, LinkedIn etc. persist between runs
  - `--output-dir <userData>/agent-output`
  - headed (no `--headless`) so the user can watch and take over
  - whatever is needed for file uploads from the app's `files/` directory (check `browser_file_upload` and the workspace-roots / file-access options)

### How the browser agent runs
The agent is the **fill subgraph** of the harness (section 6), not a free-running loop. App-side tools available to its nodes: `get_personal_data_keys` (which keys exist, not their values), `get_document_paths` (tailored resume and cover letter PDFs), `lookup_answer`, `draft_answer`. Asking the person, handing over control and finishing are graph routes with interrupts, not tools the model may skip. Limits: max steps (for example 80), max cost per run (user setting) and a wall-clock timeout, enforced in `guard_action`. Cancel always works.

### Hard guardrails (enforced in the `guard_action` node, in code, not only in the prompt)
- **Never submit.** Before running any click, check the target element's accessible name and role. If it matches submit/apply/send/finish patterns on what looks like the final step, block the action and route the graph to `review_before_submit`. The patterns must cover the job site's language, not only English: keep a word list per supported language, and when the page's language isn't covered, treat any primary button on the final step as a submit. The user clicks Submit in the browser and then marks the application as submitted (or the app detects the confirmation page).
- Never type the OpenRouter key or any secret into a page.
- Stay on the job's domain plus known ATS domains (Workday, Greenhouse, Lever, Ashby, iCIMS, SmartRecruiters, etc.) and SSO providers; ask the user before going anywhere else.
- No account creation or password entry by the agent; hand over to the user.
- Log every node and tool call to `agent_runs.log_json` so the user can see what happened.

### Apply UI
- A side panel shows the live step log, the current question, the pause/resume/cancel controls and a "Take over" button. The browser window opens next to the app.
- When the graph interrupts with a question, the answer can be saved to the answer bank with one click.
- Progress is announced to screen readers through a polite live region (one announcement per step, not per token), and the panel works fully by keyboard.

---

## 8. Personal data

**Settings → Personal data** holds the facts that job applications ask for, so Alex can fill forms without asking every time. The user fills in as much or as little as they like; every field is optional.

### Categories and fields
1. **Personal information:** first name, last name, preferred name, email addresses (one or more, with a primary), phone numbers (one or more, each with a label such as mobile or home, and a primary), current street address, city, state/region, ZIP/postal code, country of residence.
   - **Links:** LinkedIn, personal website or portfolio, GitHub, plus **any number of custom links**, each with a label and URL (for example Behance, Dribbble, Google Scholar, an online writing portfolio, a professional license lookup). GitHub is just one optional link type, not a required field. URLs are validated, and the link type is used to match form fields ("Portfolio URL", "Other website").
2. **Employment history** (one entry per job, reorderable): company, job title, start date, end date or "current", city and state/region, responsibilities, key accomplishments, reason for leaving, supervisor's name, supervisor's contact information, "May we contact this employer?". Plus general answers: currently employed, total years of professional experience (calculated from the entries by default, with a manual override), and "Have you ever been terminated?" (with an optional explanation).
3. **Education** (one entry per school): school, degree, major or field, graduation date (or expected), GPA (optional), relevant coursework; plus highest level completed. **Certifications and licenses** as their own list: name, issuer, number (optional), issue and expiry dates.
4. **Job qualifications:** skills, tools and programming languages, each with years of experience and last used; team management experience (yes/no, team size, years); remote work experience. Questions like "How many years with [technology]?" are answered from this list and from employment entries, never guessed.
5. **Work eligibility:** work authorization **per country** (the US questions are the most common, but users live and apply everywhere): authorized to work (yes/no), needs sponsorship now or in the future, at least 18, willing to undergo a background check, willing to undergo drug screening, subject to a non-compete (with optional details). "Have you previously worked for this company?" is answered per company from employment history and application history.
6. **Availability and compensation:** desired salary (amount, currency, period) and hourly rate, earliest start date or notice period, willing to relocate (and where), willing to travel (percentage), overtime, weekends, work arrangement preferences (remote, hybrid, onsite).
7. **Common screening answers:** how they usually hear about jobs (default answer, overridable per application), preferred contact method, currently interviewing elsewhere, relatives at the company (asked per company, not stored as a general yes). "Why this company?" and "Why are you looking?" are handled as open-ended questions (below).
8. **Open-ended answers:** a library of the user's approved answers ("Tell us about yourself", strengths, a challenging project, resolving a conflict, leadership experience, areas to improve, why leaving). Alex drafts job-specific versions from these, the resumes and the job description (see "How Alex answers").
9. **Voluntary demographic information (US EEO):** gender, race or ethnicity, disability status, veteran status. **Every field defaults to "Decline to self-identify"**, the section explains that these questions are voluntary and don't affect eligibility, and Alex never infers or guesses any of them.
10. **Custom fields:** "Add your own" question-and-answer pairs for anything not listed (for example "Security clearance level", "Driver's license class").

**Never stored or filled:** government ID numbers (such as Social Security numbers), date of birth, bank or payment details, and passwords. If a form asks for one of these, Alex hands control to the user.

**Getting data in quickly:** an "Import from resume" button pre-fills employment, education, skills and contact details from a base resume. The user confirms each item before it's saved. Every saved item shows where it came from (typed, imported from a resume, or saved from an application) and when it was last used.

### How Alex answers form questions (no making things up)
In the fill subgraph, each form field is resolved in this order, and each value carries a **source**:
1. **Direct match to personal data** (deterministic code, no AI): names, emails, phones, address, links, dates, eligibility answers, EEO answers. Field labels in all 18 languages map to personal-data keys through a maintained synonym table, with the AI used only to classify a field it can't match.
2. **Answer bank** match for a question answered before.
3. **Calculated from personal data**, with the calculation shown in review (for example "Years with Python: 6, from 3 jobs").
4. **Open-ended questions:** `draft_answer` writes a job-specific answer using only facts from the resumes, personal data and saved open-ended answers. Drafts are marked for review on the `review_before_submit` screen.
5. **Unknown:** Alex stops and asks (`ask_person`). The prompt shows the question, the options if it's multiple choice, and three choices: **"Use and save to personal data"** (with the suggested category, editable), **"Use for this application only"**, or **"Skip this field"**.

**Enforced in code:** `plan_step` must attach a `source` to every fill value (`personal_data:<key>`, `answer_bank:<id>`, `calculated:<rule>`, `user_answer`, `generated_open_ended`). `guard_action` rejects any fill without a valid source and routes it to `ask_person`. Generated text is only allowed in open-ended free-text fields, never in factual fields (dates, yes/no, numbers, selects, names, IDs). Review shows every value with its source.

### Keeping personal details away from AI providers
- **Placeholders instead of values:** the model plans with keys, not values. It says "fill *Phone* with `{{phone.primary}}`", and `execute_action` substitutes the real value locally. Before any page snapshot goes to the model, a redaction step replaces known personal values (name, email, phone, address, links, salary, EEO answers, supervisor contacts) with their placeholders.
- **Documents:** the resume and cover letter header (name, contact details, links) is rendered from personal data locally, so contact details aren't sent to the model during tailoring.
- **Never sent to any model:** EEO answers, supervisor contact details, street address, phone numbers and email addresses; they're only ever filled by local code.
- **What still goes to the model:** work history, skills, education and open-ended answers (needed to write and answer well), the job description, and redacted page content.

### Warning about third-party AI providers
When any task uses OpenRouter or a non-local custom server, Alex shows a clear notice:
- **Where:** in onboarding when choosing OpenRouter; at the top of Settings → Personal data; and once before the first "Fill it for me" run (and again if the provider changes).
- **Text (translated):** "Alex is using an AI provider outside your computer (OpenRouter and the model's host). Your work history, education, skills, answers to application questions and job page content are sent to them to do this work. Alex keeps your contact details, address and demographic answers on your computer, but whatever is sent can be stored by those providers under their own policies. For full privacy, use local models."
- The user acknowledges with a checkbox (stored with a version and date), and the notice links to OpenRouter's privacy settings and to Settings → AI providers. With all tasks on local models, the notice is replaced by "Private mode: nothing leaves your computer."

### Storage and security
- Personal data is sensitive, so the whole local database is **encrypted at rest**: use an SQLCipher-compatible build of SQLite (for example `better-sqlite3-multiple-ciphers`; check it works with Drizzle and electron-builder) with a random key stored via `safeStorage`. If encryption can't be used on a platform, fall back to field-level encryption of the personal-data and EEO tables with the same key.
- Personal data is included in "Export all data" and removed by "Delete all data". Each category and item can be deleted individually.
- Logs and agent run logs store placeholders, never personal values.

### Data model
Replace the single `profile` row with normalized tables: `person` (names, preferred name, country), `emails`, `phones`, `addresses`, `links` (`type`: linkedin / github / portfolio / website / custom, `label`, `url`), `employment` (all job fields + `may_contact`), `education`, `certifications`, `skills`, `work_authorization` (per country), `preferences` (availability and compensation), `screening_answers`, `open_ended_answers`, `eeo` (each field with a `decline` default), `custom_fields`. Every row has `source`, `created_at`, `updated_at`, `last_used_at`. The `answer_bank` remains for question-specific answers saved from applications, with an optional `company` scope.

---

## 9. Languages, accessibility and theming

### The 18 interface languages

| # | Language | Code | Direction | Font |
|---|---|---|---|---|
| 1 | English | `en` | LTR | Atkinson Hyperlegible Next |
| 2 | Mandarin Chinese (Simplified) | `zh-Hans` | LTR | Noto Sans SC |
| 3 | Hindi | `hi` | LTR | Noto Sans Devanagari |
| 4 | Spanish | `es` | LTR | Atkinson Hyperlegible Next |
| 5 | Modern Standard Arabic | `ar` | **RTL** | Noto Sans Arabic |
| 6 | French | `fr` | LTR | Atkinson Hyperlegible Next |
| 7 | Bengali | `bn` | LTR | Noto Sans Bengali |
| 8 | Portuguese (Brazil) | `pt-BR` | LTR | Atkinson Hyperlegible Next |
| 9 | Portuguese (Portugal) | `pt-PT` | LTR | Atkinson Hyperlegible Next |
| 10 | Indonesian | `id` | LTR | Atkinson Hyperlegible Next |
| 11 | Urdu | `ur` | **RTL** | Noto Nastaliq Urdu (Noto Naskh Arabic option) |
| 12 | Russian | `ru` | LTR | Noto Sans (Cyrillic) |
| 13 | German | `de` | LTR | Atkinson Hyperlegible Next |
| 14 | Japanese | `ja` | LTR | Noto Sans JP |
| 15 | Egyptian Arabic | `arz` | **RTL** | Noto Sans Arabic |
| 16 | Marathi | `mr` | LTR | Noto Sans Devanagari |
| 17 | Vietnamese | `vi` | LTR | Noto Sans (check Atkinson's Vietnamese coverage first) |
| 18 | Telugu | `te` | LTR | Noto Sans Telugu |

Notes:
- `arz` is a valid language code, but `Intl` and some OS components may not know it. Use `ar-EG` for date and number formatting.
- Brazilian and European Portuguese are separate locale files. Missing `pt-PT` keys fall back to `pt-BR`, then `en`. When the OS reports plain `pt`, default to `pt-BR` and let the user switch.
- Egyptian Arabic and Modern Standard Arabic are separate locales with separate files. Missing `arz` keys fall back to `ar`, then `en`.
- **Automatic with a manual switch:** on first launch, pick the language from the OS (`app.getPreferredSystemLanguages()`), matching regional variants (for example `pt-PT` vs `pt-BR`), defaulting to English. The very first onboarding screen shows a language switcher so the user can change it before anything else, and it can be changed any time in Settings → Language or from the View menu.
- Links from the app to the website open the page in the app's current language (for example `/es/privacy`).
- Language names in the picker are shown in their own language and script.

### Right-to-left support
- Set `<html dir="rtl" lang="ar">` (or `ur`, `arz`) when an RTL language is active; Radix components follow `dir` through `DirectionProvider`.
- Layout uses CSS logical properties only, so it mirrors automatically.
- Mirror icons that point a direction (back, next, chevrons, progress). Don't mirror logos, checkmarks, media controls or numbers.
- User content (resumes, job descriptions, URLs) is wrapped with `dir="auto"` and `<bdi>` so mixed English and Arabic text displays correctly.

### Fonts and readability
WCAG doesn't require a specific font; it requires that text is readable, scalable and has enough contrast. This plan meets that with:
- **Atkinson Hyperlegible Next** as the default for Latin-script languages. The Braille Institute designed it to keep similar letters (I, l, 1; O, 0) distinct for low-vision readers.
- **Noto Sans** families for the other scripts, so every language has a font that renders it properly. All fonts are bundled and load offline.
- Optional: the system font, or a dyslexia-friendly font such as OpenDyslexic (Latin only).
- Base size 16px (1rem), body line height at least 1.5, paragraph width capped near 70 characters, no text in images.
- Users can scale text from 100% to 200%, and adjust line spacing. All sizes are in `rem` so everything scales together (WCAG 1.4.4 Resize Text, 1.4.12 Text Spacing).

### Theming
- Three palettes: light, dark and high contrast. Theme setting: system (default), light, dark.
- Contrast: at least 4.5:1 for body text, 3:1 for large text, icons, focus rings and input borders (WCAG 1.4.3, 1.4.11). Add a unit test that computes contrast for every token pair used together.
- Respect Windows high-contrast / forced-colors mode (`@media (forced-colors: active)`) and don't fight it.
- Never use color alone to show status (submitted, failed, gaps); pair it with an icon and text.

### Screen readers and keyboard
- Target: WCAG 2.2 AA. Test with NVDA on Windows, VoiceOver on macOS and Orca on Linux.
- Semantic HTML first: real buttons, links, headings in order, labeled form fields, landmarks. One `<h1>` per screen and the window title changes with the screen.
- Every form field has a visible label; errors are linked with `aria-describedby` and announced.
- Live regions announce async results: "Resume imported", "Cover letter ready", agent steps. Streaming AI text is announced when it finishes, not word by word.
- Everything works by keyboard, with a visible focus ring (WCAG 2.4.7, 2.4.11), a skip-to-content link, logical tab order, focus moved to the new screen's heading on navigation, and focus trapped in and returned from dialogs.
- Target size at least 24×24 px (WCAG 2.5.8). Respect `prefers-reduced-motion`.
- Generated resume and cover letter PDFs are tagged so screen-reader users can check their own documents.

---

## 10. Security and privacy

- **API key:** encrypt with `safeStorage.encryptString` and write to `secrets.bin`. Decrypt only in the main process when making a request. On Linux, call `safeStorage.getSelectedStorageBackend()`; if it returns `basic_text`, warn the user that no keyring was found and the key will be weakly protected, and offer to keep it in memory only for the session.
- **Key handling in the UI:** show only the last 4 characters. "Replace key" and "Remove key" buttons. Test the key on save with a cheap call (`GET /api/v1/key`).
- **OpenRouter OAuth (PKCE):** offer "Connect with OpenRouter" as the main path. Start a temporary loopback server on a random port, open `https://openrouter.ai/auth?callback_url=http://localhost:<port>/callback&code_challenge=<S256>&code_challenge_method=S256` in the system browser, receive `code`, POST it with `code_verifier` to `https://openrouter.ai/api/v1/auth/keys`, store the returned key. Manual paste stays as a fallback with a short guide (sign up → add credits → Keys → Create key).
- **No telemetry.** No network calls except OpenRouter, job sites the user asks for, the update check (which can be turned off), and the email sign-up endpoint, called only when the user shares or removes their email (section 12).
- **Logs** never contain the key, full resume text or personal data. Redact before writing.
- **Electron hardening:** follow the Electron security checklist (context isolation, sandbox, CSP, `setWindowOpenHandler` deny, validate `will-navigate`, no `shell.openExternal` with untrusted URLs without an http/https check).
- **Data export / delete:** Settings has "Export all data" (zip) and "Delete all data".

---

## 11. Packaging and distribution

- **electron-builder targets:** Windows `nsis` (x64, arm64), macOS `dmg` + `zip` (universal or separate x64/arm64), Linux `AppImage` + `deb` (x64, arm64). Add `rpm` later if asked.
- **Native module:** better-sqlite3 is rebuilt per platform by electron-builder (`npmRebuild`); build each OS on its own CI runner.
- **App identity:** product name "Alex" (installer and window title "Alex", or "Alex – Get Hired" if the store or OS needs something more distinct), `appId: com.quanhex.alex`, `copyright: Copyright © <year> Quanhex LLC`, publisher name "Quanhex LLC" on Windows.
- **Code signing (cost reality for a free app):**
  - macOS: unsigned apps are blocked by Gatekeeper by default. Notarization needs an Apple Developer account (99 USD/year). Enroll as an organization under Quanhex LLC (needs a free D-U-N-S number, which can take a couple of weeks) so the app shows the company as developer. Plan for it before a public release; unsigned builds are fine for early testers with right-click → Open instructions.
  - Windows: unsigned installers show a SmartScreen warning. Options are Azure Trusted Signing (low monthly cost) or a code-signing certificate. Fine to ship unsigned to start.
  - Linux: no signing needed.
- **Releases:** GitHub Actions builds on tag push (`v*`), uploads to a draft GitHub Release; `electron-updater` reads it. Users download from the Releases page or a simple landing page.
- **License:** MIT (or AGPL-3.0 if you want forks to stay open). Decide before the first public release.

---

## 12. Legal documents and marketing site

### Legal documents
Two documents, issued by **Quanhex LLC** with **carlos@quanhex.com** as the contact, written in plain language, kept as versioned Markdown in `legal/` at the repo root so the app and the website show exactly the same text:
- `legal/terms.md`: **User Agreement** (terms of use / end-user license agreement).
- `legal/privacy.md`: **Privacy Policy**.
- Each file starts with front matter: `version` (for example `2027-01-15`), `effective_date`, and a short change summary.

**Have a lawyer review both before the first public release.** The outlines below are starting points for that review, not legal advice.

**User Agreement should cover:**
- The software license (it links to the open-source license, MIT or AGPL) and that the app is provided "as is" without warranty.
- That the user brings their own OpenRouter account and key, pays OpenRouter directly, and is bound by OpenRouter's terms and the terms of each AI model provider.
- That AI-generated resumes, cover letters and form answers can contain mistakes, and the user is responsible for reviewing and for the truth of everything they submit.
- That the user is responsible for following each job site's terms of service when using the browser agent, and that the app never submits an application on its own.
- Acceptable use (no fake identities, no spamming employers, no automated mass applications).
- Limitation of liability, no guarantee of interviews or jobs, how the terms can change, governing law (assumed: **State of Georgia, USA**, to be confirmed by the lawyer), and the contact address carlos@quanhex.com.

**Privacy Policy should cover:**
- **What the app does not do:** no accounts, no telemetry, no analytics. Resumes, profile, applications, history and the encrypted API key stay on the user's computer.
- **Email (opt-in only):** if the user shares it in the app or on the website, Quanhex receives their email address, consent time, consent text version, source and language. It is stored on Cloudflare, kept until they delete it, and never sold. See "Email sign-up" below.
- **Where data does go, and only when the user acts:** OpenRouter and the AI provider it routes to, when the user chooses OpenRouter models (resume text, job descriptions and profile details are sent to generate documents). With local models, this data stays on the user's computer (or goes only to the server address the user entered); job websites the user opens or the agent fills; GitHub, to check for and download updates (exposes IP address; can be turned off).
- **Personal data** (section 8) is stored encrypted on the user's computer. Contact details, address, supervisor contacts and demographic answers are filled into forms locally and never sent to AI providers; work history, skills, education, open-ended answers and job page content are sent to the chosen AI provider when it is OpenRouter or a remote server.
- That **free models may log or use prompts for training**, depending on the provider and the user's OpenRouter privacy settings, with a link to those settings.
- How users export or delete all their data (Settings → Privacy and data), that uninstalling doesn't delete the data folder, and where that folder is on each OS.
- The marketing website's own data practice (see below).
- Children (not intended for under 16), changes to the policy, and contact details (Quanhex LLC, Roswell, Georgia, carlos@quanhex.com).
- GDPR and CCPA/CPRA sections. These are short, because no personal data is collected by us, but they should say so explicitly.

**In the app:**
- Both documents are **bundled with the app** (they work offline) and rendered in an accessible reading view.
- **Onboarding** starts with a step that links both documents and asks the user to accept the User Agreement (an unchecked checkbox plus a "Continue" button). Store `accepted_terms_version` and `accepted_at` in `settings`.
- When a new app version ships a **changed** User Agreement version, show the change summary and ask for acceptance again on next launch. A changed Privacy Policy shows a one-time notice.
- **Settings → About and legal:** app version, User Agreement, Privacy Policy, open-source licenses of bundled dependencies and fonts (generated at build time), and links to the website.
- The legal texts are shown in English with a note in the UI language that English is the binding version. Translations can be added later if a lawyer approves them.

### Email sign-up (opt-in only, no emails sent for now)
Quanhex collects **email addresses only from people who choose to share them**, so Quanhex knows who is using the app. **No emails are sent for now**, so no email service is needed yet. Nothing else is collected: no resumes, cover letters, application history, usage data or analytics. There is no login and the app works fully without an email.

**Where people can share their email**
- **Website:** a short optional form on the Download page. Downloading never requires an email.
- **App onboarding:** an optional step after "Profile basics" with an email field (not submitted unless the user acts), an **unchecked** consent checkbox, and "Share" and "Skip" buttons. Skipping takes one click and is never nagged about again.
- **Settings → Email:** shows whether this device shared an email, lets the user share one later, or remove it (calls the delete endpoint).
- **Consent text (versioned):** "Share your email with Quanhex LLC so we know who's using Alex. We may occasionally email you about important updates; you can opt out anytime." Including the second sentence now means Quanhex can start emailing later without asking everyone again. If Carlos never wants to email, drop it.

**How it works**
- **A small Cloudflare Worker** (free plan) at, for example, `https://api.gethiredwithalex.com`, with `POST /signup` and `POST /delete`. It saves rows to **Cloudflare D1** (Cloudflare's SQLite database, which has a free tier): `email`, `consented_at`, `consent_text_version`, `source` (`app` / `site`), `locale`.
- The Worker validates the address format, de-duplicates, rate-limits by IP, and checks **Cloudflare Turnstile** (free) on the website form. No secrets are shipped in the app or site.
- **No confirmation email.** That means some addresses will be typos or fake, which is acceptable for getting a sense of who uses the app.
- Carlos reads the list in the Cloudflare dashboard or by exporting it to CSV with `wrangler d1 export`.
- The app stores only `email_optin_status` and `email_optin_at` locally, sends nothing else, and works normally if the Worker is unreachable.
- **A free, anonymous usage signal:** GitHub Releases already counts downloads for each installer. Show those numbers alongside the email list to estimate how many people use the app, without collecting anything.

**Compliance basics (confirm with the lawyer)**
- The US CAN-SPAM Act (unsubscribe link and postal address in every email) applies only to **sending** commercial emails. Since nothing is sent, no postal address is needed yet.
- **Before the first email is ever sent:** choose an email service, add a postal address (a PO box works) and an unsubscribe link, import the D1 list, and email only people whose consent version included the "we may email you" sentence.
- Pre-checked boxes are not allowed. Honor deletion requests promptly (Settings or carlos@quanhex.com).
- The Privacy Policy says exactly this: what is collected, why, where it is stored (Cloudflare), how long (until deleted), how to delete it, and that addresses are **never sold or shared**.

### "Buy me a coffee" (support the developer)
A simple, optional way for users to tip Quanhex, in the app and on the website. Payments happen entirely on the payment provider's page; the app never handles card data.

**Provider (pick one; the link lives in one config value, `SUPPORT_URL`, so it can change later)**
- **Stripe Payment Link** (recommended, since Quanhex already uses Stripe): a "customer chooses the amount" link with suggested amounts ($3, $5, $10), standard Stripe card fees, money goes straight to the Quanhex LLC account, no monthly cost.
- **Ko-fi** or **Buy Me a Coffee**: familiar "coffee" branding and a ready-made page; check their current platform fees.
- **GitHub Sponsors**: good for open-source projects and shown on the repo; can be added alongside the main link.

**In the app**
- **Settings → About and legal:** a "Support Alex" card with one sentence ("Alex is free. If it helped your job search, you can buy the developer a coffee.") and a "Buy me a coffee" button.
- **Sidebar footer:** a small coffee-cup link with an accessible name ("Support the developer").
- **One gentle prompt, at a good moment:** after the user marks their 3rd application as submitted, show a small dismissible banner (not a modal) with "Buy me a coffee" and "Don't show again". Show it at most once per 90 days, never during onboarding or an agent run, and never again after "Don't show again". Store `support_prompt_dismissed` and `support_prompt_last_shown` in settings.
- The button opens `SUPPORT_URL` in the user's **system browser** with `shell.openExternal`; add the provider's domain to the external-link allowlist. No payment UI inside the app. All text is translated, and the button meets the same accessibility rules as everything else.
- Supporting unlocks nothing; every feature stays free.

**On the website**
- A "Buy me a coffee" link in the header or footer, a short "Support Alex" section on Home, and a thank-you line on the Download page after the download starts.
- An optional `/support` page explaining that tips keep the app free and maintained.

**Legal and tax notes (confirm with the lawyer or accountant)**
- Call them **tips** or **support**, not "donations": Quanhex LLC isn't a nonprofit, so they aren't tax-deductible and count as business income.
- The User Agreement says tips are voluntary, non-refundable (except where required by law) and don't buy any goods, services or features.
- The Privacy Policy says payment details go directly to the provider (for example Stripe) under its privacy policy, and Quanhex receives only what the provider shares (name, email and amount, if provided).

### Marketing website
A small, fast, static site where people learn about the app and download it.

| Concern | Choice |
|---|---|
| Framework | **Astro** (static output, ships almost no JavaScript) with Tailwind, sharing the app's color tokens and fonts |
| Location | `site/` folder in the same repo, so legal files and branding come from one place |
| Hosting | **GitHub Pages** or **Cloudflare Pages** (both free), deployed by GitHub Actions on push to `main` |
| Domain | **GetHiredWithAlex.com** (with `www.` redirecting to the bare domain). Register it with Cloudflare Registrar (sold at cost) or move its DNS to Cloudflare, since Quanhex already uses Cloudflare and the site, Worker and Turnstile all live there. Also consider registering common variants (`gethiredwithalex.app`, `.ai`) to protect the brand. |
| Downloads | Buttons link to the latest **GitHub Release** assets. At build time and on each release, fetch the latest release from the GitHub API to fill in version and file links; in the browser, detect the visitor's OS to highlight the right button, with all platforms always listed |
| Analytics | None by default. If wanted later, a cookie-free, privacy-friendly option (such as a self-hosted counter), disclosed in the Privacy Policy. No cookie banner needed without cookies |

**Pages:**
- **Home:** what it does, a short demo video or screenshots (light and dark), "free and open source", the download button, and a prominent **"Private by design"** band with 3–4 headline points linking to the Privacy page (for example "Your data stays on your computer", "Run 100% offline with local AI", "Alex never sees your phone, address or demographic answers", "No account, no tracking").
- **Privacy by design** (`/privacy-by-design`, a marketing page, separate from the legal Privacy Policy): explains in plain language, with simple diagrams:
  - Everything is stored on your computer, in an encrypted database. No account, no login, no analytics, no tracking.
  - **Private mode:** run every task on local models (Ollama, LM Studio) and nothing leaves your computer.
  - **Placeholders:** when a cloud AI is used, Alex works with placeholders, so your email, phone, address, references and demographic answers are filled in locally and never sent to the AI.
  - **What is sent, honestly:** with OpenRouter, your work history, skills and job page content go to the AI provider, and Alex tells you so before it happens.
  - **A fresh start for every application:** each application runs in its own clean AI session, so nothing from one job leaks into another.
  - Alex never makes up answers, never submits for you, and never guesses demographic information.
  - Open source: anyone can check the code. Link to the GitHub repo.
  - Every claim on this page must match the app's actual behavior and the legal Privacy Policy; review it whenever privacy features change.
- **Download:** Windows, macOS (Apple Silicon and Intel), Linux (AppImage, deb), checksums (SHA-256), system requirements, and steps for unsigned builds if signing isn't set up yet.
- **How it works / FAQ:** setting up OpenRouter or local models, what it costs, free models and their daily limits, the optional browser agent and why it costs more, privacy questions ("Does Alex see my data?", "Can I use it fully offline?", "What does OpenRouter receive?").
- **Privacy Policy** and **User Agreement:** rendered from `legal/*.md`, with version and effective date.
- **Accessibility statement:** the WCAG 2.2 AA target, what was tested, and how to report a problem.
- **Blog:** articles on job searching, using Alex and privacy, in all 18 languages (see below).
- **Changelog:** generated from GitHub Releases.
- Footer links: GitHub repo, license, Privacy Policy, User Agreement, contact (carlos@quanhex.com), and "A product by QUANHEX." linking to https://www.quanhex.com.
- Branding: lead with the app's own name and look, with Quanhex as the maker. Match the company site's tone (confident, direct) and its wordmark style for the "by QUANHEX." credit.
- Add a link to the product from quanhex.com (for example in the footer or a Products page). The company site currently has no privacy policy page of its own; worth adding one there too, separately from this project.

**Site requirements:** WCAG 2.2 AA (same rules as the app, checked with axe in CI), light and dark mode following the system, Lighthouse scores of 95+ for performance and accessibility, Open Graph images for sharing (one per language), and `sitemap.xml`. Available in all 18 languages from launch (see "Site languages and blog" below).

### Site languages and blog
The site is available in **all 18 languages** of the app (English plus the 17 translations), including right-to-left layout for Arabic, Egyptian Arabic and Urdu, and it includes a multilingual **blog**.

**URLs and routing** (Astro's built-in i18n routing)
- English at the root (`/`, `/download`, `/blog/...`), every other language under its code: `/es/`, `/zh-hans/`, `/pt-br/`, `/pt-pt/`, `/ar/`, `/ur/` and so on, using the same codes as the app (lowercase in URLs).
- Every page has `<html lang dir>`, `hreflang` links to all its translations plus `x-default` (English), and per-language entries in `sitemap.xml`, so search engines show the right language.
- Shared translation files: UI strings for the site live in `site/src/i18n/<code>.json`; terms that also appear in the app (feature names, "Alex", "Private mode") come from one shared glossary so the app and site use the same words.

**Automatic language with a manual switch**
- **First visit to the home page only:** a Cloudflare Pages Function on `/` reads the browser's `Accept-Language` header and redirects to the best supported language (for example `pt-PT` → `/pt-pt/`, `pt` → `/pt-br/`, `zh-TW` → `/zh-hans/` with a note, anything unsupported → English). Deep links, shared links and blog posts are **never** redirected, so a link always opens what was shared.
- **Language switcher** in the header and footer on every page, showing each language in its own name and script ("Español", "हिन्दी", "العربية"), keyboard and screen-reader accessible, and keeping the user on the equivalent page.
- **Remembering the choice:** when the user picks a language, store it in `localStorage` (no cookies) and have the root redirect respect it on later visits. This is functional storage only; mention it in the Privacy Policy.
- **Fonts:** load only the font subsets for the current page's script, so non-Latin pages stay fast.

**Blog**
- Astro content collections: `site/src/content/blog/<code>/<slug>.md`, with front matter `title`, `description`, `date`, `author`, `translationKey` (links translations of the same post), `translatedFrom` (source language and source content hash, so stale translations are detected), and `draft`.
- English is written first. `scripts/blog-translate.ts` translates it into the other 17 languages with AI using the shared glossary, runs the automated checks below, and publishes them with the English post. **No human review step.** When the English post changes, its translations are regenerated automatically (detected by the content hash).
- If a post isn't available in the reader's language yet, the blog index for that language shows it with an "In English" label, and the post page shows the English version with a translated note. Never auto-translate in the browser.
- Each language has its own blog index, tag pages, and RSS feed (`/es/blog/rss.xml`), and posts link to their translations.
- Blog posts follow the same accessibility rules (alt text required for every image, captions for videos, heading order checked in CI).

**Legal pages:** the Privacy Policy and User Agreement pages are available at every language URL with the page chrome translated, but the legal text stays in English with a translated note that English is the binding version, until a lawyer approves translations (same as in the app).

**Links between app and site:** the app links to the site's home, FAQ, privacy, terms and changelog pages from Settings → About and legal, through `shell.openExternal` with an allowlist containing only the site's domain, GitHub and OpenRouter.

---

## 13. Milestones

Each milestone ends with: `pnpm lint`, `pnpm typecheck` and `pnpm test` passing, and a commit.

### M0. Project scaffold
**Tasks**
1. Create the app with electron-vite (React + TS template), pnpm, strict TS.
2. Add Tailwind, shadcn/ui, ESLint, Prettier, Vitest, Playwright E2E with `_electron`.
3. Set up the security baseline: contextIsolation, sandbox, CSP, navigation guards.
4. Create the typed IPC contract (`src/shared/ipc-contract.ts`) with one `ping` channel end to end.
5. Add Drizzle + better-sqlite3 with a first migration (`settings` table) and run migrations on startup.
6. Add a GitHub Actions workflow: lint, typecheck, unit tests on all three OSes.
7. Write the CLAUDE.md from `CLAUDE.md` in this folder.
8. **i18n foundation:** i18next with English as the source language, the 18-language list from section 9 with `dir` per language, `<html lang dir>` switching, `Intl` formatting helpers, and the `i18n-check` script in CI. No hard-coded UI text from here on.
9. **Theme foundation:** color tokens for light, dark and high contrast in `tokens.css`, "follow system" via `nativeTheme`, no flash of the wrong theme at startup, and support for the OS forced-colors mode.
10. **Accessibility foundation:** bundled fonts (section 9), root font size driven by `font_scale`, rem-based sizing everywhere, skip link, visible focus ring, landmark layout (`header`, `nav`, `main`), `prefers-reduced-motion` support, `eslint-plugin-jsx-a11y`, and an axe-core E2E check.
11. Use CSS logical properties only (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`), and add a lint rule that bans `ml-`, `mr-`, `pl-`, `pr-`, `left-`, `right-`, `text-left` and `text-right` classes.
12. **Harness worker process:** create the `utilityProcess` worker, the typed MessagePort protocol (zod schemas, request/response plus events), `WorkerHost` in main (start, health ping, restart on crash with backoff, stop on quit), key hand-off from main, and the main-side services the worker calls (PDF export, notifications, power-save blocker, open external). Move the "ping" IPC demo through the worker end to end.
13. **Electron essentials checklist:**
    - Minimum window size (for example 960×640) and responsive layout down to it at every font scale; use container queries for panels.
    - Remember window size, position and maximized state between launches (`electron-window-state` or equivalent), and move the window back on screen if its monitor is gone.
    - Native application menu on every OS, including the **Edit menu** (Undo, Redo, Cut, Copy, Paste, Select All) so Cmd/Ctrl+C and V work on macOS, plus View (zoom = font scale), Window and Help (website, privacy, report a problem). Menu labels are translated.
    - `app.setAppUserModelId('com.quanhex.alex')` on Windows so notifications appear.
    - `app.requestSingleInstanceLock()`: a second launch focuses the existing window instead of opening another copy.
    - macOS lifecycle: closing the last window doesn't quit while the queue is running (or ever, per macOS convention); clicking the dock icon reopens the window. Windows and Linux: closing quits unless "minimize to tray" is on.
    - Standard OS title bar (no custom frame) for v1.
    - Disable DevTools, reload shortcuts and the default Electron menu in production builds.
    - Test at 100%, 125%, 150% and 200% OS display scaling and on a multi-monitor setup.
    - Linux: document that AppImage needs `libfuse2` on newer Ubuntu, and offer the `.deb`; check tray support on GNOME (needs the AppIndicator extension) and KDE.

**Acceptance criteria**
- `pnpm dev` opens a window showing app version and DB status from the main process via IPC.
- The home screen renders in English and in one RTL pseudo-locale with a mirrored layout, in light and dark mode, with zero axe violations in all four combinations.
- Setting `font_scale` to 200% leaves no clipped or overlapping text and needs no horizontal scrolling at a 1280×800 window (WCAG 1.4.4 and 1.4.10), and the layout still works at the minimum window size at 100%.
- A deliberately slow fake job in the worker (busy loop for 10 seconds) doesn't freeze the window: it can still be moved, resized and navigated (E2E).
- Killing the worker process makes `WorkerHost` restart it within a few seconds, and the app shows a brief "Alex restarted" notice instead of crashing (E2E).
- Cmd+C / Cmd+V work in text fields on macOS; a second launch focuses the existing window; window size and position are restored after restart (manual check on each OS).
- `pnpm build` and `pnpm package` produce a runnable app on the developer's OS.
- An E2E test launches the app and sees the home screen.
- CI is green on Windows, macOS and Linux.

### M1. AI providers (OpenRouter and local models) and settings
**Tasks**
1. `SecretsService` with safeStorage (encrypt, decrypt, delete, backend check).
2. Manual key entry screen with validation (`GET /api/v1/key`) and a short how-to guide with a link to openrouter.ai.
3. OAuth PKCE "Connect with OpenRouter" flow (loopback server, S256, `state` check, 5-minute timeout).
4. `LlmService`: model list fetch and cache, key test, and the `ChatOpenAI` factory for OpenRouter used by the harness (`src/main/harness/models.ts`), with usage capture into `llm_usage` and clear errors for 401 (bad key) and 402 (no credits).
4b. **Local providers:** Ollama adapter (`ChatOllama`, `/api/tags`, `/api/show`, optional `/api/pull` with progress and an explicit "this downloads several GB" confirmation), LM Studio and custom OpenAI-compatible adapters (`ChatOpenAI` + `baseURL`), auto-detection of running servers on default ports, health checks, capability probe and cache, per-task `num_ctx`, JSON-mode fallback, longer timeouts, and the non-localhost warning.
5. **Harness foundation:** install LangGraph.js and the SQLite checkpointer; create `state.ts`, `checkpointer.ts`, the IPC progress/interrupt/resume channels, the tracing-off setting, and a tiny "hello" graph with one LLM node and one interrupt that runs end to end with a fake model in tests.
6. **Settings screen** with sections, each reachable by keyboard and with a clear heading:
   - **Appearance:** theme (system, light, dark), high contrast, font size (slider and buttons, 100–200% in 10% steps, with a live preview), font (Atkinson Hyperlegible, system font, optional dyslexia-friendly font), line spacing, reduce motion.
   - **Language:** interface language, shown in each language's own name (for example "हिन्दी", "العربية"), and default document language.
   - **Resumes:** list, add (import), rename, set default, delete (with a confirmation dialog that names the resume). Same service as M2.
   - **Cover letters:** upload, view and delete past letters; see, edit and name style profiles; set a default; choose "use default", "suggest per job" or "ask me each time"; tone and length controls (built in M4).
   - **Personal data:** the 10 categories from section 8, with the third-party provider notice at the top when it applies (built in M5).
   - **AI providers:** **OpenRouter** (connect with OAuth, paste a new key, remove the key, test the key, credit balance) and **Local models** (server type, address, test connection, installed models with their capabilities, download a recommended model for Ollama, context length per task, "Private mode" indicator when all tasks are local). Either provider can be turned off.
   - **Browser agent:** ask each time (default), always use it, or turn it off. When off, the job-applying model picker and browser setup are hidden and no browser is downloaded.
   - **AI models:** three default-model pickers: **Resume creation**, **Cover letter creation** and **Job applying**. Each lists OpenRouter and local models together, grouped and badged, and shows live price (or "Free · runs on your computer" and expected time for local models), an estimated cost per use, a free badge, and cheaper suggestions; plus a "Reset to free defaults" button and the free-tier limits.
   - **Privacy and data:** export all data, delete all data (added in M10), update check on/off.
   - **Email:** share an email, see status, or remove it (section 12).
   - **About and legal:** "Support Alex" (buy me a coffee) card, app version, User Agreement, Privacy Policy, open-source licenses, website links (section 12).
7. Changes apply immediately without a restart and persist in `settings`. The app also honors Ctrl/Cmd + `+`, `-` and `0` for font size.

**Acceptance criteria**
- Key is stored encrypted; `secrets.bin` does not contain the plain key (unit test).
- The renderer bundle and IPC never expose the key (test that no IPC response contains it).
- OAuth flow completes against the real OpenRouter in a manual test and stores a working key.
- Bad key and zero-credit cases show friendly messages.
- A brand-new account with no credits can run "Try Alex" using the free defaults (manual test). Generating a resume and cover letter this way is checked in M3 and M4.
- With **no OpenRouter key at all**, a user with Ollama or LM Studio running can run "Try Alex" entirely locally, and no request leaves `localhost` (E2E test against a stub server, plus a manual test with real Ollama and LM Studio). Onboarding, resumes and cover letters are checked the same way in the milestones that build them.
- A model whose context is too small for the task, or that lacks tool calling, is flagged in the picker before it's used (unit tests with recorded `/api/show` responses).
- Prices in the pickers match OpenRouter's live model list (test against a recorded `/models` response; manual check against the live API).
- The hello graph pauses at its interrupt, survives an app restart, and resumes from the checkpoint (E2E test).
- No network request goes to LangSmith or any LangChain endpoint (test with a request interceptor).
- Every Settings control has an accessible name, works with the keyboard alone, and is announced correctly by NVDA and VoiceOver (manual check).
- Theme, language and font size changes apply instantly and survive a restart (E2E test).

### M2. Base resume library
**Tasks**
1. Import PDF, DOCX, TXT, MD (drag and drop or file picker). Copy the original into `files/`.
2. Extract text; run the small `import-resume` graph (`structure_resume` → `validate` → `add_details`) to get structured resume JSON validated with zod. The worker extracts the text before the graph starts, so a resume is kept, and can be filled in by hand, even without a model.
3. Resume editor: a form-based editor over the structured JSON (sections, add/remove/reorder bullets) plus a raw text view.
4. Multiple resumes: name, set default, duplicate, delete. These actions are available both on the Resumes screen and in Settings → Resumes. Deleting the default resume asks the user to pick a new default.
5. Onboarding wizard: Welcome and accept User Agreement (links to both legal documents, section 12) → Choose AI: OpenRouter, local models, or both (detects running Ollama / LM Studio; links to install guides if none; recommends models that fit the computer) → Import resumes → Upload past cover letters (optional; Alex matches your style) → Profile basics → Share email (optional, unchecked, skippable; section 12) → Done. Can be resumed if closed.

   *Built in M2:* Welcome → Choose AI → Import resumes → Done. The other steps come with the features they need: User Agreement and email in M11, cover letters in M4, profile in M5. Add them to `ONBOARDING_STEPS` in `src/shared/settings.ts`.

**Acceptance criteria**
- The three fixture resumes (PDF, DOCX, TXT) import and structure correctly (unit tests with a mocked LLM, plus one recorded real response).
- Edits persist across restarts.
- A first-time user can finish onboarding in under 3 minutes.

### M3. Job intake
**Tasks**
1. "Add jobs" screen with two tabs: **URLs** (one or many, one per line) and **Paste description** (add several one after another). Each job becomes a queue item (queue worker built in M7; until then, items run one at a time on demand).
2. URL fetch: load the page in a hidden Electron `BrowserWindow` (handles JS-rendered pages), wait for network idle, extract readable text (Readability), close the window. Fall back to asking the user to paste if extraction looks empty or blocked.
3. Known ATS hints: detect Greenhouse, Lever, Ashby, Workday and use their public job JSON endpoints where available.
4. Build the first part of the application graph: `ingest_job` and `extract_job` nodes (job schema, plus language detection); show an editable summary card (title, company, must-haves, keywords).

**Acceptance criteria**
- Saved fixture pages from at least 4 ATS types extract correctly in tests.
- Pasting a description works offline from the network fetch path.
- A failed fetch never blocks the user; the paste fallback is offered.

### M4. Tailored resume and cover letter
**Tasks**
1. `assess_fit` node and `fit_check` interrupt (section 6): per-resume fit scores, hard-requirement checks, "add a resume" flow that re-runs the assessment, "continue anyway" and "cancel (not a match)" paths. Then pick which base resume(s) to use, with the best fit preselected.
2. Extend the application graph: `select_resumes`, `tailor_resume` (resume JSON, "changes" list, "gaps" list), `write_cover_letter`, and the `review_documents` interrupt.
3. Truthfulness check nodes (`check_resume_truth`, `check_letter_truth`): deterministic diff of employers, titles, schools, dates, degrees and certifications, looping back to the writer with a fix list up to 2 times, then flagging in the UI.
3b. Retry policies on every LLM node, and the "resume after restart" path from the History screen.
4. Review screen: side-by-side base vs tailored, inline editing, "regenerate section" with an optional instruction ("make it shorter", "more technical").
4b. **Cover letter styles:** import letters (PDF, DOCX, TXT), `analyze_letter_styles` (group into styles, structured style profiles, DOCX layout extraction), naming and default selection, Settings → Cover letters, the optional onboarding step, `choose_letter_style` interrupt, style suggestion per job, verbatim-copy and old-company-name checks, and redaction before style analysis on cloud providers.
5. `ExportService`: 2–3 clean, ATS-friendly HTML templates (single column, real text, no tables for layout); export PDF via `printToPDF` and DOCX via `docx`. File names like `Firstname_Lastname_Resume_Company.pdf`. Generate **tagged, accessible PDFs** (`printToPDF` with `generateTaggedPDF: true`, plus document outline), set the document language, and support RTL and non-Latin scripts in templates with the same bundled fonts.
6. Version history per document.

   *Built in M4:* writing starts when the user presses **Prepare documents**, not by itself (the queue is M7), and "resume after restart" is on the job in the Jobs screen until History exists (M7). The model points to resume entries; code fills in the facts. Fit is decided by code from quotes the model gives, one request per resume. Letters are grouped into styles by code; Word files give margins and text size, PDFs no layout. After approval the run ends; changing the documents starts again at the review with the saved versions.

**Acceptance criteria**
- For a fixture job and resume, the output passes the truthfulness check, and an injected fake employer is caught and sent back to `tailor_resume` (graph test with a fake model).
- Killing the app during `write_cover_letter` and restarting resumes at that node without re-running `tailor_resume` (E2E test).
- The graph always stops at `review_documents` before exporting (graph test).
- Uploading two clearly different fixture letters produces two styles and asks the user to name them and pick a default; a generated letter follows the chosen style's structure and sign-off, and never contains company names or long passages from the samples (tests with a fake model plus an opt-in live eval).
- An obvious mismatch (fixture: a software developer's resume against a physician job requiring a medical license) interrupts at `fit_check` before any tailoring call; adding a matching resume re-assesses and continues; a good-fit fixture passes through with no interruption (graph tests with a fake model, plus an opt-in live-model eval).
- Two applications run back to back share no context: no model request for the second contains text unique to the first (graph test with recorded requests).
- PDF text can be copied and read in order (ATS check: extract text from the generated PDF in a test and compare).
- DOCX opens in Word and LibreOffice without warnings (manual check).
- Generating both documents shows streaming progress and cost.

### M5. Personal data and answer bank
**Tasks**
1. Encrypted database (SQLCipher-compatible build, key in `safeStorage`) or field-level encryption fallback; migrate to the personal-data tables in section 8.
2. **Settings → Personal data** with the 10 categories as sub-pages: repeatable entries (jobs, schools, phones, emails, links, certifications, skills), custom links with label and URL, custom fields, EEO with "Decline to self-identify" defaults, and per-item delete. Accessible forms with visible labels, error messages and keyboard support.
3. "Import from resume" with per-item confirmation; item source and last-used tracking.
4. Field-label synonym table for all 18 languages mapping form labels to personal-data keys; AI classification only for unmatched fields.
5. Answer bank: list, search, edit, delete, optional company scope; normalized matching (embedding match later if needed).
6. `draft_answer` for open-ended questions using only stored facts, with a truth check against personal data and resumes.
7. Third-party provider notice (onboarding, Settings → Personal data, before the first agent run) with versioned acknowledgment.

*Built in M5:* the whole database and the checkpoints are encrypted with a key kept by `SecretsService`; without a safe keychain they stay plain and Your details says so. Personal data is one `personal_items` table with a zod schema for each kind, on a **Your details** screen in the main menu (Settings links there). Labels are matched by hand-written synonyms in 18 languages (`fill/field-labels.ts`) and fields answered by `fill/resolve.ts`, in code; AI classification of unmatched fields comes with the fill subgraph in M6. `draft_answer` is its own graph, used today by "Draft with Alex" in Open-ended answers. The provider notice is shown before the first Prepare documents; M6 adds it before the first fill.

**Acceptance criteria**
- *Moved to M6, which builds the mock site and the fill graph:* with a filled profile, the mock site's personal, employment, education, eligibility, availability and EEO fields are filled with zero questions to the user (E2E with a fake model). M5 checks the same in code: `resolveField` answers a fixture of common form fields with zero questions, in all 18 languages.
- *Moved to M6:* an unknown question triggers `ask_person`; choosing "Use and save" stores it in the suggested category, and the next application fills it without asking (E2E).
- A fill action without a valid source is blocked, and generated text in a factual field (date, yes/no, number, select) is rejected (unit tests).
- Prompts and snapshots sent to the model never contain the user's email, phone, street address, supervisor contacts or EEO answers (test that scans every recorded model request for the fixture values).
- The database file can't be read without the key (test opens it with plain SQLite and fails).
- EEO fields default to "Decline to self-identify", and Alex never fills them with anything the user didn't choose (unit test).
- The third-party notice appears when any task uses OpenRouter or a remote server, and doesn't appear in all-local mode (E2E).

### M6. Browser agent (Playwright MCP), optional feature
**Tasks**
0. Add the `choose_apply_mode` interrupt and the manual path (`open_job_in_browser`, `await_manual_outcome`) to the application graph, plus the "Browser agent" setting. Build the manual path first, so the app is complete without the agent.
1. `McpClient`: spawn bundled `@playwright/mcp` via `ELECTRON_RUN_AS_NODE`, connect over stdio, list tools, handle crash and restart, kill on app quit.
2. Browser detection: find Chrome/Edge; else offer a one-time Chromium download with progress.
3. Build the **fill subgraph** (`open_page`, `snapshot_page`, `plan_step`, `guard_action`, `execute_action`, `verify_step`, `draft_answer`, `ask_person` and `takeover` interrupts) and plug it into the application graph, followed by the `review_before_submit` interrupt and `record_outcome`.
4. `guard_action` in code: submit blocker (multilingual), domain allowlist with ask-to-continue, secret-typing blocker, step, cost and time budgets.
4b. Resume after restart: reopen the page, re-snapshot, skip fields already verified in `fillLog`.
5. Apply panel UI: live node log, question prompts from `ask_person` interrupts, take-over and resume, the `review_before_submit` state, and an "I submitted it" button.
6. Build a **local mock job application site** in `tests/fixtures/mock-ats/` (multi-step form, file uploads, dropdowns, radio groups, free-text questions, a fake final Submit button) for repeatable E2E tests.

**Acceptance criteria**
- On the mock site, the agent fills every field, uploads both PDFs, answers free-text questions, and stops at `review_before_submit` without clicking Submit (E2E test with a real model, run manually or nightly; unit tests with a scripted fake model run in CI).
- The submit blocker stops a direct attempt to click the final Submit button, in all 18 languages (table-driven unit test).
- The application graph can never reach `record_outcome` as "submitted" without passing `review_before_submit` or `await_manual_outcome` (graph test).
- With the browser agent set to "off", a user can go from job URL to tailored documents to "I submitted it" without Playwright MCP ever starting or any browser being downloaded (E2E test).
- Restarting the app mid-fill resumes the subgraph and does not refill or duplicate completed fields (E2E test on the mock site).
- Login or CAPTCHA pages trigger `request_human_takeover`.
- Cancelling mid-run stops the loop and leaves the browser open for the user.
- Manual test on at least one real Greenhouse and one real Lever posting reaches review.

### M7. Job queue and application tracker
**Tasks**
1. **Queue worker** (built in main as `QueueService`, since main owns the database and the runs; the harness worker still runs one graph at a time): runs one application graph at a time; on any interrupt parks the job as "Needs you" and starts the next; answered jobs go to the front; persists across restarts; pause, resume, reorder, remove; rate-limit and budget pauses with automatic resume; duplicate detection.
2. **Queue screen:** "Needs you" inbox at the top, then running, queued and done; per-item status and what it's waiting for; batch option when adding jobs ("Prepare documents only" / "Prepare and fill"); keyboard-accessible reordering.
3. OS notifications and badge count (no personal details in notification text), system tray option, power-save blocker only while a job is processing, and the queue size cap setting.
4. History list: company, role, status, dates, cost; filters and search.
5. Application detail: job summary, fit assessment, documents (open, re-export), agent run log, notes.
6. Status changes (submitted, interviewing, rejected, offer, not a match) and CSV export.

**Acceptance criteria**
- Adding three job URLs processes them one at a time; when the first hits an interrupt, the second starts immediately, and answering the first puts it next in line (graph + queue tests with a fake model).
- Quitting the app mid-queue and relaunching resumes exactly where it stopped, with parked jobs still waiting for the user (E2E).
- A 429 or budget limit pauses the queue with a message and resumes after the limit resets (unit test with a fake clock).
- Two queued jobs never run model calls at the same time, and no request for one job contains text unique to another (test with recorded requests).
- The queue screen is fully usable by keyboard and screen reader, including reordering (manual check plus axe).
- Every application created in M3–M6 appears in History with the right status and linked files; CSV export opens correctly in a spreadsheet app.

### M8. Translations and accessibility audit
**Tasks**
1. Run `i18n-translate` to draft all 17 non-English languages from the English strings with a strong model, giving it a glossary (resume, cover letter, application, OpenRouter, API key stay consistent) and context notes per key.
2. **AI translation only, no human reviewers** (for the app, the site and the blog). Instead, run automated quality checks in `i18n-translate` and in CI:
   - ICU placeholders, plurals and tags are preserved exactly; no missing or extra keys.
   - Glossary terms are used consistently ("Alex" is never translated).
   - A **back-translation check**: a second model translates each string back to English and flags meaning drift above a threshold; flagged strings are retranslated automatically.
   - Length check: strings that grow far beyond the English (common in German and Russian) are flagged for a layout check.
   - Portuguese variants must differ where expected (for example *ecrã*/*tela*, *ficheiro*/*arquivo*), and Egyptian Arabic must not be identical to Modern Standard Arabic.
   - Translate with a strong model and full context (screen name, purpose of the string, maximum length).
3. Add an in-app and site "Report a translation problem" link (opens a prefilled GitHub issue or email to carlos@quanhex.com) so users can flag bad strings; fixes go through the same AI pipeline.
4. Visual QA of every screen in all 18 languages: text expansion (German, Russian), tall scripts (Devanagari, Bengali, Telugu, Urdu Nastaliq), and mirrored RTL layout including icons that imply direction (arrows, back buttons; logos and media icons are not mirrored).
5. Full accessibility audit against WCAG 2.2 AA: keyboard-only walkthrough of every flow, screen-reader passes on NVDA (Windows), VoiceOver (macOS) and Orca (Linux), contrast check of both themes and high contrast, 200% text, reduced motion.
6. Add axe-core E2E checks for every route in light, dark, LTR and RTL.

**Acceptance criteria**
- `i18n-check` passes for all 18 languages (no missing keys, valid ICU plurals).
- Every route has zero axe violations in light, dark, LTR and RTL.
- A user can complete onboarding, create an application and reach the agent's review step using only the keyboard, and using only a screen reader (manual check on each OS).
- No text is cut off or overlapping in any language at 100% and 200% font size (screenshot review).

### M9. Packaging, updates and release
**Tasks**
1. electron-builder config for all targets; `asarUnpack` for `@playwright/mcp` and native modules.
2. Release workflow on tag: build on three OSes, upload artifacts to a draft GitHub Release.
3. electron-updater with "check for updates" in Settings and an opt-out.
4. Optional signing hooks (macOS notarization, Windows signing) driven by CI secrets, skipped when secrets are absent.
5. README with install instructions per OS, including unsigned-app steps.

**Acceptance criteria**
- Installers install and launch on a clean Windows 11, macOS (Apple Silicon) and Ubuntu machine/VM.
- Playwright MCP starts from the packaged app on all three (no system Node installed).
- An update from version N to N+1 works on at least one OS.

### M10. Hardening and polish
**Tasks**
1. Error boundaries, offline handling, friendly OpenRouter error messages.
2. Data export and delete-all.
3. Accessibility regression: keep the axe checks in CI and re-run a screen-reader pass on any new screen.
4. Harness eval suite (section 6): about 10 job/resume pairs, several runs each, measuring schema-pass rate, truth-check pass rate, keyword coverage and run-to-run variance, with length limits checked, including documents in at least 5 languages (one RTL). Run it against both OpenRouter models and the recommended local models, and include browser-agent runs on the mock site to decide which local models are recommended for job applying.
5. Run Electron security checklist review and fix findings.

**Acceptance criteria**
- No high-severity findings in a security review.
- The harness eval suite meets agreed thresholds with the default models (for example 100% schema pass, 100% truth-check pass after retries).

### M11. Legal documents and marketing site
Run this alongside M9 and finish it before the first public release.

**Tasks**
1. Draft `legal/terms.md` and `legal/privacy.md` from the outlines in section 12, with version front matter. Mark them **"DRAFT: needs legal review"** until a lawyer signs off.
2. In the app: the accept step in onboarding, `accepted_terms_version` / `accepted_at` in settings, the re-accept flow when the terms version changes, the accessible legal reading view, and Settings → About and legal with generated third-party license list.
3. Scaffold `site/` with Astro and Tailwind, sharing tokens and fonts with the app; build Home (with the "Private by design" band), Privacy by design, Download, FAQ, Privacy Policy, User Agreement, Accessibility statement and Changelog pages.
4. Download buttons that read the latest GitHub Release (version, file links, SHA-256 checksums) and highlight the visitor's OS.
5. GitHub Actions: build and deploy the site on push to `main` and after each release; run axe and Lighthouse checks.
6. Custom domain and HTTPS; add the site's domain to the app's external-link allowlist.
7. **Buy me a coffee:** set up the payment link (`SUPPORT_URL` config), the Settings card, sidebar link and one-time banner in the app, the website header/footer link and Home section, allowlist the provider domain, and add the tip clauses to both legal documents.
8. **Email opt-in:** Cloudflare Worker with `/signup` and `/delete` backed by D1 (validation, de-duplication, rate limit, Turnstile for the site); the website form; the onboarding step and Settings → Email in the app; Privacy Policy section; Worker unit tests; a short README on exporting the list.
9. **Site languages:** Astro i18n routing for all 18 languages, `hreflang` and per-language sitemap, the root-only `Accept-Language` redirect (Cloudflare Pages Function) that respects a saved choice, the header/footer language switcher, RTL layout, per-script font subsets, and translation of all site pages using the shared glossary.
10. **Blog:** content collections per language with `translationKey`, the `pnpm blog:translate <slug>` script and `pnpm site:check` (the writing workflow is in CLAUDE.md, "Writing blog posts"), "In English" fallback, per-language index, tags and RSS, and accessibility checks for posts.

**Acceptance criteria**
- A new user can't finish onboarding without accepting the current User Agreement; bumping its version in a test build asks again.
- The legal text in the app and on the site is identical for the same version (build-time check comparing rendered output from `legal/`).
- The site's download buttons point to the newest release for all three OSes, and checksums match the files (CI check).
- The site has zero axe violations and Lighthouse accessibility and performance of 95+, in light and dark mode.
- Visiting `/` with `Accept-Language: es` redirects to `/es/`; a deep link like `/blog/some-post` is never redirected; a language picked in the switcher is remembered on the next visit (E2E).
- Every site page exists in all 18 languages with correct `lang`, `dir` and `hreflang` tags, and the Arabic, Egyptian Arabic and Urdu pages are mirrored correctly (CI check plus screenshot review).
- A blog post written only in English appears in other languages' blog indexes with an "In English" label, and translated posts link to each other (build test).
- The site sets no cookies and loads no third-party trackers (CI check of built HTML and network requests). Turnstile loads only on the email form.
- The coffee button opens the payment page in the system browser from the app and the site; the banner appears once after the 3rd submitted application and never after "Don't show again" (E2E test).
- Sharing an email from the app and from the site both create one row in D1 with the consent version; removing it from Settings deletes the row (manual test).
- Skipping the email step sends no network request (E2E test with a request interceptor), and no secret appears anywhere in the app bundle or site build (CI grep).

---

## 14. How to run this plan in Claude Code

1. Create an empty repo, put `CLAUDE.md` (from this folder) and this file at `docs/IMPLEMENTATION_PLAN.md`.
2. Start each session with: *"Read docs/IMPLEMENTATION_PLAN.md and CLAUDE.md. Implement milestone M<n>. Work task by task, run lint/typecheck/tests after each task, and stop when the acceptance criteria pass."*
3. Use plan mode for M0, M1 (harness foundation), M4 and M6, which have the most design choices.
4. After each milestone, update the "Status" section in CLAUDE.md and commit.
5. Verify library versions and Playwright MCP flags against current docs when starting a milestone; they change often.

## 15. Open decisions for Carlos
- Which tip provider to use (Stripe Payment Link recommended, since Quanhex already uses Stripe; or Ko-fi / Buy Me a Coffee) and the suggested amounts.
- Keep or drop the "we may occasionally email you" sentence in the consent text (keeping it lets you email people later without asking again).
- Confirm Georgia as the governing law for the User Agreement (assumed, since Quanhex LLC is in Roswell, Georgia).
- A lawyer to review the User Agreement and Privacy Policy before launch.
- Buy GetHiredWithAlex.com (and any variants) before announcing the name.
- License (MIT vs AGPL-3.0), under Quanhex LLC.
- Run a quick trademark search for "Alex" and "Get Hired With Alex" in job and software categories (USPTO) before launch; "Alex" alone is a common name, so the full "Get Hired With Alex" phrase is the stronger brand to protect.
- Whether to pay for Apple notarization and Windows signing before the public launch.
- Which free models go first in the default preference list, and which paid models to suggest (pick after running the harness eval suite).
- Which local models to recommend per task and minimum hardware (pick after running the eval suite).
