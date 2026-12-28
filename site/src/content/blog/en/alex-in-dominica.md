---
title: 'Alex now works for job applications in Dominica'
description: 'Alex now fills job forms in Dominica, with your parish and pay in EC dollars, and never confuses it with the Dominican Republic. Your IDs stay with you.'
date: 2026-12-28
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-dominica'
translatedFrom: null
draft: false
---

Alex could already write your resume and cover letter for a job in Dominica, but the application form was still up to you. Forms there can ask personal things before they get to your work. [The Electoral Office's application form](https://electoraloffice.gov.dm/images/docs/enrollment_officer_application_form.docx), for example, asks for your age, your constituency and your polling district.

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Dominica

**Your details, with Dominica as home.** In Settings, or during the first setup, you can pick Dominica as your home country. Alex then asks for your street, your town and one of the ten parishes.

**Dominica is not the Dominican Republic.** Alex keeps the two apart everywhere: in a job's location, in a list of countries and in a question about your right to work. "Roseau, Dominica" and "Portsmouth, Dominica" are in Dominica, while "Santo Domingo, Dominica" is read as the Dominican Republic, its name cut short. "Roseau, MN" stays in Minnesota. If a form's list offers only the Dominican Republic, Alex asks you.

**Your address, without a postcode.** "Parish" gets the parish you live in, and "City/Town" your town. Addresses in Dominica [end with the town](https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/dmaEn.pdf), so Alex doesn't ask you for a postcode. Your constituency, polling district, village and a P.O. box aren't in Your details, so Alex asks you.

**The pay you want, not the pay you have.** "Expected monthly salary (EC$)" gets the pay you want from Your details, when you saved it by the month and in Eastern Caribbean dollars. A bare "$" is asked, because it may mean US dollars. So is a field that doesn't say whether it means a month or a year. Gross and net pay are asked, and so is your current salary.

**Permission to work.** A plain question such as "Do you have the right to work in Dominica?" is answered only from a permission you saved for Dominica. One saved for the Dominican Republic doesn't count. Questions about CARICOM, the OECS or a skills certificate are never answered for you, because free movement depends on your nationality and papers.

**What else Alex fills in.** When you choose "Fill it for me", Alex fills your name, email and mobile. A home or work number isn't filled with your mobile, and a referee's name or phone is never filled with yours. Next to every answer, the review shows where it came from.

**Your resume.** Exported resumes for a job in Dominica use A4 paper, unless you chose a paper size in Settings. Alex leaves out your date of birth and a photo. We found no reliable source on what employers there expect, so if one asks for either, add it yourself.

## What Alex leaves to you, and why

- **ID numbers and accounts:** your Social Security and tax numbers, your voter ID, your work permit, passport and driver's license numbers, and your bank account.
- **Who you are:** your title, age, gender, race, religion, politics, date and place of birth, and whether you are Kalinago.
- **Your citizenship:** questions such as "Are you a citizen of Dominica?" or "Are you a CARICOM national?", and how you became a citizen.
- **Your health and family:** a disability, your marital status, your partner, your parents and children, and your next of kin.
- **Your situation:** convictions, a police record and debts.

We couldn't read the text of Dominica's labor laws, so we don't tell you here what an employer may ask. The list is Alex's own rule: these are personal facts that you should decide about yourself, form by form.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Alex is built never to keep government ID numbers, payment details or dates of birth. An answer you type under a label such as "Social Security No." is not saved for next time. The same goes for your tax number, which has [up to six digits and a check digit](https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/Dominica-TIN.pdf).

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Submit application"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes. The Electoral Office's form is a Word file, and Alex doesn't fill those. Your resume and cover letter are ready for them all the same.

## Not yet checked by someone in Dominica

We built this support from public sources, such as the Electoral Office's form, the tax number sheet and the postal union's address sheet. We found no private employer's form. Each source is listed in Alex's code with the date we read it. Nobody who lives in Dominica and fills these forms has checked the labels yet.

Alex doesn't read forms in Kwéyòl. It asks you about labels it can't read, and never clicks a button in Kwéyòl. If an AI model suggests where one of your details belongs, the review marks it "Placed by AI".

That is why Your details shows a note when Dominica is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps.

## What's next

This release also adds [Antigua and Barbuda](/blog/alex-in-antigua-and-barbuda), [Saint Kitts and Nevis](/blog/alex-in-saint-kitts-and-nevis) and [Saint Lucia](/blog/alex-in-saint-lucia), and eight more English-speaking countries in the Caribbean. Alex already works in [Canada](/blog/alex-in-canada), [the United Kingdom](/blog/alex-in-the-uk) and [the Dominican Republic](/blog/alex-in-dominican-republic), and more English-speaking countries are planned.

## In short

Alex now fills job forms in Dominica with your name, email, mobile, address, parish and the pay you want in EC dollars, and never takes the country for the Dominican Republic. Your constituency and a bare "$" are asked. Your Social Security number, citizenship and other personal answers stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in Dominica, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
