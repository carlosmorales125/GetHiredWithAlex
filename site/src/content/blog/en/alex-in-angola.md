---
title: 'Alex now works for job applications in Angola'
description: 'Alex now fills Angolan job forms in Portuguese or English: Endereço, Bairro, Município and Província. Your BI number stays with you.'
date: 2026-12-20
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-angola'
translatedFrom: null
draft: false
---

Alex could already write your tailored resume and cover letter, but filling in an application form for a job in Angola was still up to you. Angolan forms are in Portuguese, often with the spellings from before 1990 ("Correio electrónico"), sometimes in English. They ask for an address without a postal code, and many ask things a US form never does: your Tratamento, your filiação, your estado civil and your BI number.

This release changes that. Alex now fills in the fields your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Angola

**Your details, with Angola as home.** In Settings, or during the first setup, you can pick Angola as your home country. Alex then checks phone numbers and tells you when one doesn't look like an Angolan number. Angola has no postal codes, so an Angolan address in Your details has no postal code field: you give the street, the bairro, the município and the província.

**Alex knows when a job is in Angola.** When you add a job, Alex works out its country from the posting's location, such as Luanda, Benguela or Lubango, and from the site, such as an address ending in `.ao`.

**The Portuguese of Portugal, not of Brazil.** For a job in Angola, Alex reads a Portuguese form as European Portuguese, whatever language tag the posting carries, so "Apelido" is your family name, not a nickname. Unless you chose a document language, a posting in Portuguese gets documents in European Portuguese.

**Your name.** Alex recognizes the fields of an Angolan form in Portuguese and English. A field called "Nome" gets your given name, one called "Apelido" or "Apelidos" gets your family name, and "Nome completo" gets both.

**Your address, the Angolan way.** "Endereço" or "Morada" gets your street, "Bairro" your bairro, "Município" your município and "Província" your província, as you gave them in Your details. "Município" fills on an Angolan form even when the posting itself was in English. "Distrito" and "Comuna" are asked: Alex doesn't keep them, and no AI model may guess them.

**What Alex fills in.** When you choose "Fill it for me", Alex fills the fields with a clear answer in Your details: your name, email ("Correio electrónico"), phone number ("Celular" or "Telemóvel"), the pay you want, and your address. A field for the pay at your current or last job is yours to answer; Alex never puts the pay you want there. In a phone field for a job in Angola, a mobile such as "923 123 456", "+244 923 123 456" or "00244 923 123 456" is taken as a phone. Next to every answer, the review shows where it came from.

**Your resume, for a job in Angola.** Exported resumes for a job in Angola use [A4 paper, as in most countries outside North America](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), unless you chose a paper size in Settings. We found only commercial guides, no reputable source, on whether employers in Angola expect a photo or date of birth on a resume. So the review adds no note for Angola, and Alex leaves both out.

## What Alex leaves to you, and why

Some questions on Angolan forms are about who you are, not what you can do. Alex doesn't answer them for you:

- **ID numbers and bank details:** your BI (Bilhete de Identidade), your NIF, your passport, residence card (cartão de residente) and driving licence numbers, and your IBAN, NIB or other bank details.
- **Who you are:** your Tratamento (Sr., Sra.), gender, nationality, residence permit or visa, ethnic origin, religion, political views, union membership and sexual orientation.
- **Family:** your estado civil, your children, your household and your parents' names (filiação).
- **Your health and birth:** a disability, your health, pregnancy, your date of birth, your age, your place of birth ("Naturalidade", "Natural de", "Província de nascimento"), and the photo some forms ask for.
- **Your past and other people:** a criminal record, military service, and your emergency contacts, which are someone else's details.

