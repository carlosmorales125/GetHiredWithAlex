---
title: 'Alex now works for job applications in Belize'
description: 'Alex now fills job forms in Belize, with your district and the pay you want. Your Social Security number and police record stay with you.'
date: 2026-12-28
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-belize'
translatedFrom: null
draft: false
---

Alex could already write your resume and cover letter for a job in Belize, but the application form was still up to you. Forms there can mix plain questions with personal ones. [The Central Bank of Belize's online application](https://www.centralbank.org.bz/careers/apply-online), for example, asks for your date of birth, your gender and your legal status, next to your street and your phone number.

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Belize

**Your details, with Belize as home.** In Settings, or during the first setup, you can pick Belize as your home country. Alex then asks for your street, your neighborhood, your town and one of the six districts. There is no field for a postcode, because [Belize has none](https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/blzEn.pdf).

**Alex knows when a job is in Belize.** Alex works out a job's country from the posting's location, such as "Belize City", "Belmopan", "San Ignacio, Cayo" or "San Pedro, Ambergris Caye". "San Ignacio" and "Corozal" alone aren't enough, because other countries have towns with those names. "BZ" after a town in northern Italy is Bolzano, not Belize. A posting for "Belize, Guatemala, Honduras" gives no country, because their forms ask different things.

**Your town and your district.** "City / Town / Village" gets the place you live in, and "District" gets your district, also from a list that writes "Cayo District". Alex never confuses Belize City with the Belize District: if a list has only the city, Alex asks you. "Village" alone and "District of birth" aren't filled with your address.

**The pay you want, not the pay you have.** "Expected annual salary (BZ$)" gets the pay you want from Your details, when you saved it by the year and in Belize dollars. If the form names no currency, or only "$", Alex asks whether it means Belize or US dollars. Gross, net and basic pay are asked, and so is your current salary.

**Permission to work.** A plain question such as "Are you authorized to work in Belize?" is answered only from a permission you saved for Belize. One saved for Guatemala or the United States doesn't count. "Legal status to work in Belize", with choices such as "Belizean citizen" and "Permanent Resident", asks about your citizenship, so it is yours.

**What else Alex fills in.** When you choose "Fill it for me", Alex fills your name, email and phone. A secondary contact number isn't filled with your first one, and a referee's name or phone is never filled with yours. Next to every answer, the review shows where it came from.

**Your resume.** Exported resumes for a job in Belize use US Letter paper, unless you chose a paper size in Settings. We found no reputable guide that says employers there expect a photo or a date of birth, so Alex leaves both out.

## What Alex leaves to you, and why

- **ID numbers and accounts:** your Social Security number and card, your tax number, your voter ID, passport and driver's licence numbers, a work permit number, and your bank account.
- **Who you are:** your title, gender, religion, politics, date of birth, home village and nationality, and questions about your community, such as whether you are Garifuna, Maya, Mestizo or Creole.
- **Your health and family:** a disability, your marital status or common-law union, your parents and children, and your next of kin.
- **Your situation:** convictions, a police record, and whether you were ever dismissed.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Most of this list is Alex's own rule. [A World Bank review from 2024](https://www.worldbank.org/content/dam/sites/wbl/documents/pilot/2024-nov-14/WBL24_2-0_Belize.pdf) found no provision in Belize against discrimination in hiring. So it matters more that you decide what to share. Health and political opinions are among the data that Belize's Data Protection Act of 2021 treats as sensitive, according to [a summary of the act](https://dig.watch/?p=228794); we couldn't read the act itself.

Alex is built never to keep government ID numbers, payment details or dates of birth. An answer you type under a label such as "Social Security Number" is not saved for next time.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Submit application"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes. If an employer asks for papers by email, your resume and cover letter are ready for that as well.

## Not yet checked by someone in Belize

We built this support from public sources: the Central Bank's form, the postal union's address guide and [the tax number's description by the OECD](https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/Belize-TIN.pdf). Each is listed in Alex's code with the date we read it. One employer's form is a small sample. Nobody who lives in Belize and fills these forms has checked the labels yet.

Alex reads job forms in Belize in English. We found no form in Spanish from an employer there, so nothing was tuned or tested for one.

That is why Your details shows a note when Belize is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps.

## What's next

This release also adds [Jamaica](/blog/alex-in-jamaica), [the Bahamas](/blog/alex-in-the-bahamas) and [Guyana](/blog/alex-in-guyana), and eight more English-speaking countries in the Caribbean. Alex already works in the United States, [Canada](/blog/alex-in-canada), [the United Kingdom](/blog/alex-in-the-uk) and [Mauritius](/blog/alex-in-mauritius), and more English-speaking countries are planned.

## In short

Alex now fills job forms in Belize with your name, email, phone, address, district and the pay you want in the dollar the form names. Your Social Security number, legal status, police record and other personal answers stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in Belize, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
