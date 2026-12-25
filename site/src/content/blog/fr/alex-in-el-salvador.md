---
title: Alex remplit désormais les candidatures au Salvador
description: Alex remplit les formulaires salvadoriens en espagnol ou anglais, avec distrito et departamento. DUI, NIT et autres données personnelles restent à vous.
date: 2026-12-25
author: Quanhex
tags:
  - confidentialité
  - CV
translationKey: alex-in-el-salvador
translatedFrom:
  language: en
  hash: 9c4e2959b229e3c1
draft: false
---

Alex savait déjà rédiger votre CV et votre lettre de motivation en espagnol, mais la solicitud de empleo salvadorienne, le formulaire de candidature, restait à votre charge. Ces formulaires demandent votre DUI, votre numéro ISSS et votre AFP, ainsi qu’une adresse dont les parties ont changé de nom en 2024.

Cette version change cela. Alex remplit ce à quoi vos informations répondent et vous laisse le reste, volontairement. Voici ce qui fonctionne, ce qu’Alex vous laisse et pourquoi, et comment vous pouvez nous aider.

## Ce qui fonctionne pour les candidatures au Salvador

**Vos informations, avec le Salvador comme pays de résidence.** Dans les Paramètres, ou lors de la première configuration, vous pouvez choisir le Salvador comme pays de résidence. Alex demande alors votre adresse telle qu’on l’écrit là-bas : rue, colonia, code postal, ville et departamento.

**Alex reconnaît une offre située au Salvador.** Alex déduit le pays d’une offre du lieu indiqué, comme « San Salvador, El Salvador », « Santa Tecla » ou « Soyapango », et des sites dont l’adresse se termine par `.sv`. Certains noms sont partagés : il y a aussi un San Salvador en Argentine et un autre aux Bahamas, et « Santa Ana » et « San Miguel » sont des lieux dans plusieurs pays. Quand l’un d’eux apparaît seul, Alex ne devine pas.

