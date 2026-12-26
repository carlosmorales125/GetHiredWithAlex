---
title: 'Alex now works for job applications in Equatorial Guinea'
description: 'Alex now fills job forms in Equatorial Guinea in Spanish, French, Portuguese or English. Your DIP and NIF stay with you.'
date: 2026-12-20
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-equatorial-guinea'
translatedFrom: null
draft: false
---

Equatorial Guinea has three official languages, Spanish, French and Portuguese, and its job forms are mostly in Spanish, sometimes in French, Portuguese or English. Alex could already write your tailored resume and cover letter, but filling in the application form was still up to you. Besides your name and address, these forms often ask for your Tratamiento, your DIP, your NIF, your date of birth, your nationality and your estado civil.

This release changes that. Alex now fills in the fields your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you, what Alex can't recognize yet, and how you can help.

## What works for applications in Equatorial Guinea

**Your details, with Equatorial Guinea as home.** In Settings, or during the first setup, you can pick Equatorial Guinea as your home country. Alex then checks phone numbers and tells you when one doesn't look like an Equatoguinean number. Alex has no address layout of its own for the country, so Your details asks for the street, town, region and postal code, as for any country without one.

**Alex knows when a job is in Equatorial Guinea.** When you add a job, Alex works out its country from the posting's location, such as Malabo, Ebebiyín or Mongomo. The site's address doesn't count here: `.gq` addresses are given out worldwide, so Alex doesn't take one as a sign of the country.

**Forms in Spanish.** On a Spanish form, "Nombre" gets your given name, "Apellidos" your family name and "Nombre completo" both. "Correo electrónico", "Teléfono", "Dirección", "Ciudad" and "Provincia" fill from Your details, and so does the pay you want ("Pretensión salarial"). "Barrio" is asked, because Alex doesn't keep it.

**Forms in French, Portuguese or English.** Alex reads the same fields in the other three languages, such as "Prénom", "Nom" and "Ville" on a French form, or "Nome" and "Apelido" on a Portuguese one, which Alex reads as European Portuguese.

**What Alex fills in.** When you choose "Fill it for me", Alex fills the fields with a clear answer in Your details: your name, email, phone number, the pay you want, and your address. In a phone field for a job in Equatorial Guinea, a number such as "222 123 456", "+240 222 123 456" or "00240 333 091 234" is taken as a phone. A landline written as nine digits in one run, such as "333000005", may also be a Portuguese tax number (NIF), so Alex takes it as a phone only when it is written like one, in groups or after +240. Next to every answer, the review shows where it came from.

**Your resume.** Exported resumes for a job in Equatorial Guinea use [A4 paper, as in most countries outside North America](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), unless you chose a paper size in Settings. We found no source on whether employers there expect a photo or date of birth on a resume, so the review adds no note, and Alex leaves both out.

## What Alex leaves to you, and why

Alex doesn't answer these for you, in Spanish, French, Portuguese or English:

- **ID numbers and bank details:** your DIP (Documento de Identidad Personal), your NIF, your passport and driving licence numbers, and your IBAN or other bank details.
- **Who you are:** your Tratamiento (Sr., Sra., Don, Doña) or Civilité, gender, nationality ("Nacionalidad"), residence permit, ethnicity ("Etnia"), religion, political party, union membership and sexual orientation.
- **Family:** your estado civil, your children and your parents' names ("Nombre del padre", "Nombre de la madre").
- **Your health and birth:** a disability, your health, your date and place of birth ("Fecha de nacimiento", "Date de naissance"), your age, and the photo some forms ask for.
- **Your past and other people:** a criminal record, military service ("Servicio militar"), and your emergency contacts.

