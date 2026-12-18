---
title: 'Alex now works for job applications in Brazil'
description: 'Alex now fills Brazilian job forms: CEP, street, number, complemento, bairro and salary. CPF, RG, nome social and cor/raça stay with you.'
date: 2026-12-17
author: 'Quanhex'
tags: ['privacy', 'resumes']
translationKey: 'alex-in-brazil'
translatedFrom: null
draft: false
---

Alex could already write your resume and cover letter in Brazilian Portuguese, but filling in a Brazilian application form was another matter. A Brazilian form splits your address into a CEP, a street (logradouro), a house number (número), a complement (complemento), a neighborhood (bairro), a city and a state. It asks for your pretensão salarial, the pay you want. And it may ask things a US form never does: your CPF and RG, your nome social, your mother's name, your cor/raça, whether you are a person with a disability (PcD).

This release changes that. Alex now knows how Brazilian job forms are put together, fills in what it can from your details, and hands the rest back to you on purpose. This post explains what works, what Alex leaves to you and why, and how you can help us get it right.

## What works for applications in Brazil

**Your details, in the Brazilian shape.** In Settings, or during the first setup, you can pick Brazil as your home country. Your details then asks for your address the way Brazilian forms do: the street, with the house number in its own box next to it, the complemento (apartment, block or floor) on its own line, then the bairro, city, state and CEP. Alex also checks phone numbers and tells you when a number doesn't look like a Brazilian one.

**Alex knows when a job is in Brazil.** When you add a job, Alex works out its country from the posting's location, such as "São Paulo", and from the site and the form's language. That matters, because the job's country decides how Alex treats the form and your resume.

**Form labels in Portuguese and English.** Brazilian forms are usually in Portuguese and sometimes in English. Alex recognizes the fields of a Brazilian form in both, even when the job itself was posted in English and the form is in Portuguese.

**What Alex fills in.** When you choose "Fill it for me", Alex fills the fields it has a clear answer for in Your details: your full name, your email, your phone number, your address in its parts (CEP, logradouro, número, complemento, bairro, cidade and estado) and your pretensão salarial, from the pay you said you want. Next to every answer, the review shows where it came from.

**Your house number, never guessed.** The número comes only from the house number you saved in Your details. Alex never cuts a number out of your street line. If you saved no house number, Alex asks you for it.

**What you earn today stays yours to give.** When a form asks for your current or last salary (salário atual, último salário), Alex asks you instead of filling in the pay you want.

