---
title: Alex prend désormais en charge les candidatures au Japon
description: 'Alex remplit les formulaires japonais : lecture du nom, code postal, préfecture et adresse. My Number, date de naissance et photo restent chez vous.'
date: 2026-12-17
author: Quanhex
tags:
  - confidentialité
  - CV
translationKey: alex-in-japan
translatedFrom:
  language: en
  hash: 71ace1d083c0f924
draft: false
---

Alex savait déjà rédiger votre CV et votre lettre de motivation en japonais, mais remplir un formulaire de candidature japonais, c’était une autre histoire. Un formulaire japonais demande votre nom de famille et votre prénom dans des cases séparées, généralement suivis de leur lecture en katakana (セイ et メイ). Il découpe votre adresse en code postal, préfecture, ville, numéro de bloc (番地), et bâtiment et appartement. Et il peut demander ce qu’un formulaire américain ne demande jamais : votre My Number, votre domicile enregistré (本籍), votre date de naissance, une photo.

Cette version change cela. Alex sait désormais comment sont construits les formulaires d’emploi japonais, remplit ce qui peut l’être à partir de vos informations, et vous laisse volontairement le reste. Cet article explique ce qui fonctionne, ce qu’Alex vous laisse et pourquoi, et comment vous pouvez nous aider à bien faire les choses.

## Ce qui fonctionne pour les candidatures au Japon

**Vos informations, au format japonais.** Dans Paramètres, ou pendant la première configuration, vous pouvez choisir le Japon comme pays de résidence. Vos informations vous demande alors la lecture de votre nom à côté de votre nom, et votre adresse comme les formulaires japonais : code postal, préfecture, ville, rue, numéro de bloc, puis bâtiment et appartement sur des lignes à part. Alex vérifie aussi les numéros de téléphone et vous prévient quand un numéro ne ressemble pas à un numéro japonais.

**Alex sait quand une offre se trouve au Japon.** Quand vous ajoutez une offre, Alex détermine son pays à partir du lieu indiqué dans l’annonce, comme « Tokyo » ou « 東京 », ainsi que du site et de la langue du formulaire. C’est important, car le pays de l’offre décide de la façon dont Alex traite le formulaire et votre CV. Même publiée en anglais, une offre à Tokyo a un formulaire japonais qui est lu en japonais.

**Des libellés de formulaire en japonais et en anglais.** Les formulaires japonais sont généralement en japonais, et parfois en anglais. Alex reconnaît les champs d’un formulaire japonais dans les deux langues.

**Ce qu’Alex remplit.** Quand vous choisissez « Remplir pour moi », Alex remplit les champs pour lesquels Vos informations donne une réponse claire : votre nom de famille et votre prénom, leur lecture, votre e-mail, votre numéro de téléphone et votre adresse en plusieurs parties (code postal, préfecture, ville, rue, numéro de bloc, bâtiment et appartement). À côté de chaque réponse, la vérification indique d’où elle vient.

**Votre nom, dans le bon ordre et avec la bonne lecture.** Sur un formulaire japonais, Alex écrit le nom complet en commençant par le nom de famille. Les lectures viennent uniquement de ce que vous avez enregistré dans Vos informations : Alex n’invente jamais une lecture en katakana à partir de l’orthographe de votre nom en lettres latines. Si vous n’avez pas enregistré de lecture et que le formulaire en demande une, Alex vous la demande.

