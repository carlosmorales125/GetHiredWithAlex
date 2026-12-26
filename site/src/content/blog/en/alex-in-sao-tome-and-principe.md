---
title: 'Alex now fills job applications in São Tomé and Príncipe'
description: 'Alex now fills job forms in São Tomé and Príncipe in Portuguese or English: your name, contact details and address. Your BI and NIF stay with you.'
date: 2026-12-20
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-sao-tome-and-principe'
translatedFrom: null
draft: false
---

Alex could already write your tailored resume and cover letter, but filling in an application form for a job in São Tomé and Príncipe was still up to you. Forms there are in Portuguese, sometimes in English, and besides your name and address they often ask for your distrito, your BI, your NIF, your date of birth and your parents' names.

This release changes that. Alex now fills in the fields your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you, what Alex can't recognize yet, and how you can help.

## What works for applications in São Tomé and Príncipe

**Your details, with São Tomé and Príncipe as home.** In Settings, or during the first setup, you can pick São Tomé and Príncipe as your home country. Alex then checks phone numbers and tells you when one doesn't look like a Santomean number. Alex has no address layout of its own for the country, so Your details asks for the street, town, region and postal code, as for any country without one.

**Alex knows when a job is in São Tomé and Príncipe.** When you add a job, Alex works out its country from the posting's location, such as "São Tomé". The site's address doesn't count here: `.st` addresses are sold worldwide, so Alex doesn't take one as a sign of the country.

**The Portuguese of Portugal, not of Brazil.** For a job in São Tomé and Príncipe, Alex reads a Portuguese form as European Portuguese, whatever language tag the posting carries, so "Apelido" is your family name. When you leave the document language to Alex, a posting in Portuguese gets a resume and cover letter in European Portuguese.

**What Alex fills in.** When you choose "Fill it for me", Alex fills the fields with a clear answer in Your details: your given name ("Nome"), family name ("Apelido"), email, phone number, the pay you want, and your street and town. "Distrito" is asked, because Alex doesn't keep it. In a phone field for a job in São Tomé and Príncipe, a mobile such as "981 2345", "+239 981 2345" or "00239 981 2345" is taken as a phone. Next to every answer, the review shows where it came from.

**Your resume.** Exported resumes for a job in São Tomé and Príncipe use [A4 paper, as in most countries outside North America](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), unless you chose a paper size in Settings. We found no source on whether employers there expect a photo or date of birth on a resume, so the review adds no note, and Alex leaves both out.

## What Alex leaves to you, and why

Alex doesn't answer these for you:

- **ID numbers and bank details:** your BI (Bilhete de Identidade), your NIF, your passport and driving licence numbers, and your IBAN, NIB or other bank details.
- **Who you are:** your Tratamento (Sr., Sra.), gender, nationality, residence permit or visa, ethnic origin, religion, political views, union membership and sexual orientation.
- **Family:** your estado civil, your children and your parents' names (filiação, "Nome do pai", "Nome da mãe").
- **Your health and birth:** a disability, your health, pregnancy, your date and place of birth, your age, and the photo some forms ask for.
- **Your past and other people:** a criminal record, military service, and your emergency contacts.

The data protection law, Lei n.º 3/2016, forbids processing data on philosophical or political beliefs, party or union membership, religion, private life, race or ethnic origin, health and sex life, save where a law, the data protection agency or the person's express consent allows (article 7). We read it in [a French translation published by AFAPDP](https://www.afapdp.org/wp-content/uploads/2022/02/Loi-de-Protection-des-Donnes-Personnlles-03_2016.pdf). We found no labour code text, so the rest of the list is Alex's own rule for every country.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the field's own label from the form, such as "Bilhete de Identidade" or "Nome do pai". You type those answers yourself, in the browser window, before you click the send button. Alex is built never to keep government ID numbers, payment details or dates of birth, never saves answers to these sensitive questions, and never asks an AI model to draft one. US equal-opportunity answers stay on US forms.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it, and AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## What Alex can't recognize yet

We found no official source for the shape or check digit of a Santomean BI or NIF. So Alex knows these numbers only by their names.

On a form, a field labelled "Bilhete de Identidade", "NIF" or "Número do passaporte" is always left to you. In text you type into Alex, such as an answer you save, Alex refuses one of these numbers only right after its name: "BI n.º 1234567" or "NIF: 123456789" is never kept. The same digits on their own, with nothing naming them, look like any other number to Alex. If you type one of these numbers into Alex, name it, or better, leave it out.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Enviar candidatura"), shows you what was filled in and where each answer came from, and lists what you still need to fill in yourself. You click the send button when you are ready. The browser agent is also optional: Alex still writes your tailored resume and cover letter if you would rather fill forms by hand.

## Not yet checked by someone in São Tomé and Príncipe

São Tomé and Príncipe's support rests on few sources: the data protection law in translation, [Miranda's note on that law](https://mirandalawfirm.com/en/insights-knowledge/publications/alerts/new-data-protection-law-enacted), and public lists of phone numbers. Each is listed in Alex's code with the date we looked it up. The Portuguese and English labels haven't been checked yet by someone who lives in São Tomé and Príncipe.

That is why Your details shows a note when São Tomé and Príncipe is your home country: "These details for São Tomé and Príncipe haven't been checked by someone who lives there yet." Next to it is a **Report a problem** link, which opens your own email app with a message to us; Alex itself sends nothing. If you live there and something looks wrong, please tell us. A one-line email with the field's label helps.

## What's next

São Tomé and Príncipe is not alone. Alex 1.5.0 brings [Portugal](/blog/alex-in-portugal), [Angola](/blog/alex-in-angola), [Mozambique](/blog/alex-in-mozambique), [Cape Verde](/blog/alex-in-cape-verde), [Guinea-Bissau](/blog/alex-in-guinea-bissau), [Timor-Leste](/blog/alex-in-timor-leste) and [Equatorial Guinea](/blog/alex-in-equatorial-guinea) in the same release, each with its own post. With [Brazil](/blog/alex-in-brazil), Alex now works for job applications in all nine countries where Portuguese is an official language. Spanish-speaking countries have followed since, and French-speaking countries are on the way.

## In short

Alex now fills job application forms in São Tomé and Príncipe with your name, email, phone number, the pay you want, and your street and town, in Portuguese or English. "Distrito" is asked. Your BI, NIF and other ID numbers, bank details, parents' names, date of birth and other personal questions stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try Alex on your next application in São Tomé and Príncipe.
