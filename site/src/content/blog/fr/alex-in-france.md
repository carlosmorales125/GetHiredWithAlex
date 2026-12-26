---
title: Alex remplit désormais les candidatures en France
description: Alex remplit les formulaires français, numéro avant la rue. Numéro de sécurité sociale, RQTH et autres réponses personnelles restent entre vos mains.
date: 2026-12-26
author: Quanhex
tags:
  - confidentialité
  - CV
translationKey: alex-in-france
translatedFrom:
  language: en
  hash: aea883afb84303c9
draft: false
---

Alex savait déjà rédiger votre CV et votre lettre de motivation en français, mais le formulaire de candidature français restait à votre charge. Ces formulaires demandent votre « nom de naissance » à côté de votre « nom », votre rémunération actuelle à côté de celle que vous souhaitez, et parfois un numéro de sécurité sociale bien avant toute embauche.

Cette version change cela. Alex remplit ce à quoi vos informations répondent et vous laisse le reste, volontairement. Voici ce qui fonctionne, ce qu’Alex vous laisse et pourquoi, et comment vous pouvez nous aider.

## Ce qui fonctionne pour les candidatures en France

**Vos informations, avec la France comme pays de résidence.** Dans les Paramètres, ou lors de la première configuration, vous pouvez choisir la France comme pays de résidence. Alex vous prévient alors quand un numéro de téléphone ne ressemble pas à un numéro français, et demande votre adresse avec son code postal et sa ville.

**Alex reconnaît une offre située en France.** Alex déduit le pays d’une offre du lieu indiqué, comme « Lyon », « Nantes » ou « Paris, France », et des sites dont l’adresse se termine par `.fr`. « Paris, TX » reste aux États-Unis. « Saint-Denis » seul est à la fois une ville proche de Paris et le chef-lieu de La Réunion, donc Alex ne devine pas.

**Votre adresse, comme les formulaires français la demandent.** « Adresse » reçoit le numéro avant la rue, comme dans « 12 bis rue de Rivoli ». Les formulaires qui la découpent reçoivent « Numéro » et « Voie » séparément, et « Complément d’adresse » reçoit votre bâtiment ou votre appartement. « Code postal », « Ville » et « Pays » se remplissent aussi. Vos informations ne gardent pas le département, la région ni l’arrondissement d’une adresse française, donc Alex vous les demande.

