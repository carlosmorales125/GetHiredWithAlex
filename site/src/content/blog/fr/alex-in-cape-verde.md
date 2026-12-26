---
title: Alex prend en charge les candidatures au Cap-Vert
description: 'Alex remplit les formulaires cap-verdiens en portugais ou en anglais, avec code postal, localité et île. Votre CNI et votre NIF restent à vous.'
date: 2026-12-20
author: Quanhex
tags:
  - confidentialité
  - CV
translationKey: alex-in-cape-verde
translatedFrom:
  language: en
  hash: d2551fbb97bfd1dd
draft: false
---

Alex savait déjà rédiger votre CV et votre lettre de motivation adaptés, mais remplir le formulaire de candidature pour un poste au Cap-Vert vous revenait encore. Les formulaires cap-verdiens sont en portugais, parfois en anglais. L’adresse y comprend votre île (« Ilha ») et votre concelho (la commune), et l’on vous demande souvent votre CNI, votre NIF, votre date de naissance et votre situation familiale (estado civil).

Cette version change cela. Alex remplit désormais les champs auxquels vos informations répondent et vous laisse le reste, volontairement. Voici ce qui fonctionne, ce qu’Alex vous laisse, ce qu’Alex ne sait pas encore reconnaître, et comment vous pouvez nous aider.

## Ce qui fonctionne pour les candidatures au Cap-Vert

**Vos informations, avec le Cap-Vert comme pays de résidence.** Dans les Paramètres, ou lors de la première configuration, vous pouvez choisir le Cap-Vert comme pays de résidence. Alex vérifie alors les numéros de téléphone et vous prévient quand l’un d’eux ne ressemble pas à un numéro cap-verdien. Dans Vos informations, une adresse cap-verdienne a ses propres champs pour la rue, le code postal à quatre chiffres, la localité et l’île ; le champ de l’île s’intitule « Île ».

**Alex reconnaît une offre située au Cap-Vert.** Quand vous ajoutez une offre, Alex en déduit le pays à partir du lieu indiqué, comme Praia ou Mindelo, et du site, comme une adresse qui se termine par `.cv`. Le nom d’une île seul, comme « Sal » ou « Santiago », ne situe rien, car on retrouve les mêmes noms ailleurs ; « Santiago, Cabo Verde », si.

**Le portugais du Portugal, pas celui du Brésil.** Pour une offre au Cap-Vert, Alex lit un formulaire en portugais comme du portugais européen, quelle que soit l’étiquette de langue de l’annonce : « Apelido » y est votre nom de famille. Si vous laissez Alex choisir la langue des documents, une annonce en portugais donne un CV et une lettre de motivation en portugais européen.

**Ce qu’Alex remplit.** Quand vous choisissez « Remplir pour moi », Alex remplit les champs pour lesquels Vos informations donnent une réponse claire : votre prénom (« Nome »), votre nom de famille (« Apelido »), votre e-mail, votre téléphone, la rémunération souhaitée et votre adresse, avec « Código Postal », la localité et « Ilha ». Le « Concelho » vous est demandé, car Alex ne le conserve pas. Dans un champ de téléphone pour une offre au Cap-Vert, un numéro à sept chiffres commençant par 5 ou 9, comme « 991 12 34 », « +238 991 12 34 » ou « 00238 991 12 34 », est pris pour un téléphone. À côté de chaque réponse, la vérification indique sa provenance.

**Votre CV.** Les CV exportés pour une offre au Cap-Vert utilisent [le format A4, comme dans la plupart des pays hors d’Amérique du Nord](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), sauf si vous avez choisi un format de papier dans les Paramètres. Nous n’avons trouvé aucune source fiable indiquant si les employeurs cap-verdiens attendent une photo ou une date de naissance sur un CV ; la vérification n’ajoute donc pas de note, et Alex laisse les deux de côté.

## Ce qu’Alex vous laisse, et pourquoi

Alex ne répond pas à ces questions à votre place :

- **Numéros d’identité et coordonnées bancaires :** votre CNI (Cartão Nacional de Identificação), un ancien BI, votre NIF, vos numéros de passeport et de permis de conduire, et votre IBAN, NIB ou d’autres coordonnées bancaires.
- **Qui vous êtes :** votre civilité (Tratamento : Sr., Sra.), votre genre, votre nationalité, votre titre de séjour ou visa, votre origine ethnique, votre religion, vos opinions politiques, votre appartenance syndicale et votre orientation sexuelle.
- **Famille :** votre situation familiale, vos enfants et les noms de vos parents (filiação).
- **Santé et naissance :** un handicap, votre santé, une grossesse, vos date et lieu de naissance, votre âge et la photo que demandent certains formulaires.
- **Votre passé et d’autres personnes :** le casier judiciaire, le service militaire et vos contacts d’urgence.

