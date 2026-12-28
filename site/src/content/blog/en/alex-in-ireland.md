---
title: 'Alex now works for job applications in Ireland'
description: 'Alex now fills Irish job forms, with your county and Eircode in place. Your PPS number and the answers about your background stay with you.'
date: 2026-12-27
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-ireland'
translatedFrom: null
draft: false
---

Alex could already write your CV and cover letter for a job in Ireland, but the application form itself was still up to you. Irish forms ask for an Eircode, a county that may be written "Dublin", "Co. Dublin" or "County Dublin", your PPS number, and sometimes which immigration stamp you hold. An assistant that treats them like American or British forms gets some of that wrong.

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Ireland

**Your details, with Ireland as home.** In Settings, or during the first setup, you can pick Ireland as your home country. Alex then asks your address the way it is written there: street, locality, town or city, county and Eircode.

**Alex knows when a job is in Ireland.** Alex works out a job's country from the posting's location, such as "Dublin 4", "Naas, Co. Kildare" or "Remote - Ireland", and from sites whose address ends in `.ie`. Shared names need more. "Dublin, OH" stays in the United States, and "Waterford" alone isn't enough. "Belfast" is in the United Kingdom, even when a posting says "Belfast, Ireland". When a posting names several countries, such as "London or Dublin", Alex doesn't guess.

**Your county, however the list writes it.** Alex finds yours in a list of plain names or of names with "Co." or "County" before them. "Meath" is never taken for "Westmeath". In a list of countries, Alex picks "Ireland" or "Republic of Ireland", and never "Northern Ireland".

**Your Eircode.** An [Eircode](https://en.wikipedia.org/wiki/Eircode) has seven characters and is unique to one address. Alex fills it from an address in Ireland. If the address you saved is in another country, Alex asks instead of typing that country's postcode.

**The pay you want, not the pay you have.** "Salary expectations" gets the pay you want from Your details, when the form asks for it in the currency and period you saved. "Current salary" is always asked, and so is an amount in thousands.

**Permission to work.** A plain question such as "Do you have the right to work in Ireland?" is answered only from a permission you saved for Ireland. One saved for the United Kingdom or for an EU country doesn't count. Which stamp you hold, the Critical Skills Employment Permit and the Common Travel Area are asked, so you choose the answer.

**What else Alex fills in.** When you choose "Fill it for me", Alex fills your name, email and first phone number. A second phone number and a landline are asked. A referee's name, email or phone is never filled with yours. Next to every answer, the review shows where it came from.

**Your CV.** Exported CVs for a job in Ireland use [A4 paper](https://en.wikipedia.org/wiki/ISO_216), unless you chose a paper size in Settings. Alex adds no photo, date of birth or marital status.

## What Alex leaves to you, and why

- **ID numbers and accounts:** your PPS number, your passport and driver numbers, your immigration card (IRP) and employment permit numbers, and your IBAN.
- **Who you are:** your title, gender and pronouns, your ethnic group, membership of the Traveller community, religion, politics, union membership, sexual orientation, and nationality or citizenship. That includes "Are you an EEA National?".
- **Your health and family:** a disability, a health condition, the accommodations you may need, your date of birth and age, your civil status, and your family status.
- **Your past:** previous names, convictions, Garda investigations and bankruptcy.

The law is on your side here. The [Employment Equality Act](https://www.irishstatutebook.ie/eli/1998/act/21/section/6/enacted/en/html) names nine grounds an employer may not discriminate on: gender, marital status, family status, sexual orientation, religion, age, disability, race, and membership of the Traveller community. The rest of the list is Alex's own rule.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Alex is built never to keep government ID numbers, payment details or dates of birth. That holds even when a form marks the PPS number as mandatory: you type it into the form yourself, if you decide to. The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Submit application"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes.

## Not yet checked by someone in Ireland

We built this support from public sources, such as the law and the application forms of the health service and a county council. Each source is listed in Alex's code with the date we read it. Some pages couldn't be read by our tools, among them those of Citizens Information. Nobody who lives in Ireland and fills these forms has checked the labels yet. Alex reads forms in English only, not in Irish.

That is why Your details shows a note when Ireland is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps.

## What's next

This release also adds [the United Kingdom](/blog/alex-in-the-uk), [Australia](/blog/alex-in-australia) and [New Zealand](/blog/alex-in-new-zealand). Alex already works in [Canada](/blog/alex-in-canada) and [Singapore](/blog/alex-in-singapore), and more English-speaking countries are planned.

## In short

Alex now fills job forms in Ireland with your name, email, phone, the pay you want, and your address with its county and Eircode. Your current pay, your stamp and your permit are asked. Your PPS number, your bank details and the questions about your background stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in Ireland, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
