---
title: 'Alex now works for job applications in Japan'
description: 'Alex now fills Japanese job forms: name readings, postal code, prefecture and address parts. My Number, birth date and photo stay with you.'
date: 2026-12-17
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-japan'
translatedFrom: null
draft: false
---

Alex could already write your resume and cover letter in Japanese, but filling in a Japanese application form was another matter. A Japanese form asks for your family name and given name in separate boxes, usually followed by how each one is read in katakana (セイ and メイ). It splits your address into a postal code, a prefecture, a city, a block number (番地) and a building and room. And it may ask things a US form never does: your My Number, your registered domicile (本籍), your date of birth, a photo.

This release changes that. Alex now knows how Japanese job forms are put together, fills in what it can from your details, and hands the rest back to you on purpose. This post explains what works, what Alex leaves to you and why, and how you can help us get it right.

## What works for applications in Japan

**Your details, in the Japanese shape.** In Settings, or during the first setup, you can pick Japan as your home country. Your details then asks for your name's reading next to your name, and for your address the way Japanese forms do: postal code, prefecture, city, street, block number, and building and room on their own lines. Alex also checks phone numbers and tells you when a number doesn't look like a Japanese one.

**Alex knows when a job is in Japan.** When you add a job, Alex works out its country from the posting's location, such as "Tokyo" or "東京", and from the site and the form's language. That matters, because the job's country decides how Alex treats the form and your resume. A job in Tokyo posted in English still gets a Japanese form read in Japanese.

**Form labels in Japanese and English.** Japanese forms are usually in Japanese and sometimes in English. Alex recognizes the fields of a Japanese form in both.

**What Alex fills in.** When you choose "Fill it for me", Alex fills the fields it has a clear answer for in Your details: your family name and given name, their readings, your email, your phone number, and your address in its parts (postal code, prefecture, city, street, block number, building and room). Next to every answer, the review shows where it came from.

**Your name, in the right order and the right reading.** On a Japanese form, Alex writes a full name family name first. The readings come only from what you saved in Your details: Alex never makes up a katakana reading from the way your name is spelled in Latin letters. If you didn't save a reading and the form asks for one, Alex asks you.

**Your resume, for a Japanese job.** Exported resumes for a job in Japan use A4 paper, unless you chose a paper size in Settings. Japanese resumes usually have a photo and a date of birth: the [example resume form published by Japan's Ministry of Health, Labour and Welfare](https://www.mhlw.go.jp/content/11600000/04.pdf) has a box for each. Alex never keeps either, so it leaves a labeled empty space for both in the PDF and Word files it saves, and the review tells you so. You add your photo and date of birth yourself, in the Word file. Alex's resume isn't the standard 履歴書 form itself; it is your tailored resume with room for these two details.

## What Alex leaves to you, and why

Some questions on Japanese forms are about who you are, not what you can do. Alex doesn't answer them for you:

- **ID numbers:** My Number (individual number), residence card, driver's license, passport, basic pension and employment insurance numbers. Japan's Digital Agency says businesses may ask for your My Number only for [social security, tax and disaster procedures](https://www.digital.go.jp/policies/mynumber_faq_04), and not before they have decided to hire you.
- **Personal and sensitive questions:** date of birth, age, gender, photo, registered domicile (本籍) and birthplace, spouse and family, nationality, status of residence, religion, political party and other beliefs, and health or blood type. The Ministry of Health, Labour and Welfare asks employers [not to ask about many of these at all](https://www.mhlw.go.jp/www2/topics/topics/saiyo/saiyo1.htm), such as your registered domicile, your family, your religion and the party you support.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the field's own label from the form, such as マイナンバー or 本籍. A photo upload is listed there too. You type those answers yourself, in the browser window, before you click the send button.

Why not just save them once and fill them every time? Because they are exactly the details you would least want leaked, and the ones that are easiest to get wrong without you noticing:

- **ID numbers and dates of birth are never stored.** Alex has never kept government ID numbers or dates of birth, and that hasn't changed for Japan. What Alex never keeps can't leak from Alex's data, and Alex never fills them in for you.
- **Answers to sensitive questions are never stored either.** When Alex recognizes a question as asking for your registered domicile, your family, your religion or another of these, it never saves your answer and never asks an AI model to draft one.
- **US equal-opportunity answers stay on US forms.** If you saved answers to US voluntary self-identification questions, Alex uses them only on forms for jobs it places in the United States. A Japanese form's 性別 (gender) question is always yours to answer.

Everything else works as before. The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders such as `{{phone.primary}}` instead of your contact details and address, and Alex puts the real values in on your computer. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

Nothing about this release changes the most important rule: **Alex never submits an application.** Alex stops before the final button (送信 on many Japanese forms), shows you what it filled in and where each answer came from, and lists what you still need to fill in yourself. You check everything in the browser window and click the button when you are ready.

The browser agent is also optional. If you would rather fill Japanese forms by hand, Alex still writes your tailored resume and cover letter, and you send them yourself.

## Not yet checked by someone in Japan

We built Japan's support from official and public sources: the Digital Agency's My Number questions and answers, the Ministry of Health, Labour and Welfare's fair hiring guidance and example resume form, the Immigration Services Agency's residence card material, and the help pages of large Japanese job sites. Each source is listed in Alex's code with the date we looked it up. Some of those sites couldn't be read automatically, and the Japanese labels haven't been checked yet by someone who lives in Japan and fills these forms.

That is why Your details shows a note when Japan is your home country: "These details for Japan haven't been checked by someone who lives there yet." Next to it is a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing.

If you live in Japan and something looks wrong, such as a field Alex doesn't recognize, a label it misreads, or a question it should have left to you, please tell us. A one-line email with the field's label helps.

## What's next

Japan is the third country Alex supports, after the United States and India. Each new country comes as its own release, researched from its own sources and announced here on the blog. We plan to add Brazil, Egypt, Indonesia and Vietnam next.

## In short

Alex now fills Japanese job application forms with your name and its reading, your email, phone number and address in its parts, in Japanese or English. It leaves My Number, your date of birth, your photo and sensitive questions for you to fill in yourself, never keeps your ID numbers or date of birth, and leaves a labeled space on your resume for the photo and date of birth Japanese employers expect. It still never clicks the send button.

[Download Alex](/download) to try it on your next application in Japan, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
