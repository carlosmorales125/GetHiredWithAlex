---
title: 'Alex now works for job applications in Ghana'
description: 'Alex now fills Ghanaian job forms, digital address and region included. Your Ghana Card, SSNIT number and hometown stay with you.'
date: 2026-12-27
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-ghana'
translatedFrom: null
draft: true
---

Alex could already write your CV and cover letter for a job in Ghana, but the application form was still up to you. Some of those forms are long. [One university's form](https://www.ug.edu.gh/hrodd/sites/hrodd/files/2024-11/fillable%201%20appl%20JS%20and%20SS.pdf) wants personal details such as your hometown and family before it gets to your work.

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Ghana

**Your details, with Ghana as home.** In Settings, or during the first setup, you can pick Ghana as your home country. Alex then asks your address the way it is written there: street, area, town or city, postcode or digital address, and region.

**Alex knows when a job is in Ghana.** Alex works out a job's country from the posting's location, such as "Accra", "Kumasi, Ashanti" or "Ho, Volta Region", and from sites whose address ends in `.gh`. "Savannah" or "Central Region" alone isn't enough, because other countries have them too. Neither is a posting for "Lagos or Accra", since Nigerian and Ghanaian forms ask different things.

**Your digital address.** Ghana's addresses have [a postcode such as GA-183 and a longer digital address such as GA-183-8164](https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/ghaEn.pdf). Save the long one in Your details, and Alex puts it in "Digital address" or "Ghana Post GPS". If you saved only the short one, Alex asks you for the rest.

**One of sixteen regions, by its whole name.** "Region" gets your region, whether the list says "Ashanti" or "Ashanti Region". "Bono" is never taken for "Bono East", nor "Western" for "Western North". The district isn't in Your details, so Alex asks you.

**A postal or permanent address is asked.** A postal address is often a P.O. box, and a permanent one may be in your hometown. Alex doesn't fill either with the address where you live.

**The pay you want, by the month.** "Expected monthly salary (GH₵)" gets the pay you want from Your details, when you saved it in cedis and by the month. "Expected salary" alone doesn't say whether it means a month or a year, so Alex asks. Net pay, gross pay, amounts in thousands and your present salary are always asked.

**Permission to work.** A plain question such as "Do you have the legal right to work in Ghana?" is answered only from a permission you saved for Ghana. One saved for another country doesn't count, and neither does a question about the whole of ECOWAS.

**What else Alex fills in.** When you choose "Fill it for me", Alex fills your name, email, phone and notice period. "First Names" gets all your first names. "Other names" is left to you, since some forms mean your middle names and others mean names you used before. A guarantor's or referee's name, address or phone is never filled with yours. Your national service is asked. Next to every answer, the review shows where it came from.

**Your CV.** Exported CVs for a job in Ghana use [A4 paper](https://en.wikipedia.org/wiki/ISO_216), unless you chose a paper size in Settings. [One commercial guide](https://africarrieres.com/ghana/en/guide/pratique/writing-cv) says that CVs there often have a photo and a date of birth. Alex adds neither. The review reminds you, so you can decide.

## What Alex leaves to you, and why

- **ID numbers and accounts:** your Ghana Card number, SSNIT number and tax number, your passport, driver's license, voter's ID and health insurance numbers, and your bank or mobile money account.
- **Where you come from:** your hometown, region of origin and traditional area, your tribe or clan, and your native language.
- **Who you are:** your title, gender, nationality, religion, politics, union membership and any former names.
- **Your health and family:** a disability or illness, your blood group, your date of birth and age, your marital status, your parents, spouse and children, and your next of kin.
- **Your situation:** any convictions, arrests or pending cases, and debts.

The law is on your side for much of this. The [Labour Act of 2003](https://gipc.gov.gh/wp-content/uploads/2024/07/LABOUR-ACT-2003-Act-651.pdf) says in section 14 that an employer may not discriminate on grounds such as gender, race, ethnic origin, religion, social or economic status, disability or politics. The rest of the list is Alex's own rule.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Alex is built never to keep government ID numbers, payment details or dates of birth. Since April 2021 the Ghana Card number is also [your tax number](https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/ghana-tin.pdf), one more reason to type it only where you choose to. The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Submit application"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes.

## Not yet checked by someone in Ghana

We built this support from public sources, such as the Labour Act, the national postal address format, and the application forms of two universities, a government program and an embassy. Each is listed in Alex's code with the date we read it. We found no online form of a private employer that our tools could read, so expect more surprises there. Nobody who lives in Ghana and fills these forms has checked the labels yet. Alex reads forms in English only, not in Twi, Ewe or Ghana's other languages.

That is why Your details shows a note when Ghana is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps.

## What's next

This release also adds [South Africa](/blog/alex-in-south-africa), [Namibia](/blog/alex-in-namibia), [Botswana](/blog/alex-in-botswana), [Nigeria](/blog/alex-in-nigeria), [the Philippines](/blog/alex-in-the-philippines), [Kenya](/blog/alex-in-kenya), [Uganda](/blog/alex-in-uganda) and [Tanzania](/blog/alex-in-tanzania). Alex already works in [Ivory Coast](/blog/alex-in-ivory-coast) and [Togo](/blog/alex-in-togo), and more English-speaking countries are planned.

## In short

Alex now fills job forms in Ghana with your name, email, phone, your address with its region and digital address, and the monthly pay you want in cedis. Your district, national service and present salary are asked. Your Ghana Card, your SSNIT number, your hometown and other personal answers stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in Ghana, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
