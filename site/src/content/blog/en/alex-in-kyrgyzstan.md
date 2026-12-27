---
title: 'Alex now works for job applications in Kyrgyzstan'
description: 'Alex now fills Kyrgyz job forms in Russian or English: ФИО with your patronymic, and your registration address apart. Your ПИН stays with you.'
date: 2026-12-19
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-kyrgyzstan'
translatedFrom: null
draft: false
---

Many application forms in Kyrgyzstan are in Russian, and they ask for things a US form never does. Your full name comes as ФИО: family name, given name and patronymic. You may be asked for the address you are registered at (адрес по прописке) apart from where you actually live. And the form may ask for your ПИН, your passport, your date of birth and your citizenship.

Alex can now fill these forms for jobs in Kyrgyzstan. Here is what Alex fills in, what Alex leaves to you and why, and what we couldn't check.

## What works for applications in Kyrgyzstan

**Kyrgyzstan as your home country.** In Settings, or during the first setup, you can pick Kyrgyzstan as your home country. Alex then checks phone numbers and tells you when a number doesn't look like a Kyrgyz one. Your details has a place for your patronymic (отчество), and a Kyrgyz address has its own fields for the house and the flat.

**Your registration address and where you live.** Residents [register at their place of residence](https://economist.kg/society/2026/11/19/v-kyrgyzstane-khotiat-izmenit-pravila-propiski-i-obiazannosti-vladeltsev-zhilia/) within ten days of moving, so a form may ask for that address on its own. With Kyrgyzstan as your home country, Your details has a second form, "Address on your ID card", for your registration address when it differs from where you live. If they are the same, you check "This is the address on my ID card" on your home address instead.

**Alex knows when a job is in Kyrgyzstan.** When you add a job, Alex works out its country from the posting's location, such as "Bishkek" or "Ош", and from the site, such as an address ending in `.kg`.

**Form labels in Russian and English.** Alex recognizes the fields of a Kyrgyz form in Russian and in English. Alex doesn't know labels in Kyrgyz yet, so on a form in Kyrgyz it fills less and asks you more.

**Your name, as ФИО.** On a Russian form, a field for your full name (ФИО) gets your family name, given name and patronymic, in that order: "Иванов Иван Иванович". A field for the patronymic alone (Отчество) gets the one you saved; if you haven't saved one, Alex asks you. On an English form, Alex writes your name in the order you saved it in Your details.

**What Alex fills in.** When you choose "Fill it for me", Alex fills the fields it has a clear answer for in Your details: your name, email, mobile number, the pay you want, and the address where you live, each part in its own field. A field that asks for your registration address gets the address you marked as the one on your ID card, never the one where you live. If you haven't saved one, Alex asks you. Next to every answer, the review shows where it came from.

**Your resume, for a Kyrgyz job.** Exported resumes for a job in Kyrgyzstan use [A4 paper, as in most countries outside North America](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), unless you chose a paper size in Settings. In a [resume search on headhunter.kg](https://headhunter.kg/search/resume?text=%D0%B1%D1%83%D1%85%D0%B3%D0%B0%D0%BB%D1%82%D0%B5%D1%80&area=48), 17 of the 20 resumes we saw showed the person's age, and an HR manager at HeadHunter Central Asia says [a resume with a photo gets more replies](https://kaktus.media/doc/524082_chto_napisat_v_rezume_chtoby_vas_zahotelos_vziat_na_raboty._rekomendacii_hr_menedjera.html). So the review adds a note for Kyrgyzstan: "If employers there expect a photo or date of birth, add them yourself; Alex leaves them out." Alex never keeps your date of birth.

## What Alex leaves to you, and why

Some questions on Kyrgyz forms are about who you are, not what you can do. Alex doesn't answer them for you:

- **ID numbers:** your ПИН (personal identification number), your ID card (ID-карта) number and your passport number.
- **Who you are:** your citizenship, национальность (ethnic origin), religion, political views, party or trade union membership, and gender.
- **Family:** your marital status, your children and questions about your relatives.
- **Your record and service:** whether you have a criminal record, and your military service.
- **Your health and birth:** your health, your date of birth, your age, your place of birth, and the photo some forms ask for.
- **Other people:** your emergency contacts. These are someone else's details, so Alex never fills them with yours.

Kyrgyzstan's earlier Labour Code, of 2004, let an employer ask for your identity document, work record, social protection card, military registration documents and education documents, and [forbade demanding others](https://prg.kz/m/amp/document/30296269/4/830000) (article 64). A [new Labour Code was signed in January 2025](https://economist.kg/all/2025/01/24/priezidient-kr-podpisal-novyi-trudovoi-kodieks-kliuchievyie-izmienieniia/), and since February 2026 the Digital Code, which [sets apart special categories of personal data](https://www.icnl.org/post/news/kyrgyzstans-digital-code-understanding-and-complying-with-personal-data-provisions), has replaced the old personal data law.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the field's own label from the form, such as ПИН or Семейное положение. You type those answers yourself, in the browser window, before you click the send button.

Why not save them once and fill them every time? Because they are exactly the details you would least want leaked:

- **Alex is built never to store ID numbers or dates of birth.** Your ПИН has fourteen digits: [a digit for your sex, your date of birth, a registration mark, a serial number and a check digit](https://kaktus.media/doc/506104_mcr_predlagaet_ytverdit_novyy_poriadok_prisvoeniia_i_izmeneniia_pin.html). Alex recognizes it by that shape in any answer you give, and an ID card or passport number next to its name, and never keeps either.
- **The same goes for answers to sensitive questions.** When Alex recognizes a question about your национальность, your military service or your criminal record, it never saves your answer and never asks an AI model to draft one.
- **US equal-opportunity answers stay on US forms.** A Kyrgyz form's question about your gender or национальность is always yours to answer.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders such as `{{phone.primary}}` instead of your contact details and addresses. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Отправить"), shows you what it filled in and where each answer came from, and lists what you still need to fill in yourself. You check everything and click the button when you are ready. The browser agent is also optional: Alex still writes your tailored resume and cover letter if you would rather fill the forms by hand.

## Not yet checked by someone in Kyrgyzstan

We built Kyrgyzstan's support from public sources: the 2004 Labour Code, news reports on the new Labour Code, the Digital Code and the ПИН, and HeadHunter's job site. Each source is listed in Alex's code with the date we looked it up. More is unchecked here than for other countries:

- We couldn't open the official texts of the new Labour Code or the Digital Code, so we don't know their exact rules on what an employer may ask.
- The ПИН's check digit is worked out by an algorithm that isn't published, so Alex checks only its shape.
- We found no official description of the ID card's or the passport's number, so Alex only recognizes them next to their names.
- We read no Kyrgyz employer's own application form. Alex asks for your registration address apart because residents must register, and Russian-language forms in the region ask for it that way.

That is why Your details shows a note when Kyrgyzstan is your home country: "These details for Kyrgyzstan haven't been checked by someone who lives there yet." Next to it is a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. If you live in Kyrgyzstan and something looks wrong, a one-line email with the field's label helps.

## What's next

Kyrgyzstan is the fifteenth country Alex supports, after the United States, India, Japan, Brazil, Egypt, Indonesia, Vietnam, Pakistan, Bangladesh, China, Singapore, Russia, Belarus and Kazakhstan. With it, the countries we planned for forms in Russian are done. Alex now also works for job applications in [Germany](/blog/alex-in-germany), Austria, Switzerland, Liechtenstein, Luxembourg and Belgium. Since Alex 2.3.0, France, Monaco, Canada, Haiti, Ivory Coast and Senegal work too, and more French-speaking countries have followed.

## In short

Alex now fills Kyrgyz job application forms in Russian or English with your name as ФИО, email, mobile number, the pay you want, the address where you live in its parts, and your registration address from the address you marked. It leaves your ПИН, ID card and passport numbers, citizenship, национальность, family, criminal record, military service, health, photo and date of birth to you, and never keeps your ID numbers or date of birth. It still never clicks the send button.

[Download Alex](/download) to try it on your next application in Kyrgyzstan, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
