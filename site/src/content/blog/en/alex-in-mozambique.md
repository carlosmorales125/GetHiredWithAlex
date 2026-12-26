---
title: 'Alex now works for job applications in Mozambique'
description: 'Alex now fills Mozambican job forms in Portuguese or English, with your postal code, Cidade and Província. Your NUIT and BI stay with you.'
date: 2026-12-20
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-mozambique'
translatedFrom: null
draft: false
---

Alex could already write your tailored resume and cover letter, but filling in an application form for a job in Mozambique was still up to you. Mozambican forms are in Portuguese, sometimes in English, and many ask for your NUIT, your BI, your date and place of birth and your estado civil.

This release changes that. Alex now fills in the fields your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, what Alex can't recognize yet, and how you can help.

## What works for applications in Mozambique

**Your details, with Mozambique as home.** In Settings, or during the first setup, you can pick Mozambique as your home country. Alex then checks phone numbers and tells you when one doesn't look like a Mozambican number. A Mozambican address in Your details has its street, four-digit postal code, city and province in their own fields.

**Alex knows when a job is in Mozambique**, from the posting's location, such as Maputo, Beira or Nampula, and from a site address ending in `.mz`.

**The Portuguese of Portugal, not of Brazil.** For a job in Mozambique, Alex reads a Portuguese form as European Portuguese, whatever language tag the posting carries, so "Apelido" is your family name, not a nickname. Unless you chose a document language, a posting in Portuguese gets documents in European Portuguese.

**Your name and address.** Alex recognizes the fields of a Mozambican form in Portuguese and English. "Nome" gets your given name, "Apelido" or "Apelidos" your family name, and "Nome completo" both. "Morada" or "Endereço" gets your street, and "Código Postal", "Cidade" and "Província" fill from Your details.

**District and município are asked.** Mozambican forms often ask for your "Distrito", which sits between the province and the town, and sometimes your "Município". Alex doesn't keep either, so both are asked, never filled with your province or city.

**What Alex fills in.** When you choose "Fill it for me", Alex fills the fields with a clear answer in Your details: your name, email, phone number ("Telemóvel" or "Celular"), the pay you want, and your address. A field for the pay at your current or last job is yours to answer; Alex never puts the pay you want there. In a phone field for a job in Mozambique, a mobile such as "82 123 4567", "+258 82 123 4567" or "00258 82 123 4567" is taken as a phone. Next to every answer, the review shows where it came from.

**Your resume, for a job in Mozambique.** Exported resumes for a job in Mozambique use [A4 paper, as in most countries outside North America](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), unless you chose a paper size in Settings. We found no reputable source on whether employers in Mozambique expect a photo or date of birth on a resume, so the review adds no note for Mozambique, and Alex leaves both out.

## What Alex leaves to you, and why

Some questions on Mozambican forms are about who you are, not what you can do. Alex doesn't answer them for you:

- **ID numbers and bank details:** your NUIT, your BI (Bilhete de Identidade), your DIRE if you are a foreign resident, your passport and driving licence numbers, and your IBAN, NIB or other bank details.
- **Who you are:** your Tratamento (Sr., Sra.), gender, nationality, residence permit or visa, ethnic origin, religion, political views, union membership and sexual orientation.
- **Family:** your estado civil, your children, your household and your parents' names (filiação).
- **Your health and birth:** a disability, your health, pregnancy, your date of birth, your age, your place of birth (naturalidade), and the photo some forms ask for.
- **Your past and other people:** a criminal record, military service, and your emergency contacts, which are someone else's details.

