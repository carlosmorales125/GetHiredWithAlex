---
title: 'Alex now works for job applications in Kazakhstan'
description: 'Alex now fills Kazakh job forms in Russian or English: ФИО with your patronymic, and your registration address apart. Your ИИН stays with you.'
date: 2026-12-19
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-kazakhstan'
translatedFrom: null
draft: false
---

Many application forms in Kazakhstan are in Russian, and they ask for things a US form never does. Your full name comes as ФИО: family name, given name and patronymic. You give the address you are registered at (still often called прописка) apart from where you actually live. And the form may ask for your ИИН, your identity card, your date of birth and your nationality.

Alex can now fill these forms for jobs in Kazakhstan. Here is what Alex fills in, what Alex leaves to you and why, and what we couldn't check.

## What works for applications in Kazakhstan

**Kazakhstan as your home country.** In Settings, or during the first setup, you can pick Kazakhstan as your home country. Alex then checks phone numbers and tells you when a number doesn't look like a Kazakh one. Your details has a place for your patronymic (отчество), and a Kazakh address has its own fields for the house and the flat.

**Your registration address and where you live.** Every citizen [registers at a permanent place of residence](https://www.gov.kz/services/3934?lang=ru), and official forms, such as [this questionnaire on gov.kz](https://www.gov.kz/uploads/2020/3/17/dd453ac4efa14d92dbea6dc13bacbed9_original.24125.docx), ask for the place of registration apart from where you live. With Kazakhstan as your home country, Your details has a second form, "Address on your ID card", for your registration address when it differs from where you live. If they are the same, you check "This is the address on my ID card" on your home address instead.

**Alex knows when a job is in Kazakhstan.** When you add a job, Alex works out its country from the posting's location, such as "Almaty", "Астана" or "Shymkent", and from the site, such as an address ending in `.kz`.

**Form labels in Russian and English.** Alex recognizes the fields of a Kazakh form in Russian and in English. Alex doesn't know labels in Kazakh yet, so on a form in Kazakh it fills less and asks you more.

**Your name, as ФИО.** On a Russian form, a field for your full name (ФИО) gets your family name, given name and patronymic, in that order: "Иванов Иван Иванович". A field for the patronymic alone (Отчество) gets the one you saved; if you haven't saved one, Alex asks you. On an English form, Alex writes your name in the order you saved it in Your details.

**What Alex fills in.** When you choose "Fill it for me", Alex fills the fields it has a clear answer for in Your details: your name, email, mobile number, the pay you want, and the address where you live, each part in its own field. Both the six-digit postal codes and the newer ones of letters and digits, such as Z05T3E2, fill as you saved them. The region is written in Russian on a Russian form, such as "Карагандинская область", even if you picked it from the list in Kazakh. A field that asks for your registration address gets the address you marked as the one on your ID card, never the one where you live. If you haven't saved one, Alex asks you. Next to every answer, the review shows where it came from.

**Your resume, for a Kazakh job.** Exported resumes for a job in Kazakhstan use [A4 paper, as in most countries outside North America](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), unless you chose a paper size in Settings. The job site hh.kz says its resume form [has a place for a photo, though adding one is optional](https://hh.kz/article/23994). In a [resume search on hh.kz](https://hh.kz/search/resume?text=%D0%B1%D1%83%D1%85%D0%B3%D0%B0%D0%BB%D1%82%D0%B5%D1%80&area=40), every resume we saw showed the person's age. So the review adds a note for Kazakhstan: "If employers there expect a photo or date of birth, add them yourself; Alex leaves them out." Alex never keeps your date of birth.

## What Alex leaves to you, and why

Some questions on Kazakh forms are about who you are, not what you can do. Alex doesn't answer them for you:

- **ID numbers:** your ИИН (individual identification number), your identity card (удостоверение личности) number and your passport number.
- **Who you are:** your citizenship, национальность (ethnic origin), religion, political views, party or trade union membership, and gender.
- **Family:** your marital status, your children and questions about your relatives.
- **Your record and service:** whether you have a criminal record, and your military service.
- **Your health and birth:** your health, your date of birth, your age, your place of birth, and the photo some forms ask for.
- **Other people:** your emergency contacts. These are someone else's details, so Alex never fills them with yours.

Kazakhstan's Labour Code forbids discrimination over origin, sex, race, nationality, language, religion, beliefs, place of residence, age, disability or membership in public associations ([article 6](https://tkrk.kz/chast-1/razdel-1/glava-1/statya-6)). For a labour contract, an employer may ask for your identity card or passport, education documents where the job needs them, a record of your work experience and, where the law requires it, a medical certificate, and [may not demand documents the article doesn't name](https://tkrk.kz/chast-2/razdel-2/glava-4/statya-32) (article 32).

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the field's own label from the form, such as ИИН or Семейное положение. You type those answers yourself, in the browser window, before you click the send button.

Why not save them once and fill them every time? Because they are exactly the details you would least want leaked:

- **Alex is built never to store ID numbers or dates of birth.** Your ИИН is [a unique twelve-digit number](https://www.gov.kz/article/648?lang=ru) printed on your ID card and passport. Alex recognizes it by [its check digit](https://ru.wikipedia.org/wiki/Индивидуальный_идентификационный_номер) in any answer you give, and an ID card or passport number next to its name, and never keeps either.
- **The same goes for answers to sensitive questions.** When Alex recognizes a question about your национальность, your military service or your criminal record, it never saves your answer and never asks an AI model to draft one.
- **US equal-opportunity answers stay on US forms.** A Kazakh form's question about your gender or национальность is always yours to answer.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders such as `{{phone.primary}}` instead of your contact details and addresses. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Отправить"), shows you what it filled in and where each answer came from, and lists what you still need to fill in yourself. You check everything and click the button when you are ready. The browser agent is also optional: Alex still writes your tailored resume and cover letter if you would rather fill the forms by hand.

## Not yet checked by someone in Kazakhstan

We built Kazakhstan's support from public sources: the Labour Code, eGov's pages on the ИИН and on registration, an official questionnaire, and hh.kz. Each source is listed in Alex's code with the date we looked it up. Some things we couldn't check:

- The ИИН's check digit comes from an encyclopedia article, not from the decree itself, which we didn't find.
- We found no official description of the identity card's or the passport's number, so Alex only recognizes them next to their names.
- We read no Kazakh employer's own application form; the questions Alex expects come from official questionnaires and Russian-language forms in the region.

That is why Your details shows a note when Kazakhstan is your home country: "These details for Kazakhstan haven't been checked by someone who lives there yet." Next to it is a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. If you live in Kazakhstan and something looks wrong, a one-line email with the field's label helps.

## What's next

Kazakhstan is the fourteenth country Alex supports, after the United States, India, Japan, Brazil, Egypt, Indonesia, Vietnam, Pakistan, Bangladesh, China, Singapore, Russia and Belarus. Kyrgyzstan arrives at the same time. With it, the countries we planned for forms in Russian are done. Alex now also works for job applications in [Germany](/blog/alex-in-germany), Austria, Switzerland, Liechtenstein, Luxembourg and Belgium. Since Alex 2.3.0, France, Monaco, Canada, Haiti, Ivory Coast and Senegal work too, and more French-speaking countries have followed.

## In short

Alex now fills Kazakh job application forms in Russian or English with your name as ФИО, email, mobile number, the pay you want, the address where you live in its parts with the region in Russian, and your registration address from the address you marked. It leaves your ИИН, ID card and passport numbers, citizenship, национальность, family, criminal record, military service, health, photo and date of birth to you, and never keeps your ID numbers or date of birth. It still never clicks the send button.

[Download Alex](/download) to try it on your next application in Kazakhstan, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
