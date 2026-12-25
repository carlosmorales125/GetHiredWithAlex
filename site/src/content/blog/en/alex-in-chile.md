---
title: 'Alex now works for job applications in Chile'
description: 'Alex now fills job forms in Chile, comuna included. Your RUT, AFP and Isapre or Fonasa stay with you.'
date: 2026-12-24
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-chile'
translatedFrom: null
draft: false
---

Job forms in Chile tend to open with your RUT, go on to your comuna and región, and end with your AFP and whether you are in Isapre or Fonasa. Alex could already write your tailored resume and cover letter, but filling in that form was still up to you.

This release changes that. Alex now fills in the fields your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you, what Alex can't recognize yet, and how you can help.

## What works for applications in Chile

**Your details, with Chile as home.** In Settings, or during the first setup, you can pick Chile as your home country. Your details then asks for your street and number, apartment, comuna, city, región and seven-digit postal code.

**Your comuna, never a guess.** Someone who lives in Providencia may well write "Santiago" as their city, and a form's "Comuna" field wants Providencia. So Alex asks for the comuna on its own and fills "Comuna" only from there. If you left it empty, Alex asks you. It never takes the city instead, and never lets an AI model choose. If you saved a Chilean address before this release, open Your details and add your comuna.

**Alex knows when a job is in Chile.** When you add a job, Alex works out its country from the posting's location, such as Viña del Mar, Antofagasta or Las Condes. "Santiago" on its own is a city in several countries, so it counts only with something beside it, such as "Santiago, Chile", or on a `.cl` site.

**Forms in Spanish.** "Nombres" gets your given name and "Apellidos" your family name. "Correo electrónico", "Teléfono", "Ciudad" and "Región" fill too, also when the región is a list. "Calle y número" gets the street with its number, such as "Moneda 1152", and "Depto." gets your apartment.

**The pay you want, never the pay you have.** "Pretensiones de renta" gets the pay you want from Your details. "Renta actual" is asked, because Alex doesn't keep what you earn now.

**Phone numbers.** In a phone field for a job in Chile, a number such as "9 8765 4321" or "+56 9 8765 4321" is taken as a phone. Next to every answer, the review shows where it came from.

**Your resume.** Resumes for a job in Chile use Letter paper, [the usual size there](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), unless you chose another in Settings. Advice on the date of birth differs: [Antofagasta's municipal employment office](https://www.omil.municipalidadantofagasta.cl/images/CV%20infograf%C3%ADa.pdf) lists it in the header, while [Adecco Chile](https://www.adecco.com/es-cl/blog/como-hacer-cv-que-funcione) says you don't need it, or a photo, unless asked. Alex leaves both out, and the review reminds you to add them yourself if the employer expects them.

## What Alex leaves to you, and why

Alex doesn't answer these for you:

- **ID numbers and bank details:** your RUT or RUN, passport and driving licence numbers, and your accounts, Cuenta RUT included.
- **AFP, and Isapre or Fonasa:** more on these below.
- **Debts:** whether you are in DICOM.
- **Who you are:** your gender, nationality, residence permit, ethnicity or pueblo originario, religion, political party, union membership and sexual orientation.
- **Family:** your estado civil, your children or cargas familiares, and your parents' names.
- **Health and birth:** a disability or pensión de invalidez, your health, your date and place of birth, your age, and the photo some forms ask for.
- **Your past and other people:** a certificado de antecedentes, military service, and your emergency contacts.

Chile's [Labour Code](https://www.bcn.cl/leychile/navegar?idNorma=207436) (article 2) bars discrimination by a long list of grounds, from sex, age and marital status to socioeconomic situation, illness and disability. It also says hiring can't depend on having no debts.

No law we read names the AFP or the Isapre. But which health scheme you are in can say something about your income and your health, and an employer needs both only once it hires you. So leaving them to you is Alex's own decision, like the rest of this list. This is not legal advice.

You may have read about a newer data protection law, [Ley 21.719](https://www.bcn.cl/leychile/navegar?idNorma=1209272). By its own text its changes come into force on 15 October 2027, so nothing here depends on it yet.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the field's own label from the form. You type those answers yourself, in the browser window.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it, and AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## What Alex can and can't recognize

A RUT written with its check digit, such as "12.531.909-2", is refused wherever you type it, with or without the dots. Without the check digit, the same digits look like a phone number or an amount in pesos, so Alex refuses them only right after the name, as in "RUT 12.531.909". If you type your RUT into Alex, name it, or better, leave it out.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Enviar postulación"), shows you what was filled in, and lists what you still need to fill in yourself. You click the button when you are ready. The browser agent is also optional: Alex still writes your tailored resume and cover letter if you would rather fill forms by hand.

## Not yet checked by someone in Chile

Alex's support for Chile comes from its laws, public references on its ID and phone numbers, and Chilean CV advice. We found no official page on how the RUT's check digit is worked out, so Alex uses the rule of a widely used open-source library. Each source is listed in Alex's code with the date we read it. Nobody who lives in Chile has checked the labels yet, and several of them come from general knowledge of Chilean forms rather than from a source.

That is why Your details shows a note when Chile is your home country, with a **Report a problem** link beside it. The link opens your own email app with a message to us; Alex itself sends nothing. If something looks wrong on your forms, a one-line email with the field's label helps.

## What's next

Alex now also works for job applications in [Spain](/blog/alex-in-spain), [Mexico](/blog/alex-in-mexico), [Argentina](/blog/alex-in-argentina), [Colombia](/blog/alex-in-colombia) and [Peru](/blog/alex-in-peru), all in the same release, and already did in [Equatorial Guinea](/blog/alex-in-equatorial-guinea). Since Alex 2.2.0, El Salvador, Honduras, Nicaragua, Panama, Paraguay and Venezuela work too.

## In short

Alex now fills job application forms in Chile with your name, email, phone number, the pay you want, and your address with its comuna and región. Your RUT, AFP, Isapre or Fonasa, estado civil, date of birth and other personal questions stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try Alex on your next application in Chile.
