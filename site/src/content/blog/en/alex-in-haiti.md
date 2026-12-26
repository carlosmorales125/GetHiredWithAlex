---
title: 'Alex now works for job applications in Haiti'
description: 'Alex now fills Haitian job forms in French, with your quartier, commune and département. Your NIF, NINU and personal answers stay with you.'
date: 2026-12-26
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-haiti'
translatedFrom: null
draft: false
---

Alex could already write your CV and cover letter in French, but filling in a Haitian application form was still up to you. Those forms ask for your NIF or your national identification number, for an address with its commune and département, and often for details of your family that have nothing to do with the job.

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Haiti

**Your address, part by part.** In Settings, or during the first setup, you can pick Haiti as your home country. Alex then asks your address with its quartier, commune, département and postal code, and fills each where a form asks for it. The postal code can be saved with its letters ("HT6120") or without. Your details doesn't keep the section communale, so Alex asks you for it.

**Alex knows when a job is in Haiti.** Alex works out a job's country from the posting's location, such as "Port-au-Prince", "Pétion-Ville" or "Delmas, Haïti", and from sites whose address ends in `.ht`. "Delmas" alone is also a place in South Africa, so Alex doesn't guess, and "Little Haiti, Miami, FL" is in the United States.

**The right name.** "Nom" gets your family name and "Prénom" your first name. "Nom de jeune fille" (maiden name) is asked, because it may be another name than the one you use now.

**The pay you want, not the pay you had.** "Prétentions salariales" gets the pay you want from Your details. A field for your current or last pay, such as "Dernier salaire", is always asked.

**What else Alex fills in.** When you choose "Fill it for me", Alex fills your email and phone number too. Next to every answer, the review shows where it came from.

**Your CV.** Exported resumes for a job in Haiti use US Letter paper, unless you chose a size in Settings. We found no list that says which paper Haiti uses, but the official forms we opened were in that size. We also found no source on whether employers expect a photo or date of birth, so the review adds no note, and Alex leaves both out.

## Forms in Haitian Creole

Alex reads forms in French and English, not yet in Haitian Creole. On a Creole form, Alex asks you about the labels it can't read. If an AI model places one of them, the review marks that answer. Alex doesn't click buttons it can't read, so you click those yourself.

## What Alex leaves to you, and why

- **ID numbers and bank details:** your NIF, NINU or CIN, passport, driving licence and ONA numbers, and your bank account.
- **Who you are:** your sex, nationality, ethnicity, religion, politics, union membership and sexual orientation.
- **Your health and family:** a disability, your health, pregnancy, your date and place of birth, your age, your état civil, your children, and questions about your parents.
- **Your record:** police certificates, arrests and convictions.

Haiti's [Constitution](https://www.constituteproject.org/constitution/Haiti_2012?lang=en) gives workers equal conditions and pay whatever their sex, beliefs, opinions and marital status. Even so, a [World Bank review](https://www.worldbank.org/content/dam/sites/wbl/documents/pilot/2024-nov-14/WBL24_2-0_Haiti.pdf) of 2024 found no Haitian rule against choosing between applicants by their marital status, children or age. Leaving these questions to you is Alex's own rule, the same in every country.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Alex is built never to keep government ID numbers, payment details or dates of birth. The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Postuler" or "Envoyer ma candidature"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes.

## Not yet checked by someone in Haiti

We built Haiti's support from public sources. Each is listed in Alex's code with the date we read it. Some we couldn't reach: we read about the Labour Code in guides, not in its own text, and we found only one real Haitian application form. Nobody who lives in Haiti and fills these forms has checked the labels yet.

That is why Your details shows a note when Haiti is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps.

## What's next

This release also adds [France](/blog/alex-in-france), [Monaco](/blog/alex-in-monaco), [Canada](/blog/alex-in-canada), [Ivory Coast](/blog/alex-in-ivory-coast) and [Senegal](/blog/alex-in-senegal). Other French-speaking countries come next.

## In short

Alex now fills Haitian job forms in French with your name, email, phone number, the pay you want, and your address with its quartier, commune and département. Your section communale and last pay are asked. Your NIF, NINU and other personal answers stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in Haiti, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
