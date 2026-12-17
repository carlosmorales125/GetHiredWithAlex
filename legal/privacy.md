---
title: 'Privacy Policy'
version: '2026-12-16'
effective_date: '2026-12-16'
summary: 'First version.'
draft: true
---

> **DRAFT: needs legal review.** This text hasn't been reviewed by a lawyer yet.

This policy explains what happens to your information when you use the Alex desktop app ("Alex") and the website GetHiredWithAlex.com. Both are made by **Quanhex LLC** ("Quanhex", "we", "us"), Roswell, Georgia, USA.

## 1. The short version

- **No account, no login, no telemetry, no analytics.** Alex doesn't tell us how you use it.
- **Your data stays on your computer.** Your resumes, details, applications, history and keys are stored on your computer, and we never receive them.
- **Information leaves your computer only when you choose a service that needs it**, such as an AI provider on the internet or a job site you open. This policy lists each one.
- **Your email, only if you share it.** It's optional, and you can remove it at any time.

## 2. What stays on your computer

Alex keeps everything it knows in two places on your computer:

- **Its data folder:**
  - Windows: `%APPDATA%\Alex`
  - macOS: `~/Library/Application Support/Alex`
  - Linux: `~/.config/Alex`

  It holds Alex's database, saved work, settings, keys, and the browser profile of the browser agent.

- **Its documents folder** (`Documents/Alex`). It holds the original files you added and the resumes and cover letters Alex exports.

**Encryption.** Alex's database and saved work are encrypted. The key is kept in your system's keychain: Keychain on macOS, the Data Protection API on Windows, and the secret service on Linux. Your OpenRouter key and the key of a server you set up are encrypted the same way.

**Where encryption doesn't apply:**

- On Linux without a keyring, Alex can't encrypt, keeps its data unencrypted, and tells you so.
- The files in `Documents/Alex` are ordinary files and aren't encrypted. That includes the originals you added and the documents Alex exports.

**Your details** (Settings → Your details) are kept on your computer only:

- your contact details, address, work history, references, saved answers, and the answers to equal-opportunity questions you choose to give;
- Alex never stores government ID numbers, dates of birth, payment details or passwords;
- when Alex recognizes a form question as asking for your reservation category or caste, your religion, or a parent's, guardian's or spouse's name, it never keeps your answer and never sends it to an AI provider: you fill it in yourself;
- your answers to US equal-opportunity questions are used only on forms for jobs Alex places in the United States: from the posting's location, or, when the posting doesn't name a place, from the site, the form's language or your own country. When Alex can't tell where a job is, it treats it as not in the United States.

## 3. When information leaves your computer

Each of these happens only when you use the feature.

### AI providers

Alex's AI work runs where you choose, task by task.

