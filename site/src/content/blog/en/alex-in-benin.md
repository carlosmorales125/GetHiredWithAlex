---
title: 'Alex now works for job applications in Benin'
description: 'Alex now fills job forms in Benin, in French or English, with your quartier and département. Your NPI, IFU and CNSS numbers stay with you.'
date: 2026-12-27
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-benin'
translatedFrom: null
draft: false
---

Alex could already write your CV and lettre de motivation in French, but filling in an application form in Benin was still up to you. Those forms can ask for your nom and prénoms, your quartier, arrondissement, commune and département, your NPI or your IFU, and often your situation matrimoniale or somebody to contact "en cas de besoin".

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Benin

**Your details, with Benin as home.** In Settings, or during the first setup, you can pick Benin as your home country. Alex then asks your address the way it is written there: street, quartier, city and one of the twelve départements. There is no postal code to fill in, because [Benin doesn't use them](https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/benEn.pdf). If your address is a lot, an îlot or a carré, write it on the street line.

**Alex knows when a job is in Benin.** Alex works out a job's country from the posting's location, such as "Cotonou", "Abomey-Calavi" or "Parakou", and from sites whose address ends in `.bj`. "BJ" alone isn't enough. Neither is "Porto-Novo" with nothing beside it, since Cape Verde has a Porto Novo too, but "Porto-Novo, Bénin" is. And Benin City is in Nigeria: Alex doesn't take it for Benin.

**Quartier, ville and département, each in its place.** The arrondissement and the commune aren't in Your details, so Alex asks you instead of filling in your quartier or your département. A field for the lot or îlot alone is asked too, and so is a boîte postale.

**Your prénoms, all of them.** "Prénoms" gets every given name you saved, and "Nom et prénoms" your whole name, family name first. "Nom de jeune fille" is left to you, never filled with the name you go by.

**The pay you want, not the pay you have.** "Prétentions salariales" gets the pay you want from Your details. "Salaire actuel" and "Dernier salaire" are always asked, and so is "Salaire" alone, since it can mean what you earn now. If a form wants the amount per month and you saved it per year, Alex asks.

**What else Alex fills in.** When you choose "Fill it for me", Alex fills your email and phone. Since November 2024, phone numbers in Benin [have ten digits, with 01 in front of the old eight](https://www.itu.int/dms_pub/itu-t/oth/02/02/T02020000170002PDFF.pdf). Alex types the number as you saved it, so check that yours in Your details is the new one. A landline, a second phone or a work phone isn't filled with your mobile. Next to every answer, the review shows where it came from.

**Your CV.** Exported resumes for a job in Benin use [A4 paper](https://en.wikipedia.org/wiki/ISO_216), unless you chose a paper size in Settings. [One career site](https://africarrieres.com/benin/fr/guide/pratique/rediger-cv) recommends a photo and lists your date of birth. Alex leaves them out, and the review reminds you to add them yourself if an employer expects them.

## What Alex leaves to you, and why

- **ID numbers and bank details:** your NPI and the number on your CIP, your IFU, your CNSS number, your identity card, voter card, passport and driving licence numbers, and your RIB or mobile money account.
- **Who you are:** your sex, nationality, ethnie, religion, politics, union membership, social origin and sexual orientation.
- **Your health and family:** a disability, your health or HIV status, pregnancy, your date and place of birth, your age, your situation matrimoniale, your children, your parents' names, and the "personne à contacter".
- **Your situation:** your casier judiciaire, a residence or work permit, and military service.

The law is on your side here. Benin's [Labour Code](https://sgg.gouv.bj/doc/loi-98-004/download) says an employer may not consider your sex, age, race, or ethnic or family ties when hiring, nor your social origin, your union membership or your opinions. A [law of 2017](https://sgg.gouv.bj/doc/loi-2017-06/download) forbids turning down an application because of a disability. The [Code du numérique](https://sgg.gouv.bj/doc/loi-2017-20/download) counts your origins, beliefs, health and any prosecution as sensitive data. The rest of the list is Alex's own rule.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Alex is built never to keep government ID numbers, payment details or dates of birth. That goes for your NPI, a [number that is yours alone](https://sgg.gouv.bj/doc/decret-2020-099/download) and is printed on your identity card, passport and driving licence.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Envoyer ma candidature"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes.

## Not yet checked by someone in Benin

We built this support from public sources, such as the laws above. Each is listed in Alex's code with the date we read it. We found no job application form from Benin we could read online, and no source for how many digits an NPI has. Nobody who lives in Benin and fills these forms has checked the labels yet.

That is why Your details shows a note when Benin is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps.

## What's next

This release also adds [Togo](/blog/alex-in-togo), [Niger](/blog/alex-in-niger), [Chad](/blog/alex-in-chad), [Guinea](/blog/alex-in-guinea) and [the Central African Republic](/blog/alex-in-central-african-republic). Alex already works in [Burkina Faso](/blog/alex-in-burkina-faso), [Ivory Coast](/blog/alex-in-ivory-coast), [Mali](/blog/alex-in-mali) and [Senegal](/blog/alex-in-senegal), and other French-speaking countries come next.

## In short

Alex now fills job forms in Benin with your nom, prénoms, email, phone, the pay you want, and your address with its quartier and département. Your arrondissement, commune and current pay are asked. Your NPI, IFU, CNSS number, situation matrimoniale and other personal answers stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in Benin, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
