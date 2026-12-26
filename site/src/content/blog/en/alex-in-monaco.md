---
title: 'Alex now works for job applications in Monaco'
description: 'Alex now fills job forms in Monaco, in French or English. Your matricule, nationality and place in the order of hiring stay with you.'
date: 2026-12-26
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-monaco'
translatedFrom: null
draft: false
---

Many people who work in Monaco live in France or Italy, and their application forms show it: they ask for your nationality, your carte de séjour, your matricule at the social security funds, and sometimes your place in the Principality's order of hiring. Until now, filling them in was up to you.

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Monaco

**Your details, with Monaco as home, or not.** In Settings, or during the first setup, you can pick Monaco as your home country. Alex then tells you when a phone number doesn't look like a Monegasque one. If you live in Nice or Ventimiglia, keep your own country: Alex goes by the job's country when it reads the form, and fills in the address you saved.

**Alex knows when a job is in Monaco.** Alex works out a job's country from the posting's location, such as "Monaco" or "Monte-Carlo", and from sites whose address ends in `.mc`. "MC" alone is also the Italian province of Macerata, so Alex doesn't guess from it, and "Monaco di Baviera" is Munich.

**Your address, the way it is written there.** "Adresse" gets the house number before the street, as in "1 avenue de l'Hermitage", and "Code postal", "Ville" and "Pays" fill too. Your details doesn't keep the quartier, such as Fontvieille, or a French département, so Alex asks you for those.

**The right name in the right field.** "Nom" gets your family name and "Prénoms" all your given names. "Nom de naissance" and "Nom d'usage" can be two different names, so Alex asks you instead of filling in the same one twice.

**The pay you want, not the pay you have.** "Prétentions salariales" gets the pay you want from Your details. "Salaire actuel" is always asked, and so is a bare "Salaire", which can mean either.

**What else Alex fills in.** When you choose "Fill it for me", Alex also fills your email and your phone number, on forms in French or English. Next to every answer, the review shows where it came from.

**Your CV.** Exported CVs for a job in Monaco use [A4 paper](https://en.wikipedia.org/wiki/ISO_216), unless you chose a paper size in Settings. We found no reputable source on whether employers in Monaco expect a photo or date of birth, so the review adds no note, and Alex leaves both out.

## What Alex leaves to you, and why

- **ID numbers and bank details:** your matricule at the social security funds (CCSS, CAR, CMRC, CAMTI or CARTI), your identity card, resident card, passport and driving licence numbers, and your RIB or IBAN. French numbers, such as a numéro de sécurité sociale, stay with you too.
- **Who you are:** your civilité, gender, nationality, origin, religion, politics, union membership and sexual orientation.
- **Your place in the order of hiring:** whether you are Monegasque, married to a Monegasque or a resident, and your carte de résident or carte de séjour.
- **Your health and family:** a disability, pregnancy, your date and place of birth, your age, your situation familiale and your children.

The order of hiring is particular to Monaco. As the law firm CMS explains in its [guide to hiring from abroad](https://cms.law/fr/mco/publication/embauche-de-talents-etrangers-a-monaco), Monegasques come first, with their spouses and children, then residents, then people who live in the neighbouring communes. Anyone else needs a work permit, which the employer applies for. An employer may therefore have a good reason to ask, but the answer tells your nationality and your family situation, so Alex leaves it to you.

Monaco's data protection law, [Law 1.565 of 3 December 2024](https://legimonaco.mc/tnc/loi/2024/12-03-1.565/), counts your origin, politics, religion, union membership, health and sex life among sensitive data. The rest of the list is Alex's own rule, the same in every country.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Alex is built never to keep government ID numbers, payment details or dates of birth. The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Postuler" or "Envoyer ma candidature"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes.

## Not yet checked by someone in Monaco

We built Monaco's support from public sources, such as the law above, a form of the [social security funds](https://www.caisses-sociales.mc/content/download/1707/file/Changement_Adresse.pdf) and the postal union's address guide. Each is listed in Alex's code with the date we read it. We found few public application forms from employers in Monaco, so many labels come from forms used in France. Nobody who lives or works in Monaco has checked them yet.

That is why Your details shows a note when Monaco is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps.

## What's next

This release also adds [France](/blog/alex-in-france), [Canada](/blog/alex-in-canada), [Haiti](/blog/alex-in-haiti), [Ivory Coast](/blog/alex-in-ivory-coast) and [Senegal](/blog/alex-in-senegal). Other French-speaking countries come next.

## In short

Alex now fills job forms in Monaco with your name, email, phone, address and the pay you want. Your nom d'usage and current pay are asked. Your matricule, nationality, place in the order of hiring and other personal answers stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in Monaco, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
