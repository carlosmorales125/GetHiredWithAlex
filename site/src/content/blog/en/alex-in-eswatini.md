---
title: 'Alex now works for job applications in Eswatini'
description: 'Alex now fills job forms in Eswatini, with your region, town and pay in emalangeni. Your PIN, graded tax number, chiefdom and inkhundla stay with you.'
date: 2026-12-28
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-eswatini'
translatedFrom: null
draft: false
---

Alex could already write your CV and cover letter for a job in Eswatini, but the application form was still up to you. Typing the same name, phone number and address into one form after another takes time you could spend on the next application.

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Eswatini

**Your details, with Eswatini as home.** In Settings, or during the first setup, you can pick Eswatini as your home country. Alex then asks for your street, your town, your region and, if you have one, your postal code.

**Alex knows when a job is in Eswatini.** Alex works out a job's country from the posting's location, such as "Mbabane", "Manzini" or "Matsapha", and from sites whose address ends in `.sz`. "Swaziland" still counts, since older sites and forms use it. "Big Bend" alone isn't enough, because Texas has one too. Neither is a posting for "Mbabane, Maputo", because the two countries' forms ask different things.

**Your region and postal code.** "Region" gets the one of [the four regions](https://en.wikipedia.org/wiki/ISO_3166-2:SZ) you live in: Hhohho, Lubombo, Manzini or Shiselweni. "Postal code" gets the letter and three digits, such as [H100 for Mbabane](https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/swzEn.pdf).

**A postal address is not where you live.** "Physical address" and "Residential address" get your street. "Postal address", "P.O. Box" and "Private Bag" are asked, never filled with your street.

**The pay you want, in emalangeni.** "Expected monthly salary (E)" gets the pay you want from Your details, when you saved it by the month and in emalangeni. A label in rand is asked, because Alex doesn't convert money. If the form doesn't say whether it means a month or a year, Alex asks. Gross, net and basic pay are asked too, and so is your current salary.

**Permission to work.** A plain question such as "Do you have the right to work in Eswatini?" is answered only from a permission you saved for Eswatini. One saved for South Africa doesn't count, and a question about SADC or the customs union is always asked.

**What else Alex fills in.** When you choose "Fill it for me", Alex fills your name, email, cellphone number and notice period. An alternative or office number isn't filled with your cellphone, and a referee's name is never filled with yours. Next to every answer, the review shows where it came from.

**Your CV.** Exported CVs for a job in Eswatini use A4 paper, unless you chose a paper size in Settings. [One career guide for Eswatini](https://africarrieres.com/eswatini/en/guide/pratique/writing-cv) says to leave out a photo, your age, your marital status, your nationality and your date of birth unless an employer asks. Alex leaves those out.

## What Alex leaves to you, and why

- **ID numbers and accounts:** your PIN (personal identity number), passport, driver's licence and work permit numbers, your TIN, graded tax number and provident fund (ENPF) number, your bank account and your MoMo number.
- **Where your family is from:** your chief, chiefdom (umphakatsi) and inkhundla, your home village, your ethnicity and your home language.
- **Who you are:** your title, gender, religion, politics, nationality or citizenship, and your date of birth.
- **Your health and family:** a disability, your HIV status, your marital status, your children, your next of kin and any emergency contact.
- **Your situation:** convictions, pending cases, dismissals and debts.

Why the PIN? It is your national identity number, and [one guide](https://taxdo.com/resources/faq/post/verify-eswatini-tin-ers-vat.md) says it holds your date of birth. Alex leaves it to you even where a form only says "PIN".

Your chiefdom and inkhundla are not just parts of an address. They can say which community you and your family belong to, so whether to give them to an employer is up to you. "Region" is different: Alex reads it as where you live.

[A guide to workers' rights in Eswatini](https://africarrieres.com/eswatini/en/guide/droit-du-travail/droits-des-travailleurs) says the constitution and the Employment Act prohibit discrimination on grounds such as race and ethnic origin, gender, religion and HIV status. We could not open the text of the act itself. The rest of the list is Alex's own rule.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Alex is built never to keep government ID numbers, payment details or dates of birth. The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Submit application"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes. Some employers ask for a letter, a CV and copies of your papers by hand or by email, and Alex doesn't send those. Your CV and cover letter are ready for them all the same.

## Not yet checked by someone in Eswatini

We should be plain about how much we know. We found no employer's form from Eswatini that we could read, so this support is built from the country's own words for places, ID numbers and money, and from the way forms in neighboring countries ask. Each source is listed in Alex's code with the date we read it. Nobody who lives in Eswatini and fills these forms has checked the labels yet. Alex doesn't read forms in siSwati: it asks you about those labels.

That is why Your details shows a note when Eswatini is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps.

## What's next

This release also adds [Zambia](/blog/alex-in-zambia), [Zimbabwe](/blog/alex-in-zimbabwe), [Malawi](/blog/alex-in-malawi), [Mauritius](/blog/alex-in-mauritius), [Lesotho](/blog/alex-in-lesotho), [South Sudan](/blog/alex-in-south-sudan), [Sudan](/blog/alex-in-sudan), [Liberia](/blog/alex-in-liberia), [Sierra Leone](/blog/alex-in-sierra-leone), [The Gambia](/blog/alex-in-the-gambia) and [Malta](/blog/alex-in-malta). Alex already works in [South Africa](/blog/alex-in-south-africa), [Botswana](/blog/alex-in-botswana) and [Mozambique](/blog/alex-in-mozambique), and more English-speaking countries are planned.

## In short

Alex now fills job forms in Eswatini with your name, email, cellphone number, address, region and the pay you want. Your postal address and current pay are asked. Your PIN, graded tax number, chiefdom and other personal answers stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in Eswatini, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
