---
title: Alex remplit désormais les candidatures en Argentine
description: Alex remplit les formulaires de candidature en Argentine, en espagnol ou en anglais. Vos DNI, CUIL et CBU restent entre vos mains.
date: 2026-12-24
author: Quanhex
tags:
  - confidentialité
  - CV
translationKey: alex-in-argentina
translatedFrom:
  language: en
  hash: c04cb2dcf4397823
draft: false
---

En Argentine, un formulaire de candidature demande beaucoup avant d’en venir à votre travail : votre DNI, votre CUIL, votre adresse découpée en étage et appartement, votre situation familiale (estado civil), parfois votre obra social. Alex savait déjà rédiger votre CV et votre lettre de motivation adaptés, mais ce formulaire restait à votre charge.

Cette version change cela. Alex remplit désormais les champs auxquels vos informations répondent et vous laisse le reste, volontairement. Voici ce qui fonctionne, ce qu’Alex vous laisse, ce qu’Alex ne sait pas encore reconnaître, et comment vous pouvez nous aider.

## Ce qui fonctionne pour les candidatures en Argentine

**Vos informations, avec l’Argentine comme pays de résidence.** Dans les Paramètres, ou lors de la première configuration, vous pouvez choisir l’Argentine comme pays de résidence. Vos informations demandent alors la rue et le numéro, l’appartement, la ville, la province et le code postal. Le code postal peut être l’ancien, à quatre chiffres (« 1425 »), ou le code complet à huit caractères (« C1425ABC »).

**Alex reconnaît une offre située en Argentine.** Quand vous ajoutez une offre, Alex en déduit le pays à partir du lieu indiqué, comme Buenos Aires, CABA, Rosario ou Mendoza. Certains noms existent dans plus d’un pays : « Córdoba » se trouve aussi en Espagne et « Santa Fe » au Nouveau-Mexique. Seuls, ils n’indiquent aucun pays, mais « Córdoba, Argentina » et « Rosario, Santa Fe » le font.

**Formulaires en espagnol.** « Nombre » reçoit votre prénom et « Apellido » votre nom de famille. « Correo electrónico », « Celular », « Localidad », « Provincia » et « Código postal » se remplissent aussi. « Calle y número » reçoit la rue avec son numéro, comme « Avenida San Martín 230 ».

**« Departamento », c’est votre appartement.** En Colombie ou au Pérou, un « Departamento » est une région. Sur un formulaire pour une offre en Argentine, Alex lit « Departamento » ou « Depto. » comme votre appartement, et le remplit tel que vous l’avez écrit dans Vos informations, étage compris. « Piso » (l’étage) seul vous est demandé. Dans certaines provinces, un departamento est aussi un district : contrôlez donc ce champ lors de la vérification.

**La rémunération souhaitée, jamais celle que vous avez.** « Remuneración pretendida » et « Sueldo pretendido » reçoivent la rémunération souhaitée, tirée de Vos informations. « Remuneración actual » et « Última remuneración » vous sont demandées, car Alex ne conserve pas ce que vous gagnez actuellement.

**Numéros de téléphone.** Dans un champ de téléphone pour une offre en Argentine, un numéro comme « 11 4321-5678 », « 011 15 4321-5678 » ou « +54 9 11 4321 5678 » est pris pour un téléphone. À côté de chaque réponse, la vérification indique sa provenance.

