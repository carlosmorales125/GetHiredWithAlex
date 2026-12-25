---
title: 'Alex now works for job applications in Ecuador'
description: 'Alex now fills Ecuadorian job forms in Spanish or English, with your provincia and city. Your cédula, RUC and other personal details stay with you.'
date: 2026-12-25
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-ecuador'
translatedFrom: null
draft: false
---

Alex could already write your hoja de vida and cover letter in Spanish, but filling in an Ecuadorian application form was still up to you. Those forms ask for your cédula, for an address with a provincia, cantón and parroquia, and often for how many people depend on you or whether you owe money.

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Ecuador

**Your details, with Ecuador as home.** In Settings, or during the first setup, you can pick Ecuador as your home country. Alex then tells you when a phone number doesn't look like an Ecuadorian one, and asks your address with its barrio, city, provincia and postal code.

**Alex knows when a job is in Ecuador.** Alex works out a job's country from the posting's location, such as "Quito", "Guayaquil" or "Cuenca, Azuay", and from sites whose address ends in `.ec`. "Cuenca" alone is also a city in Spain, so Alex doesn't guess, unless the site itself is Ecuadorian.

**Each part of the address in its place.** "Calle principal" gets your street and number, "Provincia" your provincia and "Ciudad" your city. Your details doesn't keep the cantón, the parroquia or the cross street ("Calle secundaria"), so Alex leaves those to you instead of filling them with something else. "Departamento" is your apartment.

**The pay you want, not the pay you had.** "Aspiración salarial" gets the pay you want from Your details. A field for your current or last pay is never filled with it.

**What else Alex fills in.** When you choose "Fill it for me", Alex fills your nombres, apellidos, email and celular. A "Teléfono convencional" is a landline, so your celular doesn't go there. Next to every answer, the review shows where it came from.

**Your hoja de vida.** Exported resumes for a job in Ecuador use A4 paper, unless you chose a paper size in Settings. The newspaper [Primicias](https://www.primicias.ec/revistagestion/tu-dinero/hoja-vida-exitosa-abra-puertas-99996/) calls a photo optional and suggests leaving out your marital status and children. Alex leaves out your photo and date of birth, and the review adds no note about them.

## What Alex leaves to you, and why

- **ID numbers and bank details:** your cédula, RUC, passport and driving licence numbers, and your bank account.
- **Who you are:** your gender, nationality, ethnicity, religion, politics, union membership and sexual orientation.
- **Your health and family:** a disability or your disability card (the carné del CONADIS), your blood type, pregnancy, your date and place of birth, your age, your estado civil, your children and your cargas familiares.
- **Your situation:** your IESS membership, debts and credit reports, police and criminal records, your libreta militar and your certificado de votación.

These questions do turn up. One cooperative's [application form](https://www.jep.coop/documents/20182/41979/Solicitud-Empleo.pdf/5e534d24-cf9a-48ce-8925-a47efd9d21bc) from 2019 asks for your estado civil, how many dependants you have, how much you owe, and whether you hold a CONADIS card.

Ecuador's law is on your side with some of them. The [Código del Trabajo](https://faolex.fao.org/docs/pdf/ecu213857.pdf) (article 79) says equal work gets equal pay, whatever your age, sex, ethnicity, religion, politics, sexual orientation, health or disability. According to the law firm [NMS](https://nmslaw.com.ec/blog/2025/08/25/normativa-discriminacion-violencia-acoso-laboral-ecuador/), a ministerial order of 2025 from the labour ministry says private employers may not ask candidates for pregnancy or HIV tests, union information or photographs. And the [data protection law](https://procuraduria.utpl.edu.ec/sitios/documentos/NormativasPublicas/Ley%20de%20Org%C3%A1nica%20de%20Protecci%C3%B3n%20de%20Datos.pdf) counts your health, ethnicity, religion and politics as sensitive data. The rest of the list is Alex's own rule.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

## How Alex recognizes a cédula

Alex is built never to keep government ID numbers, payment details or dates of birth. A cédula has ten digits, and so does an Ecuadorian celular. The last digit of a cédula is a check digit, but about one ordinary phone number in ten passes that check by chance.

So Alex looks at how the number is written and what stands near it. "Cédula 1714307103" is never kept, nor is "171430710-3" with its dash. The same ten digits run together, with nothing to say what they are, look like a phone number and are treated as one. A person's RUC, which is the cédula followed by 001, is recognized on its own.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Postular" or "Enviar"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes.

## Not yet checked by someone in Ecuador

We built Ecuador's support from public sources, such as the laws above and the OECD's page on tax numbers. Each is listed in Alex's code with the date we read it. We found no official text for the cédula's check digit, so Alex uses the rule from a widely used open-source library. Nobody who lives in Ecuador and fills these forms has checked the labels yet.

That is why Your details shows a note when Ecuador is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps.

## What's next

This release also adds [Uruguay](/blog/alex-in-uruguay), [Guatemala](/blog/alex-in-guatemala), [Costa Rica](/blog/alex-in-costa-rica), [Bolivia](/blog/alex-in-bolivia) and [the Dominican Republic](/blog/alex-in-dominican-republic), each with its own post. Alex already worked for job applications in [Spain](/blog/alex-in-spain), [Mexico](/blog/alex-in-mexico), [Argentina](/blog/alex-in-argentina), [Chile](/blog/alex-in-chile), [Colombia](/blog/alex-in-colombia) and [Peru](/blog/alex-in-peru). Since Alex 2.2.0, El Salvador, Honduras, Nicaragua, Panama, Paraguay and Venezuela work too.

## In short

Alex now fills Ecuadorian job forms with your name, email, celular, the pay you want, and your address with its provincia. Your cantón and parroquia are left to you. Your cédula, RUC and other personal answers stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in Ecuador, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
