---
title: 'Alex now works for job applications in DR Congo'
description: 'Alex now fills Congolese job forms in French or English, with your avenue, quartier and province. Your carte d’électeur and personal answers stay with you.'
date: 2026-12-26
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-dr-congo'
translatedFrom: null
draft: false
---

Alex could already write your CV and lettre de motivation in French, but filling in an application form in Kinshasa or Lubumbashi was still up to you. Those forms can ask for your post-nom, for an address with its avenue, quartier and commune, for the number of your carte d'électeur, and for your état civil or your province d'origine.

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in the Democratic Republic of the Congo

**Your address, part by part.** In Settings, or during the first setup, you can pick "Congo - Kinshasa" as your home country. Alex then asks your avenue and its number, your quartier, your city and one of the 26 provinces. "Avenue", "N°", "Quartier", "Ville" and "Province" each get their own part. A seven-digit postal code is there too if you use one.

**Your commune is asked.** Your details doesn't keep the commune, nor the territoire, secteur, chefferie or groupement, so Alex asks you instead of filling in another part of your address. A boîte postale is asked too.

**Your post-nom is asked, never guessed.** "Nom" gets your family name and "Prénom" your first name. Your details has no place for a post-nom, so Alex asks when a form has a field for it, or asks for all your names in one field ("Nom, post-nom et prénom"). Alex never puts your family name there. The same goes for "Nom de jeune fille" (maiden name).

**Alex knows which Congo a job is in.** Alex works out a job's country from the posting's location, such as "Kinshasa", "Goma" or "Kolwezi", from "RDC", and from sites whose address ends in `.cd`. "Congo" alone can also be Congo-Brazzaville, so Alex doesn't guess. In a form's list of countries, Alex picks yours only when the list tells the two apart.

**The pay you want, not the pay you have.** "Prétentions salariales" gets the pay you want from Your details. "Salaire actuel" and "Dernier salaire" are always asked, and so is "Salaire" alone, since it can mean what you earn now. If a form wants another currency than the one you saved, Alex asks.

**What else Alex fills in.** When you choose "Fill it for me", Alex fills your email and phone. A landline, a second phone or a work phone is asked. Next to every answer, the review shows where it came from.

**Your CV.** Exported resumes for a job there use [A4 paper](https://en.wikipedia.org/wiki/ISO_216), unless you chose a paper size in Settings. [One career guide](https://africarrieres.com/rd-congo/fr/guide/pratique/rediger-cv) says most sectors expect a photo and often a date of birth; [another](https://simoon-cv.com/blog/cv-rdc-kinshasa-guide-2026) says some NGOs prefer no photo. Alex leaves both out, and the review reminds you to add them yourself if an employer expects them.

## What Alex leaves to you, and why

- **ID numbers and accounts:** your carte d'électeur and NIN, your CNSS, INPP and ONEM numbers, your NIF, your passport and driving licence numbers, and your bank or mobile money account.
- **Who you are:** your sex, nationality, ethnie or tribe, province or territoire d'origine, religion, politics, union membership and sexual orientation.
- **Your health and family:** a disability, your health, pregnancy, your date and place of birth, your age, your état civil, your children, your parents' names and the "personne à contacter".
- **Your record:** your casier judiciaire and an attestation de bonne vie et mœurs.

Congolese law treats many of these as private. The [Code du numérique of 2023](https://droitnumerique.cd/wp-content/uploads/2024/08/Code-du-numerique-I-RD-Congo.pdf) forbids processing data about your ethnic origin, beliefs, politics, union, health or criminal convictions, with some exceptions. The [Labour Code](https://faolex.fao.org/docs/pdf/cng207533.pdf) says that sex, état civil, religion, political opinion, ethnic group or pregnancy are no valid reason to dismiss someone. The rest of the list is Alex's own rule.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Alex is built never to keep government ID numbers, payment details or dates of birth. The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Envoyer ma candidature"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes.

## Not yet checked by someone in the country

We built this support from public sources, such as the laws above and [the ONEM's yearly form for employers](https://onem.cd/fileadmin/contenu/PDF/Formulaire_Dasmo_ONEM_CKKmF1z.pdf). Each is listed in Alex's code with the date we read it. We found no real application form to read, and no source for how many digits a carte d'électeur or a CNSS number has. Nobody who lives in the Democratic Republic of the Congo and fills these forms has checked the labels yet.

That is why Your details shows a note when it is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps.

## What's next

This release also adds [Cameroon](/blog/alex-in-cameroon), [Gabon](/blog/alex-in-gabon), [the Republic of the Congo](/blog/alex-in-republic-of-the-congo), [Mali](/blog/alex-in-mali) and [Burkina Faso](/blog/alex-in-burkina-faso). Alex already works in [Ivory Coast](/blog/alex-in-ivory-coast) and [Senegal](/blog/alex-in-senegal), and other French-speaking countries come next.

## In short

Alex now fills Congolese job forms with your family name, first name, email, phone, the pay you want, and your address with its avenue, quartier and province. Your post-nom, commune and current pay are asked. Your carte d'électeur, état civil, province d'origine and other personal answers stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
