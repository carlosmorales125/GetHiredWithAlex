---
title: Alex gère désormais les candidatures au Liechtenstein
description: Alex remplit les formulaires de candidature au Liechtenstein. Nom et adresse vont aux bons champs ; « Anrede » et « AHV-Nummer » restent à vous.
date: 2026-12-20
author: Quanhex
tags:
  - confidentialité
  - CV
translationKey: alex-in-liechtenstein
translatedFrom:
  language: en
  hash: 73e59bdd6545449e
draft: true
---

Les formulaires du Liechtenstein sont en allemand, parfois en anglais, et demandent ce que demandent les autres formulaires germanophones : votre Anrede, votre Staatsangehörigkeit, votre Zivilstand, votre Aufenthaltsbewilligung et votre AHV-Nummer.

Alex savait déjà rédiger votre CV et votre lettre de motivation sur mesure, mais remplir le formulaire de candidature restait à votre charge. Cette version change cela. Alex remplit désormais ce qui peut l’être à partir de vos informations et vous rend le reste, volontairement. Voici ce qui fonctionne, ce qu’Alex vous laisse et pourquoi, et comment vous pouvez aider.

## Ce qui fonctionne pour les candidatures au Liechtenstein

**« Vos informations », avec le pays de résidence.** Dans les « Paramètres », ou lors de la première configuration, vous pouvez choisir le Liechtenstein comme pays de résidence. Alex vérifie alors les numéros de téléphone et vous signale quand l’un d’eux ne ressemble pas à un numéro de là-bas. Une adresse là-bas a sa rue, son numéro, son code postal à quatre chiffres (PLZ) et sa localité dans des champs distincts.

**Alex reconnaît un emploi au Liechtenstein.** Quand vous ajoutez un emploi, Alex déduit son pays du lieu indiqué dans l’annonce, par exemple Vaduz ou Schaan, et du site, par exemple une adresse se terminant par `.li`.

**Intitulés des champs.** Alex reconnaît les champs de ces formulaires en allemand ou anglais, comme « Vorname », « PLZ » et « Gehaltsvorstellung ».

**Votre nom, votre rue et votre numéro.** Un champ appelé « Vorname » reçoit votre prénom, et un champ appelé « Nachname » votre nom de famille. Quand un formulaire sépare « Straße » et « Hausnummer », chacun reçoit sa partie (par exemple « Städtle » et « 7b ») ; quand un seul champ demande les deux, comme « Straße und Hausnummer », Alex les écrit dans l’ordre en usage là-bas.

