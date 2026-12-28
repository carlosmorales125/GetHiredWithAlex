---
title: 'Alex now works for job applications in Uganda'
description: 'Alex now fills Ugandan job forms, with your town, district and pay in place. Your NIN, home district, religion and parents stay with you.'
date: 2026-12-28
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-uganda'
translatedFrom: null
draft: false
---

Alex could already write your CV and cover letter for a job in Uganda, but the application form was still up to you. The forms there can be long. [The Electoral Commission's form](https://www.ec.or.ug/hrm/Karamoja-Application%20Form.pdf) asks for your NIN, your voter number, your home district down to the village, your parents and your spouse, as well as your schools and jobs.

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Uganda

**Your details, with Uganda as home.** In Settings, or during the first setup, you can pick Uganda as your home country. Alex then asks for your street, your town, your district and, if you have one, your postcode. You type the district yourself, because [the number of districts has changed over the years](https://en.wikipedia.org/wiki/Districts_of_Uganda) and a list can go out of date.

**Alex knows when a job is in Uganda.** Alex works out a job's country from the posting's location, such as "Kampala", "Entebbe" or "Lira, Uganda", and from sites whose address ends in `.co.ug`. "Busia", "Lira" or "Masaka" alone isn't enough, since other countries have places with those names. Neither is a posting for "Nairobi or Kampala", because the two countries' forms ask different things.

**The district you live in, not the one you come from.** "District" and "District of residence" get the district in Your details. In a list, only the whole name counts: "Kampala District" is right for Kampala, and "Kampala Central" is not. "Home district" and "District of origin" are left to you.

**The rest of the address is asked.** Forms go on to the county, sub-county, parish and village or LC1. These aren't in Your details, so Alex asks you, and no AI model guesses them. "Postal address", "P.O. Box" and "Permanent address" are asked too, since they are often not where you live. In documents, the postcode goes [before the town](https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/ugaEn.pdf), as the postal union's 2026 sheet shows.

**The pay you want, not the pay you have.** "Expected monthly salary (UGX)" gets the pay you want from Your details, when you saved it by the month and in Uganda shillings. If the form doesn't say whether it means a month or a year, Alex asks. Gross, net and basic pay are asked too, and so is your current salary.

**Permission to work.** A plain question such as "Do you have the right to work in Uganda?" is answered only from a permission you saved for Uganda. One saved for Kenya doesn't count, and a question about the East African Community is always asked.

**What else Alex fills in.** When you choose "Fill it for me", Alex fills your name, email, mobile and notice period. An alternative number isn't filled with your mobile, and a referee's name or phone is never filled with yours. Next to every answer, the review shows where it came from.

**Your CV.** Exported CVs for a job in Uganda use A4 paper, unless you chose a paper size in Settings. Guides disagree about what else belongs on a CV there. [One guide for Uganda](https://cazini.co.ke/guides/how-to-write-a-cv-uganda) says to leave out your NIN, date of birth, marital status, religion, tribe and photo. Alex leaves those out.

## What Alex leaves to you, and why

- **ID numbers and accounts:** your NIN, your TIN, your NSSF and voter numbers, your passport and driving permit numbers, your bank account and your mobile money number.
- **Where your family is from:** your tribe or clan, your home district, sub-county, parish or village, and your place of birth.
- **Who you are:** your title, sex, any other names, your religion or denomination, politics, nationality or citizenship, and your date of birth.
- **Your health and family:** a disability, your HIV status, your marital status, your parents or guardian, your spouse, your children and their ages, and your next of kin.
- **Your situation:** criminal charges or convictions, and questions about debts or loans.

A home district says where your family is from, not where you live, and it can point to your ethnicity. Whether and how to answer is yours alone.

The law is on your side here. Uganda's [Employment Act of 2006](<https://bills.parliament.ug/attachments/Laws%20of%20Uganda%20(Acts)%20-%20THE%20EMPLOYMENT%20ACT,%202006.pdf>) (section 6) forbids discrimination by race, color, sex, religion, political opinion, national extraction or social origin, HIV status and disability. That doesn't stop a form from asking. [The form of one public rail project](https://sgr.go.ug/Application_for_Employment_Form.pdf) asks for your religion, age and marital status. The rest of the list is Alex's own rule.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Alex is built never to keep government ID numbers, payment details or dates of birth. An employer may need your NIN and TIN once you have the job, not to read your CV.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Submit application"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes. Some public employers in Uganda ask for a form on paper or as a PDF, and Alex doesn't fill those. Your CV and cover letter are ready for them all the same.

## Not yet checked by someone in Uganda

We built this support from public sources, such as the Employment Act and the application forms of several public bodies: the Electoral Commission, Kampala's city authority, the Education Service Commission and two more. Each is listed in Alex's code with the date we read it. We found no private employer's form to read. Nobody who lives in Uganda and fills these forms has checked the labels yet. Alex doesn't read forms in Luganda or Swahili: it asks you about labels it can't read.

That is why Your details shows a note when Uganda is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps.

## What's next

This release also adds [South Africa](/blog/alex-in-south-africa), [Namibia](/blog/alex-in-namibia), [Botswana](/blog/alex-in-botswana), [Nigeria](/blog/alex-in-nigeria), [Ghana](/blog/alex-in-ghana), [the Philippines](/blog/alex-in-the-philippines), [Kenya](/blog/alex-in-kenya) and [Tanzania](/blog/alex-in-tanzania). Alex already works in [Rwanda](/blog/alex-in-rwanda), [Burundi](/blog/alex-in-burundi) and [the United Kingdom](/blog/alex-in-the-uk), and more English-speaking countries are planned.

## In short

Alex now fills job forms in Uganda with your name, email, mobile, address, district and the pay you want. Your sub-county, village and current pay are asked. Your NIN, home district, religion, family and other personal answers stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in Uganda, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
