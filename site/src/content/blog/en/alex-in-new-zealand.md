---
title: 'Alex now works for job applications in New Zealand'
description: 'Alex now fills New Zealand job forms, with your suburb, town and postcode in place. Your IRD number, iwi and ethnicity stay with you.'
date: 2026-12-27
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-new-zealand'
translatedFrom: null
draft: true
---

Alex could already write your CV and cover letter for a job in New Zealand, but the application form was still up to you. The forms there can be long. [One college's form](https://nelson.school.nz/wp-content/uploads/2022/05/Application-for-Employment-.pdf) asks for your title, any other names, your citizenship, your convictions, your health and three referees before it gets to your work history.

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in New Zealand

**Your details, with New Zealand as home.** In Settings, or during the first setup, you can pick New Zealand as your home country. Alex then asks your address the way it is written there: street, suburb, town or city, and postcode.

**Alex knows when a job is in New Zealand.** Alex works out a job's country from the posting's location, such as "Auckland", "Tauranga" or "Hamilton, Waikato", and from sites whose address ends in `.nz`. "Hamilton" or "Nelson" alone isn't enough, since Canada and England have them too. Neither is a posting for "Australia or New Zealand", because the two countries' forms ask different things.

**Suburb and town, each in its place.** New Zealand Post's layout is [street, suburb, then town or city with the postcode](https://www.nzpost.co.nz/business/shipping-in-nz/addressing-standards). "Suburb" gets your suburb, "Town/City" your town and "Postcode" your postcode. The region, such as Waikato or Otago, isn't part of an address there and isn't in Your details, so Alex asks you.

**Labels in Māori and English.** Some forms write their labels in te reo Māori and in English, such as "Īmēra / Email". Alex reads the English half when the other half is made only of words Alex knows to be Māori form words. Any other label with both is asked. Alex doesn't read forms written only in te reo Māori.

**The pay you want, not the pay you have.** "Salary expectations" gets the pay you want from Your details, when the form asks for it in the currency and period you saved. "Current salary" is always asked, and so is an hourly rate if you saved a yearly amount.

**Permission to work.** A plain question such as "Are you legally entitled to work in New Zealand?" is answered only from a permission you saved for New Zealand. One saved for Australia doesn't count. Alex asks you about residency or a visa, and leaves your citizenship to you.

**What else Alex fills in.** When you choose "Fill it for me", Alex fills your name, email, mobile and notice period. A home or work phone isn't filled with your mobile, and a referee's name, email or phone is never filled with yours. Next to every answer, the review shows where it came from.

**Your CV.** Exported CVs for a job in New Zealand use [A4 paper](https://en.wikipedia.org/wiki/ISO_216), unless you chose a paper size in Settings. [A careers guide from Taranaki](https://www.taranaki.co.nz/assets/Looking-for-Work-/Prepare-a-CV.pdf) says CVs there usually leave out a photo, your date of birth, your marital status and your passport number, and usually name two or three referees. Alex leaves those four out.

## What Alex leaves to you, and why

- **ID numbers and accounts:** your IRD number, your NHI number, your passport and driver licence numbers, your KiwiSaver details and your bank account number.
- **Your ethnicity, your iwi and any Māori descent.** Some forms ask, and some roles are for people with those ties. Whether and how to answer is yours alone.
- **Who you are:** your title, gender and pronouns, any previous names, your religion, politics, union membership, sexual orientation, and nationality or citizenship.
- **Your health and family:** a disability, a medical condition or an injury, your date of birth and age, your marital status, your children, and an emergency contact.
- **Your situation:** any convictions or charges, and questions about debts or bankruptcy.

The law is on your side here. The Human Rights Commission's [guide for employers and applicants](https://cdn.sanity.io/files/tvxlqs0f/dev/45135ff2f793aa677b99492c7a0df88cacfdc4d9.pdf) says you shouldn't be asked your age or your marital status. It also says that an employer may ask whether you are entitled to work in New Zealand, but not what country you come from. On convictions, the [Clean Slate law](https://www.privacy.org.nz/resources-and-learning/knowledge-base/view/330/) sets out what some people don't have to disclose, so read the question's small print before you answer. The rest of the list is Alex's own rule.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Alex is built never to keep government ID numbers, payment details or dates of birth. An IRD number is [eight or nine digits, written like 99-999-999](https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/new-zealand-tin.pdf). An employer needs it for your tax once you have the job, not to read your application.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Submit application"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes.

## Not yet checked by someone in New Zealand

We built this support from public sources, such as the Human Rights Commission's guide, New Zealand Post's address standards and the application forms of several schools and agencies. Each is listed in Alex's code with the date we read it. Nobody who lives in New Zealand and fills these forms has checked the labels yet, and nobody who speaks te reo Māori has checked the Māori words.

That is why Your details shows a note when New Zealand is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps.

## What's next

This release also adds [Australia](/blog/alex-in-australia), [the United Kingdom](/blog/alex-in-the-uk) and [Ireland](/blog/alex-in-ireland). Alex already works in [Canada](/blog/alex-in-canada) and [Singapore](/blog/alex-in-singapore), and more English-speaking countries are planned.

## In short

Alex now fills job forms in New Zealand with your name, email, mobile, the pay you want, and your address with its suburb, town and postcode. Your region and current pay are asked. Your IRD number, your ethnicity and iwi, your convictions and other personal answers stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in New Zealand, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
