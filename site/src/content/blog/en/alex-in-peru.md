---
title: 'Alex now works for job applications in Peru'
description: 'Alex now fills Peruvian job forms in Spanish or English, with your distrito and departamento. Your DNI, RUC and other personal details stay with you.'
date: 2026-12-24
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-peru'
translatedFrom: null
draft: false
---

Alex could already write your currículum and cover letter in Spanish, but filling in a Peruvian application form was still up to you. Those forms ask for your DNI, for an address in three levels (distrito, provincia and departamento), for your pension system, and often for your last pay beside the pay you want.

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Peru

**Your details, with Peru as home.** In Settings, or during the first setup, you can pick Peru as your home country. Alex then tells you when a phone number doesn't look like a Peruvian one, and asks your address with its distrito, city, departamento and postal code.

**Alex knows when a job is in Peru.** Alex works out a job's country from the posting's location, such as "Lima", "Arequipa" or "Trujillo, Perú", and from sites whose address ends in `.pe`. "Lima, Ohio" is still the United States. "Trujillo" alone is a place in several countries, so Alex doesn't guess.

**Distrito and departamento, never mixed up.** "Dirección" gets your street and number, "Distrito" your distrito and "Departamento" your departamento. Your details doesn't keep the provincia, so Alex asks you for it instead of filling in the departamento. If you haven't saved your distrito, Alex asks for that too, and never works it out from your street.

**The pay you want, not the pay you had.** "Pretensión salarial" gets the pay you want from Your details. A field for your current or last pay, such as "Última remuneración", is always asked.

**What else Alex fills in.** When you choose "Fill it for me", Alex fills your nombres, apellidos, email and celular. Next to every answer, the review shows where it came from.

**Your currículum.** Exported resumes for a job in Peru use [A4 paper](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), unless you chose a paper size in Settings. We found no reputable source on whether employers in Peru expect a photo or date of birth, so the review adds no note, and Alex leaves both out.

## What Alex leaves to you, and why

- **ID numbers and bank details:** your DNI, carné de extranjería, RUC, passport and driving licence (brevete) numbers, your pension code (CUSPP), and your bank account or CCI.
- **Who you are:** your gender, nationality, ethnicity, religion, politics, union membership and sexual orientation.
- **Your health and family:** a disability or your CONADIS card, your blood type, pregnancy, your date and place of birth, your age, your estado civil and your children.
- **Your situation:** your pension system (AFP or ONP), credit reports, police and criminal records, and military service.

Peruvian law is on your side here. [Ley 26772](https://faolex.fao.org/docs/pdf/per201903.pdf) says a job offer may not hold requirements that discriminate by race, sex, religion, opinion, origin, economic condition, politics, marital status or age, among other grounds. [El Peruano](https://elperuano.pe/noticia/310203-buscas-empleo-conoce-que-preguntas-pueden-vulnerar-tus-derechos-en-una-entrevista-laboral) reports the labour inspectorate's advice that interviewers shouldn't ask about your children, marital status, origin, religion, age or a disability. And [Ley 29733](https://faolex.fao.org/docs/pdf/per170923.pdf) counts your income as sensitive data, along with your health, origin and beliefs. The rest of the list is Alex's own rule.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Alex is built never to keep government ID numbers, payment details or dates of birth. The eight digits of a DNI look like many other numbers, so Alex recognizes one by its name: "DNI 45678912" is never kept, while the same digits alone look like any other number. A person's RUC, which holds the DNI, is recognized on its own by its check digit.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Postular" or "Enviar"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes.

## Not yet checked by someone in Peru

We built Peru's support from public sources, such as the laws above and the tax authority's list of document types. Each is listed in Alex's code with the date we read it. We found no official text for the RUC's check digit, so Alex uses the rule from a widely used open-source library. Nobody who lives in Peru and fills these forms has checked the labels yet.

That is why Your details shows a note when Peru is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps.

## What's next

Alex now also works for job applications in [Spain](/blog/alex-in-spain), [Mexico](/blog/alex-in-mexico), [Argentina](/blog/alex-in-argentina), [Chile](/blog/alex-in-chile) and [Colombia](/blog/alex-in-colombia), all in the same release, and already did in [Equatorial Guinea](/blog/alex-in-equatorial-guinea). Since Alex 2.2.0, El Salvador, Honduras, Nicaragua, Panama, Paraguay and Venezuela work too.

## In short

Alex now fills Peruvian job forms with your name, email, celular, the pay you want, and your address with its distrito and departamento. Your provincia and last pay are asked. Your DNI, RUC, pension details and other personal answers stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in Peru, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
