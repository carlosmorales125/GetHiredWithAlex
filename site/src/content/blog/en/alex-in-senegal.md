---
title: 'Alex now works for job applications in Senegal'
description: 'Alex now fills Senegalese job forms in French or English, with your quartier and région. Your CNI, IPRES number and other personal details stay with you.'
date: 2026-12-26
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-senegal'
translatedFrom: null
draft: false
---

Alex could already write your CV and lettre de motivation in French, but filling in a Senegalese application form was still up to you. Those forms ask for your nom and prénoms, for your quartier and région, for your IPRES number, and often for your situation matrimoniale or how many children you have.

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Senegal

**Your details, with Senegal as home.** In Settings, or during the first setup, you can pick Senegal as your home country. Alex then asks your address the way it is written there: street, quartier, postal code, city and one of the fourteen régions.

**Alex knows when a job is in Senegal.** Alex works out a job's country from the posting's location, such as "Dakar", "Thiès" or "Ziguinchor", and from sites whose address ends in `.sn`. Some names are shared: "Saint-Louis" is also a town in France, "Touba" one in Ivory Coast, and "SN" is short for Saxony in Germany. In those cases Alex looks at the rest of the location, and doesn't guess when nothing else helps.

**Quartier, ville and région, each in its place.** The département, the arrondissement and the commune come between your quartier and your région. Your details doesn't keep them, so Alex asks you instead of filling in another part of your address. A boîte postale is asked too.

**Your prénoms, all of them.** "Prénoms" gets every given name you saved, and "Nom et prénoms" your whole name, family name first. "Nom de jeune fille" is asked, never filled with the name you go by.

**The pay you want, not the pay you have.** "Prétentions salariales" gets the pay you want from Your details. "Salaire actuel" and "Dernier salaire" are always asked, and so is "Salaire" alone, since it can mean what you earn now. If a form wants the amount per month and you saved it per year, Alex asks.

**What else Alex fills in.** When you choose "Fill it for me", Alex fills your email and phone. A landline, a second phone or a work phone is asked. Next to every answer, the review shows where it came from.

**Your CV.** Exported resumes for a job in Senegal use [A4 paper](https://en.wikipedia.org/wiki/ISO_216), unless you chose a paper size in Settings. Career sites say a photo is still common, but disagree about your age and date of birth: [one expects them](https://senego.com/services/modeles-cv), [another says to leave them out](https://kolonell.com/fr/blog/cv-deux-pages-postuler-dakar-structure-copier-retire). Alex leaves out the photo, your age and your date of birth, and the review reminds you to add them yourself if an employer expects them.

## What Alex leaves to you, and why

- **ID numbers and bank details:** your CNI and NIN, your IPRES and CSS numbers, a NINEA, your passport and driving licence numbers, and your RIB or mobile money account.
- **Who you are:** your sex, nationality, ethnie, religion, confrérie, politics, union membership, social origin and sexual orientation.
- **Your health and family:** a disability or your carte d'égalité des chances, your health or HIV status, pregnancy, your date and place of birth, your age, your situation matrimoniale, your children and your parents' names.
- **Your situation:** your casier judiciaire, a residence or work permit, and military service.

Senegalese law is on your side here. The [new Labour Code of September 2026](https://www.vie-publique.sn/docs/56984d14-34a4-459e-8820-dbca07d9393c/JO-7931-du-17-septembre-2026.pdf) forbids discrimination in hiring by race, age, sex, religion, confrérie, political opinion, ethnie, social origin, disability, pregnancy, family situation or health, among other grounds, and lets a candidate take a case to the labour court. The [data protection law of 2008](https://www.wipo.int/wipolex/edocs/lexdocs/laws/fr/sn/sn009fr.pdf) counts your beliefs, health and any criminal record as sensitive data. The rest of the list is Alex's own rule.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Alex is built never to keep government ID numbers, payment details or dates of birth. Your NIN says more about you than it seems to: [it holds your sex, the office that registered your birth and the year](https://www.osiris.sn/Decret-no-2005-787-du-6-septembre.html).

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Envoyer ma candidature"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes.

## Not yet checked by someone in Senegal

We built Senegal's support from public sources, such as the laws above and a school's application form in Dakar. Each is listed in Alex's code with the date we read it. We found no source for the shape of an IPRES or CSS number. Nobody who lives in Senegal and fills these forms has checked the labels yet.

That is why Your details shows a note when Senegal is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps.

## What's next

This release also adds [France](/blog/alex-in-france), [Monaco](/blog/alex-in-monaco), [Canada](/blog/alex-in-canada), [Haiti](/blog/alex-in-haiti) and [Ivory Coast](/blog/alex-in-ivory-coast), each with its own post. Other French-speaking countries come next.

## In short

Alex now fills Senegalese job forms with your nom, prénoms, email, phone, the pay you want, and your address with its quartier and région. Your département, commune and current pay are asked. Your CNI, IPRES number, situation matrimoniale and other personal answers stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in Senegal, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
