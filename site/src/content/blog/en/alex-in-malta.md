---
title: 'Alex now works for job applications in Malta'
description: 'Alex now fills Maltese job forms, with your locality, postcode and pay. Your identity card number, nationality and police conduct stay with you.'
date: 2026-12-28
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-malta'
translatedFrom: null
draft: false
---

Alex could already write your CV and cover letter for a job in Malta, but the application form was still up to you. Forms there can ask personal things before they get to your work. [One café's application form](https://www.surveymonkey.com/r/bnrecruitment), for example, asks for your date of birth and whether you need a work permit.

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Malta

**Your details, with Malta as home.** In Settings, or during the first setup, you can pick Malta as your home country. Alex then asks for your street, your town and your postcode.

**Alex knows when a job is in Malta.** Alex works out a job's country from the posting's location, such as "Malta", "Sliema", "St Julian's, Malta" or "Victoria, Gozo". "Malta, MT" stays in Montana, which has a town of that name, while "Sliema, MT" is in Malta. "Rabat" alone isn't enough, and neither is a posting for "Malta or Cyprus", because the two countries' forms ask different things.

**Name and Surname.** Many forms use "Name" for your whole name. When a form in Malta has a separate "Surname" field, Alex reads "Name" as your first name.

**Your address, the Maltese way.** "Locality" gets your town and "Postcode" gets [a code such as "HMR 1428"](https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/mltEn.pdf). The name of your house, the block, and whether you live in Malta or Gozo aren't in Your details, so Alex asks you.

**The pay you want, not the pay you have.** "Expected annual salary (€)" gets the pay you want from Your details, when you saved it by the year and in euros. Gross, net and basic pay are asked, and so is your current salary.

**Permission to work.** A plain question such as "Do you have the right to work in Malta?" is answered only from a permission you saved for Malta. One saved for Italy doesn't count, even though both countries are in the EU. "EU citizen or valid single permit?" asks two things at once, so that one is yours.

**What else Alex fills in.** When you choose "Fill it for me", Alex fills your name, email and mobile. A home or work number isn't filled with your mobile, and a referee's name or phone is never filled with yours. Next to every answer, the review shows where it came from.

**Your CV.** Exported CVs for a job in Malta use A4 paper, unless you chose a paper size in Settings. The EU's job network says CVs there are [in English and usually two pages long](https://eures.europa.eu/living-and-working/living-and-working-conditions-europe/living-and-working-conditions-malta_en). A [Maltese job site](https://jobsinmalta.com/articles/41/How_to_Write_a_CV_for_Malta_Top_Free_CV_Templates) says your date of birth is best left out. Alex leaves it out, and a photo too. If you need an employment licence, look at [the state agency's own CV template](https://jobsplus.gov.mt/media/b20laaca/elu-fm-012-template-for-cv.pdf), which does ask for your nationality and date of birth.

## What Alex leaves to you, and why

- **ID numbers and accounts:** your identity card or residence card number, your social security (NI) number, your tax and PE numbers, your permit, passport and driving licence numbers, and your IBAN.
- **Who you are:** your title, gender, religion, politics, date and place of birth, and nationality, including boxes such as "Maltese / EU / Non-EU".
- **Your health and family:** a disability and its registration, your marital status, your parents and children, and your next of kin.
- **Your situation:** convictions, a police conduct certificate, and whether you are a politically exposed person.

The identity card number says more than it seems to. Its last two digits are [the year your birth was registered](https://identita.gov.mt/identity-cards-unit/useful-info/), so it gives away your age. For Maltese nationals it is also [the tax number](https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/malta-tin.pdf).

The law protects much of this when you apply. Maltese employment and equality law [covers job candidates too](https://wageindicator.org/en-mt/work-in-malta/labour-law/fair-treatment), on grounds such as marital status, pregnancy, sex, color, disability, religion and politics. A form may still ask some of these questions. The rest of the list is Alex's own rule.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Alex is built never to keep government ID numbers, payment details or dates of birth. An answer you type under a label such as "Identity Card Number" is not saved for next time.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Submit application"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes. Some employers in Malta ask for a form as a PDF, and Alex doesn't fill those. Your CV and cover letter are ready for them all the same.

## Not yet checked by someone in Malta

We built this support from public sources, such as [a bank's application form](https://www.hsbc.com.mt/content/dam/hsbc/hbmt/docs/hsbc-joboppform.pdf), the state employment agency's form for new employees and the café's form. Each is listed in Alex's code with the date we read it. Nobody who lives in Malta and fills these forms has checked the labels yet.

Alex doesn't read forms in Maltese. It asks you about labels it can't read, and never clicks a button in Maltese. If an AI model suggests where one of your details belongs, the review marks it "Placed by AI".

That is why Your details shows a note when Malta is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps.

## What's next

This release also adds [Zambia](/blog/alex-in-zambia), [Zimbabwe](/blog/alex-in-zimbabwe), [Malawi](/blog/alex-in-malawi), [Mauritius](/blog/alex-in-mauritius), [Lesotho](/blog/alex-in-lesotho), [Eswatini](/blog/alex-in-eswatini), [South Sudan](/blog/alex-in-south-sudan), [Sudan](/blog/alex-in-sudan), [Liberia](/blog/alex-in-liberia), [Sierra Leone](/blog/alex-in-sierra-leone) and [The Gambia](/blog/alex-in-the-gambia). Alex already works in [Ireland](/blog/alex-in-ireland), [the United Kingdom](/blog/alex-in-the-uk) and [Spain](/blog/alex-in-spain), and more English-speaking countries are planned.

## In short

Alex now fills job forms in Malta with your name, email, mobile, address and the pay you want in euros. Your house name, home phone and gross pay are asked. Your identity card number, NI number, nationality and other personal answers stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in Malta, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
