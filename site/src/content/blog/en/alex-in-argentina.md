---
title: 'Alex now works for job applications in Argentina'
description: 'Alex now fills job forms in Argentina, in Spanish or English. Your DNI, CUIL and CBU stay with you.'
date: 2026-12-24
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-argentina'
translatedFrom: null
draft: false
---

An application form in Argentina asks for a lot before it gets to your work: your DNI, your CUIL, your address split into floor and apartment, your estado civil, sometimes your obra social. Alex could already write your tailored resume and cover letter, but filling in that form was still up to you.

This release changes that. Alex now fills in the fields your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you, what Alex can't recognize yet, and how you can help.

## What works for applications in Argentina

**Your details, with Argentina as home.** In Settings, or during the first setup, you can pick Argentina as your home country. Your details then asks for your street and number, apartment, city, province and postal code. The postal code can be the old four digits ("1425") or the full eight characters ("C1425ABC").

**Alex knows when a job is in Argentina.** When you add a job, Alex works out its country from the posting's location, such as Buenos Aires, CABA, Rosario or Mendoza. Some names belong to more than one country: "Córdoba" is also in Spain and "Santa Fe" in New Mexico. On their own they give no country, but "Córdoba, Argentina" and "Rosario, Santa Fe" do.

**Forms in Spanish.** "Nombre" gets your given name and "Apellido" your family name. "Correo electrónico", "Celular", "Localidad", "Provincia" and "Código postal" fill too. "Calle y número" gets the street with its number, such as "Avenida San Martín 230".

**Departamento means your apartment.** In Colombia or Peru, a "Departamento" is a region. On a form for a job in Argentina, Alex reads "Departamento" or "Depto." as your apartment, and fills it as you wrote it in Your details, floor included. "Piso" on its own is asked. In some provinces a departamento is also a district, so check that field in the review.

**The pay you want, never the pay you have.** "Remuneración pretendida" and "Sueldo pretendido" get the pay you want from Your details. "Remuneración actual" and "Última remuneración" are asked, because Alex doesn't keep what you earn now.

**Phone numbers.** In a phone field for a job in Argentina, a number such as "11 4321-5678", "011 15 4321-5678" or "+54 9 11 4321 5678" is taken as a phone. Next to every answer, the review shows where it came from.

**Your resume.** Resumes for a job in Argentina use A4 paper, unless you chose another size in Settings. [Universidad Nacional de Cuyo's CV guide](https://www.uncuyo.edu.ar/portalempleo/upload/como-hacer-un-cv.pdf) calls a photo optional and lists the date of birth among the personal details. Alex leaves both out, and the review reminds you to add them yourself if the employer expects them.

## What Alex leaves to you, and why

Alex doesn't answer these for you:

- **ID numbers:** your DNI, your CUIL or CUIT, and your passport and driving licence numbers. Alex doesn't fill "Domicilio según DNI" either.
- **Bank details:** your CBU or CVU, a bank alias, and account numbers.
- **Who you are:** your gender, nationality, residence permit, ethnicity or pueblo originario, religion, political party, union membership and sexual orientation.
- **Family:** your estado civil, your children and your parents' names.
- **Health and birth:** a disability, your health, your obra social, your date and place of birth, your age, and the photo some forms ask for.
- **Your past and other people:** a criminal record, military service, and your emergency contacts.

Argentina's [Labour Contract Law](https://servicios.infoleg.gob.ar/infolegInternet/anexos/25000-29999/25552/texact.htm) forbids discrimination by sex, race, nationality, religion, politics, union or age (article 17). It also bars employers from asking about your political, religious, union or cultural opinions or your sexual preference, at hiring too (article 73). The [personal data law](https://servicios.infoleg.gob.ar/infolegInternet/anexos/60000-64999/64790/texact.htm) says no one can be obliged to give sensitive data, such as health or union membership (articles 2 and 7). The rest of the list, including the obra social, is Alex's own rule. This is not legal advice.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the field's own label from the form. You type those answers yourself, in the browser window. "Altura" is on that list as well: beside "Calle" it means the street number, but it is also the word for your height, so Alex doesn't guess.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it, and AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## What Alex can and can't recognize

A CUIL and a CBU have check digits, so Alex recognizes them in text you type, even with no name beside them, and refuses to keep them. A DNI has none. Seven or eight digits could be anything, so Alex refuses a DNI only right after its name, as in "DNI 30.123.456". A bank alias is just words, so Alex knows it only by a label such as "Alias bancario". If you type one of these into Alex, name it, or better, leave it out.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Enviar postulación"), shows you what was filled in, and lists what you still need to fill in yourself. You click the button when you are ready. The browser agent is also optional: Alex still writes your tailored resume and cover letter if you would rather fill forms by hand.

## Not yet checked by someone in Argentina

Alex's support for Argentina comes from its laws, public references on its ID and phone numbers, and a university's CV guide. Each source is listed in Alex's code with the date we read it. Nobody who lives in Argentina has checked the labels yet, and several of them come from general knowledge of Argentine forms rather than from a source.

That is why Your details shows a note when Argentina is your home country, with a **Report a problem** link beside it. The link opens your own email app with a message to us; Alex itself sends nothing. If something looks wrong on your forms, a one-line email with the field's label helps.

## What's next

Alex now also works for job applications in [Spain](/blog/alex-in-spain), [Mexico](/blog/alex-in-mexico), [Chile](/blog/alex-in-chile), [Colombia](/blog/alex-in-colombia) and [Peru](/blog/alex-in-peru), all in the same release, and already did in [Equatorial Guinea](/blog/alex-in-equatorial-guinea). Since Alex 2.2.0, El Salvador, Honduras, Nicaragua, Panama, Paraguay and Venezuela work too.

## In short

Alex now fills job application forms in Argentina with your name, email, phone number, address and the pay you want. Your DNI, CUIL, CBU, obra social, estado civil, date of birth and other personal questions stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try Alex on your next application in Argentina.
