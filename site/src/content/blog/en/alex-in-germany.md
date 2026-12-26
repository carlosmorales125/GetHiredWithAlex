---
title: 'Alex now works for job applications in Germany'
description: 'Alex now fills German job forms in German or English: Vorname, Name, Straße and Hausnummer apart. Your Steuer-ID, IBAN and Anrede stay with you.'
date: 2026-12-19
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-germany'
translatedFrom: null
draft: false
---

Alex could already write your Lebenslauf and Anschreiben in German, but filling in a German application form was another matter. German forms split your name into "Vorname" and a bare "Name" that means your family name. They often ask for your street and house number in two fields, or in one. And many ask things a US form never does: your Anrede (Herr or Frau), your date of birth, your nationality, your Familienstand, your Konfession and your Steuer-ID.

This release changes that. Alex now fills in what it can from your details and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Germany

**Your details, with Germany as home.** In Settings, or during the first setup, you can pick Germany as your home country. Alex then checks phone numbers and tells you when a number doesn't look like a German one. A German address has its street, house number, five-digit PLZ and town in their own fields.

**Alex knows when a job is in Germany.** When you add a job, Alex works out its country from the posting's location, such as "Berlin" or "München", and from the site, such as an address ending in `.de`.

**Form labels in German and English.** Alex recognizes the fields of a German form in German and in English, such as "Vorname", "PLZ" or "Gehaltsvorstellung" (desired salary).

**Your name.** A field called "Vorname" gets your given name. A field called just "Name" next to a "Vorname" gets your family name, and one called "Vollständiger Name" gets both.

**Street and house number.** When a form has "Straße" and "Hausnummer", each gets its own part ("Musterstraße" and "12a"). When it has one field for both, such as "Straße und Hausnummer", Alex writes the street first, then the number.

**What Alex fills in.** When you choose "Fill it for me", Alex fills the fields it has a clear answer for in Your details: your name, email, phone number, the pay you want, and your address with its PLZ and town. A field for your academic title ("Dr.", "Prof.") is asked, never guessed from anything else. A field for the pay at your current or last job is yours to answer; Alex never puts the pay you want there. Next to every answer, the review shows where it came from.

**Your resume, for a German job.** Exported resumes for a job in Germany use [A4 paper, as in most countries outside North America](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), unless you chose a paper size in Settings. StepStone says [a photo is not required](https://www.stepstone.de/magazin/artikel/bewerbungsfoto), yet in Germany it is still the rule rather than the exception, and that [giving your date of birth is voluntary](https://www.stepstone.de/magazin/artikel/persoenliche-daten-lebenslauf). So the review adds a note for Germany: if employers there expect a photo or date of birth, add them yourself. Alex never keeps your date of birth and leaves both out.

## What Alex leaves to you, and why

Some questions on German forms are about who you are, not what you can do. Alex doesn't answer them for you:

- **ID numbers and bank details:** your Steuer-ID, your Sozialversicherungsnummer, your ID card and passport numbers, your driving licence number, and your IBAN or other bank details.
- **Who you are:** your Anrede (Herr, Frau, divers), gender, nationality, residence permit, and your religion or Konfession, including Kirchensteuer.
- **Family:** your Familienstand, your children and questions about your relatives.
- **Your health and birth:** a Schwerbehinderung, your health, your date of birth, your age, your place of birth, and the photo some forms ask for.
- **Other people:** your emergency contacts. These are someone else's details, so Alex never fills them with yours.

The [Federal Anti-Discrimination Agency's guide for applicants](https://www.antidiskriminierungsstelle.gov.de/SharedDocs/downloads/DE/publikationen/Leitfaeden/leitfaden_fair_in_den_job.pdf?__blob=publicationFile&v=3) reports that applicants are still asked about their age, marital status, nationality, religion, a severe disability, children and pregnancy. Yet the [Allgemeines Gleichbehandlungsgesetz (AGG)](https://dejure.org/gesetze/AGG/1.html) aims to prevent disadvantage over ethnic origin, sex, religion or belief, disability, age and sexual identity, and [Article 9 of the GDPR](https://dsgvo-gesetz.de/art-9-dsgvo/) treats data such as health, religion, ethnic origin and union membership as a special category.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the field's own label from the form, such as Anrede or Steuer-ID. You type those answers yourself, in the browser window, before you click the send button.

Why not just save them once and fill them every time? Because they are exactly the details you would least want leaked, and the ones that are easiest to get wrong without you noticing:

- **ID numbers, bank details and dates of birth are never stored.** Alex is built never to keep government ID numbers, payment details or dates of birth, and that hasn't changed for Germany. Alex recognizes a Steuer-ID, a Sozialversicherungsnummer and an IBAN by their check digits, and an ID card or passport number next to its name, and never keeps them. A number written like a phone in a phone field is taken as a phone. What Alex never keeps can't leak from Alex's data, and Alex never fills them in for you.
- **Answers to sensitive questions are never stored either.** When Alex recognizes a question as asking for your nationality, your Familienstand, your Konfession or another of these, it never saves your answer and never asks an AI model to draft one.
- **US equal-opportunity answers stay on US forms.** If you saved answers to US voluntary self-identification questions, Alex uses them only on forms for jobs it places in the United States. A German form's question about your gender or ethnic origin is always yours to answer.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders such as `{{phone.primary}}` instead of your contact details and addresses, and Alex puts the real values in on your computer. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

Nothing about this release changes the most important rule: **Alex never submits an application.** Alex stops before the final button (such as "Absenden"), shows you what it filled in and where each answer came from, and lists what you still need to fill in yourself. You check everything in the browser window and click the button when you are ready.

The browser agent is also optional: Alex still writes your tailored resume and cover letter if you would rather fill German forms by hand.

## Not yet checked by someone in Germany

We built Germany's support from public sources: the AGG, the GDPR, the Federal Anti-Discrimination Agency's guide and model form, Hamburg's data protection authority, StepStone and Indeed, and descriptions of the Steuer-ID and the Sozialversicherungsnummer. Each source is listed in Alex's code with the date we looked it up. We found no reputable source for the format of a passport number. The German and English labels haven't been checked yet by someone who lives in Germany and fills these forms.

That is why Your details shows a note when Germany is your home country: "These details for Germany haven't been checked by someone who lives there yet." Next to it is a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing.

If you live in Germany and something looks wrong, please tell us. A one-line email with the field's label helps.

## What's next

Germany is not alone. It comes in the same release as [Austria](/blog/alex-in-austria), [Switzerland](/blog/alex-in-switzerland), [Liechtenstein](/blog/alex-in-liechtenstein), [Luxembourg](/blog/alex-in-luxembourg) and [Belgium](/blog/alex-in-belgium), each with its own post, so Alex now works for job applications in all six. Since Alex 2.3.0, France, Monaco, Canada, Haiti, Ivory Coast and Senegal work too, and more French-speaking countries are on the way.

## In short

Alex now fills German job application forms with your name (Vorname and Name), email, phone number, the pay you want, and your street, house number, PLZ and town, in German or English. It leaves your Anrede, ID numbers, bank details, nationality, Familienstand, Konfession, health, photo, emergency contacts and date of birth to you, and never keeps your ID numbers, bank details or date of birth. It still never clicks the send button.

[Download Alex](/download) to try it on your next application in Germany, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
