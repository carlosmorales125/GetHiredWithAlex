---
title: 'Alex now works for job applications in Paraguay'
description: 'Alex now fills Paraguayan job forms in Spanish or English, with your barrio, city and departamento. Your C.I., RUC and personal answers stay with you.'
date: 2026-12-25
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-paraguay'
translatedFrom: null
draft: true
---

Alex could already write your currículum and cover letter in Spanish, but filling in a Paraguayan application form was still up to you. Besides your name and address, those forms ask for your cédula, often your RUC, and sometimes whether you pay into IPS.

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what happens on a form in Guaraní, what Alex leaves to you and why, and how you can help.

## What works for applications in Paraguay

**Your details, with Paraguay as home.** In Settings, or during the first setup, you can pick Paraguay as your home country. Alex then asks for your street and number, barrio, city, postal code and departamento. Asunción, which belongs to no departamento, is in the same list.

**Alex knows when a job is in Paraguay.** Alex works out a job's country from the posting's location, such as "Asunción, Paraguay", "Ciudad del Este" or "San Lorenzo, Central", and from sites whose address ends in `.py`. "Asunción", "San Lorenzo" and "Concepción" alone are places in several countries, so Alex doesn't guess.

**Barrio, distrito and departamento, each in its place.** "Barrio" and "Barrio / Compañía" get your barrio, and "Departamento" your departamento. A distrito in Paraguay is [the same as a municipio](https://prod.redatam.org/redpry/censos/cpv2022/glosario-indic-dem_2022.pdf), so "Distrito", "Municipio" and "Ciudad / Distrito" get your city, never your barrio.

**The pay you want, not the pay you have.** "Pretensión salarial" gets the pay you want from Your details. A field for your current pay is always asked.

**What else Alex fills in.** When you choose "Fill it for me", Alex fills your nombres, apellidos, email and celular. A field for a landline ("línea baja") is asked. Next to every answer, the review shows where it came from.

**Your currículum.** Exported resumes for a job in Paraguay use [A4 paper](https://en.wikipedia.org/wiki/ISO_216), unless you chose a paper size in Settings. Some Paraguayan CV formats, such as [one state university's own](https://medicina.uni.edu.py/wp-content/uploads/2024/11/CURRICULUM-.pdf), ask for a photo and a date of birth. Alex leaves both out and tells you so at the review, so you can decide.

## On a form in Guaraní

Guaraní is [an official language of Paraguay](https://en.wikipedia.org/wiki/Languages_of_Paraguay) beside Spanish, but Alex can't read forms in it. Alex reads a form's buttons only in languages whose words for "send" we have checked, and we have no checked Guaraní words.

So on a form in Guaraní:

- **Fields Alex can't read are asked.** Alex asks you for each field whose label Alex doesn't understand. An AI model may still place one of your details in such a field from its label; the review marks that field **"Placed by AI"**, so you can check it.
- **Alex clicks no Guaraní button.** When the only way on is a button in Guaraní, Alex stops and says so, and the click is yours. A button Alex can't read might be the one that sends your application.

In practice, a form in Guaraní is mostly filled by you.

## What Alex leaves to you, and why

- **ID numbers and bank details:** your cédula de identidad (C.I.), your RUC with its dígito verificador, your IPS insured number, your passport and driving licence numbers, and your bank account.
- **Who you are:** your gender, ethnicity, nationality, religion, politics, union membership and sexual orientation.
- **Your health and family:** a disability, your blood type, pregnancy, your date and place of birth, your age, your estado civil and your children.
- **Your situation:** whether you pay into IPS, police and court records, and military service.

Paraguayan law is on your side for much of this list. The [Constitution](https://pdba.georgetown.edu/Constitutions/Paraguay/para1992.html) allows no discrimination between workers for their ethnicity, sex, age, religion, social condition, or political or union preferences. The [Labour Code](https://www.dnit.gov.py/web/portal-institucional/w/n-ley-n-213-93) says much the same. The rest of the list is Alex's own rule.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Alex is built never to keep government ID numbers, payment details or dates of birth. The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Postularme" or "Enviar"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes.

## Not yet checked by someone in Paraguay

We built Paraguay's support from public sources, such as the Constitution, the tax authority's rules and the census. Each is listed in Alex's code with the date we read it. Some things we could not find or read: an official text on how many digits a C.I. has, and the new data protection law itself, which [takes effect only at the end of 2027](https://www.abc.com.py/nacionales/2026/03/20/ley-de-datos-personales-en-paraguay-desde-cuando-entra-en-vigencia-y-que-cambia-para-los-ciudadanos/). Nobody who lives in Paraguay and fills these forms has checked the labels yet.

That is why Your details shows a note when Paraguay is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps. If you fill job forms in Guaraní, the words on their buttons would help us too.

## What's next

This release also adds [El Salvador](/blog/alex-in-el-salvador), [Honduras](/blog/alex-in-honduras), [Nicaragua](/blog/alex-in-nicaragua), [Panama](/blog/alex-in-panama) and [Venezuela](/blog/alex-in-venezuela), each with its own post. Alex already worked for job applications in its neighbours [Argentina](/blog/alex-in-argentina), [Bolivia](/blog/alex-in-bolivia) and [Brazil](/blog/alex-in-brazil), and in other Spanish-speaking countries such as [Uruguay](/blog/alex-in-uruguay), [Chile](/blog/alex-in-chile) and [Spain](/blog/alex-in-spain).

## In short

Alex now fills Paraguayan job forms with your name, email, celular, the pay you want, and your address with its barrio, city and departamento. Your current pay is asked. Your C.I., RUC and other personal answers stay with you, a form in Guaraní is mostly yours to fill, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in Paraguay, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
