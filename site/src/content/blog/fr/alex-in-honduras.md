---
title: Alex remplit désormais les candidatures au Honduras
description: Alex remplit les formulaires honduriens en espagnol ou en anglais, avec colonia, municipio et departamento. DNI, RTN et autres données restent à vous.
date: 2026-12-25
author: Quanhex
tags:
  - confidentialité
  - CV
translationKey: alex-in-honduras
translatedFrom:
  language: en
  hash: 39d2394db70de544
draft: false
---

Alex savait déjà rédiger votre CV et votre lettre de motivation en espagnol, mais la solicitud de empleo hondurienne, le formulaire de candidature, restait à votre charge. Là-bas, les employeurs demandent votre DNI et votre RTN, une adresse avec sa colonia, son municipio et son departamento, et parfois vos antecedentes (antécédents).

Cette version change cela. Alex remplit ce à quoi vos informations répondent et vous laisse le reste, volontairement. Voici ce qui fonctionne, ce qu’Alex vous laisse et pourquoi, et comment vous pouvez nous aider.

## Ce qui fonctionne pour les candidatures au Honduras

**Vos informations, avec le Honduras comme pays de résidence.** Dans les Paramètres, ou lors de la première configuration, vous pouvez choisir le Honduras comme pays de résidence. Alex demande alors votre adresse telle qu’on l’écrit là-bas : rue, colonia ou barrio, ville, departamento et code postal.

**Alex reconnaît une offre située au Honduras.** Alex déduit le pays d’une offre du lieu indiqué, comme « Tegucigalpa », « San Pedro Sula » ou « La Ceiba », et des sites dont l’adresse se termine par `.hn`. Certains noms sont partagés : « Colón », « Cortés » et « La Paz » seuls sont des lieux dans plusieurs pays, et « HN » est aussi l’abréviation de Hanoï. Dans ces cas, Alex regarde le reste du lieu, et ne devine pas quand rien d’autre n’aide.

**Colonia, municipio et departamento, chacun à sa place.** « Colonia » ou « Barrio » reçoit votre colonia (le quartier), « Municipio » votre ville et « Departamento » votre departamento. En Argentine ou au Chili, « Departamento » peut désigner un appartement ; Alex lit donc le mot selon le pays de l’offre.

**Ce qu’Alex demande au lieu de deviner.** Vos informations ne conservent ni aldea ni caserío (village ou hameau) ; Alex vous pose donc la question quand un formulaire a un champ pour cela. Et si une liste de municipios n’affiche que « Distrito Central » pour Tegucigalpa, vous le choisissez vous-même.

**La rémunération souhaitée, pas celle que vous aviez.** « Aspiración salarial » reçoit la rémunération souhaitée, tirée de Vos informations. Un champ sur votre rémunération actuelle ou votre « último salario » vous est toujours demandé.

**Ce qu’Alex remplit d’autre.** Quand vous choisissez « Remplir pour moi », Alex remplit vos prénoms, vos noms de famille, votre e-mail et votre numéro de portable. Si un formulaire demande séparément votre premier et votre second nom de famille, Alex vous pose la question au lieu de deviner où les séparer. À côté de chaque réponse, la vérification indique sa provenance.

