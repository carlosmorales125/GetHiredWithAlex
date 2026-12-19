---
title: 'Alex now works for job applications in China'
description: 'Alex now fills Chinese job forms, with your name family name first and your hukou address apart. Your ID number, ethnicity and politics stay with you.'
date: 2026-12-19
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-china'
translatedFrom: null
draft: false
---

Alex could already write your resume and cover letter in Chinese, but filling in a Chinese application form was another matter. Forms in mainland China are usually in Chinese, sometimes in English. They often ask for two addresses: where you live now, and the address of your household registration (户籍, hukou). And many ask things a US form never does: your ID number, your ethnicity (民族), your political status (政治面貌) and your marital status.

This release changes that. Alex now knows how Chinese job forms are put together, fills in what it can from your details, and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in China

**Your details, with China as home.** In Settings, or during the first setup, you can pick China as your home country. Alex then checks phone numbers and tells you when a number doesn't look like a Chinese one.

**Where you live and your hukou address.** Forms often ask for both. The [application form of a Chinese Academy of Sciences institute](https://isl.cas.cn/rcdw/rczp/202507/P020250731655100020521.docx), for example, asks for your 户籍所在地 (where your household is registered) as well as a mailing address. With China as your home country, Your details has a second form, "Address on your ID card", for your hukou address when it differs from where you live. If they are the same, you check "This is the address on my ID card" on your home address instead.

**Alex knows when a job is in China.** When you add a job, Alex works out its country from the posting's location, such as "Shanghai" or "深圳", and from the site. This covers mainland China only: a job in Hong Kong, Macau or Taiwan isn't treated as a job in China.

**Form labels in Chinese and English.** Alex recognizes the fields of a Chinese form in Simplified Chinese and in English, such as "现居住地址" (current address) or "户籍地址" (hukou address).

**Your name, family name first.** On a Chinese form, Alex writes a name in Chinese characters family name first and without a space, as it is written in China: 王小明, not "小明 王". A field that asks for your name in pinyin or English (姓名拼音, 英文名) gets only a name you saved in Latin letters; if you haven't, Alex asks you.

**What Alex fills in.** When you choose "Fill it for me", Alex fills the fields it has a clear answer for in Your details: your name, email, mobile number, the pay you want (期望薪资), and your current address with its city, province and postcode. A field that asks for your hukou address gets the address you marked as the one on your ID card, never your current address. If you haven't saved one, Alex asks you. When a form asks for your current pay (目前薪资), Alex asks you; it never puts the pay you want there. Next to every answer, the review shows where it came from.

**Your resume, for a Chinese job.** Exported resumes for a job in China use [A4 paper, as in most countries outside North America](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), unless you chose a paper size in Settings. The privacy policy of the job site [Zhaopin (智联招聘)](https://img01.zhaopin.com/2012/other/mobile/legal/protocol/2025/%E6%99%BA%E8%81%94%E6%8B%9B%E8%81%98%E9%9A%90%E7%A7%81%E6%94%BF%E7%AD%96_2025V4.pdf) lists a photo and your year and month of birth among a resume's basic information, so the review adds a note for China: if employers there expect a photo or date of birth, add them yourself. Alex never keeps your date of birth and leaves both out.

## What Alex leaves to you, and why

Some questions on Chinese forms are about who you are, not what you can do. Alex doesn't answer them for you:

- **ID numbers:** your resident ID number (身份证号码), your passport number, your travel permit for Hong Kong, Macau or Taiwan, your social security and housing fund accounts, and your driving licence number. The [resident ID number has 18 characters and includes your date of birth](https://en.wikipedia.org/wiki/Resident_Identity_Card).
- **Origin and politics:** your ethnicity (民族), your political status (政治面貌), your native place (籍贯) and the type of your hukou (户口性质).
- **Marriage and children:** your marital status and any question about children. A [2019 notice from nine government departments](https://www.chinanews.com/sh/2019/02-25/8763588.shtml) says employers may not ask women about marriage and childbirth when hiring.
- **Other people:** your family members and your emergency contacts. These are someone else's details, so Alex never fills them with yours.
- **Who you are:** your religion, gender and nationality.
- **Your body and birth:** your health, height, weight and blood type, your date of birth, your age, your place of birth, and the photo many forms ask for.

China's [Personal Information Protection Law](https://www.cac.gov.cn/2021-08/20/c_1631050028355286.htm) counts biometrics, religious belief, specific identity, medical health, financial accounts, whereabouts and the information of children under 14 as sensitive personal information (article 28), which needs your separate consent (article 29).

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the field's own label from the form, such as 身份证号码 or 政治面貌. You type those answers yourself, in the browser window, before you click the send button.

Why not just save them once and fill them every time? Because they are exactly the details you would least want leaked, and the ones that are easiest to get wrong without you noticing:

- **ID numbers and dates of birth are never stored.** Alex has never kept government ID numbers or dates of birth, and that hasn't changed for China. What Alex never keeps can't leak from Alex's data, and Alex never fills them in for you.
- **Answers to sensitive questions are never stored either.** When Alex recognizes a question as asking for your ethnicity, your political status, your native place or another of these, it never saves your answer and never asks an AI model to draft one.
- **US equal-opportunity answers stay on US forms.** If you saved answers to US voluntary self-identification questions, Alex uses them only on forms for jobs it places in the United States. A Chinese form's 民族 or gender question is always yours to answer.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders such as `{{phone.primary}}` instead of your contact details and addresses, and Alex puts the real values in on your computer. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

Nothing about this release changes the most important rule: **Alex never submits an application.** Alex stops before the final button (such as "提交"), shows you what it filled in and where each answer came from, and lists what you still need to fill in yourself. You check everything in the browser window and click the button when you are ready.

The browser agent is also optional. If you would rather fill Chinese forms by hand, Alex still writes your tailored resume and cover letter, and you send them yourself.

## Not yet checked by someone in China

We built China's support from public sources: the Personal Information Protection Law, the 2019 hiring notice, Zhaopin's privacy policy, a Chinese Academy of Sciences institute's application form, and the structure of the resident ID number. Each source is listed in Alex's code with the date we looked it up. Some couldn't be read automatically, including the national ID standard itself and 51job's site, and the application forms many employers use need an account. The Chinese and English labels haven't been checked yet by someone who lives in China and fills these forms.

That is why Your details shows a note when China is your home country: "These details for China haven't been checked by someone who lives there yet." Next to it is a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing.

If you live in China and something looks wrong, such as a field Alex doesn't recognize or a question it should have left to you, please tell us. A one-line email with the field's label helps.

## What's next

China is the tenth country Alex supports, after the United States, India, Japan, Brazil, Egypt, Indonesia, Vietnam, Pakistan and Bangladesh. Each new country comes as its own release, researched from its own sources and announced here on the blog. More countries will follow.

## In short

Alex now fills Chinese job application forms with your name (family name first), email, mobile number, the pay you want, your current address with its city, province and postcode, and your hukou address from the address you marked, in Chinese or English. It leaves your ID numbers, ethnicity, political status, native place, hukou type, marital status, family, emergency contacts, religion, health, photo and date of birth to you, and never keeps your ID numbers or date of birth. It still never clicks the send button.

[Download Alex](/download) to try it on your next application in China, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
