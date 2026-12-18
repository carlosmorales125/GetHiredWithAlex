---
title: 'Alex now works for job applications in Egypt'
description: 'Alex now fills Egyptian job forms in Arabic or English: name, email, phone, address and governorate. Your national ID and religion stay with you.'
date: 2026-12-17
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-egypt'
translatedFrom: null
draft: false
---

Alex could already write your resume and cover letter in Arabic, but filling in an Egyptian application form was another matter. Egyptian forms are usually in Arabic, in Modern Standard or Egyptian wording, and sometimes in English. They ask for your address down to the governorate (المحافظة). And they often ask things a US form never does: your national ID number (الرقم القومي), your four-part name (الاسم رباعي), your military service status (موقف التجنيد), your religion (الديانة).

This release changes that. Alex now knows how Egyptian job forms are put together, fills in what it can from your details, and hands the rest back to you on purpose. This post explains what works, what Alex leaves to you and why, and how you can help us get it right.

## What works for applications in Egypt

**Your details, in the Egyptian shape.** In Settings, or during the first setup, you can pick Egypt as your home country. Your details then asks for your address in the order Egyptian addresses are written: the street, the city, the governorate and the postal code. Alex also checks phone numbers and tells you when a number doesn't look like an Egyptian one.

**Alex knows when a job is in Egypt.** When you add a job, Alex works out its country from the posting's location, such as "Cairo", and from the site and the form's language. That matters, because the job's country decides how Alex treats the form and your resume.

**Form labels in Arabic and English.** Alex recognizes the fields of an Egyptian form in Arabic and in English. Egyptian writing often spells the same word in more than one way: الاسم or الإسم, الحالة or الحاله, القومي or القومى. Alex reads these spellings as the same label.

**What Alex fills in.** When you choose "Fill it for me", Alex fills the fields it has a clear answer for in Your details: your first name and family name, your email, your mobile number, and your address with its city and governorate. Next to every answer, the review shows where it came from.

**Your resume, for an Egyptian job.** Exported resumes for a job in Egypt use A4 paper, unless you chose a paper size in Settings. Resumes in Egypt often include a photo and a date of birth, according to [Africarrières' guide to CVs in Egypt](https://africarrieres.com/egypt/en/guide/pratique/writing-cv). Alex never keeps your date of birth and leaves both out, so the review tells you that if you want them on your resume, you add them yourself.

## What Alex leaves to you, and why

Some questions on Egyptian forms are about who you are, not what you can do. Alex doesn't answer them for you:

- **ID numbers:** your national ID number, passport number, social insurance number (الرقم التأميني) and driver's license number. Your national ID number is fourteen digits that hold your century and date of birth and the governorate where you were born, as [the Egyptian National Identity Card article on Wikipedia](https://en.wikipedia.org/wiki/Egyptian_National_Identity_Card) explains. A question such as "Do you have a driver's license?" asks what you hold, not your number, so Alex treats it as an ordinary question.
- **Your four-part name:** the name on your ID card holds your own name and your father's, grandfather's and family names. Alex never keeps your parents' names, so it leaves the four-part and three-part name, and "name as on your ID card", for you to fill in.
- **Military service status:** Egypt's [Military and National Service Law 127/1980](https://www.mohamah.net/law/?p=47879) (article 39) lets an employer hire a man over 18 only with his military service card, which is why Egyptian forms ask. Your status is yours to give.
- **Sensitive questions:** religion, gender, marital status and nationality. Egypt's [Labour Law 14/2025](https://ar.wikisource.org/wiki/%D9%82%D8%A7%D9%86%D9%88%D9%86_%D8%A7%D9%84%D8%B9%D9%85%D9%84_14_%D9%84%D8%B3%D9%86%D8%A9_2025_-_%D9%85%D8%B5%D8%B1) (article 5) forbids discrimination at work by religion, belief, sex, origin and other grounds.
- **Family and birth:** your father's and mother's names, your date of birth, your age and your place of birth.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the field's own label from the form, such as الرقم القومي or الديانة. You type those answers yourself, in the browser window, before you click the send button.

Why not just save them once and fill them every time? Because they are exactly the details you would least want leaked, and the ones that are easiest to get wrong without you noticing:

- **ID numbers and dates of birth are never stored.** Alex has never kept government ID numbers or dates of birth, and that hasn't changed for Egypt. What Alex never keeps can't leak from Alex's data, and Alex never fills them in for you.
- **Answers to sensitive questions are never stored either.** When Alex recognizes a question as asking for your religion, your military service status, your father's name or another of these, it never saves your answer and never asks an AI model to draft one.
- **US equal-opportunity answers stay on US forms.** If you saved answers to US voluntary self-identification questions, Alex uses them only on forms for jobs it places in the United States. An Egyptian form's gender question is always yours to answer.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders such as `{{phone.primary}}` instead of your contact details and address, and Alex puts the real values in on your computer. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

Nothing about this release changes the most important rule: **Alex never submits an application.** Alex stops before the final button (such as "إرسال"), shows you what it filled in and where each answer came from, and lists what you still need to fill in yourself. You check everything in the browser window and click the button when you are ready.

The browser agent is also optional. If you would rather fill Egyptian forms by hand, Alex still writes your tailored resume and cover letter, and you send them yourself.

## Not yet checked by someone in Egypt

We built Egypt's support from public sources: Egyptian law on the national ID, military service and work, the National Organization for Social Insurance, and the policies and guides of Egyptian job sites. Each source is listed in Alex's code with the date we looked it up. Some of those pages couldn't be read automatically, and the Arabic labels haven't been checked yet by someone who lives in Egypt and fills these forms.

That is why Your details shows a note when Egypt is your home country: "These details for Egypt haven't been checked by someone who lives there yet." Next to it is a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing.

If you live in Egypt and something looks wrong, such as a field Alex doesn't recognize, a label it misreads, or a question it should have left to you, please tell us. A one-line email with the field's label helps.

## What's next

Egypt is the fifth country Alex supports, after the United States, India, Japan and Brazil. Each new country comes as its own release, researched from its own sources and announced here on the blog. We plan to add Indonesia and Vietnam next.

## In short

Alex now fills Egyptian job application forms with your first and family name, email, mobile number, and your address with its city and governorate, in Arabic or English. It leaves your national ID and other ID numbers, your four-part name, your parents' names, military service status, religion, marital status, gender, nationality, and your date and place of birth for you to fill in yourself, and never keeps your ID numbers or date of birth. It still never clicks the send button.

[Download Alex](/download) to try it on your next application in Egypt, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
