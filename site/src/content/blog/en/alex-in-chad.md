---
title: 'Alex now works for job applications in Chad'
description: 'Alex now fills job forms in Chad, in French, in Arabic or in both. Your NNI, CNPS number and other personal answers stay with you.'
date: 2026-12-27
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-chad'
translatedFrom: null
draft: false
---

Chad has [two official languages, French and Arabic](https://mjp.univ-perp.fr/constit/td2023.htm), and a form there can come in either one, or with both in the same label: "Nom / اللقب". Alex could already write your CV and cover letter in both languages, but filling in the form was still up to you.

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Chad

**Forms in French, in Arabic, or in both.** Alex reads "Prénom", "الاسم الأول" and "Prénom / الاسم". When a label is in two languages, Alex fills the field only if both halves ask for the same thing. If they differ, Alex asks you.

**In Arabic, Alex reads whole labels only.** "رقم الهاتف" gets your phone, but "هاتف العمل" (your work phone) is asked. "العنوان" gets your address, and "العنوان البريدي" (your postal address) is asked. "الاسم" next to a field for "اللقب" is asked too, because it can mean your given name alone. You answer a few more questions this way, and a wrong detail is less likely to end up in a form.

**Your details, with Chad as home.** In Settings, or during the first setup, you can pick Chad as your home country. Alex then asks your address the way it is written there: street, quartier, city and province. There is no postal code to fill in.

**Your province in the form's language.** You pick one of the [twenty-three provinces](https://assets.publishing.service.gov.uk/media/6502d32897d3960014482e73/Chad_Toponymic_Factfile.pdf) once. A form in French gets "Logone Occidental", and a form in Arabic "لوغون الغربي". The département (المحافظة), the commune (البلدية), the canton and N'Djamena's carré aren't in Your details, so Alex asks you instead of filling in your province or your quartier. A boîte postale is asked too.

**Alex knows when a job is in Chad.** Alex works out a job's country from the posting's location, such as "N'Djamena", "Moundou" or "أبشي", and from sites whose address ends in `.td`. "TD" alone isn't enough, since it is also a bank, and "Lake Chad" isn't either. Alex doesn't guess when nothing else helps.

**The pay you want, not the pay you have.** "Prétentions salariales" and "الراتب المتوقع" get the pay you want from Your details. "Salaire actuel", "الراتب الحالي" and a bare "Salaire" or "الراتب" are asked, since they can mean what you earn now. If a form wants the amount per month and you saved it per year, or in another currency, Alex asks.

**What else Alex fills in.** When you choose "Fill it for me", Alex fills your names, email and phone. A landline, a second phone or a work phone isn't filled with your mobile. Leave to work is answered only from a permission you saved for Chad, never from one for Cameroon or for the whole CEMAC. Next to every answer, the review shows where it came from.

**Your CV.** Exported resumes for a job in Chad use [A4 paper](https://en.wikipedia.org/wiki/ISO_216), unless you chose a paper size in Settings. [One career site](https://africarrieres.com/tchad/fr/guide/pratique/rediger-cv) advises leaving out a photo and your date of birth unless the employer asks, and Alex leaves them out.

## What Alex leaves to you, and why

- **ID numbers and bank details:** your NNI (الرقم الوطني) and identity card, your CNPS number, a NIF, your ONAPE card, your passport and driving licence numbers, and your RIB or mobile money account.
- **Who you are:** your sex, nationality, ethnie or tribe (القبيلة), province of origin, religion, politics, union membership and sexual orientation.
- **Your health and family:** a disability, your health or HIV status, pregnancy, your date and place of birth, your age, your situation matrimoniale (الحالة الاجتماعية), your children, your parents' names, your name before marriage, and the "personne à contacter".
- **Your situation:** your casier judiciaire, a residence or work permit, and military service.

The law is on your side here. The [constitution of 2023](https://mjp.univ-perp.fr/constit/td2023.htm) (article 15) forbids distinctions by origin, race, sex, religion, political opinion or social position. The [data protection law of 2015](https://arcep.td/sites/default/files/Loi-N%C2%B007-PR-2015.pdf) counts religious, political and union opinions, health, and prosecutions as sensitive data. The rest of the list is Alex's own rule.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Alex is built never to keep government ID numbers, payment details or dates of birth. The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Envoyer ma candidature" or "إرسال الطلب"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes.

## Not yet checked by someone in Chad

We built this support from public sources, such as the laws above, the [census form of 2009](https://users.pop.umn.edu/~rmccaa/IPUMSI/CensusForms/Africa/td2009ef_chad_enumeration_forms.fr.pdf) and a [scholarship form of the French embassy](https://tchad.campusfrance.org/system/files/medias/documents/2024-12/FORMULAIRE_Appel%20de%20bourses%20.pdf). Each is listed in Alex's code with the date we read it. We found no application form in Arabic that we could read online, so the Arabic labels are ordinary standard Arabic, and the words forms in Chad really use may differ. We also found no source for the length of an NNI. Nobody who lives in Chad and fills these forms has checked the labels yet.

That is why Your details shows a note when Chad is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps, above all if the label is in Arabic.

## What's next

This release also adds [Benin](/blog/alex-in-benin), [Togo](/blog/alex-in-togo), [Niger](/blog/alex-in-niger), [Guinea](/blog/alex-in-guinea) and [the Central African Republic](/blog/alex-in-central-african-republic). Alex already works in [Cameroon](/blog/alex-in-cameroon) and [Egypt](/blog/alex-in-egypt), and other countries come next.

## In short

Alex now fills job forms in Chad, in French, in Arabic or in both, with your names, email, phone, the pay you want, and your address with its quartier and province. Your département, commune and current pay are asked. Your NNI, CNPS number, situation matrimoniale and other personal answers stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in Chad, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
