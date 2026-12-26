---
title: 'Alex now works for job applications in Cape Verde'
description: 'Alex now fills Cape Verdean job forms in Portuguese or English, with your postal code, town and island. Your CNI and NIF stay with you.'
date: 2026-12-20
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-cape-verde'
translatedFrom: null
draft: false
---

Alex could already write your tailored resume and cover letter, but filling in an application form for a job in Cape Verde was still up to you. Cape Verdean forms are in Portuguese, sometimes in English. They ask for your island ("Ilha") and your concelho as part of your address, and often for your CNI, your NIF, your date of birth and your estado civil.

This release changes that. Alex now fills in the fields your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you, what Alex can't recognize yet, and how you can help.

## What works for applications in Cape Verde

**Your details, with Cape Verde as home.** In Settings, or during the first setup, you can pick Cape Verde as your home country. Alex then checks phone numbers and tells you when one doesn't look like a Cape Verdean number. A Cape Verdean address in Your details has its street, four-digit postal code, town and island in their own fields; the island's field is called "Island".

**Alex knows when a job is in Cape Verde.** When you add a job, Alex works out its country from the posting's location, such as Praia or Mindelo, and from the site, such as an address ending in `.cv`. An island's name alone, such as "Sal" or "Santiago", places nothing, since the same names are found elsewhere; "Santiago, Cabo Verde" does.

**The Portuguese of Portugal, not of Brazil.** For a job in Cape Verde, Alex reads a Portuguese form as European Portuguese, whatever language tag the posting carries, so "Apelido" is your family name. When you leave the document language to Alex, a posting in Portuguese gets a resume and cover letter in European Portuguese.

**What Alex fills in.** When you choose "Fill it for me", Alex fills the fields with a clear answer in Your details: your given name ("Nome"), family name ("Apelido"), email, phone number, the pay you want, and your address, with "Código Postal", the town and "Ilha". "Concelho" is asked, because Alex doesn't keep it. In a phone field for a job in Cape Verde, a seven-digit number starting with 5 or 9, such as "991 12 34", "+238 991 12 34" or "00238 991 12 34", is taken as a phone. Next to every answer, the review shows where it came from.

**Your resume.** Exported resumes for a job in Cape Verde use [A4 paper, as in most countries outside North America](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), unless you chose a paper size in Settings. We found no reputable source on whether employers in Cape Verde expect a photo or date of birth on a resume, so the review adds no note, and Alex leaves both out.

## What Alex leaves to you, and why

Alex doesn't answer these for you:

- **ID numbers and bank details:** your CNI (Cartão Nacional de Identificação), an old BI, your NIF, your passport and driving licence numbers, and your IBAN, NIB or other bank details.
- **Who you are:** your Tratamento (Sr., Sra.), gender, nationality, residence permit or visa, ethnic origin, religion, political views, union membership and sexual orientation.
- **Family:** your estado civil, your children and your parents' names (filiação).
- **Your health and birth:** a disability, your health, pregnancy, your date and place of birth, your age, and the photo some forms ask for.
- **Your past and other people:** a criminal record, military service, and your emergency contacts.

Cape Verde's data protection law, [Lei n.º 133/V/2001](https://www.afapdp.org/wp-content/uploads/2018/05/Cap-vert-Lei-n°133-V-2001-do-22-janeiro-2001.pdf), forbids processing data on political, philosophical or ideological beliefs, religious faith, party or union membership, racial or ethnic origin, private life, health and sex life, save with the person's express consent or where a law allows (article 8). We couldn't read the Labour Code's own text, so the rest of the list is Alex's own rule for every country.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the field's own label from the form, such as "CNI" or "Estado civil". You type those answers yourself, in the browser window, before you click the send button. Alex is built never to keep government ID numbers, payment details or dates of birth, never saves answers to these sensitive questions, and never asks an AI model to draft one. US equal-opportunity answers stay on US forms.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it, and AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## What Alex can't recognize yet

We found no official source for the shape or check digit of a CNI, a BI or a Cape Verdean NIF. So Alex knows these numbers only by their names.

On a form, a field labelled "CNI", "NIF", "N.º do BI" or "Número do passaporte" is always left to you. In text you type into Alex, such as an answer you save, Alex refuses one of these numbers only right after its name: "CNI: 1234567", "BI-1234567" or "Passaporte n.º …" are never kept. The same digits on their own, with nothing naming them, look like any other number to Alex. If you type one of these numbers into Alex, name it, or better, leave it out.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Enviar candidatura"), shows you what was filled in and where each answer came from, and lists what you still need to fill in yourself. You click the send button when you are ready. The browser agent is also optional: Alex still writes your tailored resume and cover letter if you would rather fill forms by hand.

## Not yet checked by someone in Cape Verde

We built Cape Verde's support from a few public sources: the data protection law, the Labour Code's [NATLEX entry](https://natlex.ilo.org/dyn/natlex2/r/natlex/fe/details?p3_isn=78217), and public lists of Cape Verdean phone numbers. Each is listed in Alex's code with the date we looked it up. The Portuguese and English labels haven't been checked yet by someone who lives in Cape Verde.

That is why Your details shows a note when Cape Verde is your home country: "These details for Cape Verde haven't been checked by someone who lives there yet." Next to it is a **Report a problem** link, which opens your own email app with a message to us; Alex itself sends nothing. If you live in Cape Verde and something looks wrong, please tell us, and if you know an official source on the CNI's number, even better.

## What's next

Cape Verde is not alone. Alex 1.5.0 brings [Portugal](/blog/alex-in-portugal), [Angola](/blog/alex-in-angola), [Mozambique](/blog/alex-in-mozambique), [Guinea-Bissau](/blog/alex-in-guinea-bissau), [São Tomé and Príncipe](/blog/alex-in-sao-tome-and-principe), [Timor-Leste](/blog/alex-in-timor-leste) and [Equatorial Guinea](/blog/alex-in-equatorial-guinea) in the same release, each with its own post. With [Brazil](/blog/alex-in-brazil), Alex now works for job applications in all nine countries where Portuguese is an official language. Spanish-speaking countries have followed since, and French-speaking countries are on the way.

## In short

Alex now fills Cape Verdean job application forms with your name, email, phone number, the pay you want, and your address with its postal code, town and island, in Portuguese or English. Your CNI and other ID numbers, bank details, estado civil, date of birth and other personal questions stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try Alex on your next application in Cape Verde.
