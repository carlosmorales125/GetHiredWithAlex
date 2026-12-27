---
title: 'Alex now works for job applications in Burundi'
description: 'Alex now fills job forms in Burundi, in French or English, with your quartier and province. Your CNI, NIF and INSS numbers stay with you.'
date: 2026-12-27
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-burundi'
translatedFrom: null
draft: false
---

Alex could already write your CV and lettre de motivation in French, but filling in an application form in Burundi was still up to you. Those forms can ask for your nom and prénom, your province, commune, zone and colline, your CNI or INSS number, and often your état civil or a "personne à contacter".

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Burundi

**Your details, with Burundi as home.** In Settings, or during the first setup, you can pick Burundi as your home country. Alex then asks your address the way it is written there: avenue, quartier, town and province. There is no postcode to fill in, because [Burundi doesn't use them](https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/bdiEn.pdf).

**The five provinces there are now.** Burundi went from eighteen provinces to [five in 2025](https://unstats.un.org/unsd/ungegn/sessions/4th_session_2025/documents/GEGN.2_2025_40_CRP40P_item4b.pdf): Buhumuza, Bujumbura, Burunga, Butanyerera and Gitega. You pick one of the five. Some forms may still list the old ones. Gitega was a smaller province before 2025, so when a list holds the old names, Alex asks you to pick instead of guessing.

**Alex knows when a job is in Burundi.** Alex works out a job's country from the posting's location, such as "Bujumbura", "Gitega" or "Ngozi", and from sites whose address ends in `.bi`. "BI" alone isn't enough, since it also stands for business intelligence. Neither is "Nyanza" with nothing beside it, because Rwanda has a Nyanza too.

**Avenue, quartier, ville and province, each in its place.** The commune, the zone and the colline aren't in Your details, so Alex asks you instead of filling in your quartier or your town. A boîte postale is asked too.

**The pay you want, not the pay you have.** "Prétentions salariales" gets the pay you want from Your details, when the form asks for it in the currency and period you saved. "Salaire actuel" is always asked, and so is "Salaire" alone, since it can mean what you earn now. If you saved an amount in BIF and a form wants dollars, or millions, Alex asks.

**What else Alex fills in.** When you choose "Fill it for me", Alex fills your email and phone. A home phone or a work phone isn't filled with your mobile. Next to every answer, the review shows where it came from.

**Your CV.** Exported resumes for a job in Burundi use [A4 paper](https://en.wikipedia.org/wiki/ISO_216), unless you chose a paper size in Settings. [One career site](https://africarrieres.com/burundi/fr/guide/pratique/rediger-cv) says that giving your age or date of birth is common, and that a photo is optional. Alex leaves both out, and the review reminds you to add your date of birth yourself if an employer expects it.

## What Alex leaves to you, and why

- **ID numbers and accounts:** your CNI number, your NIF, your INSS and mutuelle numbers, a matricule, your passport and driving licence numbers, and your bank, Lumicash or EcoCash account.
- **Who you are:** your sex, nationality, ethnie, religion, politics, union membership, social origin and sexual orientation, and the commune or colline your family comes from.
- **Your health and family:** a disability, your health or HIV status, pregnancy, your date and place of birth, your age, your état civil, your children, your parents' names, and the "personne à contacter".
- **Your papers:** the casier judiciaire, the attestation de bonne conduite, vie et mœurs, and the certificat d'aptitude physique. [Public employers may ask for them](https://amatic.bi/explore/jobs/offre-demploi/1256:83-postes-varies).

The [Constitution of 2018](https://mjp.univ-perp.fr/constit/bi2018.htm) forbids discrimination by origin, race, ethnic group, sex, colour, language, social situation, beliefs, disability, or for living with HIV or another incurable illness. The state's own [report to the United Nations](https://digitallibrary.un.org/record/4086788/files/CERD_C_BDI_11-19-EN.pdf) says the Labour Code of 2020 ensures equal opportunity in employment. The rest of the list is Alex's own rule.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Alex is built never to keep government ID numbers, payment details or dates of birth. The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Envoyer ma candidature"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes.

## Not yet checked by someone in Burundi

We built this support from public sources, such as the ones linked above. Each is listed in Alex's code with the date we read it. We found no blank job application form from Burundi we could read online, no source for the shape of a CNI or INSS number, and couldn't read the text of the Labour Code itself. Nobody who lives in Burundi and fills these forms has checked the labels yet. Alex doesn't read forms in Kirundi, so expect it to ask you much more there.

That is why Your details shows a note when Burundi is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps.

## What's next

This release also adds [Madagascar](/blog/alex-in-madagascar), [Seychelles](/blog/alex-in-seychelles), [Vanuatu](/blog/alex-in-vanuatu), [Rwanda](/blog/alex-in-rwanda), [Djibouti](/blog/alex-in-djibouti) and [the Comoros](/blog/alex-in-comoros). Alex already works across the border in the [Democratic Republic of the Congo](/blog/alex-in-dr-congo).

## In short

Alex now fills job forms in Burundi with your nom, prénom, email, phone, the pay you want, and your address with its quartier and province. Your commune, zone, colline and current pay are asked. Your CNI, NIF and INSS numbers, your état civil and other personal answers stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in Burundi, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
