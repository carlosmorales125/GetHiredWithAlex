---
title: 'Alex now works for job applications in Venezuela'
description: 'Alex now fills Venezuelan job forms in Spanish or English, with your urbanización, city and estado. Your cédula, RIF and personal answers stay with you.'
date: 2026-12-25
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-venezuela'
translatedFrom: null
draft: false
---

Alex could already write your currículum and cover letter in Spanish, but filling in a Venezuelan application form was still up to you. Those forms ask for your cédula with its V or E, your RIF, your urbanización, municipio and estado, and often for your carga familiar.

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Venezuela

**Your details, with Venezuela as home.** In Settings, or during the first setup, you can pick Venezuela as your home country. Alex then asks for your street and building, urbanización or sector, city, postal code and estado. The estados have the names they have now, so La Guaira is there and not Vargas.

**Alex knows when a job is in Venezuela.** Alex works out a job's country from the posting's location, such as "Caracas", "Maracaibo" or "Valencia, Carabobo", and from sites whose address ends in `.ve`. "Valencia", "Mérida" and "Trujillo" alone are places in several countries, so Alex doesn't guess. "Barcelona" alone is read as the city in Spain; "Barcelona, Anzoátegui" is read as the Venezuelan one.

**Your address, each part in its place.** "Dirección de habitación" gets your street and building, "Urbanización" and "Sector" your urbanización, "Estado" your estado and "Zona postal" your postal code. Your details don't keep the municipio or the parroquia, so Alex asks you for them instead of filling in something close.

**Two phones, not one twice.** "Teléfono celular" gets your phone number. "Teléfono habitación", the phone at home, is asked.

**The pay you want, not the pay you had.** "Sueldo al que aspira" gets the pay you want from Your details. A field for your current or last pay is always asked.

**What else Alex fills in.** When you choose "Fill it for me", Alex fills your nombres, apellidos and email. Next to every answer, the review shows where it came from.

**Your currículum.** Exported resumes for a job in Venezuela use Letter paper (tamaño carta), unless you chose a paper size in Settings. Some employers, such as [one university in its own job application](http://login.unica.edu.ve/descargas/p_solicitud_empleo.pdf), ask for a photo and a date of birth. Alex leaves both out and tells you so at the review, so you can decide.

## What Alex leaves to you, and why

- **ID numbers and bank details:** your cédula de identidad, your RIF, your IVSS insured number, your passport and driving licence numbers, your bank account and your pago móvil details.
- **Who you are:** your gender, ethnicity, nationality, religion, politics, union membership and sexual orientation, and the Carnet de la Patria.
- **Your health and family:** a disability, your blood type, pregnancy, your date and place of birth, your age, your estado civil and your carga familiar.
- **Your situation:** your registration with IVSS or FAOV, criminal records and military registration.

Venezuelan law is on your side here. The [labour law (LOTTT)](https://mronline.org/wp-content/uploads/2018/12/lott_tabloideminciweb.pdf), in article 21, bans discrimination in access to work by race, sex, age, marital status, union membership, religion, political opinion, nationality, sexual orientation, disability or social origin. It says job applications may not go against that, and that nobody may be discriminated against at work for a criminal record. The rest of the list is Alex's own rule.

The Carnet de la Patria is on the list because it has been used to [follow how people vote](https://accesoalajusticia.org/regimen-institucionalizo-carnet-patria-para-intimidar-discriminar-poblacion/), according to the Venezuelan organization Acceso a la Justicia. Whether to answer is your decision, not Alex's.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Alex is built never to keep government ID numbers, payment details or dates of birth. The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Postularme" or "Enviar"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes.

## Not yet checked by someone in Venezuela

We built Venezuela's support from public sources, such as the labour law, the Constitution and one university's job application form. Each is listed in Alex's code with the date we read it. We found no official text on how many digits a cédula has or on how the RIF's last digit is worked out. Nobody who lives in Venezuela and fills these forms has checked the labels yet.

That is why Your details shows a note when Venezuela is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps.

## What's next

This release also adds [El Salvador](/blog/alex-in-el-salvador), [Honduras](/blog/alex-in-honduras), [Nicaragua](/blog/alex-in-nicaragua), [Panama](/blog/alex-in-panama) and [Paraguay](/blog/alex-in-paraguay), each with its own post. Alex already worked for job applications in [Colombia](/blog/alex-in-colombia) and [Brazil](/blog/alex-in-brazil) next door, and in Spanish-speaking countries such as [Ecuador](/blog/alex-in-ecuador), [Peru](/blog/alex-in-peru), [the Dominican Republic](/blog/alex-in-dominican-republic) and [Spain](/blog/alex-in-spain).

## In short

Alex now fills Venezuelan job forms with your name, email, celular, the pay you want, and your address with its urbanización, city, estado and zona postal. Your municipio, parroquia, home phone and last pay are asked. Your cédula, RIF and other personal answers stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in Venezuela, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