Angola's personal data law, [Lei n.º 22/11](https://angolex.com/paginas/leis/lei-de-protecao-de-dados-pessoais.html), counts as sensitive the data on your philosophical or political beliefs, party or union membership, religious faith, private life, racial or ethnic origin, health and sex life, genetic data included (article 5(c)), and lets them be processed only where its article 13 allows. The rest of the list is Alex's own rule for every country.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the field's own label from the form, such as "Tratamento" or "N.º do BI". You type those answers yourself, in the browser window, before you click the send button.

Why not save them and fill them every time? Because these are the details you would least want leaked:

- **ID numbers, bank details and dates of birth are never stored.** Alex is built never to keep government ID numbers, payment details or dates of birth, and that hasn't changed for Angola. Your BI number has fourteen characters, written as nine digits, two letters and three digits, such as "004512345LA042", as [Lei n.º 3/21 (article 9)](https://lex.ao/docs/assembleia-nacional/2021/lei-n-o-3-21-de-25-de-janeiro/) sets out. For an Angolan citizen it is also the NIF, under [Decreto Presidencial n.º 245/21 (article 5)](https://lex.ao/docs/presidente-da-republica/2021/decreto-presidencial-n-o-245-21-de-04-de-outubro/). No formula for its check digit is published, so Alex goes by the shape alone: a number written that way, whole or with a space or dash between its parts, is never kept, wherever you type it. A foreigner's NIF and a residence card number have no published shape, so Alex refuses them next to their names. What Alex never keeps can't leak from Alex's data, and Alex never fills them in for you.
- **Answers to sensitive questions are never stored either.** When Alex recognizes a question as asking for your filiação, your estado civil, your religion or another of these, Alex never saves your answer and never asks an AI model to draft one.
- **US equal-opportunity answers stay on US forms.** If you saved answers to US voluntary self-identification questions, Alex uses them only on forms for jobs placed in the United States. An Angolan form's question about your gender or ethnic origin is always yours to answer.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it, and AI models see placeholders such as `{{phone.primary}}` instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Enviar candidatura" or "Candidatar-me"), shows you what was filled in and where each answer came from, and lists what you still need to fill in yourself. You click the send button when you are ready.

The browser agent is also optional: Alex still writes your tailored resume and cover letter if you would rather fill Angolan forms by hand.

## Not yet checked by someone in Angola

We built Angola's support from public sources: Lei n.º 3/21 on the BI, the presidential decree on the NIF, Lei n.º 22/11 on personal data, and public lists of Angolan phone numbers. Each source is listed in Alex's code with the date we looked it up. We could see only the table of contents of the General Labour Law (Lei n.º 12/23), so Alex doesn't rely on it. The Portuguese and English labels haven't been checked yet by someone who lives in Angola and fills these forms.

That is why Your details shows a note when Angola is your home country: "These details for Angola haven't been checked by someone who lives there yet." Next to it is a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing.

If you live in Angola and something looks wrong, please tell us.

## What's next

Angola is not alone. Alex 1.5.0 brings [Portugal](/blog/alex-in-portugal), [Mozambique](/blog/alex-in-mozambique), [Cape Verde](/blog/alex-in-cape-verde), [Guinea-Bissau](/blog/alex-in-guinea-bissau), [São Tomé and Príncipe](/blog/alex-in-sao-tome-and-principe), [Timor-Leste](/blog/alex-in-timor-leste) and [Equatorial Guinea](/blog/alex-in-equatorial-guinea) in the same release, each with its own post. With [Brazil](/blog/alex-in-brazil), Alex now works for job applications in all nine countries where Portuguese is an official language. Spanish-speaking countries have followed since, and French-speaking countries are on the way.

## In short

Alex now fills Angolan job application forms with your name, email, phone number, the pay you want, and your address with its bairro, município and província, in Portuguese or English. Your Tratamento, BI and other ID numbers, bank details, filiação, estado civil, health, date and place of birth and other personal questions stay with you, and Alex never keeps your ID numbers, bank details or date of birth. Alex still never clicks the send button.

[Download Alex](/download) to try Alex on your next application in Angola, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
