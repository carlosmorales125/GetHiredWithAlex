---
title: 'Alex now works for jobs in the Dominican Republic'
description: 'Alex now fills Dominican job forms in Spanish or English, with your sector and provincia. Your cédula, NSS and other personal details stay with you.'
date: 2026-12-25
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-dominican-republic'
translatedFrom: null
draft: false
---

Alex could already write your currículum and cover letter in Spanish, but filling in a Dominican application form was still up to you. Those forms ask for your cédula, for your sector and provincia, and often for your ARS, your AFP and a papel de buena conducta.

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in the Dominican Republic

**Your details, with the Dominican Republic as home.** In Settings, or during the first setup, you can pick the Dominican Republic as your home country. Alex then asks your address with its sector, postal code, city and provincia. Phone numbers with 809, 829 or 849 fill with or without the 1.

**Alex knows when a job is in the Dominican Republic.** Alex works out a job's country from the posting's location, such as "Santo Domingo", "Punta Cana" or "Santiago de los Caballeros", and from sites whose address ends in `.do`. "Santiago", "San Cristóbal" and "La Romana" alone are places in several countries, so Alex doesn't guess.

**Sector and provincia, each in its place.** "Calle y número" gets your street and number, "Sector" your sector and "Provincia" your provincia. A question about the sector of a company is not your address, and Alex doesn't treat it as one. Your details doesn't keep the municipio, so Alex asks you for it.

**The pay you want, not the pay you have.** "Aspiración salarial" gets the pay you want from Your details. "Sueldo actual" is always asked.

**What else Alex fills in.** When you choose "Fill it for me", Alex fills your nombres, apellidos, email and teléfono. Next to every answer, the review shows where it came from.

**Your currículum.** Exported resumes for a job in the Dominican Republic use [A4 paper](https://en.wikipedia.org/wiki/ISO_216), unless you chose a paper size in Settings, where Letter is one click away. We found no reputable source on whether employers there expect a photo or date of birth, so the review adds no note, and Alex leaves both out.

## What Alex leaves to you, and why

- **ID numbers and bank details:** your cédula de identidad y electoral, RNC, NSS, passport and driving licence numbers, and your bank account.
- **Who you are:** your gender, nationality, ethnicity, religion, politics, union membership and sexual orientation.
- **Your health and family:** a disability, your blood type, pregnancy, your date and place of birth, your age, your estado civil and your children.
- **Your situation:** your ARS and AFP, your credit history, criminal records and the papel de buena conducta, and military service.

Dominican law is on your side here. The [Labour Code](https://transparencia.mt.gob.do/images/docs/publicaciones/codigo-de-trabajo.pdf) forbids discrimination by sex, age, race, colour, national ancestry, social origin, political opinion, union activity or religious belief. [Ley 172-13](https://drlawyer.com/espanol/leyes/ley-172-13-sobre-proteccion-de-datos-de-caracter-personal/) says nobody can be made to give sensitive data, such as their politics, beliefs, union membership or health. And a [resolution of the Labour Ministry](https://mt.gob.do/transparencia/wp-content/uploads/sites/2/2025/05/RESOLUCION_SOBRE_DISCRIMINACION_ASUNTO_DE_CREDITO_2015.pdf) calls it discriminatory to check an applicant's credit history to decide whom to hire. The rest of the list is Alex's own rule.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Alex is built never to keep government ID numbers, payment details or dates of birth. A cédula written with its dashes, such as 001-1234567-8, is recognized anywhere. Eleven digits in a row can also be a phone number, so without the dashes Alex recognizes a cédula by its name.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Aplicar" or "Enviar solicitud"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes.

## Not yet checked by someone in the Dominican Republic

We built this support from public sources, such as the laws above and a Dominican university's application form. Each is listed in Alex's code with the date we read it. We found no official text for the cédula's check digit, and a widely used open-source library lists hundreds of real cédulas that don't pass it, so Alex doesn't rely on it for a cédula written with its dashes. Nobody who lives in the Dominican Republic and fills these forms has checked the labels yet.

That is why Your details shows a note when the Dominican Republic is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps.

## What's next

This release also adds [Ecuador](/blog/alex-in-ecuador), [Uruguay](/blog/alex-in-uruguay), [Guatemala](/blog/alex-in-guatemala), [Costa Rica](/blog/alex-in-costa-rica) and [Bolivia](/blog/alex-in-bolivia), each with its own post. Alex already worked for job applications in [Spain](/blog/alex-in-spain), [Mexico](/blog/alex-in-mexico), [Argentina](/blog/alex-in-argentina), [Chile](/blog/alex-in-chile), [Colombia](/blog/alex-in-colombia) and [Peru](/blog/alex-in-peru). Since Alex 2.2.0, El Salvador, Honduras, Nicaragua, Panama, Paraguay and Venezuela work too.

## In short

Alex now fills Dominican job forms with your name, email, teléfono, the pay you want, and your address with its sector and provincia. Your municipio and current pay are asked. Your cédula, NSS, ARS, AFP and other personal answers stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in the Dominican Republic, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
