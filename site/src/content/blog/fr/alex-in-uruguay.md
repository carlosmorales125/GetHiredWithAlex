---
title: Alex remplit désormais les candidatures en Uruguay
description: Alex remplit les formulaires uruguayens en espagnol ou en anglais, avec departamento et apto. Cédula, credencial et données de santé restent à vous.
date: 2026-12-25
author: Quanhex
tags:
  - confidentialité
  - CV
translationKey: alex-in-uruguay
translatedFrom:
  language: en
  hash: fa0316695f2f36f9
draft: false
---

Alex savait déjà rédiger votre CV et votre lettre de motivation en espagnol, mais le formulaire de candidature uruguayen restait à votre charge. Ces formulaires peuvent demander votre cédula et votre credencial cívica, une adresse avec numéro de porte, apto. et departamento, et votre mutualista (votre organisme de santé) ou votre carné de salud.

Cette version change cela. Alex remplit ce à quoi vos informations répondent et vous laisse le reste, volontairement. Voici ce qui fonctionne, ce qu’Alex vous laisse et pourquoi, et comment vous pouvez nous aider.

## Ce qui fonctionne pour les candidatures en Uruguay

**Vos informations, avec l’Uruguay comme pays de résidence.** Dans les Paramètres, ou lors de la première configuration, vous pouvez choisir l’Uruguay comme pays de résidence. Alex vous prévient alors quand un numéro de téléphone ne ressemble pas à un numéro uruguayen, et demande votre adresse avec son numéro de porte, son barrio, sa ville, son departamento et son code postal.

**Alex reconnaît une offre située en Uruguay.** Alex déduit le pays d’une offre du lieu indiqué, comme « Montevideo », « Punta del Este » ou « Salto, Uruguay », et des sites dont l’adresse se termine par `.uy`. Plusieurs departamentos portent le même nom que d’autres lieux. « Florida » seul pourrait être l’État américain, et « San José » la capitale du Costa Rica, donc Alex ne devine pas.

**Un departamento est un departamento.** En Argentine et au Chili, « Departamento » sur un formulaire désigne un appartement. En Uruguay, c’est là où vous vivez, comme Canelones ou Maldonado, et Alex le remplit ainsi. Votre appartement va dans « Apto. ».

**Chaque partie de l’adresse à sa place.** « Calle » reçoit votre rue, « Número de puerta » votre numéro de porte, « Barrio » votre barrio et « Localidad » votre ville ou village.

**La rémunération souhaitée, pas celle que vous aviez.** « Pretensión salarial » reçoit la rémunération souhaitée, tirée de Vos informations. Un champ sur votre rémunération actuelle ou précédente, comme « Sueldo actual », n’est jamais rempli avec ce montant.

**Ce qu’Alex remplit d’autre.** Quand vous choisissez « Remplir pour moi », Alex remplit vos prénoms, vos noms de famille, votre e-mail et votre numéro de portable. À côté de chaque réponse, la vérification indique sa provenance.