- **On your computer, or on a server you set up** (Ollama, LM Studio or another server). Requests go to the address you entered. With a server on your own computer, nothing leaves it. Ollama can pass a request on to Ollama's own cloud if you choose one of its cloud models, and it downloads the models you ask for from Ollama.
- **OpenRouter** (openrouter.ai), which passes each request to the provider of the model you chose. When you sign in, Alex receives a key from OpenRouter, checks it, and reads the list of models and prices. Requests to OpenRouter include what the task needs:
  - your resume text;
  - the job postings you add;
  - your past cover letters, used as style examples, with the names and contact details Alex finds in them removed first;
  - your work history, skills and education, and your answers to open-ended questions on job forms;
  - the content of the job pages the browser agent reads.

  **Alex never sends an AI provider the contact details, address and references' contact details you keep in Your details, or your equal-opportunity answers.** The AI sees placeholders such as `{{phone.primary}}`, and Alex fills in the real values on your computer. Alex also removes the contact details it finds in your resumes before they go to a provider (see below).

  Alex shows you a notice before the first time it sends this kind of information to a provider on the internet.

  OpenRouter and the model providers handle your requests under their own privacy policies. **Free models may log your requests or use them for training**, depending on the provider and on your [OpenRouter privacy settings](https://openrouter.ai/settings/privacy). Quanhex never receives these requests.

Alex finds names and contact details with rules, so it can miss some, especially in unusual formats. Read what Alex shows you before you use a provider on the internet.

### Job sites

- **Pages you add.** Alex reads the pages of the jobs you add. For Greenhouse, Lever, Ashby and Workday postings, it reads the same information from those sites' public data addresses. The sites see an ordinary visit from your computer.
- **The browser agent** (optional). It opens job sites in a browser on your computer, and those sites see what it does and what it types into their forms, as if you had typed it. Its browser profile keeps your job-site sign-ins on your computer. You can erase them under Settings → "Forget browser sign-ins".
- **A browser for the agent.** The agent uses Chrome or Edge if you have one. If you don't, it can download Chromium from `cdn.playwright.dev`, which may fetch FFmpeg from `playwright.download.prss.microsoft.com`. That happens once, and only after you agree.

### Updates

Alex checks GitHub (github.com) for new versions when it starts and once a day, and downloads only what that check finds. GitHub sees your IP address and the version you asked for. Alex sends the same anonymous ID from every copy, so GitHub can't recognize your copy. You can turn the checks off under Settings → Updates.

### Your email (only if you share it)

If you choose to share your email address, in Alex or on our website, we receive:

- your email address;
- the time you agreed;
- the version of the consent text you agreed to;
- where you shared it (the app or the website);
- your language.

The consent text says: "Share your email with Quanhex LLC so we know who's using Alex. We may occasionally email you about important updates; you can opt out anytime."

- **Storage.** We store it with Cloudflare (Cloudflare D1), keep it until you remove it, and **never sell or share it**.
- **Emails.** We send no emails for now. If we ever do, each one will have a way to opt out.
- **Removing it.** Settings → Email in Alex removes what that computer shared. To remove your address everywhere, including what you shared on the website, write to [carlos@quanhex.com](mailto:carlos@quanhex.com).
- **Your IP address.** When you share or remove an email, our server sees your IP address. It uses the address only to limit repeated requests, and doesn't store it with your email.

### Tips

If you send a tip ("Buy Me a Coffee"), you pay on Stripe's page, under [Stripe's privacy policy](https://stripe.com/privacy). Alex and our website never see your payment details. We receive only what Stripe shares with merchants, such as your name, email and the amount.

### Things Alex opens for you

Links in Alex open in your own browser, and "Report a translation problem" opens your own email app. Alex itself sends nothing.

## 4. Your choices: export and delete

- **Export.** Settings → Your data → "Export all data" saves everything Alex keeps about you in one zip file: every table of its database, and the files in `Documents/Alex`. Your keys and Alex's saved work in progress aren't included. **The zip file isn't encrypted**, so keep it somewhere safe.
- **Delete.** Settings → Your data → "Delete all data" deletes everything Alex keeps on this computer, including the browser sign-ins and update ID. It deletes the `Documents/Alex` folder only if you tick that option.
- **Start over.** If Alex can't read its data, for example after its key was lost, it offers to start over. The files it can't read are moved aside into the data folder, not deleted.
- **Uninstalling.** Uninstalling Alex doesn't delete its data folder or `Documents/Alex`. Delete them yourself if you want them gone, or use "Delete all data" first.

## 5. Our website

- **No cookies, analytics or trackers.** GetHiredWithAlex.com sets no cookies and uses no analytics or trackers.
- **Your language.** If you pick a language, your browser remembers it in its local storage. That stays on your device.
- **Hosting.** The site is hosted by Cloudflare. Like any web host, Cloudflare processes your IP address to deliver the pages and protect the site.
- **The email form** uses Cloudflare Turnstile, which checks that you're a person. It loads only on that form, under [Cloudflare's privacy policy](https://www.cloudflare.com/privacypolicy/).
- **Downloads.** Download links point to GitHub, which sees your IP address when you download.

## 6. Children

Alex and the website aren't meant for anyone under 16, and we don't knowingly collect information from them.

## 7. If you're in the European Economic Area or the UK (GDPR)

Your email, if you share it, is the only personal data we collect and control:

- **Legal basis:** your consent.
- **Your rights:** you can withdraw your consent at any time, and ask us for access, correction, deletion or a copy of it.
- **Where it's stored:** with Cloudflare, which may store it outside your country under its standard data protection terms.
- **Complaints:** you can complain to your data protection authority.

Everything else Alex handles stays on your computer and under your control. We never receive it.

## 8. If you're in California (CCPA/CPRA)

We collect only the email information described above, from you, to know who uses Alex and, if you agreed, to send occasional updates. **We don't sell or share personal information**, and we don't use it for targeted advertising. You have the right to know, delete and correct it, and we won't treat you differently for using those rights. Write to [carlos@quanhex.com](mailto:carlos@quanhex.com).

## 9. Changes to this policy

When this policy changes, it gets a new date at the top, and Alex shows you a notice the next time it starts.

## 10. Contact

- Quanhex LLC, Roswell, Georgia, USA
- Email: [carlos@quanhex.com](mailto:carlos@quanhex.com)
