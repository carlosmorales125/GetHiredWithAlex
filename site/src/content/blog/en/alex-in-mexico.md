---
title: 'Alex now works for job applications in Mexico'
description: 'Alex now fills Mexican job forms, with your colonia and address numbers. Your CURP, RFC and NSS stay with you.'
date: 2026-12-24
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-mexico'
translatedFrom: null
draft: false
---

Anyone who has filled in a Mexican [solicitud de empleo](https://novoresume.com/es/recursos/solicitud-de-empleo) knows how much it asks: your address with its colonia, then your CURP, your RFC with homoclave, your Social Security number, your age, your estado civil and how many people depend on you. Online forms often ask the same.

Alex now fills in the ordinary fields from the details you saved, and hands the personal ones back to you. Here is what works, what stays with you, and what we still need help checking.

## What works for applications in Mexico

**Your details, with Mexico as home.** In Settings, or during the first setup, you can pick Mexico as your home country. Your details then asks for your address the Mexican way, with the number in its own field, the colonia (shown as "Neighborhood" in English), the five-digit postal code and the state, and tells you when a phone number doesn't look Mexican.

**Alex knows when a job is in Mexico.** When you add a job, Alex works out its country from the posting's location: a city such as Monterrey, Tijuana or Cancún, a state, or a short form such as "Monterrey, NL". Some names belong to several countries. "Guadalajara", "León" or "Mérida" alone doesn't tell Alex where the job is, but "Guadalajara, Jalisco" does.

**Forms in Spanish or English.** "Nombre(s)" gets your given name and "Apellidos" your family names. "Correo electrónico", "Teléfono celular", "Calle", "Colonia", "Código postal", "Ciudad" and "Estado" fill from Your details, and so does the pay you want ("Sueldo deseado"). Your current pay is asked. Next to every answer, the review shows where it came from.

**"Municipio" and "Alcaldía" aren't filled from your city.** Their names often differ: Cancún, for example, is in the municipio of Benito Juárez. Check these fields with care.

**Your resume.** Exported resumes for a job in Mexico use Letter paper, [the usual size there](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), unless you chose another in Settings. Alex leaves out a photo and your date of birth: guides say [photos are less usual on Mexican CVs](https://www.jobseeker.com/es/curriculum-vitae/articulos/curriculum-mexicano), and that personal data belong in the solicitud instead.

## What Alex leaves to you, and why

Alex doesn't answer these for you, in Spanish or English:

- **ID numbers and bank details:** your CURP, RFC, Social Security number (NSS), voter credential (INE, clave de elector), cartilla militar, passport and driving licence numbers, and your CLABE, account or card number.
- **Who you are:** gender, nationality, migration status, ethnic origin or being part of an indigenous community, religion, politics, union membership and sexual orientation.
- **Family:** your estado civil, your children, the people who depend on you ("Dependientes económicos"), and your parents' names.
- **Your health and birth:** a disability, your state of health, your blood type, a pregnancy, your date and place of birth, your birth certificate, your age, and the photo some forms ask for.
- **Your past and other people:** a criminal record, military service, and your emergency contacts.

Mexico's [Federal Labour Law](https://www.diputados.gob.mx/LeyesBiblio/pdf/LFT.pdf) says employers may not refuse workers because of their origin, gender, age, disability, social condition, health, religion, opinions, sexual preferences or marital status (article 133). The [federal law against discrimination](https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPED.pdf) adds others, such as pregnancy, family situation and criminal record. The [personal data law of March 2025](https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPDPPP.pdf) treats data on health, ethnic origin, beliefs, political opinions and sexual preference as sensitive. The rest of the list is Alex's own rule for every country.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the field's own label from the form. You type those answers yourself, in the browser window.

Alex never keeps the ID numbers it recognizes. It knows a CURP, an RFC with its homoclave and a clave de elector by their shape, a CLABE by its check digit, and any of these numbers when its name is beside it. An eleven-digit NSS with nothing naming it looks like many other numbers, so name it if you ever type one, or better, leave it out.

US equal-opportunity answers stay on US forms: a question about your gender or ethnic origin on a form for a job here is always yours to answer. When Alex recognizes one of these personal questions, it never saves your answer and never asks an AI model to draft one.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and addresses, and Alex puts the real values in on your computer. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Enviar solicitud" or "Postularme"), shows you what was filled in and where each answer came from, and lists what you still need to fill in yourself. You check everything in the browser window and click the send button when you are ready.

The browser agent is also optional: Alex still writes your tailored resume and cover letter if you would rather fill forms by hand.

## Not yet checked by someone in Mexico

We built Mexico's support from public sources: the laws above, the Universal Postal Union's address guide, descriptions of the ID numbers, and guides to the solicitud de empleo and the Mexican CV. Each source is listed in Alex's code with the date we looked it up. The Spanish labels haven't been checked yet by someone who fills these forms in Mexico.

That is why Your details shows a note when Mexico is your home country: "These details for Mexico haven't been checked by someone who lives there yet." Next to it is a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing.

If you live in Mexico and something looks wrong, please tell us. A one-line email with the field's label helps.

## What's next

Alex now also works for job applications in [Spain](/blog/alex-in-spain), [Argentina](/blog/alex-in-argentina), [Chile](/blog/alex-in-chile), [Colombia](/blog/alex-in-colombia) and [Peru](/blog/alex-in-peru), all in the same release, and already did in [Equatorial Guinea](/blog/alex-in-equatorial-guinea). Since Alex 2.2.0, El Salvador, Honduras, Nicaragua, Panama, Paraguay and Venezuela work too.

## In short

Alex now fills Mexican job forms with your name, email, phone number, address with its colonia, and the pay you want. It leaves your CURP, RFC, NSS, bank details, date of birth, estado civil, dependants, health and other personal questions to you, and it never clicks the send button.

[Download Alex](/download) to try it on your next application in Mexico, and read how your details stay on your computer on the [privacy by design page](/privacy-by-design).