**Votre CV, pour une offre au Japon.** Les CV exportés pour une offre au Japon utilisent le format A4, sauf si vous avez choisi un format du papier dans Paramètres. Les CV japonais comportent généralement une photo et une date de naissance : le [modèle de CV publié par le ministère japonais de la Santé, du Travail et des Affaires sociales](https://www.mhlw.go.jp/content/11600000/04.pdf) prévoit une case pour chacune. Alex ne conserve jamais ni l’une ni l’autre ; Alex laisse donc pour les deux un espace vide avec un libellé dans les fichiers PDF et Word enregistrés, et la vérification vous le signale. Vous ajoutez vous-même votre photo et votre date de naissance, dans le fichier Word. Le CV d’Alex n’est pas le formulaire standard 履歴書 lui-même ; c’est votre CV adapté, avec de la place pour ces deux informations.

## Ce qu’Alex vous laisse, et pourquoi

Certaines questions des formulaires japonais portent sur qui vous êtes, pas sur ce que vous savez faire. Alex n’y répond pas à votre place :

- **Numéros d’identité :** My Number (numéro individuel), carte de résident, permis de conduire, passeport, numéros de pension de base et d’assurance emploi. L’Agence du numérique du Japon indique que les entreprises ne peuvent vous demander votre My Number que pour les [démarches de sécurité sociale, d’impôts et liées aux catastrophes](https://www.digital.go.jp/policies/mynumber_faq_04), et pas avant d’avoir décidé de vous embaucher.
- **Questions personnelles et sensibles :** date de naissance, âge, genre, photo, domicile enregistré (本籍) et lieu de naissance, conjoint et famille, nationalité, statut de résidence, religion, parti politique et autres convictions, et santé ou groupe sanguin. Le ministère de la Santé, du Travail et des Affaires sociales demande aux employeurs de [ne pas poser du tout bon nombre de ces questions](https://www.mhlw.go.jp/www2/topics/topics/saiyo/saiyo1.htm), comme votre domicile enregistré, votre famille, votre religion et le parti que vous soutenez.

Quand un formulaire pose l’une de ces questions, Alex laisse le champ vide et l’ajoute sous **« Remplissez ces champs vous-même avant d’envoyer »**, avec le libellé du champ tel qu’il figure dans le formulaire, comme マイナンバー ou 本籍. Un champ pour envoyer une photo y figure aussi. Vous saisissez ces réponses vous-même, dans la fenêtre du navigateur, avant de cliquer sur le bouton d’envoi.

Pourquoi ne pas les enregistrer une fois pour toutes et les remplir à chaque fois ? Parce que ce sont précisément les informations dont vous voudriez le moins qu’elles fuitent, et celles qu’il est le plus facile de mal remplir sans s’en apercevoir :

- **Les numéros d’identité et les dates de naissance ne sont jamais enregistrés.** Alex n’a jamais conservé de numéros d’identité officiels ni de dates de naissance, et cela ne change pas pour le Japon. Ce qu’Alex ne conserve jamais ne peut pas fuiter depuis les données d’Alex, et Alex ne les remplit jamais à votre place.
- **Les réponses aux questions sensibles ne sont pas enregistrées non plus.** Quand Alex reconnaît une question qui porte sur votre domicile enregistré, votre famille, votre religion ou un autre de ces sujets, Alex n’enregistre jamais votre réponse et ne demande jamais à un modèle d’IA d’en rédiger une.
- **Les réponses américaines sur l’égalité des chances restent sur les formulaires américains.** Si vous avez enregistré des réponses aux questions américaines d’auto-identification volontaire, Alex ne les utilise que sur les formulaires d’offres qu’Alex situe aux États-Unis. La question 性別 (genre) d’un formulaire japonais, c’est toujours à vous d’y répondre.

Tout le reste fonctionne comme avant. Les informations qu’Alex conserve restent sur votre ordinateur, dans une base de données chiffrée si votre système le permet. Les modèles d’IA voient des marqueurs comme `{{phone.primary}}` au lieu de vos coordonnées et de votre adresse, et Alex insère les vraies valeurs sur votre ordinateur. La [page Confidentialité dès la conception](/privacy-by-design) explique comment cela fonctionne.

## Alex n’envoie toujours jamais votre candidature

Cette version ne change rien à la règle la plus importante : **Alex n’envoie jamais de candidature.** Alex s’arrête avant le dernier bouton (送信 sur de nombreux formulaires japonais), vous montre ce qui a été rempli et d’où vient chaque réponse, et liste ce qu’il vous reste à remplir vous-même. Vous vérifiez tout dans la fenêtre du navigateur et cliquez sur le bouton quand vous le décidez.

L’agent de navigation est aussi facultatif. Si vous préférez remplir les formulaires japonais à la main, Alex rédige toujours votre CV et votre lettre de motivation adaptés, et vous les envoyez vous-même.

## Pas encore vérifié par quelqu’un au Japon

Nous avons construit la prise en charge du Japon à partir de sources officielles et publiques : les questions-réponses de l’Agence du numérique sur My Number, les recommandations pour un recrutement équitable et le modèle de CV du ministère de la Santé, du Travail et des Affaires sociales, la documentation de l’Agence des services d’immigration sur la carte de résident, et les pages d’aide de grands sites d’emploi japonais. Chaque source est citée dans le code d’Alex avec la date à laquelle nous l’avons consultée. Certains de ces sites n’ont pas pu être lus automatiquement, et les libellés japonais n’ont pas encore été vérifiés par quelqu’un qui vit au Japon et remplit ces formulaires.

C’est pourquoi Vos informations affiche une note quand le Japon est votre pays de résidence : « Les informations pour le Japon n’ont pas encore été vérifiées par une personne qui y vit. » À côté se trouve un lien **Signaler un problème**. Il ouvre votre propre application de messagerie avec un message pour nous ; Alex n’envoie rien.

Si vous vivez au Japon et que quelque chose vous semble faux, par exemple un champ qu’Alex ne reconnaît pas, un libellé mal interprété ou une question qui aurait dû vous être laissée, dites-le-nous. Un e-mail d’une ligne avec le libellé du champ nous aide déjà.

## La suite

Le Japon est le troisième pays pris en charge par Alex, après les États-Unis et l’Inde. Chaque nouveau pays arrive dans sa propre version, étudié à partir de ses propres sources et annoncé ici, sur le blog. Nous prévoyons d’ajouter ensuite le Brésil, l’Égypte, l’Indonésie et le Vietnam.

## En bref

Alex remplit désormais les formulaires de candidature japonais avec votre nom et sa lecture, votre e-mail, votre numéro de téléphone et votre adresse en plusieurs parties, en japonais ou en anglais. Alex vous laisse remplir vous-même My Number, votre date de naissance, votre photo et les questions sensibles, ne conserve jamais vos numéros d’identité ni votre date de naissance, et laisse sur votre CV un espace avec un libellé pour la photo et la date de naissance qu’attendent les employeurs japonais. Et Alex ne clique toujours jamais sur le bouton d’envoi.

[Téléchargez Alex](/download) pour essayer Alex sur votre prochaine candidature au Japon, et découvrez comment Alex garde vos informations sur votre ordinateur sur la [page Confidentialité dès la conception](/privacy-by-design).
