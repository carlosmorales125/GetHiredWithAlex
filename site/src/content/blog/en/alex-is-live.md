---
title: 'Alex is live: free, open source, and private'
description: 'Alex, a free desktop app that tailors your resume and cover letter with AI, is out for Windows, macOS and Linux. Here is what it does and how it is built.'
date: 2026-12-14
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-is-live'
translatedFrom: null
draft: false
---

Applying for jobs takes a lot of retyping. Every posting wants a resume shaped a little differently, a cover letter written for that company, and a form that asks for your address for the tenth time this week. AI tools can help, but most of them want an account, a monthly fee, and a copy of your whole work history on their servers.

Alex is our answer to that. It is a desktop app for Windows, macOS and Linux that tailors your resume and cover letter to each job with AI, and can fill in the application form for you in a real browser, stopping before it sends anything. Today it is out for everyone to download. This post explains what Alex does, why it costs nothing, how it keeps your details on your computer, and what it is built with.

## What Alex does

- **Reads the job.** Paste a link or the text of a posting, and Alex pulls out the title, the company and what the job asks for.
- **Checks the fit first.** Before writing anything, Alex compares the job's stated requirements with your resume. If a hard requirement is missing, such as a license or a degree, it tells you and lets you pick another resume or stop.
- **Tailors your resume and writes a cover letter.** Alex rephrases, reorders and emphasizes what is already in your resume. It never invents employers, titles, dates, degrees, skills or numbers: checks in code make sure the names and numbers it writes come from your resume or the job posting, and send the work back when they don't.
- **Lets you review everything.** You can edit any part, ask for a rewrite with a wish ("shorter", "more about leadership"), and approve. Alex then saves the documents as PDF and Word files.
- **Fills the application, if you want.** With "Fill it for me", Alex opens the job's application form in a browser and fills in what it has a clear answer for. It never clicks Submit: you review every value and send the application yourself. If you prefer to apply by hand, everything else works without this part.
- **Keeps track.** A queue works through the jobs you add, one at a time, and History shows every application with its status and cost.

Alex works in 18 languages, including Arabic and Urdu written right to left, with light and dark mode and support for screen readers and keyboard-only use.

## Why it is free

There is no subscription, no account and no sign-in. You download Alex and use it. The AI work runs in one of two places, and you choose:

- **On your own computer**, with a free program such as [Ollama](https://ollama.com/download) or [LM Studio](https://lmstudio.ai). There is no cost per use. Our next post explains how a gaming PC can do this work.
- **Through OpenRouter**, with your own key. [OpenRouter](https://openrouter.ai) offers free models with a [daily limit](https://openrouter.ai/docs/api/reference/limits), and Alex chooses free models unless you pick others. If you choose a paid model instead, Alex shows its estimated cost from OpenRouter's live prices when you choose it.

Alex is open source under the [AGPL-3.0 license](https://github.com/carlosmorales125/GetHiredWithAlex/blob/main/LICENSE), and its code is [on GitHub](https://github.com/carlosmorales125/GetHiredWithAlex). If Alex helps you and you would like to give something back, you will soon be able to support Alex with a tip on the [support page](/support). A tip will never be required, and it unlocks nothing.

## How Alex keeps your details private

Your resumes, your details and your applications are kept on your computer, in a database Alex encrypts with a key stored in your system's keychain (on Linux, this needs a keyring; without one, Alex tells you its data isn't encrypted). There is no Alex server that holds your data.

When Alex asks an AI model to write, the model gets what the task needs: your resume and the job posting. Your contact details, address and equal-opportunity answers saved in Your details are replaced with placeholders before anything is sent, and Alex puts the real values back on your computer. Contact details inside a resume's text are found by rules, which can miss some, so it is worth checking your resume before you start.

Some things Alex never stores at all: government ID numbers, your date of birth, payment details and passwords. When a form asks for one of them, Alex leaves the field empty and lists it for you to fill in yourself.

Alex has no telemetry and no tracking. It connects only to the AI service you chose, the job sites you open, the update check on GitHub, a one-time browser download if you agree to it, and, only if you sign up, our email list. The [privacy by design page](/privacy-by-design) explains every connection in plain language.

## What it is built with

For the technically curious, here is what is inside Alex:

- **[Electron](https://www.electronjs.org)**, **React** and **TypeScript** for the desktop app, so one codebase runs on Windows, macOS and Linux.
- **[LangGraph.js](https://langchain-ai.github.io/langgraphjs/)** for the AI work. Every job runs as an explicit graph of steps, saved to disk after each one, so Alex can pause to ask you something and carry on later, even after a restart.
- **SQLite**, encrypted, for your data and for those saved steps.
- **[Playwright MCP](https://github.com/microsoft/playwright-mcp)** for filling forms in a real browser, behind a check in code that blocks every click that could send an application.
- **OpenRouter, Ollama and LM Studio** as interchangeable AI providers: every feature works with any of them, or a mix.
- **Astro** for this website, which is also in 18 languages, served by Cloudflare Pages. Updates are downloaded from GitHub Releases.

Rules that matter for your privacy and for the truth of your documents live in code, not in prompts: what may be sent to a model, what may be typed into a form, and what counts as a fact.

## A first release

This is Alex's first public release, and it is honest to say what is still rough:

- The installers are not signed yet, so Windows and macOS show a warning the first time you open Alex. The [download page](/download) explains how to get past it.
- Form filling is built for applications in the United States first. Other countries are coming one at a time, each with its own post on this blog.
- Small AI models make more mistakes than large ones. Alex's checks catch many of them and send the work back, but read every document before you send it.

If something doesn't work the way you expect, tell us through the [support page](/support).

## Try it

Alex helps you apply; it can't promise you a job. What it can do is take the retyping off your plate, so you can spend your time on the applications that matter. [Download Alex](/download) for Windows, macOS or Linux, and read how it keeps your details on your computer on the [privacy by design page](/privacy-by-design).
