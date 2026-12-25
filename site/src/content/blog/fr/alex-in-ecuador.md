---
title: Alex remplit désormais les candidatures en Équateur
description: Alex remplit les formulaires équatoriens en espagnol ou en anglais, avec provincia et ville. Cédula, RUC et autres données personnelles restent à vous.
date: 2026-12-25
author: Quanhex
tags:
  - confidentialité
  - CV
translationKey: alex-in-ecuador
translatedFrom:
  language: en
  hash: f362569eaa7bdecf
draft: false
---

Alex savait déjà rédiger votre hoja de vida (le CV) et votre lettre de motivation en espagnol, mais le formulaire de candidature équatorien restait à votre charge. Ces formulaires demandent votre cédula, une adresse avec provincia, cantón et parroquia, et souvent combien de personnes sont à votre charge ou si vous avez des dettes.

Cette version change cela. Alex remplit ce à quoi vos informations répondent et vous laisse le reste, volontairement. Voici ce qui fonctionne, ce qu’Alex vous laisse et pourquoi, et comment vous pouvez nous aider.

## Ce qui fonctionne pour les candidatures en Équateur

**Vos informations, avec l’Équateur comme pays de résidence.** Dans les Paramètres, ou lors de la première configuration, vous pouvez choisir l’Équateur comme pays de résidence. Alex vous prévient alors quand un numéro de téléphone ne ressemble pas à un numéro équatorien, et demande votre adresse avec son barrio, sa ville, sa provincia et son code postal.

**Alex reconnaît une offre située en Équateur.** Alex déduit le pays d’une offre du lieu indiqué, comme « Quito », « Guayaquil » ou « Cuenca, Azuay », et des sites dont l’adresse se termine par `.ec`. « Cuenca » seul est aussi une ville d’Espagne, donc Alex ne devine pas, sauf si le site lui-même est équatorien.

**Chaque partie de l’adresse à sa place.** « Calle principal » reçoit votre rue et votre numéro, « Provincia » votre provincia et « Ciudad » votre ville. Vos informations ne conservent ni le cantón, ni la parroquia, ni la rue transversale (« Calle secundaria ») ; Alex vous les laisse donc au lieu d’y mettre autre chose. « Departamento », c’est votre appartement.

**La rémunération souhaitée, pas celle que vous aviez.** « Aspiración salarial » reçoit la rémunération souhaitée, tirée de Vos informations. Un champ sur votre rémunération actuelle ou précédente n’est jamais rempli avec ce montant.

**Ce qu’Alex remplit d’autre.** Quand vous choisissez « Remplir pour moi », Alex remplit vos prénoms, vos noms de famille, votre e-mail et votre numéro de portable. Un « Teléfono convencional » est une ligne fixe, votre numéro de portable n’y va donc pas. À côté de chaque réponse, la vérification indique sa provenance.

