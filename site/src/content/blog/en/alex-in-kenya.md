---
title: 'Alex now works for job applications in Kenya'
description: 'Alex now fills Kenyan job forms, with your county, town and pay in place. Your KRA PIN, ID number, ethnicity and home county stay with you.'
date: 2026-12-28
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-kenya'
translatedFrom: null
draft: false
---

Alex could already write your CV and cover letter for a job in Kenya, but the application form was still up to you. The forms there can ask a lot before they get to your work. [Kisumu County's form](https://www.kisumu.go.ke/wp-content/uploads/2020/02/Job-Application-Form-1.pdf) wants your title, date of birth, PIN, ID number, ethnicity, home county and home ward on its first page.

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Kenya

**Your details, with Kenya as home.** In Settings, or during the first setup, you can pick Kenya as your home country. Alex then asks for your street, your town, your county and, if you have one, your postcode.

**Alex knows when a job is in Kenya.** Alex works out a job's country from the posting's location, such as "Nairobi", "Mombasa" or "Westlands, Nairobi", and from sites whose address ends in `.co.ke`. "Busia", "Meru" or "Embu" alone isn't enough, since other countries have places with those names. Neither is a posting for "Nairobi or Kampala", because the two countries' forms ask different things.

**Your county, found in the form's own list.** "County" and "County of residence" get the county you live in, whether the list says "Nairobi", "Nairobi City County" or "047 Nairobi City". The numbers are the [official county codes](https://en.wikipedia.org/wiki/Counties_of_Kenya). The sub-county, constituency and ward aren't in Your details, so Alex asks you.

**A postal address is not where you live.** In Kenya, a postal address is usually [a P.O. box with the postcode of its post office](https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/kenEn.pdf). "Physical address" and "Residential address" get your street. "Postal address", "P.O. Box" and "Permanent address" are asked, never filled with your street.

**The pay you want, not the pay you have.** "Expected monthly salary (KES)" gets the pay you want from Your details, when you saved it by the month and in shillings. If the form doesn't say whether it means a month or a year, Alex asks. Gross, net and basic pay are asked too, and so is your current salary.

**Permission to work.** A plain question such as "Are you legally authorized to work in Kenya?" is answered only from a permission you saved for Kenya. One saved for Uganda doesn't count, and a question about the East African Community is always asked.

**What else Alex fills in.** When you choose "Fill it for me", Alex fills your name, email, mobile and notice period. An alternative or office number isn't filled with your mobile, and a referee's name or phone is never filled with yours. Next to every answer, the review shows where it came from.

**Your CV.** Exported CVs for a job in Kenya use A4 paper, unless you chose a paper size in Settings. Guides disagree about what else belongs on a CV there. [One guide for Kenya](https://leadafrik.com/guides/how-to-write-cv-kenya) says to leave out a photo, your ID number, your age, your religion and your marital status. Alex leaves those out.

## What Alex leaves to you, and why

- **ID numbers and accounts:** your national ID or Maisha number, your KRA PIN, your passport and driving licence numbers, your NSSF, NHIF and SHA numbers, your bank account and your M-Pesa number.
- **Where your family is from:** your ethnicity, tribe or clan, your home county, sub-county, ward or village, and your place of birth.
- **Who you are:** your title, gender, any other names, your religion, politics, nationality or citizenship, and your date of birth.
- **Your health and family:** a disability and its registration number, your HIV status, your marital status, your parents and children, your next of kin and any other contact person.
- **Your situation:** convictions, a certificate of good conduct, and clearances about tax, loans or credit, such as those from HELB or a credit bureau.

"County" and "Home county" look alike, but they ask different things. The first is where you live, which Alex fills. The second is where your family is from, and it can point to your ethnicity. Whether and how to answer is yours alone.

The law treats much of this as sensitive. Kenya's [Data Protection Act of 2019](https://www.odpc.go.ke/wp-content/uploads/2024/02/TheDataProtectionAct__No24of2019.pdf) lists race, health, ethnic social origin, belief, marital status, sex and family details as sensitive personal data. Employers may not discriminate against people who apply on grounds such as [ethnic origin, disability, religion or HIV status](https://wageindicator.org/en-ke/work-in-kenya/labour-law/fair-treatment). A form may still ask some of these questions. The rest of the list is Alex's own rule.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Alex is built never to keep government ID numbers, payment details or dates of birth. A KRA PIN is [eleven characters with a letter at each end](https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/kenya-tin.pdf). Alex leaves it to you even where a form only says "PIN No".

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Submit application"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes. Some public employers in Kenya ask for a form on paper or as a PDF, and Alex doesn't fill those. Your CV and cover letter are ready for them all the same.

## Not yet checked by someone in Kenya

We built this support from public sources, such as the Data Protection Act, two county boards' forms, a hospital's form and one private employer's online form. Each is listed in Alex's code with the date we read it. Nobody who lives in Kenya and fills these forms has checked the labels yet. Alex doesn't read forms in Swahili: it recognizes a few personal questions, such as "Kabila", and asks you about the rest.

That is why Your details shows a note when Kenya is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps.

## What's next

This release also adds [South Africa](/blog/alex-in-south-africa), [Namibia](/blog/alex-in-namibia), [Botswana](/blog/alex-in-botswana), [Nigeria](/blog/alex-in-nigeria), [Ghana](/blog/alex-in-ghana), [the Philippines](/blog/alex-in-the-philippines), [Uganda](/blog/alex-in-uganda) and [Tanzania](/blog/alex-in-tanzania). Alex already works in [Rwanda](/blog/alex-in-rwanda), [Burundi](/blog/alex-in-burundi) and [the United Kingdom](/blog/alex-in-the-uk), and more English-speaking countries are planned.

## In short

Alex now fills job forms in Kenya with your name, email, mobile, address, county and the pay you want. Your sub-county, postal address and current pay are asked. Your ID number, KRA PIN, ethnicity, home county and other personal answers stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in Kenya, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
