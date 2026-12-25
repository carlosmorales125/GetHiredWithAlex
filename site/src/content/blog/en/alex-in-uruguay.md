---
title: 'Alex now works for job applications in Uruguay'
description: 'Alex now fills Uruguayan job forms in Spanish or English, with your departamento and apto. Your cédula, credencial and health details stay with you.'
date: 2026-12-25
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-uruguay'
translatedFrom: null
draft: false
---

Alex could already write your currículum and cover letter in Spanish, but filling in a Uruguayan application form was still up to you. Those forms can ask for your cédula and your credencial cívica, for an address with a door number, an apto. and a departamento, and for your mutualista or your carné de salud.

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Uruguay

**Your details, with Uruguay as home.** In Settings, or during the first setup, you can pick Uruguay as your home country. Alex then tells you when a phone number doesn't look like a Uruguayan one, and asks your address with its door number, barrio, city, departamento and postal code.

**Alex knows when a job is in Uruguay.** Alex works out a job's country from the posting's location, such as "Montevideo", "Punta del Este" or "Salto, Uruguay", and from sites whose address ends in `.uy`. Several departamentos share their names with other places. "Florida" alone could be the US state and "San José" the capital of Costa Rica, so Alex doesn't guess.

**A departamento is a departamento.** In Argentina and Chile, "Departamento" on a form is an apartment. In Uruguay it is where you live, such as Canelones or Maldonado, and Alex fills it that way. Your apartment goes under "Apto.".

**Each part of the address in its place.** "Calle" gets your street, "Número de puerta" your door number, "Barrio" your barrio and "Localidad" your city or town.

**The pay you want, not the pay you had.** "Pretensión salarial" gets the pay you want from Your details. A field for your current or last pay, such as "Sueldo actual", is never filled with it.

**What else Alex fills in.** When you choose "Fill it for me", Alex fills your nombres, apellidos, email and celular. Next to every answer, the review shows where it came from.

**Your currículum.** Exported resumes for a job in Uruguay use A4 paper, unless you chose a paper size in Settings. An [example currículum on the government's site](https://www.gub.uy/node/338) holds a date of birth and says a recent photo is optional. Alex leaves both out, and the review reminds you to add them yourself if the employer expects them.

## What Alex leaves to you, and why

- **ID numbers and bank details:** your cédula de identidad, credencial cívica, RUT, passport and driving licence numbers, and your bank account.
- **Who you are:** your gender, nationality, ethnicity, religion, politics, union membership and sexual orientation.
- **Your health and family:** a disability, pregnancy, your mutualista or other health provider, your carné de salud, your date and place of birth, your age, your estado civil and your children.
- **Your situation:** your BPS and AFAP details, criminal records, military service, and whether you were the victim of a violent crime.

Uruguayan law is on your side with many of these. [Ley 16.045](https://www.impo.com.uy/bases/leyes/16045-1989) bars discrimination by sex at work, including in job calls, selection and hiring. [Ley 18.868](https://www.impo.com.uy/bases/leyes/18868-2011) says an employer can't ask for a pregnancy test, or a statement that you aren't pregnant, to select or hire you. And [Ley 18.331](https://www.impo.com.uy/bases/leyes/18331-2008) says nobody can be made to give sensitive data, which include your health, ethnic origin, religion, politics and union membership.

Some questions are there for a good reason. [Ley 19.691](https://www.impo.com.uy/bases/leyes/19691-2018) asks private employers with 25 or more permanent workers to hire people with a disability, so a form may ask about one. Whether to answer is up to you, so Alex leaves that to you as well. The same goes for the [carné de salud](https://www.gub.uy/tramites/carne-salud), the medical check of your fitness for work: Alex doesn't answer whether yours is valid.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

## How Alex recognizes a cédula

Alex is built never to keep government ID numbers, payment details or dates of birth. A Uruguayan cédula ends in a check digit after a dash, such as 1.234.567-2. Written like that, Alex recognizes it on its own and never keeps it.

Eight digits run together are different: a landline in Uruguay has eight digits too. Those count as a cédula only when something near them says so, such as "C.I." or "Cédula de identidad". The credencial cívica, three letters and a number, is also recognized by its name.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Postular" or "Enviar postulación"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes.

## Not yet checked by someone in Uruguay

We built Uruguay's support from public sources, such as the laws above and the government's own example currículum. Each is listed in Alex's code with the date we read it. A decree says the cédula has a check digit but not how to work it out in full, so Alex uses the rule from an open-source library. Nobody who lives in Uruguay and fills these forms has checked the labels yet.

That is why Your details shows a note when Uruguay is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps.

## What's next

This release also adds [Ecuador](/blog/alex-in-ecuador), [Guatemala](/blog/alex-in-guatemala), [Costa Rica](/blog/alex-in-costa-rica), [Bolivia](/blog/alex-in-bolivia) and [the Dominican Republic](/blog/alex-in-dominican-republic), each with its own post. Alex already worked for job applications in [Spain](/blog/alex-in-spain), [Mexico](/blog/alex-in-mexico), [Argentina](/blog/alex-in-argentina), [Chile](/blog/alex-in-chile), [Colombia](/blog/alex-in-colombia) and [Peru](/blog/alex-in-peru). Since Alex 2.2.0, El Salvador, Honduras, Nicaragua, Panama, Paraguay and Venezuela work too.

## In short

Alex now fills Uruguayan job forms with your name, email, celular, the pay you want, and your address with its apto. and departamento. Your cédula, credencial cívica, health provider and other personal answers stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in Uruguay, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
