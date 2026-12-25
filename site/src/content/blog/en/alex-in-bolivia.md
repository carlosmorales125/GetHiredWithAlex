---
title: 'Alex now works for job applications in Bolivia'
description: 'Alex now fills Bolivian job forms in Spanish or English, with your zona and departamento. Your C.I., NIT and other personal details stay with you.'
date: 2026-12-25
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-bolivia'
translatedFrom: null
draft: false
---

Alex could already write your currículum and cover letter in Spanish, but filling in a Bolivian application form was still up to you. Those forms ask for your carnet de identidad and where it was issued, for your zona and departamento, and often for your AFP and your libreta militar.

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Bolivia

**Your details, with Bolivia as home.** In Settings, or during the first setup, you can pick Bolivia as your home country. Alex then asks your address the way Bolivian forms do: your street and number, zona, city and departamento. It asks no postal code.

**Alex knows when a job is in Bolivia.** Alex works out a job's country from the posting's location, such as "Cochabamba", "Santa Cruz de la Sierra" or "La Paz, Bolivia", and from sites whose address ends in `.bo`. "La Paz", "Santa Cruz" and "Sucre" alone are places in several countries, so Alex doesn't guess.

**Zona and departamento, each in its place.** "Dirección" gets your street and number, "Zona" your zona and "Departamento" your departamento. Your details doesn't keep the provincia or the municipio, so Alex asks you for them instead of filling in something close.

**The pay you want, not the pay you have.** "Pretensión salarial" gets the pay you want from Your details. A field for your current pay is always asked.

**What else Alex fills in.** When you choose "Fill it for me", Alex fills your nombres, apellidos, email and celular. Next to every answer, the review shows where it came from.

**Your currículum.** Exported resumes for a job in Bolivia use [A4 paper](https://en.wikipedia.org/wiki/ISO_216), unless you chose a paper size in Settings. Some Bolivian CV formats, such as the [Chamber of Deputies' own](https://diputados.gob.bo/wp-content/uploads/2024/02/Formato-Hoja-de-Vida.docx), ask for a photo and a date of birth. Alex leaves both out and tells you so at the review, so you can decide.

## What Alex leaves to you, and why

- **ID numbers and bank details:** your cédula or carnet de identidad (C.I.) with its complement and the place it was issued, your NIT, your NUA or CUA, your passport, driving licence and libreta militar numbers, and your bank account.
- **Who you are:** your gender, nationality, religion, politics, union membership and sexual orientation, and whether you identify with an indigenous nation or people.
- **Your health and family:** a disability, your blood type, pregnancy, your date and place of birth, your age, your estado civil and your children.
- **Your situation:** your health fund (caja de salud), your AFP or the Gestora, criminal records and military service.

Bolivian law is on your side here. [Ley 045](https://www.bcb.gob.bo/webdocs/normativa/leyes/Ley045.pdf) counts as discrimination any distinction by sex, age, origin, culture, religion, politics, marital status, health, disability or pregnancy, among other grounds, that takes away equal rights. The [Constitution](https://pdba.georgetown.edu/Constitutions/Bolivia/bolivia09.html) says women may not be discriminated against or dismissed for their marital status, pregnancy, age, looks or number of children. The rest of the list is Alex's own rule.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Alex is built never to keep government ID numbers, payment details or dates of birth. A C.I. is a short number with no check digit that we could find, so Alex recognizes one by its name: "C.I. 4567890" is not kept, while the same digits alone look like any other number.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Postular" or "Enviar"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes.

## Not yet checked by someone in Bolivia

We built Bolivia's support from public sources, such as the laws above and the Labour Ministry's payroll guide. Each is listed in Alex's code with the date we read it. We found no official text on how many digits a C.I. or a CUA has. Nobody who lives in Bolivia and fills these forms has checked the labels yet.

That is why Your details shows a note when Bolivia is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps.

## What's next

This release also adds [Ecuador](/blog/alex-in-ecuador), [Uruguay](/blog/alex-in-uruguay), [Guatemala](/blog/alex-in-guatemala), [Costa Rica](/blog/alex-in-costa-rica) and [the Dominican Republic](/blog/alex-in-dominican-republic), each with its own post. Alex already worked for job applications in [Spain](/blog/alex-in-spain), [Mexico](/blog/alex-in-mexico), [Argentina](/blog/alex-in-argentina), [Chile](/blog/alex-in-chile), [Colombia](/blog/alex-in-colombia) and [Peru](/blog/alex-in-peru). Since Alex 2.2.0, El Salvador, Honduras, Nicaragua, Panama, Paraguay and Venezuela work too.

## In short

Alex now fills Bolivian job forms with your name, email, celular, the pay you want, and your address with its zona and departamento. Your provincia, municipio and current pay are asked. Your C.I., NIT, CUA and other personal answers stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in Bolivia, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
