---
title: Alex remplit désormais les candidatures en Colombie
description: 'Alex remplit les formulaires colombiens : barrio, municipio et departamento. Votre cédula, votre EPS et d’autres données personnelles restent à vous.'
date: 2026-12-24
author: Quanhex
tags:
  - confidentialité
  - CV
translationKey: alex-in-colombia
translatedFrom:
  language: en
  hash: 7b52c7e1ea9233e3
draft: false
---

Alex savait déjà rédiger votre hoja de vida (le CV) et votre lettre de motivation en espagnol, mais le formulaire de candidature colombien restait à votre charge. Ces formulaires demandent plus qu’un formulaire américain : votre tipo et votre número de documento, votre barrio, votre municipio et votre departamento, et souvent votre EPS, votre fonds de pension, votre RH et votre estrato.

Cette version change cela. Alex remplit ce à quoi vos informations répondent et vous laisse le reste, volontairement. Voici ce qui fonctionne, ce qu’Alex vous laisse et pourquoi, et comment vous pouvez nous aider.

## Ce qui fonctionne pour les candidatures en Colombie

**Vos informations, avec la Colombie comme pays de résidence.** Dans les Paramètres, ou lors de la première configuration, vous pouvez choisir la Colombie comme pays de résidence. Alex vous prévient alors quand un numéro de téléphone ne ressemble pas à un numéro colombien, et demande votre adresse avec son barrio, sa ville, son departamento et son code postal.

**Alex reconnaît une offre située en Colombie.** Alex déduit le pays d’une offre du lieu indiqué, comme « Bogotá », « Medellín » ou « Bucaramanga, Santander ». « CO » est aussi le code du Colorado : « Bogotá, CO » est donc en Colombie et « Denver, CO » aux États-Unis. Quelques noms, comme Cartagena ou Armenia, sont aussi des lieux d’autres pays : sans rien à côté, Alex ne devine pas.

**Votre adresse, comme on l’écrit en Colombie.** « Carrera 7 # 71-21, Apto 502 » va dans « Dirección » exactement comme vous l’avez saisie. « Barrio » se remplit à partir de Vos informations, « Municipio » reçoit votre ville, et « Departamento » reçoit votre departamento, comme Antioquia, et non votre numéro d’appartement.

**Ce qu’Alex remplit d’autre.** Quand vous choisissez « Remplir pour moi », Alex remplit vos prénoms, vos noms de famille, votre e-mail, votre numéro de portable et la rémunération souhaitée. Un champ sur votre salaire actuel ou précédent est à vous ; Alex n’y met jamais la rémunération souhaitée. À côté de chaque réponse, la vérification indique sa provenance.

