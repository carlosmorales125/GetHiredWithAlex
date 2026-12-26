---
title: 'Alex now works for job applications in France'
description: 'Alex now fills French job forms, with your number before the street. Your social security number, RQTH and other personal answers stay with you.'
date: 2026-12-26
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-france'
translatedFrom: null
draft: false
---

Alex could already write your CV and lettre de motivation in French, but filling in a French application form was still up to you. Those forms ask for your "nom de naissance" beside your "nom", for the pay you have now beside the pay you want, and sometimes for a social security number long before anyone has hired you.

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in France

**Your details, with France as home.** In Settings, or during the first setup, you can pick France as your home country. Alex then tells you when a phone number doesn't look like a French one, and asks your address with its postal code and town.

**Alex knows when a job is in France.** Alex works out a job's country from the posting's location, such as "Lyon", "Nantes" or "Paris, France", and from sites whose address ends in `.fr`. "Paris, TX" is still the United States. "Saint-Denis" alone is a town near Paris and the capital of La Réunion, so Alex doesn't guess.

**Your address, the way French forms ask it.** "Adresse" gets the house number before the street, as in "12 bis rue de Rivoli". Forms that split it get "Numéro" and "Voie" apart, and "Complément d'adresse" gets your building or apartment. "Code postal", "Ville" and "Pays" fill too. Your details doesn't keep the département, the région or the arrondissement of a French address, so Alex asks you for those.

**The right name in the right field.** "Nom" gets your family name, "Prénom" your first name, and "Nom et prénom" both, in that order. "Nom de naissance" and "Nom d'usage" [can be two different names](https://www.service-public.gouv.fr/particuliers/vosdroits/F868), so Alex asks you instead of filling in the same one twice.

**The pay you want, not the pay you have.** "Prétentions salariales" gets the pay you want from Your details. "Salaire actuel" is always asked. So is a bare "Salaire", which can mean either, and a monthly amount when you saved a yearly one.

**What else Alex fills in.** When you choose "Fill it for me", Alex also fills your email and your mobile number. A landline or a work phone is asked. Next to every answer, the review shows where it came from.

**Your CV.** Exported CVs for a job in France use [A4 paper](https://en.wikipedia.org/wiki/ISO_216), unless you chose a paper size in Settings. The government's guide to CVs says a [photo is optional](https://www.service-public.gouv.fr/particuliers/vosdroits/F33336?lang=fr), so the review reminds you that some CVs in France have one. Alex adds none.

## What Alex leaves to you, and why

- **ID numbers and bank details:** your numéro de sécurité sociale (NIR) and carte Vitale, your identity card, passport, titre de séjour and driving licence numbers, your numéro fiscal, your France Travail number, and your RIB or IBAN.
- **Who you are:** your civilité, gender, nationality, origin, religion, politics, union membership and sexual orientation.
- **Your health and family:** an RQTH or other disability, your height and weight, pregnancy, your date and place of birth, your age, your situation familiale and your children.
- **Your situation:** your titre de séjour, whether you own or rent your home, social benefits such as the RSA, your mutuelle, a criminal record, and the Journée défense et citoyenneté.

French law is on your side here. [Article L1132-1 of the Code du travail](https://code.travail.gouv.fr/code-du-travail/l1132-1) says no candidate may be turned away for their origin, sex, age, family situation, health, disability, religion, politics, place of residence or bank, among other grounds. [Article L1221-6](https://code.travail.gouv.fr/code-du-travail/l1221-6) says that what an employer asks must have a direct and necessary link with the job. And the data protection authority, the CNIL, [lists what a recruiter may not ask](https://cnil.fr/fr/cnil-direct/question/recrutement-quelles-informations-peut-me-demander): your social security number, your family, your health, whether you own or rent, and more.

The rest of the list is Alex's own rule. An RQTH, for example, can help you, and mentioning it is your decision, so Alex never makes it for you.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Alex is built never to keep government ID numbers, payment details or dates of birth. The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Postuler", "Envoyer" or "Déposer ma candidature"), shows you what was filled in, and lists what is left for you. One-click buttons such as "Postuler en un clic" are left to you as well. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes.

## Not yet checked by someone in France

We built France's support from public sources, such as the laws above, the CNIL's pages and the postal union's address guide. Each is listed in Alex's code with the date we read it. Nobody who lives in France and fills these forms has checked the labels yet.

Alex doesn't yet have separate support for Guadeloupe, Martinique, Guyane, La Réunion and Mayotte. It reads the French forms there and leaves the same personal questions to you, but knows less about their addresses and phone numbers.

That is why Your details shows a note when France is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps.

## What's next

This release also adds [Monaco](/blog/alex-in-monaco), [Canada](/blog/alex-in-canada), [Haiti](/blog/alex-in-haiti), [Ivory Coast](/blog/alex-in-ivory-coast) and [Senegal](/blog/alex-in-senegal). Alex already read French forms in [Switzerland](/blog/alex-in-switzerland), [Belgium](/blog/alex-in-belgium) and [Luxembourg](/blog/alex-in-luxembourg). Other French-speaking countries come next.

## In short

Alex now fills French job forms with your name, email, mobile number, address and the pay you want. Your nom de naissance, département and current pay are asked. Your social security number, RQTH and other personal answers stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in France, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
