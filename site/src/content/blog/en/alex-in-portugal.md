---
title: 'Alex now works for job applications in Portugal'
description: 'Alex now fills Portuguese job forms in Portuguese or English: Nome, Apelidos, Morada and N.º de porta apart. Your NIF and Cartão de Cidadão stay with you.'
date: 2026-12-20
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-portugal'
translatedFrom: null
draft: false
---

Alex could already write your currículo and carta de apresentação in Portuguese, but filling in a Portuguese application form was still up to you. Forms in Portugal split your name into "Nome" and "Apelidos" and ask for your street (Morada), door number (N.º de porta) and floor (Andar) apart. Many also ask things a US form never does: your Tratamento (Sr. or Sra.), your date of birth, your estado civil and your NIF.

This release changes that: Alex now fills in what it can from your details and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Portugal

**Your details, with Portugal as home.** In Settings, or during the first setup, you can pick Portugal as your home country. Alex then checks phone numbers and tells you when one doesn't look like a Portuguese number. A Portuguese address has its street, door number, floor, postal code ("1000-001"), town and district in their own fields.

**Alex knows when a job is in Portugal.** When you add a job, Alex works out its country from the posting's location, such as "Lisboa" or "Porto", and from the site, such as an address ending in `.pt`.

**The Portuguese of Portugal, not of Brazil.** In Portugal, "Apelido" is your family name; in Brazil it is a nickname. For a job in Portugal, Alex reads the form as European Portuguese and writes your documents in it, unless you chose a document language in Settings. When Alex can't tell which country a Portuguese form is for, it asks you about "Apelido" and "Distrito" instead of guessing.

**Your name.** Alex recognizes the fields of a Portuguese form in Portuguese and English. A field called "Nome" gets your given name, one called "Apelido" or "Apelidos" gets your family name, and "Nome completo" gets both.

