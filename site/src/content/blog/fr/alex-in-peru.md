---
title: Alex remplit désormais les candidatures au Pérou
description: Alex remplit les formulaires péruviens, avec distrito et departamento. Votre DNI, votre RUC et d’autres données personnelles restent à vous.
date: 2026-12-24
author: Quanhex
tags:
  - confidentialité
  - CV
translationKey: alex-in-peru
translatedFrom:
  language: en
  hash: 6112538c23e757a1
draft: false
---

Alex savait déjà rédiger votre CV et votre lettre de motivation en espagnol, mais le formulaire de candidature péruvien restait à votre charge. Ces formulaires demandent votre DNI, une adresse à trois niveaux (distrito, provincia et departamento), votre régime de retraite et souvent votre dernière rémunération à côté de celle que vous souhaitez.

Cette version change cela. Alex remplit ce à quoi vos informations répondent et vous laisse le reste, volontairement. Voici ce qui fonctionne, ce qu’Alex vous laisse et pourquoi, et comment vous pouvez nous aider.

## Ce qui fonctionne pour les candidatures au Pérou

**Vos informations, avec le Pérou comme pays de résidence.** Dans les Paramètres, ou lors de la première configuration, vous pouvez choisir le Pérou comme pays de résidence. Alex vous prévient alors quand un numéro de téléphone ne ressemble pas à un numéro péruvien, et demande votre adresse avec son distrito, sa ville, son departamento et son code postal.

**Alex reconnaît une offre située au Pérou.** Alex déduit le pays d’une offre du lieu indiqué, comme « Lima », « Arequipa » ou « Trujillo, Perú », et des sites dont l’adresse se termine par `.pe`. « Lima, Ohio » reste aux États-Unis. « Trujillo » seul est un lieu dans plusieurs pays, donc Alex ne devine pas.

**Distrito et departamento, jamais confondus.** « Dirección » reçoit votre rue et votre numéro, « Distrito » votre distrito et « Departamento » votre departamento. Vos informations ne conservent pas la provincia ; Alex vous la demande donc au lieu d’y mettre le departamento. Si vous n’avez pas enregistré votre distrito, Alex vous le demande aussi, et ne le déduit jamais de votre rue.

**La rémunération souhaitée, pas celle que vous aviez.** « Pretensión salarial » reçoit la rémunération souhaitée, tirée de Vos informations. Un champ sur votre rémunération actuelle ou précédente, comme « Última remuneración », vous est toujours demandé.

**Ce qu’Alex remplit d’autre.** Quand vous choisissez « Remplir pour moi », Alex remplit vos prénoms, vos noms de famille, votre e-mail et votre numéro de portable. À côté de chaque réponse, la vérification indique sa provenance.

**Votre CV.** Les CV exportés pour une offre au Pérou utilisent [le format A4](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), sauf si vous avez choisi un format de papier dans les Paramètres. Nous n’avons trouvé aucune source fiable indiquant si les employeurs au Pérou attendent une photo ou une date de naissance ; la vérification n’ajoute donc pas de note, et Alex laisse les deux de côté.

## Ce qu’Alex vous laisse, et pourquoi

- **Numéros d’identité et coordonnées bancaires :** votre DNI, votre carné de extranjería, votre RUC, vos numéros de passeport et de permis de conduire (brevete), votre code de retraite (CUSPP), et votre compte bancaire ou CCI.
- **Qui vous êtes :** votre genre, votre nationalité, votre ethnie, votre religion, vos opinions politiques, votre appartenance syndicale et votre orientation sexuelle.
- **Votre santé et votre famille :** un handicap ou votre carte du CONADIS, votre groupe sanguin, une grossesse, vos date et lieu de naissance, votre âge, votre situation familiale (estado civil) et vos enfants.
- **Votre situation :** votre régime de retraite (AFP ou ONP), les rapports de crédit, les antécédents policiers et judiciaires, et le service militaire.

