---
title: 'Alex now works for job applications in Colombia'
description: 'Alex now fills Colombian job forms in Spanish or English: barrio, municipio and departamento. Your cédula, EPS and other personal details stay with you.'
date: 2026-12-24
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-colombia'
translatedFrom: null
draft: false
---

Alex could already write your hoja de vida and cover letter in Spanish, but filling in a Colombian application form was still up to you. Those forms ask for more than a US form does: your tipo and número de documento, your barrio, municipio and departamento, and often your EPS, your pension fund, your RH and your estrato.

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Colombia

**Your details, with Colombia as home.** In Settings, or during the first setup, you can pick Colombia as your home country. Alex then tells you when a phone number doesn't look like a Colombian one, and asks your address with its barrio, city, departamento and postal code.

**Alex knows when a job is in Colombia.** Alex works out a job's country from the posting's location, such as "Bogotá", "Medellín" or "Bucaramanga, Santander". "CO" is also Colorado's code, so "Bogotá, CO" is Colombia and "Denver, CO" is the United States. A few names, such as Cartagena or Armenia, are places in other countries too: with nothing beside them, Alex doesn't guess.

**Your address, as Colombians write it.** "Carrera 7 # 71-21, Apto 502" goes into "Dirección" just as you typed it. "Barrio" fills from Your details, "Municipio" gets your city, and "Departamento" gets your departamento, such as Antioquia, not your apartment number.

**What else Alex fills in.** When you choose "Fill it for me", Alex fills your nombres, apellidos, email, celular and the pay you want. A field for your current or last salary is yours to answer; Alex never puts the pay you want there. Next to every answer, the review shows where it came from.

**Your hoja de vida.** Exported resumes for a job in Colombia use Letter paper, the size [listed for Colombia in the Unicode locale data](https://raw.githubusercontent.com/unicode-org/cldr-json/main/cldr-json/cldr-core/supplemental/measurementData.json), unless you chose a paper size in Settings. Advice on photos is mixed: [El Colombiano](https://www.elcolombiano.com/empleos/contenidos/como-debe-hacer-una-hoja-de-vida-efectiva-para-encontrar-empleo-FO28405770) says one isn't always needed but may be included, while a headhunter quoted by [Portafolio](https://www.portafolio.co/economia/empleo/este-es-el-secreto-de-una-buena-hoja-de-vida-627721) says to leave it out. Alex leaves it out, and the review reminds you to add one yourself if the employer expects it. Alex doesn't fill in the Formato Único de Hoja de Vida that public jobs ask for.

## What Alex leaves to you, and why

- **ID numbers and bank details:** your cédula de ciudadanía or de extranjería, tarjeta de identidad, PPT, NIT or RUT, passport, libreta militar and driving licence numbers, where and when your document was issued, and your bank account.
- **Who you are:** your gender, nationality, ethnicity, religion, politics, union membership and sexual orientation.
- **Your health and family:** your RH, a disability, pregnancy, your date and place of birth, your age, your estado civil and your children.
- **Your situation:** your EPS, pension fund, ARL and caja de compensación, your estrato, whether you are a victim of the armed conflict, credit reports, criminal records and military service.

Colombian law treats many of these with care. [Ley 1581 de 2012](https://normograma.dian.gov.co/dian/compilacion/docs/ley_1581_2012.htm) calls data on ethnic origin, politics, religion, union membership, health and sex life sensitive, and [Decreto 1377 de 2013](https://normograma.dian.gov.co/dian/compilacion/docs/decreto_1377_2013.htm) says nothing may be made conditional on giving them. [Ley 2114 de 2021](https://normograma.mintic.gov.co/mintic/compilacion/docs/ley_2114_2021.htm) forbids pregnancy tests as a requirement for a job, and interview questions about plans to have children. The rest of the list is Alex's own rule.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Alex is built never to keep government ID numbers, payment details or dates of birth. A cédula has no check digit we could find a source for, and its ten digits look like a phone number, so Alex recognizes it by its name: "CC 1.023.456.789" is never kept, while the same digits alone look like any other number. A NIT written with its check digit after a dash is recognized on its own.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Enviar hoja de vida" or "Postularme"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes.

## Not yet checked by someone in Colombia

We built Colombia's support from public sources, such as the laws above and the DIAN's rule for the NIT's check digit. Each is listed in Alex's code with the date we read it. Nobody who lives in Colombia and fills these forms has checked the labels yet.

That is why Your details shows a note when Colombia is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps.

## What's next

Alex now also works for job applications in [Spain](/blog/alex-in-spain), [Mexico](/blog/alex-in-mexico), [Argentina](/blog/alex-in-argentina), [Chile](/blog/alex-in-chile) and [Peru](/blog/alex-in-peru), all in the same release, and already did in [Equatorial Guinea](/blog/alex-in-equatorial-guinea). Since Alex 2.2.0, El Salvador, Honduras, Nicaragua, Panama, Paraguay and Venezuela work too.

## In short

Alex now fills Colombian job forms with your name, email, celular, the pay you want, and your address with its barrio, municipio and departamento. Your cédula, NIT, EPS, RH, estrato and other personal answers stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in Colombia, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
