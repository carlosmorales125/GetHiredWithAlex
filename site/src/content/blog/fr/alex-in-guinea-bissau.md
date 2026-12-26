---
title: Alex prend en charge les candidatures en Guinée-Bissau
description: 'Alex remplit les formulaires en Guinée-Bissau en portugais ou en anglais : nom, coordonnées et adresse. Votre BI et votre NIF restent à vous.'
date: 2026-12-20
author: Quanhex
tags:
  - confidentialité
  - CV
translationKey: alex-in-guinea-bissau
translatedFrom:
  language: en
  hash: 9a2fcc134ffcf847
draft: false
---

Votre CV et votre lettre de motivation adaptés, Alex savait déjà les rédiger ; le formulaire de candidature pour un poste en Guinée-Bissau, en revanche, restait à votre charge. Là-bas, les formulaires sont en portugais, parfois en anglais, et en plus de votre nom et de votre adresse, ils demandent souvent votre BI, votre NIF, votre date de naissance, votre nationalité et votre religion.

Cette version change cela. Alex remplit maintenant les champs auxquels vos informations répondent et vous rend le reste, délibérément. Vous trouverez ici ce qui fonctionne, ce qu’Alex vous laisse, ce qu’Alex ne sait pas encore reconnaître, et comment nous aider.

## Ce qui fonctionne pour les candidatures en Guinée-Bissau

**Vos informations, avec la Guinée-Bissau comme pays de résidence.** La Guinée-Bissau peut être choisie comme pays de résidence dans les Paramètres ou lors de la première configuration. Alex vérifie alors les numéros de téléphone et vous avertit quand l’un d’eux ne ressemble pas à un numéro bissau-guinéen. Une adresse y a des champs distincts pour la rue, le code postal à quatre chiffres et la localité.

**Alex reconnaît une offre située en Guinée-Bissau.** Lorsque vous ajoutez une offre, Alex déduit le pays du lieu indiqué dans l’annonce, comme Bissau, Bafatá ou Gabú, et du site, comme une adresse qui se termine par `.gw`.

**Le portugais du Portugal, pas celui du Brésil.** Pour une offre en Guinée-Bissau, Alex lit un formulaire en portugais comme du portugais européen, quelle que soit l’étiquette de langue de l’annonce ; « Apelido » y est donc votre nom de famille. Si vous laissez Alex choisir la langue des documents, une annonce en portugais vous vaut un CV et une lettre de motivation en portugais européen.

**Ce qu’Alex remplit.** Avec « Remplir pour moi », Alex remplit tout ce à quoi Vos informations répondent clairement : votre prénom (« Nome »), votre nom de famille (« Apelido »), votre e-mail, votre téléphone, la rémunération souhaitée et votre adresse avec son code postal et sa localité. Dans un champ de téléphone pour une offre en Guinée-Bissau, un portable comme « 955 012 345 », « +245 955 012 345 » ou « 00245 955 012 345 » est pris pour un téléphone. À côté de chaque réponse, la vérification indique d’où elle vient.

**Votre CV.** Les CV exportés pour une offre en Guinée-Bissau utilisent [le format A4, comme dans la plupart des pays hors d’Amérique du Nord](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), sauf si vous avez choisi un format de papier dans les Paramètres. Nous n’avons trouvé aucune source sur la question de savoir si les employeurs y attendent une photo ou une date de naissance sur un CV ; la vérification n’ajoute donc pas de note, et Alex laisse les deux de côté.

## Ce qu’Alex vous laisse, et pourquoi

Alex ne répond pas à ces questions à votre place :

- **Numéros d’identité et coordonnées bancaires :** votre BI (Bilhete de Identidade), votre NIF, vos numéros de passeport et de permis de conduire, et votre IBAN, NIB ou d’autres coordonnées bancaires.
- **Qui vous êtes :** votre civilité (Tratamento : Sr., Sra.), votre genre, votre nationalité, votre titre de séjour ou visa, votre origine ethnique, votre religion, vos opinions politiques, votre appartenance syndicale et votre orientation sexuelle.
- **Famille :** votre situation familiale (estado civil), vos enfants et les noms de vos parents (filiação).
- **Santé et naissance :** un handicap, votre santé, une grossesse, vos date et lieu de naissance, votre âge et la photo que demandent certains formulaires.
- **Votre passé et d’autres personnes :** le casier judiciaire, le service militaire et vos contacts d’urgence.

