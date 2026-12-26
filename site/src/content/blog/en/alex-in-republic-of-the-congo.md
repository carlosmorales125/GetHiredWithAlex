---
title: 'Alex now works for jobs in the Republic of the Congo'
description: 'Alex now fills job forms in Congo-Brazzaville, in French or English, with your quartier and département. Your NIU, CNI and personal answers stay with you.'
date: 2026-12-26
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-republic-of-the-congo'
translatedFrom: null
draft: true
---

Alex could already write your CV and lettre de motivation in French, but filling in an application form in Brazzaville or Pointe-Noire was still up to you. Those forms can ask for an address with its quartier and arrondissement, for your CNI or NIU, and for your situation matrimoniale or your ethnie.

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in the Republic of the Congo

**Your address, with the new départements.** In Settings, or during the first setup, you can pick "Congo - Brazzaville" as your home country. Alex then asks your street, quartier, city and one of the [fifteen départements](https://en.wikipedia.org/wiki/Departments_of_the_Republic_of_the_Congo), with the three created in 2024: Congo-Oubangui, Djoué-Léfini and Nkéni-Alima. "Adresse", "Quartier", "Ville" and "Département" each get their own part.

**What Alex asks you about your address.** Your details doesn't keep the arrondissement, the commune or the district, so Alex asks you instead of filling in "Brazzaville" again. A boîte postale is asked too, and so is "Département souhaité", which is about the job.

**Alex knows which Congo a job is in.** Alex works out a job's country from the posting's location, such as "Brazzaville", "Pointe-Noire" or "Dolisie", from "Congo-Brazzaville", and from sites whose address ends in `.cg`. "Congo" alone can also be the Democratic Republic of the Congo, so Alex doesn't guess. In a form's list of countries, Alex picks yours only when the list tells the two apart.

**The right name.** "Nom" gets your family name, "Prénom" your first name, and "Prénoms" every given name you saved. "Nom de jeune fille" (maiden name) is asked, because it may be another name than the one you use now.

**The pay you want, not the pay you have.** "Prétentions salariales" gets the pay you want from Your details. "Salaire actuel" and "Dernier salaire" are always asked, and so is "Salaire" alone, since it can mean what you earn now. If a form wants another currency than the one you saved, Alex asks.

**What else Alex fills in.** When you choose "Fill it for me", Alex fills your email and phone. A landline, a second phone or a work phone is asked. Next to every answer, the review shows where it came from.

**Your CV.** Exported resumes for a job there use [A4 paper](https://en.wikipedia.org/wiki/ISO_216), unless you chose a paper size in Settings. [One career guide](https://africarrieres.com/congo/fr/guide/pratique/rediger-cv) calls a photo optional but recommended, and advises you to leave out your age. Alex leaves out both the photo and your date of birth, and the review reminds you to add them yourself if an employer expects them.

## What Alex leaves to you, and why

- **ID numbers and accounts:** your CNI and NIU, your CNSS and CAMU numbers, your passport and driving licence numbers, and your RIB, IBAN or mobile money account.
- **Who you are:** your sex, nationality, ethnie, région or village d'origine, religion, politics, union membership and sexual orientation.
- **Your health and family:** a disability, your health, pregnancy, your date and place of birth, your age, your situation matrimoniale, your children, your parents' names and the "personne à contacter".
- **Your record:** your casier judiciaire.

The [data protection law of 2019](https://www.sgg.cg/JO/2019/congo-jo-2019-45.pdf) forbids processing data that show your ethnic or regional origin, your parentage, your opinions, beliefs, union or health, with some exceptions. The [Constitution](https://www.constituteproject.org/constitution/Congo_2015.pdf?lang=en) says nobody may be favoured or disadvantaged for their family or ethnic origin, social condition or convictions. In the version of the Labour Code we read, we found no article about how employers choose between applicants, so leaving these questions to you is Alex's own rule, the same in every country.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Alex is built never to keep government ID numbers, payment details or dates of birth. The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Envoyer ma candidature"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes.

## Not yet checked by someone in the country

We built this support from public sources, such as the laws above. Each is listed in Alex's code with the date we read it. We found no real application form to read, so the labels are those of forms in other French-speaking countries, with the Republic's own ID numbers and divisions. We also found no official source for the shape of a NIU or a CNSS number. Nobody who lives in the Republic of the Congo and fills these forms has checked the labels yet.

That is why Your details shows a note when it is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps.

## What's next

This release also adds [Cameroon](/blog/alex-in-cameroon), [Gabon](/blog/alex-in-gabon), [the Democratic Republic of the Congo](/blog/alex-in-dr-congo), [Mali](/blog/alex-in-mali) and [Burkina Faso](/blog/alex-in-burkina-faso). Alex already works in [Ivory Coast](/blog/alex-in-ivory-coast) and [Senegal](/blog/alex-in-senegal), and other French-speaking countries come next.

## In short

Alex now fills job forms in the Republic of the Congo with your names, email, phone, the pay you want, and your address with its quartier and département. Your arrondissement, commune and current pay are asked. Your CNI, NIU, situation matrimoniale and other personal answers stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