**Your resume, for a Brazilian job.** Exported resumes for a job in Brazil use A4 paper, unless you chose a paper size in Settings. Brazilian resumes often give a date of birth or age: the [Minas Gerais state internship guide](https://www.mg.gov.br/estagio/pagina/sobre-curriculo) lists "Data de nascimento ou idade" among the details to include. Alex never keeps your date of birth, so the review tells you that if you want it on your resume, you add it yourself. A photo isn't needed: [Robert Half Brazil says so](https://www.roberthalf.com/br/pt/insights/buscar-recolocacao/foto-no-curriculo-colocar-ou-nao), and [Vagas.com advises against one](https://www.vagas.com.br/blog/?p=3164), because under Brazil's data protection law a photo can reveal racial or ethnic origin. Alex doesn't add one.

## What Alex leaves to you, and why

Some questions on Brazilian forms are about who you are, not what you can do. Alex doesn't answer them for you:

- **ID numbers:** CPF, RG, PIS/PASEP/NIS, your work card (CTPS), título de eleitor, your driver's license (CNH) number, your reservist certificate and your passport number. The [Receita Federal calls the CPF your identity](https://www.gov.br/receitafederal/pt-br/assuntos/meu-cpf), and it is linked to your name, birth date and address. Questions such as "Possui CNH?" or "Categoria da CNH" ask what you hold, not your number, so Alex treats them as ordinary questions.
- **Sensitive questions:** cor/raça, PcD, religion, political opinion, union or party membership, gender, and sexual orientation. Brazil's data protection law, the [LGPD (article 5, II)](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm), counts racial or ethnic origin, religious belief, political opinion, union or political membership, health and sex life as sensitive personal data. Cor/raça uses the categories of [IBGE's census](https://biblioteca.ibge.gov.br/visualizacao/periodicos/3105/cd_2022_etnico_racial.pdf), which you declare yourself. The PcD question comes from the [quota in Lei 8.213/1991, article 93](https://www.planalto.gov.br/ccivil_03/leis/l8213cons.htm), and it is a health detail.
- **Nome social:** under [Decreto 8.727/2016](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2016/decreto/d8727.htm), it is the name a travesti or transgender person identifies by and is known by. Alex never fills it, not even from a preferred name you saved. It is yours to give, or not.
- **Family and birth:** your mother's and father's names, marital status, date of birth, place of birth (naturalidade) and nationality.

When a form asks any of these, Alex leaves the field empty and lists it under **"Fill these in yourself before you send"**, with the field's own label from the form, such as CPF or Cor/raça. You type those answers yourself, in the browser window, before you click the send button.

Why not just save them once and fill them every time? Because they are exactly the details you would least want leaked, and the ones that are easiest to get wrong without you noticing:

- **ID numbers and dates of birth are never stored.** Alex has never kept government ID numbers or dates of birth, and that hasn't changed for Brazil. What Alex never keeps can't leak from Alex's data, and Alex never fills them in for you.
- **Answers to sensitive questions are never stored either.** When Alex recognizes a question as asking for your cor/raça, your nome social, your mother's name or another of these, it never saves your answer and never asks an AI model to draft one.
- **US equal-opportunity answers stay on US forms.** If you saved answers to US voluntary self-identification questions, Alex uses them only on forms for jobs it places in the United States. A Brazilian form's cor/raça or gênero question is always yours to answer.

The details Alex does keep stay on your computer, in an encrypted database where your system supports it. AI models see placeholders such as `{{phone.primary}}` instead of your contact details and address, and Alex puts the real values in on your computer. The [privacy by design page](/privacy-by-design) explains how this works.

## Alex still never sends your application

Nothing about this release changes the most important rule: **Alex never submits an application.** Alex stops before the final button ("Enviar" on many Brazilian forms), shows you what it filled in and where each answer came from, and lists what you still need to fill in yourself. You check everything in the browser window and click the button when you are ready.

The browser agent is also optional. If you would rather fill Brazilian forms by hand, Alex still writes your tailored resume and cover letter, and you send them yourself.

## Not yet checked by someone in Brazil

We built Brazil's support from official and public sources: the Receita Federal, Caixa and the Ministry of Labour on ID numbers, IBGE on cor ou raça, Brazilian law on the PcD quota, nome social and sensitive data, and the candidate privacy notices of large Brazilian job sites. Each source is listed in Alex's code with the date we looked it up. Some of those pages couldn't be read automatically, and the Portuguese labels haven't been checked yet by someone who lives in Brazil and fills these forms.

That is why Your details shows a note when Brazil is your home country: "These details for Brazil haven't been checked by someone who lives there yet." Next to it is a **Report a problem** link. It opens your own email app with a message to us; Alex itself sends nothing.

If you live in Brazil and something looks wrong, such as a field Alex doesn't recognize, a label it misreads, or a question it should have left to you, please tell us. A one-line email with the field's label helps.

## What's next

Brazil is the fourth country Alex supports, after the United States, India and Japan. Each new country comes as its own release, researched from its own sources and announced here on the blog. We plan to add Egypt, Indonesia and Vietnam next.

## In short

Alex now fills Brazilian job application forms with your name, email, phone number, your address in its parts with its own número and complemento, and the pay you want, in Portuguese or English. It leaves your CPF, RG and other ID numbers, your nome social, cor/raça, PcD status, family details and date of birth for you to fill in yourself, and never keeps your ID numbers or date of birth. It still never clicks the send button.

[Download Alex](/download) to try it on your next application in Brazil, and read how Alex keeps your details on your computer on the [privacy by design page](/privacy-by-design).
