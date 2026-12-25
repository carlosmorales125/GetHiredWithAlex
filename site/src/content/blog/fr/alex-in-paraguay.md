---
title: Alex remplit désormais les candidatures au Paraguay
description: Alex remplit les formulaires paraguayens en espagnol ou en anglais, avec barrio, ville et departamento. C.I., RUC et réponses personnelles restent à vous.
date: 2026-12-25
author: Quanhex
tags:
  - confidentialité
  - CV
translationKey: alex-in-paraguay
translatedFrom:
  language: en
  hash: 33efefe1832ef88c
draft: false
---

Alex savait déjà rédiger votre CV et votre lettre de motivation en espagnol, mais le formulaire de candidature paraguayen restait à votre charge. En plus de votre nom et de votre adresse, ces formulaires demandent votre cédula, souvent votre RUC, et parfois si vous cotisez à l’IPS, la sécurité sociale.

Cette version change cela. Alex remplit ce à quoi vos informations répondent et vous laisse le reste, volontairement. Voici ce qui fonctionne, ce qui se passe sur un formulaire en guarani, ce qu’Alex vous laisse et pourquoi, et comment vous pouvez nous aider.

## Ce qui fonctionne pour les candidatures au Paraguay

**Vos informations, avec le Paraguay comme pays de résidence.** Dans les Paramètres, ou lors de la première configuration, vous pouvez choisir le Paraguay comme pays de résidence. Alex demande alors votre rue et votre numéro, votre barrio, votre ville, votre code postal et votre departamento. Asunción, qui n’appartient à aucun departamento, figure dans la même liste.

**Alex reconnaît une offre située au Paraguay.** Alex déduit le pays d’une offre du lieu indiqué, comme « Asunción, Paraguay », « Ciudad del Este » ou « San Lorenzo, Central », et des sites dont l’adresse se termine par `.py`. « Asunción », « San Lorenzo » et « Concepción » seuls sont des lieux dans plusieurs pays, donc Alex ne devine pas.

