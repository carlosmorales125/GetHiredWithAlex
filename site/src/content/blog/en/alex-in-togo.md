---
title: 'Alex now works for job applications in Togo'
description: 'Alex now fills job forms in Togo, in French or English, with your quartier and région. Your NIU, NIF and CNSS numbers stay with you.'
date: 2026-12-27
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-togo'
translatedFrom: null
draft: false
---

Alex could already write your CV and lettre de motivation in French, but filling in an application form in Togo was still up to you. Those forms can ask for your nom and prénoms, your quartier, préfecture and région, your NIU or your CNSS number, and often your situation matrimoniale or a "personne à prévenir".

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Togo

**Your details, with Togo as home.** In Settings, or during the first setup, you can pick Togo as your home country. Alex then asks your address the way it is written there: street, quartier, city and région. There is no postal code to fill in, because [Togo doesn't use them](https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/tgoEn.pdf).

**Grand Lomé has its own place in the list.** Togo has [five régions, and the capital has its own district](https://fr.wikipedia.org/wiki/R%C3%A9gions_du_Togo), Grand Lomé. You can pick any of the six. Some forms may list Grand Lomé, and others only the five régions. If yours isn't in a form's list, Alex asks you to pick instead of choosing "Maritime" for you.

**Alex knows when a job is in Togo.** Alex works out a job's country from the posting's location, such as "Lomé", "Sokodé" or "Kpalimé", and from sites whose address ends in `.tg`. "TG" alone isn't enough, since it is also the Swiss canton of Thurgau. Neither is a short name like "Kara" with nothing beside it, but "Kara, Togo" is.

**Quartier, ville and région, each in its place.** The préfecture, the commune and the canton aren't in Your details, so Alex asks you instead of filling in your quartier or your région. A boîte postale is asked too.

**Your prénoms, all of them.** "Prénoms" gets every given name you saved, and "Nom et prénoms" your whole name, family name first. "Nom époux" and "Nom de jeune fille" are left to you, never filled with the name you go by.

**The pay you want, not the pay you have.** "Prétentions salariales" gets the pay you want from Your details. "Salaire actuel" and "Dernier salaire" are always asked, and so is "Salaire" alone, since it can mean what you earn now. If a form wants the amount per month and you saved it per year, Alex asks.

**What else Alex fills in.** When you choose "Fill it for me", Alex fills your email and phone. A landline, a second phone or a work phone isn't filled with your mobile. Next to every answer, the review shows where it came from.

**Your CV.** Exported resumes for a job in Togo use [A4 paper](https://en.wikipedia.org/wiki/ISO_216), unless you chose a paper size in Settings. [One career site](https://africarrieres.com/togo/fr/guide/pratique/rediger-cv) strongly recommends a photo and says that giving your age or date of birth is common. Alex leaves them out, and the review reminds you to add them yourself if an employer expects them.

## What Alex leaves to you, and why

- **ID numbers and bank details:** your NIU, your identity card and voter card numbers, your NIF, your CNSS number (also when a form calls it "N° Assurance"), your INAM or AMU number, your passport and driving licence numbers, and your RIB or mobile money account.
- **Who you are:** your sex, nationality, ethnie, religion, politics, union membership, social origin and sexual orientation.
- **Your health and family:** a disability, your health or HIV status, pregnancy, your date and place of birth, your age, your situation matrimoniale, your children, your parents' names, and the "personne à contacter" or "à prévenir".
- **Your situation:** your casier judiciaire, a residence or work permit, and military service.

The law is on your side here. Togo's [Labour Code of 2021](https://faolex.fao.org/docs/pdf/tog213551.pdf) forbids discrimination in access to work by sex, colour, religion, ethnic group, political opinion, union activity, social origin, physical appearance, age, family situation, pregnancy, health or disability, and a job offer that discriminates has no legal force on that point. The [data protection law of 2019](https://www.afapdp.org/wp-content/uploads/2020/02/TOGO-JOS_29_10_2019-64E-ANNEE-N%C2%B026-TER.pdf) counts your origins, beliefs, health and any prosecution as sensitive data. The rest of the list is Alex's own rule.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Alex is built never to keep government ID numbers, payment details or dates of birth. That goes for your NIU, the [unique number planned for everyone who lives in Togo](https://www.republicoftogo.com/toutes-les-rubriques/societe/projet-e-id-le-togo-avance-vers-une-identite-numerique-pour-tous).

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Soumettre ma candidature"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes.

## Not yet checked by someone in Togo

We built this support from public sources, such as the laws above and the [form the CNSS uses to register workers](https://cnss.tg/cnss-media/2021/05/immatriculation-travailleur.pdf). Each is listed in Alex's code with the date we read it. We found no job application form from Togo we could read online, and no source for the shape of a NIU or a CNSS number. Nobody who lives in Togo and fills these forms has checked the labels yet.

That is why Your details shows a note when Togo is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps.

## What's next

This release also adds [Benin](/blog/alex-in-benin), [Niger](/blog/alex-in-niger), [Chad](/blog/alex-in-chad), [Guinea](/blog/alex-in-guinea) and [the Central African Republic](/blog/alex-in-central-african-republic). Alex already works in [Burkina Faso](/blog/alex-in-burkina-faso), [Ivory Coast](/blog/alex-in-ivory-coast), [Mali](/blog/alex-in-mali) and [Senegal](/blog/alex-in-senegal), and other French-speaking countries come next.

## In short

Alex now fills job forms in Togo with your nom, prénoms, email, phone, the pay you want, and your address with its quartier and région. Your préfecture, commune and current pay are asked. Your NIU, NIF, CNSS number, situation matrimoniale and other personal answers stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in Togo, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