**Le numéro d’assuré du Liechtenstein.** Le numéro de la personne assurée (Versicherten-Nummer) de l’AHV-IV-FAK compte [au plus douze chiffres et n’a pas de clé de contrôle publiée](https://www.ahv.li/fileadmin/user_upload/Dokumente/Online-Schalter/FORM/AHV-IV-FAK-FORM-1-04-2023--Lohndeklaration_2023.pdf) : Alex ne peut donc pas le reconnaître à sa forme. Alex le refuse à côté de son nom, comme AHV-Nummer, ne le conserve jamais et ne le remplit jamais. Votre lieu d’origine (Heimatort) et votre Aufenthaltsbewilligung restent aussi à vous.

**Ce qu’Alex remplit.** Quand vous choisissez « Remplir pour moi », Alex remplit les champs pour lesquels « Vos informations » contient une réponse claire : votre nom, votre e-mail, votre téléphone, la rémunération souhaitée, et votre adresse avec son code postal et sa localité. À côté de chaque réponse, la vérification indique d’où elle vient.

Les CV exportés pour un emploi au Liechtenstein utilisent du [papier A4, comme dans la plupart des pays hors d’Amérique du Nord](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), sauf si vous avez choisi un autre format dans « Paramètres ». Aucune source fiable que nous ayons trouvée ne dit si les employeurs du Liechtenstein attendent une photo ou une date de naissance sur le CV. La vérification n’ajoute donc aucune note pour le Liechtenstein, et Alex laisse les deux de côté.

## Ce qu’Alex vous laisse, et pourquoi

Certaines questions des formulaires au Liechtenstein portent sur qui vous êtes, non sur ce que vous savez faire. Alex n’y répond pas à votre place :

- **Numéros d’identité et coordonnées bancaires :** votre AHV-Nummer, vos numéros de carte d’identité et de passeport, votre numéro de permis de conduire, et votre IBAN ou d’autres coordonnées bancaires.
- **Qui vous êtes :** votre civilité (Anrede), votre genre, votre nationalité, votre titre de séjour ou permis de travail (Aufenthaltsbewilligung) et votre religion (Konfession).
- **Famille :** votre situation familiale (Zivilstand), vos enfants et les questions sur vos proches.
- **Votre santé et votre naissance :** un handicap, votre santé, votre date de naissance, votre âge, votre lieu de naissance et la photo que certains formulaires demandent.
- **Autres personnes :** vos contacts en cas d’urgence. Ce sont les coordonnées de quelqu’un d’autre, donc Alex ne les remplit jamais avec les vôtres.

Le [RGPD s’applique au Liechtenstein](https://www.linklaters.com/en/insights/data-protected/data-protected---liechtenstein) par l’accord EEE, et son [article 9](https://dsgvo-gesetz.de/art-9-dsgvo/) traite des données comme la santé, la religion, l’origine ethnique et l’appartenance syndicale comme une catégorie particulière. La Datenschutzstelle en assure la surveillance.

Quand un formulaire demande l’un de ces éléments, Alex laisse le champ vide et le range sous **« Remplissez ces champs vous-même avant d’envoyer »**, avec l’intitulé du champ tel qu’il figure dans le formulaire, par exemple « Anrede » ou « AHV-Nummer ». Vous saisissez ces réponses vous-même, dans la fenêtre du navigateur, avant de cliquer sur le bouton d’envoi.

Pourquoi ne pas les enregistrer une fois pour les remplir à chaque fois ? Parce que ce sont exactement les informations que vous voudriez le moins voir fuiter, et celles où il est le plus facile de se tromper sans s’en apercevoir :

- **Les numéros d’identité, les coordonnées bancaires et les dates de naissance ne sont jamais enregistrés.** Alex n’a jamais conservé de numéros d’identité officiels, de données de paiement ni de dates de naissance, et cela ne change pas avec cette version. Alex reconnaît votre AHV-Nummer, un IBAN et les numéros de cartes d’identité et de passeports à leur forme, à leurs chiffres de contrôle ou au nom qui les accompagne, et ne les conserve jamais. Ce qu’Alex ne conserve jamais ne peut pas fuiter des données d’Alex, et Alex ne les remplit jamais à votre place.
- **Les réponses aux questions sensibles ne sont pas non plus enregistrées.** Quand Alex reconnaît une question portant sur votre nationalité, votre situation familiale, votre religion ou un autre de ces sujets, Alex n’enregistre jamais votre réponse et ne demande jamais à un modèle d’IA d’en rédiger une.
- **Les réponses américaines sur l’égalité des chances restent sur les formulaires américains.** Si vous avez enregistré des réponses aux questions d’auto-identification facultatives des États-Unis, Alex ne les utilise que pour les emplois qu’Alex situe aux États-Unis. Une question sur votre genre ou votre origine ethnique dans un formulaire au Liechtenstein reste toujours de votre ressort.

Les informations qu’Alex conserve restent sur votre ordinateur, dans une base de données chiffrée là où votre système le permet. Les modèles d’IA voient des espaces réservés comme `{{phone.primary}}` à la place de vos coordonnées et de vos adresses, et Alex insère les vraies valeurs sur votre ordinateur. La [page sur la confidentialité dès la conception](/privacy-by-design) explique comment cela fonctionne.

## Alex n’envoie toujours jamais votre candidature

Rien dans cette version ne change la règle la plus importante : **Alex n’envoie jamais une candidature.** Alex s’arrête avant le bouton final (par exemple « Absenden »), vous montre ce qui a été rempli et d’où vient chaque réponse, et liste ce qu’il vous reste à remplir vous-même. Vous vérifiez tout dans la fenêtre du navigateur et cliquez sur le bouton quand vous êtes prêt.

L’agent de navigation est aussi facultatif : Alex rédige toujours votre CV et votre lettre de motivation sur mesure si vous préférez remplir les formulaires à la main.

## Pas encore vérifié par une personne au Liechtenstein

Nous avons construit la prise en charge pour le Liechtenstein à partir de sources publiques : AHV-IV-FAK, Linklaters et RGPD. Chaque source figure dans le code d’Alex avec la date de consultation. Les intitulés en allemand et anglais n’ont pas encore été vérifiés par une personne qui vit au Liechtenstein et remplit ces formulaires.

« Ces informations n’ont pas encore été vérifiées par une personne qui vit dans ce pays : le Liechtenstein. » C’est pourquoi « Vos informations » affiche cette note quand le Liechtenstein est votre pays de résidence. À côté se trouve un lien **Signaler un problème**. Il ouvre votre propre application de messagerie avec un message pour nous ; Alex n’envoie rien lui-même.

Si vous vivez au Liechtenstein et que quelque chose vous semble faux, dites-le-nous. Un e-mail d’une ligne avec l’intitulé du champ suffit.

## La suite

Dans la même version arrivent [l’Allemagne](/blog/alex-in-germany), [l’Autriche](/blog/alex-in-austria), [la Suisse](/blog/alex-in-switzerland), [le Luxembourg](/blog/alex-in-luxembourg) et [la Belgique](/blog/alex-in-belgium), chacun avec son propre article, si bien qu’Alex fonctionne désormais pour les candidatures dans ces six pays. Ensuite, les candidatures dans les autres pays francophones, dont la France, sont en route.

## En bref

Alex remplit désormais les formulaires de candidature au Liechtenstein avec votre nom, votre e-mail, votre téléphone, la rémunération souhaitée, et votre rue, votre numéro, votre code postal et votre localité, en allemand ou anglais. Alex vous laisse la civilité, les numéros d’identité, les coordonnées bancaires, la nationalité, la situation familiale, la religion, la santé, la photo, les contacts d’urgence et la date de naissance, et ne conserve jamais vos numéros d’identité, vos coordonnées bancaires ni votre date de naissance. Alex ne clique toujours jamais sur le bouton d’envoi.

[Téléchargez Alex](/download) pour l’essayer lors de votre prochaine candidature au Liechtenstein, et découvrez sur la [page sur la confidentialité dès la conception](/privacy-by-design) comment Alex garde vos informations sur votre ordinateur.
