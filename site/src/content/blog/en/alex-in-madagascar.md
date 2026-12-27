---
title: 'Alex now works for job applications in Madagascar'
description: 'Alex now fills job forms in Madagascar, in French or English, with your quartier and région. Your CIN and CNaPS numbers stay with you.'
date: 2026-12-27
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-madagascar'
translatedFrom: null
draft: false
---

Alex could already write your CV and lettre de motivation in French, but filling in an application form in Madagascar was still up to you. Those forms can ask for your nom and prénoms, your lot, quartier, fokontany and région, your CIN with the date it was issued, and often your situation matrimoniale or a "personne à prévenir".

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Madagascar

**Your details, with Madagascar as home.** In Settings, or during the first setup, you can pick Madagascar as your home country. Alex then asks your address the way it is written there: the lot or street, the quartier, the [three-digit postal code before the town](https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/mdgEn.pdf), and the région.

**All 24 régions.** You pick your région from the [24 régions of today](https://fr.wikipedia.org/wiki/R%C3%A9gions_de_Madagascar). Alex chooses yours in a form's list only when it is there by its own name, so "Atsinanana" is never mixed up with "Atsimo-Atsinanana". If a form still lists the six old provinces, Alex asks you.

**Quartier, ville and région, each in its place.** The fokontany, the commune, the district and the arrondissement aren't in Your details, so Alex asks you instead of filling in your quartier or your région. A "Lot" on its own and a boîte postale are asked too.

**Alex knows when a job is in Madagascar.** Alex works out a job's country from the posting's location, such as "Antananarivo", "Toamasina" or "Nosy Be", and from sites whose address ends in `.mg`. "MG" alone isn't enough, since it is also Minas Gerais in Brazil. Neither is a name shared with other places, like "Sofia" or "Diana", but "Sofia, Madagascar" is.

**Your prénoms, all of them.** "Prénoms" gets every given name you saved, and "Nom et prénoms" your whole name, family name first. "Nom de jeune fille" is left to you.

**The pay you want, in ariary.** "Prétentions salariales" gets the pay you want from Your details, if you saved it in ariary. If a form asks for francs malgaches (Fmg), euros, or thousands or millions of ariary, Alex asks you. "Salaire actuel" is always asked, and so is "Salaire" alone, since it can mean what you earn now.

**What else Alex fills in.** When you choose "Fill it for me", Alex fills your email and phone. A landline, a second phone or a work phone isn't filled with your mobile. Next to every answer, the review shows where it came from.

**Your CV.** Exported resumes for a job in Madagascar use [A4 paper](https://en.wikipedia.org/wiki/ISO_216), unless you chose a paper size in Settings. [One career site](https://africarrieres.com/madagascar/fr/guide/pratique/rediger-cv) recommends a photo and lists your age or date of birth among the details to give. Alex leaves them out, and the review reminds you to add them yourself if an employer expects them.

## What Alex leaves to you, and why

- **ID numbers and bank details:** your CIN and the date it was issued, the new single number (NUI), your NIF and STAT numbers, your CNaPS and OSTIE numbers, your passport and driving licence numbers, and your RIB or mobile money account.
- **Who you are:** your sex, nationality, ethnie, religion, politics, union membership, social origin and sexual orientation, and the région or village your family comes from.
- **Your health and family:** a disability, your health or HIV status, a medical certificate, pregnancy, your date and place of birth, your age, your situation matrimoniale, your children, your parents' names, and the "personne à contacter" or "à prévenir".
- **Your situation:** your casier judiciaire, a residence or work permit, and military service.

The law is on your side here. Madagascar's Labour Code of 2024, [as WageIndicator sums it up](https://wageindicator.org/fr-mg/travail-a-madagascar/droit-du-travail/traitement-equitable/), forbids discrimination at work by race, colour, sex, religion, political opinion, origin, health, disability, union membership, age or family situation, among others. The [data protection law](https://cnlegis.gov.mg/page_acces_pdf/eoVdnWfpUcmXblY) restricts the use of data on racial origin, beliefs, politics, union membership and health. The rest of the list is Alex's own rule.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Alex is built never to keep government ID numbers, payment details or dates of birth. That goes for your CIN, and for the [single number on the new biometric card](https://www.undp.org/fr/node/582686).

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Envoyer ma candidature"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes.

## Not yet checked by someone in Madagascar

We built this support from public sources, each listed in Alex's code with the date we read it. We found no job application form from Madagascar we could read online, no official source for the shape of a CIN or CNaPS number, and we couldn't open the text of the new Labour Code itself. Nobody who lives in Madagascar and fills these forms has checked the labels yet.

Alex doesn't read forms in Malagasy. It knows a few Malagasy labels for personal questions, so it can leave those to you, and it asks you about the others.

That is why Your details shows a note when Madagascar is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps.

## What's next

This release also adds [Seychelles](/blog/alex-in-seychelles), [Vanuatu](/blog/alex-in-vanuatu), [Burundi](/blog/alex-in-burundi), [Rwanda](/blog/alex-in-rwanda), [Djibouti](/blog/alex-in-djibouti) and [the Comoros](/blog/alex-in-comoros). Alex already works in many French-speaking countries, such as [Ivory Coast](/blog/alex-in-ivory-coast), [Senegal](/blog/alex-in-senegal) and [Cameroon](/blog/alex-in-cameroon).

## In short

Alex now fills job forms in Madagascar with your nom, prénoms, email, phone, the pay you want in ariary, and your address with its quartier, postal code and région. Your fokontany, commune and current pay are asked. Your CIN, NIF, CNaPS number, situation matrimoniale and other personal answers stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in Madagascar, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
