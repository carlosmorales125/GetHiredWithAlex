---
title: 'Alex now works for job applications in Guatemala'
description: 'Alex now fills Guatemalan job forms in Spanish or English, with your municipio and departamento. Your DPI, NIT and other personal details stay with you.'
date: 2026-12-25
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-guatemala'
translatedFrom: null
draft: false
---

Alex could already write your currículum and cover letter in Spanish, but filling in a Guatemalan solicitud de empleo was still up to you. Those forms ask for your DPI and NIT, for an address with its zona, municipio and departamento, and often for your police record, your blood type and the pueblo you belong to.

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Guatemala

**Your details, with Guatemala as home.** In Settings, or during the first setup, you can pick Guatemala as your home country. Alex then tells you when a phone number doesn't look like a Guatemalan one, and asks your address with its postal code, city and departamento.

**Alex knows when a job is in Guatemala.** Alex works out a job's country from the posting's location, such as "Ciudad de Guatemala", "Mixco" or "Quetzaltenango", and from sites whose address ends in `.gt`. Some names are shared: "Santa Rosa" and "San Marcos" alone are places in several countries, so Alex doesn't guess. "León, GT" is in Mexico, where GT is short for Guanajuato.

**Municipio and departamento, each in its place.** "Municipio" gets your city and "Departamento" your departamento. In Argentina or Chile the same word can mean an apartment, so Alex reads it by the job's country.

**Your zona stays in your street line.** Guatemalan addresses hold the zona, as in "5a. avenida 10-20, zona 10", so Alex keeps it there and fills "Dirección" with the whole line. When a form has a "Zona" field of its own, Alex asks you, and never puts another part of your address in it.

**The pay you want, not the pay you had.** "Pretensión salarial" gets the pay you want from Your details. A field for your current or last pay, such as "Sueldo devengado", is always asked.

**What else Alex fills in.** When you choose "Fill it for me", Alex fills your nombres, apellidos, email and celular. If a form asks your first and second surname apart, Alex asks you instead of guessing where to split them. Next to every answer, the review shows where it came from.

**Your currículum.** Exported resumes for a job in Guatemala use [US Letter paper](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), unless you chose a paper size in Settings. The labour ministry's employment service has [listed the date of birth](https://www.prensalibre.com/economia/herramienta-indispensable-para-encontrar-trabajo/) among a currículum's details, and a recruiter told Prensa Libre that [the photo should be a formal one](https://www.prensalibre.com/?p=17406195). So the review reminds you that employers may expect both. Alex leaves them out, and you decide whether to add them.

## What Alex leaves to you, and why

- **ID numbers and bank details:** your DPI and its CUI, your NIT, your IGSS and IRTRA numbers, your passport and driving licence numbers, and your bank account.
- **Who you are:** your gender, nationality, pueblo or ethnicity, language community, religion, politics, union membership and sexual orientation.
- **Your health and family:** a disability, your blood type, past illnesses, whether you smoke or drink, your date and place of birth, your age, your estado civil and your children.
- **Your situation:** your antecedentes penales y policíacos, your housing and who you live with, and military service.

Guatemalan law is on your side for much of this. The [Código de Trabajo](https://www.icnl.org/wp-content/uploads/codtrabajo.pdf) bars discrimination by sex, race, religion, political creed and economic situation in getting a job (article 137 bis). It also says employers may not advertise jobs that require a sex, race, ethnicity or marital status, unless the job needs it and the authorities allow it (article 151). The rest of the list is Alex's own rule.

You may still be asked. The [Constitutional Court's own application form](https://cc.gob.gt/wp-content/uploads/2025/01/DRH-FOR-03-Solicitud-de-Empleo-v.4.pdf), for example, asks for the ethnicity, blood type and housing of the person applying. What you answer is your choice, and Alex doesn't make it for you.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Alex is built never to keep government ID numbers, payment details or dates of birth. The CUI on your DPI [has thirteen digits](https://www.renap.gob.gt/sites/default/files/boletines-publicaciones/inforenap_163_-_08042021_-_que_es_el_cui.pdf): eight, one check digit, and four for the departamento and municipio where you were born. Alex recognizes one by its name ("DPI 1234 56789 0101") and, in most cases, by its digits alone. Your NIT and IGSS numbers look like many other numbers, so Alex recognizes those by their names.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Enviar solicitud"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes.

## Not yet checked by someone in Guatemala

We built Guatemala's support from public sources, such as the laws above and RENAP's bulletins. Each is listed in Alex's code with the date we read it. We found no official text for how the CUI's check digit is made, so Alex uses the rule from an open-source library, and we found no source for the shape of an IGSS number. Nobody who lives in Guatemala and fills these forms has checked the labels yet.

That is why Your details shows a note when Guatemala is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps.

## What's next

This release also adds [Ecuador](/blog/alex-in-ecuador), [Uruguay](/blog/alex-in-uruguay), [Costa Rica](/blog/alex-in-costa-rica), [Bolivia](/blog/alex-in-bolivia) and [the Dominican Republic](/blog/alex-in-dominican-republic), each with its own post. Alex already worked for job applications in [Spain](/blog/alex-in-spain), [Mexico](/blog/alex-in-mexico), [Argentina](/blog/alex-in-argentina), [Chile](/blog/alex-in-chile), [Colombia](/blog/alex-in-colombia) and [Peru](/blog/alex-in-peru). Since Alex 2.2.0, El Salvador, Honduras, Nicaragua, Panama, Paraguay and Venezuela work too.

## In short

Alex now fills Guatemalan job forms with your name, email, celular, the pay you want, and your address with its municipio and departamento. A zona of its own and your last pay are asked. Your DPI, NIT, IGSS number, police record and other personal answers stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in Guatemala, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
