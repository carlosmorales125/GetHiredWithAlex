---
title: Alex prend désormais en charge les candidatures en Inde
description: 'Alex remplit les formulaires d’emploi indiens : code PIN, États, numéros +91 et préavis. Aadhaar, PAN, catégorie et date de naissance restent chez vous.'
date: 2026-12-16
author: Quanhex
tags:
  - confidentialité
  - CV
translationKey: alex-in-india
translatedFrom:
  language: en
  hash: 53e5decf2025c7bc
draft: false
---

Jusqu’ici, les informations personnelles et le remplissage de formulaires d’Alex étaient conçus pour les candidatures aux États-Unis. Alex savait déjà rédiger votre CV et votre lettre de motivation en hindi, en marathi, en télougou, en bengali, en ourdou ou en anglais, mais un formulaire de candidature indien, c’était une autre histoire. Il demande un code PIN au lieu d’un code ZIP, et un État pris dans la liste propre à l’Inde. Il peut demander votre préavis et votre CTC. Et il demande souvent ce qu’un formulaire américain ne demande jamais : votre numéro Aadhaar, votre PAN, votre catégorie de réservation, le nom de votre père.

Cette version change cela. Alex sait désormais comment sont construits les formulaires d’emploi indiens, remplit ce qui peut l’être à partir de vos informations, et vous laisse volontairement le reste. Cet article explique ce qui fonctionne, ce qu’Alex vous laisse et pourquoi, et comment vous pouvez nous aider à bien faire les choses.

## Ce qui fonctionne pour les candidatures en Inde

**Vos informations, au format indien.** Dans Paramètres, ou pendant la première configuration, vous pouvez choisir l’Inde comme pays de résidence. Vos informations vous demande alors votre adresse comme les formulaires indiens : adresse, ville, code PIN et État. Alex vérifie aussi les numéros de téléphone selon le plan de numérotation indien et vous prévient quand un numéro ne ressemble pas à un numéro indien.

**Alex sait quand une offre se trouve en Inde.** Quand vous ajoutez une offre, Alex détermine son pays à partir du lieu indiqué dans l’annonce, comme « Pune » ou « Bengaluru, Karnataka », et du site qui la publie. C’est important, car le pays de l’offre décide de la façon dont Alex traite le formulaire et votre CV, même si vous vivez ailleurs.

**Des libellés de formulaire en six langues.** Les formulaires indiens sont souvent en anglais, et parfois en hindi ou dans une autre langue indienne. Alex reconnaît les champs d’un formulaire indien en anglais, en hindi, en marathi, en télougou, en bengali et en ourdou.

**Ce qu’Alex remplit.** Quand vous choisissez « Remplir pour moi », Alex remplit les champs pour lesquels Vos informations donne une réponse claire : votre nom, votre e-mail, votre numéro de mobile, votre adresse, votre ville, votre État et votre code PIN, votre préavis et le CTC que vous visez. À côté de chaque réponse, la vérification indique d’où elle vient.

**Votre CTC actuel, c’est vous qui décidez.** Un formulaire qui demande votre CTC _actuel_ ou votre dernier salaire perçu vous pose la question, sans jamais deviner. Alex n’indiquera pas le salaire que vous demandez comme s’il s’agissait de celui que vous touchez aujourd’hui, car cette réponse serait fausse.

**Votre CV, pour une offre en Inde.** Les CV exportés pour une offre en Inde utilisent le format A4, sauf si vous avez choisi un format du papier dans Paramètres. Quand vous relisez les documents d’une offre en Inde, Alex ajoute une courte note indiquant que la photo et la date de naissance ne figurent pas sur votre CV. Les ajouter ou non, c’est votre choix : si vous le souhaitez, ajoutez-les vous-même dans le fichier Word enregistré par Alex.

## Ce qu’Alex vous laisse, et pourquoi

Certaines questions des formulaires indiens portent sur qui vous êtes, pas sur ce que vous savez faire. Alex n’y répond pas à votre place :

