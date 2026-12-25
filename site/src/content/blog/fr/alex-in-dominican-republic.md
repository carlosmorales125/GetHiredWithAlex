---
title: Alex remplit les candidatures en République dominicaine
description: Alex remplit les formulaires dominicains en espagnol ou en anglais, avec sector et provincia. Cédula, NSS et autres données personnelles restent à vous.
date: 2026-12-25
author: Quanhex
tags:
  - confidentialité
  - CV
translationKey: alex-in-dominican-republic
translatedFrom:
  language: en
  hash: d207350bc54dbe63
draft: false
---

Alex savait déjà rédiger votre CV et votre lettre de motivation en espagnol, mais le formulaire de candidature dominicain restait à votre charge. Ces formulaires demandent votre cédula, votre sector (le quartier) et votre provincia, et souvent votre ARS, votre AFP et un papel de buena conducta (un certificat de bonne conduite).

Cette version change cela. Alex remplit ce à quoi vos informations répondent et vous laisse le reste, volontairement. Voici ce qui fonctionne, ce qu’Alex vous laisse et pourquoi, et comment vous pouvez nous aider.

## Ce qui fonctionne pour les candidatures en République dominicaine

**Vos informations, avec la République dominicaine comme pays de résidence.** Dans les Paramètres, ou lors de la première configuration, vous pouvez choisir la République dominicaine comme pays de résidence. Alex demande alors votre adresse avec son sector, son code postal, sa ville et sa provincia. Les numéros de téléphone en 809, 829 ou 849 sont remplis avec ou sans le 1.

**Alex reconnaît une offre située en République dominicaine.** Alex déduit le pays d’une offre du lieu indiqué, comme « Santo Domingo », « Punta Cana » ou « Santiago de los Caballeros », et des sites dont l’adresse se termine par `.do`. « Santiago », « San Cristóbal » et « La Romana » seuls sont des lieux dans plusieurs pays, donc Alex ne devine pas.

**Sector et provincia, chacun à sa place.** « Calle y número » reçoit votre rue et votre numéro, « Sector » votre sector et « Provincia » votre provincia. Une question sur le secteur d’une entreprise ne porte pas sur votre adresse, et Alex ne la traite pas comme telle. Vos informations ne conservent pas le municipio ; Alex vous le demande donc.

**La rémunération souhaitée, pas celle que vous avez.** « Aspiración salarial » reçoit la rémunération souhaitée, tirée de Vos informations. « Sueldo actual » vous est toujours demandé.

**Ce qu’Alex remplit d’autre.** Quand vous choisissez « Remplir pour moi », Alex remplit vos prénoms, vos noms de famille, votre e-mail et votre téléphone. À côté de chaque réponse, la vérification indique sa provenance.