**Le bon nom dans le bon champ.** « Nom » reçoit votre nom de famille, « Prénom » votre prénom, et « Nom et prénom » les deux, dans cet ordre. « Nom de naissance » et « Nom d’usage » [peuvent être deux noms différents](https://www.service-public.gouv.fr/particuliers/vosdroits/F868), donc Alex vous pose la question au lieu d’inscrire deux fois le même.

**La rémunération souhaitée, pas celle que vous avez.** « Prétentions salariales » reçoit la rémunération souhaitée, tirée de Vos informations. « Salaire actuel » vous est toujours demandé. C’est aussi le cas d’un simple « Salaire », qui peut désigner l’une ou l’autre, et d’un montant mensuel quand vous avez enregistré un montant annuel.

**Ce qu’Alex remplit d’autre.** Quand vous choisissez « Remplir pour moi », Alex remplit aussi votre e-mail et votre numéro de portable. Un téléphone fixe ou professionnel vous est demandé. À côté de chaque réponse, la vérification indique sa provenance.

**Votre CV.** Les CV exportés pour une offre en France utilisent le [format A4](https://en.wikipedia.org/wiki/ISO_216), sauf si vous avez choisi un format de papier dans les Paramètres. Le guide de l’administration sur le CV indique que la [photo est facultative](https://www.service-public.gouv.fr/particuliers/vosdroits/F33336?lang=fr) ; la vérification vous rappelle donc que certains CV en France en comportent une. Alex n’en ajoute pas.

## Ce qu’Alex vous laisse, et pourquoi

- **Numéros d’identité et coordonnées bancaires :** votre numéro de sécurité sociale (NIR) et votre carte Vitale, les numéros de votre carte d’identité, de votre passeport, de votre titre de séjour et de votre permis de conduire, votre numéro fiscal, votre numéro France Travail, et votre RIB ou votre IBAN.
- **Qui vous êtes :** votre civilité, votre genre, votre nationalité, vos origines, votre religion, vos opinions politiques, votre appartenance syndicale et votre orientation sexuelle.
- **Votre santé et votre famille :** une RQTH ou un autre handicap, votre taille et votre poids, une grossesse, vos date et lieu de naissance, votre âge, votre situation familiale et vos enfants.
- **Votre situation :** votre titre de séjour, le fait d’être propriétaire ou locataire de votre logement, les prestations sociales comme le RSA, votre mutuelle, un casier judiciaire et la Journée défense et citoyenneté.

Ici, la loi française est de votre côté. L’[article L1132-1 du Code du travail](https://code.travail.gouv.fr/code-du-travail/l1132-1) dispose qu’aucune candidature ne peut être écartée en raison, entre autres motifs, de l’origine, du sexe, de l’âge, de la situation de famille, de l’état de santé, du handicap, de la religion, des opinions politiques, du lieu de résidence ou de la domiciliation bancaire. L’[article L1221-6](https://code.travail.gouv.fr/code-du-travail/l1221-6) dispose que ce qu’un employeur demande doit avoir un lien direct et nécessaire avec l’emploi. Et l’autorité de protection des données, la CNIL, [énumère ce qu’un recruteur ne peut pas demander](https://cnil.fr/fr/cnil-direct/question/recrutement-quelles-informations-peut-me-demander) : votre numéro de sécurité sociale, votre famille, votre santé, si vous êtes propriétaire ou locataire, et d’autres choses encore.

Le reste de la liste est une règle propre à Alex. Une RQTH, par exemple, peut vous aider, et la mentionner est votre décision : Alex ne la prend donc jamais à votre place.

Quand un formulaire pose l’une de ces questions, Alex laisse le champ vide et l’ajoute à la liste **« Remplissez ces champs vous-même avant d’envoyer »**, avec l’intitulé du formulaire lui-même. Vous saisissez ces réponses vous-même, dans la fenêtre du navigateur.

Nous avons conçu Alex pour ne jamais conserver de numéros de pièces officielles, de données de paiement ni de dates de naissance. Les informations qu’Alex conserve restent sur votre ordinateur, dans une base de données chiffrée quand votre système le permet. Les modèles d’IA voient des marqueurs à la place de vos coordonnées et de votre adresse. La [page Confidentialité dès la conception](/privacy-by-design) explique ce fonctionnement.

## Alex n’envoie toujours jamais votre candidature

**Alex n’envoie jamais une candidature.** Alex s’arrête avant le bouton final (comme « Postuler », « Envoyer » ou « Déposer ma candidature »), vous montre ce qui a été rempli et liste ce qu’il vous reste à faire. Les boutons en un clic, comme « Postuler en un clic », vous sont laissés eux aussi. Vous cliquez sur le bouton d’envoi au moment choisi. L’agent de navigation est lui aussi facultatif : vous pouvez postuler à la main avec les documents qu’Alex rédige.

## Pas encore relu par une personne en France

Nous avons conçu la prise en charge de la France à partir de sources publiques, comme les lois ci-dessus, les pages de la CNIL et le guide d’adressage de l’Union postale universelle. Chacune figure dans le code d’Alex avec la date à laquelle nous l’avons lue. Aucune personne vivant en France et remplissant ces formulaires n’a encore relu les intitulés.

Alex n’a pas encore de prise en charge distincte pour la Guadeloupe, la Martinique, la Guyane, La Réunion et Mayotte. Alex y lit les formulaires en français et vous laisse les mêmes questions personnelles, mais en sait moins sur leurs adresses et leurs numéros de téléphone.

C’est pourquoi Vos informations affichent une note quand la France est votre pays de résidence, avec un lien **Signaler un problème**. Il ouvre votre propre messagerie avec un message à notre intention ; Alex n’envoie rien. Un e-mail d’une ligne avec l’intitulé du champ nous aide déjà.

## La suite

Cette version ajoute aussi [Monaco](/blog/alex-in-monaco), le [Canada](/blog/alex-in-canada), [Haïti](/blog/alex-in-haiti), la [Côte d’Ivoire](/blog/alex-in-ivory-coast) et le [Sénégal](/blog/alex-in-senegal). Alex lisait déjà les formulaires en français en [Suisse](/blog/alex-in-switzerland), en [Belgique](/blog/alex-in-belgium) et au [Luxembourg](/blog/alex-in-luxembourg). D’autres pays francophones viendront ensuite.

## En bref

Alex remplit désormais les formulaires de candidature français avec votre nom, votre e-mail, votre numéro de portable, votre adresse et la rémunération souhaitée. Votre nom de naissance, votre département et votre rémunération actuelle vous sont demandés. Le numéro de sécurité sociale, la RQTH et les autres réponses personnelles restent entre vos mains, et Alex ne clique jamais sur le bouton d’envoi.

[Téléchargez Alex](/download) pour votre prochaine candidature en France, et découvrez sur la [page Confidentialité dès la conception](/privacy-by-design) comment Alex garde vos informations sur votre ordinateur.
