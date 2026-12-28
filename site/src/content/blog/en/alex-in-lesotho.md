---
title: 'Alex now works for job applications in Lesotho'
description: 'Alex now fills job forms in Lesotho, with your district, names and pay in maloti in place. Your ID number, TIN, chief and home village stay with you.'
date: 2026-12-28
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-lesotho'
translatedFrom: null
draft: false
---

Alex could already write your CV and cover letter for a job in Lesotho, but the application form was still up to you. A form there can take a while. [The job application form of Revenue Services Lesotho](https://www.rsl.org.ls/sites/default/files/2024-06/New%20EMPLOYMENT%20APPLICATION%20FORM%20%20RSL%20%282%29.pdf) asks for your title, surname, full names, date of birth, nationality and passport number before it gets to your work.

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Lesotho

**Your details, with Lesotho as home.** In Settings, or during the first setup, you can pick Lesotho as your home country. Alex then asks for your street, your town, your district and, if you have one, your postal code.

**Alex knows when a job is in Lesotho.** Alex works out a job's country from the posting's location, such as "Maseru", "Leribe" or "Mohale's Hoek", and from sites whose address ends in `.ls`. "Roma" or "Berea" alone isn't enough, since other countries have places with those names. Neither is a posting for "Maseru, Bloemfontein", because the two countries' forms ask different things.

**Your district, found in the form's own list.** "District" gets the one of [the ten districts](https://en.wikipedia.org/wiki/ISO_3166-2:LS) you live in, whether the list says "Butha-Buthe" or "Botha-Bothe". Your village and community council aren't in Your details, so Alex asks you.

**Surname and full names.** Where a form asks for "Surname" and then "Full Names", the second gets your given names, not your surname again.

**A postal address is not where you live.** In Lesotho the post is usually addressed to [a P.O. box, with three digits after the town](https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/lsoEn.pdf). "Physical address" gets your street. "Postal address", "P.O. Box" and "Private Bag" are asked, never filled with your street.

**The pay you want, in maloti.** "Expected monthly salary (M)" gets the pay you want from Your details, when you saved it by the month and in maloti. A label in rand is asked, even though the two are worth the same, because Alex doesn't convert money. If the form doesn't say whether it means a month or a year, Alex asks. Gross, net and basic pay are asked too, and so is your current salary.

**Permission to work.** A plain question such as "Are you authorized to work in Lesotho?" is answered only from a permission you saved for Lesotho. One saved for South Africa doesn't count, and a question about SADC or the customs union is always asked.

**What else Alex fills in.** When you choose "Fill it for me", Alex fills your name, email, cell number and notice period. An alternative or office number isn't filled with your cell, and a referee's name is never filled with yours. Next to every answer, the review shows where it came from.

**Your CV.** Exported CVs for a job in Lesotho use A4 paper, unless you chose a paper size in Settings. [One career guide for Lesotho](https://africarrieres.com/lesotho/en/guide/pratique/writing-cv) says to leave out a photo, your age, your marital status and your nationality unless an employer asks. Alex leaves those out.

## What Alex leaves to you, and why

- **ID numbers and accounts:** your national identity number, passport, driver's licence and work permit numbers, your TIN, your bank account and your M-Pesa or EcoCash number.
- **Where your family is from:** your home village or district, your chief, your ethnicity and your home language.
- **Who you are:** your title, gender, religion, politics, nationality or citizenship, and your date of birth.
- **Your health and family:** a disability, your HIV status, your marital status, your children, your next of kin and your emergency contact.
- **Your situation:** convictions, pending cases, dismissals and debts.

Your chief may sound like an odd thing to put on this list. Banks in Lesotho do ask for one: [one bank's form](https://www.fnb.co.ls/downloads/Lesotho/KYC_Form.pdf) has the chief confirm a customer's name, ID number and village. The name of a chief says where you and your family belong, so whether to give it to an employer is up to you.

The law treats much of this with care. Lesotho's Labour Act of 2024 forbids discrimination at work on grounds such as [race, sex, religion, political opinion, social origin, disability, marital status and HIV status](https://wageindicator.org/en-ls/work-in-lesotho/labour-law/fair-treatment). The Data Protection Act of 2011 counts data about [origin, health, beliefs, political opinions, gender and offenses](https://dataprotection.africa/lesotho/) as sensitive. A form may still ask some of these questions. The rest of the list is Alex's own rule.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Alex is built never to keep government ID numbers, payment details or dates of birth. The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Submit application"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes. Some employers in Lesotho ask for a form on paper or as a PDF, and Alex doesn't fill those. Your CV and cover letter are ready for them all the same.

## Not yet checked by someone in Lesotho

We built this support from public sources, such as the revenue service's form, a bank's form and summaries of the two laws. Each is listed in Alex's code with the date we read it. The revenue service's form was the only employer's form we found, and nobody who lives in Lesotho and fills these forms has checked the labels yet. Alex doesn't read forms in Sesotho: it asks you about those labels.

That is why Your details shows a note when Lesotho is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps.

## What's next

This release also adds [Zambia](/blog/alex-in-zambia), [Zimbabwe](/blog/alex-in-zimbabwe), [Malawi](/blog/alex-in-malawi), [Mauritius](/blog/alex-in-mauritius), [Eswatini](/blog/alex-in-eswatini), [South Sudan](/blog/alex-in-south-sudan), [Sudan](/blog/alex-in-sudan), [Liberia](/blog/alex-in-liberia), [Sierra Leone](/blog/alex-in-sierra-leone), [The Gambia](/blog/alex-in-the-gambia) and [Malta](/blog/alex-in-malta). Alex already works in [South Africa](/blog/alex-in-south-africa), [Botswana](/blog/alex-in-botswana) and [Namibia](/blog/alex-in-namibia), and more English-speaking countries are planned.

## In short

Alex now fills job forms in Lesotho with your names, email, cell number, address, district and the pay you want. Your village, postal address and current pay are asked. Your ID number, TIN, chief and other personal answers stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in Lesotho, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
