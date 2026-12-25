---
title: 'Alex now works for job applications in El Salvador'
description: 'Alex now fills Salvadoran job forms in Spanish or English, with your distrito and departamento. Your DUI, NIT and other personal details stay with you.'
date: 2026-12-25
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-el-salvador'
translatedFrom: null
draft: true
---

Alex could already write your currículum and cover letter in Spanish, but filling in a Salvadoran solicitud de empleo was still up to you. Those forms ask for your DUI, your ISSS number and your AFP, and for an address whose parts changed names in 2024.

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in El Salvador

**Your details, with El Salvador as home.** In Settings, or during the first setup, you can pick El Salvador as your home country. Alex then asks your address the way it is written there: street, colonia, postal code, city and departamento.

**Alex knows when a job is in El Salvador.** Alex works out a job's country from the posting's location, such as "San Salvador, El Salvador", "Santa Tecla" or "Soyapango", and from sites whose address ends in `.sv`. Some names are shared: there is a San Salvador in Argentina and in the Bahamas too, and "Santa Ana" and "San Miguel" are places in several countries. When one of them stands alone, Alex doesn't guess.

**Distrito and municipio, old and new.** Since May 2024 El Salvador has [44 municipios, and the 262 old ones are distritos](https://diario.elmundo.sv/politica/los-44-municipios-de-el-salvador-a-partir-del-1-de-mayo-de-2024). Santa Tecla, for example, is now a distrito of La Libertad Sur. Forms haven't all caught up, so Alex reads them like this:

- "Distrito" gets your town.
- "Municipio" on its own gets your town too, since many people still use the old names.
- When a form asks for both, the municipio is a new one, which Your details don't keep, so Alex asks you.

**Colonia and departamento, each in its place.** "Colonia" gets your colonia, never your town, and "Departamento" your departamento. If a form asks your cantón or caserío, Alex asks you.

**The pay you want, not the pay you had.** "Pretensión salarial" gets the pay you want from Your details. A field for your current or last pay is always asked.

**What else Alex fills in.** When you choose "Fill it for me", Alex fills your nombres, apellidos, email and teléfono. If a form asks your first and second surname apart, or your apellido de casada, Alex asks you instead of guessing. Next to every answer, the review shows where it came from.

**Your currículum.** Exported resumes for a job in El Salvador use [US Letter paper](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), unless you chose a paper size in Settings. We found no reliable source saying that Salvadoran employers expect a photo or a date of birth on a currículum, so Alex leaves both out.

## What Alex leaves to you, and why

- **ID numbers and bank details:** your DUI, NIT, ISSS number and NUP, a resident's card, your passport and driving licence numbers, and your bank account.
- **Who you are:** your gender, nationality, ethnicity, religion, politics, union membership and sexual orientation.
- **Your health and family:** a disability, your health, pregnancy, your date and place of birth, your age, your estado familiar, your spouse's name and your children.
- **Your situation:** your AFP, your solvencia de la PNC, your credit history and military service.

Salvadoran law is on your side for much of this. The Código de Trabajo [bars employers from asking women who apply for a pregnancy test, from asking for an HIV test, and from using your credit history as a condition to hire you](https://consortiumlegal.com/2022/09/19/el-salvador-la-discriminacion-laboral-en-el-marco-legal-salvadoreno/). The [data protection law of 2024](https://www.icnl.org/wp-content/uploads/Ley-para-la-proteccion-de-datos-personales.pdf) treats your religion, ethnic origin, politics, union membership and health as sensitive, and says nobody can be made to give such data (articles 4 and 37). The rest of the list is Alex's own rule.

You may still be asked. The government's own job site, for example, [asks for the DUI number and the date of birth](https://www.elsalvador.com/?p=1280824) of the people who sign up. What you answer is your choice, and Alex doesn't make it for you.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Alex is built never to keep government ID numbers, payment details or dates of birth. The DUI [took the place of the NIT for Salvadorans](https://www.csj.gob.sv/wp-content/uploads/2022/03/09.03.2022-Indicaciones-relativas-a-la-homologacion-del-DUI-y-NIT-boletin-01.pdf), while companies, minors and foreigners still have one. An older NIT holds your date of birth, so Alex treats both the same way and recognizes them by their names.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Enviar solicitud"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes.

## Not yet checked by someone in El Salvador

We built El Salvador's support from public sources, such as the data protection law and the Supreme Court's note on the DUI. Each is listed in Alex's code with the date we read it. We couldn't open the text of the Código de Trabajo itself, so we relied on a law firm and a newspaper that explain it. We also found no official text for how the DUI's last digit is worked out. Nobody who lives in El Salvador and fills these forms has checked the labels yet.

That is why Your details shows a note when El Salvador is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps, above all if a form uses distrito or municipio in a way we didn't expect.

## What's next

This release also adds [Honduras](/blog/alex-in-honduras), [Nicaragua](/blog/alex-in-nicaragua), [Panama](/blog/alex-in-panama), [Paraguay](/blog/alex-in-paraguay) and [Venezuela](/blog/alex-in-venezuela), each with its own post. Alex already worked for job applications in [Guatemala](/blog/alex-in-guatemala), [Costa Rica](/blog/alex-in-costa-rica), [Mexico](/blog/alex-in-mexico), [the Dominican Republic](/blog/alex-in-dominican-republic) and other Spanish-speaking countries. More are on the way.

## In short

Alex now fills Salvadoran job forms with your name, email, teléfono, the pay you want, and your address with its colonia, distrito and departamento. A new municipio and your last pay are asked. Your DUI, NIT, ISSS number, AFP and other personal answers stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in El Salvador, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
