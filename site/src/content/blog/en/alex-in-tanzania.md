---
title: 'Alex now works for job applications in Tanzania'
description: 'Alex now fills Tanzanian job forms, with your town, region and pay in place. Your NIDA number, tribe, religion and exam number stay with you.'
date: 2026-12-28
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-tanzania'
translatedFrom: null
draft: false
---

Alex could already write your CV and cover letter for a job in Tanzania, but the application form was still up to you. Some public employers there take applications through an online portal. [The Ministry of Health's portal](https://ajira.moh.go.tz/uploads/Ajira_portal_user_guide.pdf) asks for your NIDA number, region, council, marital status and any disabilities before you can apply.

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Tanzania

**Your details, with Tanzania as home.** In Settings, or during the first setup, you can pick Tanzania as your home country. Alex then asks for your street, your town, your region and, if you have one, your postcode. The list has all [31 regions](https://en.wikipedia.org/wiki/Regions_of_Tanzania), five of them in Zanzibar.

**Alex knows when a job is in Tanzania.** Alex works out a job's country from the posting's location, such as "Dar es Salaam", "Dodoma", "Arusha" or "Zanzibar", and from sites whose address ends in `.co.tz`. "Tanga", "Mara" or "Pemba" alone isn't enough, since other countries have places with those names. Neither is a posting for "Kenya, Uganda, Tanzania", because each country's forms ask different things.

**Your region, in English or Swahili.** "Region" and "Region of residence" get the region you live in. Alex finds it in a list under either name: "Pwani" or "Coast", "Kusini Pemba" or "Pemba South". Only a whole name counts, so "Mara" is never taken for "Manyara".

**The rest of the address is asked.** The district, council, ward and mtaa or shehia aren't in Your details, so Alex asks you, and no AI model guesses them. "Postal address", "P.O. Box" and "Permanent address" are asked too, since they are often not where you live. "Physical address" and "Home address" get your street.

**The pay you want, not the pay you have.** "Expected monthly salary (TZS)" gets the pay you want from Your details, when you saved it by the month and in Tanzanian shillings. If the form doesn't say whether it means a month or a year, Alex asks. Gross, net and basic pay are asked too, and so is your current salary.

**Permission to work.** A plain question such as "Are you legally authorized to work in Tanzania?" is answered only from a permission you saved for Tanzania. One saved for Kenya doesn't count. Questions about Zanzibar, the East African Community or SADC are always asked.

**What else Alex fills in.** When you choose "Fill it for me", Alex fills your name, email, mobile and notice period. An alternative or office number isn't filled with your mobile, and a referee's name or phone is never filled with yours. Next to every answer, the review shows where it came from.

**Your CV.** Exported CVs for a job in Tanzania use A4 paper, unless you chose a paper size in Settings. We found no source we trust on whether employers there expect a photo or a date of birth, so Alex leaves both out and says nothing about it. If a posting asks for them, add them yourself.

## What Alex leaves to you, and why

- **ID numbers and accounts:** your NIDA number, your Zanzibar ID, your TIN, your voter card, your passport and driving licence numbers, your NSSF or PSSSF number, your bank account and your mobile money number.
- **Your exam index number.** Portals ask for the number of your form four exam. We treat it like an ID number, since it points to one person's results.
- **Where your family is from:** your tribe or clan, your home region, district or village, and your place of birth.
- **Who you are:** your title, gender, any other names, your religion, politics, nationality or citizenship, and your date of birth.
- **Your health and family:** a disability, your HIV status, your marital status, your parents and children, and your next of kin and their phone.
- **Your situation:** convictions, police clearances, and debts such as a student loan from HESLB.

The law is on your side here. Tanzania's employment law forbids discrimination by [tribe or place of origin, religion, sex, marital status, disability, HIV status and age, among others](https://wageindicator.org/en-tz/work-in-tanzania/labour-law/fair-treatment). The Personal Data Protection Act of 2022 counts [ethnicity, religion, politics, health and criminal records as sensitive](https://fpf.org/blog/tanzanias-personal-information-protection-act-overview-key-takeaways-and-context/). We read both laws through these summaries, not in their own words. The rest of the list is Alex's own rule.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Alex is built never to keep government ID numbers, payment details or dates of birth. An employer may need your NIDA number and TIN once you have the job, not to read your CV.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Submit application"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes. On a portal that needs an account, Alex waits while you sign in yourself.

## Not yet checked by someone in Tanzania

We built this support from public sources, such as the guides to the Ministry of Health's and [the Prisons Service's](https://ajira.magereza.go.tz/storage/user_manuals/user_manual_1755257648.pdf) job portals. Each is listed in Alex's code with the date we read it. We found no private employer's form to read, and the portals need an account, so we read their guides and not the forms themselves. Nobody who lives in Tanzania and fills these forms has checked the labels yet.

Alex doesn't read forms in Swahili. It recognizes a few personal questions, such as "Kabila" (tribe) and "Dini" (religion), and leaves them to you. It asks you about other Swahili labels, and it never clicks a Swahili button.

That is why Your details shows a note when Tanzania is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps.

## What's next

This release also adds [South Africa](/blog/alex-in-south-africa), [Namibia](/blog/alex-in-namibia), [Botswana](/blog/alex-in-botswana), [Nigeria](/blog/alex-in-nigeria), [Ghana](/blog/alex-in-ghana), [the Philippines](/blog/alex-in-the-philippines), [Kenya](/blog/alex-in-kenya) and [Uganda](/blog/alex-in-uganda). Alex already works in [Rwanda](/blog/alex-in-rwanda), [Burundi](/blog/alex-in-burundi) and [the United Kingdom](/blog/alex-in-the-uk), and more English-speaking countries are planned.

## In short

Alex now fills job forms in Tanzania with your name, email, mobile, address, region and the pay you want. Your district, council, ward and current pay are asked. Your NIDA number, tribe, religion, exam number and other personal answers stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in Tanzania, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
