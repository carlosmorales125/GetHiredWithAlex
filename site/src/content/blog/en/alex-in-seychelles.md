---
title: 'Alex now works for job applications in Seychelles'
description: 'Alex now fills job forms in Seychelles, in English or French, with your district and island. Your NIN and other personal answers stay with you.'
date: 2026-12-27
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-seychelles'
translatedFrom: null
draft: false
---

Alex could already write your CV and cover letter in English or French, but filling in an application form in Seychelles was still up to you. Those forms can ask for your surname and first names, your residential address, your National Identity Number, and often your nationality, your marital status or your next of kin.

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Seychelles

**Your details, with Seychelles as home.** In Settings, or during the first setup, you can pick Seychelles as your home country. Alex then asks your address the way it is written there: street, district, town and island. There is no postal code to fill in, because [addresses there have none](https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/sycEn.pdf).

**District and island, each in its place.** "District" gets the district you saved, also from a list that writes "Roche Caiman" without its accent, and "Island" gets Mahé, Praslin or La Digue. A "Preferred district" is about the job, so Alex asks you. A village, a P.O. box and a field that asks "Residential / Postal Address" together are asked too.

**Alex knows when a job is in Seychelles.** Alex works out a job's country from the posting's location, such as "Victoria, Mahé", "Praslin" or "Anse Royale". "SC" alone isn't enough, since "Charleston, SC" is in South Carolina and "Florianópolis, SC" in Brazil. "Victoria" with nothing beside it isn't either, unless the posting is on a `.sc` site.

**Your first names, all of them.** "First Names" and "Forenames" get every given name you saved, and "First Name" only the first. "Surname at Birth" and "Former Names" are left to you, never filled with the name you go by.

**The pay you want, in rupees.** "Expected Salary" gets the pay you want from Your details, if you saved it in Seychelles rupees. If a form wants another currency, an amount in thousands, or a yearly amount when you saved a monthly one, Alex asks. "Current Salary", "Gross Salary/Year" and "Salary" alone are always asked, since they can mean what you earn now.

**Your right to work.** "Do you have the legal right to work in Seychelles?" is answered only if you saved your answer for Seychelles itself. A question about another country, or about a group of countries such as COMESA or SADC, is asked.

**What else Alex fills in.** When you choose "Fill it for me", Alex fills your email and phone. A home telephone or a work phone isn't filled with your mobile. Next to every answer, the review shows where it came from.

**Your CV.** Exported resumes for a job in Seychelles use [A4 paper](https://en.wikipedia.org/wiki/ISO_216), unless you chose a paper size in Settings. [One career site](https://africarrieres.com/seychelles/en/guide/pratique/rediger-cv) advises against giving your date of birth, marital status or nationality, and against a photo unless you are asked for one. Alex leaves them out.

## What Alex leaves to you, and why

- **ID numbers and bank details:** your National Identity Number (NIN), your tax and pension fund numbers, your passport and driving licence numbers, a work permit number, and your bank account.
- **Who you are:** your title (Mr, Mrs or Ms), gender, nationality, race, religion, politics, union membership and sexual orientation, and whether you are Seychellois.
- **Your health and family:** a disability, your health or HIV status, pregnancy, your date and country of birth, your age, your marital status, your children, your name at birth, and your next of kin.
- **Your situation:** convictions and police certificates, a residence or work permit, and military service.

There is good reason for this list. When the Employment Act was amended in 2006, [the newspaper Nation listed the grounds of discrimination it was to cover](https://www.nation.sc/archive/213401/new-labour-measures-to-protect-workers): age, gender, race, colour, nationality, religion, HIV status, sexual orientation and political affiliation. The [Data Protection Act of 2023](https://www.gazette.sc/sites/default/files/2023-12/Act%2024%20-%202023%20-%20Data%20Protection%20Act%202023.pdf) gives sensitive personal data extra protection. The rest of the list is Alex's own rule.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Alex is built never to keep government ID numbers, payment details or dates of birth. That goes for your NIN, however a form writes its name.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Submit application"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes. Many employers in Seychelles offer their form as a PDF to print or email. Alex fills forms on web pages, not PDFs, so there you would copy the answers yourself.

## Not yet checked by someone in Seychelles

We built this support from public sources, such as the application forms of the [public service](https://jobo.sc/wp-content/uploads/2024/02/Dept_Legal_Affairs_Employment_Application_Form.pdf) and the [revenue commission](https://www.src.gov.sc/wp-content/uploads/2022/12/Employment-Application-Form.pdf). Each is listed in Alex's code with the date we read it. We couldn't open the text of the Employment Act itself. Nobody who lives in Seychelles and fills these forms has checked the labels yet.

Alex doesn't read forms in Seychellois Creole: it asks you about labels it can't read, and never clicks a button in a language it doesn't know.

That is why Your details shows a note when Seychelles is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps.

## What's next

This release also adds [Madagascar](/blog/alex-in-madagascar), [Vanuatu](/blog/alex-in-vanuatu), [Burundi](/blog/alex-in-burundi), [Rwanda](/blog/alex-in-rwanda), [Djibouti](/blog/alex-in-djibouti) and [the Comoros](/blog/alex-in-comoros). Alex already works in other countries whose forms come in English and French, such as [Cameroon](/blog/alex-in-cameroon) and [Canada](/blog/alex-in-canada).

## In short

Alex now fills job forms in Seychelles with your surname, first names, email, phone, the pay you want in rupees, and your address with its district and island. Your home phone, postal address and current pay are asked. Your NIN, nationality, marital status, next of kin and other personal answers stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in Seychelles, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
