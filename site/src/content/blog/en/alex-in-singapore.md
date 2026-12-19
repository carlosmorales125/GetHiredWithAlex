---
title: 'Alex now works for job applications in Singapore'
description: 'Alex now fills Singapore job forms, with your address as block, street, unit and postal code. Your NRIC, race and religion stay with you.'
date: 2026-12-19
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-singapore'
translatedFrom: null
draft: false
---

Alex could already write your resume and cover letter for a job in Singapore, but filling in a Singapore application form was another matter. The forms are mostly in English, yet they don't look like US ones. The address comes in parts: block or house number, street name, unit number and a six-digit postal code. And many forms still ask for your NRIC number, your race, your religion and your date of birth. The [Ministry of Manpower's own candidate form for Employment Pass and S Pass applications](https://www.mom.gov.sg/-/media/mom/documents/work-passes-and-permits/ep-and-s-pass-candidate-form.pdf), for example, asks for your FIN, date of birth, sex, nationality, race, religion and marital status.

This release changes that. Alex now knows how Singapore job forms are put together, fills in what it can from your details, and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Singapore

**Your details, with Singapore as home.** In Settings, or during the first setup, you can pick Singapore as your home country. Your home address then has its own fields for the house or block number and the unit, next to the street and the postal code, and Alex tells you when a phone number doesn't look like a Singapore one.

**Alex knows when a job is in Singapore.** When you add a job, Alex works out its country from the posting's location, such as "Singapore", "Tampines" or "One-North", and from the site, such as an address ending in `.sg`.

**Form labels in English and Chinese.** Alex recognizes the fields of a Singapore form in English and in Simplified Chinese, such as "Blk/House No." or "邮政编码" (postal code).

**Your address, in its parts.** Singapore addresses are written as a block or house number, a street, a unit such as "#05-123" and a postal code. The [employment form of a Singapore international school](https://www.chatsworth.com.sg/sites/default/files/2024-08/QP12-F03%20Employment%20Form%20%28Acad%20Rev%2014%29-Editable.pdf), for example, asks for each of them in its own field. Alex fills each part in its own field. A field for the building or estate's name, such as "Building Name", never gets your own name; Alex asks you.

**Your name.** On an English form, Alex writes your name in the order you saved it in Your details, such as "Wei Ming Tan". On a form in Chinese, a name in Chinese characters is written family name first, without a space: 陈伟明.

**What Alex fills in.** When you choose "Fill it for me", Alex fills the fields it has a clear answer for in Your details: your name, email, mobile number, your address in its parts, and the pay you want (Expected Salary). When a form asks for your last drawn salary, Alex asks you; it never puts the pay you want there. Next to every answer, the review shows where it came from.

**Your resume, for a Singapore job.** Exported resumes for a job in Singapore use [A4 paper, as in most countries outside North America](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), unless you chose a paper size in Settings. Unlike for China or Brazil, the review adds no note about a photo or date of birth: a [government resume starter pack](https://file.go.gov.sg/resume-starter-pack-v3.pdf) lists adding information that may create bias, such as your age or NRIC, among the things not to do, and we found no reputable source that says Singapore employers expect a photo.

## What Alex leaves to you, and why

Some questions on Singapore forms are about who you are, not what you can do. Alex doesn't answer them for you:

- **ID numbers:** your NRIC or FIN, your work pass or Work Permit number, your birth certificate number, your passport number and your driving licence number. An [NRIC or FIN is a letter, seven digits and a check letter](https://ica.gov.sg/news-and-publications/newsroom/media-release/new-m-fin-series-to-be-introduced-from-1-january-2022), such as M1234567B.
- **Who you are:** your race or dialect group, your religion, your gender and your nationality.
- **Your status in Singapore:** whether you are a Singapore Citizen, a permanent resident or on a work pass, and your national service liability.
- **Family:** your marital status, children, pregnancy and dependants.
- **Your health and birth:** any disability or mental health condition, your date of birth, your age, your place of birth, and the photo some forms ask for.
- **Other people:** your emergency contacts. These are someone else's details, so Alex never fills them with yours.

This isn't only Alex being careful. [TAFEP's guidance on preparing job application forms](https://www.tal.sg/tafep/employment-practices/recruitment/preparing-job-application-forms), under the Tripartite Guidelines on Fair Employment Practices, tells employers to remove fields on age, gender, race, religion, marital status and family responsibilities, disability, mental health, photographs and national service liability, and to let candidates give another ID than the NRIC, whose number can reveal their age. The [Personal Data Protection Commission's guidelines on NRIC numbers](https://www.pdpc.gov.sg/-/media/Files/PDPC/PDF-Files/Advisory-Guidelines/Advisory-Guidelines-for-NRIC-Numbers---310818.pdf) say there is no legal requirement to collect NRIC numbers for job applications, and treat FINs, Work Permit and birth certificate numbers the same way. And the [Workplace Fairness Act, passed in January 2025](https://www.mom.gov.sg/newsroom/press-releases/2025/passing-of-workplace-fairness-bill-marks-next-step-in-building-fair-and-harmonious-workplaces), protects age, nationality, sex, marital status, pregnancy, caregiving responsibilities, race, religion, language, disability and mental health conditions in hiring decisions.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the field's own label from the form, such as NRIC/FIN or Race. You type those answers yourself, in the browser window, before you click the send button.

Why not just save them once and fill them every time? Because they are exactly the details you would least want leaked, and the ones that are easiest to get wrong without you noticing:

- **ID numbers and dates of birth are never stored.** Alex has never kept government ID numbers or dates of birth, and that hasn't changed for Singapore. Alex recognizes an NRIC or FIN by its shape, also when it is written with spaces or partly hidden, and never keeps it. What Alex never keeps can't leak from Alex's data, and Alex never fills them in for you.
- **Answers to sensitive questions are never stored either.** When Alex recognizes a question as asking for your race, your religion, your residency status or another of these, it never saves your answer and never asks an AI model to draft one.
- **US equal-opportunity answers stay on US forms.** If you saved answers to US voluntary self-identification questions, Alex uses them only on forms for jobs it places in the United States. A Singapore form's Race or Gender question is always yours to answer.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders such as `{{phone.primary}}` instead of your contact details and addresses, and Alex puts the real values in on your computer. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

Nothing about this release changes the most important rule: **Alex never submits an application.** Alex stops before the final button (such as "Submit"), shows you what it filled in and where each answer came from, and lists what you still need to fill in yourself. You check everything in the browser window and click the button when you are ready.

The browser agent is also optional. If you would rather fill Singapore forms by hand, Alex still writes your tailored resume and cover letter, and you send them yourself.

## Not yet checked by someone in Singapore

We built Singapore's support from public sources: TAFEP's guidance on application forms, the Ministry of Manpower's announcement of the Workplace Fairness Act, the PDPC's NRIC guidelines, the Immigration & Checkpoints Authority's notice on FINs, the Ministry of Manpower's candidate form, a school's employment form and a government resume guide. Each source is listed in Alex's code with the date we looked it up. Some couldn't be read automatically, including the full text of the Tripartite Guidelines and of the Act, and applications on MyCareersFuture need a Singpass login. The English and Chinese labels haven't been checked yet by someone who lives in Singapore and fills these forms.

That is why Your details shows a note when Singapore is your home country: "These details for Singapore haven't been checked by someone who lives there yet." Next to it is a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing.

If you live in Singapore and something looks wrong, such as a field Alex doesn't recognize or a question it should have left to you, please tell us. A one-line email with the field's label helps.

## What's next

Singapore is the eleventh country Alex supports, after the United States, India, Japan, Brazil, Egypt, Indonesia, Vietnam, Pakistan, Bangladesh and China. Each new country comes as its own release, researched from its own sources and announced here on the blog. More countries will follow.

## In short

Alex now fills Singapore job application forms with your name, email, mobile number, your address as block or house number, street, unit and postal code, and the pay you want, in English or Chinese. It leaves your NRIC, FIN and other ID numbers, race, religion, residency or work pass status, national service, family, health, photo, emergency contacts and date of birth to you, and never keeps your ID numbers or date of birth. It still never clicks the send button.

[Download Alex](/download) to try it on your next application in Singapore, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
