---
title: 'Alex now works for job applications in Rwanda'
description: 'Alex now fills job forms in Rwanda, in English or French, with your province and district. Your national ID, TIN and RSSB numbers stay with you.'
date: 2026-12-27
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-rwanda'
translatedFrom: null
draft: false
---

Alex could already write your CV and cover letter in English or French, but filling in an application form in Rwanda was still up to you. Those forms can ask for your names, your province, district, sector and cell, your national ID or RSSB number, and sometimes your father's and mother's names.

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Rwanda

**Your details, with Rwanda as home.** In Settings, or during the first setup, you can pick Rwanda as your home country. Alex then asks your address the way forms there do: street, district, city and province. The City of Kigali is in the list beside [the four provinces](https://en.wikipedia.org/wiki/Districts_of_Rwanda). There is no postcode to fill in, because [Rwanda doesn't use them](https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/rwaEn.pdf).

**Alex knows when a job is in Rwanda.** Alex works out a job's country from the posting's location, such as "Kigali", "Musanze" or "Huye", and from sites whose address ends in `.rw`. "RW" alone isn't enough, since it is also a part of addresses in Indonesia. Neither is "Eastern Province" or "Nyanza" with nothing beside it, because other countries have them too.

**Province and district, each in its place.** "Province/Kigali City", as [one district's application form](https://www.nyabihu.gov.rw/fileadmin/user_upload/nyabihu/Announcements/Application_form_English.pdf) writes it, gets your province, and "District" your district. On a French form the province is written in French, such as "Province de l'Est". The sector, the cell and the village aren't in Your details, so Alex asks you. The same goes for a P.O. box or a plot number.

**Your names, all of them.** "Names", "Full names" and "Name of the applicant" get your whole name. A referee's name, email or phone is never filled with yours.

**The pay you want, not the pay you have.** "Expected salary" gets the pay you want from Your details, when the form asks for it in the currency and period you saved. "Current salary" is always asked, and so is "Salary" alone, since it can mean what you earn now. If you saved an amount per month in RWF and a form wants it per year, in dollars or in thousands, Alex asks.

**Permission to work.** A question about working in Rwanda is answered only from a permission you saved for Rwanda. One saved for a neighbouring country doesn't count, and a question about the whole East African Community is always asked.

**What else Alex fills in.** When you choose "Fill it for me", Alex fills your email and phone. A home phone or an office phone isn't filled with your mobile. Next to every answer, the review shows where it came from.

**Your CV.** Exported resumes for a job in Rwanda use [A4 paper](https://en.wikipedia.org/wiki/ISO_216), unless you chose a paper size in Settings. The advice we found disagrees: [one guide](https://africarrieres.com/rwanda/en/guide/pratique/rediger-cv) calls an age or date of birth common, while [another](https://mctaba.com/learn/rwanda/developer-cv-rwanda) says to leave out the photo, date of birth, marital status and ID number. Alex leaves all of them out.

## What Alex leaves to you, and why

- **ID numbers and accounts:** your national ID, TIN and RSSB numbers, your passport and driving licence numbers, and your bank or mobile money account.
- **Who you are:** your sex, nationality or citizenship, origins, religion, politics and sexual orientation.
- **Your health and family:** a disability, your health or HIV status, pregnancy, your date and place of birth, your age, your marital status, your children, your parents' and spouse's names, your next of kin and an emergency contact.
- **Your situation:** a criminal record, a work or residence permit, refugee status, and an economic category such as Ubudehe.

The law is on your side here. Rwanda's [Labour Law of 2018](https://www.minijust.gov.rw/fileadmin/user_upload/Minijust/Publications/Laws/Labour_law_2018.pdf) forbids an employer to discriminate, and names family, sex, region, economic category, religion, opinion, language and disability among the grounds. The [data protection law](https://dpo.gov.rw/dpp-law/general-provisions) counts your health, criminal and medical records, social origin, beliefs, political opinions and family details as sensitive. The rest of the list is Alex's own rule.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Alex is built never to keep government ID numbers, payment details or dates of birth. A Rwandan national ID number [holds your year of birth and your sex](https://documents1.worldbank.org/curated/en/257581546882856591/pdf/128624-REVISED-PUBLIC-Rwanda-ID4D-Diagnostic-01042019.pdf), one more reason to type it only where it is needed.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Submit application"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes.

## Not yet checked by someone in Rwanda

We built this support from public sources, such as the laws and the district's form above. Each is listed in Alex's code with the date we read it. We found no source for the length of an RSSB number. Nobody who lives in Rwanda and fills these forms has checked the labels yet. Alex doesn't read forms in Kinyarwanda, so expect it to ask you much more there.

That is why Your details shows a note when Rwanda is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps.

## What's next

This release also adds [Madagascar](/blog/alex-in-madagascar), [Seychelles](/blog/alex-in-seychelles), [Vanuatu](/blog/alex-in-vanuatu), [Burundi](/blog/alex-in-burundi), [Djibouti](/blog/alex-in-djibouti) and [the Comoros](/blog/alex-in-comoros). Alex already works across the border in the [Democratic Republic of the Congo](/blog/alex-in-dr-congo).

## In short

Alex now fills job forms in Rwanda with your names, email, phone, the pay you want, and your address with its district and province. Your sector, cell, village and current pay are asked. Your national ID, TIN and RSSB numbers, your marital status and other personal answers stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in Rwanda, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
