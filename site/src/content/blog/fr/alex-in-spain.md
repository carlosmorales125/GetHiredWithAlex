---
title: Alex remplit désormais les candidatures en Espagne
description: Alex remplit les formulaires espagnols, avec rue, numéro et étage. Vos DNI, NIE et numéro de sécurité sociale restent entre vos mains.
date: 2026-12-24
author: Quanhex
tags:
  - confidentialité
  - CV
translationKey: alex-in-spain
translatedFrom:
  language: en
  hash: 2bcf9fe41c75f10f
draft: false
---

En Espagne, un formulaire de candidature s’arrête rarement au nom et à l’e-mail. Il peut découper votre adresse en rue, numéro et étage, puis demander votre DNI ou NIE, votre numéro de sécurité sociale, votre date de naissance, votre nationalité et votre situation familiale (estado civil). Saisir la première partie encore et encore est fastidieux. La seconde est personnelle, et un outil ne devrait pas y répondre à votre place.

Alex se charge désormais de la première partie et vous laisse la seconde. Voici ce qui fonctionne, ce qu’Alex vous rend, et ce que nous devons encore vérifier avec votre aide.

## Ce qui fonctionne pour les candidatures en Espagne

**Vos informations, avec l’Espagne comme pays de résidence.** Dans les Paramètres, ou lors de la première configuration, vous pouvez choisir l’Espagne comme pays de résidence. Vos informations demandent alors votre adresse avec le numéro dans son propre champ, le code postal à cinq chiffres et la province, et vous préviennent quand un numéro de téléphone ne ressemble pas à un numéro espagnol.

**Alex reconnaît une offre située en Espagne.** Quand vous ajoutez une offre, Alex en déduit le pays à partir du lieu indiqué : une ville comme Madrid, Bilbao ou Málaga, une province, ou une communauté autonome comme Andalucía. Certains noms existent dans plusieurs pays. « Valencia », « Córdoba » ou « Guadalajara » seuls n’indiquent pas à Alex où se trouve le poste, sauf si l’adresse du site se termine par `.es` ou si l’offre mentionne aussi l’Espagne ou la province qui l’entoure.

**Formulaires en espagnol ou en anglais.** « Nombre » reçoit votre prénom et « Apellidos » vos noms de famille. « Correo electrónico », « Teléfono móvil », « Calle », « Código postal », « Localidad », « Municipio » et « Provincia » se remplissent à partir de Vos informations, tout comme la rémunération souhaitée (« Pretensión salarial »). Votre rémunération actuelle vous est demandée ; Alex n’y met jamais la rémunération souhaitée. À côté de chaque réponse, la vérification indique sa provenance.

