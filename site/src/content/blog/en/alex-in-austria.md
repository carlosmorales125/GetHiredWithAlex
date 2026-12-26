---
title: 'Alex now works for job applications in Austria'
description: 'Alex now fills job forms in Austria. Your name and address go in the right fields; your “Anrede” and “SV-Nummer” stay with you.'
date: 2026-12-19
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-austria'
translatedFrom: null
draft: false
---

Austrian application forms speak German, and they have their own words: Vorname and Nachname, PLZ and Ort, and questions a US form never asks, such as your Anrede, your Staatsbürgerschaft, your Religionsbekenntnis or your SV-Nummer.

Alex could already write your tailored resume and cover letter, but filling in the application form was still up to you. This release changes that. Alex now fills in what it can from your details and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Austria

**Your details, with Austria as home.** In Settings, or during the first setup, you can pick Austria as your home country. Alex then checks phone numbers and tells you when one doesn't look like a number from Austria. An address there has its street, house number, four-digit postal code (PLZ) and town in their own fields.

**Alex knows when a job is in Austria.** When you add a job, Alex works out its country from the posting's location, such as Wien or Vienna, and from the site, such as an address ending in `.at`.

**Form labels.** Alex recognizes the fields of these forms in German or English, such as “Vorname”, “PLZ” and “Gehaltsvorstellung”.

**Your name, street and house number.** A field called “Vorname” gets your given name, and one called “Nachname” your family name. When a form has “Straße” and “Hausnummer” apart, each gets its own part (for example “Mariahilfer Straße” and “12”); when one field asks for both, such as “Straße und Hausnummer”, Alex writes them in the order used there.

**Military and civilian service.** Forms in Austria sometimes ask about Präsenzdienst or Zivildienst. [Only men are called up](https://www.oesterreich.gv.at/themen/gesetze_und_recht/wehrpflicht-und-zivildienst/stellung/Seite.130001.html), so the answer would tell your gender, and Alex leaves it to you. A line about it in your resume stays, because it is work experience and Alex never removes it.

**What Alex fills in.** When you choose “Fill it for me”, Alex fills the fields it has a clear answer for in Your details: your name, email, phone number, the pay you want, and your address with its postal code and town. Next to every answer, the review shows where it came from.

Exported resumes for a job in Austria use [A4 paper, as in most countries outside North America](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), unless you chose a paper size in Settings. [karriere.at says](https://www.karriere.at/c/a/lebenslauf-persoenliche-daten) a photo in the resume is still usual in Austria but not required, and that giving your date of birth is voluntary. So the review adds a note for Austria: if employers there expect a photo or date of birth, add them yourself. Alex never keeps your date of birth and leaves both out.

## What Alex leaves to you, and why

Some questions on forms in Austria are about who you are, not what you can do. Alex doesn't answer them for you:

- **ID numbers and bank details:** your SV-Nummer, your ID card and passport numbers, your driving licence number, and your IBAN or other bank details.
- **Who you are:** your salutation (Anrede), gender, nationality, residence or work permit (Aufenthaltstitel), and your religion (Religionsbekenntnis).
- **Family:** your marital status (Familienstand), your children and questions about your relatives.
- **Your health and birth:** a disability, your health, your date of birth, your age, your place of birth, and the photo some forms ask for.
- **Other people:** your emergency contacts. These are someone else's details, so Alex never fills them with yours.

The [Equal Treatment Act (GlBG)](https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=20003395&Paragraf=17) forbids putting applicants at a disadvantage over ethnic origin, religion or belief, age or sexual orientation, and [karriere.at](https://www.karriere.at/c/a/unzulaessige-fragen) lists questions about marriage, children, religion, ethnic origin and age as not allowed. [Article 9 of the GDPR](https://dsgvo-gesetz.de/art-9-dsgvo/) treats data such as health, religion, ethnic origin and union membership as a special category.

When a form asks any of these, Alex leaves the field empty and lists it under **“Fill these in yourself before you send”**, with the field's own label from the form, such as “Anrede” or “SV-Nummer”. You type those answers yourself, in the browser window, before you click the send button.

Why not just save them once and fill them every time? Because they are exactly the details you would least want leaked, and the ones that are easiest to get wrong without you noticing:

- **ID numbers, bank details and dates of birth are never stored.** Alex is built never to keep government ID numbers, payment details or dates of birth, and that hasn't changed with this release. Alex recognizes your SV-Nummer, an IBAN and the numbers of ID cards and passports by their shape, their check digits or the name next to them, and never keeps them. What Alex never keeps can't leak from Alex's data, and Alex never fills them in for you.
- **Answers to sensitive questions are never stored either.** When Alex recognizes a question as asking for your nationality, your marital status, your religion or another of these, it never saves your answer and never asks an AI model to draft one.
- **US equal-opportunity answers stay on US forms.** If you saved answers to US voluntary self-identification questions, Alex uses them only on forms for jobs it places in the United States. A question about your gender or ethnic origin on a form in Austria is always yours to answer.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders such as `{{phone.primary}}` instead of your contact details and addresses, and Alex puts the real values in on your computer. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

Nothing about this release changes the most important rule: **Alex never submits an application.** Alex stops before the final button (such as “Absenden”), shows you what it filled in and where each answer came from, and lists what you still need to fill in yourself. You check everything in the browser window and click the button when you are ready.

The browser agent is also optional: Alex still writes your tailored resume and cover letter if you would rather fill forms by hand.

## Not yet checked by someone living in Austria

We built support for Austria from public sources: GlBG, AMS, karriere.at, oesterreich.gv.at and GDPR. Each source is listed in Alex's code with the date we looked it up. The German and English labels haven't been checked yet by someone who lives in Austria and fills these forms.

“These details for Austria haven't been checked by someone who lives there yet.” That is why Your details shows this note when Austria is your home country. Next to it is a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing.

If you live in Austria and something looks wrong, please tell us. A one-line email with the field's label helps.

## What's next

Austria is not alone. It comes in the same release as [Germany](/blog/alex-in-germany), [Switzerland](/blog/alex-in-switzerland), [Liechtenstein](/blog/alex-in-liechtenstein), [Luxembourg](/blog/alex-in-luxembourg) and [Belgium](/blog/alex-in-belgium), each with its own post, so Alex now works for job applications in all six. Since Alex 2.3.0, France, Monaco, Canada, Haiti, Ivory Coast and Senegal work too, and more French-speaking countries are on the way.

## In short

Alex now fills job application forms in Austria with your name, email, phone number, the pay you want, and your street, house number, postal code and town, in German or English. It leaves your salutation, ID numbers, bank details, nationality, marital status, religion, health, photo, emergency contacts and date of birth to you, and never keeps your ID numbers, bank details or date of birth. It still never clicks the send button.

[Download Alex](/download) to try it on your next application in Austria, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
