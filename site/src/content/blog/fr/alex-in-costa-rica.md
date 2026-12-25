---
title: Alex remplit désormais les candidatures au Costa Rica
description: 'Alex remplit les formulaires costariciens : provincia, cantón, distrito et otras señas. Cédula, DIMEX et autres données personnelles restent à vous.'
date: 2026-12-25
author: Quanhex
tags:
  - confidentialité
  - CV
translationKey: alex-in-costa-rica
translatedFrom:
  language: en
  hash: b608df241b8362b3
draft: false
---

Alex savait déjà rédiger votre CV et votre lettre de motivation en espagnol, mais l’oferta de servicios costaricienne, le formulaire de candidature, restait à votre charge. Ces formulaires demandent votre cédula ou votre DIMEX, une adresse avec provincia, cantón et distrito et des « otras señas » (autres indications), et souvent votre hoja de delincuencia (l’extrait de casier judiciaire).

Cette version change cela. Alex remplit ce à quoi vos informations répondent et vous laisse le reste, volontairement. Voici ce qui fonctionne, ce qu’Alex vous laisse et pourquoi, et comment vous pouvez nous aider.

## Ce qui fonctionne pour les candidatures au Costa Rica

**Vos informations, avec le Costa Rica comme pays de résidence.** Dans les Paramètres, ou lors de la première configuration, vous pouvez choisir le Costa Rica comme pays de résidence. Alex vous prévient alors quand un numéro de téléphone ne ressemble pas à un numéro costaricien, et demande votre adresse avec son distrito, sa ville, sa provincia et son code postal. Mettez votre cantón là où Alex demande la ville.

**Alex reconnaît une offre située au Costa Rica.** Alex déduit le pays d’une offre du lieu indiqué, comme « Heredia », « Escazú, San José » ou « San José, Costa Rica », et des sites dont l’adresse se termine par `.cr`. « San José » seul pourrait être au Costa Rica, en Uruguay ou en Californie, et « Cartago » est aussi une ville de Colombie ; dans ces cas, Alex ne devine donc pas.

**Provincia, cantón et distrito, jamais confondus.** Chaque champ reçoit sa propre partie de votre adresse. Si vous n’avez pas enregistré votre distrito, Alex vous le demande, et ne le déduit jamais de votre rue.

**Des indications comptent comme une adresse.** Beaucoup d’adresses costariciennes disent comment s’y rendre : « De la iglesia, 200 m norte » (de l’église, 200 m au nord). Enregistrez la vôtre comme vous l’écririez, dans la ligne de la rue. « Dirección exacta » et « Otras señas » reçoivent toutes deux cette ligne.

**La rémunération souhaitée, pas celle que vous aviez.** « Pretensión salarial » reçoit la rémunération souhaitée, tirée de Vos informations. Un champ sur votre rémunération actuelle ou précédente vous est toujours demandé.

**Ce qu’Alex remplit d’autre.** Quand vous choisissez « Remplir pour moi », Alex remplit votre prénom, vos noms de famille, votre e-mail et votre téléphone. Si un formulaire demande « Primer apellido » et « Segundo apellido » séparément, Alex vous pose la question au lieu de deviner où les séparer. À côté de chaque réponse, la vérification indique sa provenance.

