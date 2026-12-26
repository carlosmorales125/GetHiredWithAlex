---
title: 'Alex now works for job applications in Timor-Leste'
description: 'Alex now fills job forms in Timor-Leste in Portuguese or English. On a form in Tetum, the fields and buttons Alex can’t read are left to you.'
date: 2026-12-20
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-timor-leste'
translatedFrom: null
draft: false
---

Alex could already write your tailored resume and cover letter, but filling in an application form for a job in Timor-Leste was still up to you. Forms there may be in Portuguese, English or Tetum. Besides your name and address, they often ask for your município, posto administrativo and suco, your BI, your voter card number and your estado civil.

This release changes that, for forms in Portuguese and English. Here is what works, what happens on a form in Tetum, what Alex leaves to you, what Alex can't recognize yet, and how you can help.

## What works for applications in Timor-Leste

**Your details, with Timor-Leste as home.** In Settings, or during the first setup, you can pick Timor-Leste as your home country. Alex then checks phone numbers and tells you when one doesn't look like a Timorese number. Alex has no address layout of its own for Timor-Leste, so Your details asks for the street, town, region and postal code, as for any country without one.

**Alex knows when a job is in Timor-Leste.** When you add a job, Alex works out its country from the posting's location, such as Dili, Baucau or Maliana, and from the site, such as an address ending in `.tl`. "Timor" alone places nothing, since the island is shared with Indonesia.

**The Portuguese of Portugal, not of Brazil.** For a job in Timor-Leste, Alex reads a Portuguese form as European Portuguese, whatever language tag the posting carries, so "Apelido" is your family name. When you leave the document language to Alex, a posting in Portuguese gets a resume and cover letter in European Portuguese.

**What Alex fills in.** On a form in Portuguese or English, when you choose "Fill it for me", Alex fills the fields with a clear answer in Your details: your given name ("Nome"), family name ("Apelido"), email, phone number, the pay you want, and your street and town. "Município", "Posto administrativo" and "Suco" are asked: Alex doesn't keep them, and an AI model is never allowed to guess which of your details belongs there. In a phone field for a job in Timor-Leste, a mobile such as "7721 2345", "+670 7721 2345" or "00670 7721 2345" is taken as a phone. Next to every answer, the review shows where it came from.

**Your resume.** Exported resumes for a job in Timor-Leste use [A4 paper, as in most countries outside North America](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), unless you chose a paper size in Settings. We found no source on whether employers there expect a photo or date of birth on a resume, so the review adds no note, and Alex leaves both out.

## On a form in Tetum

Tetum is one of Timor-Leste's official languages, but it isn't one Alex can read on forms yet. Alex reads a form's buttons only in languages whose words for "send" we have checked, and we have no checked Tetum words.

So on a form in Tetum:

- **Fields Alex can't read are asked.** Alex asks you for each field whose label Alex doesn't understand. An AI model may still place one of your details in such a field from its label; the review marks that field **"Placed by AI"**, so you can check it.
- **Alex clicks no Tetum button.** When the only way on is a button in Tetum, such as "Haruka", Alex stops and says so, and the click is yours. That keeps the most important rule safe: a button Alex can't read might be the one that sends your application.

In practice, a form in Tetum is mostly filled by you. Forms in Portuguese and English fill as described above.

## What Alex leaves to you, and why

Alex doesn't answer these for you:

- **ID numbers and bank details:** your BI (Bilhete de Identidade), your voter card number (cartão eleitoral, n.º de eleitor), your NIF, your passport and driving licence numbers, and your bank details.
- **Who you are:** your Tratamento (Sr., Sra.), gender, nationality, residence permit or visa, ethnic origin, religion, political views, union membership and sexual orientation.
- **Family:** your estado civil, your children and your parents' names (filiação).
- **Your health and birth:** a disability, your health, pregnancy, your date and place of birth, your age, and the photo some forms ask for.
- **Your past and other people:** a criminal record, military service, and your emergency contacts.

We found little law to point to. The Labour Law (Lei n.º 4/2012) gives all workers, men and women, equal opportunity and treatment in access to employment, as [FAOLEX's summary](https://faolex.fao.org/en/documents/LEX-FAOC197403/law-on-labour-no-4-2012-tls-2012) reads it; we couldn't reach the law's own text, and we found no data protection law. So the list above rests on Alex's own rule for every country.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the field's own label from the form, such as "N.º do BI" or "Cartão eleitoral". You type those answers yourself, in the browser window, before you click the send button. Alex is built never to keep government ID numbers, payment details or dates of birth, never saves answers to these sensitive questions, and never asks an AI model to draft one. US equal-opportunity answers stay on US forms.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it, and AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## What Alex can't recognize yet

We found no source for the shape of a Timorese BI, voter card or NIF number. So Alex knows these numbers only by their names.

On a Portuguese or English form, a field labelled "N.º do BI", "Cartão eleitoral", "Voter ID" or "NIF" is always left to you. In text you type into Alex, such as an answer you save, Alex refuses one of these numbers only right after its name, in Portuguese or English: "BI n.º 1234567" or "Voter ID: 12345678" is never kept. The same digits on their own, with nothing naming them, look like any other number to Alex. If you type one of these numbers into Alex, name it, or better, leave it out.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Enviar candidatura", or any button Alex can't read), shows you what was filled in and where each answer came from, and lists what you still need to fill in yourself. You click the send button when you are ready. The browser agent is also optional: Alex still writes your tailored resume and cover letter if you would rather fill forms by hand.

## Not yet checked by someone in Timor-Leste

Timor-Leste's support rests on few sources: FAOLEX's summary of the Labour Law and public lists of phone numbers, which give Timorese mobiles as starting with 73 to 78. Alex also takes numbers starting with 72 as mobiles, which we haven't confirmed. Each source is listed in Alex's code with the date we looked it up. The Portuguese and English labels haven't been checked yet by someone who lives in Timor-Leste.

That is why Your details shows a note when Timor-Leste is your home country: "These details for Timor-Leste haven't been checked by someone who lives there yet." Next to it is a **Report a problem** link, which opens your own email app with a message to us; Alex itself sends nothing. If you live in Timor-Leste and something looks wrong, please tell us. And if you fill job forms in Tetum and can tell us the words their buttons use, that would help us read them one day.

## What's next

Timor-Leste is not alone. Alex 1.5.0 brings [Portugal](/blog/alex-in-portugal), [Angola](/blog/alex-in-angola), [Mozambique](/blog/alex-in-mozambique), [Cape Verde](/blog/alex-in-cape-verde), [Guinea-Bissau](/blog/alex-in-guinea-bissau), [São Tomé and Príncipe](/blog/alex-in-sao-tome-and-principe) and [Equatorial Guinea](/blog/alex-in-equatorial-guinea) in the same release, each with its own post. With [Brazil](/blog/alex-in-brazil), Alex now works for job applications in all nine countries where Portuguese is an official language. Spanish-speaking countries have followed since, and French-speaking countries are on the way.

## In short

Alex now fills job application forms in Timor-Leste in Portuguese or English with your name, email, phone number, the pay you want, and your street and town; "Município", "Posto administrativo" and "Suco" are asked. On a form in Tetum, Alex asks for the fields Alex can't read and stops at Tetum buttons. Your BI, voter card and other ID numbers, bank details, date of birth and other personal questions stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try Alex on your next application in Timor-Leste.
