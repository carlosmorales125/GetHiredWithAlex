---
title: Alex remplit désormais les candidatures au Chili
description: Alex remplit les formulaires de candidature au Chili, comuna comprise. Vos RUT, AFP et Isapre ou Fonasa restent entre vos mains.
date: 2026-12-24
author: Quanhex
tags:
  - confidentialité
  - CV
translationKey: alex-in-chile
translatedFrom:
  language: en
  hash: 19d7e0e127020f82
draft: false
---

Au Chili, les formulaires de candidature commencent souvent par votre RUT, passent à votre comuna et à votre región, et se terminent par votre AFP et par la question de savoir si vous êtes à l’Isapre ou au Fonasa. Alex savait déjà rédiger votre CV et votre lettre de motivation adaptés, mais ce formulaire restait à votre charge.

Cette version change cela. Alex remplit désormais les champs auxquels vos informations répondent et vous laisse le reste, volontairement. Voici ce qui fonctionne, ce qu’Alex vous laisse, ce qu’Alex ne sait pas encore reconnaître, et comment vous pouvez nous aider.

## Ce qui fonctionne pour les candidatures au Chili

**Vos informations, avec le Chili comme pays de résidence.** Dans les Paramètres, ou lors de la première configuration, vous pouvez choisir le Chili comme pays de résidence. Vos informations demandent alors la rue et le numéro, l’appartement, la comuna, la ville, la región et le code postal à sept chiffres.

**Votre comuna, jamais devinée.** Une personne qui habite Providencia peut très bien écrire « Santiago » comme ville, alors que le champ « Comuna » d’un formulaire attend Providencia. Alex demande donc la comuna à part et ne remplit « Comuna » qu’à partir de là. Si vous l’avez laissée vide, Alex vous la demande. Alex ne prend jamais la ville à la place, et ne laisse jamais un modèle d’IA choisir. Si vous avez enregistré une adresse chilienne avant cette version, ouvrez Vos informations et ajoutez votre comuna.

**Alex reconnaît une offre située au Chili.** Quand vous ajoutez une offre, Alex en déduit le pays à partir du lieu indiqué, comme Viña del Mar, Antofagasta ou Las Condes. « Santiago » seul est une ville dans plusieurs pays ; il ne compte donc qu’avec quelque chose à côté, comme « Santiago, Chile », ou sur un site en `.cl`.

**Formulaires en espagnol.** « Nombres » reçoit votre prénom et « Apellidos » votre nom de famille. « Correo electrónico », « Teléfono », « Ciudad » et « Región » se remplissent aussi, même quand la región est une liste. « Calle y número » reçoit la rue avec son numéro, comme « Moneda 1152 », et « Depto. » reçoit votre appartement.

**La rémunération souhaitée, jamais celle que vous avez.** « Pretensiones de renta » reçoit la rémunération souhaitée, tirée de Vos informations. « Renta actual » vous est demandée, car Alex ne conserve pas ce que vous gagnez actuellement.

**Numéros de téléphone.** Dans un champ de téléphone pour une offre au Chili, un numéro comme « 9 8765 4321 » ou « +56 9 8765 4321 » est pris pour un téléphone. À côté de chaque réponse, la vérification indique sa provenance.