- **Numéros d’identité :** Aadhaar, PAN, carte d’électeur (EPIC), UAN, numéros de passeport et de permis de conduire. Aadhaar, par exemple, est un numéro à 12 chiffres délivré par l’[Autorité d’identification unique de l’Inde](https://uidai.gov.in/en/about-aadhaar).
- **Questions personnelles et sensibles :** catégorie de réservation ou caste, religion, nom de votre père, de votre mère, de votre tuteur ou de votre conjoint, situation familiale, date de naissance, nationalité, domicile et genre.

Quand un formulaire pose l’une de ces questions, Alex laisse le champ vide et l’ajoute sous **« Remplissez ces champs vous-même avant d’envoyer »**, avec le libellé du champ tel qu’il figure dans le formulaire. Vous saisissez ces réponses vous-même, dans la fenêtre du navigateur, avant de cliquer sur Envoyer.

Pourquoi ne pas les enregistrer une fois pour toutes et les remplir à chaque fois ? Parce que ce sont précisément les informations dont vous voudriez le moins qu’elles fuitent, et celles qu’il est le plus facile de mal remplir sans s’en apercevoir :

- **Les numéros d’identité et les dates de naissance ne sont jamais enregistrés.** Alex n’a jamais conservé de numéros d’identité officiels ni de dates de naissance, et cela ne change pas pour l’Inde. Ce qu’Alex ne conserve jamais ne peut pas fuiter depuis les données d’Alex, et Alex ne les remplit jamais à votre place.
- **Les réponses aux questions sensibles ne sont pas enregistrées non plus.** Quand Alex reconnaît une question qui porte sur votre catégorie de réservation ou votre caste, votre religion, ou le nom d’un parent, d’un tuteur ou d’un conjoint, Alex n’enregistre jamais votre réponse et ne demande jamais à un modèle d’IA d’en rédiger une.
- **Les réponses américaines sur l’égalité des chances restent sur les formulaires américains.** Si vous avez enregistré des réponses aux questions américaines d’auto-identification volontaire, Alex ne les utilise que sur les formulaires d’offres qu’Alex situe aux États-Unis : d’après le lieu indiqué dans l’annonce ou, si l’annonce ne cite aucun lieu, d’après le site, la langue du formulaire ou votre propre pays. Quand Alex ne peut pas savoir où se trouve une offre, Alex la considère comme située hors des États-Unis. La question sur le genre d’un formulaire indien, c’est toujours à vous d’y répondre.

Tout le reste fonctionne comme avant. Les informations qu’Alex conserve restent sur votre ordinateur, dans une base de données chiffrée si votre système le permet. Les modèles d’IA voient des marqueurs comme `{{phone.primary}}` au lieu de vos coordonnées et de votre adresse, et Alex insère les vraies valeurs sur votre ordinateur. La [page Confidentialité dès la conception](/privacy-by-design) explique comment cela fonctionne.

## Alex n’envoie toujours jamais votre candidature

Cette version ne change rien à la règle la plus importante : **Alex n’envoie jamais de candidature.** Alex s’arrête avant le dernier bouton, vous montre ce qui a été rempli et d’où vient chaque réponse, et liste ce qu’il vous reste à remplir vous-même. Vous vérifiez tout dans la fenêtre du navigateur et cliquez sur Envoyer quand vous le décidez.

L’agent de navigation est aussi facultatif. Si vous préférez remplir les formulaires indiens à la main, Alex rédige toujours votre CV et votre lettre de motivation adaptés, et vous les envoyez vous-même.

## Pas encore vérifié par quelqu’un en Inde

Nous avons construit la prise en charge de l’Inde à partir de sources officielles et publiques, comme les sites de l’UIDAI et du département de l’impôt sur le revenu, les guides pour employeurs d’un grand site d’emploi indien et un article sur le formulaire de candidature d’un concours de la fonction publique. Chaque source est citée dans le code d’Alex avec la date à laquelle nous l’avons consultée. Certaines pages officielles n’ont pas pu être lues automatiquement, et les libellés en hindi, en marathi, en télougou, en bengali et en ourdou n’ont pas encore été vérifiés par quelqu’un qui parle ces langues et remplit ces formulaires.

C’est pourquoi Vos informations affiche une note quand l’Inde est votre pays de résidence : « Les informations pour l’Inde n’ont pas encore été vérifiées par une personne qui y vit. » À côté se trouve un lien **Signaler un problème**. Il ouvre votre propre application de messagerie avec un message pour nous ; Alex n’envoie rien.

Si vous vivez en Inde et que quelque chose vous semble faux, par exemple un champ qu’Alex ne reconnaît pas, un libellé dans votre langue mal interprété ou une question qui aurait dû vous être laissée, dites-le-nous. Un e-mail d’une ligne avec le libellé du champ nous aide déjà.

## La suite

L’Inde est le premier pays après les États-Unis. Chaque nouveau pays arrive dans sa propre version, étudié à partir de ses propres sources et annoncé ici, sur le blog. Nous prévoyons d’ajouter ensuite le Japon, le Brésil, l’Égypte, l’Indonésie et le Vietnam, puis le Bangladesh et le Pakistan.

## En bref

Alex remplit désormais les formulaires de candidature indiens avec votre adresse, votre code PIN, votre État, votre numéro de mobile et votre préavis, en anglais et dans cinq langues indiennes. Alex vous demande votre CTC actuel, vous laisse remplir vous-même les numéros d’identité et les questions sensibles, et ne conserve jamais vos numéros d’identité ni votre date de naissance. Et Alex ne clique toujours jamais sur Envoyer.

[Téléchargez Alex](/download) pour essayer Alex sur votre prochaine candidature en Inde, et découvrez comment Alex garde vos informations sur votre ordinateur sur la [page Confidentialité dès la conception](/privacy-by-design).
