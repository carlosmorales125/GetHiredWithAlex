---
title: 'Turn your gaming PC into a free AI worker for Alex'
description: 'Ollama and LM Studio run AI models on your own computer for free. How to set one up on a gaming PC and let Alex use it, there or over your home network.'
date: 2026-12-15
author: 'Quanhex'
tags: ['privacy']
translationKey: 'gaming-pc-ai-worker'
translatedFrom: null
draft: false
---

Alex needs an AI model to tailor your resume and write your cover letters. You can use OpenRouter's free models with a daily limit, or you can run the models yourself. If you have a gaming PC, you already own the most important part: a graphics card built to do a huge number of calculations at once, which is exactly what AI models need.

Two free programs, Ollama and LM Studio, turn that PC into a model server. Alex talks to either one. There is no cost per use, no daily limit, and when Alex runs on the same computer, nothing you write leaves it. This post walks through the setup, first with Alex on the gaming PC itself, then with Alex on your laptop and the gaming PC doing the AI work from across the room.

## Why a gaming PC works well

AI models are large files of numbers. To write a sentence, a model reads through those numbers again and again, and the graphics card's own memory is where it does that fastest. A model that fits in your graphics card's memory runs quickly; one that doesn't fit spills into your computer's main memory and slows down a lot.

That is the trade-off to keep in mind: larger models usually write better and run slower, and they need more memory. Both programs show each model's download size, and Alex suggests models that fit your computer. Small models are a fine way to start, but they make more mistakes. Alex's checks catch many of them, such as a name or number that isn't in your resume, and send the work back, so a stronger model saves you time.

## Step 1: Install Ollama or LM Studio

You need only one of them. Both are free.

- **[Ollama](https://ollama.com/download)** runs in the background without a window of its own. It is the simplest choice if you just want Alex to work: Alex can download models into it for you.
- **[LM Studio](https://lmstudio.ai)** is an app with a window, where you can browse models, try them in a chat, and see how fast they run. It is a good choice if you like to compare models yourself.

Install the one you prefer for Windows, macOS or Linux, and open it once.

## Step 2: Get a model

**With Ollama,** let Alex do it. In Alex, open Settings, then **Models on your computer**, and choose **Use models on my computer**. Alex finds Ollama, lists the models that fit your computer under **Download a model**, and shows each download's size before anything starts. Pick one and wait for it to finish.

**With LM Studio,** download a model in LM Studio's own search, then load it. Alex lists the models LM Studio has.

Either way, use **Test** next to a model in Alex. The test checks what the model can do, such as giving answers in the exact format Alex needs, and Alex uses the result to decide which tasks the model can take on.

## Step 3: Let Alex use it

If Alex is on the gaming PC, you are almost done. Alex looks for Ollama and LM Studio at their usual addresses on the same computer and offers to use whichever one is running. Then open **AI models** in Settings: models that run there are marked "On your computer, free and private", and you can choose one for each task, or let Alex choose.

LM Studio needs one extra step: its local server must be running. Turn it on in LM Studio's developer settings, as [LM Studio's server guide](https://lmstudio.ai/docs/developer/core/server) explains.

## Using the gaming PC from your laptop

Maybe you'd rather apply from your laptop on the couch while the gaming PC does the heavy lifting. Alex can use a model server on another computer in your home network.

1. **Let the server accept connections from your network.** Out of the box, both programs only answer the computer they run on. In LM Studio, turn on **Serve on Local Network** in the server settings. For Ollama, set the `OLLAMA_HOST` setting to `0.0.0.0`, as [Ollama's FAQ](https://docs.ollama.com/faq) explains for Windows, macOS and Linux, and restart Ollama. Your system's firewall may ask whether to allow this; allow it for your private home network only.
2. **Find the gaming PC's address** on your network. It usually looks like `192.168.1.20`.
3. **Connect Alex on the laptop.** In Settings, **Models on your computer**, choose the program, then enter the address with the program's port: `http://192.168.1.20:11434` for Ollama, or `http://192.168.1.20:1234` for LM Studio. Choose **Connect**.

Keep the gaming PC on and awake while Alex works. If it goes to sleep, Alex says that the program doesn't answer and waits; wake the PC, open the program if needed, then continue.

## What stays private

When Alex and the model run on the same computer, your resume and the job posting never leave it. That is the only setup Alex calls private.

When the model runs on another computer, Alex says so plainly: "This is another computer on your network. Your resume and the job description will be sent to it." On your own home network, that computer is yours, but the connection isn't encrypted, so only use it on a network you trust, never on public Wi-Fi. Alex never sends a resume over the internet to an address without `https://`.

Either way, your contact details, address and equal-opportunity answers from Your details are replaced with placeholders before any model sees a request, and Alex fills in the real values on the computer it runs on.

One thing to watch with Ollama: it also offers cloud models, which run on Ollama's servers instead of your PC. Alex marks them "Runs on the internet, through the program on your computer", so you can tell them apart. If privacy is the reason you set up the gaming PC, choose models without that label.

## Try it

A gaming PC that sits idle between matches can write your next cover letter for free. [Download Alex](/download), install Ollama or LM Studio, and give it a try. To see exactly what Alex sends where, read the [privacy by design page](/privacy-by-design).