La loi cap-verdienne sur la protection des données, la [Lei n.º 133/V/2001](https://www.afapdp.org/wp-content/uploads/2018/05/Cap-vert-Lei-n°133-V-2001-do-22-janeiro-2001.pdf), interdit de traiter les données relatives aux convictions politiques, philosophiques ou idéologiques, à la foi religieuse, à l’appartenance à un parti ou à un syndicat, à l’origine raciale ou ethnique, à la vie privée, à la santé et à la vie sexuelle, sauf consentement exprès de la personne ou autorisation d’une loi (article 8). Nous n’avons pas pu lire le texte même du Code du travail ; le reste de la liste relève donc d’une règle qu’Alex applique dans tous les pays.

Quand un formulaire pose l’une de ces questions, Alex laisse le champ vide et l’ajoute à la liste **« Remplissez ces champs vous-même avant d’envoyer »**, avec l’intitulé du formulaire lui-même, comme « CNI » ou « Estado civil ». Vous saisissez ces réponses vous-même, dans la fenêtre du navigateur, avant de cliquer sur le bouton d’envoi. Nous avons conçu Alex pour ne jamais conserver de numéros de pièces officielles, de données de paiement ni de dates de naissance. Alex n’enregistre jamais les réponses à ces questions sensibles et ne demande jamais à un modèle d’IA d’en rédiger une. Les réponses américaines sur l’égalité des chances restent sur les formulaires américains.

Les informations qu’Alex conserve restent sur votre ordinateur, dans une base de données chiffrée quand votre système le permet, et les modèles d’IA voient des marqueurs à la place de vos coordonnées et de votre adresse. La [page Confidentialité dès la conception](/privacy-by-design) explique ce fonctionnement.

## Ce qu’Alex ne sait pas encore reconnaître

Nous n’avons trouvé aucune source officielle sur la forme ou la clé de contrôle d’une CNI, d’un BI ou d’un NIF cap-verdien. Alex ne connaît donc ces numéros que par leur nom.

Sur un formulaire, un champ intitulé « CNI », « NIF », « N.º do BI » ou « Número do passaporte » vous est toujours laissé. Dans le texte que vous saisissez dans Alex, par exemple une réponse que vous enregistrez, Alex ne refuse l’un de ces numéros que s’il suit directement son nom : « CNI: 1234567 », « BI-1234567 » ou « Passaporte n.º … » ne sont jamais conservés. Les mêmes chiffres seuls, sans rien pour les nommer, ressemblent pour Alex à n’importe quel autre nombre. Si vous tapez l’un de ces numéros dans Alex, nommez-le, ou mieux, n’en mettez pas.

## Alex n’envoie toujours pas votre candidature

**Alex n’envoie jamais une candidature.** Alex s’arrête avant le bouton final (comme « Enviar candidatura »), vous montre ce qui a été rempli et d’où vient chaque réponse, et liste ce qu’il vous reste à remplir vous-même. Vous cliquez sur le bouton d’envoi au moment choisi. L’agent de navigation reste par ailleurs facultatif : si vous préférez remplir les formulaires à la main, Alex rédige toujours votre CV et votre lettre de motivation adaptés.

## Pas encore relu par une personne au Cap-Vert

Nous avons conçu la prise en charge du Cap-Vert à partir de quelques sources publiques : la loi sur la protection des données, la [fiche NATLEX du Code du travail](https://natlex.ilo.org/dyn/natlex2/r/natlex/fe/details?p3_isn=78217) et des listes publiques de numéros de téléphone cap-verdiens. Chacune figure dans le code d’Alex avec la date de consultation. Les intitulés en portugais et en anglais n’ont pas encore été relus par une personne qui vit au Cap-Vert.

C’est pourquoi Vos informations affichent une note quand le Cap-Vert est votre pays de résidence : « Ces informations n’ont pas encore été vérifiées par une personne qui vit dans ce pays : Cap-Vert. » À côté se trouve un lien **Signaler un problème**, qui ouvre votre propre messagerie avec un message à notre intention ; Alex n’envoie rien. Si vous vivez au Cap-Vert et que quelque chose vous semble faux, écrivez-nous ; et si vous connaissez une source officielle sur le numéro de la CNI, c’est encore mieux.

## La suite

Le Cap-Vert n’arrive pas seul. Alex 1.5.0 apporte aussi [le Portugal](/blog/alex-in-portugal), [l’Angola](/blog/alex-in-angola), [le Mozambique](/blog/alex-in-mozambique), [la Guinée-Bissau](/blog/alex-in-guinea-bissau), [Sao Tomé-et-Principe](/blog/alex-in-sao-tome-and-principe), [le Timor oriental](/blog/alex-in-timor-leste) et [la Guinée équatoriale](/blog/alex-in-equatorial-guinea), chacun avec son propre article. Avec [le Brésil](/blog/alex-in-brazil), Alex fonctionne désormais pour les candidatures dans les neuf pays où le portugais est langue officielle. Des pays hispanophones s’y sont ajoutés depuis, et les pays francophones sont en préparation.

## En bref

Alex remplit désormais les formulaires de candidature cap-verdiens, en portugais ou en anglais, avec votre nom, votre e-mail, votre téléphone, la rémunération souhaitée et votre adresse avec son code postal, sa localité et son île. Votre CNI et vos autres numéros d’identité, vos coordonnées bancaires, votre situation familiale, votre date de naissance et les autres questions personnelles restent entre vos mains, et Alex ne clique jamais sur le bouton d’envoi.

[Téléchargez Alex](/download) pour votre prochaine candidature au Cap-Vert.
