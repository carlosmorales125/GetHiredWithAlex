---
title: 'Alex now works for job applications in Zimbabwe'
description: 'Alex now fills Zimbabwean job forms and never guesses whether pay is in US dollars or ZiG. Your national ID and other personal answers stay with you.'
date: 2026-12-28
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-zimbabwe'
translatedFrom: null
draft: false
---

Alex could already write your CV and cover letter for a job in Zimbabwe, but the application form was still up to you. Forms there can get personal quickly. An [internship form from USAID's Zimbabwe office](https://docs.google.com/document/d/1OYUon-D6YYSTS2M-Od9SwcEUo0TmlqBY/export?format=pdf) asked for gender and age right after the name. A Japanese agency's [recruitment instructions in Harare](https://www.jica.go.jp/zimbabwe/english/office/others/recruit/recruit_01.pdf) wanted a photo and a national ID or passport.

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Zimbabwe

**Your details, with Zimbabwe as home.** In Settings, or during the first setup, you can pick Zimbabwe as your home country. Alex then asks for your street, your suburb, your town and your province. It doesn't ask for a postcode, because [Zimbabwe has none](https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/zweEn.pdf).

**Alex knows when a job is in Zimbabwe.** Alex works out a job's country from the posting's location, such as "Harare", "Bulawayo" or "Avondale, Harare", and from sites whose address ends in `.co.zw`. "Kadoma", "Norton" or "Midlands" alone isn't enough, since other countries have places with those names. Neither is a posting for "Harare or Lusaka", because the two countries' forms ask different things.

**US dollars or ZiG: Alex doesn't guess.** Jobs in Zimbabwe may be paid in US dollars or in [ZiG, the currency introduced in 2024](https://en.wikipedia.org/wiki/Zimbabwean_ZiG). "Expected monthly salary (USD)" gets the pay you want when you saved it by the month and in US dollars. "Expected monthly salary (ZiG)" gets it only when you saved it in ZiG, with the code ZWG. A form that names no currency, or only writes "$", is asked. Alex asks too when a form doesn't say whether it means a month or a year. Gross, net and basic pay are asked, and so is your current salary.

**Your suburb and province.** "Suburb" gets the suburb you live in, and "Province" the province, found in the form's own list. "Mashonaland West" is never mistaken for "Mashonaland East". Your district, ward and stand number aren't kept apart in Your details, so Alex asks you.

**A postal address is not where you live.** "Residential address" and "Home address" get your street. "Postal address", "P.O. Box" and "Permanent address" are asked, never filled with your street.

**Permission to work.** A plain question such as "Are you legally authorized to work in Zimbabwe?" is answered only from a permission you saved for Zimbabwe. One saved for South Africa doesn't count, and a question about the whole SADC region is always asked.

**What else Alex fills in.** When you choose "Fill it for me", Alex fills your name, email, mobile and notice period. An alternative, home or office number isn't filled with your mobile, and a referee's name or phone is never filled with yours. Next to every answer, the review shows where it came from.

**Your CV.** Exported CVs for a job in Zimbabwe use A4 paper, unless you chose a paper size in Settings. The guides we read are commercial ones, and most say to leave out your photo, date of birth and ID number. Alex leaves them out.

## What Alex leaves to you, and why

- **ID numbers and accounts:** your national ID number, your NSSA number, your tax number, your passport and driver's licence numbers, your exam candidate number, your bank account and your EcoCash number.
- **Where your family is from:** your tribe or totem, your home village or district, your chief, your home language and your place of birth.
- **Who you are:** your title, gender, age, any previous surname, your race, religion, politics, nationality or citizenship, and your date of birth.
- **Your health and family:** a disability, your HIV status, your marital status, your parents and children, and your next of kin.
- **Your situation:** convictions, pending cases, a past dismissal, debts and your credit record.

Your national ID says more than it seems to. The last two digits are [your district of origin](https://en.wikipedia.org/wiki/National_identification_number#Zimbabwe), so the number alone can hint at where your family is from.

The law treats much of this as sensitive. Zimbabwe's [Labour Act](https://wageindicator.org/en-zw/work-in-zimbabwe/labour-law/fair-treatment) forbids discrimination, also against people looking for work, on grounds such as race, tribe, place of origin, political opinion, gender, pregnancy, HIV status and disability. The [Cyber and Data Protection Act](https://cyrilla.org/api/files/16959887510145n7v21j7mi9.pdf) counts gender, age, marital status, beliefs and health among sensitive data. A form may still ask some of these questions. The rest of the list is Alex's own rule.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Alex is built never to keep government ID numbers, payment details or dates of birth. That holds where a form only says "I.D. No".

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Submit application"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes. Some employers in Zimbabwe ask for documents by email or on paper, and Alex doesn't fill those. Your CV and cover letter are ready for them all the same.

## Not yet checked by someone in Zimbabwe

This is one of the countries where we found the least. No Zimbabwean employer's own form was open to read, so the labels come from two foreign agencies' offices in Harare and from [a University of Zimbabwe form for students](https://www.uz.ac.zw/images/Appendix-A4-MPhilDPhil-ApplicatioForma.pdf). Each source is listed in Alex's code with the date we read it. Nobody who lives in Zimbabwe and fills these forms has checked the labels yet. Expect Alex to ask you more often than elsewhere. Alex doesn't read forms in Shona or Ndebele, and asks you about any label it can't read.

That is why Your details shows a note when Zimbabwe is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps.

## What's next

This release also adds [Zambia](/blog/alex-in-zambia), [Malawi](/blog/alex-in-malawi), [Mauritius](/blog/alex-in-mauritius), [Lesotho](/blog/alex-in-lesotho), [Eswatini](/blog/alex-in-eswatini), [South Sudan](/blog/alex-in-south-sudan), [Sudan](/blog/alex-in-sudan), [Liberia](/blog/alex-in-liberia), [Sierra Leone](/blog/alex-in-sierra-leone), [The Gambia](/blog/alex-in-the-gambia) and [Malta](/blog/alex-in-malta). Alex already works in [Botswana](/blog/alex-in-botswana), [South Africa](/blog/alex-in-south-africa) and [Tanzania](/blog/alex-in-tanzania), and more English-speaking countries are planned.

## In short

Alex now fills job forms in Zimbabwe with your name, email, mobile, address, suburb, province and the pay you want, in the currency the form names. Pay with no currency, your district and your postal address are asked. Your national ID, totem, religion and other personal answers stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in Zimbabwe, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