**Votre CV.** Les CV exportés pour une offre en Uruguay utilisent le format A4, sauf si vous avez choisi un format de papier dans les Paramètres. Un [exemple de CV sur le site du gouvernement](https://www.gub.uy/node/338) comporte une date de naissance et dit qu’une photo récente est facultative. Alex n’ajoute ni l’une ni l’autre, et la vérification vous rappelle de les ajouter vous-même si l’employeur les attend.

## Ce qu’Alex vous laisse, et pourquoi

- **Numéros d’identité et coordonnées bancaires :** votre cédula de identidad, votre credencial cívica, votre RUT, vos numéros de passeport et de permis de conduire, et votre compte bancaire.
- **Qui vous êtes :** votre genre, votre nationalité, votre ethnie, votre religion, vos opinions politiques, votre appartenance syndicale et votre orientation sexuelle.
- **Votre santé et votre famille :** un handicap, une grossesse, votre mutualista ou un autre organisme de santé, votre carné de salud, vos date et lieu de naissance, votre âge, votre situation familiale (estado civil) et vos enfants.
- **Votre situation :** vos informations BPS et AFAP, le casier judiciaire, le service militaire et le fait d’avoir ou non été victime d’un crime violent.

Sur beaucoup de ces points, la loi uruguayenne est de votre côté. La [Ley 16.045](https://www.impo.com.uy/bases/leyes/16045-1989) interdit la discrimination fondée sur le sexe au travail, y compris dans les offres d’emploi, la sélection et l’embauche. La [Ley 18.868](https://www.impo.com.uy/bases/leyes/18868-2011) dit qu’un employeur ne peut pas exiger un test de grossesse, ni une déclaration d’absence de grossesse, pour vous sélectionner ou vous embaucher. Et la [Ley 18.331](https://www.impo.com.uy/bases/leyes/18331-2008) dit que personne ne peut être obligé de fournir des données sensibles, dont font partie la santé, l’origine ethnique, la religion, les opinions politiques et l’appartenance syndicale.

Certaines questions ont une bonne raison d’être. La [Ley 19.691](https://www.impo.com.uy/bases/leyes/19691-2018) demande aux employeurs privés comptant au moins 25 salariés permanents d’embaucher des personnes handicapées ; un formulaire peut donc poser la question d’un handicap. Y répondre ou non dépend de vous, et Alex vous laisse donc cela aussi. Il en va de même pour le [carné de salud](https://www.gub.uy/tramites/carne-salud), le contrôle médical de votre aptitude au travail : Alex ne répond pas à la question de savoir si le vôtre est valide.

Quand un formulaire pose l’une de ces questions, Alex laisse le champ vide et l’ajoute à la liste **« Remplissez ces champs vous-même avant d’envoyer »**, avec l’intitulé du formulaire lui-même. Vous saisissez ces réponses vous-même, dans la fenêtre du navigateur.

## Comment Alex reconnaît une cédula

Nous avons conçu Alex pour ne jamais conserver de numéros de pièces officielles, de données de paiement ni de dates de naissance. Une cédula uruguayenne se termine par un chiffre de contrôle après un tiret, comme 1.234.567-2. Quand elle est écrite ainsi, Alex la reconnaît sans son nom et ne la conserve jamais.

Huit chiffres écrits d’un bloc, c’est différent : une ligne fixe en Uruguay a aussi huit chiffres. Ils ne comptent comme une cédula que si quelque chose à proximité le dit, comme « C.I. » ou « Cédula de identidad ». La credencial cívica, trois lettres et un numéro, est elle aussi reconnue à son nom.

Les informations qu’Alex conserve restent sur votre ordinateur, dans une base de données chiffrée quand votre système le permet. Les modèles d’IA voient des marqueurs à la place de vos coordonnées et de votre adresse. La [page Confidentialité dès la conception](/privacy-by-design) explique ce fonctionnement.

## Alex n’envoie toujours jamais votre candidature

**Alex n’envoie jamais une candidature.** Alex s’arrête avant le bouton final (comme « Postular » ou « Enviar postulación »), vous montre ce qui a été rempli et liste ce qu’il vous reste à faire. Vous cliquez sur le bouton d’envoi au moment choisi. L’agent de navigation est lui aussi facultatif : vous pouvez postuler à la main avec les documents qu’Alex rédige.

## Pas encore relu par une personne en Uruguay

Nous avons conçu la prise en charge de l’Uruguay à partir de sources publiques, comme les lois ci-dessus et l’exemple de CV du gouvernement lui-même. Chacune figure dans le code d’Alex avec la date à laquelle nous l’avons lue. Un décret dit que la cédula a un chiffre de contrôle, mais n’explique pas entièrement comment le calculer ; Alex utilise donc la règle d’une bibliothèque open source. Aucune personne vivant en Uruguay et remplissant ces formulaires n’a encore relu les intitulés.

C’est pourquoi Vos informations affichent une note quand l’Uruguay est votre pays de résidence, avec un lien **Signaler un problème**. Il ouvre votre propre messagerie avec un message à notre intention ; Alex n’envoie rien. Un e-mail d’une ligne avec l’intitulé du champ nous aide déjà.

## La suite

Cette version ajoute aussi l’[Équateur](/blog/alex-in-ecuador), le [Guatemala](/blog/alex-in-guatemala), le [Costa Rica](/blog/alex-in-costa-rica), la [Bolivie](/blog/alex-in-bolivia) et la [République dominicaine](/blog/alex-in-dominican-republic), chaque pays avec son propre article. Alex fonctionnait déjà pour les candidatures dans ces pays : [Espagne](/blog/alex-in-spain), [Mexique](/blog/alex-in-mexico), [Argentine](/blog/alex-in-argentina), [Chili](/blog/alex-in-chile), [Colombie](/blog/alex-in-colombia) et [Pérou](/blog/alex-in-peru). Depuis la version 2.2.0, Alex fonctionne aussi au Salvador, au Honduras, au Nicaragua, au Panama, au Paraguay et au Venezuela.

## En bref

Alex remplit désormais les formulaires de candidature uruguayens avec votre nom, votre e-mail, votre numéro de portable, la rémunération souhaitée et votre adresse avec son apto. et son departamento. La cédula, la credencial cívica, l’organisme de santé et les autres réponses personnelles restent entre vos mains, et Alex ne clique jamais sur le bouton d’envoi.

[Téléchargez Alex](/download) pour votre prochaine candidature en Uruguay, et découvrez sur la [page Confidentialité dès la conception](/privacy-by-design) comment Alex garde vos informations sur votre ordinateur.
