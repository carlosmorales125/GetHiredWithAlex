---
title: 'Alex now works for job applications in the Philippines'
description: 'Alex now fills Philippine job forms, barangay and province included. Your SSS, PhilHealth and Pag-IBIG numbers stay with you.'
date: 2026-12-28
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-the-philippines'
translatedFrom: null
draft: false
---

Alex could already write your resume and cover letter for a job in the Philippines, but the application form was still up to you. The forms there can be long. [The civil service's Personal Data Sheet](https://generaltrias.gov.ph/storage/pdf_files/CS%20Form%20No.%20212%20Personal%20Data%20Sheet.pdf) asks for your height, weight, blood type, two addresses and a row of government numbers before it gets to your work.

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in the Philippines

**Your details, with the Philippines as home.** In Settings, or during the first setup, you can pick the Philippines as your home country. Alex then asks your address the way it is written there: street, barangay or area, city or municipality, province and ZIP code.

**Alex knows when a job is in the Philippines.** Alex works out a job's country from the posting's location, such as "Manila", "Makati, Metro Manila" or "Santa Rosa, Laguna", and from sites whose address ends in `.ph`. "San Jose" or "Aurora" alone isn't enough, because the United States has them too, and "Manila, Arkansas" stays in Arkansas. Neither is a posting for "Manila or Singapore".

**Barangay, city and province, each in its place.** "Barangay" gets the area you saved, "City/Municipality" your city, "Province" your province and "ZIP Code" your ZIP code. When you live in the capital, a list may say "Metro Manila" or "NCR", and Alex finds either. The house or lot number apart, the subdivision, and the region above the province are asked.

**Present and permanent address.** "Present Address" gets the address where you live. "Permanent Address" fills only from the one you marked in Your details as the address on your ID card. Without it, Alex asks you, and never repeats your present address. A "Provincial Address" is always asked.

**Your name, part by part.** "Middle Name" gets the middle name you saved, and "Name (Last, First, Middle)" gets all three in that order. "Name Extension", for Jr. or Sr., is asked.

**The pay you want, by the month.** "Expected monthly salary (PHP)" gets the pay you want from Your details, when you saved it in pesos and by the month. "Expected salary" alone doesn't say whether it means a month or a year, so Alex asks. Gross pay, basic pay, amounts in thousands and your current salary are always asked.

**Permission to work.** A plain question such as "Are you legally authorized to work in the Philippines?" is answered only from a permission you saved for the Philippines. One saved for another country doesn't count.

**What else Alex fills in.** When you choose "Fill it for me", Alex fills your name, email, cellphone number and notice period. A landline and a Viber number are asked, and so are your PRC license and civil service eligibility. A referee's name, email or phone is never filled with yours. Next to every answer, the review shows where it came from.

**Your resume.** Exported resumes for a job in the Philippines use US Letter paper, unless you chose a paper size in Settings. The job site [Kalibrr](https://www.kalibrr.com/blog/some-horrible-examples-of-filipino-resumes) says height, weight and religion are common on resumes there but unnecessary. Alex adds none of them.

## What Alex leaves to you, and why

- **ID numbers and accounts:** your SSS, GSIS, PhilHealth and Pag-IBIG numbers, your TIN, your national ID, passport and driver's license numbers, your community tax certificate, and your bank or GCash account.
- **Who you are:** your title, sex and gender, citizenship, religion, politics, union membership, and whether you belong to an indigenous group.
- **Your health and family:** your height, weight and blood type, a disability, your vaccinations, your date of birth and age, your civil status, whether you are a solo parent, and your parents, spouse and children.
- **Your situation:** any criminal or administrative case, your NBI clearance, and debts.

The law is on your side when it comes to your age. [Republic Act 10911](https://lawphil.net/statutes/repacts/ra2016/ra_10911_2016.html) says in section 5 that an employer may not require you to declare your age or birth date during the application. Many forms ask anyway, so whether to answer is yours to decide. The rest of the list is Alex's own rule.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Alex is built never to keep government ID numbers, payment details or dates of birth. An employer needs your SSS, PhilHealth and Pag-IBIG numbers once you are hired, not to read your application. The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Submit application"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes.

## Not yet checked by someone in the Philippines

We built this support from public sources, such as the laws, the national postal address format, and the application forms of the civil service and two government agencies. Each is listed in Alex's code with the date we read it. Nobody who lives in the Philippines and fills these forms has checked the labels yet. Alex reads forms in English only, not in Filipino, Cebuano or the country's other languages.

That is why Your details shows a note when the Philippines is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps.

## What's next

This release also adds [South Africa](/blog/alex-in-south-africa), [Namibia](/blog/alex-in-namibia), [Botswana](/blog/alex-in-botswana), [Nigeria](/blog/alex-in-nigeria), [Ghana](/blog/alex-in-ghana), [Kenya](/blog/alex-in-kenya), [Uganda](/blog/alex-in-uganda) and [Tanzania](/blog/alex-in-tanzania). Alex already works in [Singapore](/blog/alex-in-singapore) and [Vietnam](/blog/alex-in-vietnam), and more English-speaking countries are planned.

## In short

Alex now fills job forms in the Philippines with your name, email, cellphone number, your address from barangay to province, and the monthly pay you want in pesos. Your subdivision, your region and your current pay are asked. Your government numbers, your age, your civil status and other personal answers stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in the Philippines, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
