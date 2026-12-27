---
title: 'Alex now works for job applications in Niger'
description: 'Alex now fills job forms in Niger, in French or English, with your quartier and région. Your CNI, CNSS and NIF numbers stay with you.'
date: 2026-12-27
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-niger'
translatedFrom: null
draft: false
---

Alex could already write your CV and lettre de motivation in French, but filling in an application form in Niger was still up to you. Those forms can ask for your nom and prénoms, your département and région, your carte nationale d'identité, and often your situation matrimoniale or a certificat médical.

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Niger

**Your details, with Niger as home.** In Settings, or during the first setup, you can pick Niger as your home country. Alex then asks your address the way it is written there: street, quartier, postal code if you have one, city and région. The list holds the seven régions and Niamey.

**Alex knows when a job is in Niger, and not in Nigeria.** Alex works out a job's country from the posting's location, such as "Niamey", "Zinder" or "Agadez", and from sites whose address ends in `.ne`. "Minna, Niger" and "Niger State" are in Nigeria, and "Omaha, NE" is in Nebraska. "NE" alone isn't enough, so Alex looks at the rest of the location, and doesn't guess when nothing else helps.

**Quartier, ville and région, each in its place.** The commune, Niamey's arrondissement communal and the département aren't in Your details, so Alex asks you instead of filling in your quartier or your région. A boîte postale is asked too, and so is "Région d'origine", which is not where you live now.

**Your prénoms, all of them.** "Prénoms" gets every given name you saved, and "Nom et prénoms" your whole name, family name first. "Nom de jeune fille" is left to you.

**The pay you want, not the pay you have.** "Prétentions salariales" gets the pay you want from Your details. "Salaire actuel" and "Dernier salaire" are always asked, and so is "Salaire" alone, since it can mean what you earn now. If a form wants the amount per month and you saved it per year, or in another currency, Alex asks.

**What else Alex fills in.** When you choose "Fill it for me", Alex fills your email and phone. "Téléphone fixe", a second phone or a work phone isn't filled with your mobile. Next to every answer, the review shows where it came from.

**Leave to work, country by country.** Alex answers "Êtes-vous autorisé à travailler au Niger ?" only from a permission you saved for Niger. A question about a whole zone, such as the UEMOA, is asked. Niger [left the ECOWAS in January 2025](https://www.myjoyonline.com/ecowas-officially-withdraws-mali-niger-and-burkina-faso/), so an answer that was true before may not be now.

**Your CV.** Exported resumes for a job in Niger use [A4 paper](https://en.wikipedia.org/wiki/ISO_216), unless you chose a paper size in Settings. [One career site](https://africarrieres.com/niger/fr/guide/pratique/rediger-cv) lists a photo and your date of birth among what a CV there holds. Alex leaves them out, and the review reminds you to add them yourself if an employer expects them.

## Which languages work

Alex reads forms in French and English. Hausa is [Niger's official language since 2025, and French a working language](https://assets.publishing.service.gov.uk/media/690dd8ca43f8a163237298bd/Niger_Toponymic_Factfile.pdf), still widely used in schools and government. Alex can't read Hausa, Zarma or the country's other languages yet. On such a form Alex asks you about the labels it can't read, and doesn't click buttons it doesn't know.

## What Alex leaves to you, and why

- **ID numbers and bank details:** your carte nationale d'identité, your CNSS number, a NIF, your ANPE number, your passport and driving licence numbers, and your RIB or mobile money account.
- **Who you are:** your sex, nationality, ethnie, religion, politics, union membership, social origin and sexual orientation.
- **Your health and family:** a disability, your health, a certificat médical, sickle cell disease or HIV status, pregnancy, your date and place of birth, your age, your situation matrimoniale, your children, your parents' names, and the "personne à contacter".
- **Your situation:** your casier judiciaire, a residence or work permit, and military service.

The law is on your side here. The [decree that applies the Labour Code](https://faolex.fao.org/docs/pdf/Ner184162.pdf) (article 4) forbids discrimination in employment by race, colour, sex, age, religion, political opinion, national ancestry, social origin, disability, sickle cell disease, HIV or AIDS, or union membership. The rest of the list is Alex's own rule.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Alex is built never to keep government ID numbers, payment details or dates of birth. That goes for the older card, and for the [biometric card of the Alliance of Sahel States](https://learn.idtechwire.com/cards/niger-aes-biometric-national-identity-card-2026-03-30) launched in March 2026.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Envoyer ma candidature"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes.

## Not yet checked by someone in Niger

We built this support from public sources, such as the decree above and an [internship form of the EU delegation in Niamey](https://www.eeas.europa.eu/sites/default/files/documents/2023/Niger_Formulaire%20de%20candidature%20pour%20stage%20subven.docx). Each is listed in Alex's code with the date we read it. We found no source for the shape of a CNSS number or a NIF. Nobody who lives in Niger and fills these forms has checked the labels yet.

That is why Your details shows a note when Niger is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps.

## What's next

This release also adds [Benin](/blog/alex-in-benin), [Togo](/blog/alex-in-togo), [Chad](/blog/alex-in-chad), [Guinea](/blog/alex-in-guinea) and [the Central African Republic](/blog/alex-in-central-african-republic). Alex already works in [Mali](/blog/alex-in-mali) and [Burkina Faso](/blog/alex-in-burkina-faso), and other countries come next.

## In short

Alex now fills job forms in Niger with your nom, prénoms, email, phone, the pay you want, and your address with its quartier and région. Your département, commune and current pay are asked. Your CNI, CNSS number, NIF, situation matrimoniale and other personal answers stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in Niger, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
