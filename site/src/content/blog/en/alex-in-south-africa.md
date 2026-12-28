---
title: 'Alex now works for job applications in South Africa'
description: 'Alex fills South African job forms, province and suburb included. Your ID number, race and any pending cases stay with you.'
date: 2026-12-28
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-south-africa'
translatedFrom: null
draft: false
---

Alex could already write your CV and cover letter for a job in South Africa, but the application form was still up to you. The forms there ask a lot. [The public service's form, the Z83](https://www.education.gov.za/portals/0/vacancies/z83.pdf), wants your identity number, your race, whether you have a disability, your citizenship, and any convictions, pending cases and dismissals.

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in South Africa

**Your details, with South Africa as home.** In Settings, or during the first setup, you can pick South Africa as your home country. Alex then asks for your address the way it is written there: street, suburb, city or town, province and postal code.

**Alex knows when a job is in South Africa.** Alex works out a job's country from the posting's location, such as "Cape Town", "Sandton, Gauteng" or "Newcastle, KZN", and from sites whose address ends in `.za`. "East London", "Kimberley" or "George" alone isn't enough, since other countries have places with those names. Neither is a posting for "Johannesburg or Nairobi", because the two countries' forms ask different things.

**Suburb, town and province, each in its place.** "Suburb" gets your suburb, "City/Town" your city or town, and "Province" your province, also from a list that says "KZN" or "Kwazulu Natal". If you saved a unit, it goes before the street when the form has no field for it. A "Postal address" is often a P.O. box or a private bag, so Alex asks you for it.

**Surname and full names.** Many forms ask for "Surname" and "Full names" side by side. Alex then puts all your given names in the second field, without repeating the surname.

**The pay you want, for the period the form names.** "Expected annual salary (R)" gets the pay you want from Your details when you saved it in rand and per year. Pay is quoted by the month and by the year in South Africa, so when a form names no period, Alex asks. Alex also asks about cost to company, gross or net pay, and what you earn now.

**Permission to work.** A plain question such as "Do you have the right to work in South Africa?" is answered only from a permission you saved for South Africa. Questions about a permit, permanent residence or the SADC region are asked.

**What else Alex fills in.** When you choose "Fill it for me", Alex fills your name, email, cellphone number and notice period. A number for office hours isn't filled with your cellphone, and a referee's details are never filled with yours. Your driver's licence code, such as EB, is asked. Next to every answer, the review shows where it came from.

**Your CV.** Exported CVs for a job in South Africa use A4 paper, unless you chose a paper size in Settings. Advice differs on what to put in one. [The government's page on CVs](https://www.gov.za/issues/compiling-curriculum-vitae) lists your date of birth and identity number, while [Expatica's guide](https://www.expatica.com/za/working/finding-a-job/cv-interview-tips-south-africa-1106423/) says to leave out your age, ID number, marital status and photo unless asked. Alex leaves them out, and the review tells you so you can add your date of birth yourself.

## What Alex leaves to you, and why

- **ID numbers and accounts:** your identity, passport, driver's licence, tax, UIF and permit numbers, your medical aid and pension numbers, and your bank details.
- **Your race and the employment equity questions.** Employers report on employment equity, so many forms ask. How to describe yourself is yours alone.
- **Who you are:** your title, gender, home language, tribe or clan, religion, politics, nationality or citizenship, and sexual orientation.
- **Your health and family:** a disability, a medical condition, HIV status, your date of birth and age, your marital status, your children, and your next of kin.
- **Your situation:** convictions, pending criminal or disciplinary cases, dismissals, and questions about insolvency or debt.

The law gives you some protection. [Section 6 of the Employment Equity Act](https://www.acts.co.za/employment-equity-act/6__prohibition_of_unfair_discrimination.php) forbids unfair discrimination in employment on grounds such as race, gender, pregnancy, family responsibility, disability, religion, HIV status and language. [Section 26 of the Protection of Personal Information Act](https://popia.co.za/section-26-prohibition-on-processing-of-special-personal-information/) treats race, health, religion, politics and criminal behavior as special information, which may be used only in certain cases. The rest of the list is Alex's own rule.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Alex is built never to keep government ID numbers, payment details or dates of birth. A South African identity number [begins with your date of birth and also holds your gender](https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/south-africa-tin.pdf), so it tells more than it seems to.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Submit application"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes.

## Not yet checked by someone in South Africa

We built this support from public sources, such as the Z83, the forms of several municipalities and companies, and the questions of a few online application forms. We read them in English: Alex doesn't read forms written only in another of South Africa's official languages. Each is listed in Alex's code with the date we read it. Nobody who lives in South Africa and fills these forms has checked the labels yet.

That is why Your details shows a note when South Africa is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps.

## What's next

This release also adds [Namibia](/blog/alex-in-namibia), [Botswana](/blog/alex-in-botswana), [Nigeria](/blog/alex-in-nigeria), [Ghana](/blog/alex-in-ghana), [the Philippines](/blog/alex-in-the-philippines), [Kenya](/blog/alex-in-kenya), [Uganda](/blog/alex-in-uganda) and [Tanzania](/blog/alex-in-tanzania). Alex already works in [the United Kingdom](/blog/alex-in-the-uk), [Australia](/blog/alex-in-australia) and [New Zealand](/blog/alex-in-new-zealand), and more English-speaking countries are planned.

## In short

Alex now fills job forms in South Africa with your names, email, cellphone number, the pay you want, and your address with its suburb, province and postal code. Your postal address, cost to company and current pay are asked. Your ID number, race, health and any pending cases stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in South Africa, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
