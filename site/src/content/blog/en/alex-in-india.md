---
title: 'Alex now works for job applications in India'
description: 'Alex now fills Indian job forms: PIN codes, states, +91 numbers and notice period. Aadhaar, PAN, category and date of birth stay with you.'
date: 2026-12-16
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-india'
translatedFrom: null
draft: false
---

Until now, Alex's personal details and form filling were built for job applications in the United States. Alex could already write your resume and cover letter in Hindi, Marathi, Telugu, Bengali, Urdu or English, but an Indian application form was a different story. It asks for a PIN code instead of a ZIP code and a state from India's own list. It may ask for your notice period and your CTC. And it often asks for things a US form never does: your Aadhaar number, your PAN, your reservation category, your father's name.

This release changes that. Alex now knows how Indian job forms are put together, fills in what it can from your details, and hands the rest back to you on purpose. This post explains what works, what Alex leaves to you and why, and how you can help us get it right.

## What works for applications in India

**Your details, in the Indian shape.** In Settings, or during the first setup, you can pick India as your home country. Your details then asks for your address the way Indian forms do: address, city, PIN code and state. Alex also checks phone numbers against India's numbering plan and tells you when a number doesn't look like an Indian one.

**Alex knows when a job is in India.** When you add a job, Alex works out its country from the posting's location, such as "Pune" or "Bengaluru, Karnataka", and from the site it is on. That matters, because the job's country decides how Alex treats the form and your resume, even when you live somewhere else.

**Form labels in six languages.** Indian forms are often in English, and sometimes in Hindi or another Indian language. Alex recognizes the fields of an Indian form in English, Hindi, Marathi, Telugu, Bengali and Urdu.

**What Alex fills in.** When you choose "Fill it for me", Alex fills the fields it has a clear answer for in Your details: your name, email, mobile number, address, city, state and PIN code, your notice period and your expected CTC. Next to every answer, the review shows where it came from.

**Your current CTC is your call.** A form that asks for your _current_ CTC or last drawn salary gets a question to you, never a guess. Alex won't fill in the pay you are asking for as if it were the pay you have now, because that answer would be untrue.

**Your resume, for an Indian job.** Exported resumes for a job in India use A4 paper, unless you chose a paper size in Settings. When you review documents for a job in India, Alex adds a short note that it leaves a photo and a date of birth off your resume. Whether to include them is your choice: if you want them, add them yourself in the Word file Alex saves.

## What Alex leaves to you, and why

Some questions on Indian forms are about who you are, not what you can do. Alex doesn't answer them for you:

- **ID numbers:** Aadhaar, PAN, voter ID (EPIC), UAN, passport and driving licence numbers. Aadhaar, for example, is a 12-digit number issued by the [Unique Identification Authority of India](https://uidai.gov.in/en/about-aadhaar).
- **Personal and sensitive questions:** reservation category or caste, religion, your father's, mother's, guardian's or spouse's name, marital status, date of birth, nationality, domicile and gender.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the field's own label from the form. You type those answers yourself, in the browser window, before you click Submit.

Why not just save them once and fill them every time? Because they are exactly the details you would least want leaked, and the ones that are easiest to get wrong without you noticing:

- **ID numbers and dates of birth are never stored.** Alex has never kept government ID numbers or dates of birth, and that hasn't changed for India. What Alex never keeps can't leak from Alex's data, and Alex never fills them in for you.
- **Answers to sensitive questions are never stored either.** When Alex recognizes a question as asking for your reservation category or caste, your religion, or a parent's, guardian's or spouse's name, it never saves your answer and never asks an AI model to draft one.
- **US equal-opportunity answers stay on US forms.** If you saved answers to US voluntary self-identification questions, Alex uses them only on forms for jobs it places in the United States: from the posting's location, or, when the posting doesn't name a place, from the site, the form's language or your own country. When Alex can't tell where a job is, it treats it as not in the United States. An Indian form's Gender question is always yours to answer.

Everything else works as before. The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders such as `{{phone.primary}}` instead of your contact details and address, and Alex puts the real values in on your computer. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

Nothing about this release changes the most important rule: **Alex never submits an application.** Alex stops before the final button, shows you what it filled in and where each answer came from, and lists what you still need to fill in yourself. You check everything in the browser window and click Submit when you are ready.

The browser agent is also optional. If you would rather fill Indian forms by hand, Alex still writes your tailored resume and cover letter, and you send them yourself.

## Not yet checked by someone in India

We built India's support from official and public sources, such as the UIDAI and Income Tax Department sites, a large Indian job board's guides for employers, and an article about a government exam's application form. Each source is listed in Alex's code with the date we looked it up. Some official pages couldn't be read automatically, and the Hindi, Marathi, Telugu, Bengali and Urdu labels haven't been checked yet by someone who speaks those languages and fills these forms.

That is why Your details shows a note when India is your home country: "These details for India haven't been checked by someone who lives there yet." Next to it is a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing.

If you live in India and something looks wrong, such as a field Alex doesn't recognize, a label in your language it misreads, or a question it should have left to you, please tell us. A one-line email with the field's label helps.

## What's next

India is the first country after the United States. Each new country comes as its own release, researched from its own sources and announced here on the blog. We plan to add Japan, Brazil, Egypt, Indonesia and Vietnam next, then Bangladesh and Pakistan.

## In short

Alex now fills Indian job application forms with your address, PIN code, state, mobile number and notice period, in English and five Indian languages. It asks you for your current CTC, leaves ID numbers and sensitive questions for you to fill in yourself, and never keeps your ID numbers or date of birth. It still never clicks Submit.

[Download Alex](/download) to try it on your next application in India, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
