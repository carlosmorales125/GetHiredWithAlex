---
title: 'Alex now works for job applications in Switzerland'
description: 'Alex now fills job forms in Switzerland. Your name and address go in the right fields; your “Civilité” and “Numéro AVS” stay with you.'
date: 2026-12-19
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-switzerland'
translatedFrom: null
draft: false
---

Swiss forms come in German, French and sometimes English, each with its own words: Vorname, Name, PLZ and Ort in German; Prénom, Nom, NPA and Localité in French. They also ask what a US form never asks: your Anrede or Civilité, your Zivilstand or état civil, your nationality, your permit and your AHV or AVS number.

Alex could already write your tailored resume and cover letter, but filling in the application form was still up to you. This release changes that. Alex now fills in what it can from your details and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Switzerland

**Your details, with Switzerland as home.** In Settings, or during the first setup, you can pick Switzerland as your home country. Alex then checks phone numbers and tells you when one doesn't look like a number from Switzerland. An address there has its street, house number, four-digit postal code (PLZ, NPA) and town in their own fields.

**Alex knows when a job is in Switzerland.** When you add a job, Alex works out its country from the posting's location, such as Zürich or Genève, and from the site, such as an address ending in `.ch`.

**Form labels.** Alex recognizes the fields of these forms in German, French or English, such as “Vorname”, “PLZ”, “NPA” and “Localité”.

**Your name, street and house number.** A field called “Vorname” or “Prénom” gets your given name, and one called “Name” or “Nom” your family name. When a form has “Straße” and “Hausnummer” apart, each gets its own part (for example “Rue du Rhône” and “42”); when one field asks for both, such as “Strasse und Hausnummer” and “Rue et numéro”, Alex writes them in the order used there.

**Swiss details.** A Swiss address is written street, house number, then a four-digit postal code (PLZ or NPA) and town. Your permit ([Ausweis B, C, L or G](https://www.ch.ch/de/aufenthaltsbewilligung-ubersicht-antrag-verlangerung/)) and your place of origin (Heimatort, lieu d'origine) are left to you, since each tells your nationality or your family. Alex does not read forms in Italian (Ticino): on them it fills less and asks more.

**What Alex fills in.** When you choose “Fill it for me”, Alex fills the fields it has a clear answer for in Your details: your name, email, phone number, the pay you want, and your address with its postal code and town. Next to every answer, the review shows where it came from.

Exported resumes for a job in Switzerland use [A4 paper, as in most countries outside North America](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), unless you chose a paper size in Settings. [jobs.ch says](https://www.jobs.ch/de/job-coach/wp-content/uploads/2024/06/faq-jobs.pdf) a photo in the resume is not required but often expected, that giving your age is likewise not required but often expected, and that marital status may be left out. So the review adds a note for Switzerland: if employers there expect a photo or date of birth, add them yourself. Alex never keeps your date of birth and leaves both out.

## What Alex leaves to you, and why

Some questions on forms in Switzerland are about who you are, not what you can do. Alex doesn't answer them for you:

- **ID numbers and bank details:** your AHV-Nummer and Numéro AVS, your ID card and passport numbers, your driving licence number, and your IBAN or other bank details.
- **Who you are:** your salutation (Anrede, Civilité), gender, nationality, residence or work permit (Ausweis B, C, L, G), and your religion (Religion).
- **Family:** your marital status (Zivilstand, état civil), your children and questions about your relatives.
- **Your health and birth:** a disability, your health, your date of birth, your age, your place of birth, and the photo some forms ask for.
- **Other people:** your emergency contacts. These are someone else's details, so Alex never fills them with yours.

The [Federal Data Protection and Information Commissioner](https://www.edoeb.admin.ch/edoeb/en/home/datenschutz/arbeit_wirtschaft/datenbearbeitung-arbeitgeber.html) says that under Article 328b of the Code of Obligations an employer may process only data about the suitability for the job, may ask only about qualifications and not general health, and that a photo can tell religion or race. [Article 9 of the GDPR](https://dsgvo-gesetz.de/art-9-dsgvo/) treats data such as health, religion and ethnic origin as a special category.

When a form asks any of these, Alex leaves the field empty and lists it under **“Fill these in yourself before you send”**, with the field's own label from the form, such as “Civilité” or “Numéro AVS”. You type those answers yourself, in the browser window, before you click the send button.

Why not just save them once and fill them every time? Because they are exactly the details you would least want leaked, and the ones that are easiest to get wrong without you noticing:

- **ID numbers, bank details and dates of birth are never stored.** Alex is built never to keep government ID numbers, payment details or dates of birth, and that hasn't changed with this release. Alex recognizes your AHV-Nummer and Numéro AVS, an IBAN and the numbers of ID cards and passports by their shape, their check digits or the name next to them, and never keeps them. What Alex never keeps can't leak from Alex's data, and Alex never fills them in for you.
- **Answers to sensitive questions are never stored either.** When Alex recognizes a question as asking for your nationality, your marital status, your religion or another of these, it never saves your answer and never asks an AI model to draft one.
- **US equal-opportunity answers stay on US forms.** If you saved answers to US voluntary self-identification questions, Alex uses them only on forms for jobs it places in the United States. A question about your gender or ethnic origin on a form in Switzerland is always yours to answer.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders such as `{{phone.primary}}` instead of your contact details and addresses, and Alex puts the real values in on your computer. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

Nothing about this release changes the most important rule: **Alex never submits an application.** Alex stops before the final button (such as “Absenden”), shows you what it filled in and where each answer came from, and lists what you still need to fill in yourself. You check everything in the browser window and click the button when you are ready.

The browser agent is also optional: Alex still writes your tailored resume and cover letter if you would rather fill forms by hand.

## Not yet checked by someone living in Switzerland

We built support for Switzerland from public sources: EDÖB, jobs.ch, ch.ch, BSV and GDPR. Each source is listed in Alex's code with the date we looked it up. The German, French and English labels haven't been checked yet by someone who lives in Switzerland and fills these forms.

“These details for Switzerland haven't been checked by someone who lives there yet.” That is why Your details shows this note when Switzerland is your home country. Next to it is a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing.

If you live in Switzerland and something looks wrong, please tell us. A one-line email with the field's label helps.

## What's next

Switzerland is not alone. It comes in the same release as [Germany](/blog/alex-in-germany), [Austria](/blog/alex-in-austria), [Liechtenstein](/blog/alex-in-liechtenstein), [Luxembourg](/blog/alex-in-luxembourg) and [Belgium](/blog/alex-in-belgium), each with its own post, so Alex now works for job applications in all six. Since Alex 2.3.0, France, Monaco, Canada, Haiti, Ivory Coast and Senegal work too, and more French-speaking countries are on the way.

## In short

Alex now fills job application forms in Switzerland with your name, email, phone number, the pay you want, and your street, house number, postal code and town, in German, French or English. It leaves your salutation, ID numbers, bank details, nationality, marital status, religion, health, photo, emergency contacts and date of birth to you, and never keeps your ID numbers, bank details or date of birth. It still never clicks the send button.

[Download Alex](/download) to try it on your next application in Switzerland, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
