---
title: Alex remplit désormais les candidatures au Mexique
description: Alex remplit les formulaires mexicains, avec la colonia et les numéros de votre adresse. Vos CURP, RFC et NSS restent entre vos mains.
date: 2026-12-24
author: Quanhex
tags:
  - confidentialité
  - CV
translationKey: alex-in-mexico
translatedFrom:
  language: en
  hash: e99a5acedc828bc9
draft: false
---

Si vous avez déjà rempli une [solicitud de empleo](https://novoresume.com/es/recursos/solicitud-de-empleo) mexicaine, le formulaire de candidature, vous savez tout ce qu’elle demande : votre adresse avec sa colonia, puis votre CURP, votre RFC avec homoclave, votre numéro de sécurité sociale, votre âge, votre situation familiale (estado civil) et le nombre de personnes à votre charge. Les formulaires en ligne demandent souvent la même chose.

Alex remplit désormais les champs ordinaires à partir des informations que vous avez enregistrées, et vous rend les champs personnels. Voici ce qui fonctionne, ce qui reste entre vos mains, et ce que nous devons encore vérifier avec votre aide.

## Ce qui fonctionne pour les candidatures au Mexique

**Vos informations, avec le Mexique comme pays de résidence.** Dans les Paramètres, ou lors de la première configuration, vous pouvez choisir le Mexique comme pays de résidence. Vos informations demandent alors votre adresse à la mexicaine, avec le numéro dans son propre champ, la colonia (affichée comme « Quartier » en français), le code postal à cinq chiffres et l’État, et vous préviennent quand un numéro de téléphone ne ressemble pas à un numéro mexicain.

**Alex reconnaît une offre située au Mexique.** Quand vous ajoutez une offre, Alex en déduit le pays à partir du lieu indiqué : une ville comme Monterrey, Tijuana ou Cancún, un État, ou une forme abrégée comme « Monterrey, NL ». Certains noms existent dans plusieurs pays. « Guadalajara », « León » ou « Mérida » seuls n’indiquent pas à Alex où se trouve le poste, mais « Guadalajara, Jalisco » le fait.

**Formulaires en espagnol ou en anglais.** « Nombre(s) » reçoit votre prénom et « Apellidos » vos noms de famille. « Correo electrónico », « Teléfono celular », « Calle », « Colonia », « Código postal », « Ciudad » et « Estado » se remplissent à partir de Vos informations, tout comme la rémunération souhaitée (« Sueldo deseado »). Votre rémunération actuelle vous est demandée. À côté de chaque réponse, la vérification indique sa provenance.

**« Municipio » et « Alcaldía » ne sont pas remplis avec votre ville.** Leurs noms sont souvent différents : Cancún, par exemple, se trouve dans le municipio de Benito Juárez. Vérifiez ces champs avec soin.

**Votre CV.** Les CV exportés pour une offre au Mexique utilisent le format US Letter, [le format habituel là-bas](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), sauf si vous en avez choisi un autre dans les Paramètres. Alex n’ajoute ni photo ni date de naissance : les guides disent que [la photo est moins courante sur les CV mexicains](https://www.jobseeker.com/es/curriculum-vitae/articulos/curriculum-mexicano) et que les données personnelles ont plutôt leur place dans la solicitud.

## Ce qu’Alex vous laisse, et pourquoi

Alex ne répond pas à ces questions à votre place, ni en espagnol ni en anglais :

- **Numéros d’identité et coordonnées bancaires :** votre CURP, votre RFC, votre numéro de sécurité sociale (NSS), votre carte d’électeur (INE, clave de elector), votre cartilla militar, vos numéros de passeport et de permis de conduire, et votre CLABE ou votre numéro de compte ou de carte.
- **Qui vous êtes :** votre genre, votre nationalité, votre situation migratoire, votre origine ethnique ou votre appartenance à une communauté autochtone, votre religion, vos opinions politiques, votre appartenance syndicale et votre orientation sexuelle.
- **Famille :** votre situation familiale (estado civil), vos enfants, les personnes à votre charge (« Dependientes económicos ») et les noms de vos parents.
- **Santé et naissance :** un handicap, votre état de santé, votre groupe sanguin, une grossesse, vos date et lieu de naissance, votre acte de naissance, votre âge et la photo que demandent certains formulaires.
- **Votre passé et d’autres personnes :** le casier judiciaire, le service militaire et vos contacts d’urgence.

La [loi fédérale du travail](https://www.diputados.gob.mx/LeyesBiblio/pdf/LFT.pdf) du Mexique dit que les employeurs ne peuvent pas refuser des travailleurs en raison de leur origine, de leur genre, de leur âge, d’un handicap, de leur condition sociale, de leur santé, de leur religion, de leurs opinions, de leurs préférences sexuelles ou de leur situation matrimoniale (article 133). La [loi fédérale contre la discrimination](https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPED.pdf) ajoute d’autres motifs, comme la grossesse, la situation de famille et le casier judiciaire. La [loi sur les données personnelles de mars 2025](https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPDPPP.pdf) traite comme sensibles les données sur la santé, l’origine ethnique, les croyances, les opinions politiques et la préférence sexuelle. Le reste de la liste est une règle propre à Alex, pour tous les pays.

Quand un formulaire pose l’une de ces questions, Alex laisse le champ vide et l’ajoute à la liste **« Remplissez ces champs vous-même avant d’envoyer »**, avec l’intitulé du formulaire lui-même. Vous saisissez ces réponses vous-même, dans la fenêtre du navigateur.

Alex ne conserve jamais les numéros d’identité reconnus. Alex reconnaît une CURP, un RFC avec son homoclave et une clave de elector à leur forme, une CLABE à son chiffre de contrôle, et n’importe lequel de ces numéros quand son nom figure à côté. Un NSS de onze chiffres que rien ne nomme ressemble à beaucoup d’autres numéros : nommez-le si jamais vous en saisissez un, ou mieux, ne l’écrivez pas.

Les réponses américaines sur l’égalité des chances restent sur les formulaires américains : sur un formulaire pour une offre au Mexique, la question sur votre genre ou votre origine ethnique vous revient toujours. Quand Alex reconnaît l’une de ces questions personnelles, votre réponse n’est jamais enregistrée et aucun modèle d’IA n’est jamais sollicité pour en rédiger une.

Les informations qu’Alex conserve restent sur votre ordinateur, dans une base de données chiffrée quand votre système le permet. Les modèles d’IA voient des marqueurs à la place de vos coordonnées et adresses, et Alex insère les vraies valeurs sur votre ordinateur. La [page Confidentialité dès la conception](/privacy-by-design) explique ce fonctionnement.

## Alex n’envoie toujours jamais votre candidature

**Alex n’envoie jamais une candidature.** Alex s’arrête avant le bouton final (comme « Enviar solicitud » ou « Postularme »), vous montre ce qui a été rempli et d’où vient chaque réponse, et liste ce qu’il vous reste à remplir vous-même. Vous vérifiez tout dans la fenêtre du navigateur et cliquez sur le bouton d’envoi au moment choisi.

L’agent de navigation reste par ailleurs facultatif : si vous préférez remplir les formulaires à la main, Alex rédige toujours votre CV et votre lettre de motivation adaptés à l’offre.

## Pas encore relu par une personne au Mexique

Nous avons conçu la prise en charge du Mexique à partir de sources publiques : les lois ci-dessus, le guide d’adressage de l’Union postale universelle, des descriptions des numéros d’identité, et des guides sur la solicitud de empleo et le CV mexicain. Chaque source figure dans le code d’Alex avec la date de consultation. Les intitulés en espagnol n’ont pas encore été relus par une personne qui remplit ces formulaires au Mexique.

C’est pourquoi Vos informations affichent une note quand le Mexique est votre pays de résidence : « Ces informations n’ont pas encore été vérifiées par une personne qui vit dans ce pays : Mexique. » À côté se trouve un lien **Signaler un problème**, qui ouvre votre propre messagerie avec un message à notre intention ; Alex n’envoie rien.

Si vous vivez au Mexique et que quelque chose vous semble faux, écrivez-nous. Un e-mail d’une ligne avec l’intitulé du champ nous aide déjà.

## La suite

Alex fonctionne désormais aussi pour les candidatures dans ces pays : [Espagne](/blog/alex-in-spain), [Argentine](/blog/alex-in-argentina), [Chili](/blog/alex-in-chile), [Colombie](/blog/alex-in-colombia) et [Pérou](/blog/alex-in-peru), tous dans la même version, et c’était déjà le cas en [Guinée équatoriale](/blog/alex-in-equatorial-guinea). Depuis la version 2.2.0, Alex fonctionne aussi au Salvador, au Honduras, au Nicaragua, au Panama, au Paraguay et au Venezuela.

## En bref

Alex remplit désormais les formulaires de candidature mexicains avec votre nom, votre e-mail, votre téléphone, votre adresse avec sa colonia et la rémunération souhaitée. La CURP, le RFC, le NSS, les coordonnées bancaires, la date de naissance, la situation familiale, les personnes à charge, la santé et les autres questions personnelles restent entre vos mains, et Alex ne clique jamais sur le bouton d’envoi.

[Téléchargez Alex](/download) pour votre prochaine candidature au Mexique, et découvrez sur la [page Confidentialité dès la conception](/privacy-by-design) comment vos informations restent sur votre ordinateur.
