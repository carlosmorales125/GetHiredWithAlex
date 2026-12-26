---
title: 'Alex now works for job applications in Russia'
description: 'Alex now fills Russian job forms: ФИО with your patronymic, and your registration address apart. Your passport, СНИЛС and ИНН stay with you.'
date: 2026-12-19
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-russia'
translatedFrom: null
draft: false
---

Alex could already write your resume and cover letter in Russian, but filling in a Russian application form was another matter. Forms in Russia ask for your full name as ФИО: family name, given name and patronymic. They often ask for two addresses: your registration address (адрес регистрации, the прописка in your passport) and where you actually live (фактический адрес), split into house, building and flat. And many ask things a US form never does: your passport, СНИЛС and ИНН, your marital status, your military service and whether you have a criminal record.

This release changes that. Alex now fills in what it can from your details and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Russia

**Your details, with Russia as home.** In Settings, or during the first setup, you can pick Russia as your home country. Alex then checks phone numbers and tells you when a number doesn't look like a Russian one. Your details also has a place for your patronymic (отчество), and a Russian address has its own fields for the house, the building (корпус or строение) and the flat.

**Your registration address and where you live.** Forms often ask for both. A [sample job questionnaire on v2b.ru](https://www.v2b.ru/articles/anketa-pri-prieme-na-rabotu-obrazets-2024/), for example, asks for each apart. With Russia as your home country, Your details has a second form, "Address on your ID card", for your registration address when it differs from where you live. If they are the same, you check "This is the address on my ID card" on your home address instead.

**Alex knows when a job is in Russia.** When you add a job, Alex works out its country from the posting's location, such as "Moscow", "Казань" or "Новосибирск", and from the site, such as an address ending in `.ru`.

**Form labels in Russian and English.** Alex recognizes the fields of a Russian form in Russian and in English, such as "Сотовый телефон" (mobile phone) or "Желаемая зарплата" (desired salary).

**Your name, as ФИО.** On a Russian form, a field for your full name (ФИО) gets your family name, given name and patronymic, in that order: "Иванов Иван Иванович". A field for the patronymic alone (Отчество) gets the one you saved; if you haven't saved one, Alex asks you. On an English form, Alex writes your name in the order you saved it in Your details.

**What Alex fills in.** When you choose "Fill it for me", Alex fills the fields it has a clear answer for in Your details: your name, email, mobile number, the pay you want, and the address where you live, each part in its own field. A field that asks for your registration address (адрес регистрации, по прописке) gets the address you marked as the one on your ID card, never the one where you live. If you haven't saved one, Alex asks you. A field for the pay at your current or last job is yours to answer; Alex never puts the pay you want there. Next to every answer, the review shows where it came from.

**Your resume, for a Russian job.** Exported resumes for a job in Russia use [A4 paper, as in most countries outside North America](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), unless you chose a paper size in Settings. The job site hh.ru says its resume form [has a place for a photo, though adding one is optional](https://hh.ru/article/23994), and that [your age is given in a resume](https://hh.ru/article/29172), so the review adds a note for Russia: if employers there expect a photo or date of birth, add them yourself. Alex never keeps your date of birth and leaves both out.

## What Alex leaves to you, and why

Some questions on Russian forms are about who you are, not what you can do. Alex doesn't answer them for you:

- **ID numbers:** your passport's series and number (and who issued it), your foreign travel passport, СНИЛС, ИНН, medical insurance policy (ОМС), military ID and driving licence number.
- **Who you are:** your citizenship, национальность (ethnic origin), religion, political views, party or trade union membership, and gender.
- **Family:** your marital status, your children and questions about your relatives.
- **Your record and service:** whether you have a criminal record (судимость), and your military service status (отношение к воинской обязанности).
- **Your health and birth:** your health, height and weight, your date of birth, your age, your place of birth, and the photo some forms ask for.
- **Other people:** your emergency contacts. These are someone else's details, so Alex never fills them with yours.

[Job questionnaires in Russia usually ask](https://ppt.ru/art/rabota/anketa-pri-prieme) for your date and place of birth, citizenship, military service, criminal record, marital status and family. Yet Russia's Labour Code forbids refusing a job over sex, nationality, origin, family status, age, place of residence (including registration) or religion ([article 64](https://www.zakonrf.info/tk/64/)), and an employer may not obtain the special categories of your personal data ([article 86](https://www.zakonrf.info/tk/86/)): race, nationality, political views, religious or philosophical beliefs, health and intimate life ([Federal Law 152-ФЗ, article 10](https://www.zakonrf.info/zakon-o-personalnyh-dannyh/10/)). Your passport and СНИЛС are among the documents you show when you sign an employment contract ([article 65](https://www.zakonrf.info/tk/65/)).

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the field's own label from the form, such as СНИЛС or Семейное положение. You type those answers yourself, in the browser window, before you click the send button.

Why not just save them once and fill them every time? Because they are exactly the details you would least want leaked, and the ones that are easiest to get wrong without you noticing:

- **ID numbers and dates of birth are never stored.** Alex is built never to keep government ID numbers or dates of birth, and that hasn't changed for Russia. Alex recognizes a СНИЛС and a personal ИНН by their check digits in any answer you give, and a passport number next to its name, and never keeps them. What Alex never keeps can't leak from Alex's data, and Alex never fills them in for you.
- **Answers to sensitive questions are never stored either.** When Alex recognizes a question as asking for your национальность, your military service, your criminal record or another of these, it never saves your answer and never asks an AI model to draft one.
- **US equal-opportunity answers stay on US forms.** If you saved answers to US voluntary self-identification questions, Alex uses them only on forms for jobs it places in the United States. A Russian form's question about your gender or национальность is always yours to answer.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders such as `{{phone.primary}}` instead of your contact details and addresses, and Alex puts the real values in on your computer. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

Nothing about this release changes the most important rule: **Alex never submits an application.** Alex stops before the final button (such as "Отправить"), shows you what it filled in and where each answer came from, and lists what you still need to fill in yourself. You check everything in the browser window and click the button when you are ready.

The browser agent is also optional: Alex still writes your tailored resume and cover letter if you would rather fill Russian forms by hand.

## Not yet checked by someone in Russia

We built Russia's support from public sources: the Labour Code, the personal data law, two sample job questionnaires, hh.ru's articles, and descriptions of the passport number, СНИЛС and ИНН. Each source is listed in Alex's code with the date we looked it up. hh.ru's own resume form needs an account, and we found no official text of the СНИЛС and ИНН check-digit rules. The Russian and English labels haven't been checked yet by someone who lives in Russia and fills these forms.

That is why Your details shows a note when Russia is your home country: "These details for Russia haven't been checked by someone who lives there yet." Next to it is a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing.

If you live in Russia and something looks wrong, please tell us. A one-line email with the field's label helps.

## What's next

Russia is the twelfth country Alex supports, after the United States, India, Japan, Brazil, Egypt, Indonesia, Vietnam, Pakistan, Bangladesh, China and Singapore. Belarus, Kazakhstan and Kyrgyzstan arrive at the same time. With them, the countries we planned for forms in Russian are done. Alex now also works for job applications in [Germany](/blog/alex-in-germany), Austria, Switzerland, Liechtenstein, Luxembourg and Belgium. Since Alex 2.3.0, France, Monaco, Canada, Haiti, Ivory Coast and Senegal work too, and more French-speaking countries are on the way.

## In short

Alex now fills Russian job application forms with your name as ФИО, email, mobile number, the pay you want, the address where you live in its parts, and your registration address from the address you marked, in Russian or English. It leaves your ID numbers, citizenship, национальность, religion, family, criminal record, military service, health, photo, emergency contacts and date of birth to you, and never keeps your ID numbers or date of birth. It still never clicks the send button.

[Download Alex](/download) to try it on your next application in Russia, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
