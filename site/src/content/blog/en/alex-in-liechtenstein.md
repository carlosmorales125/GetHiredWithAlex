---
title: 'Alex now works for job applications in Liechtenstein'
description: 'Alex now fills job forms in Liechtenstein. Your name and address go in the right fields; your “Anrede” and “AHV-Nummer” stay with you.'
date: 2026-12-19
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-liechtenstein'
translatedFrom: null
draft: false
---

Liechtenstein's forms are in German, sometimes in English, and ask what other German-language forms ask: your Anrede, your Staatsangehörigkeit, your Zivilstand, your Aufenthaltsbewilligung and your AHV-Nummer.

Alex could already write your tailored resume and cover letter, but filling in the application form was still up to you. This release changes that. Alex now fills in what it can from your details and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Liechtenstein

**Your details, with Liechtenstein as home.** In Settings, or during the first setup, you can pick Liechtenstein as your home country. Alex then checks phone numbers and tells you when one doesn't look like a number from Liechtenstein. An address there has its street, house number, four-digit postal code (PLZ) and town in their own fields.

**Alex knows when a job is in Liechtenstein.** When you add a job, Alex works out its country from the posting's location, such as Vaduz or Schaan, and from the site, such as an address ending in `.li`.

**Form labels.** Alex recognizes the fields of these forms in German or English, such as “Vorname”, “PLZ” and “Gehaltsvorstellung”.

**Your name, street and house number.** A field called “Vorname” gets your given name, and one called “Nachname” your family name. When a form has “Straße” and “Hausnummer” apart, each gets its own part (for example “Städtle” and “7b”); when one field asks for both, such as “Straße und Hausnummer”, Alex writes them in the order used there.

**Liechtenstein's insured number.** The insured person's number (Versicherten-Nummer) of the AHV-IV-FAK has [at most twelve digits and no published check](https://www.ahv.li/fileadmin/user_upload/Dokumente/Online-Schalter/FORM/AHV-IV-FAK-FORM-1-04-2023--Lohndeklaration_2023.pdf), so Alex can't tell it by its shape. Alex refuses it next to its name, such as AHV-Nummer, never keeps it and never fills it in. Your place of origin (Heimatort) and your Aufenthaltsbewilligung are left to you too.

**What Alex fills in.** When you choose “Fill it for me”, Alex fills the fields it has a clear answer for in Your details: your name, email, phone number, the pay you want, and your address with its postal code and town. Next to every answer, the review shows where it came from.

Exported resumes for a job in Liechtenstein use [A4 paper, as in most countries outside North America](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), unless you chose a paper size in Settings. No reputable source we found says whether employers in Liechtenstein expect a photo or date of birth on a resume, so the review adds no note for Liechtenstein, and Alex leaves both out.

## What Alex leaves to you, and why

Some questions on forms in Liechtenstein are about who you are, not what you can do. Alex doesn't answer them for you:

- **ID numbers and bank details:** your AHV-Nummer, your ID card and passport numbers, your driving licence number, and your IBAN or other bank details.
- **Who you are:** your salutation (Anrede), gender, nationality, residence or work permit (Aufenthaltsbewilligung), and your religion (Konfession).
- **Family:** your marital status (Zivilstand), your children and questions about your relatives.
- **Your health and birth:** a disability, your health, your date of birth, your age, your place of birth, and the photo some forms ask for.
- **Other people:** your emergency contacts. These are someone else's details, so Alex never fills them with yours.

The [GDPR applies in Liechtenstein](https://www.linklaters.com/en/insights/data-protected/data-protected---liechtenstein) through the EEA Agreement, and its [Article 9](https://dsgvo-gesetz.de/art-9-dsgvo/) treats data such as health, religion, ethnic origin and union membership as a special category. The Datenschutzstelle supervises it.

When a form asks any of these, Alex leaves the field empty and lists it under **“Fill these in yourself before you send”**, with the field's own label from the form, such as “Anrede” or “AHV-Nummer”. You type those answers yourself, in the browser window, before you click the send button.

Why not just save them once and fill them every time? Because they are exactly the details you would least want leaked, and the ones that are easiest to get wrong without you noticing:

- **ID numbers, bank details and dates of birth are never stored.** Alex is built never to keep government ID numbers, payment details or dates of birth, and that hasn't changed with this release. Alex recognizes your AHV-Nummer, an IBAN and the numbers of ID cards and passports by their shape, their check digits or the name next to them, and never keeps them. What Alex never keeps can't leak from Alex's data, and Alex never fills them in for you.
- **Answers to sensitive questions are never stored either.** When Alex recognizes a question as asking for your nationality, your marital status, your religion or another of these, it never saves your answer and never asks an AI model to draft one.
- **US equal-opportunity answers stay on US forms.** If you saved answers to US voluntary self-identification questions, Alex uses them only on forms for jobs it places in the United States. A question about your gender or ethnic origin on a form in Liechtenstein is always yours to answer.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders such as `{{phone.primary}}` instead of your contact details and addresses, and Alex puts the real values in on your computer. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

Nothing about this release changes the most important rule: **Alex never submits an application.** Alex stops before the final button (such as “Absenden”), shows you what it filled in and where each answer came from, and lists what you still need to fill in yourself. You check everything in the browser window and click the button when you are ready.

The browser agent is also optional: Alex still writes your tailored resume and cover letter if you would rather fill forms by hand.

## Not yet checked by someone living in Liechtenstein

We built support for Liechtenstein from public sources: AHV-IV-FAK, Linklaters and GDPR. Each source is listed in Alex's code with the date we looked it up. The German and English labels haven't been checked yet by someone who lives in Liechtenstein and fills these forms.

“These details for Liechtenstein haven't been checked by someone who lives there yet.” That is why Your details shows this note when Liechtenstein is your home country. Next to it is a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing.

If you live in Liechtenstein and something looks wrong, please tell us. A one-line email with the field's label helps.

## What's next

Liechtenstein is not alone. It comes in the same release as [Germany](/blog/alex-in-germany), [Austria](/blog/alex-in-austria), [Switzerland](/blog/alex-in-switzerland), [Luxembourg](/blog/alex-in-luxembourg) and [Belgium](/blog/alex-in-belgium), each with its own post, so Alex now works for job applications in all six. Since Alex 2.3.0, France, Monaco, Canada, Haiti, Ivory Coast and Senegal work too, and more French-speaking countries are on the way.

## In short

Alex now fills job application forms in Liechtenstein with your name, email, phone number, the pay you want, and your street, house number, postal code and town, in German or English. It leaves your salutation, ID numbers, bank details, nationality, marital status, religion, health, photo, emergency contacts and date of birth to you, and never keeps your ID numbers, bank details or date of birth. It still never clicks the send button.

[Download Alex](/download) to try it on your next application in Liechtenstein, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