**Barrio, distrito et departamento, chacun à sa place.** « Barrio » et « Barrio / Compañía » reçoivent votre barrio (le quartier), et « Departamento » votre departamento. Au Paraguay, un distrito est [la même chose qu’un municipio](https://prod.redatam.org/redpry/censos/cpv2022/glosario-indic-dem_2022.pdf) ; « Distrito », « Municipio » et « Ciudad / Distrito » reçoivent donc votre ville, jamais votre barrio.

**La rémunération souhaitée, pas celle que vous avez.** « Pretensión salarial » reçoit la rémunération souhaitée, tirée de Vos informations. Un champ sur votre rémunération actuelle vous est toujours demandé.

**Ce qu’Alex remplit d’autre.** Quand vous choisissez « Remplir pour moi », Alex remplit vos prénoms, vos noms de famille, votre e-mail et votre numéro de portable. Un champ pour un téléphone fixe (« línea baja ») vous est demandé. À côté de chaque réponse, la vérification indique sa provenance.

**Votre CV.** Les CV exportés pour une offre au Paraguay utilisent [le format A4](https://en.wikipedia.org/wiki/ISO_216), sauf si vous avez choisi un format de papier dans les Paramètres. Certains modèles de CV paraguayens, comme [celui d’une université publique](https://medicina.uni.edu.py/wp-content/uploads/2024/11/CURRICULUM-.pdf), demandent une photo et une date de naissance. Alex laisse les deux de côté et vous le dit lors de la vérification, pour que vous puissiez décider.

## Sur un formulaire en guarani

Le guarani est [une langue officielle du Paraguay](https://en.wikipedia.org/wiki/Languages_of_Paraguay) aux côtés de l’espagnol, mais Alex ne sait pas lire les formulaires en guarani. Alex ne lit les boutons d’un formulaire que dans les langues dont nous avons vérifié les mots pour « envoyer », et nous n’avons aucun mot guarani vérifié.

Sur un formulaire en guarani, donc :

- **Les champs qu’Alex ne sait pas lire vous sont demandés.** Alex vous pose la question pour chaque champ dont l’intitulé lui échappe. Un modèle d’IA peut malgré tout placer l’une de vos informations dans un tel champ d’après son intitulé ; la vérification marque ce champ **« Identifié par l’IA »**, pour que vous puissiez le contrôler.
- **Alex ne clique sur aucun bouton en guarani.** Quand le seul moyen de continuer est un bouton en guarani, Alex s’arrête et vous le dit, et le clic vous revient. Un bouton qu’Alex ne sait pas lire pourrait être celui qui envoie votre candidature.

En pratique, c’est surtout vous qui remplissez un formulaire en guarani.

## Ce qu’Alex vous laisse, et pourquoi

- **Numéros d’identité et coordonnées bancaires :** votre cédula de identidad (C.I.), votre RUC avec son chiffre de contrôle (dígito verificador), votre numéro d’assuré IPS, vos numéros de passeport et de permis de conduire, et votre compte bancaire.
- **Qui vous êtes :** votre genre, votre ethnie, votre nationalité, votre religion, vos opinions politiques, votre appartenance syndicale et votre orientation sexuelle.
- **Votre santé et votre famille :** un handicap, votre groupe sanguin, une grossesse, vos date et lieu de naissance, votre âge, votre situation familiale (estado civil) et vos enfants.
- **Votre situation :** si vous cotisez à l’IPS, les antécédents policiers et judiciaires, et le service militaire.

Pour une bonne partie de cette liste, la loi paraguayenne est de votre côté. La [Constitution](https://pdba.georgetown.edu/Constitutions/Paraguay/para1992.html) n’admet aucune discrimination entre travailleurs en raison de leur ethnie, de leur sexe, de leur âge, de leur religion, de leur condition sociale ou de leurs préférences politiques ou syndicales. Le [Code du travail](https://www.dnit.gov.py/web/portal-institucional/w/n-ley-n-213-93) dit à peu près la même chose. Le reste de la liste est une règle propre à Alex.

Quand un formulaire pose l’une de ces questions, Alex laisse le champ vide et l’ajoute à la liste **« Remplissez ces champs vous-même avant d’envoyer »**, avec l’intitulé du formulaire lui-même. Vous saisissez ces réponses vous-même, dans la fenêtre du navigateur.

Nous avons conçu Alex pour ne jamais conserver de numéros de pièces officielles, de données de paiement ni de dates de naissance. Les informations qu’Alex conserve restent sur votre ordinateur, dans une base de données chiffrée quand votre système le permet. Les modèles d’IA voient des marqueurs à la place de vos coordonnées et de votre adresse. La [page Confidentialité dès la conception](/privacy-by-design) explique ce fonctionnement.

## Alex n’envoie toujours jamais votre candidature

**Alex n’envoie jamais une candidature.** Alex s’arrête avant le bouton final (comme « Postularme » ou « Enviar »), vous montre ce qui a été rempli et liste ce qu’il vous reste à faire. Vous cliquez sur le bouton d’envoi au moment choisi. L’agent de navigation est lui aussi facultatif : vous pouvez postuler à la main avec les documents qu’Alex rédige.

## Pas encore relu par une personne au Paraguay

Nous avons conçu la prise en charge du Paraguay à partir de sources publiques, comme la Constitution, les règles de l’administration fiscale et le recensement. Chacune figure dans le code d’Alex avec la date à laquelle nous l’avons lue. Il y a des choses que nous n’avons pas pu trouver ou lire : un texte officiel sur le nombre de chiffres d’une C.I., et la nouvelle loi sur la protection des données elle-même, qui [n’entre en vigueur qu’à la fin de 2027](https://www.abc.com.py/nacionales/2026/03/20/ley-de-datos-personales-en-paraguay-desde-cuando-entra-en-vigencia-y-que-cambia-para-los-ciudadanos/). Aucune personne vivant au Paraguay et remplissant ces formulaires n’a encore relu les intitulés.

C’est pourquoi Vos informations affichent une note quand le Paraguay est votre pays de résidence, avec un lien **Signaler un problème**. Il ouvre votre propre messagerie avec un message à notre intention ; Alex n’envoie rien. Un e-mail d’une ligne avec l’intitulé du champ nous aide déjà. Si vous remplissez des formulaires de candidature en guarani, les mots figurant sur leurs boutons nous aideraient aussi.

## La suite

Cette version ajoute aussi le [Salvador](/blog/alex-in-el-salvador), le [Honduras](/blog/alex-in-honduras), le [Nicaragua](/blog/alex-in-nicaragua), le [Panama](/blog/alex-in-panama) et le [Venezuela](/blog/alex-in-venezuela), chaque pays avec son propre article. Alex fonctionnait déjà pour les candidatures dans les pays voisins, l’[Argentine](/blog/alex-in-argentina), la [Bolivie](/blog/alex-in-bolivia) et le [Brésil](/blog/alex-in-brazil), et dans des pays hispanophones comme l’[Uruguay](/blog/alex-in-uruguay), le [Chili](/blog/alex-in-chile) et l’[Espagne](/blog/alex-in-spain).

## En bref

Alex remplit désormais les formulaires de candidature paraguayens avec votre nom, votre e-mail, votre numéro de portable, la rémunération souhaitée et votre adresse avec son barrio, sa ville et son departamento. Votre rémunération actuelle vous est demandée. La C.I., le RUC et les autres réponses personnelles restent entre vos mains, un formulaire en guarani est surtout rempli par vous, et Alex ne clique jamais sur le bouton d’envoi.

[Téléchargez Alex](/download) pour votre prochaine candidature au Paraguay, et découvrez sur la [page Confidentialité dès la conception](/privacy-by-design) comment Alex garde vos informations sur votre ordinateur.
