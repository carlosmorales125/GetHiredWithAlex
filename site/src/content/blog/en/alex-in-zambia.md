---
title: 'Alex now works for job applications in Zambia'
description: 'Alex now fills Zambian job forms with your address, province and pay. Your NRC, TPIN and NAPSA numbers and your next of kin stay with you.'
date: 2026-12-28
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-zambia'
translatedFrom: null
draft: false
---

Alex could already write your CV and cover letter for a job in Zambia, but the application form was still up to you. A form can ask for much more than your work. [Restless Development's application form](https://docs.google.com/document/d/1qkEp-RQbxPNouFTfZ-ERtTIdegPYglZd/export?format=pdf) wants your date of birth, your home address and your salary in each past job. Public adverts, such as [one from the Teaching Service Commission](https://www.tcz.ac.zm/wp-content/uploads/2026/04/FINAL-ADVERTISEMENT-17TH-APRIL-2026-.pdf), ask for your National Registration Card too.

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Zambia

**Your details, with Zambia as home.** In Settings, or during the first setup, you can pick Zambia as your home country. Alex then asks for your street, your suburb, your town and your province. A postcode is optional: the [postal union's sheet for Zambia](https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/zmbEn.pdf) said in 2013 that codes had not been assigned yet.

**Alex knows when a job is in Zambia.** Alex works out a job's country from the posting's location, such as "Lusaka", "Kitwe" or "Woodlands, Lusaka", and from sites whose address ends in `.co.zm`. "Livingstone", "Mansa" or "Kasama" alone isn't enough, since those are names of people or of places elsewhere too. Neither is a posting for "Lusaka or Harare", because the two countries' forms ask different things.

**Your province, found in the form's own list.** "Province" gets the province you live in, whether the list says "Lusaka" or "Lusaka Province". "Western" is never mistaken for "North-Western". Your district and ward aren't in Your details, so Alex asks you.

**A postal address is not where you live.** Post in Zambia often goes to a box or a private bag. "Residential address" and "Physical address" get your street. "Postal address", "P.O. Box" and "Permanent address" are asked, never filled with your street.

**The pay you want, not the pay you have.** "Expected monthly salary (ZMW)" gets the pay you want from Your details, when you saved it by the month and in kwacha. If the form doesn't say whether it means a month or a year, Alex asks. A form that asks for US dollars or Malawian kwacha isn't filled with Zambian ones. Gross, net and basic pay are asked too, and so is your current salary.

**Permission to work.** A plain question such as "Are you legally authorized to work in Zambia?" is answered only from a permission you saved for Zambia. One saved for Zimbabwe doesn't count, and a question about the whole SADC region is always asked.

**What else Alex fills in.** When you choose "Fill it for me", Alex fills your name, email, mobile and notice period. An alternative, home or office number isn't filled with your mobile, and a referee's name or phone is never filled with yours. Next to every answer, the review shows where it came from.

**Your CV.** Exported CVs for a job in Zambia use A4 paper, unless you chose a paper size in Settings. We found no reputable source on whether employers there expect a photo or a date of birth, so Alex leaves both out.

## What Alex leaves to you, and why

- **ID numbers and accounts:** your NRC number, your TPIN, your NAPSA and NHIMA numbers, your passport and driving licence numbers, your exam number, your bank account and your mobile money number.
- **Where your family is from:** your tribe, your home village or district, your chief, your mother tongue and your place of birth.
- **Who you are:** your title, gender, any other names, your religion, politics, nationality or citizenship, and your date of birth.
- **Your health and family:** a disability and its registration, your HIV status, your marital status, your parents and children, and your next of kin.
- **Your situation:** convictions, pending cases, a past dismissal, debts and your credit record.

The NRC deserves a word. A Zambian [nursing registration form](https://gho.servicereef.com/events/files/12576/forms/41561/Nurses%20Application%20New_registration.pdf) asks for it between your nationality and your date of birth, as if it were one more line to fill. It is a government ID number, so it is yours to type.

The law treats much of this as sensitive. Zambia's [Employment Code Act of 2019](https://faolex.fao.org/docs/pdf/zam224519.pdf) forbids discrimination, in recruitment too, on grounds such as tribe or place of origin, religion, marital status, pregnancy, disability and health. The [Data Protection Act of 2021](https://database.cyberpolicyportal.org/api/files/1679306276406b9eypxn888v.pdf) counts race, marital status, ethnic origin, sex, health and beliefs among sensitive data. A form may still ask some of these questions. The rest of the list is Alex's own rule.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Alex is built never to keep government ID numbers, payment details or dates of birth. That holds where a form only says "NRC", which on other countries' forms may mean something else entirely.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Submit application"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes. Some public employers in Zambia ask for one PDF by email, or for a handwritten letter. Alex doesn't fill those, but your CV and cover letter are ready for them all the same.

## Not yet checked by someone in Zambia

We built this support from public sources: one charity's application form, a nursing registration form, two public adverts, and the two laws. Each is listed in Alex's code with the date we read it. We found no private company's own form with its fields in the open. Nobody who lives in Zambia and fills these forms has checked the labels yet. Alex doesn't read forms in Bemba, Nyanja or Tonga, and asks you about any label it can't read.

That is why Your details shows a note when Zambia is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps.

## What's next

This release also adds [Zimbabwe](/blog/alex-in-zimbabwe), [Malawi](/blog/alex-in-malawi), [Mauritius](/blog/alex-in-mauritius), [Lesotho](/blog/alex-in-lesotho), [Eswatini](/blog/alex-in-eswatini), [South Sudan](/blog/alex-in-south-sudan), [Sudan](/blog/alex-in-sudan), [Liberia](/blog/alex-in-liberia), [Sierra Leone](/blog/alex-in-sierra-leone), [The Gambia](/blog/alex-in-the-gambia) and [Malta](/blog/alex-in-malta). Alex already works in [Botswana](/blog/alex-in-botswana), [South Africa](/blog/alex-in-south-africa) and [Tanzania](/blog/alex-in-tanzania), and more English-speaking countries are planned.

## In short

Alex now fills job forms in Zambia with your name, email, mobile, address, province and the pay you want. Your district, postal address and current pay are asked. Your NRC, TPIN, tribe, next of kin and other personal answers stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in Zambia, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
