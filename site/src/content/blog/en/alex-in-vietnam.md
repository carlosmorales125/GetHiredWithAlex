---
title: 'Alex now works for job applications in Vietnam'
description: 'Alex now fills Vietnamese job forms in Vietnamese or English, family name first, with both your addresses. Your CCCD and religion stay with you.'
date: 2026-12-17
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-vietnam'
translatedFrom: null
draft: false
---

Alex could already write your resume and cover letter in Vietnamese, but filling in a Vietnamese application form was another matter. Vietnamese forms are usually in Vietnamese, sometimes in English, and sometimes written without accents. They put your family name first ("Nguyễn Văn An"). They often ask for two addresses: where you live now (chỗ ở hiện tại) and your permanent registered residence (địa chỉ thường trú). And many follow the old personal history form, the sơ yếu lý lịch, which asks things a US form never does: your CCCD number, your ethnic group (dân tộc), your religion, your hometown (quê quán), and the dates you joined the Youth Union and the Party.

This release changes that. Alex now knows how Vietnamese job forms are put together, fills in what it can from your details, and hands the rest back to you on purpose. This post explains what works, what Alex leaves to you and why, and how you can help us get it right.

## What works for applications in Vietnam

**Your details, with Vietnam as home.** In Settings, or during the first setup, you can pick Vietnam as your home country. Alex then checks phone numbers and tells you when a number doesn't look like a Vietnamese one.