Ici, la loi péruvienne est de votre côté. La [Ley 26772](https://faolex.fao.org/docs/pdf/per201903.pdf) dit qu’une offre d’emploi ne peut pas contenir d’exigences discriminatoires fondées sur la race, le sexe, la religion, l’opinion, l’origine, la condition économique, la politique, la situation familiale ou l’âge, entre autres motifs. [El Peruano](https://elperuano.pe/noticia/310203-buscas-empleo-conoce-que-preguntas-pueden-vulnerar-tus-derechos-en-una-entrevista-laboral) rapporte le conseil de l’inspection du travail : en entretien, on ne devrait pas vous interroger sur vos enfants, votre situation familiale, votre origine, votre religion, votre âge ou un handicap. Et la [Ley 29733](https://faolex.fao.org/docs/pdf/per170923.pdf) compte vos revenus parmi les données sensibles, avec votre santé, votre origine et vos croyances. Le reste de la liste est une règle propre à Alex.

Quand un formulaire pose l’une de ces questions, Alex laisse le champ vide et l’ajoute à la liste **« Remplissez ces champs vous-même avant d’envoyer »**, avec l’intitulé du formulaire lui-même. Vous saisissez ces réponses vous-même, dans la fenêtre du navigateur.

Nous avons conçu Alex pour ne jamais conserver de numéros de pièces officielles, de données de paiement ni de dates de naissance. Les huit chiffres d’un DNI ressemblent à beaucoup d’autres numéros ; Alex le reconnaît donc à son nom : « DNI 45678912 » n’est jamais conservé, tandis que les mêmes chiffres seuls ressemblent à n’importe quel autre numéro. Le RUC d’une personne, qui contient le DNI, est reconnu sans son nom, grâce à son chiffre de contrôle.

Les informations qu’Alex conserve restent sur votre ordinateur, dans une base de données chiffrée quand votre système le permet. Les modèles d’IA voient des marqueurs à la place de vos coordonnées et de votre adresse. La [page Confidentialité dès la conception](/privacy-by-design) explique ce fonctionnement.

## Alex n’envoie toujours jamais votre candidature

**Alex n’envoie jamais une candidature.** Alex s’arrête avant le bouton final (comme « Postular » ou « Enviar »), vous montre ce qui a été rempli et liste ce qu’il vous reste à faire. Vous cliquez sur le bouton d’envoi au moment choisi. L’agent de navigation est lui aussi facultatif : vous pouvez postuler à la main avec les documents qu’Alex rédige.

## Pas encore relu par une personne au Pérou

Nous avons conçu la prise en charge du Pérou à partir de sources publiques, comme les lois ci-dessus et la liste des types de documents de l’administration fiscale. Chacune figure dans le code d’Alex avec la date à laquelle nous l’avons lue. Nous n’avons trouvé aucun texte officiel sur le chiffre de contrôle du RUC ; Alex utilise donc la règle d’une bibliothèque open source très répandue. Aucune personne vivant au Pérou et remplissant ces formulaires n’a encore relu les intitulés.

C’est pourquoi Vos informations affichent une note quand le Pérou est votre pays de résidence, avec un lien **Signaler un problème**. Il ouvre votre propre messagerie avec un message à notre intention ; Alex n’envoie rien. Un e-mail d’une ligne avec l’intitulé du champ nous aide déjà.

## La suite

Alex fonctionne désormais aussi pour les candidatures dans ces pays : [Espagne](/blog/alex-in-spain), [Mexique](/blog/alex-in-mexico), [Argentine](/blog/alex-in-argentina), [Chili](/blog/alex-in-chile) et [Colombie](/blog/alex-in-colombia), tous dans la même version, et c’était déjà le cas en [Guinée équatoriale](/blog/alex-in-equatorial-guinea). Depuis la version 2.2.0, Alex fonctionne aussi au Salvador, au Honduras, au Nicaragua, au Panama, au Paraguay et au Venezuela.

## En bref

Alex remplit désormais les formulaires de candidature péruviens avec votre nom, votre e-mail, votre numéro de portable, la rémunération souhaitée et votre adresse avec son distrito et son departamento. La provincia et votre dernière rémunération vous sont demandées. Le DNI, le RUC, les informations de retraite et les autres réponses personnelles restent entre vos mains, et Alex ne clique jamais sur le bouton d’envoi.

[Téléchargez Alex](/download) pour votre prochaine candidature au Pérou, et découvrez sur la [page Confidentialité dès la conception](/privacy-by-design) comment Alex garde vos informations sur votre ordinateur.
