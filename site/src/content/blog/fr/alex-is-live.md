---
title: 'Alex est disponible : gratuit, open source et privé'
description: Alex, une app de bureau gratuite qui adapte CV et lettre de motivation avec l’IA, sort sur Windows, macOS et Linux. Ce qu’Alex fait et comment c’est conçu.
date: 2026-12-14
author: Quanhex
tags:
  - confidentialité
  - CV
translationKey: alex-is-live
translatedFrom:
  language: en
  hash: 5b2c458f09ddafcf
draft: false
---

Postuler, c’est beaucoup de saisie répétée. Chaque offre veut un CV un peu différent, une lettre de motivation écrite pour cette entreprise, et un formulaire qui vous demande votre adresse pour la dixième fois de la semaine. Les outils d’IA peuvent aider, mais la plupart exigent un compte, un abonnement mensuel et une copie de tout votre parcours professionnel sur leurs serveurs.

Alex est notre réponse. C’est une app de bureau pour Windows, macOS et Linux qui adapte votre CV et votre lettre de motivation à chaque offre avec l’IA, et qui peut remplir le formulaire de candidature pour vous dans un vrai navigateur, en s’arrêtant avant tout envoi. Dès aujourd’hui, tout le monde peut télécharger Alex. Cet article explique ce que fait Alex, pourquoi Alex ne coûte rien, comment vos informations restent sur votre ordinateur, et avec quoi Alex est construit.

## Ce que fait Alex

- **Lit l’offre.** Collez un lien ou le texte d’une offre, et Alex en extrait l’intitulé, l’entreprise et ce que demande le poste.
- **Vérifie d’abord l’adéquation.** Avant d’écrire quoi que ce soit, Alex compare les exigences indiquées dans l’offre avec votre CV. S’il manque une exigence indispensable, comme un permis ou un diplôme, Alex vous le dit et vous laisse choisir un autre CV ou arrêter.
- **Adapte votre CV et écrit une lettre de motivation.** Alex reformule, réorganise et met en avant ce qui figure déjà dans votre CV. Alex n’invente jamais d’employeurs, d’intitulés de poste, de dates, de diplômes, de compétences ni de chiffres : des vérifications dans le code s’assurent que les noms et les chiffres écrits viennent de votre CV ou de l’offre, et renvoient le travail sinon.
- **Vous laisse tout relire.** Vous pouvez modifier chaque partie, demander une réécriture avec un souhait (« plus court », « davantage sur le leadership ») et valider. Alex enregistre ensuite les documents en fichiers PDF et Word.
- **Remplit la candidature, si vous le souhaitez.** Avec « Remplir pour moi », Alex ouvre le formulaire de candidature dans un navigateur et remplit ce pour quoi il existe une réponse claire. Alex ne clique jamais sur Envoyer : vous vérifiez chaque valeur et envoyez la candidature vous-même. Si vous préférez postuler à la main, tout le reste fonctionne sans cette partie.
- **Garde le fil.** Une file d’attente traite les offres que vous ajoutez, une à la fois, et « Historique » affiche chaque candidature avec son statut et son coût.

Alex fonctionne en 18 langues, dont l’arabe et l’ourdou, qui s’écrivent de droite à gauche, avec un mode clair et un mode sombre, et prend en charge les lecteurs d’écran et l’utilisation au clavier seul.

## Pourquoi c’est gratuit

Pas d’abonnement, pas de compte, pas de connexion. Vous téléchargez Alex et c’est parti. Le travail d’IA s’exécute à l’un de deux endroits, et c’est vous qui choisissez :