**Votre CV.** Les CV pour une offre au Chili utilisent le format US Letter, [le format habituel là-bas](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), sauf si vous en avez choisi un autre dans les Paramètres. Les conseils sur la date de naissance divergent : le [service municipal de l’emploi d’Antofagasta](https://www.omil.municipalidadantofagasta.cl/images/CV%20infograf%C3%ADa.pdf) la place dans l’en-tête, tandis qu’[Adecco Chile](https://www.adecco.com/es-cl/blog/como-hacer-cv-que-funcione) dit qu’elle n’est pas nécessaire, pas plus qu’une photo, sauf si on les demande. Alex n’ajoute ni l’une ni l’autre, et la vérification vous rappelle de les ajouter vous-même si l’employeur les attend.

## Ce qu’Alex vous laisse, et pourquoi

Alex ne répond pas à ces questions à votre place :

- **Numéros d’identité et coordonnées bancaires :** votre RUT ou RUN, vos numéros de passeport et de permis de conduire, et vos comptes, Cuenta RUT comprise.
- **AFP, et Isapre ou Fonasa :** nous y revenons plus bas.
- **Dettes :** si vous figurez au DICOM.
- **Qui vous êtes :** votre genre, votre nationalité, votre titre de séjour, votre ethnie ou pueblo originario (peuple autochtone), votre religion, votre parti politique, votre appartenance syndicale et votre orientation sexuelle.
- **Famille :** votre situation familiale (estado civil), vos enfants ou cargas familiares (personnes à charge) et les noms de vos parents.
- **Santé et naissance :** un handicap ou une pensión de invalidez, votre santé, vos date et lieu de naissance, votre âge et la photo que demandent certains formulaires.
- **Votre passé et d’autres personnes :** un certificado de antecedentes, le service militaire et vos contacts d’urgence.

Le [Code du travail](https://www.bcn.cl/leychile/navegar?idNorma=207436) chilien (article 2) interdit la discrimination pour une longue liste de motifs, du sexe, de l’âge et de la situation familiale à la situation socio-économique, à la maladie et au handicap. Il dit aussi que l’embauche ne peut pas dépendre de l’absence de dettes.

Aucune loi que nous avons lue ne mentionne l’AFP ou l’Isapre. Mais le régime de santé dont vous relevez peut dire quelque chose de vos revenus et de votre santé, et un employeur n’a besoin des deux qu’au moment où il vous embauche. Vous les laisser est donc une décision propre à Alex, comme le reste de cette liste. Ceci n’est pas un avis juridique.

Vous avez peut-être entendu parler d’une loi plus récente sur la protection des données, la [Ley 21.719](https://www.bcn.cl/leychile/navegar?idNorma=1209272). Selon son propre texte, ses changements entrent en vigueur le 15 octobre 2027 ; rien ici n’en dépend donc encore.

Quand un formulaire pose l’une de ces questions, Alex laisse le champ vide et l’ajoute à la liste **« Remplissez ces champs vous-même avant d’envoyer »**, avec l’intitulé du formulaire lui-même. Vous saisissez ces réponses vous-même, dans la fenêtre du navigateur.

Les informations qu’Alex conserve restent sur votre ordinateur, dans une base de données chiffrée quand votre système le permet, et les modèles d’IA voient des marqueurs à la place de vos coordonnées et de votre adresse. La [page Confidentialité dès la conception](/privacy-by-design) explique ce fonctionnement.

## Ce qu’Alex sait et ne sait pas reconnaître

Un RUT écrit avec son chiffre de contrôle, comme « 12.531.909-2 », est refusé où que vous le saisissiez, avec ou sans les points. Sans le chiffre de contrôle, les mêmes chiffres ressemblent à un numéro de téléphone ou à un montant en pesos ; Alex ne les refuse donc que juste après le nom, comme dans « RUT 12.531.909 ». Si vous saisissez votre RUT dans Alex, nommez-le, ou mieux, ne l’écrivez pas.

## Alex n’envoie toujours jamais votre candidature

**Alex n’envoie jamais une candidature.** Alex s’arrête avant le bouton final (comme « Enviar postulación »), vous montre ce qui a été rempli et liste ce qu’il vous reste à remplir vous-même. Vous cliquez sur le bouton au moment choisi. L’agent de navigation reste par ailleurs facultatif : si vous préférez remplir les formulaires à la main, Alex rédige toujours votre CV et votre lettre de motivation adaptés à l’offre.

## Pas encore relu par une personne au Chili

La prise en charge du Chili par Alex repose sur les lois du pays, sur des références publiques concernant ses numéros d’identité et de téléphone, et sur des conseils chiliens pour le CV. Nous n’avons trouvé aucune page officielle sur le calcul du chiffre de contrôle du RUT ; Alex utilise donc la règle d’une bibliothèque open source très répandue. Chaque source figure dans le code d’Alex avec la date à laquelle nous l’avons lue. Aucune personne vivant au Chili n’a encore relu les intitulés, et plusieurs d’entre eux viennent d’une connaissance générale des formulaires chiliens et non d’une source.

C’est pourquoi Vos informations affichent une note quand le Chili est votre pays de résidence, avec un lien **Signaler un problème** à côté. Le lien ouvre votre propre messagerie avec un message à notre intention ; Alex n’envoie rien. Si quelque chose vous semble faux sur vos formulaires, un e-mail d’une ligne avec l’intitulé du champ nous aide déjà.

## La suite

Alex fonctionne désormais aussi pour les candidatures dans ces pays : [Espagne](/blog/alex-in-spain), [Mexique](/blog/alex-in-mexico), [Argentine](/blog/alex-in-argentina), [Colombie](/blog/alex-in-colombia) et [Pérou](/blog/alex-in-peru), tous dans la même version, et c’était déjà le cas en [Guinée équatoriale](/blog/alex-in-equatorial-guinea). Depuis la version 2.2.0, Alex fonctionne aussi au Salvador, au Honduras, au Nicaragua, au Panama, au Paraguay et au Venezuela.

## En bref

Alex remplit désormais les formulaires de candidature au Chili avec votre nom, votre e-mail, votre téléphone, la rémunération souhaitée et votre adresse avec sa comuna et sa región. Le RUT, l’AFP, l’Isapre ou le Fonasa, la situation familiale, la date de naissance et les autres questions personnelles restent entre vos mains, et Alex ne clique jamais sur le bouton d’envoi.

[Téléchargez Alex](/download) pour votre prochaine candidature au Chili.
