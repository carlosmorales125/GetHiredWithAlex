---
title: 'Alex now works for job applications in Australia'
description: 'Alex now fills Australian job forms, with your suburb, state and postcode in place. Your TFN, super fund and background questions stay with you.'
date: 2026-12-27
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-australia'
translatedFrom: null
draft: false
---

Alex could already write your resume and cover letter for a job in Australia, but the application form itself was still up to you. Australian forms look a little like American ones, and that is the trap. "Suburb" isn't the same as "City", "WA" isn't Washington, and "What are your working rights?" needs more than a yes or no.

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Australia

**Your details, with Australia as home.** In Settings, or during the first setup, you can pick Australia as your home country. Alex then asks your address the way it is written there: street, city or suburb, state or territory, and postcode. Type your suburb where Alex asks for the city, such as Newtown or Fitzroy, because that is what most forms want.

**Alex knows when a job is in Australia.** Alex works out a job's country from the posting's location, such as "Sydney", "Geelong" or "Parramatta NSW", and from sites whose address ends in `.au`. Many names are shared, so Alex looks at what stands beside them. "Perth, WA" is in Australia, "Vancouver, WA" stays in the United States, and "Newcastle" alone isn't enough, since England has a large one too. When a posting names several countries, such as "Sydney or London", Alex doesn't guess.

**Suburb, state and postcode, each in its place.** Australia Post wants [the suburb, state and postcode on the last line of an address](https://auspost.com.au/sending/guidelines/addressing-guidelines), and forms follow it. "Suburb" gets the suburb you saved. If you saved a big city such as Sydney with a postcode outside its center, Alex asks for the suburb instead of guessing. "State" gets "NSW" or "New South Wales", whichever the form's list offers.

**The pay you want, not the pay you have.** "Salary expectations" gets the pay you want from Your details, when the form asks for it in the currency and period you saved. "Current salary" is always asked. A day rate and any amount "including super" or "plus super" are asked too, because the figure you saved doesn't say which one it is. An hourly rate is filled only if you saved one.

**Permission to work.** A plain question such as "Are you legally entitled to work in Australia?" is answered only from a permission you saved for Australia. One saved for New Zealand doesn't count. Lists of citizenship, residency and visa types ("Which best describes your working rights?") are asked, so you choose the answer.

**What else Alex fills in.** When you choose "Fill it for me", Alex fills your name, email, mobile and notice period. A referee's name, email or phone is never filled with yours. Next to every answer, the review shows where it came from.

**Your resume.** Exported resumes for a job in Australia use [A4 paper](https://en.wikipedia.org/wiki/ISO_216), unless you chose a paper size in Settings. The University of Sydney tells its students [one to three pages suit most industries](https://www.sydney.edu.au/careers/students/applying-for-jobs/how-to-write-a-resume.html), with two or three referees at the end, and that a date of birth, photo or nationality isn't needed. Alex leaves those three out.

## What Alex leaves to you, and why

- **ID numbers and accounts:** your tax file number (TFN), Medicare number and Centrelink reference number, your passport and driver licence numbers, your Working with Children Check number, your super fund and member number, and your BSB and account number.
- **Who you are:** your title, gender and pronouns, your cultural background, religion, politics, union membership, sexual orientation, and nationality or citizenship.
- **Whether you are Aboriginal or Torres Strait Islander.** Many employers ask, some to fill roles set aside for Aboriginal and Torres Strait Islander people. Whether and how to answer is yours alone.
- **Your health and family:** a disability, a medical condition or an injury, the adjustments you may need, your date of birth and age, your marital status, your carer's responsibilities, and an emergency contact.
- **Your situation:** any criminal record, and questions about debts or bankruptcy.

The law is on your side here. The [Fair Work Act covers people applying for a job](https://www.alrc.gov.au/publication/family-violence-and-commonwealth-laws-improving-legal-frameworks-alrc-report-117/16-fair-work-act-2009-cth/general-protections-2/), not only employees. It forbids adverse action because of race, sex, age, disability, marital status, family or carer's responsibilities, pregnancy, religion, political opinion and more. The Privacy Act treats [racial or ethnic origin, beliefs, union membership, criminal record and health information as sensitive](https://www.alrc.gov.au/publication/for-your-information-australian-privacy-law-and-practice-alrc-report-108/22-sensitive-information/background-6/). The rest of the list is Alex's own rule.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Alex is built never to keep government ID numbers, payment details or dates of birth. A TFN is [eight or nine digits, usually written in threes](https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/australia-tin.pdf), and by law nobody can force you to give it to them. An employer needs it for your tax once you have the job, not to read your application.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Submit application"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes.

## Not yet checked by someone in Australia

We built this support from public sources, such as Australia Post's guidelines, law reform reports and the questions on employers' own online forms. Each source is listed in Alex's code with the date we read it. Several government sites couldn't be read by our tools, so we relied on other sources for them. Nobody who lives in Australia and fills these forms has checked the labels yet.

That is why Your details shows a note when Australia is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps.

## What's next

This release also adds [New Zealand](/blog/alex-in-new-zealand), [the United Kingdom](/blog/alex-in-the-uk) and [Ireland](/blog/alex-in-ireland). Alex already works in [Canada](/blog/alex-in-canada) and [Singapore](/blog/alex-in-singapore), and more English-speaking countries are planned.

## In short

Alex now fills job forms in Australia with your name, email, mobile, the pay you want, and your address with its suburb, state and postcode. Your current pay and the details of your working rights are asked. Your TFN, super and bank details, your background and other personal answers stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in Australia, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