**Street, door number and floor.** When a form has "Morada", "N.º de porta" and "Andar", each gets its own part (for example "Rua Augusta", "100" and "2.º Esq."), as Portuguese addresses are written [on CTT's addressing sheet for the Universal Postal Union](https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/prtEn.pdf). "Código Postal", "Localidade" and "Distrito" fill from Your details. "Concelho" and "Freguesia" (the municipality and the parish) are asked, because Alex doesn't keep them.

**What Alex fills in.** When you choose "Fill it for me", Alex fills the fields it has a clear answer for in Your details: your name, email, phone number ("Telemóvel"), the pay you want ("Pretensão salarial"), and your address. A field for the pay at your current or last job is yours to answer; Alex never puts the pay you want there. Next to every answer, the review shows where it came from.

**Your resume, for a job in Portugal.** Exported resumes for a job in Portugal use [A4 paper, as in most countries outside North America](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), unless you chose a paper size in Settings. The [Portuguese version of the Europass CV](https://europass.europa.eu/pt/create-europass-cv) suggests adding a suitable photo of yourself. We found no reputable source on whether employers in Portugal expect a date of birth. So the review adds a note for Portugal: if employers there expect a photo or date of birth, add them yourself. Alex leaves both out.

## What Alex leaves to you, and why

Some questions on Portuguese forms are about who you are, not what you can do. Alex doesn't answer them for you:

- **ID numbers and bank details:** your NIF (número de contribuinte), your Cartão de Cidadão or old Bilhete de Identidade, your social security number (NISS), your health service number (número de utente), your passport and driving licence numbers, and your IBAN, NIB or other bank details.
- **Who you are:** your Tratamento (Sr., Sra., Exmo., Exma.), gender, nationality, residence permit or visa, ethnic origin, religion, political views, union membership and sexual orientation.
- **Family:** your estado civil, your children, your household (agregado familiar) and your parents' names (filiação).
- **Your health and birth:** a disability or its degree (grau de incapacidade), your health, pregnancy, your date of birth, your age, your place of birth (naturalidade), and the photo some forms ask for.
- **Your past and other people:** a criminal record, military service, and your emergency contacts, which are someone else's details.

Portugal's [Labour Code](https://www.pgdlisboa.pt/leis/lei_mostra_articulado.php?nid=1047&tabela=leis&so_miolo=) says an employer may not ask a job candidate about their private life unless it is strictly necessary and relevant to the job, nor about their health or pregnancy unless the work itself requires it (article 17). Article 24 gives every candidate an equal right to a job whatever their age, sex, marital status, nationality, ethnic origin, religion, political beliefs, union membership or disability, among other grounds. And [Article 9 of the GDPR](https://dsgvo-gesetz.de/art-9-dsgvo/) treats data such as health, religion, ethnic origin and union membership as a special category.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the field's own label from the form, such as "Tratamento" or "NIF". You type those answers yourself, in the browser window, before you click the send button.

Why not save them once and fill them every time? Because they are the details you would least want leaked:

- **ID numbers, bank details and dates of birth are never stored.** Alex is built never to keep government ID numbers, payment details or dates of birth, and that hasn't changed for Portugal. Alex recognizes a NIF by [its check digit](https://info.portaldasfinancas.gov.pt/pt/destaques/Paginas/Atribuicao_Nova_Gama_de_NIF_a_Pessoas_Singulares.aspx), a Cartão de Cidadão number by its own check (when its version holds a letter; otherwise next to its name), and a NISS or utente number next to its name, and never keeps them. In a phone field for a job in Portugal, a number written like a phone, such as "+351 213 456 702", is taken as a phone; nine digits run together that match a NIF are not. What Alex never keeps can't leak from Alex's data, and Alex never fills them in for you.
- **Answers to sensitive questions are never stored either.** When Alex recognizes a question as asking for your nationality, your estado civil, your religion or another of these, it never saves your answer and never asks an AI model to draft one.
- **US equal-opportunity answers stay on US forms.** If you saved answers to US voluntary self-identification questions, Alex uses them only on forms for jobs it places in the United States. A Portuguese form's question about your gender or ethnic origin is always yours to answer.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders such as `{{phone.primary}}` instead of your contact details and addresses, and Alex puts the real values in on your computer. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

Nothing about this release changes the most important rule: **Alex never submits an application.** Alex stops before the final button (such as "Enviar candidatura" or "Candidatar-me"), shows you what it filled in and where each answer came from, and lists what you still need to fill in yourself. You check everything in the browser window and click the send button when you are ready.

The browser agent is also optional: Alex still writes your tailored resume and cover letter if you would rather fill Portuguese forms by hand.

## Not yet checked by someone in Portugal

We built Portugal's support from public sources: the Labour Code, the GDPR, the tax authority's page on the NIF, the government's description of the Cartão de Cidadão number, Europass and CTT's addressing rules. Each source is listed in Alex's code with the date we looked it up. The Portuguese and English labels haven't been checked yet by someone who lives in Portugal and fills these forms.

That is why Your details shows a note when Portugal is your home country: "These details for Portugal haven't been checked by someone who lives there yet." Next to it is a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing.

If you live in Portugal and something looks wrong, please tell us. A one-line email with the field's label helps.

## What's next

Portugal is not alone. Alex 1.5.0 brings [Angola](/blog/alex-in-angola), [Mozambique](/blog/alex-in-mozambique), [Cape Verde](/blog/alex-in-cape-verde), [Guinea-Bissau](/blog/alex-in-guinea-bissau), [São Tomé and Príncipe](/blog/alex-in-sao-tome-and-principe), [Timor-Leste](/blog/alex-in-timor-leste) and [Equatorial Guinea](/blog/alex-in-equatorial-guinea) in the same release, each with its own post. With [Brazil](/blog/alex-in-brazil), Alex now works for job applications in all nine countries where Portuguese is an official language. Spanish-speaking countries have followed since, and French-speaking countries are on the way.

## In short

Alex now fills Portuguese job application forms with your name, email, phone number, the pay you want, and your address with its door number, floor and district, in Portuguese or English. It leaves your Tratamento, ID numbers, bank details, estado civil, health, date of birth and other personal questions to you, and never keeps your ID numbers, bank details or date of birth. It still never clicks the send button.

[Download Alex](/download) to try it on your next application in Portugal, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
