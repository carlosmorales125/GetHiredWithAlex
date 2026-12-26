---
title: 'Alex now works for job applications in Mali'
description: 'Alex now fills Malian job forms in French or English, with your quartier and région. Your NINA, INPS number and other personal details stay with you.'
date: 2026-12-26
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-mali'
translatedFrom: null
draft: false
---

Alex could already write your CV and lettre de motivation in French, but filling in a Malian application form was still up to you. Those forms can ask for your nom and prénoms, your quartier, cercle and région, your NINA, and often your situation matrimoniale or your nationality.

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Mali

**Your details, with Mali as home.** In Settings, or during the first setup, you can pick Mali as your home country. Alex then asks your address the way it is written there: street and porte, quartier, city, and one of [the nineteen régions or Bamako](https://fr.wikipedia.org/wiki/R%C3%A9gions_du_Mali). It asks for no postal code, because [Malian addresses don't use one](https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/mliEn.pdf).

**Alex knows when a job is in Mali.** Alex works out a job's country from the posting's location, such as "Bamako", "Sikasso" or "Ségou". Some names are shared: "ML" is also machine learning, "Kita" a part of Osaka in Japan, and "San" the start of San Francisco. In those cases Alex looks at the rest of the location, and doesn't guess when nothing else helps. A site whose address ends in `.ml` isn't enough either, since sites from many other countries use it too. Only the government's `.gouv.ml` counts.

**Quartier, ville and région, each in its place.** The cercle, the arrondissement and the commune come between your quartier and your région. Your details doesn't keep them, so Alex asks you instead of filling in another part of your address. "Porte" in a field of its own and a boîte postale are asked too.

**Your prénoms, all of them.** "Prénoms" gets every given name you saved, and "Nom et prénoms" your whole name, family name first. "Nom de jeune fille" is asked, never filled with the name you go by.

**The pay you want, not the pay you have.** "Prétentions salariales" gets the pay you want from Your details. "Salaire actuel" and "Dernier salaire" are always asked, and so is "Salaire" alone, since it can mean what you earn now. If a form wants the amount per month and you saved it per year, Alex asks.

**What else Alex fills in.** When you choose "Fill it for me", Alex fills your email and phone. A landline, a second phone or a work phone isn't filled with your mobile. Next to every answer, the review shows where it came from.

**Your CV.** Exported resumes for a job in Mali use [A4 paper](https://en.wikipedia.org/wiki/ISO_216), unless you chose a paper size in Settings. [One career site](https://africarrieres.com/mali/fr/guide/pratique/rediger-cv) says employers expect a photo and your age or date of birth. Alex leaves them out, and the review reminds you to add them yourself if an employer expects them.

## What Alex leaves to you, and why

- **ID numbers and bank details:** your NINA, your INPS and AMO numbers, a NIF, your passport and driving licence numbers, and your RIB or mobile money account.
- **Who you are:** your sex, nationality, ethnie, religion, politics, union membership, social origin and sexual orientation.
- **Your health and family:** a disability, your health or HIV status, pregnancy, your date and place of birth, your age, your situation matrimoniale, your children, your parents' names, and the "personne à contacter".
- **Your situation:** your casier judiciaire, a residence or work permit, and military service.

Malian law is on your side here. The [Labour Code, as changed in 2017](https://sgg-mali.ml/JO/2017/mali-jo-2017-27.pdf), forbids discrimination by race, colour, sex, religion, political opinion, national ancestry, social origin, disability or HIV. The [data protection law of 2013](https://clinregs.niaid.nih.gov/sites/default/files/documents/mali/Mali-DPL_GoogleTranslation.pdf) (linked here in an unofficial English translation) counts your beliefs, health and any prosecution as sensitive data. The rest of the list is Alex's own rule.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Alex is built never to keep government ID numbers, payment details or dates of birth. Your NINA says more about you than it seems to: [it holds your nationality, your sex, your year of birth and your place of birth](https://faolex.fao.org/docs/pdf/Mli176233.pdf).

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Envoyer ma candidature"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes.

## Not yet checked by someone in Mali

We built Mali's support from public sources, such as the laws above and the postal union's address guide. Each is listed in Alex's code with the date we read it. We found no Malian application form we could read online, and no source for the shape of an INPS or AMO number. Nobody who lives in Mali and fills these forms has checked the labels yet.

That is why Your details shows a note when Mali is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps.

## What's next

This release also adds [Cameroon](/blog/alex-in-cameroon), [Gabon](/blog/alex-in-gabon), [the Democratic Republic of the Congo](/blog/alex-in-dr-congo), [the Republic of the Congo](/blog/alex-in-republic-of-the-congo) and [Burkina Faso](/blog/alex-in-burkina-faso). Alex already works in [Ivory Coast](/blog/alex-in-ivory-coast) and [Senegal](/blog/alex-in-senegal), and other French-speaking countries come next.

## In short

Alex now fills Malian job forms with your nom, prénoms, email, phone, the pay you want, and your address with its quartier and région. Your cercle, commune and current pay are asked. Your NINA, INPS number, situation matrimoniale and other personal answers stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in Mali, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