Mozambique's Labour Law, Lei n.º 13/2023, forbids an employer to ask a job applicant for information about their private life unless the nature of the job requires it, and forbids testing an applicant for HIV. We couldn't read the law itself; this is [ENSafrica's summary of articles 8 and 9](https://www.legal500.com/intelligence/mozambique/employment-and-hr/an-employee%27s-right-to-privacy-under-mozambican-law). There is no general data protection law yet. The rest of the list is Alex's own rule for every country.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the field's own label from the form, such as "Tratamento" or "NUIT". You type those answers yourself, in the browser window, before you click the send button.

Why not save them and fill them every time? Because these are the details you would least want leaked:

- **ID numbers, bank details and dates of birth are never stored.** Alex is built never to keep government ID numbers, payment details or dates of birth, and that hasn't changed for Mozambique. What Alex never keeps can't leak from Alex's data, and Alex never fills them in for you.
- **Answers to sensitive questions are never stored either.** When Alex recognizes a question as asking for your nationality, your estado civil, your religion or another of these, Alex never saves your answer and never asks an AI model to draft one.
- **US equal-opportunity answers stay on US forms.** If you saved answers to US voluntary self-identification questions, Alex uses them only on forms for jobs placed in the United States. A Mozambican form's question about your gender or ethnic origin is always yours to answer.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it, and AI models see placeholders such as `{{phone.primary}}` instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## What Alex can't recognize yet

On a form, a field labelled "NUIT", "N.º do BI" or "DIRE" is always left to you. In text you type into Alex, such as an answer you save, Alex looks for ID numbers so as never to keep one, and for Mozambique's IDs has only their names to go by:

- **The NUIT** has nine digits. An open-source library checks its last digit, but we found no official source for that formula. So Alex refuses a NUIT only next to its name: "NUIT" in capitals, or "Número Único de Identificação Tributária".
- **The BI** is taken as twelve digits and a letter, a shape we couldn't confirm in any official source. Alex refuses it only next to its name.
- **The DIRE**, a foreign resident's document: on a line that names it, any code with six or more digits is refused.

So "NUIT: 123456789" is never kept, but the same digits with nothing naming them could be. Better to leave these numbers out of what you type.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Enviar candidatura" or "Candidatar-me"), shows you what was filled in and where each answer came from, and lists what you still need to fill in yourself. You click the send button when you are ready.

The browser agent is optional: Alex still writes your resume and cover letter if you would rather fill forms by hand.

## Not yet checked by someone in Mozambique

We built Mozambique's support from public sources: ENSafrica's reading of the Labour Law, its [NATLEX entry](https://natlex.ilo.org/dyn/natlex2/r/natlex/fe/details?p3_isn=117251) and public lists of phone numbers. Each source is listed in Alex's code with the date we looked it up. The Portuguese and English labels haven't been checked yet by someone who lives in Mozambique and fills these forms.

That is why Your details shows a note when Mozambique is your home country: "These details for Mozambique haven't been checked by someone who lives there yet." Next to it is a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing.

If you live in Mozambique and something looks wrong, please tell us; an official source on the NUIT's or the BI's format helps most.

## What's next

Mozambique is not alone. Alex 1.5.0 brings [Portugal](/blog/alex-in-portugal), [Angola](/blog/alex-in-angola), [Cape Verde](/blog/alex-in-cape-verde), [Guinea-Bissau](/blog/alex-in-guinea-bissau), [São Tomé and Príncipe](/blog/alex-in-sao-tome-and-principe), [Timor-Leste](/blog/alex-in-timor-leste) and [Equatorial Guinea](/blog/alex-in-equatorial-guinea) in the same release, each with its own post. With [Brazil](/blog/alex-in-brazil), Alex now works for job applications in all nine countries where Portuguese is an official language. Spanish-speaking countries have followed since, and French-speaking countries are on the way.

## In short

Alex now fills Mozambican job application forms with your name, email, phone number, the pay you want, and your address with its postal code, city and province, in Portuguese or English. "Distrito" and "Município" are asked. Your Tratamento, NUIT, BI and other ID numbers, bank details, estado civil, health, date and place of birth and other personal questions stay with you, and Alex never keeps your ID numbers, bank details or date of birth. Alex still never clicks the send button.

[Download Alex](/download) to try Alex on your next application in Mozambique, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