Nous avons trouvé peu de textes de loi à citer ici. Le Code du travail (Lei n.º 7/2022) interdit la discrimination dans l’emploi fondée sur le genre (article 48), selon la lecture qu’en fait le rapport [Women, Business and the Law 2024 de la Banque mondiale](https://www.worldbank.org/content/dam/sites/wbl/documents/pilot/2024-nov-14/WBL24_2-0_Guinea-bissau.pdf) ; nous n’avons pas pu ouvrir le texte du code lui-même, et nous n’avons trouvé aucune loi sur la protection des données. La liste ci-dessus repose donc sur une règle qu’Alex applique dans tous les pays : les numéros d’identité, les coordonnées bancaires et les questions sur qui vous êtes, sur votre famille et sur votre naissance, c’est à vous d’y répondre.

Quand un formulaire pose l’une de ces questions, Alex laisse le champ vide et l’ajoute à la liste **« Remplissez ces champs vous-même avant d’envoyer »**, avec l’intitulé du formulaire, comme « N.º do BI » ou « Religião ». Vous saisissez ces réponses vous-même, dans la fenêtre du navigateur, avant de cliquer sur le bouton d’envoi. Nous avons conçu Alex pour ne jamais conserver de numéros de pièces officielles, de données de paiement ni de dates de naissance. Alex n’enregistre jamais les réponses à ces questions sensibles et ne demande jamais à un modèle d’IA d’en rédiger une. Les réponses américaines sur l’égalité des chances restent sur les formulaires américains.

Les informations qu’Alex conserve restent sur votre ordinateur, dans une base de données chiffrée quand votre système le permet, et les modèles d’IA voient des marqueurs à la place de vos coordonnées et de votre adresse. La [page Confidentialité dès la conception](/privacy-by-design) explique ce fonctionnement.

## Ce qu’Alex ne sait pas encore reconnaître

Nous n’avons trouvé aucune source sur la forme ou la clé de contrôle d’un BI ou d’un NIF bissau-guinéen. Alex ne reconnaît donc ces numéros qu’à leur nom.

Sur un formulaire, un champ intitulé « N.º do BI », « NIF » ou « Número do passaporte » vous est toujours laissé. Dans le texte que vous saisissez dans Alex, par exemple une réponse que vous enregistrez, Alex ne refuse l’un de ces numéros que s’il vient juste après son nom : « BI n.º 1234567 » ou « NIF: 123456789 » n’est jamais conservé. Les mêmes chiffres isolés, sans rien pour les nommer, sont pour Alex un nombre comme un autre. Si vous tapez l’un de ces numéros dans Alex, indiquez son nom, ou mieux, ne le tapez pas.

## Alex n’envoie toujours pas votre candidature

**Alex n’envoie jamais une candidature.** Alex s’arrête avant le bouton final (comme « Enviar candidatura »), vous montre ce qui a été rempli et d’où vient chaque réponse, et liste ce qu’il vous reste à remplir vous-même. Le bouton d’envoi, c’est vous qui cliquez dessus, quand vous le décidez. L’agent de navigation reste par ailleurs facultatif : si vous préférez remplir les formulaires à la main, Alex rédige toujours votre CV et votre lettre de motivation adaptés.

## Pas encore relu par une personne en Guinée-Bissau

La prise en charge de la Guinée-Bissau repose sur peu de sources : le rapport de la Banque mondiale, la [fiche NATLEX du Code du travail](https://natlex.ilo.org/dyn/natlex2/r/natlex/fe/details?p3_isn=115720) et des listes publiques de numéros de téléphone. Chacune figure dans le code d’Alex avec la date de consultation. Les intitulés en portugais et en anglais n’ont pas encore été relus par une personne qui vit en Guinée-Bissau.

C’est pourquoi Vos informations affichent une note quand la Guinée-Bissau est votre pays de résidence : « Ces informations n’ont pas encore été vérifiées par une personne qui vit dans ce pays : Guinée-Bissau. » À côté se trouve un lien **Signaler un problème**, qui ouvre votre propre messagerie avec un message à notre intention ; Alex n’envoie rien. Si vous vivez en Guinée-Bissau et que quelque chose vous semble faux, écrivez-nous. Un e-mail d’une ligne avec l’intitulé du champ suffit.

## La suite

La Guinée-Bissau n’arrive pas seule. Alex 1.5.0 apporte aussi [le Portugal](/blog/alex-in-portugal), [l’Angola](/blog/alex-in-angola), [le Mozambique](/blog/alex-in-mozambique), [le Cap-Vert](/blog/alex-in-cape-verde), [Sao Tomé-et-Principe](/blog/alex-in-sao-tome-and-principe), [le Timor oriental](/blog/alex-in-timor-leste) et [la Guinée équatoriale](/blog/alex-in-equatorial-guinea), chacun avec son propre article. Avec [le Brésil](/blog/alex-in-brazil), Alex fonctionne désormais pour les candidatures dans les neuf pays où le portugais est langue officielle. Des pays hispanophones s’y sont ajoutés depuis, et les pays francophones sont en préparation.

## En bref

Alex remplit désormais les formulaires de candidature en Guinée-Bissau, en portugais ou en anglais, avec votre nom, votre e-mail, votre téléphone, la rémunération souhaitée et votre adresse avec son code postal et sa localité. Votre BI, votre NIF et vos autres numéros d’identité, vos coordonnées bancaires, votre religion, votre date de naissance et les autres questions personnelles restent entre vos mains, et Alex ne clique jamais sur le bouton d’envoi.

[Téléchargez Alex](/download) pour votre prochaine candidature en Guinée-Bissau.
