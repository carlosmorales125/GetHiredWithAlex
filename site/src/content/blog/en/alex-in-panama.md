---
title: 'Alex now works for job applications in Panama'
description: 'Alex now fills Panamanian job forms in Spanish or English, with your provincia and barriada. Your cédula, RUC and other personal details stay with you.'
date: 2026-12-25
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-panama'
translatedFrom: null
draft: true
---

Alex could already write your hoja de vida and cover letter in Spanish, but filling in a Panamanian solicitud de empleo was still up to you. Those forms ask for your cédula and seguro social, for an address with its provincia, distrito and corregimiento, and often for your dependants and your historial policivo.

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Panama

**Your details, with Panama as home.** In Settings, or during the first setup, you can pick Panama as your home country. Alex then tells you when a phone number doesn't look like a Panamanian one, and asks your address with its barriada, city and provincia or comarca.

**Alex knows when a job is in Panama.** Alex works out a job's country from the posting's location, such as "Ciudad de Panamá", "David, Chiriquí" or "Panama City, Panama", and from sites whose address ends in `.pa`. "Panama City, FL" is in Florida, and "Panama City" alone could be either, so Alex doesn't guess. "PA" after a comma is Panama only after a Panamanian place: "Philadelphia, PA" is still Pennsylvania.

**Distrito and corregimiento are asked, never guessed.** "Provincia o comarca" gets your provincia, "Barriada" or "Urbanización" your barriada, and "Dirección residencial" your street and house. Your details doesn't keep your distrito or corregimiento, so Alex asks you for them and never puts your city or barriada there instead.

**The pay you want, not the pay you had.** "Salario al que aspira" gets the pay you want from Your details. A field for your current or last pay, such as "Salario actual", is always asked.

**What else Alex fills in.** When you choose "Fill it for me", Alex fills your nombre, apellidos, email and celular. A "Teléfono residencial" is asked, since the number you saved may be your mobile. Next to every answer, the review shows where it came from.

**Your hoja de vida.** Exported resumes for a job in Panama use [US Letter paper](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), unless you chose a paper size in Settings. Advice on a photo is mixed: [Panamá América](https://www.panamaamerica.com.pa/variedades/una-hoja-de-vida-exitosa-1138374) says it depends on the job, while the [Panama Canal's guide](https://empleos.pancanal.com/assets/file/ebf329cc-1e59-4832-f14c-08de8e332b4a/INSTRUCTIVO_CV%202.pdf) asks for none. So the review reminds you that some employers may expect one. Alex leaves it out, and you decide whether to add it.

## What Alex leaves to you, and why

- **ID numbers and bank details:** your cédula or carné migratorio, your RUC and its DV, your seguro social, passport and driving licence numbers, and your bank account.
- **Who you are:** your gender, nationality, ethnicity or indigenous people, religion, politics, union membership and sexual orientation.
- **Your health and family:** a disability, your blood type, pregnancy, your date and place of birth, your age, your estado civil, your children and dependants, and your parents' or spouse's names.
- **Your situation:** your historial penal y policivo, a carné de salud, and military service.

Panamanian law is on your side on several of these. [Ley 11 of 2005](https://panama.justia.com/federales/leyes/11-de-2005-apr-27-2005/gdoc) bans discrimination at work by race, birth, disability, social class, sex, religion or political ideas, and bans job offers that ask for a certain age. [Ley 81 of 2019](https://www.superbancos.gob.pa/documentos/sac/leyes/ley_2019_645_3008.pdf) counts your ethnic origin, beliefs, union membership, politics, health and sex life as sensitive data. The rest of the list is Alex's own rule.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Enviar hoja de vida"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes.

## Not yet checked by someone in Panama

We built Panama's support from public sources, such as the laws above, the judiciary's [application form](https://www.organojudicial.gob.pa/uploads/blogs.dir/1/2025/07/406/banco-de-datos-aprobado-2024.pdf) and the tax authority's [description of the cédula and RUC](https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/panama-tin.pdf). Each is listed in Alex's code with the date we read it. Some things we couldn't confirm, such as how a seguro social number is written. Nobody who lives in Panama and fills these forms has checked the labels yet.

That is why Your details shows a note when Panama is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps.

## What's next

This release also adds [El Salvador](/blog/alex-in-el-salvador), [Honduras](/blog/alex-in-honduras), [Nicaragua](/blog/alex-in-nicaragua), [Paraguay](/blog/alex-in-paraguay) and [Venezuela](/blog/alex-in-venezuela), each with its own post. Alex already worked for job applications in [Spain](/blog/alex-in-spain), [Mexico](/blog/alex-in-mexico), [Argentina](/blog/alex-in-argentina), [Chile](/blog/alex-in-chile), [Colombia](/blog/alex-in-colombia), [Peru](/blog/alex-in-peru), [Ecuador](/blog/alex-in-ecuador), [Uruguay](/blog/alex-in-uruguay), [Guatemala](/blog/alex-in-guatemala), [Costa Rica](/blog/alex-in-costa-rica), [Bolivia](/blog/alex-in-bolivia) and [the Dominican Republic](/blog/alex-in-dominican-republic).

## In short

Alex now fills Panamanian job forms with your name, email, celular, the pay you want, and your address with its provincia and barriada. Your distrito, corregimiento and current pay are asked. Your cédula, RUC, seguro social, historial policivo and other personal answers stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in Panama, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