**Your current address and your registered residence.** Many people in Vietnam live somewhere other than their permanent registered residence, and forms ask for both. The [sơ yếu lý lịch template on LuatVietnam](https://luatvietnam.vn/bieu-mau/mau-so-yeu-ly-lich-571-19437-article.html) has a line for each. With Vietnam as your home country, Your details has a second form, "Address on your ID card", for your registered residence when it differs from where you live. If they are the same, you check "This is the address on my ID card" on your home address instead.

**Your name, the Vietnamese way round.** On a Vietnamese form, Alex writes your full name family name first, so "Họ và tên" gets "Nguyễn Văn An", not "Văn An Nguyễn". Separate fields for your family name (Họ) and given name (Tên) get each part from Your details.

**Alex knows when a job is in Vietnam.** When you add a job, Alex works out its country from the posting's location, such as "Hanoi" or "TP.HCM", and from the site and the form's language. That matters, because the job's country decides how Alex treats the form and your resume.

**Form labels in Vietnamese and English.** Alex recognizes the fields of a Vietnamese form in Vietnamese and in English, including short forms such as "SĐT". The questions Alex leaves to you are recognized even when a form writes them without accents, such as "So CCCD" or "Dan toc".

**What Alex fills in.** When you choose "Fill it for me", Alex fills the fields it has a clear answer for in Your details: your full name, family name and given name, your email, your phone number, and where you live now with its province or city. A field that asks for your permanent registered residence gets the address you marked as the one on your ID card, never your current address. If you haven't saved one, Alex asks you. Next to every answer, the review shows where it came from.

**Your resume, for a Vietnamese job.** Exported resumes for a job in Vietnam use A4 paper, unless you chose a paper size in Settings. Many Vietnamese CVs include a photo and a date of birth: [CareerLink's guide to a CV's personal information](https://www.careerlink.vn/cam-nang-viec-lam/viet-cv-resume/cach-viet-thong-tin-ca-nhan-trong-cv) says a photo is the norm for Vietnamese companies, and [VietnamWorks' CV guide](https://www.vietnamworks.com/wowcv) lists the date of birth among a CV's personal details. Alex never keeps your date of birth and leaves both out, so the review tells you that if you want them on your resume, you add them yourself.

## What Alex leaves to you, and why

Some questions on Vietnamese forms are about who you are, not what you can do. Alex doesn't answer them for you:

- **ID numbers:** your personal identification number, on your căn cước card or your CCCD (or the older CMND), with its date and place of issue, and the numbers of your personal tax code (MST), social and health insurance (BHXH, BHYT), driver's license and passport. Under the [Identity Law, in force since 1 July 2024](https://lsvn.vn/nhung-diem-moi-cua-luat-can-cuoc-co-hieu-luc-thi-hanh-tu-ngay-01-7-2024-1717141027-a144149.html), new cards are căn cước cards, and CCCD cards already issued stay valid until they expire.
- **Who you are:** your ethnic group, religion, Party and Youth Union membership, hometown, gender, marital status and nationality. [Decree 13/2023](https://viettimes.vn/11-thong-tin-du-lieu-ca-nhan-co-ban-va-10-thong-tin-du-lieu-ca-nhan-nhay-cam-can-bao-ve-post168361.html) counted political and religious views and racial and ethnic origin as sensitive personal data. Since 1 January 2026 the [Personal Data Protection Law and Decree 356/2025](https://luatvietnam.vn/legal-updates/the-latest-law-on-personal-data-protection-and-the-guiding-documents-892-106778-article.html) have replaced that decree.
- **Your body:** your health, height, weight and blood type. Alex leaves blood type to you too, although the old decree didn't count it as sensitive.
- **Family and birth:** your parents' names, your children and other dependants, your date of birth, your age and your place of birth.
- **Military service** and **your photo**: whether you have done military service (nghĩa vụ quân sự), and the 4×6 photo many forms ask for.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the field's own label from the form, such as Số CCCD or Dân tộc. You type those answers yourself, in the browser window, before you click the send button.

Why not just save them once and fill them every time? Because they are exactly the details you would least want leaked, and the ones that are easiest to get wrong without you noticing:

- **ID numbers and dates of birth are never stored.** Alex has never kept government ID numbers or dates of birth, and that hasn't changed for Vietnam. What Alex never keeps can't leak from Alex's data, and Alex never fills them in for you.
- **Answers to sensitive questions are never stored either.** When Alex recognizes a question as asking for your ethnic group, your religion, your Party membership or another of these, it never saves your answer and never asks an AI model to draft one.
- **US equal-opportunity answers stay on US forms.** If you saved answers to US voluntary self-identification questions, Alex uses them only on forms for jobs it places in the United States. A Vietnamese form's gender question is always yours to answer.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders such as `{{phone.primary}}` instead of your contact details and addresses, and Alex puts the real values in on your computer. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

Nothing about this release changes the most important rule: **Alex never submits an application.** Alex stops before the final button (such as "Gửi"), shows you what it filled in and where each answer came from, and lists what you still need to fill in yourself. You check everything in the browser window and click the button when you are ready.

The browser agent is also optional. If you would rather fill Vietnamese forms by hand, Alex still writes your tailored resume and cover letter, and you send them yourself.

## Not yet checked by someone in Vietnam

We built Vietnam's support from public sources: Vietnamese law on identity cards and personal data, the sơ yếu lý lịch template, and guides from Vietnamese job sites. Each source is listed in Alex's code with the date we looked it up. Some of those pages couldn't be read automatically, including the full text of the new data protection decree, and the Vietnamese labels haven't been checked yet by someone who lives in Vietnam and fills these forms.

That is why Your details shows a note when Vietnam is your home country: "These details for Vietnam haven't been checked by someone who lives there yet." Next to it is a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing.

If you live in Vietnam and something looks wrong, such as a field Alex doesn't recognize, a label it misreads, or a question it should have left to you, please tell us. A one-line email with the field's label helps.

## What's next

Vietnam is the seventh country Alex supports, after the United States, India, Japan, Brazil, Egypt and Indonesia. Each new country comes as its own release, researched from its own sources and announced here on the blog. More countries will follow.

## In short

Alex now fills Vietnamese job application forms with your full name, family name first, your family and given names, email, phone number, where you live now with its province or city, and your permanent registered residence from the address you marked, in Vietnamese or English. It leaves your CCCD and other ID numbers, ethnic group, religion, Party and Youth Union membership, hometown, gender, marital status, nationality, health, height, weight, blood type, military service, your family, your photo, and your date and place of birth for you to fill in yourself, and never keeps your ID numbers or date of birth. It still never clicks the send button.

[Download Alex](/download) to try it on your next application in Vietnam, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
