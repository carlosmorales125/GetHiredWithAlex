---
title: 'Alex now works for job applications in Burkina Faso'
description: 'Alex now fills job forms in Burkina Faso, in French or English, with your quartier and région. Your CNIB, CNSS and IFU numbers stay with you.'
date: 2026-12-26
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-burkina-faso'
translatedFrom: null
draft: false
---

Alex could already write your CV and lettre de motivation in French, but filling in an application form in Burkina Faso was still up to you. Those forms can ask for your nom and prénoms, your secteur, province and région, your CNIB, and often your situation matrimoniale or somebody to contact "en cas de besoin".

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Burkina Faso

**Your details, with Burkina Faso as home.** In Settings, or during the first setup, you can pick Burkina Faso as your home country. Alex then asks your address the way it is written there: street, quartier, postal code if you have one, city and région.

**The régions by their new names.** In July 2025 the country [went from thirteen régions to seventeen and gave them new names](https://www.sidwaya.info/reorganisation-administrative-du-territoire-les-toponymes-des-17-regions-et-leur-signification/): Ouagadougou is in Kadiogo, and Bobo-Dioulasso in Guiriko. Alex uses the new ones. If a form still lists the old names, such as "Centre" or "Hauts-Bassins", Alex asks you to pick, since some régions were split.

**Alex knows when a job is in Burkina Faso.** Alex works out a job's country from the posting's location, such as "Ouagadougou", "Bobo-Dioulasso" or "Koudougou", and from sites whose address ends in `.bf`. "BF" alone isn't enough, and neither is a short name like "Bobo" or "Kaya": Alex looks at the rest of the location, and doesn't guess when nothing else helps.

**Quartier, ville and région, each in its place.** The secteur, the commune, the département and the province aren't in Your details, so Alex asks you instead of filling in your quartier or your région. A boîte postale is asked too.

**Your prénoms, all of them.** "Prénoms" gets every given name you saved, and "Nom et prénoms" your whole name, family name first. "Nom de jeune fille" is asked, never filled with the name you go by.

**The pay you want, not the pay you have.** "Prétentions salariales" gets the pay you want from Your details. "Salaire actuel" and "Dernier salaire" are always asked, and so is "Salaire" alone, since it can mean what you earn now. If a form wants the amount per month and you saved it per year, Alex asks.

**What else Alex fills in.** When you choose "Fill it for me", Alex fills your email and phone. "Téléphone domicile", a second phone or a work phone isn't filled with your mobile. Next to every answer, the review shows where it came from.

**Your CV.** Exported resumes for a job in Burkina Faso use [A4 paper](https://en.wikipedia.org/wiki/ISO_216), unless you chose a paper size in Settings. [One career site](https://africarrieres.com/burkina-faso/fr/guide/pratique/rediger-cv) says most sectors expect a photo and your date of birth. Alex leaves them out, and the review reminds you to add them yourself if an employer expects them.

## What Alex leaves to you, and why

- **ID numbers and bank details:** your CNIB number and identifiant unique, your CNSS number, an IFU, your passport and driving licence numbers, and your RIB or mobile money account.
- **Who you are:** your sex, nationality, ethnie, religion, politics, union membership, social origin and sexual orientation.
- **Your health and family:** a disability, your health or HIV status, pregnancy, your date and place of birth, your age, your situation matrimoniale, your children, your parents' names, and the "personne à contacter".
- **Your situation:** your casier judiciaire, a residence or work permit, and military service.

The law is on your side here. The [new Labour Code of May 2026](https://faolex.fao.org/docs/pdf/bkf249186.pdf) forbids discrimination by race, colour, sex, religion, political opinion, disability, real or presumed HIV status, pregnancy, national ancestry or social origin. The [data protection law of 2021](https://www.assembleenationale.bf/storage/Loi/kDsWHXOTUCQFVESChh8BlBdiZnCrdTsOpXe1rzmH.pdf) counts your origins, beliefs, health and any prosecution as sensitive data. A [new data protection law](https://fr.allafrica.com/stories/202608040299.html) was passed in August 2026; we haven't found its text yet. The rest of the list is Alex's own rule.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Alex is built never to keep government ID numbers, payment details or dates of birth. That goes for your CNIB, which [stays valid until January 2031](https://burkina24.com/?p=425280), and for the new biometric card that takes its place.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Déposer ma candidature"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes.

## Not yet checked by someone in Burkina Faso

We built this support from public sources, such as the laws above and a [student form used in Bobo-Dioulasso](https://www.burkina.campusfrance.org/system/files/medias/documents/2025-03/Fiche%20de%20renseignements%20Bobo.pdf). Each is listed in Alex's code with the date we read it. We found no job application form we could read online, and no source for the shape of a CNSS number. Nobody who lives in Burkina Faso and fills these forms has checked the labels yet.

That is why Your details shows a note when Burkina Faso is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps.

## What's next

This release also adds [Cameroon](/blog/alex-in-cameroon), [Gabon](/blog/alex-in-gabon), [the Democratic Republic of the Congo](/blog/alex-in-dr-congo), [the Republic of the Congo](/blog/alex-in-republic-of-the-congo) and [Mali](/blog/alex-in-mali). Alex already works in [Ivory Coast](/blog/alex-in-ivory-coast) and [Senegal](/blog/alex-in-senegal), and other French-speaking countries come next.

## In short

Alex now fills job forms in Burkina Faso with your nom, prénoms, email, phone, the pay you want, and your address with its quartier and région. Your secteur, province and current pay are asked. Your CNIB, CNSS number, situation matrimoniale and other personal answers stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in Burkina Faso, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
