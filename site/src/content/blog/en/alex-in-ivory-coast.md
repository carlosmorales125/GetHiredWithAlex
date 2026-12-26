---
title: 'Alex now works for job applications in Ivory Coast'
description: 'Alex now fills Ivorian job forms in French or English, with your quartier and city. Your CNI, CNPS number and other personal details stay with you.'
date: 2026-12-26
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-ivory-coast'
translatedFrom: null
draft: false
---

Alex could already write your CV and lettre de motivation in French, but filling in an application form in Côte d'Ivoire was still up to you. Those forms ask for your nom and prénoms, for your ville, commune and quartier, for the number of your pièce d'identité, and often for your situation matrimoniale.

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Ivory Coast

**Your details, with Ivory Coast as home.** In Settings, or during the first setup, you can pick Ivory Coast as your home country. Alex then asks your address with its street, quartier and city.

**Alex knows when a job is in Ivory Coast.** Alex works out a job's country from the posting's location, such as "Abidjan", "Bouaké" or "Cocody", and from sites whose address ends in `.ci`. "CI" alone is never enough, because it is also short for continuous integration. "Touba" is a town in Senegal too, so Alex doesn't guess.

**Your prénoms, all of them.** "Prénoms" gets every given name you saved, and "Nom et prénoms" your whole name, family name first. "Nom de jeune fille" and "Nom d'usage" are asked, never filled with the name you saved.

**Ville and quartier fill, commune is asked.** In Abidjan the commune is a part of the city, such as Cocody or Yopougon. Your details doesn't keep it, so Alex asks you instead of writing "Abidjan" there. "Lieu de résidence", a département, a village and a boîte postale are asked too.

**The pay you want, not the pay you have.** "Prétentions salariales" gets the pay you want from Your details. "Salaire actuel" is always asked, and so is "Salaire" alone, because on one form we read, it means what you earn now. If a form wants the amount per month and you saved it per year, Alex asks.

**What else Alex fills in.** When you choose "Fill it for me", Alex fills your email and phone. A landline, a second phone or a work phone is asked. Next to every answer, the review shows where it came from.

**Your CV.** Exported resumes for a job in Ivory Coast use [A4 paper](https://en.wikipedia.org/wiki/ISO_216), unless you chose a paper size in Settings. Career sites disagree about the photo: [one calls it very common](https://africarrieres.com/cote-divoire/fr/guide/pratique/rediger-cv), [another says it isn't required](https://simoon-cv.com/blog/cv-simple-ivoirien-guide-complet-2026). Both list your age or date of birth. Alex leaves out the photo, your age and your date of birth, and the review reminds you to add them yourself if an employer expects them.

## What Alex leaves to you, and why

- **ID numbers and bank details:** your CNI, NNI, CNPS and CMU numbers, your compte contribuable, your passport and driving licence numbers, and your RIB or mobile money account.
- **Who you are:** your sex, nationality, ethnie, religion, politics, union membership, social origin and sexual orientation.
- **Your health and family:** a disability, your health or HIV status, pregnancy, your date and place of birth, your age, your situation matrimoniale, your children and your parents' names.
- **Your situation:** your casier judiciaire, a residence or work permit, and military service.

Ivorian law is on your side here. The Labour Code [(article 4)](https://loidici.biz/2018/08/26/dispositions-preliminaires-2015/) says no employer may take into account your sex, age, national ancestry, race, religion, political opinion, social origin, union membership, HIV status or disability when deciding whom to hire. In August 2026 the Employment Ministry reminded employers that [a job offer can't be kept for one nationality](https://fr.allafrica.com/stories/202608130542.html). And the [data protection law of 2013](https://www.afapdp.org/wp-content/uploads/2018/05/Cote-Ivoire-LOI-SUR-LA-PROTECTION-DES-DONNEES-A-CARACTERE-PERSONNEL.pdf) counts your beliefs, health and any criminal record as sensitive data. The rest of the list is Alex's own rule.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Alex is built never to keep government ID numbers, payment details or dates of birth. The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Envoyer ma candidature"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes.

## Not yet checked by someone in Ivory Coast

We built Ivory Coast's support from public sources, such as the laws above and a school's application form in Abidjan. Each is listed in Alex's code with the date we read it. We found no source for the shape of a CNPS or CMU number, and only one private one for the CNI and NNI. Nobody who lives in Ivory Coast and fills these forms has checked the labels yet.

That is why Your details shows a note when Ivory Coast is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps.

## What's next

This release also adds [France](/blog/alex-in-france), [Monaco](/blog/alex-in-monaco), [Canada](/blog/alex-in-canada), [Haiti](/blog/alex-in-haiti) and [Senegal](/blog/alex-in-senegal), each with its own post. Other French-speaking countries come next.

## In short

Alex now fills job forms in Ivory Coast with your nom, prénoms, email, phone, the pay you want, and your address with its quartier and city. Your commune and your current pay are asked. Your CNI, CNPS number, situation matrimoniale and other personal answers stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in Ivory Coast, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
