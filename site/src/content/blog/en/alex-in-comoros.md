---
title: 'Alex now works for job applications in the Comoros'
description: 'Alex now fills job forms in the Comoros, with your island and quartier. Your national number, CNSPS and other personal answers stay with you.'
date: 2026-12-27
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-comoros'
translatedFrom: null
draft: false
---

A form in the Comoros can ask for your quartier, your commune, your préfecture and your island. It can call that island Grande Comore or Ngazidja, and ask in French or in Arabic. Alex could already write your CV and cover letter in both languages, but filling in the form was still up to you.

This release changes that. Alex fills in what your details answer and hands the rest back to you on purpose. Here is what works, what Alex leaves to you and why, and how you can help.

## What works for applications in the Comoros

**Your details, with the Comoros as home.** In Settings, or during the first setup, you can pick the Comoros as your home country. Alex then asks for your street, quartier, city and island. There is no postal code to fill in.

**Your island by any of its names.** You pick Grande Comore, Anjouan or Mohéli once. In a list, Alex finds it as "Ngazidja", "Ndzuwani (Anjouan)" or "Île autonome de Mohéli" too, and a form in Arabic gets "القمر الكبرى". "Île souhaitée" (the island you would like to work on) is asked, never filled with the one you live on.

**What Alex asks instead of guessing.** The commune, the préfecture, the village, a "région" and a boîte postale aren't in Your details. Alex asks you, and doesn't put your quartier or your island there.

**Forms in French, in Arabic, or in both.** [Shikomori, French and Arabic](https://constituteproject.org/constitution/Comoros_2018.pdf?lang=EN) are the official languages. Alex reads "Prénoms", "الاسم الأول" and "Prénoms / الاسم". When a label is in two languages, Alex fills the field only if both halves ask for the same thing. In Arabic, Alex reads whole labels only: "رقم الهاتف" gets your phone, but "هاتف العمل" (your work phone) is asked.

**Alex knows when a job is in the Comoros.** Alex works out a job's country from the posting's location, such as "Moroni", "Mutsamudu, Anjouan" or "موروني", and from sites whose address ends in `.km`. "KM" alone isn't enough, since it is also kilometres, and "Moroni, Utah" is in the United States. The constitution counts Mayotte among the islands and France governs it; a job there has a country code of its own, so Alex doesn't fill its forms by the rules in this post.

**The pay you want, not the pay you have.** "Prétentions salariales" and "الراتب المتوقع" get the pay you want from Your details. "Salaire actuel" and a bare "Salaire" are asked, since they can mean what you earn now. "Francs" and "FC" mean Comorian francs there: if you saved your pay in euros, or per year when the form asks per month, Alex asks.

**What else Alex fills in.** When you choose "Fill it for me", Alex fills your names, email and phone, with every given name for "Prénoms". A landline, a second phone or a work phone isn't filled with your mobile. Leave to work is answered only from a permission you saved for the Comoros, never from one for Mayotte or France, or for a whole zone such as COMESA. Next to every answer, the review shows where it came from.

**Your CV.** Exported resumes for a job in the Comoros use [A4 paper](https://en.wikipedia.org/wiki/ISO_216), unless you chose a paper size in Settings. [One career site](https://africarrieres.com/comores/fr/guide/pratique/rediger-cv) advises leaving out a photo unless the employer asks, and Alex leaves it out, with your date of birth.

## What Alex leaves to you, and why

- **ID numbers and bank details:** your numéro national d'identité and identity card (بطاقة الهوية), a NIP, your CNSPS number, a NIF, your passport and driving licence numbers, and your RIB, Huri Money, MVola or Holo account.
- **Who you are:** your sex, nationality, ethnie, island or village of origin, religion, politics, union membership and sexual orientation.
- **Your health and family:** a disability, your health or HIV status, pregnancy, your date and place of birth, your age, your situation matrimoniale (الحالة الاجتماعية), your children, your parents' names, your name before marriage, and the "personne à contacter".
- **Your situation:** your casier judiciaire, a residence or work permit, and military service.

The law is on your side here. The [constitution of 2018](https://constituteproject.org/constitution/Comoros_2018.pdf?lang=EN) (article 2) promises equality without distinction by race, sex, religion or political belief. The [data protection law of 2014](https://justice.gouv.km/wp-content/uploads/2025/03/loi-du-26-juin-2014-portant-protection-des-donnees-a-caractere-personnel.pdf) (article 6) forbids collecting your political or religious opinions, union membership, health or sexual life without your express consent. The rest of the list is Alex's own rule.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the form's own label. You type those answers yourself, in the browser window.

Alex is built never to keep government ID numbers, payment details or dates of birth. The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders instead of your contact details and address. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

**Alex never submits an application.** Alex stops before the final button (such as "Soumettre ma candidature" or "إرسال الطلب"), shows you what was filled in, and lists what is left for you. You click the send button when you are ready. The browser agent is optional too: you can apply by hand with the documents Alex writes.

## Not yet checked by someone in the Comoros

We built this support from public sources, such as the laws above, the [identity card law of 2014](https://justice.gouv.km/wp-content/uploads/2025/03/loi-du-24-juin-2014-instituant-la-carte-nationale-didentite-comorienne-numerisee-biometrique.pdf) and an [application form of the European Union's delegation](https://www.eeas.europa.eu/sites/default/files/documents/2023/Curriculum_vitae_2023_0.docx). Each is listed in Alex's code with the date we read it. We found no local employer's form that we could read online, and none in Arabic, so the words forms in the Comoros really use may differ. We also couldn't read the Labour Code's text, and found no source for the length of a national number. Nobody who lives in the Comoros and fills these forms has checked the labels yet.

Shikomori isn't a language Alex reads on forms. Alex asks you about most labels it can't read. If an AI model works one out, the review marks that answer "Placed by AI", so check it. Alex never clicks a button it can't read.

That is why Your details shows a note when the Comoros is your home country, with a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing. A one-line email with the field's label helps, above all if the label is in Arabic.

## What's next

This release also adds [Madagascar](/blog/alex-in-madagascar), [Seychelles](/blog/alex-in-seychelles), [Vanuatu](/blog/alex-in-vanuatu), [Burundi](/blog/alex-in-burundi), [Rwanda](/blog/alex-in-rwanda) and [Djibouti](/blog/alex-in-djibouti). Alex already works in [France](/blog/alex-in-france) and [Chad](/blog/alex-in-chad), and other countries come next.

## In short

Alex now fills job forms in the Comoros, in French, in Arabic or in both, with your names, email, phone, the pay you want, and your address with its quartier and island. Your commune, préfecture and current pay are asked. Your national number, CNSPS number, situation matrimoniale and other personal answers stay with you, and Alex never clicks the send button.

[Download Alex](/download) to try it on your next application in the Comoros, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
