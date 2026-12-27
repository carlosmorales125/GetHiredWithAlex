---
title: 'Alex now works for job applications in Belarus'
description: 'Alex now fills Belarusian job forms in Russian or English: ФИО with your patronymic, and your registration address apart. Your ID numbers stay with you.'
date: 2026-12-19
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-belarus'
translatedFrom: null
draft: false
---

Application forms in Belarus are mostly in Russian, and they ask for things a US form never does. Your full name comes as ФИО: family name, given name and patronymic. You give your registration address (адрес регистрации) apart from where you actually live. And the form may ask for your identification number, your passport, your date of birth and your citizenship.

Alex can now fill these forms for jobs in Belarus. Here is what Alex fills in, what Alex leaves to you and why, and what we couldn't check.

## What works for applications in Belarus

**Belarus as your home country.** In Settings, or during the first setup, you can pick Belarus as your home country. Alex then checks phone numbers and tells you when a number doesn't look like a Belarusian one. Your details has a place for your patronymic (отчество), and a Belarusian address has its own fields for the house and the flat.

**Your registration address and where you live.** Registration at your place of residence [is a duty of every citizen in Belarus](https://ru.wikipedia.org/wiki/Прописка), so forms often ask for that address on its own. With Belarus as your home country, Your details has a second form, "Address on your ID card", for your registration address when it differs from where you live. If they are the same, you check "This is the address on my ID card" on your home address instead.

**Alex knows when a job is in Belarus.** When you add a job, Alex works out its country from the posting's location, such as "Minsk", "Гомель" or "Brest", and from the site, such as an address ending in `.by`.

**Form labels in Russian and English.** Alex recognizes the fields of a Belarusian form in Russian and in English. Alex doesn't know labels in Belarusian yet, so on a form in Belarusian it fills less and asks you more.

**Your name, as ФИО.** On a Russian form, a field for your full name (ФИО) gets your family name, given name and patronymic, in that order: "Иванов Иван Иванович". A field for the patronymic alone (Отчество) gets the one you saved; if you haven't saved one, Alex asks you. On an English form, Alex writes your name in the order you saved it in Your details.

**What Alex fills in.** When you choose "Fill it for me", Alex fills the fields it has a clear answer for in Your details: your name, email, mobile number, the pay you want, and the address where you live, each part in its own field. The region is written in Russian on a Russian form, such as "Гомельская область", even if you picked it from the list in Belarusian. A field that asks for your registration address gets the address you marked as the one on your ID card, never the one where you live. If you haven't saved one, Alex asks you. Next to every answer, the review shows where it came from.

**Your resume, for a Belarusian job.** Exported resumes for a job in Belarus use [A4 paper, as in most countries outside North America](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), unless you chose a paper size in Settings. [HeadHunter, which runs rabota.by](https://habr.com/ru/post/556692) in Belarus, says its resume form [has a place for a photo, though adding one is optional](https://hh.kz/article/23994). In a [resume search on rabota.by](https://rabota.by/search/resume?text=%D0%B1%D1%83%D1%85%D0%B3%D0%B0%D0%BB%D1%82%D0%B5%D1%80&area=16), every resume we saw showed the person's age. So the review adds a note for Belarus: "If employers there expect a photo or date of birth, add them yourself; Alex leaves them out." Alex never keeps your date of birth.

## What Alex leaves to you, and why

Some questions on Belarusian forms are about who you are, not what you can do. Alex doesn't answer them for you:

- **ID numbers:** your identification number (идентификационный, or личный, номер) and your passport number.
- **Who you are:** your citizenship, национальность (ethnic origin), religion, political views, party or trade union membership, and gender.
- **Family:** your marital status, your children and questions about your relatives.
- **Your record and service:** whether you have a criminal record, and your military service.
- **Your health and birth:** your health, your date of birth, your age, your place of birth, and the photo some forms ask for.
- **Other people:** your emergency contacts. These are someone else's details, so Alex never fills them with yours.

Belarus's Labour Code forbids discrimination over sex, race, national and social origin, language, religious or political beliefs, union membership, age, place of residence and a disability that doesn't stop you doing the work ([article 14](https://faolex.fao.org/docs/pdf/blr245118.pdf)). The documents an employer may ask for when you sign a contract, such as your identity document, are listed in [article 26](https://faolex.fao.org/docs/pdf/blr245118.pdf) of the same code. And the personal data law of 2021 [forbids processing special personal data](https://neg.by/novosti/otkrytj/personalnye-dannye-pravila-obrabotki-i-ispolzovaniya), such as your national origin, political views, religion, health or criminal record, without your consent.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the field's own label from the form, such as Идентификационный номер or Семейное положение. You type those answers yourself, in the browser window, before you click the send button.

Why not save them once and fill them every time? Because they are exactly the details you would least want leaked:

- **Alex is built never to store ID numbers or dates of birth.** Alex recognizes a Belarusian identification number by [its shape](https://myfin.by/article/economy/11001-o-belorusskom-pasporte-i-ego-lichnom-kode) (seven digits, a letter, three digits, two letters and a digit) in any answer you give, and a passport number next to its name, and never keeps either.
- **The same goes for answers to sensitive questions.** When Alex recognizes a question about your национальность, your military service or your criminal record, it never saves your answer and never asks an AI model to draft one.
- **US equal-opportunity answers stay on US forms.** A Belarusian form's question about your gender or национальность is always yours to answer.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders such as `{{phone.primary}}` instead of your contact details and addresses. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Отправить"), shows you what it filled in and where each answer came from, and lists what you still need to fill in yourself. You check everything and click the button when you are ready. The browser agent is also optional: Alex still writes your tailored resume and cover letter if you would rather fill the forms by hand.

## Not yet checked by someone in Belarus

We built Belarus's support from public sources: the Labour Code, an article on the personal data law, descriptions of the identification number and the passport, and HeadHunter's job site. Each source is listed in Alex's code with the date we looked it up. Some things we couldn't check:

- We read no Belarusian employer's own application form. Alex asks for your registration address apart because registration is a duty, and Russian-language forms in the region ask for it that way.
- Identification numbers issued since 2012 [no longer follow the old published layout](https://myfin.by/article/economy/11001-o-belorusskom-pasporte-i-ego-lichnom-kode), and we found no description of the new one. Alex assumes the same shape.
- The official legal portal didn't open from here, so we read the Labour Code in a consolidated copy.

That is why Your details shows a note when Belarus is your home country: "These details for Belarus haven't been checked by someone who lives there yet." Next to it is a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. If you live in Belarus and something looks wrong, a one-line email with the field's label helps.

## What's next

Belarus is the thirteenth country Alex supports, after the United States, India, Japan, Brazil, Egypt, Indonesia, Vietnam, Pakistan, Bangladesh, China, Singapore and Russia. Kazakhstan and Kyrgyzstan arrive at the same time. With them, the countries we planned for forms in Russian are done. Alex now also works for job applications in [Germany](/blog/alex-in-germany), Austria, Switzerland, Liechtenstein, Luxembourg and Belgium. Since Alex 2.3.0, France, Monaco, Canada, Haiti, Ivory Coast and Senegal work too, and more French-speaking countries have followed.

## In short

Alex now fills Belarusian job application forms in Russian or English with your name as ФИО, email, mobile number, the pay you want, the address where you live in its parts with the region in Russian, and your registration address from the address you marked. It leaves your identification number, passport, citizenship, национальность, family, criminal record, military service, health, photo and date of birth to you, and never keeps your ID numbers or date of birth. It still never clicks the send button.

[Download Alex](/download) to try it on your next application in Belarus, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