**Distrito et municipio, anciens et nouveaux.** Depuis mai 2024, le Salvador compte [44 municipios, et les 262 anciens sont des distritos](https://diario.elmundo.sv/politica/los-44-municipios-de-el-salvador-a-partir-del-1-de-mayo-de-2024). Santa Tecla, par exemple, est désormais un distrito de La Libertad Sur. Les formulaires n’ont pas tous suivi, donc Alex les lit ainsi :

- « Distrito » reçoit votre localité.
- « Municipio » seul reçoit aussi votre localité, car beaucoup de gens utilisent encore les anciens noms.
- Quand un formulaire demande les deux, le municipio est l’un des nouveaux, que Vos informations ne conservent pas ; Alex vous le demande donc.

**Colonia et departamento, chacun à sa place.** « Colonia » reçoit votre colonia (le quartier), jamais votre localité, et « Departamento » votre departamento. Si un formulaire demande votre cantón ou votre caserío, Alex vous pose la question.

**La rémunération souhaitée, pas celle que vous aviez.** « Pretensión salarial » reçoit la rémunération souhaitée, tirée de Vos informations. Un champ sur votre rémunération actuelle ou précédente vous est toujours demandé.

**Ce qu’Alex remplit d’autre.** Quand vous choisissez « Remplir pour moi », Alex remplit vos prénoms, vos noms de famille, votre e-mail et votre numéro de téléphone. Si un formulaire demande séparément votre premier et votre second nom de famille, ou votre apellido de casada (nom d’épouse), Alex vous pose la question au lieu de deviner. À côté de chaque réponse, la vérification indique sa provenance.

**Votre CV.** Les CV exportés pour une offre au Salvador utilisent [le format US Letter](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), sauf si vous avez choisi un format de papier dans les Paramètres. Nous n’avons trouvé aucune source fiable disant que les employeurs salvadoriens attendent une photo ou une date de naissance sur un CV ; Alex laisse donc les deux de côté.

## Ce qu’Alex vous laisse, et pourquoi

- **Numéros d’identité et coordonnées bancaires :** votre DUI, votre NIT, votre numéro ISSS et votre NUP, une carte de résident, vos numéros de passeport et de permis de conduire, et votre compte bancaire.
- **Qui vous êtes :** votre genre, votre nationalité, votre ethnie, votre religion, vos opinions politiques, votre appartenance syndicale et votre orientation sexuelle.
- **Votre santé et votre famille :** un handicap, votre santé, une grossesse, vos date et lieu de naissance, votre âge, votre situation familiale (estado familiar), le nom de votre conjoint ou conjointe et vos enfants.
- **Votre situation :** votre AFP (fonds de pension), votre solvencia de la PNC (attestation d’antécédents de la police), votre historique de crédit et le service militaire.

Pour une bonne partie de cela, la loi salvadorienne est de votre côté. Le Código de Trabajo [interdit aux employeurs d’exiger un test de grossesse des femmes qui postulent, de demander un test VIH et de faire de votre historique de crédit une condition d’embauche](https://consortiumlegal.com/2022/09/19/el-salvador-la-discriminacion-laboral-en-el-marco-legal-salvadoreno/). La [loi de 2024 sur la protection des données](https://www.icnl.org/wp-content/uploads/Ley-para-la-proteccion-de-datos-personales.pdf) considère comme sensibles votre religion, votre origine ethnique, vos opinions politiques, votre appartenance syndicale et votre santé, et dit que personne ne peut être obligé de fournir ces données (articles 4 et 37). Le reste de la liste est une règle propre à Alex.

On peut malgré tout vous poser ces questions. Le site d’emploi du gouvernement lui-même, par exemple, [demande le numéro de DUI et la date de naissance](https://www.elsalvador.com/?p=1280824) des personnes qui s’inscrivent. Ce que vous répondez est votre choix, et Alex ne le fait pas à votre place.

Quand un formulaire pose l’une de ces questions, Alex laisse le champ vide et l’ajoute à la liste **« Remplissez ces champs vous-même avant d’envoyer »**, avec l’intitulé du formulaire lui-même. Vous saisissez ces réponses vous-même, dans la fenêtre du navigateur.

Nous avons conçu Alex pour ne jamais conserver de numéros de pièces officielles, de données de paiement ni de dates de naissance. Le DUI [a remplacé le NIT pour les Salvadoriens](https://www.csj.gob.sv/wp-content/uploads/2022/03/09.03.2022-Indicaciones-relativas-a-la-homologacion-del-DUI-y-NIT-boletin-01.pdf), tandis que les entreprises, les mineurs et les étrangers ont toujours un NIT. Un ancien NIT contient votre date de naissance ; Alex traite donc les deux de la même façon et les reconnaît à leur nom.

Les informations qu’Alex conserve restent sur votre ordinateur, dans une base de données chiffrée quand votre système le permet. Les modèles d’IA voient des marqueurs à la place de vos coordonnées et de votre adresse. La [page Confidentialité dès la conception](/privacy-by-design) explique ce fonctionnement.

## Alex n’envoie toujours jamais votre candidature

**Alex n’envoie jamais une candidature.** Alex s’arrête avant le bouton final (comme « Enviar solicitud »), vous montre ce qui a été rempli et liste ce qu’il vous reste à faire. Vous cliquez sur le bouton d’envoi au moment choisi. L’agent de navigation est lui aussi facultatif : vous pouvez postuler à la main avec les documents qu’Alex rédige.

## Pas encore relu par une personne au Salvador

Nous avons conçu la prise en charge du Salvador à partir de sources publiques, comme la loi sur la protection des données et la note de la Cour suprême sur le DUI. Chacune figure dans le code d’Alex avec la date à laquelle nous l’avons lue. Nous n’avons pas pu ouvrir le texte du Código de Trabajo lui-même ; nous nous sommes donc appuyés sur un cabinet d’avocats et un journal qui l’expliquent. Nous n’avons pas non plus trouvé de texte officiel sur la façon de calculer le dernier chiffre du DUI. Aucune personne vivant au Salvador et remplissant ces formulaires n’a encore relu les intitulés.

C’est pourquoi Vos informations affichent une note quand le Salvador est votre pays de résidence, avec un lien **Signaler un problème**. Il ouvre votre propre messagerie avec un message à notre intention ; Alex n’envoie rien. Un e-mail d’une ligne avec l’intitulé du champ nous aide déjà, surtout si un formulaire emploie distrito ou municipio d’une façon que nous n’avions pas prévue.

## La suite

Cette version ajoute aussi le [Honduras](/blog/alex-in-honduras), le [Nicaragua](/blog/alex-in-nicaragua), le [Panama](/blog/alex-in-panama), le [Paraguay](/blog/alex-in-paraguay) et le [Venezuela](/blog/alex-in-venezuela), chaque pays avec son propre article. Alex fonctionnait déjà pour les candidatures au [Guatemala](/blog/alex-in-guatemala), au [Costa Rica](/blog/alex-in-costa-rica), au [Mexique](/blog/alex-in-mexico), en [République dominicaine](/blog/alex-in-dominican-republic) et dans d’autres pays hispanophones.

## En bref

Alex remplit désormais les formulaires de candidature salvadoriens avec votre nom, votre e-mail, votre numéro de téléphone, la rémunération souhaitée et votre adresse avec sa colonia, son distrito et son departamento. Un nouveau municipio et votre dernière rémunération vous sont demandés. Le DUI, le NIT, le numéro ISSS, l’AFP et les autres réponses personnelles restent entre vos mains, et Alex ne clique jamais sur le bouton d’envoi.

[Téléchargez Alex](/download) pour votre prochaine candidature au Salvador, et découvrez sur la [page Confidentialité dès la conception](/privacy-by-design) comment Alex garde vos informations sur votre ordinateur.
