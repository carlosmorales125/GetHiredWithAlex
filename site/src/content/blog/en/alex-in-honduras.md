---
title: 'Alex now works for job applications in Honduras'
description: 'Alex now fills Honduran job forms in Spanish or English, with your colonia, municipio and departamento. Your DNI, RTN and other details stay with you.'
date: 2026-12-25
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-honduras'
translatedFrom: null
draft: true
---

Alex could already write your currículum and cover letter in Spanish, but filling in a Honduran solicitud de empleo was still up to you. Employers there ask for your DNI and your RTN, for an address with its colonia, municipio and departamento, and sometimes for your antecedentes.

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Honduras

**Your details, with Honduras as home.** In Settings, or during the first setup, you can pick Honduras as your home country. Alex then asks your address the way it is written there: street, colonia or barrio, city, departamento and postal code.

**Alex knows when a job is in Honduras.** Alex works out a job's country from the posting's location, such as "Tegucigalpa", "San Pedro Sula" or "La Ceiba", and from sites whose address ends in `.hn`. Some names are shared: "Colón", "Cortés" and "La Paz" alone are places in several countries, and "HN" is also short for Hanoi. In those cases Alex looks at the rest of the location, and doesn't guess when nothing else helps.

**Colonia, municipio and departamento, each in its place.** "Colonia" or "Barrio" gets your colonia, "Municipio" your city and "Departamento" your departamento. In Argentina or Chile "Departamento" can mean an apartment, so Alex reads the word by the job's country.

**What Alex asks instead of guessing.** Your details don't keep an aldea or a caserío, so Alex asks you when a form has a field for one. And if a list of municipios shows only "Distrito Central" for Tegucigalpa, you pick it yourself.

**The pay you want, not the pay you had.** "Aspiración salarial" gets the pay you want from Your details. A field for your current pay or your "último salario" is always asked.

**What else Alex fills in.** When you choose "Fill it for me", Alex fills your nombres, apellidos, email and celular. If a form asks your first and second surname apart, Alex asks you instead of guessing where to split them. Next to every answer, the review shows where it came from.

**Your currículum.** Exported resumes for a job in Honduras use [US Letter paper](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), unless you chose a paper size in Settings. A careers adviser told El Heraldo in 2014 that [a photo is mostly not needed](https://www.elheraldo.hn/utilidad/curriculos-fuera-del-quirofano-GJEH628790), and we found no reliable source on the date of birth. So Alex leaves both out.

## What Alex leaves to you, and why

- **ID numbers and bank details:** your DNI, RTN, IHSS and RAP numbers, a residence card, your passport and driving licence numbers, and your bank account.
- **Who you are:** your gender, nationality, pueblo or ethnicity, religion, politics, union membership and sexual orientation.
- **Your health and family:** a disability, your health, pregnancy, your date and place of birth, your age, your estado civil, your spouse's name and your children.
- **Your situation:** your antecedentes penales y policiales, your credit history and military service.

Honduran law is on your side for some of this. The Constitution (article 60) makes discrimination by sex, race or class punishable, and the law on equal opportunities for women (article 46) bars unequal treatment by sex or age in employment, and asking for a pregnancy test to get a job. A [guide by the Centro de Derechos de Mujeres](https://derechosdelamujer.org/wp-content/uploads/2016/02/Conozcamos-la-ley-de-igualdad-de-oportunidades-para-la-mujer.pdf) explains both in plain Spanish.

Honduras [has no general data protection law](https://www.gtai.de/de/trade/honduras/recht/zentralamerika-datenschutz-und-ki-1973282), though. So most of the list is Alex's own rule, the same one Alex follows in every country.

You may still be asked. La Prensa reports that [companies ask for the RTN of people who apply for a job](https://www.laprensa.hn/honduras/rtn-honduras-requisitos-benficios-BWLP1440742), and the national university [asks for copies of the DNI and the RTN](https://sedp.unah.edu.hn/dmsdocument/18676-122-1-unah-campus-cortes-auxiliar-de-higiene-pdf). What you answer is your choice, and Alex doesn't make it for you.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Alex is built never to keep government ID numbers, payment details or dates of birth. The number on your DNI [holds your departamento, your municipio and the year you were registered](https://www.tsc.gob.hn/web/leyes/LEY-RNP-CON-REFORMAS.pdf), so it says more about you than it seems to. Alex recognizes your DNI and RTN by their names.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Enviar solicitud"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes.

## Not yet checked by someone in Honduras

We built Honduras's support from public sources, such as the Código del Trabajo and the law of the Registro Nacional de las Personas. Each is listed in Alex's code with the date we read it. We found no source for the shape of an IHSS or RAP number, and no application form of a private Honduran company to compare with. Nobody who lives in Honduras and fills these forms has checked the labels yet.

That is why Your details shows a note when Honduras is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps.

## What's next

This release also adds [El Salvador](/blog/alex-in-el-salvador), [Nicaragua](/blog/alex-in-nicaragua), [Panama](/blog/alex-in-panama), [Paraguay](/blog/alex-in-paraguay) and [Venezuela](/blog/alex-in-venezuela), each with its own post. Alex already worked for job applications in [Guatemala](/blog/alex-in-guatemala), [Costa Rica](/blog/alex-in-costa-rica), [Mexico](/blog/alex-in-mexico), [the Dominican Republic](/blog/alex-in-dominican-republic) and other Spanish-speaking countries. More are on the way.

## In short

Alex now fills Honduran job forms with your name, email, celular, the pay you want, and your address with its colonia, municipio and departamento. An aldea and your last pay are asked. Your DNI, RTN, IHSS number, antecedentes and other personal answers stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in Honduras, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
