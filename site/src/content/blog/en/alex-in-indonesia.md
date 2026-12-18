---
title: 'Alex now works for job applications in Indonesia'
description: 'Alex now fills Indonesian job forms in Indonesian or English, with your home address and the one on your KTP. Your NIK and religion stay with you.'
date: 2026-12-17
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-indonesia'
translatedFrom: null
draft: false
---

Alex could already write your resume and cover letter in Indonesian, but filling in an Indonesian application form was another matter. Indonesian forms are usually in Indonesian, sometimes in English. They often ask for two addresses: where you live now (alamat domisili) and the address on your ID card (alamat sesuai KTP). And they often ask things a US form never does: your NIK, your religion (agama), your place and date of birth (tempat, tanggal lahir), your mother's name (nama ibu kandung), even your height and blood type.

This release changes that. Alex now knows how Indonesian job forms are put together, fills in what it can from your details, and hands the rest back to you on purpose. This post explains what works, what Alex leaves to you and why, and how you can help us get it right.

## What works for applications in Indonesia

**Your details, in the Indonesian shape.** In Settings, or during the first setup, you can pick Indonesia as your home country. Your details then asks for your address the way Indonesian addresses are written: the street, the city, the province and the postal code. Alex also checks phone numbers and tells you when a number doesn't look like an Indonesian one.

**Your home address and the address on your KTP.** Many people in Indonesia live somewhere other than the address on their KTP, and forms ask for both. A guide to [SIAPkerja, the Ministry of Manpower's job platform](https://mamikos.com/info/cara-daftar-siapkerja-kemnaker-kry/?halaman=all), shows the same thing: one address as on the KTP, and a domicile address that may differ. With Indonesia as your home country, Your details has a second form, "Address on your ID card", for when the two differ. If they are the same, you check "This is the address on my ID card" on your home address instead.

**Alex knows when a job is in Indonesia.** When you add a job, Alex works out its country from the posting's location, such as "Jakarta", and from the site and the form's language. That matters, because the job's country decides how Alex treats the form and your resume.

**Form labels in Indonesian and English.** Alex recognizes the fields of an Indonesian form in Indonesian and in English, including short forms such as "No. HP" and "TTL" (tempat, tanggal lahir).

**What Alex fills in.** When you choose "Fill it for me", Alex fills the fields it has a clear answer for in Your details: your full name, your email, your mobile number, and your home address with its city, province and postal code. A field that asks for the address on your KTP gets the address you marked as the one on your ID card, never your home address. If you haven't saved one, Alex asks you. Next to every answer, the review shows where it came from.

**Your resume, for an Indonesian job.** Exported resumes for a job in Indonesia use A4 paper, unless you chose a paper size in Settings. Some Indonesian applications still include a photo and a place and date of birth, as [Cake's guide to Indonesian biodata](https://www.cake.me/resources/resume/contoh-biodata-diri?locale=id) describes. Alex never keeps your date of birth and leaves both out, so the review tells you that if you want them on your resume, you add them yourself.

## What Alex leaves to you, and why

Some questions on Indonesian forms are about who you are, not what you can do. Alex doesn't answer them for you:

- **ID numbers:** your NIK (the KTP number), and the numbers of your NPWP, family card (KK), BPJS, driver's license (SIM) and passport. Your NIK is sixteen digits that hold your area code and your date of birth, as [Detik explains, quoting the civil registry (Dukcapil)](https://news.detik.com/berita/d-8191210/mengenal-struktur-nik-ktp-dan-arti-di-balik-16-digit-kodenya). A question such as "Jenis SIM" (which license you hold) asks what you have, not your number, so Alex treats it as an ordinary question.
- **What's on your KTP about you:** your KTP holds your religion, marital status, blood type, place and date of birth and more, as [Hukumonline describes under Law 24/2013](https://www.hukumonline.com/klinik/a/apakah-ktp-merupakan-data-pribadi-yang-dilindungi-lt5c8b573e224de/). Alex leaves your religion, marital status, gender and nationality to you.
- **Ethnicity (suku):** your ethnic group is yours to give.
- **Your body:** height, weight and blood type. Indonesia's [Personal Data Protection Law 27/2022](https://id.wikisource.org/wiki/Undang-Undang_Republik_Indonesia_Nomor_27_Tahun_2022) (article 4) counts health data as a specific kind of personal data.
- **Family and birth:** your mother's and father's names, your date of birth, your age and your place of birth.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the field's own label from the form, such as NIK or Agama. You type those answers yourself, in the browser window, before you click the send button.

Why not just save them once and fill them every time? Because they are exactly the details you would least want leaked, and the ones that are easiest to get wrong without you noticing:

- **ID numbers and dates of birth are never stored.** Alex has never kept government ID numbers or dates of birth, and that hasn't changed for Indonesia. What Alex never keeps can't leak from Alex's data, and Alex never fills them in for you.
- **Answers to sensitive questions are never stored either.** When Alex recognizes a question as asking for your religion, your mother's name, your height or another of these, it never saves your answer and never asks an AI model to draft one.
- **US equal-opportunity answers stay on US forms.** If you saved answers to US voluntary self-identification questions, Alex uses them only on forms for jobs it places in the United States. An Indonesian form's gender question is always yours to answer.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders such as `{{phone.primary}}` instead of your contact details and addresses, and Alex puts the real values in on your computer. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

Nothing about this release changes the most important rule: **Alex never submits an application.** Alex stops before the final button (such as "Kirim"), shows you what it filled in and where each answer came from, and lists what you still need to fill in yourself. You check everything in the browser window and click the button when you are ready.

The browser agent is also optional. If you would rather fill Indonesian forms by hand, Alex still writes your tailored resume and cover letter, and you send them yourself.

## Not yet checked by someone in Indonesia

We built Indonesia's support from public sources: Indonesian law on the KTP and on personal data, the civil registry, the tax office, BPJS, and guides to Indonesian job sites. Each source is listed in Alex's code with the date we looked it up. Some of those pages couldn't be read automatically, and the Indonesian labels haven't been checked yet by someone who lives in Indonesia and fills these forms.

That is why Your details shows a note when Indonesia is your home country: "These details for Indonesia haven't been checked by someone who lives there yet." Next to it is a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing.

If you live in Indonesia and something looks wrong, such as a field Alex doesn't recognize, a label it misreads, or a question it should have left to you, please tell us. A one-line email with the field's label helps.

## What's next

Indonesia is the sixth country Alex supports, after the United States, India, Japan, Brazil and Egypt. Each new country comes as its own release, researched from its own sources and announced here on the blog. We plan to add Vietnam next.

## In short

Alex now fills Indonesian job application forms with your full name, email, mobile number, your home address with its city, province and postal code, and the address on your KTP from the one you marked, in Indonesian or English. It leaves your NIK and other ID numbers, religion, ethnicity, marital status, gender, nationality, height, weight, blood type, your parents' names, and your date and place of birth for you to fill in yourself, and never keeps your ID numbers or date of birth. It still never clicks the send button.

[Download Alex](/download) to try it on your next application in Indonesia, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
