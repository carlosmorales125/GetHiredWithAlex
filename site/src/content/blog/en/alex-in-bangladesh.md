---
title: 'Alex now works for job applications in Bangladesh'
description: 'Alex now fills Bangladeshi job forms in English or Bengali, with your present and permanent addresses. Your NID, home district and religion stay with you.'
date: 2026-12-19
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-bangladesh'
translatedFrom: null
draft: false
---

Alex could already write your resume and cover letter in Bengali, but filling in a Bangladeshi application form was another matter. Forms there often ask for two addresses: where you live now, and your permanent address. And many, especially for government posts, ask things a US form never does: your NID number, your father's and mother's names, your home district, and whether you claim a quota.

This release changes that. Alex now knows how Bangladeshi job forms are put together, fills in what it can from your details, and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Bangladesh

**Your details, with Bangladesh as home.** In Settings, or during the first setup, you can pick Bangladesh as your home country. Alex then checks phone numbers and tells you when a number doesn't look like a Bangladeshi one.

**Your present address and your permanent address.** Forms often ask for both. The [instructions for BPSC's 45th BCS application](https://bpsc.teletalk.com.bd/bcs45/doc/instructions.pdf), for example, take your home district from your permanent address. With Bangladesh as your home country, Your details has a second form, "Address on your ID card", for your permanent address when it differs from where you live. If they are the same, you check "This is the address on my ID card" on your home address instead.

**Alex knows when a job is in Bangladesh.** When you add a job, Alex works out its country from the posting's location, such as "Dhaka" or "Chattogram", and from the site and the form's language.

**Form labels in English and Bengali.** Alex recognizes the fields of a Bangladeshi form in English and in Bengali, such as "Present Address" or "স্থায়ী ঠিকানা" (permanent address).

**What Alex fills in.** When you choose "Fill it for me", Alex fills the fields it has a clear answer for in Your details: your name, email, mobile number, and your present address with its city and post code. A field that asks for your permanent address, or your address as per NID, gets the address you marked as the one on your ID card, never your present address. If you haven't saved one, Alex asks you. Next to every answer, the review shows where it came from.

**Your resume, for a Bangladeshi job.** Exported resumes for a job in Bangladesh use [A4 paper, as in most countries outside North America](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), unless you chose a paper size in Settings. Many sample CVs in Bangladesh carry personal details: [Daffodil International University's CV format](https://jobutsob.daffodilvarsity.edu.bd/frontend/cv/cv_format.pdf), for example, has lines for your father's and mother's names and your nationality. We couldn't find a reputable source on what employers expect about a photo or a date of birth, so the review doesn't add a note for Bangladesh. Alex never keeps your date of birth and leaves it out; if you want a photo or your date of birth on your resume, add them yourself.

## What Alex leaves to you, and why

Some questions on Bangladeshi forms are about who you are, not what you can do. Alex doesn't answer them for you:

- **ID numbers:** your NID number, your birth registration number, your e-TIN (or older TIN), and your passport and driving licence numbers. [According to the UK Home Office](https://www.gov.uk/government/publications/bangladesh-country-policy-and-information-notes/country-information-note-documentation-bangladesh-november-2024-accessible), an NID number can be 10, 13 or 17 digits long, and the [smart card issued since 2016](https://en.wikipedia.org/wiki/Bangladeshi_national_identity_card) holds your name, both parents' names, your date of birth, a photo and your fingerprints. Every birth registered online gets a [17-digit Birth Registration Number](https://crvs.unescap.org/sites/default/files/resources/Bangladesh%20CRVS%20Country%20Profile_December%202017.pdf), and the [12-digit e-TIN replaced the 10-digit TIN in 2014](https://www.thedailystar.net/node/1122130).
- **Family:** your father's and mother's names (BPSC asks for them as written on your NID), and your spouse's or guardian's name.
- **Home district and quotas:** your home district and any quota you claim, such as being the child or grandchild of a freedom fighter. Since [the Appellate Division's ruling of July 2024](https://en.wikipedia.org/wiki/2024_Bangladesh_quota_reform_case), 93% of government jobs go on merit, 5% to freedom fighters' children, 1% to ethnic minorities, and 1% to disabled and third-gender candidates.
- **Who you are:** your religion, gender, marital status, nationality and any disability.
- **Your body and birth:** your blood group, height, weight and health, your date of birth, your age, your place of birth, and the passport-size photo many forms ask for.

Bangladesh's [Personal Data Protection Ordinance 2025](https://www.thedailystar.net/tech-startup/news/bangladeshs-personal-data-protection-ordinance-2025-key-takeaways-4015401), approved by the cabinet in October 2025, counts biometrics, religion, caste, political affiliation, trade union membership, sexual orientation, health, legal affairs and geo-location as sensitive data, which needs your explicit consent.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the field's own label from the form, such as NID Number or Home District. You type those answers yourself, in the browser window, before you click the send button.

Why not just save them once and fill them every time? Because they are exactly the details you would least want leaked, and the ones that are easiest to get wrong without you noticing:

- **ID numbers and dates of birth are never stored.** Alex has never kept government ID numbers or dates of birth, and that hasn't changed for Bangladesh. What Alex never keeps can't leak from Alex's data, and Alex never fills them in for you.
- **Answers to sensitive questions are never stored either.** When Alex recognizes a question as asking for your father's name, your home district, your religion or another of these, it never saves your answer and never asks an AI model to draft one.
- **US equal-opportunity answers stay on US forms.** If you saved answers to US voluntary self-identification questions, Alex uses them only on forms for jobs it places in the United States. A Bangladeshi form's gender question is always yours to answer.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders such as `{{phone.primary}}` instead of your contact details and addresses, and Alex puts the real values in on your computer. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

Nothing about this release changes the most important rule: **Alex never submits an application.** Alex stops before the final button (such as "Submit"), shows you what it filled in and where each answer came from, and lists what you still need to fill in yourself. You check everything in the browser window and click the button when you are ready.

The browser agent is also optional. If you would rather fill Bangladeshi forms by hand, Alex still writes your tailored resume and cover letter, and you send them yourself.

## Not yet checked by someone in Bangladesh

We built Bangladesh's support from public sources: a UK Home Office report on Bangladeshi documents, news reports on the e-TIN and the data protection ordinance, BPSC's application instructions, the quota ruling, and sample CV formats. Each source is listed in Alex's code with the date we looked it up. Some pages couldn't be read automatically, including the Election Commission's NID site and the application forms on Bdjobs and Chakri, which need an account. The English and Bengali labels haven't been checked yet by someone who lives in Bangladesh and fills these forms.

That is why Your details shows a note when Bangladesh is your home country: "These details for Bangladesh haven't been checked by someone who lives there yet." Next to it is a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing.

If you live in Bangladesh and something looks wrong, such as a field Alex doesn't recognize, a label it misreads, or a question it should have left to you, please tell us. A one-line email with the field's label helps.

## What's next

Bangladesh is the ninth country Alex supports, after the United States, India, Japan, Brazil, Egypt, Indonesia, Vietnam and Pakistan. Each new country comes as its own release, researched from its own sources and announced here on the blog. More countries will follow.

## In short

Alex now fills Bangladeshi job application forms with your name, email, mobile number, your present address with its city and post code, and your permanent address from the address you marked, in English or Bengali. It leaves your NID and other ID numbers, your parents' and spouse's names, home district, quota claims, religion, gender, marital status, nationality, disability, health, your photo, and your date and place of birth for you to fill in yourself, and never keeps your ID numbers or date of birth. It still never clicks the send button.

[Download Alex](/download) to try it on your next application in Bangladesh, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