**Votre hoja de vida.** Les CV exportés pour une offre en Équateur utilisent le format A4, sauf si vous avez choisi un format de papier dans les Paramètres. Le journal [Primicias](https://www.primicias.ec/revistagestion/tu-dinero/hoja-vida-exitosa-abra-puertas-99996/) dit que la photo est facultative et suggère de ne pas mentionner votre situation familiale ni vos enfants. Alex laisse de côté votre photo et votre date de naissance, et la vérification n’ajoute pas de note à leur sujet.

## Ce qu’Alex vous laisse, et pourquoi

- **Numéros d’identité et coordonnées bancaires :** votre cédula, votre RUC, vos numéros de passeport et de permis de conduire, et votre compte bancaire.
- **Qui vous êtes :** votre genre, votre nationalité, votre ethnie, votre religion, vos opinions politiques, votre appartenance syndicale et votre orientation sexuelle.
- **Votre santé et votre famille :** un handicap ou votre carte de personne handicapée (le carné del CONADIS), votre groupe sanguin, une grossesse, vos date et lieu de naissance, votre âge, votre situation familiale (estado civil), vos enfants et vos cargas familiares (personnes à charge).
- **Votre situation :** votre affiliation à l’IESS, les dettes et les rapports de crédit, les antécédents policiers et judiciaires, votre libreta militar et votre certificado de votación.

Ces questions sont bien réelles. Le [formulaire de candidature](https://www.jep.coop/documents/20182/41979/Solicitud-Empleo.pdf/5e534d24-cf9a-48ce-8925-a47efd9d21bc) d’une coopérative, daté de 2019, demande votre situation familiale, le nombre de personnes à votre charge, le montant de vos dettes et si vous avez une carte du CONADIS.

Pour certaines d’entre elles, la loi équatorienne est de votre côté. Le [Código del Trabajo](https://faolex.fao.org/docs/pdf/ecu213857.pdf) (article 79) dit qu’à travail égal correspond une rémunération égale, quels que soient votre âge, votre sexe, votre ethnie, votre religion, vos opinions politiques, votre orientation sexuelle, votre santé ou un handicap. Selon le cabinet d’avocats [NMS](https://nmslaw.com.ec/blog/2025/08/25/normativa-discriminacion-violencia-acoso-laboral-ecuador/), un arrêté ministériel de 2025 du ministère du travail dit que les employeurs privés ne peuvent pas demander aux candidats de tests de grossesse ou du VIH, d’informations syndicales ni de photographies. Et la [loi sur la protection des données](https://procuraduria.utpl.edu.ec/sitios/documentos/NormativasPublicas/Ley%20de%20Org%C3%A1nica%20de%20Protecci%C3%B3n%20de%20Datos.pdf) compte votre santé, votre ethnie, votre religion et vos opinions politiques parmi les données sensibles. Le reste de la liste est une règle propre à Alex.

Quand un formulaire pose l’une de ces questions, Alex laisse le champ vide et l’ajoute à la liste **« Remplissez ces champs vous-même avant d’envoyer »**, avec l’intitulé du formulaire lui-même. Vous saisissez ces réponses vous-même, dans la fenêtre du navigateur.

## Comment Alex reconnaît une cédula

Nous avons conçu Alex pour ne jamais conserver de numéros de pièces officielles, de données de paiement ni de dates de naissance. Une cédula a dix chiffres, tout comme un numéro de portable équatorien. Le dernier chiffre d’une cédula est un chiffre de contrôle, mais environ un numéro de téléphone ordinaire sur dix passe ce contrôle par hasard.

Alex regarde donc comment le numéro est écrit et ce qui se trouve à proximité. « Cédula 1714307103 » n’est jamais conservé, pas plus que « 171430710-3 » avec son tiret. Les mêmes dix chiffres écrits d’un bloc, sans rien qui dise ce qu’ils sont, ressemblent à un numéro de téléphone et sont traités comme tel. Le RUC d’une personne, c’est-à-dire la cédula suivie de 001, est reconnu sans son nom.

Les informations qu’Alex conserve restent sur votre ordinateur, dans une base de données chiffrée quand votre système le permet. Les modèles d’IA voient des marqueurs à la place de vos coordonnées et de votre adresse. La [page Confidentialité dès la conception](/privacy-by-design) explique ce fonctionnement.

## Alex n’envoie toujours jamais votre candidature

**Alex n’envoie jamais une candidature.** Alex s’arrête avant le bouton final (comme « Postular » ou « Enviar »), vous montre ce qui a été rempli et liste ce qu’il vous reste à faire. Vous cliquez sur le bouton d’envoi au moment choisi. L’agent de navigation est lui aussi facultatif : vous pouvez postuler à la main avec les documents qu’Alex rédige.

## Pas encore relu par une personne en Équateur

Nous avons conçu la prise en charge de l’Équateur à partir de sources publiques, comme les lois ci-dessus et la page de l’OCDE sur les numéros d’identification fiscale. Chacune figure dans le code d’Alex avec la date à laquelle nous l’avons lue. Nous n’avons trouvé aucun texte officiel sur le chiffre de contrôle de la cédula ; Alex utilise donc la règle d’une bibliothèque open source très répandue. Aucune personne vivant en Équateur et remplissant ces formulaires n’a encore relu les intitulés.

C’est pourquoi Vos informations affichent une note quand l’Équateur est votre pays de résidence, avec un lien **Signaler un problème**. Il ouvre votre propre messagerie avec un message à notre intention ; Alex n’envoie rien. Un e-mail d’une ligne avec l’intitulé du champ nous aide déjà.

## La suite

Cette version ajoute aussi l’[Uruguay](/blog/alex-in-uruguay), le [Guatemala](/blog/alex-in-guatemala), le [Costa Rica](/blog/alex-in-costa-rica), la [Bolivie](/blog/alex-in-bolivia) et la [République dominicaine](/blog/alex-in-dominican-republic), chaque pays avec son propre article. Alex fonctionnait déjà pour les candidatures dans ces pays : [Espagne](/blog/alex-in-spain), [Mexique](/blog/alex-in-mexico), [Argentine](/blog/alex-in-argentina), [Chili](/blog/alex-in-chile), [Colombie](/blog/alex-in-colombia) et [Pérou](/blog/alex-in-peru). Depuis la version 2.2.0, Alex fonctionne aussi au Salvador, au Honduras, au Nicaragua, au Panama, au Paraguay et au Venezuela.

## En bref

Alex remplit désormais les formulaires de candidature équatoriens avec votre nom, votre e-mail, votre numéro de portable, la rémunération souhaitée et votre adresse avec sa provincia. Le cantón et la parroquia vous sont laissés. La cédula, le RUC et les autres réponses personnelles restent entre vos mains, et Alex ne clique jamais sur le bouton d’envoi.

[Téléchargez Alex](/download) pour votre prochaine candidature en Équateur, et découvrez sur la [page Confidentialité dès la conception](/privacy-by-design) comment Alex garde vos informations sur votre ordinateur.