**Votre hoja de vida.** Les CV exportés pour une offre en Colombie utilisent le format US Letter, celui qui est [indiqué pour la Colombie dans les données régionales d’Unicode](https://raw.githubusercontent.com/unicode-org/cldr-json/main/cldr-json/cldr-core/supplemental/measurementData.json), sauf si vous avez choisi un format de papier dans les Paramètres. Les conseils sur la photo sont partagés : [El Colombiano](https://www.elcolombiano.com/empleos/contenidos/como-debe-hacer-una-hoja-de-vida-efectiva-para-encontrar-empleo-FO28405770) dit qu’elle n’est pas toujours nécessaire mais qu’on peut l’inclure, tandis qu’un chasseur de têtes cité par [Portafolio](https://www.portafolio.co/economia/empleo/este-es-el-secreto-de-una-buena-hoja-de-vida-627721) conseille de ne pas en mettre. Alex n’en ajoute pas, et la vérification vous rappelle d’en ajouter une vous-même si l’employeur l’attend. Alex ne remplit pas le Formato Único de Hoja de Vida que demandent les emplois publics.

## Ce qu’Alex vous laisse, et pourquoi

- **Numéros d’identité et coordonnées bancaires :** votre cédula de ciudadanía ou de extranjería, votre tarjeta de identidad, votre PPT, votre NIT ou RUT, vos numéros de passeport, de libreta militar et de permis de conduire, le lieu et la date de délivrance de votre document, et votre compte bancaire.
- **Qui vous êtes :** votre genre, votre nationalité, votre ethnie, votre religion, vos opinions politiques, votre appartenance syndicale et votre orientation sexuelle.
- **Votre santé et votre famille :** votre RH, un handicap, une grossesse, vos date et lieu de naissance, votre âge, votre situation familiale (estado civil) et vos enfants.
- **Votre situation :** votre EPS, votre fonds de pension, votre ARL et votre caja de compensación, votre estrato, le fait d’être ou non victime du conflit armé, les rapports de crédit, le casier judiciaire et le service militaire.

La loi colombienne traite beaucoup de ces données avec précaution. La [Ley 1581 de 2012](https://normograma.dian.gov.co/dian/compilacion/docs/ley_1581_2012.htm) qualifie de sensibles les données sur l’origine ethnique, la politique, la religion, l’appartenance syndicale, la santé et la vie sexuelle, et le [Decreto 1377 de 2013](https://normograma.dian.gov.co/dian/compilacion/docs/decreto_1377_2013.htm) dit que rien ne peut être subordonné à leur communication. La [Ley 2114 de 2021](https://normograma.mintic.gov.co/mintic/compilacion/docs/ley_2114_2021.htm) interdit d’exiger un test de grossesse pour un emploi, et de poser en entretien des questions sur les projets d’avoir des enfants. Le reste de la liste est une règle propre à Alex.

Quand un formulaire pose l’une de ces questions, Alex laisse le champ vide et l’ajoute à la liste **« Remplissez ces champs vous-même avant d’envoyer »**, avec l’intitulé du formulaire lui-même. Vous saisissez ces réponses vous-même, dans la fenêtre du navigateur.

Nous avons conçu Alex pour ne jamais conserver de numéros de pièces officielles, de données de paiement ni de dates de naissance. Nous n’avons trouvé de source pour aucun chiffre de contrôle de la cédula, et ses dix chiffres ressemblent à un numéro de téléphone ; Alex la reconnaît donc à son nom : « CC 1.023.456.789 » n’est jamais conservé, tandis que les mêmes chiffres seuls ressemblent à n’importe quel autre numéro. Un NIT écrit avec son chiffre de contrôle après un tiret est reconnu sans son nom.

Les informations qu’Alex conserve restent sur votre ordinateur, dans une base de données chiffrée quand votre système le permet. Les modèles d’IA voient des marqueurs à la place de vos coordonnées et de votre adresse. La [page Confidentialité dès la conception](/privacy-by-design) explique ce fonctionnement.

## Alex n’envoie toujours jamais votre candidature

**Alex n’envoie jamais une candidature.** Alex s’arrête avant le bouton final (comme « Enviar hoja de vida » ou « Postularme »), vous montre ce qui a été rempli et liste ce qu’il vous reste à faire. Vous cliquez sur le bouton d’envoi au moment choisi. L’agent de navigation est lui aussi facultatif : vous pouvez postuler à la main avec les documents qu’Alex rédige.

## Pas encore relu par une personne en Colombie

Nous avons conçu la prise en charge de la Colombie à partir de sources publiques, comme les lois ci-dessus et la règle de la DIAN pour le chiffre de contrôle du NIT. Chacune figure dans le code d’Alex avec la date à laquelle nous l’avons lue. Aucune personne vivant en Colombie et remplissant ces formulaires n’a encore relu les intitulés.

C’est pourquoi Vos informations affichent une note quand la Colombie est votre pays de résidence, avec un lien **Signaler un problème**. Il ouvre votre propre messagerie avec un message à notre intention ; Alex n’envoie rien. Un e-mail d’une ligne avec l’intitulé du champ nous aide déjà.

## La suite

Alex fonctionne désormais aussi pour les candidatures dans ces pays : [Espagne](/blog/alex-in-spain), [Mexique](/blog/alex-in-mexico), [Argentine](/blog/alex-in-argentina), [Chili](/blog/alex-in-chile) et [Pérou](/blog/alex-in-peru), tous dans la même version, et c’était déjà le cas en [Guinée équatoriale](/blog/alex-in-equatorial-guinea). Depuis la version 2.2.0, Alex fonctionne aussi au Salvador, au Honduras, au Nicaragua, au Panama, au Paraguay et au Venezuela.

## En bref

Alex remplit désormais les formulaires de candidature colombiens avec votre nom, votre e-mail, votre numéro de portable, la rémunération souhaitée et votre adresse avec son barrio, son municipio et son departamento. La cédula, le NIT, l’EPS, le RH, l’estrato et les autres réponses personnelles restent entre vos mains, et Alex ne clique jamais sur le bouton d’envoi.

[Téléchargez Alex](/download) pour votre prochaine candidature en Colombie, et découvrez sur la [page Confidentialité dès la conception](/privacy-by-design) comment Alex garde vos informations sur votre ordinateur.
