---
title: 'Alex now works for job applications in the UK'
description: 'Alex now fills British job forms, with your county and postcode in place. Your National Insurance number and monitoring answers stay with you.'
date: 2026-12-27
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-the-uk'
translatedFrom: null
draft: false
---

Alex could already write your CV and cover letter for a job in the United Kingdom, but the application form itself was still up to you. British forms ask for "Forename(s)" and "Post Code", then for a National Insurance number, and often end with a page of questions about your background. An assistant that treats them like American forms gets some of that wrong.

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in the UK

**Your details, with the United Kingdom as home.** In Settings, or during the first setup, you can pick the United Kingdom as your home country. Alex then asks your address the way it is written there: street, town or city, county and postcode. The county can stay empty. [Mail no longer needs one](https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/gbrEn.pdf), but many forms still ask, and then Alex can only fill in what you saved.

**Alex knows when a job is in the UK.** Alex works out a job's country from the posting's location, such as "London", "Manchester" or "Belfast, Northern Ireland", and from sites whose address ends in `.uk`. Many British names are used elsewhere too, so Alex looks at what stands beside them. "London, ON" stays in Canada, "Birmingham, AL" and "Cambridge, MA" stay in the United States, and "Birmingham" or "Newcastle" alone isn't enough. When a posting names several countries, such as "London or Dublin" or "Remote - UK & Ireland", Alex doesn't guess.

**Address lines, county and postcode, each in its place.** "Address line 1" gets your street, "Address line 2" your flat, and "Town/City", "County" and "Postcode" get their parts. A third address line, a house name and a previous address are asked.

**All your first names, or one.** "Forename(s)" and "First name(s)" get every first name you saved, and "First name" gets one. "Known as" gets the name you go by, if you saved one. A referee's name, email or phone is never filled with yours.

**The pay you want, not the pay you have.** "Salary expectations" gets the pay you want from Your details, when the form asks for it in the currency and period you saved. "Current salary" is always asked, and so are day rates and on-target earnings.

**Permission to work.** A plain question such as "Do you have the right to work in the UK?" is answered only from a permission you saved for the United Kingdom. One saved for Ireland doesn't count. Questions about settled status, a visa, sponsorship or the Common Travel Area are asked, so you choose the answer.

**Your CV.** Exported CVs for a job in the UK use [A4 paper](https://en.wikipedia.org/wiki/ISO_216), unless you chose a paper size in Settings. England's National Careers Service says to leave out [your age, date of birth, marital status and nationality](https://nationalcareers.service.gov.uk/careers-advice/cv-sections). Alex adds none of them.

## What Alex leaves to you, and why

- **ID numbers and accounts:** your National Insurance number, Unique Taxpayer Reference and NHS number, your passport and driving licence numbers, your right to work share code, your DBS certificate number, and your sort code and account number.
- **Who you are:** your title, gender and pronouns, your ethnic group, religion, politics, union membership, sexual orientation, first language, and nationality or citizenship.
- **Your community background.** Employers in Northern Ireland may ask about it on a monitoring form. Whether and how to answer is yours alone.
- **Your health and family:** a disability, a health condition, the adjustments you may need, your date of birth and age, your marital status, and your caring responsibilities.
- **Guaranteed interview schemes.** Claiming one tells an employer about a disability, time in care or service in the armed forces, so that choice is yours.
- **Your past:** previous names, criminal convictions and cautions, and whether you grew up in care.

The law is on your side here. The [Equality Act 2010](https://www.legislation.gov.uk/ukpga/2010/15/section/4) protects age, disability, gender reassignment, marriage and civil partnership, pregnancy and maternity, race, religion or belief, sex, and sexual orientation. With some exceptions, an employer [must not ask about your health before offering you work](https://www.legislation.gov.uk/ukpga/2010/15/section/60). That Act doesn't cover Northern Ireland, which has its own equality laws. The rest of the list is Alex's own rule.

Many of these questions are for [equality monitoring](https://www.gov.uk/employers-responsibilities-equality-monitoring), which employers use to see who applies. Alex doesn't tick "Prefer not to say" for you either.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Alex is built never to keep government ID numbers, payment details or dates of birth. The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Submit application"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes.

## Not yet checked by someone in the UK

We built this support from public sources, such as the law, government guidance and the application forms of a few councils. Each source is listed in Alex's code with the date we read it. Some pages couldn't be read by our tools, among them those of the Equality Commission for Northern Ireland. Nobody who lives in the UK and fills these forms has checked the labels yet. Alex reads forms in English only, not in Welsh.

That is why Your details shows a note when the United Kingdom is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps.

## What's next

This release also adds [Ireland](/blog/alex-in-ireland), [Australia](/blog/alex-in-australia) and [New Zealand](/blog/alex-in-new-zealand). Alex already works in [Canada](/blog/alex-in-canada) and [Singapore](/blog/alex-in-singapore), and more English-speaking countries are planned.

## In short

Alex now fills job forms in the UK with your names, email, mobile, the pay you want, and your address with its county and postcode. Your current pay and the details of your right to work are asked. Your National Insurance number, your bank details and the monitoring questions stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in the UK, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
