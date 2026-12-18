---
title: 'Alex now works for job applications in Pakistan'
description: 'Alex now fills Pakistani job forms in English or Urdu, with your present and permanent addresses. Your CNIC, domicile and religion stay with you.'
date: 2026-12-18
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-pakistan'
translatedFrom: null
draft: true
---

Alex could already write your resume and cover letter in Urdu, but filling in a Pakistani application form was another matter. Pakistani forms are usually in English, sometimes in Urdu. They often ask for two addresses: your present or postal address, and your permanent address, the one on your CNIC. And many, especially for government posts, ask things a US form never does: your CNIC number, your father's or husband's name, your domicile, your religion and sect, and whether you are a Hafiz-e-Quran.

This release changes that. Alex now knows how Pakistani job forms are put together, fills in what it can from your details, and hands the rest back to you on purpose. This post explains what works, what Alex leaves to you and why, and how you can help us get it right.

## What works for applications in Pakistan

**Your details, with Pakistan as home.** In Settings, or during the first setup, you can pick Pakistan as your home country. Alex then checks phone numbers and tells you when a number doesn't look like a Pakistani one.

**Your present address and your permanent address.** Many people in Pakistan live in one city while the address on their CNIC is in another, and forms ask for both. The [Punjab Higher Education Department's application form](https://hed.punjab.gov.pk/system/files/APPLICATION%20FORM%20PDF.pdf) has a "Postal Address" and a "Permanent Address", and the [CV format NACTA uses for government posts](https://www.nacta.gov.pk/wp-content/uploads/2025/07/CV-BS-5-16.pdf) asks for a present and a permanent address. With Pakistan as your home country, Your details has a second form, "Address on your ID card", for your permanent address when it differs from where you live. If they are the same, you check "This is the address on my ID card" on your home address instead.

**Alex knows when a job is in Pakistan.** When you add a job, Alex works out its country from the posting's location, such as "Lahore" or "Karachi", and from the site and the form's language. "Punjab" on its own could be in Pakistan or India, so Alex goes by the city next to it. That matters, because the job's country decides how Alex treats the form and your resume.

**Form labels in English and Urdu.** Alex recognizes the fields of a Pakistani form in English and in Urdu, such as "Present Address" or "مستقل پتہ" (permanent address).

**What Alex fills in.** When you choose "Fill it for me", Alex fills the fields it has a clear answer for in Your details: your name, email, mobile number, and your present address with its city, province and postal code. A field that asks for your permanent address, or your address as per CNIC, gets the address you marked as the one on your ID card, never your present address. If you haven't saved one, Alex asks you. Next to every answer, the review shows where it came from.

**Your resume, for a Pakistani job.** Exported resumes for a job in Pakistan use A4 paper, unless you chose a paper size in Settings. Some CVs in Pakistan include a photo and a date of birth: NACTA's government CV format, for example, has a space for a passport-size photograph and a line for the date of birth. We couldn't find a reputable source on what private employers expect, so the review doesn't add a note for Pakistan. Alex never keeps your date of birth and leaves both out; if you want them on your resume, add them yourself.

## What Alex leaves to you, and why

Some questions on Pakistani forms are about who you are, not what you can do. Alex doesn't answer them for you:

- **ID numbers:** your CNIC number (and the NICOP of overseas Pakistanis, or the B-Form), its dates of issue and expiry, and your NTN, passport and driving license numbers. The CNIC's 13 digits say a lot about you: [as Geo News explains](https://www.geo.tv/latest/250118-mystery-behind-13-digit-cnic-number), the first five give the area you are registered in and the last one is odd for men and even for women. And [the FBR uses the CNIC itself as an individual's NTN](https://www.fbr.gov.pk/categ/apply-for-ntn/51147/30849/71148).
- **Family:** your father's or husband's name, your spouse's or guardian's name, "S/O, D/O, W/O" (son, daughter or wife of), and the number of your dependants or children.
- **Domicile and quotas:** the province and district of your domicile, and any quota you claim. On federal forms such as [FPSC's CSS application](https://www.fpsc.gov.pk/assets/media/2025-05-19-01-12-35-Application--form--CE-2024.pdf), your domicile decides which provincial quota you count toward.
- **Who you are:** your religion, sect, caste or biradari, whether you are a Hafiz-e-Quran, your gender, marital status, nationality and any disability.
- **Your body and birth:** your blood group, height, weight and health, your date of birth, your age, your place of birth, and the passport-size photo many forms ask for.

Pakistan has no personal data protection law in force yet. The [draft Personal Data Protection Bill](https://www.dlapiperdataprotection.com/index.html?t=law&c=PK) would count, among other things, the CNIC or passport, health data, religious beliefs, political affiliations, caste or tribe and ethnicity as sensitive personal data, as the [Digital Rights Foundation's submission on the bill](https://digitalrightsfoundation.pk/wp-content/uploads/2024/09/Final-Submission-to-MoITT-by-DRF_Pakistans-Personal-Data-Protection-Bill.pdf) quotes. The [Prevention of Electronic Crimes Act 2016](https://nasirlawsite.com/laws/peca1.htm) already makes using someone else's identity information without permission a crime (section 16).

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the field's own label from the form, such as CNIC Number or Domicile. You type those answers yourself, in the browser window, before you click the send button.

Why not just save them once and fill them every time? Because they are exactly the details you would least want leaked, and the ones that are easiest to get wrong without you noticing:

- **ID numbers and dates of birth are never stored.** Alex has never kept government ID numbers or dates of birth, and that hasn't changed for Pakistan. What Alex never keeps can't leak from Alex's data, and Alex never fills them in for you.
- **Answers to sensitive questions are never stored either.** When Alex recognizes a question as asking for your father's name, your domicile, your religion or another of these, it never saves your answer and never asks an AI model to draft one.
- **US equal-opportunity answers stay on US forms.** If you saved answers to US voluntary self-identification questions, Alex uses them only on forms for jobs it places in the United States. A Pakistani form's gender question is always yours to answer.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders such as `{{phone.primary}}` instead of your contact details and addresses, and Alex puts the real values in on your computer. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

Nothing about this release changes the most important rule: **Alex never submits an application.** Alex stops before the final button (such as "Submit"), shows you what it filled in and where each answer came from, and lists what you still need to fill in yourself. You check everything in the browser window and click the button when you are ready.

The browser agent is also optional. If you would rather fill Pakistani forms by hand, Alex still writes your tailored resume and cover letter, and you send them yourself.

## Not yet checked by someone in Pakistan

We built Pakistan's support from public sources: news reports on the CNIC, the FBR, the draft data protection bill and the PECA, and application forms and CV formats from FPSC, NACTA and the Punjab Higher Education Department. Each source is listed in Alex's code with the date we looked it up. Some pages couldn't be read automatically, including NADRA's own site and the application forms on Pakistani job boards, which need an account. The English and Urdu labels haven't been checked yet by someone who lives in Pakistan and fills these forms.

That is why Your details shows a note when Pakistan is your home country: "These details for Pakistan haven't been checked by someone who lives there yet." Next to it is a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing.

If you live in Pakistan and something looks wrong, such as a field Alex doesn't recognize, a label it misreads, or a question it should have left to you, please tell us. A one-line email with the field's label helps.

## What's next

Pakistan is the eighth country Alex supports, after the United States, India, Japan, Brazil, Egypt, Indonesia and Vietnam. Each new country comes as its own release, researched from its own sources and announced here on the blog. More countries will follow.

## In short

Alex now fills Pakistani job application forms with your name, email, mobile number, your present address with its city, province and postal code, and your permanent address from the address you marked, in English or Urdu. It leaves your CNIC and other ID numbers, your father's or husband's name, domicile, quota claims, religion, sect, caste, gender, marital status, nationality, disability, health, your family, your photo, and your date and place of birth for you to fill in yourself, and never keeps your ID numbers or date of birth. It still never clicks the send button.

[Download Alex](/download) to try it on your next application in Pakistan, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