**Votre CV.** Les CV exportés pour une offre au Costa Rica utilisent [le format US Letter](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), sauf si vous avez choisi un format de papier dans les Paramètres. [Selon les conseils de La Nación aux personnes en recherche d’emploi](https://www.nacion.com/el-pais/busca-empleo-asi-se-prepara-una-entrevista/EUPMXE2UVNBE7HK3GXFRQOTZF4/story/), la photo, la situation familiale, les enfants et l’adresse du domicile ne sont pas nécessaires. Alex laisse de côté la photo et la date de naissance, et la vérification n’ajoute pas de note.

## Ce qu’Alex vous laisse, et pourquoi

- **Numéros d’identité et coordonnées bancaires :** votre cédula de identidad, votre DIMEX ou NITE, votre numéro d’assuré à la Caja, vos numéros de passeport et de permis de conduire, et votre compte bancaire ou IBAN.
- **Qui vous êtes :** votre genre, votre nationalité, votre situation migratoire, votre ethnie, votre religion, vos opinions politiques, votre appartenance syndicale et votre orientation sexuelle.
- **Votre santé et votre famille :** un handicap ou l’aide dont vous avez besoin au titre de la Ley 7600, votre groupe sanguin, une grossesse, vos date et lieu de naissance, votre âge, votre situation familiale (estado civil) et vos enfants.
- **Votre situation :** votre hoja de delincuencia et votre logement.

Ici, la loi costaricienne est de votre côté. Le [Código de Trabajo](https://www.mtss.go.cr/elministerio/marco-legal/documentos/Codigo_Trabajo_RPL.pdf) interdit la discrimination au travail fondée sur l’âge, l’ethnie, le sexe, la religion, la race, l’orientation sexuelle, la situation matrimoniale, l’opinion politique, l’origine, la santé, le handicap, l’appartenance syndicale ou la situation économique, entre autres motifs (article 404), et dit que toutes les personnes ont les mêmes chances d’obtenir un emploi (article 408). La [Ley 8968](https://www.micitt.go.cr/sites/default/files/marco_juridico_legal/08.%20Ley%20n.%C2%B0%208968%20Ley%20de%20Protecci%C3%B3n%20de%20la%20Persona%20frente%20al%20tratamiento%20de%20sus%20datos%20personales..pdf) dit que personne n’est obligé de fournir des données sensibles, comme son origine, ses croyances ou ses opinions politiques.

La hoja de delincuencia est un cas à part : [la plupart des employeurs la demandent](https://qcostarica.com/costa-rica-proposes-eliminating-criminal-record-after-sentence-served), selon un article de presse. La remettre ou non, et quand, est votre décision ; Alex vous laisse donc aussi ce champ.

Quand un formulaire pose l’une de ces questions, Alex laisse le champ vide et l’ajoute à la liste **« Remplissez ces champs vous-même avant d’envoyer »**, avec l’intitulé du formulaire lui-même. Vous saisissez ces réponses vous-même, dans la fenêtre du navigateur.

Nous avons conçu Alex pour ne jamais conserver de numéros de pièces officielles, de données de paiement ni de dates de naissance. Une cédula a [neuf chiffres et aucun chiffre de contrôle](https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/Costa-Rica-TIN.pdf) ; elle ressemble donc à beaucoup de numéros de téléphone et de commande. Alex la reconnaît à son nom : « Cédula 1-1234-5678 » n’est jamais conservé, tandis que les mêmes chiffres seuls ressemblent à n’importe quel autre numéro. Si votre CV montre votre cédula sans aucun mot à côté, retirez-la avant d’importer le fichier. Un IBAN est reconnu sans son nom, grâce à ses chiffres de contrôle.

Les informations qu’Alex conserve restent sur votre ordinateur, dans une base de données chiffrée quand votre système le permet. Les modèles d’IA voient des marqueurs à la place de vos coordonnées et de votre adresse. La [page Confidentialité dès la conception](/privacy-by-design) explique ce fonctionnement.

## Alex n’envoie toujours jamais votre candidature

**Alex n’envoie jamais une candidature.** Alex s’arrête avant le bouton final (comme « Enviar » ou « Aplicar »), vous montre ce qui a été rempli et liste ce qu’il vous reste à faire. Vous cliquez sur le bouton d’envoi au moment choisi. L’agent de navigation est lui aussi facultatif : vous pouvez postuler à la main avec les documents qu’Alex rédige.

## Pas encore relu par une personne au Costa Rica

Nous avons conçu la prise en charge du Costa Rica à partir de sources publiques, comme les lois ci-dessus, la liste des numéros d’identité de l’administration fiscale et les formulaires de candidature d’organismes publics. Chacune figure dans le code d’Alex avec la date à laquelle nous l’avons lue. Nous n’avons trouvé aucune source sur la forme du numéro d’assuré de la Caja. Aucune personne vivant au Costa Rica et remplissant ces formulaires n’a encore relu les intitulés.

C’est pourquoi Vos informations affichent une note quand le Costa Rica est votre pays de résidence, avec un lien **Signaler un problème**. Il ouvre votre propre messagerie avec un message à notre intention ; Alex n’envoie rien. Un e-mail d’une ligne avec l’intitulé du champ nous aide déjà.

## La suite

Cette version ajoute aussi l’[Équateur](/blog/alex-in-ecuador), l’[Uruguay](/blog/alex-in-uruguay), le [Guatemala](/blog/alex-in-guatemala), la [Bolivie](/blog/alex-in-bolivia) et la [République dominicaine](/blog/alex-in-dominican-republic), chaque pays avec son propre article. Alex fonctionnait déjà pour les candidatures dans ces pays : [Espagne](/blog/alex-in-spain), [Mexique](/blog/alex-in-mexico), [Argentine](/blog/alex-in-argentina), [Chili](/blog/alex-in-chile), [Colombie](/blog/alex-in-colombia) et [Pérou](/blog/alex-in-peru). Depuis la version 2.2.0, Alex fonctionne aussi au Salvador, au Honduras, au Nicaragua, au Panama, au Paraguay et au Venezuela.

## En bref

Alex remplit désormais les formulaires de candidature costariciens avec votre nom, votre e-mail, votre téléphone, la rémunération souhaitée et votre adresse avec sa provincia, son cantón, son distrito et ses otras señas. Votre dernière rémunération vous est demandée. La cédula, le DIMEX, la hoja de delincuencia et les autres réponses personnelles restent entre vos mains, et Alex ne clique jamais sur le bouton d’envoi.

[Téléchargez Alex](/download) pour votre prochaine candidature au Costa Rica, et découvrez sur la [page Confidentialité dès la conception](/privacy-by-design) comment Alex garde vos informations sur votre ordinateur.