**Votre CV.** Les CV exportés pour une offre au Honduras utilisent [le format US Letter](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), sauf si vous avez choisi un format de papier dans les Paramètres. En 2014, une personne spécialiste de l’orientation professionnelle a dit à El Heraldo que [la photo n’est le plus souvent pas nécessaire](https://www.elheraldo.hn/utilidad/curriculos-fuera-del-quirofano-GJEH628790), et nous n’avons trouvé aucune source fiable sur la date de naissance. Alex laisse donc les deux de côté.

## Ce qu’Alex vous laisse, et pourquoi

- **Numéros d’identité et coordonnées bancaires :** votre DNI, votre RTN, vos numéros IHSS et RAP, une carte de séjour, vos numéros de passeport et de permis de conduire, et votre compte bancaire.
- **Qui vous êtes :** votre genre, votre nationalité, votre pueblo (peuple) ou votre ethnie, votre religion, vos opinions politiques, votre appartenance syndicale et votre orientation sexuelle.
- **Votre santé et votre famille :** un handicap, votre santé, une grossesse, vos date et lieu de naissance, votre âge, votre situation familiale (estado civil), le nom de votre conjoint ou conjointe et vos enfants.
- **Votre situation :** vos antecedentes penales y policiales (antécédents judiciaires et policiers), votre historique de crédit et le service militaire.

Pour une partie de cela, la loi hondurienne est de votre côté. La Constitution (article 60) rend punissable la discrimination fondée sur le sexe, la race ou la classe, et la loi sur l’égalité des chances pour les femmes (article 46) interdit l’inégalité de traitement selon le sexe ou l’âge dans l’emploi, ainsi que de demander un test de grossesse pour obtenir un emploi. Un [guide du Centro de Derechos de Mujeres](https://derechosdelamujer.org/wp-content/uploads/2016/02/Conozcamos-la-ley-de-igualdad-de-oportunidades-para-la-mujer.pdf) explique les deux dans un espagnol simple.

Le Honduras [n’a toutefois pas de loi générale sur la protection des données](https://www.gtai.de/de/trade/honduras/recht/zentralamerika-datenschutz-und-ki-1973282). L’essentiel de la liste est donc une règle propre à Alex, la même qu’Alex suit dans tous les pays.

On peut malgré tout vous poser ces questions. La Prensa rapporte que [des entreprises demandent le RTN des personnes qui postulent](https://www.laprensa.hn/honduras/rtn-honduras-requisitos-benficios-BWLP1440742), et l’université nationale [demande des copies du DNI et du RTN](https://sedp.unah.edu.hn/dmsdocument/18676-122-1-unah-campus-cortes-auxiliar-de-higiene-pdf). Ce que vous répondez est votre choix, et Alex ne le fait pas à votre place.

Quand un formulaire pose l’une de ces questions, Alex laisse le champ vide et l’ajoute à la liste **« Remplissez ces champs vous-même avant d’envoyer »**, avec l’intitulé du formulaire lui-même. Vous saisissez ces réponses vous-même, dans la fenêtre du navigateur.

Nous avons conçu Alex pour ne jamais conserver de numéros de pièces officielles, de données de paiement ni de dates de naissance. Le numéro de votre DNI [contient votre departamento, votre municipio et l’année de votre inscription au registre](https://www.tsc.gob.hn/web/leyes/LEY-RNP-CON-REFORMAS.pdf) ; il en dit donc plus sur vous qu’il n’y paraît. Alex reconnaît votre DNI et votre RTN à leur nom.

Les informations qu’Alex conserve restent sur votre ordinateur, dans une base de données chiffrée quand votre système le permet. Les modèles d’IA voient des marqueurs à la place de vos coordonnées et de votre adresse. La [page Confidentialité dès la conception](/privacy-by-design) explique ce fonctionnement.

## Alex n’envoie toujours jamais votre candidature

**Alex n’envoie jamais une candidature.** Alex s’arrête avant le bouton final (comme « Enviar solicitud »), vous montre ce qui a été rempli et liste ce qu’il vous reste à faire. Vous cliquez sur le bouton d’envoi au moment choisi. L’agent de navigation est lui aussi facultatif : vous pouvez postuler à la main avec les documents qu’Alex rédige.

## Pas encore relu par une personne au Honduras

Nous avons conçu la prise en charge du Honduras à partir de sources publiques, comme le Código del Trabajo et la loi du Registro Nacional de las Personas. Chacune figure dans le code d’Alex avec la date à laquelle nous l’avons lue. Nous n’avons trouvé aucune source sur la forme d’un numéro IHSS ou RAP, ni aucun formulaire de candidature d’une entreprise privée hondurienne pour comparer. Aucune personne vivant au Honduras et remplissant ces formulaires n’a encore relu les intitulés.

C’est pourquoi Vos informations affichent une note quand le Honduras est votre pays de résidence, avec un lien **Signaler un problème**. Il ouvre votre propre messagerie avec un message à notre intention ; Alex n’envoie rien. Un e-mail d’une ligne avec l’intitulé du champ nous aide déjà.

## La suite

Cette version ajoute aussi le [Salvador](/blog/alex-in-el-salvador), le [Nicaragua](/blog/alex-in-nicaragua), le [Panama](/blog/alex-in-panama), le [Paraguay](/blog/alex-in-paraguay) et le [Venezuela](/blog/alex-in-venezuela), chaque pays avec son propre article. Alex fonctionnait déjà pour les candidatures au [Guatemala](/blog/alex-in-guatemala), au [Costa Rica](/blog/alex-in-costa-rica), au [Mexique](/blog/alex-in-mexico), en [République dominicaine](/blog/alex-in-dominican-republic) et dans d’autres pays hispanophones.

## En bref

Alex remplit désormais les formulaires de candidature honduriens avec votre nom, votre e-mail, votre numéro de portable, la rémunération souhaitée et votre adresse avec sa colonia, son municipio et son departamento. Une aldea et votre dernière rémunération vous sont demandées. Le DNI, le RTN, le numéro IHSS, les antecedentes et les autres réponses personnelles restent entre vos mains, et Alex ne clique jamais sur le bouton d’envoi.

[Téléchargez Alex](/download) pour votre prochaine candidature au Honduras, et découvrez sur la [page Confidentialité dès la conception](/privacy-by-design) comment Alex garde vos informations sur votre ordinateur.
