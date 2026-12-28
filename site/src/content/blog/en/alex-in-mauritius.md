---
title: 'Alex now works for job applications in Mauritius'
description: 'Alex now fills job forms in Mauritius with your town, postcode and pay in rupees. Your NIC number and personal answers stay with you.'
date: 2026-12-28
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-mauritius'
translatedFrom: null
draft: false
---

Alex could already write your CV and cover letter for a job in Mauritius, but the application form was still up to you. The [Bank of Mauritius' job application form](https://www.bom.mu/pdf/Vacancies/af.pdf) shows how much that can be. It asks for your title, maiden name, marital status, date of birth, National Identity Card number and nationality. Later it asks about investigations, court cases and your debts.

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Mauritius

**Your details, with Mauritius as home.** In Settings, or during the first setup, you can pick Mauritius as your home country. Alex then asks for your street, your locality, your town or village and your postcode. The five digits [go after the town](https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/musEn.pdf), so your documents write "Curepipe 74101".

**Alex knows when a job is in Mauritius.** Alex works out a job's country from the posting's location, such as "Port Louis", "Curepipe" or "Ebene Cybercity", and from sites whose address ends in `.mu`. "Phoenix", "Moka" or "Rose Hill" alone isn't enough, since those names mean other things elsewhere. "Port-Louis" with a hyphen isn't either: that may be the town in Brittany or in Guadeloupe.

**Town or village, whichever you live in.** "Town/Village" gets the place from your address. Your district and postal region aren't in Your details, so Alex asks you. "Residential address" gets your street, while "Address for correspondence" and "Postal address" are asked.

**The pay you want, not the pay you have.** "Expected monthly salary (Rs)" gets the pay you want from Your details, when you saved it by the month and in Mauritian rupees. Indian or Seychelles rupees are never mixed up with them. The Bank of Mauritius only writes "Salary Expected : Rs", with no month or year, so Alex asks you. Gross, net and basic pay are asked too, and so is your current salary.

**Three phone numbers, only one of them in Your details.** Forms there may ask for an office, a home and a mobile number. "Mobile" gets the phone in Your details. "Home" and "Office" are asked.

**Permission to work.** A plain question such as "Are you legally authorized to work in Mauritius?" is answered only from a permission you saved for Mauritius. One saved for South Africa doesn't count, and a question about the Indian Ocean region is always asked.

**What else Alex fills in.** When you choose "Fill it for me", Alex fills your name, email and notice period. A referee's name or phone is never filled with yours. Next to every answer, the review shows where it came from.

**Your CV.** Exported CVs for a job in Mauritius use A4 paper, unless you chose a paper size in Settings. We found no reputable source on whether employers there expect a photo or a date of birth, so Alex leaves both out.

## What Alex leaves to you, and why

- **ID numbers and accounts:** your National Identity Card (NIC) number, your tax account number (TAN), your passport or naturalisation certificate number, your driving licence number and your bank account.
- **Who you are:** your title, gender, maiden name and other names, your ethnic origin, community, caste or creed, your religion, politics, nationality or citizenship, and your date of birth.
- **Your health and family:** a disability, your health, your marital status, your parents and children, and your next of kin.
- **Your situation:** investigations, prosecutions and convictions, a certificate of character, financial commitments, debts and your credit record.

One of these can surprise you. The two job forms we read ask for "Surname" and "Other Name" or "Other Names", and mean your given names by the second. Elsewhere the same words ask for a former name, so Alex leaves "Other names" to you. "First name" is filled as usual.

The law treats much of this as sensitive. The [Data Protection Act of 2017](https://afrinic.net/assets/pdf/misc/DPA_2017_updated.pdf) gives special protection to ethnic origin, political opinion, beliefs, health, sexual orientation and offences. The Equal Opportunities Act protects, among others, age, caste, colour, creed, marital status and place of origin, as the [University of Mauritius' policy](https://uom.ac.mu/images/FILES/UoMEqualOpportunityPolicy.pdf) sums up. A form may still ask some of these questions. The rest of the list is Alex's own rule.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Alex is built never to keep government ID numbers, payment details or dates of birth. The NIC number holds two of these at once, because your date of birth is part of it.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Submit application"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes. Some public employers in Mauritius offer their form only as a PDF to print, and Alex doesn't fill those. Your CV and cover letter are ready for them all the same.

## Not yet checked by someone in Mauritius

We built this support from public sources, such as the forms of the Bank of Mauritius and the [University of Mauritius](https://uom.ac.mu/images/FILES/vacancy/app_form.pdf), and the Revenue Authority's careers site. Each is listed in Alex's code with the date we read it. All of them are public bodies, and all their forms are in English. We found no private company's form and none in French, so French labels there are less well tested. Nobody who lives in Mauritius and fills these forms has checked the labels yet. Alex doesn't read forms in Creole, and asks you about any label it can't read.

That is why Your details shows a note when Mauritius is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps.

## What's next

This release also adds [Zambia](/blog/alex-in-zambia), [Zimbabwe](/blog/alex-in-zimbabwe), [Malawi](/blog/alex-in-malawi), [Lesotho](/blog/alex-in-lesotho), [Eswatini](/blog/alex-in-eswatini), [South Sudan](/blog/alex-in-south-sudan), [Sudan](/blog/alex-in-sudan), [Liberia](/blog/alex-in-liberia), [Sierra Leone](/blog/alex-in-sierra-leone), [The Gambia](/blog/alex-in-the-gambia) and [Malta](/blog/alex-in-malta). Alex already works in [Madagascar](/blog/alex-in-madagascar), [Seychelles](/blog/alex-in-seychelles) and [South Africa](/blog/alex-in-south-africa), and more English-speaking countries are planned.

## In short

Alex now fills job forms in Mauritius with your name, email, mobile, address, town, postcode and the pay you want in rupees. Your home phone, your district and pay with no month or year are asked. Your NIC number, marital status, any investigation and other personal answers stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in Mauritius, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