- **Sur votre propre ordinateur**, avec un programme gratuit comme [Ollama](https://ollama.com/download) ou [LM Studio](https://lmstudio.ai). Aucun coût à l’utilisation. Notre prochain article explique comment un PC de jeu peut faire ce travail.
- **Via OpenRouter**, avec votre propre clé. [OpenRouter](https://openrouter.ai) propose des modèles gratuits avec une [limite quotidienne](https://openrouter.ai/docs/api/reference/limits), et Alex choisit des modèles gratuits sauf si vous en choisissez d’autres. Si vous choisissez plutôt un modèle payant, Alex affiche son coût estimé d’après les prix actuels d’OpenRouter au moment où vous le choisissez.

Alex est open source sous [licence AGPL-3.0](https://github.com/carlosmorales125/GetHiredWithAlex/blob/main/LICENSE), et son code est [sur GitHub](https://github.com/carlosmorales125/GetHiredWithAlex). Si Alex vous aide et que vous voulez donner quelque chose en retour, vous pourrez bientôt soutenir Alex avec un pourboire sur la [page de soutien](/support). Un pourboire ne sera jamais obligatoire et ne débloque rien.

## Comment Alex protège vos informations

Vos CV, vos informations et vos candidatures restent sur votre ordinateur, dans une base de données qu’Alex chiffre avec une clé conservée dans le trousseau de votre système (sous Linux, il faut un trousseau de clés ; sans trousseau, Alex vous indique que ses données ne sont pas chiffrées). Aucun serveur d’Alex ne détient vos données.

Quand Alex demande à un modèle d’IA d’écrire, le modèle reçoit ce dont la tâche a besoin : votre CV et l’offre d’emploi. Vos coordonnées, votre adresse et vos réponses sur l’égalité des chances enregistrées dans « Vos informations » sont remplacées par des marqueurs avant tout envoi, et Alex remet les vraies valeurs sur votre ordinateur. Les coordonnées présentes dans le texte d’un CV sont repérées par des règles, qui peuvent en manquer certaines ; mieux vaut donc vérifier votre CV avant de commencer.

Certaines choses ne sont jamais enregistrées par Alex : les numéros d’identité officiels, votre date de naissance, les données de paiement et les mots de passe. Quand un formulaire en demande un, Alex laisse le champ vide et l’ajoute à une liste pour que vous le remplissiez vous-même.

Alex n’a ni télémétrie ni suivi. Alex se connecte uniquement au service d’IA que vous avez choisi, aux sites d’emploi que vous ouvrez, à la recherche de mises à jour sur GitHub, à un téléchargement unique de navigateur si vous l’acceptez et, seulement si vous vous inscrivez, à notre liste de diffusion. La [page Confidentialité dès la conception](/privacy-by-design) explique chaque connexion en termes simples.

## Avec quoi Alex est construit

Pour les curieux de technique, voici ce qu’il y a dans Alex :

- **[Electron](https://www.electronjs.org)**, **React** et **TypeScript** pour l’app de bureau, afin qu’un seul code tourne sur Windows, macOS et Linux.
- **[LangGraph.js](https://langchain-ai.github.io/langgraphjs/)** pour le travail d’IA. Chaque offre est traitée comme un graphe explicite d’étapes, enregistré sur le disque après chacune, pour qu’Alex puisse s’interrompre afin de vous demander quelque chose et reprendre plus tard, même après un redémarrage.
- **SQLite**, chiffré, pour vos données et pour ces étapes enregistrées.
- **[Playwright MCP](https://github.com/microsoft/playwright-mcp)** pour remplir des formulaires dans un vrai navigateur, derrière une vérification dans le code qui bloque tout clic susceptible d’envoyer une candidature.
- **OpenRouter, Ollama et LM Studio** comme fournisseurs d’IA interchangeables : chaque fonction marche avec n’importe lequel d’entre eux, ou un mélange.
- **Astro** pour ce site, lui aussi en 18 langues, servi par Cloudflare Pages. Les mises à jour sont téléchargées depuis GitHub Releases.

Les règles qui comptent pour votre vie privée et pour la véracité de vos documents vivent dans le code, pas dans les prompts : ce qui peut être envoyé à un modèle, ce qui peut être saisi dans un formulaire et ce qui compte comme un fait.

## Une première version

C’est la première version publique d’Alex, et il est honnête de dire ce qui reste à peaufiner :

- Les installateurs ne sont pas encore signés, donc Windows et macOS affichent un avertissement à la première ouverture d’Alex. La [page de téléchargement](/download) explique comment passer outre.
- Le remplissage des formulaires est d’abord conçu pour les candidatures aux États-Unis. D’autres pays arrivent un par un, chacun avec son propre article sur ce blog.
- Les petits modèles d’IA font plus d’erreurs que les grands. Les vérifications d’Alex en repèrent beaucoup et renvoient le travail, mais relisez chaque document avant de l’envoyer.

Si quelque chose ne fonctionne pas comme prévu, dites-le-nous via la [page de soutien](/support).

## Essayez

Alex vous aide à postuler ; Alex ne peut pas vous promettre un emploi. Ce qu’Alex peut faire, c’est vous épargner la saisie répétée, pour que vous consacriez votre temps aux candidatures qui comptent. [Téléchargez Alex](/download) pour Windows, macOS ou Linux, et découvrez comment Alex garde vos informations sur votre ordinateur sur la [page Confidentialité dès la conception](/privacy-by-design).