**Votre CV.** Les CV pour une offre en Argentine utilisent le format A4, sauf si vous avez choisi un autre format dans les Paramètres. Le [guide du CV de l’Universidad Nacional de Cuyo](https://www.uncuyo.edu.ar/portalempleo/upload/como-hacer-un-cv.pdf) présente la photo comme facultative et cite la date de naissance parmi les données personnelles. Alex n’ajoute ni l’une ni l’autre, et la vérification vous rappelle de les ajouter vous-même si l’employeur les attend.

## Ce qu’Alex vous laisse, et pourquoi

Alex ne répond pas à ces questions à votre place :

- **Numéros d’identité :** votre DNI, votre CUIL ou CUIT, et vos numéros de passeport et de permis de conduire. Alex ne remplit pas non plus « Domicilio según DNI ».
- **Coordonnées bancaires :** votre CBU ou CVU, un alias bancaire et les numéros de compte.
- **Qui vous êtes :** votre genre, votre nationalité, votre titre de séjour, votre ethnie ou pueblo originario (peuple autochtone), votre religion, votre parti politique, votre appartenance syndicale et votre orientation sexuelle.
- **Famille :** votre situation familiale (estado civil), vos enfants et les noms de vos parents.
- **Santé et naissance :** un handicap, votre santé, votre obra social, vos date et lieu de naissance, votre âge et la photo que demandent certains formulaires.
- **Votre passé et d’autres personnes :** le casier judiciaire, le service militaire et vos contacts d’urgence.

La [loi sur le contrat de travail](https://servicios.infoleg.gob.ar/infolegInternet/anexos/25000-29999/25552/texact.htm) de l’Argentine interdit la discrimination fondée sur le sexe, la race, la nationalité, la religion, la politique, le syndicat ou l’âge (article 17). Elle interdit aussi aux employeurs de vous interroger sur vos opinions politiques, religieuses, syndicales ou culturelles ou sur votre préférence sexuelle, y compris à l’embauche (article 73). La [loi sur les données personnelles](https://servicios.infoleg.gob.ar/infolegInternet/anexos/60000-64999/64790/texact.htm) dit que nul ne peut être obligé de fournir des données sensibles, comme la santé ou l’appartenance syndicale (articles 2 et 7). Le reste de la liste, obra social comprise, est une règle propre à Alex. Ceci n’est pas un avis juridique.

Quand un formulaire pose l’une de ces questions, Alex laisse le champ vide et l’ajoute à la liste **« Remplissez ces champs vous-même avant d’envoyer »**, avec l’intitulé du formulaire lui-même. Vous saisissez ces réponses vous-même, dans la fenêtre du navigateur. « Altura » figure aussi dans cette liste : à côté de « Calle », c’est le numéro de la rue, mais le mot désigne aussi votre taille, donc Alex ne devine pas.

Les informations qu’Alex conserve restent sur votre ordinateur, dans une base de données chiffrée quand votre système le permet, et les modèles d’IA voient des marqueurs à la place de vos coordonnées et de votre adresse. La [page Confidentialité dès la conception](/privacy-by-design) explique ce fonctionnement.

## Ce qu’Alex sait et ne sait pas reconnaître

Un CUIL et un CBU ont des chiffres de contrôle : Alex les reconnaît donc dans le texte que vous saisissez, même sans aucun nom à côté, et refuse de les conserver. Un DNI n’en a pas. Sept ou huit chiffres peuvent être n’importe quoi ; Alex ne refuse donc un DNI que juste après son nom, comme dans « DNI 30.123.456 ». Un alias bancaire n’est fait que de mots ; Alex ne le reconnaît donc qu’à un intitulé comme « Alias bancario ». Si vous saisissez l’une de ces informations dans Alex, nommez-la, ou mieux, ne l’écrivez pas.

## Alex n’envoie toujours jamais votre candidature

**Alex n’envoie jamais une candidature.** Alex s’arrête avant le bouton final (comme « Enviar postulación »), vous montre ce qui a été rempli et liste ce qu’il vous reste à remplir vous-même. Vous cliquez sur le bouton au moment choisi. L’agent de navigation reste par ailleurs facultatif : si vous préférez remplir les formulaires à la main, Alex rédige toujours votre CV et votre lettre de motivation adaptés à l’offre.

## Pas encore relu par une personne en Argentine

La prise en charge de l’Argentine par Alex repose sur les lois du pays, sur des références publiques concernant ses numéros d’identité et de téléphone, et sur le guide du CV d’une université. Chaque source figure dans le code d’Alex avec la date à laquelle nous l’avons lue. Aucune personne vivant en Argentine n’a encore relu les intitulés, et plusieurs d’entre eux viennent d’une connaissance générale des formulaires argentins et non d’une source.

C’est pourquoi Vos informations affichent une note quand l’Argentine est votre pays de résidence, avec un lien **Signaler un problème** à côté. Le lien ouvre votre propre messagerie avec un message à notre intention ; Alex n’envoie rien. Si quelque chose vous semble faux sur vos formulaires, un e-mail d’une ligne avec l’intitulé du champ nous aide déjà.

## La suite

Alex fonctionne désormais aussi pour les candidatures dans ces pays : [Espagne](/blog/alex-in-spain), [Mexique](/blog/alex-in-mexico), [Chili](/blog/alex-in-chile), [Colombie](/blog/alex-in-colombia) et [Pérou](/blog/alex-in-peru), tous dans la même version, et c’était déjà le cas en [Guinée équatoriale](/blog/alex-in-equatorial-guinea). Depuis la version 2.2.0, Alex fonctionne aussi au Salvador, au Honduras, au Nicaragua, au Panama, au Paraguay et au Venezuela.

## En bref

Alex remplit désormais les formulaires de candidature en Argentine avec votre nom, votre e-mail, votre téléphone, votre adresse et la rémunération souhaitée. Le DNI, le CUIL, le CBU, l’obra social, la situation familiale, la date de naissance et les autres questions personnelles restent entre vos mains, et Alex ne clique jamais sur le bouton d’envoi.

[Téléchargez Alex](/download) pour votre prochaine candidature en Argentine.
