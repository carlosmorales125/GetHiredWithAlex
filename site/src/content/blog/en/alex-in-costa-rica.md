---
title: 'Alex now works for job applications in Costa Rica'
description: 'Alex now fills Costa Rican job forms with your provincia, cantón, distrito and otras señas. Your cédula, DIMEX and other personal details stay with you.'
date: 2026-12-25
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-costa-rica'
translatedFrom: null
draft: false
---

Alex could already write your currículum and cover letter in Spanish, but filling in a Costa Rican oferta de servicios was still up to you. Those forms ask for your cédula or DIMEX, for an address in provincia, cantón and distrito with "otras señas", and often for your hoja de delincuencia.

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Costa Rica

**Your details, with Costa Rica as home.** In Settings, or during the first setup, you can pick Costa Rica as your home country. Alex then tells you when a phone number doesn't look like a Costa Rican one, and asks your address with its distrito, city, provincia and postal code. Put your cantón where Alex asks for the city.

**Alex knows when a job is in Costa Rica.** Alex works out a job's country from the posting's location, such as "Heredia", "Escazú, San José" or "San José, Costa Rica", and from sites whose address ends in `.cr`. "San José" alone could be in Costa Rica, Uruguay or California, and "Cartago" is also a city in Colombia, so for those Alex doesn't guess.

**Provincia, cantón and distrito, never mixed up.** Each field gets its own part of your address. If you haven't saved your distrito, Alex asks for it, and never works it out from your street.

**Directions count as an address.** Many Costa Rican addresses say how to get there: "De la iglesia, 200 m norte". Save yours as you would write it, in the street line. "Dirección exacta" and "Otras señas" both get that line.

**The pay you want, not the pay you had.** "Pretensión salarial" gets the pay you want from Your details. A field for your current or last pay is always asked.

**What else Alex fills in.** When you choose "Fill it for me", Alex fills your nombre, apellidos, email and teléfono. If a form asks for "Primer apellido" and "Segundo apellido" apart, Alex asks you instead of guessing where to split them. Next to every answer, the review shows where it came from.

**Your currículum.** Exported resumes for a job in Costa Rica use [US Letter paper](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), unless you chose a paper size in Settings. [La Nación's advice for job seekers](https://www.nacion.com/el-pais/busca-empleo-asi-se-prepara-una-entrevista/EUPMXE2UVNBE7HK3GXFRQOTZF4/story/) is that a photo, your marital status, your children and your home address aren't needed. Alex leaves the photo and the date of birth out, and the review adds no note.

## What Alex leaves to you, and why

- **ID numbers and bank details:** your cédula de identidad, DIMEX or NITE, your insured person's number at the Caja, your passport and driving licence numbers, and your bank account or IBAN.
- **Who you are:** your gender, nationality, migration status, ethnicity, religion, politics, union membership and sexual orientation.
- **Your health and family:** a disability or the support you need under Ley 7600, your blood type, pregnancy, your date and place of birth, your age, your estado civil and your children.
- **Your situation:** your hoja de delincuencia and your housing.

Costa Rican law is on your side here. The [Código de Trabajo](https://www.mtss.go.cr/elministerio/marco-legal/documentos/Codigo_Trabajo_RPL.pdf) bans discrimination at work by age, ethnicity, sex, religion, race, sexual orientation, marital status, political opinion, origin, health, disability, union membership or economic situation, among other grounds (article 404), and says everyone has the same opportunities to get a job (article 408). [Ley 8968](https://www.micitt.go.cr/sites/default/files/marco_juridico_legal/08.%20Ley%20n.%C2%B0%208968%20Ley%20de%20Protecci%C3%B3n%20de%20la%20Persona%20frente%20al%20tratamiento%20de%20sus%20datos%20personales..pdf) says nobody is obliged to give sensitive data, such as their origin, beliefs or politics.

The hoja de delincuencia is different: [most employers ask for it](https://qcostarica.com/costa-rica-proposes-eliminating-criminal-record-after-sentence-served), according to one news report. Whether and when you hand it over is your decision, so Alex leaves that field to you too.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Alex is built never to keep government ID numbers, payment details or dates of birth. A cédula has [nine digits and no check digit](https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/Costa-Rica-TIN.pdf), so it looks like many phone and order numbers. Alex recognizes one by its name: "Cédula 1-1234-5678" is never kept, while the same digits alone look like any other number. If your currículum shows your cédula with no word beside it, take it out before you import the file. An IBAN is recognized on its own by its check digits.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Enviar" or "Aplicar"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes.

## Not yet checked by someone in Costa Rica

We built Costa Rica's support from public sources, such as the laws above, the tax authority's list of ID numbers and the job application forms of public bodies. Each is listed in Alex's code with the date we read it. We found no source for the shape of the Caja's insured person's number. Nobody who lives in Costa Rica and fills these forms has checked the labels yet.

That is why Your details shows a note when Costa Rica is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps.

## What's next

This release also adds [Ecuador](/blog/alex-in-ecuador), [Uruguay](/blog/alex-in-uruguay), [Guatemala](/blog/alex-in-guatemala), [Bolivia](/blog/alex-in-bolivia) and [the Dominican Republic](/blog/alex-in-dominican-republic), each with its own post. Alex already worked for job applications in [Spain](/blog/alex-in-spain), [Mexico](/blog/alex-in-mexico), [Argentina](/blog/alex-in-argentina), [Chile](/blog/alex-in-chile), [Colombia](/blog/alex-in-colombia) and [Peru](/blog/alex-in-peru). Since Alex 2.2.0, El Salvador, Honduras, Nicaragua, Panama, Paraguay and Venezuela work too.

## In short

Alex now fills Costa Rican job forms with your name, email, teléfono, the pay you want, and your address with its provincia, cantón, distrito and otras señas. Your last pay is asked. Your cédula, DIMEX, hoja de delincuencia and other personal answers stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in Costa Rica, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