**Votre CV.** Les CV exportés pour une offre en République dominicaine utilisent [le format A4](https://en.wikipedia.org/wiki/ISO_216), sauf si vous avez choisi un format de papier dans les Paramètres, où le format US Letter est à portée de clic. Nous n’avons trouvé aucune source fiable indiquant si les employeurs y attendent une photo ou une date de naissance ; la vérification n’ajoute donc pas de note, et Alex laisse les deux de côté.

## Ce qu’Alex vous laisse, et pourquoi

- **Numéros d’identité et coordonnées bancaires :** votre cédula de identidad y electoral, votre RNC, votre NSS, vos numéros de passeport et de permis de conduire, et votre compte bancaire.
- **Qui vous êtes :** votre genre, votre nationalité, votre ethnie, votre religion, vos opinions politiques, votre appartenance syndicale et votre orientation sexuelle.
- **Votre santé et votre famille :** un handicap, votre groupe sanguin, une grossesse, vos date et lieu de naissance, votre âge, votre situation familiale (estado civil) et vos enfants.
- **Votre situation :** votre ARS et votre AFP, votre historique de crédit, le casier judiciaire et le papel de buena conducta, et le service militaire.

Ici, la loi dominicaine est de votre côté. Le [Code du travail](https://transparencia.mt.gob.do/images/docs/publicaciones/codigo-de-trabajo.pdf) interdit la discrimination fondée sur le sexe, l’âge, la race, la couleur, l’ascendance nationale, l’origine sociale, l’opinion politique, l’activité syndicale ou la croyance religieuse. La [Ley 172-13](https://drlawyer.com/espanol/leyes/ley-172-13-sobre-proteccion-de-datos-de-caracter-personal/) dit que personne ne peut être obligé de fournir des données sensibles, comme ses opinions politiques, ses croyances, son appartenance syndicale ou sa santé. Et une [résolution du ministère du Travail](https://mt.gob.do/transparencia/wp-content/uploads/sites/2/2025/05/RESOLUCION_SOBRE_DISCRIMINACION_ASUNTO_DE_CREDITO_2015.pdf) juge discriminatoire de consulter l’historique de crédit d’une personne qui postule pour décider qui embaucher. Le reste de la liste est une règle propre à Alex.

Quand un formulaire pose l’une de ces questions, Alex laisse le champ vide et l’ajoute à la liste **« Remplissez ces champs vous-même avant d’envoyer »**, avec l’intitulé du formulaire lui-même. Vous saisissez ces réponses vous-même, dans la fenêtre du navigateur.

Nous avons conçu Alex pour ne jamais conserver de numéros de pièces officielles, de données de paiement ni de dates de naissance. Une cédula écrite avec ses tirets, comme 001-1234567-8, est reconnue partout. Onze chiffres à la suite peuvent aussi être un numéro de téléphone ; sans les tirets, Alex reconnaît donc une cédula à son nom.

Les informations qu’Alex conserve restent sur votre ordinateur, dans une base de données chiffrée quand votre système le permet. Les modèles d’IA voient des marqueurs à la place de vos coordonnées et de votre adresse. La [page Confidentialité dès la conception](/privacy-by-design) explique ce fonctionnement.

## Alex n’envoie toujours jamais votre candidature

**Alex n’envoie jamais une candidature.** Alex s’arrête avant le bouton final (comme « Aplicar » ou « Enviar solicitud »), vous montre ce qui a été rempli et liste ce qu’il vous reste à faire. Vous cliquez sur le bouton d’envoi au moment choisi. L’agent de navigation est lui aussi facultatif : vous pouvez postuler à la main avec les documents qu’Alex rédige.

## Pas encore relu par une personne en République dominicaine

Nous avons conçu cette prise en charge à partir de sources publiques, comme les lois ci-dessus et le formulaire de candidature d’une université dominicaine. Chacune figure dans le code d’Alex avec la date à laquelle nous l’avons lue. Nous n’avons trouvé aucun texte officiel sur le chiffre de contrôle de la cédula, et une bibliothèque open source très répandue recense des centaines de vraies cédulas qui ne passent pas ce contrôle ; Alex ne s’y fie donc pas pour une cédula écrite avec ses tirets. Aucune personne vivant en République dominicaine et remplissant ces formulaires n’a encore relu les intitulés.

C’est pourquoi Vos informations affichent une note quand la République dominicaine est votre pays de résidence, avec un lien **Signaler un problème**. Il ouvre votre propre messagerie avec un message à notre intention ; Alex n’envoie rien. Un e-mail d’une ligne avec l’intitulé du champ nous aide déjà.

## La suite

Cette version ajoute aussi l’[Équateur](/blog/alex-in-ecuador), l’[Uruguay](/blog/alex-in-uruguay), le [Guatemala](/blog/alex-in-guatemala), le [Costa Rica](/blog/alex-in-costa-rica) et la [Bolivie](/blog/alex-in-bolivia), chaque pays avec son propre article. Alex fonctionnait déjà pour les candidatures dans ces pays : [Espagne](/blog/alex-in-spain), [Mexique](/blog/alex-in-mexico), [Argentine](/blog/alex-in-argentina), [Chili](/blog/alex-in-chile), [Colombie](/blog/alex-in-colombia) et [Pérou](/blog/alex-in-peru). Depuis la version 2.2.0, Alex fonctionne aussi au Salvador, au Honduras, au Nicaragua, au Panama, au Paraguay et au Venezuela.

## En bref

Alex remplit désormais les formulaires de candidature dominicains avec votre nom, votre e-mail, votre téléphone, la rémunération souhaitée et votre adresse avec son sector et sa provincia. Le municipio et votre rémunération actuelle vous sont demandés. La cédula, le NSS, l’ARS, l’AFP et les autres réponses personnelles restent entre vos mains, et Alex ne clique jamais sur le bouton d’envoi.

[Téléchargez Alex](/download) pour votre prochaine candidature en République dominicaine, et découvrez sur la [page Confidentialité dès la conception](/privacy-by-design) comment Alex garde vos informations sur votre ordinateur.
