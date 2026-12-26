---
title: 'Alex now works for job applications in Canada'
description: 'Alex now fills Canadian job forms in English and French. Your SIN and your answers to employment equity questions stay with you.'
date: 2026-12-26
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-canada'
translatedFrom: null
draft: false
---

A Canadian application form can look just like an American one. It is often on the same application sites, with the same boxes for your name, address and resume. The differences come further down: a province instead of a state, a question about whether you are legally entitled to work in Canada, and a set of voluntary questions about who you are that aren't the American ones.

Those last questions matter most here. If you saved answers for US equal-opportunity questions, a tool that can't tell the two countries apart could type them into a Canadian form. Alex can tell them apart. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Canada

**Forms in English, in French, or in both.** Alex fills "First name", "Prénom" and "First name / Prénom" alike. It also fills a French form when the job was posted in English. "Nom" gets your family name, while "Nom de naissance" (your name at birth) is asked, because it may be another one.

**Your province, by the name the form uses.** Your details asks for your address with its city, province and postal code. If you saved "QC", a list that offers "Québec" or "Quebec" still gets the right choice. Your apartment stays in your street line, so a separate box for a unit number is asked, and so is Quebec's "Région administrative".

**Alex knows when a job is in Canada.** Alex works out a job's country from the posting's location, such as "Toronto, ON", "Montréal" or "Remote - Canada", and from sites whose address ends in `.ca`. "London, ON" is in Canada, while "London" alone isn't enough to go on. "San Francisco, CA" is still California. "Ontario, CA" could be the province or the city in California, so Alex doesn't guess.

**Whether you may work in Canada.** "Are you legally entitled to work in Canada?" gets the answer you saved for Canada. If you only saved one for another country, such as the United States, Alex asks you.

**The pay you want, not the pay you have.** "Salary expectations" and "Attentes salariales" get the pay you want. A field for your current or last pay is always asked.

**Your resume.** Exported resumes for a job in Canada use US Letter paper, unless you chose a size in Settings. The government's [Job Bank](https://www.jobbank.gc.ca/findajob/resources/write-good-resume) advises leaving out a photo and your age, and Alex leaves both out.

## What Alex leaves to you, and why

- **ID numbers and bank details:** your Social Insurance Number (SIN, or NAS in French), and your health card, driver's licence, passport, permanent resident card and work permit numbers, and your bank details.
- **Employment equity questions:** whether you are a woman, Indigenous, a member of a visible minority or a person with a disability, along with your gender, pronouns and sexual orientation.
- **Your status and origin:** your citizenship, whether you are a permanent resident, where you were born and your mother tongue.
- **The rest of your life:** your date of birth and age, marital status and family, religion, politics, health, a criminal record, a photo and your emergency contacts.

Canadian sources are clear about much of this. The federal [Code of Practice for the SIN](https://www.canada.ca/en/employment-social-development/services/sin/reports/code-of-practice.html) tells employers not to ask for it on a job application. The [Ontario Human Rights Commission](https://www.ohrc.on.ca/en/iv-human-rights-issues-all-stages-employment/4-designing-application-forms) says application forms shouldn't ask for a photo, your date of birth, your birthplace or whether you are a permanent resident, though they may ask whether you are legally entitled to work in Canada. [Quebec's human rights commission](https://www.cdpdj.qc.ca/storage/app/media/publications/formulaire_emploi.pdf) gives similar advice in French. The rest of the list is Alex's own rule.

**Employment equity questions are different: some employers have a reason to ask.** The federal government's [survey template](https://www.canada.ca/en/employment-social-development/corporate/portfolio/labour/programs/employment-equity/tools-resources/workfore-survey-template.html) asks about four groups: women, Aboriginal persons, persons with a disability and members of a visible minority. Those aren't the groups on American forms, and what you share is up to you. So Alex never answers these questions on a Canadian form, whatever you saved for American ones. It does the same when it can't tell which country a job is in.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Alex is built never to keep government ID numbers, payment details or dates of birth. The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Submit application" or "Soumettre ma candidature"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes.

## Not yet checked by someone in Canada

We built Canada's support from public sources, such as the ones above. Each is listed in Alex's code with the date we read it. Laws differ between provinces, and we read Ontario's and Quebec's guidance, not every province's. Nobody who lives in Canada and fills these forms has checked the labels yet, in English or in French.

That is why Your details shows a note when Canada is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps.

## What's next

This release also adds [France](/blog/alex-in-france), [Monaco](/blog/alex-in-monaco), [Haiti](/blog/alex-in-haiti), [Ivory Coast](/blog/alex-in-ivory-coast) and [Senegal](/blog/alex-in-senegal). Other French-speaking countries come next.

## In short

Alex now fills Canadian job forms in English and French with your name, contact details, address, the pay you want and whether you may work in Canada. Your SIN, your status and every employment equity question stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in Canada, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