**Votre CV.** Les CV exportés pour une offre en Espagne utilisent [le format A4](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), sauf si vous avez choisi un format de papier dans les Paramètres. [La photo sur le CV reste très courante en Espagne](https://www.jobseeker.com/es/curriculum-vitae/articulos/foto-curriculum) ; la vérification affiche donc : « Si les employeurs y attendent une photo ou la date de naissance, ajoutez-les vous-même ; Alex ne les ajoute pas. » Ajouter l’une ou l’autre, c’est votre choix.

## Ce qu’Alex vous laisse, et pourquoi

Alex ne répond pas à ces questions à votre place, ni en espagnol ni en anglais :

- **Numéros d’identité et coordonnées bancaires :** votre DNI, NIE ou NIF, votre numéro de sécurité sociale (NUSS), vos numéros de passeport et de permis de conduire, et votre IBAN ou numéro de compte.
- **Qui vous êtes :** la civilité (Tratamiento : D., D.ª, Sr., Sra.), votre genre, votre nationalité, votre autorisation de séjour, votre origine ethnique, votre religion, votre idéologie, votre appartenance syndicale et votre orientation sexuelle.
- **Famille :** votre situation familiale (estado civil), vos enfants, le statut de famille nombreuse (« Familia numerosa ») et les noms de vos parents.
- **Santé et naissance :** un handicap, votre santé, vos date et lieu de naissance, votre âge et la photo que demandent certains formulaires.
- **Votre passé et d’autres personnes :** le casier judiciaire, le service militaire et vos contacts d’urgence.

Le [Statut des travailleurs](https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430) espagnol interdit la discrimination dans l’accès à l’emploi pour des motifs comme la situation familiale, l’âge, l’origine, la religion, les idées politiques, l’orientation sexuelle, l’appartenance syndicale, le handicap et le sexe. La [loi 15/2022](https://www.boe.es/buscar/act.php?id=BOE-A-2022-11589) ajoute qu’un employeur ne peut pas poser de questions sur la santé d’un candidat. Le reste de la liste est une règle propre à Alex, pour tous les pays.

Quand un formulaire pose l’une de ces questions, Alex laisse le champ vide et l’ajoute à la liste **« Remplissez ces champs vous-même avant d’envoyer »**, avec l’intitulé du formulaire lui-même. Vous saisissez ces réponses vous-même, dans la fenêtre du navigateur.

Alex ne conserve jamais les numéros d’identité reconnus. Alex reconnaît un DNI ou un NIE à [sa lettre de contrôle](https://es.wikipedia.org/wiki/N%C3%BAmero_de_identificaci%C3%B3n_fiscal), et n’importe lequel de ces numéros quand son nom figure à côté, comme « NUSS » ou « Pasaporte ». Si vous importez un CV, Alex laisse ces lignes de côté.

Les réponses américaines sur l’égalité des chances restent sur les formulaires américains : sur un formulaire pour une offre en Espagne, la question sur votre genre ou votre origine ethnique vous revient toujours. Quand Alex reconnaît l’une de ces questions personnelles, votre réponse n’est jamais enregistrée et aucun modèle d’IA n’est jamais sollicité pour en rédiger une.

Les informations qu’Alex conserve restent sur votre ordinateur, dans une base de données chiffrée quand votre système le permet. Les modèles d’IA voient des marqueurs à la place de vos coordonnées et adresses, et Alex insère les vraies valeurs sur votre ordinateur. La [page Confidentialité dès la conception](/privacy-by-design) explique ce fonctionnement.

## Alex n’envoie toujours jamais votre candidature

**Alex n’envoie jamais une candidature.** Alex s’arrête avant le bouton final (comme « Enviar candidatura » ou « Inscribirme en esta oferta »), vous montre ce qui a été rempli et d’où vient chaque réponse, et liste ce qu’il vous reste à remplir vous-même. Vous vérifiez tout dans la fenêtre du navigateur et cliquez sur le bouton d’envoi au moment choisi.

L’agent de navigation reste par ailleurs facultatif : si vous préférez remplir les formulaires à la main, Alex rédige toujours votre CV et votre lettre de motivation adaptés à l’offre.

## Ce qu’Alex ne sait pas encore faire

Alex ne lit pas les formulaires en catalan, en galicien ou en basque. Sur un tel formulaire, Alex remplit moins de champs, vous pose plus de questions et vous laisse cliquer sur les boutons illisibles pour Alex.

## Pas encore relu par une personne en Espagne

Nous avons conçu la prise en charge de l’Espagne à partir de sources publiques : les lois ci-dessus, la loi sur la protection des données, le guide d’adressage de l’Union postale universelle et des descriptions des numéros d’identité. Nous n’avons trouvé aucun texte officiel sur le fonctionnement des chiffres de contrôle du numéro de sécurité sociale ; cette vérification repose donc sur deux sites privés. Chaque source figure dans le code d’Alex avec la date de consultation. Les intitulés en espagnol n’ont pas encore été relus par une personne qui remplit ces formulaires en Espagne.

C’est pourquoi Vos informations affichent une note quand l’Espagne est votre pays de résidence : « Ces informations n’ont pas encore été vérifiées par une personne qui vit dans ce pays : Espagne. » À côté se trouve un lien **Signaler un problème**, qui ouvre votre propre messagerie avec un message à notre intention ; Alex n’envoie rien.

Si vous vivez en Espagne et que quelque chose vous semble faux, écrivez-nous. Un e-mail d’une ligne avec l’intitulé du champ nous aide déjà.

## La suite

Alex fonctionne désormais aussi pour les candidatures dans ces pays : [Mexique](/blog/alex-in-mexico), [Argentine](/blog/alex-in-argentina), [Chili](/blog/alex-in-chile), [Colombie](/blog/alex-in-colombia) et [Pérou](/blog/alex-in-peru), tous dans la même version, et c’était déjà le cas en [Guinée équatoriale](/blog/alex-in-equatorial-guinea). Depuis la version 2.2.0, Alex fonctionne aussi au Salvador, au Honduras, au Nicaragua, au Panama, au Paraguay et au Venezuela.

## En bref

Alex remplit désormais les formulaires de candidature espagnols avec votre nom, votre e-mail, votre téléphone, votre adresse et la rémunération souhaitée. Le DNI ou NIE, le numéro de sécurité sociale, les coordonnées bancaires, la date de naissance, la situation familiale, la santé et les autres questions personnelles restent entre vos mains, et Alex ne clique jamais sur le bouton d’envoi.

[Téléchargez Alex](/download) pour votre prochaine candidature en Espagne, et découvrez sur la [page Confidentialité dès la conception](/privacy-by-design) comment vos informations restent sur votre ordinateur.
