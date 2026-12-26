---
title: 'Alex now works for job applications in Guinea-Bissau'
description: 'Alex now fills job forms in Guinea-Bissau in Portuguese or English: your name, contact details and address. Your BI and NIF stay with you.'
date: 2026-12-20
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-guinea-bissau'
translatedFrom: null
draft: false
---

Alex could already write your tailored resume and cover letter, but filling in an application form for a job in Guinea-Bissau was still up to you. Forms there are in Portuguese, sometimes in English, and besides your name and address they often ask for your BI, your NIF, your date of birth, your nationality and your religion.

This release changes that. Alex now fills in the fields your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you, what Alex can't recognize yet, and how you can help.

## What works for applications in Guinea-Bissau

**Your details, with Guinea-Bissau as home.** In Settings, or during the first setup, you can pick Guinea-Bissau as your home country. Alex then checks phone numbers and tells you when one doesn't look like a number from Guinea-Bissau. An address there has its street, four-digit postal code and town in their own fields.

**Alex knows when a job is in Guinea-Bissau.** When you add a job, Alex works out its country from the posting's location, such as Bissau, Bafatá or Gabú, and from the site, such as an address ending in `.gw`.

**The Portuguese of Portugal, not of Brazil.** For a job in Guinea-Bissau, Alex reads a Portuguese form as European Portuguese, whatever language tag the posting carries, so "Apelido" is your family name. When you leave the document language to Alex, a posting in Portuguese gets a resume and cover letter in European Portuguese.

**What Alex fills in.** When you choose "Fill it for me", Alex fills the fields with a clear answer in Your details: your given name ("Nome"), family name ("Apelido"), email, phone number, the pay you want, and your address with its postal code and town. In a phone field for a job in Guinea-Bissau, a mobile such as "955 012 345", "+245 955 012 345" or "00245 955 012 345" is taken as a phone. Next to every answer, the review shows where it came from.

**Your resume.** Exported resumes for a job in Guinea-Bissau use [A4 paper, as in most countries outside North America](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), unless you chose a paper size in Settings. We found no source on whether employers there expect a photo or date of birth on a resume, so the review adds no note, and Alex leaves both out.

## What Alex leaves to you, and why

Alex doesn't answer these for you:

- **ID numbers and bank details:** your BI (Bilhete de Identidade), your NIF, your passport and driving licence numbers, and your IBAN, NIB or other bank details.
- **Who you are:** your Tratamento (Sr., Sra.), gender, nationality, residence permit or visa, ethnic origin, religion, political views, union membership and sexual orientation.
- **Family:** your estado civil, your children and your parents' names (filiação).
- **Your health and birth:** a disability, your health, pregnancy, your date and place of birth, your age, and the photo some forms ask for.
- **Your past and other people:** a criminal record, military service, and your emergency contacts.

We found little law to point to here. The Labour Code (Lei n.º 7/2022) forbids discrimination in employment based on gender (article 48), as the [World Bank's Women, Business and the Law 2024](https://www.worldbank.org/content/dam/sites/wbl/documents/pilot/2024-nov-14/WBL24_2-0_Guinea-bissau.pdf) reads it; we couldn't open the code's own text, and we found no data protection law. So the list above rests on Alex's own rule for every country: ID numbers, bank details and questions about who you are, your family and your birth are yours to answer.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the field's own label from the form, such as "N.º do BI" or "Religião". You type those answers yourself, in the browser window, before you click the send button. Alex is built never to keep government ID numbers, payment details or dates of birth, never saves answers to these sensitive questions, and never asks an AI model to draft one. US equal-opportunity answers stay on US forms.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it, and AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## What Alex can't recognize yet

We found no source for the shape or check digit of a BI or a NIF from Guinea-Bissau. So Alex knows these numbers only by their names.

On a form, a field labelled "N.º do BI", "NIF" or "Número do passaporte" is always left to you. In text you type into Alex, such as an answer you save, Alex refuses one of these numbers only right after its name: "BI n.º 1234567" or "NIF: 123456789" is never kept. The same digits on their own, with nothing naming them, look like any other number to Alex. If you type one of these numbers into Alex, name it, or better, leave it out.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Enviar candidatura"), shows you what was filled in and where each answer came from, and lists what you still need to fill in yourself. You click the send button when you are ready. The browser agent is also optional: Alex still writes your tailored resume and cover letter if you would rather fill forms by hand.

## Not yet checked by someone in Guinea-Bissau

Guinea-Bissau's support rests on few sources: the World Bank's report, the Labour Code's [NATLEX entry](https://natlex.ilo.org/dyn/natlex2/r/natlex/fe/details?p3_isn=115720), and public lists of phone numbers. Each is listed in Alex's code with the date we looked it up. The Portuguese and English labels haven't been checked yet by someone who lives in Guinea-Bissau.

That is why Your details shows a note when Guinea-Bissau is your home country: "These details for Guinea-Bissau haven't been checked by someone who lives there yet." Next to it is a **Report a problem** link, which opens your own email app with a message to us; Alex itself sends nothing. If you live in Guinea-Bissau and something looks wrong, please tell us. A one-line email with the field's label helps.

## What's next

Guinea-Bissau is not alone. Alex 1.5.0 brings [Portugal](/blog/alex-in-portugal), [Angola](/blog/alex-in-angola), [Mozambique](/blog/alex-in-mozambique), [Cape Verde](/blog/alex-in-cape-verde), [São Tomé and Príncipe](/blog/alex-in-sao-tome-and-principe), [Timor-Leste](/blog/alex-in-timor-leste) and [Equatorial Guinea](/blog/alex-in-equatorial-guinea) in the same release, each with its own post. With [Brazil](/blog/alex-in-brazil), Alex now works for job applications in all nine countries where Portuguese is an official language. Spanish-speaking countries have followed since, and French-speaking countries are on the way.

## In short

Alex now fills job application forms in Guinea-Bissau with your name, email, phone number, the pay you want, and your address with its postal code and town, in Portuguese or English. Your BI, NIF and other ID numbers, bank details, religion, date of birth and other personal questions stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try Alex on your next application in Guinea-Bissau.
