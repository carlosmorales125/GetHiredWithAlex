---
title: 'Alex now works for job applications in Spain'
description: 'Alex now fills Spanish job forms, with the street, number and floor. Your DNI, NIE and Social Security number stay with you.'
date: 2026-12-24
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-spain'
translatedFrom: null
draft: false
---

A job form in Spain rarely stops at your name and email. It may split your address into street, number and floor, and then ask for your DNI or NIE, your Social Security number, your date of birth, your nationality and your estado civil. Typing the first part again and again is dull. The second part is personal, and a tool shouldn't answer it for you.

Alex now does the first part and leaves the second to you. Here is what works, what Alex hands back, and what we still need help checking.

## What works for applications in Spain

**Your details, with Spain as home.** In Settings, or during the first setup, you can pick Spain as your home country. Your details then asks for your address with the house number in its own field, the five-digit postal code and the province, and tells you when a phone number doesn't look Spanish.

**Alex knows when a job is in Spain.** When you add a job, Alex works out its country from the posting's location: a city such as Madrid, Bilbao or Málaga, a province, or an autonomous community such as Andalucía. Some names belong to several countries. "Valencia", "Córdoba" or "Guadalajara" alone doesn't tell Alex where the job is, unless the site's address ends in `.es` or the posting also names Spain or the province around it.

**Forms in Spanish or English.** "Nombre" gets your given name and "Apellidos" your family names. "Correo electrónico", "Teléfono móvil", "Calle", "Código postal", "Localidad", "Municipio" and "Provincia" fill from Your details, and so does the pay you want ("Pretensión salarial"). Your current pay is asked, never filled with the pay you want. Next to every answer, the review shows where it came from.

**Your resume.** Exported resumes for a job in Spain use [A4 paper](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), unless you chose a paper size in Settings. [A photo on the CV is still very usual in Spain](https://www.jobseeker.com/es/curriculum-vitae/articulos/foto-curriculum), so the review says: "If employers there expect a photo or date of birth, add them yourself; Alex leaves them out." Whether to add either is your choice.

## What Alex leaves to you, and why

Alex doesn't answer these for you, in Spanish or English:

- **ID numbers and bank details:** your DNI, NIE or NIF, your Social Security number (NUSS), your passport and driving licence numbers, and your IBAN or account number.
- **Who you are:** the Tratamiento (D., D.ª, Sr., Sra.), gender, nationality, residence authorization, ethnic origin, religion, ideology, union membership and sexual orientation.
- **Family:** your estado civil, your children, a large-family status ("Familia numerosa") and your parents' names.
- **Your health and birth:** a disability, your health, your date and place of birth, your age, and the photo some forms ask for.
- **Your past and other people:** a criminal record, military service, and your emergency contacts.

Spain's [Workers' Statute](https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430) bars discrimination in access to employment for reasons such as marital status, age, origin, religion, political ideas, sexual orientation, union membership, disability and sex. [Law 15/2022](https://www.boe.es/buscar/act.php?id=BOE-A-2022-11589) adds that an employer may not ask about an applicant's health. The rest of the list is Alex's own rule for every country.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the field's own label from the form. You type those answers yourself, in the browser window.

Alex never keeps the ID numbers it recognizes. It knows a DNI or NIE by [its control letter](https://es.wikipedia.org/wiki/N%C3%BAmero_de_identificaci%C3%B3n_fiscal), and any of these numbers when its name is beside it, such as "NUSS" or "Pasaporte". If you import a resume, Alex leaves such lines out.

US equal-opportunity answers stay on US forms: a question about your gender or ethnic origin on a form for a job here is always yours to answer. When Alex recognizes one of these personal questions, it never saves your answer and never asks an AI model to draft one.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and addresses, and Alex puts the real values in on your computer. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Enviar candidatura" or "Inscribirme en esta oferta"), shows you what was filled in and where each answer came from, and lists what you still need to fill in yourself. You check everything in the browser window and click the send button when you are ready.

The browser agent is also optional: Alex still writes your tailored resume and cover letter if you would rather fill forms by hand.

## What Alex can't do yet

Alex doesn't read forms in Catalan, Galician or Basque. On such a form Alex fills less, asks you more, and leaves buttons it can't read for you to click.

## Not yet checked by someone in Spain

We built Spain's support from public sources: the laws above, the data protection law, the Universal Postal Union's address guide and descriptions of the ID numbers. We found no official text on how the Social Security number's check digits work, so that check rests on two private sites. Each source is listed in Alex's code with the date we looked it up. The Spanish labels haven't been checked yet by someone who fills these forms in Spain.

That is why Your details shows a note when Spain is your home country: "These details for Spain haven't been checked by someone who lives there yet." Next to it is a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing.

If you live in Spain and something looks wrong, please tell us. A one-line email with the field's label helps.

## What's next

Alex now also works for job applications in [Mexico](/blog/alex-in-mexico), [Argentina](/blog/alex-in-argentina), [Chile](/blog/alex-in-chile), [Colombia](/blog/alex-in-colombia) and [Peru](/blog/alex-in-peru), all in the same release, and already did in [Equatorial Guinea](/blog/alex-in-equatorial-guinea). Since Alex 2.2.0, El Salvador, Honduras, Nicaragua, Panama, Paraguay and Venezuela work too.

## In short

Alex now fills Spanish job forms with your name, email, phone number, address and the pay you want. It leaves your DNI or NIE, Social Security number, bank details, date of birth, estado civil, health and other personal questions to you, and it never clicks the send button.

[Download Alex](/download) to try it on your next application in Spain, and read how your details stay on your computer on the [privacy by design page](/privacy-by-design).
