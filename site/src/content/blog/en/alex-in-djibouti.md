---
title: 'Alex now works for job applications in Djibouti'
description: 'Alex now fills job forms in Djibouti, in French, in Arabic or in both. Your ID, CNSS number and other personal answers stay with you.'
date: 2026-12-27
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-djibouti'
translatedFrom: null
draft: false
---

Djibouti has [two official languages, Arabic and French](https://mjp.univ-perp.fr/constit/dj2010.htm), and a form there can come in either one, or with both in the same label: "Nom / اللقب". Alex could already write your CV and cover letter in both languages, but filling in the form was still up to you.

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in Djibouti

**Forms in French, in Arabic, or in both.** Alex reads "Prénom", "الاسم الأول" and "Prénom / الاسم". When a label is in two languages, Alex fills the field only if both halves ask for the same thing. If they differ, Alex asks you.

**In Arabic, Alex reads whole labels only.** "رقم الهاتف" gets your phone, but "هاتف العمل" (your work phone) is asked. "العنوان" gets your address, and "العنوان البريدي" (your postal address) is asked. You answer a few more questions this way, and a wrong detail is less likely to end up in a form.

**Your details, with Djibouti as home.** In Settings, or during the first setup, you can pick Djibouti as your home country. Alex then asks for your street, quartier, city and région. The post office has [five-digit postcodes](https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/djiEn.pdf), so there is a field for yours, but you can leave it empty.

**Your région in the form's language.** You pick the city of Djibouti or one of the [five régions](https://assets.publishing.service.gov.uk/media/6634e9dbcf3b5081b14f315e/Djibouti_Toponymic_Factfile.pdf) once. A form in French gets "Ali Sabieh", and a form in Arabic "علي صبيح". The commune (Balbala, Boulaos or Ras-Dika in the capital), the arrondissement and the sous-préfecture aren't in Your details, so Alex asks you instead of filling in your quartier or your région. A boîte postale is asked too.

**Alex knows when a job is in Djibouti.** Alex works out a job's country from the posting's location, such as "Djibouti", "Balbala", "Ali Sabieh" or "جيبوتي". "DJ" alone isn't enough, since it is also a disc jockey, and neither is a site whose address ends in `.dj`, unless it is the government's `.gouv.dj`. "Rue de Djibouti, Paris" is in France. Alex doesn't guess when nothing else helps.

**The pay you want, not the pay you have.** "Prétentions salariales" and "الراتب المتوقع" get the pay you want from Your details. "Salaire actuel", "الراتب الحالي" and a bare "Salaire" are asked, since they can mean what you earn now. "Francs" means Djiboutian francs there: if you saved your pay in dollars or in CFA francs, or per year when the form asks per month, Alex asks.

**What else Alex fills in.** When you choose "Fill it for me", Alex fills your names, email and phone. A home phone, a second phone or a work phone isn't filled with your mobile. Leave to work is answered only from a permission you saved for Djibouti, never from one for Ethiopia or for a whole zone such as COMESA. Next to every answer, the review shows where it came from.

**Your CV.** Exported resumes for a job in Djibouti use [A4 paper](https://en.wikipedia.org/wiki/ISO_216), unless you chose a paper size in Settings. [One career site](https://africarrieres.com/djibouti/fr/guide/pratique/rediger-cv) says CVs there often have a photo and your date of birth. Alex leaves both out, and the review tells you, so you can add them yourself if you want to.

## What Alex leaves to you, and why

- **ID numbers and bank details:** your carte nationale d'identité (بطاقة الهوية), your CNSS number, a NIF, your ANEFIP number, your passport and driving licence numbers, and your RIB, D-Money or Waafi account.
- **Who you are:** your sex, nationality, ethnie, clan or tribe (القبيلة), région of origin, religion, politics, union membership and sexual orientation.
- **Your health and family:** a disability, your health or HIV status, pregnancy, your date and place of birth, your age, your situation de famille (الحالة الاجتماعية), your children, your parents' names, your name before marriage, and the "personne à contacter".
- **Your situation:** your casier judiciaire, a residence or work permit, and military service.

The law is on your side here. The [constitution](https://mjp.univ-perp.fr/constit/dj2010.htm) (article 1) promises equality without distinction by language, origin, race, sex or religion. The [Labour Code](https://www.icnl.org/wp-content/uploads/Djibouti_labcode.pdf) (article 3) forbids employers to take your sex, age, race, social origin, nationality, union membership or opinions into account when they hire. The rest of the list is Alex's own rule.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Alex is built never to keep government ID numbers, payment details or dates of birth. The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Envoyer ma candidature" or "إرسال الطلب"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes.

## Not yet checked by someone in Djibouti

We built this support from public sources, such as the laws above and the [application form of a French school in Djibouti](https://lfdjibouti.org/wp-content/uploads/2026/01/2026_dossier_candidature.pdf). Each is listed in Alex's code with the date we read it. We found no employer's form that we could read online, and none in Arabic, so the words forms in Djibouti really use may differ. We also couldn't read the text of the Code du numérique of 2025, which covers personal data, and found no source for the length of a CNSS number. Nobody who lives in Djibouti and fills these forms has checked the labels yet.

Somali and Afar aren't languages Alex reads on forms. Alex asks you about most labels it can't read. If an AI model works one out, the review marks that answer "Placed by AI", so check it. Alex never clicks a button it can't read.

That is why Your details shows a note when Djibouti is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps, above all if the label is in Arabic.

## What's next

This release also adds [Madagascar](/blog/alex-in-madagascar), [Seychelles](/blog/alex-in-seychelles), [Vanuatu](/blog/alex-in-vanuatu), [Burundi](/blog/alex-in-burundi), [Rwanda](/blog/alex-in-rwanda) and [the Comoros](/blog/alex-in-comoros). Alex already works in [Chad](/blog/alex-in-chad) and [Egypt](/blog/alex-in-egypt), and other countries come next.

## In short

Alex now fills job forms in Djibouti, in French, in Arabic or in both, with your names, email, phone, the pay you want, and your address with its quartier and région. Your commune and current pay are asked. Your identity card and CNSS numbers, situation de famille and other personal answers stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in Djibouti, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