Equatorial Guinea's Labour Law, [Ley 4/2021](https://www.observatoire-comifac.net/file/eyJtb2RlbCI6IkFwcFxcTW9kZWxzXFxOYXRpb25hbEluZGljYXRvcnNcXE1vZHVsZXNcXE4yXFxUZXh0ZVJlZ2xlbWVudGFpcmUiLCJmaWVsZCI6ImRvY3VtZW50IiwiaWQiOjEwNjB9), says no one may be discriminated against in access to employment, nor distinguished, excluded or preferred, by race, ethnicity, sex, religion, political opinion, social origin or union membership (article 3(3)), and gives workers a right to privacy (article 51). We found no data protection law, so the rest of the list is Alex's own rule for every country.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the field's own label from the form, such as "DIP" or "Estado civil". You type those answers yourself, in the browser window, before you click the send button. Alex is built never to keep government ID numbers, payment details or dates of birth, never saves answers to these sensitive questions, and never asks an AI model to draft one. US equal-opportunity answers stay on US forms.

These Spanish and French questions are now left to you on Spanish and French forms for jobs in other countries too. On a US form in Spanish, for example, "Nacionalidad" and "Edad" go on your list to fill in yourself. Alex never filled them before, so nothing Alex used to fill is lost.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it, and AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## What Alex can't recognize yet

We found no source for the shape or check digit of a DIP or an Equatoguinean NIF. So Alex knows these numbers only by their names.

On a form, a field labelled "DIP", "NIF" or "Número de pasaporte" is always left to you. In text you type into Alex, such as an answer you save, Alex refuses one of these numbers only right after its name, in Spanish, French, Portuguese or English: "DIP: 1234567", "Pasaporte n.º …" or "Passeport n° …" is never kept. The same digits on their own, with nothing naming them, look like any other number to Alex. If you type one of these numbers into Alex, name it, or better, leave it out.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Enviar solicitud" or "Envoyer ma candidature"), shows you what was filled in and where each answer came from, and lists what you still need to fill in yourself. You click the send button when you are ready. The browser agent is also optional: Alex still writes your tailored resume and cover letter if you would rather fill forms by hand.

## Not yet checked by someone in Equatorial Guinea

Equatorial Guinea's support rests on few sources: the Labour Law, its [NATLEX entry](https://natlex.ilo.org/dyn/natlex2/r/natlex/fe/details?p3_isn=117384), and public lists of phone numbers. Alex also takes numbers starting with 555 (mobiles) and 335 (landlines) as phones, which we haven't confirmed. Each source is listed in Alex's code with the date we looked it up. The Spanish, French, Portuguese and English labels haven't been checked yet by someone who lives in Equatorial Guinea.

That is why Your details shows a note when Equatorial Guinea is your home country: "These details for Equatorial Guinea haven't been checked by someone who lives there yet." Next to it is a **Report a problem** link, which opens your own email app with a message to us; Alex itself sends nothing. If you live in Equatorial Guinea and something looks wrong, please tell us. A one-line email with the field's label helps.

## What's next

Equatorial Guinea is not alone. Alex 1.5.0 brings [Portugal](/blog/alex-in-portugal), [Angola](/blog/alex-in-angola), [Mozambique](/blog/alex-in-mozambique), [Cape Verde](/blog/alex-in-cape-verde), [Guinea-Bissau](/blog/alex-in-guinea-bissau), [São Tomé and Príncipe](/blog/alex-in-sao-tome-and-principe) and [Timor-Leste](/blog/alex-in-timor-leste) in the same release, each with its own post. With [Brazil](/blog/alex-in-brazil), Alex now works for job applications in all nine countries where Portuguese is an official language. Spanish-speaking countries have followed since, and French-speaking countries are on the way.

## In short

Alex now fills job application forms in Equatorial Guinea, in Spanish, French, Portuguese or English, with your name, email, phone number, the pay you want, and your address with its city and province; "Barrio" is asked. Your Tratamiento, DIP, NIF and other ID numbers, bank details, nationality, estado civil, date of birth and other personal questions stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try Alex on your next application in Equatorial Guinea.
