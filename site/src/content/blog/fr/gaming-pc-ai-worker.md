---
title: Votre PC de jeu, une IA gratuite au service d’Alex
description: Ollama et LM Studio font tourner des modèles d’IA gratuitement sur votre ordinateur. Les installer sur un PC de jeu pour Alex, sur place ou en réseau.
date: 2026-12-15
author: Quanhex
tags:
  - confidentialité
translationKey: gaming-pc-ai-worker
translatedFrom:
  language: en
  hash: d27174a2ebfa8dd5
draft: false
---

Alex a besoin d’un modèle d’IA pour adapter votre CV et écrire vos lettres de motivation. Vous pouvez utiliser les modèles gratuits d’OpenRouter, avec une limite quotidienne, ou faire tourner les modèles vous-même. Si vous avez un PC de jeu, vous possédez déjà l’essentiel : une carte graphique conçue pour faire un très grand nombre de calculs à la fois, exactement ce dont les modèles d’IA ont besoin.

Deux programmes gratuits, Ollama et LM Studio, transforment ce PC en serveur de modèles. Alex fonctionne avec l’un comme avec l’autre. Aucun coût à l’utilisation, aucune limite quotidienne, et quand Alex tourne sur le même ordinateur, rien de ce que vous écrivez n’en sort. Cet article vous guide dans l’installation, d’abord avec Alex sur le PC de jeu lui-même, puis avec Alex sur votre ordinateur portable et le PC de jeu qui fait le travail d’IA depuis l’autre bout de la pièce.

## Pourquoi un PC de jeu convient bien

Les modèles d’IA sont de gros fichiers remplis de nombres. Pour écrire une phrase, un modèle parcourt ces nombres encore et encore, et c’est dans la mémoire propre de la carte graphique qu’il le fait le plus vite. Un modèle qui tient dans la mémoire de votre carte graphique tourne vite ; un modèle qui n’y tient pas déborde dans la mémoire principale de votre ordinateur et ralentit beaucoup.

C’est le compromis à garder en tête : les modèles plus grands écrivent généralement mieux mais tournent plus lentement, et ils demandent plus de mémoire. Les deux programmes affichent la taille de téléchargement de chaque modèle, et Alex suggère des modèles adaptés à votre ordinateur. Les petits modèles sont un bon point de départ, mais ils font plus d’erreurs. Les vérifications d’Alex en repèrent beaucoup, comme un nom ou un chiffre absent de votre CV, et renvoient le travail ; un modèle plus puissant vous fait donc gagner du temps.

## Étape 1 : installer Ollama ou LM Studio

Un seul des deux suffit. Les deux sont gratuits.

- **[Ollama](https://ollama.com/download)** tourne en arrière-plan, sans fenêtre à lui. C’est le choix le plus simple si vous voulez juste qu’Alex fonctionne : Alex peut y télécharger des modèles pour vous.
- **[LM Studio](https://lmstudio.ai)** est une app avec une fenêtre, où vous pouvez parcourir des modèles, les essayer dans un chat et voir à quelle vitesse ils tournent. C’est un bon choix si vous aimez comparer les modèles vous-même.

Installez celui que vous préférez pour Windows, macOS ou Linux, et ouvrez-le une fois.

## Étape 2 : obtenir un modèle

**Avec Ollama,** laissez Alex s’en charger. Dans Alex, ouvrez les Paramètres, puis **Modèles sur votre ordinateur**, et choisissez **Utiliser des modèles sur mon ordinateur**. Alex trouve Ollama, liste sous **Télécharger un modèle** les modèles adaptés à votre ordinateur et affiche la taille de chaque téléchargement avant que quoi que ce soit ne commence. Choisissez-en un et attendez la fin du téléchargement.

**Avec LM Studio,** téléchargez un modèle depuis la recherche de LM Studio, puis chargez-le. Alex liste les modèles dont dispose LM Studio.

Dans les deux cas, utilisez **Tester** à côté d’un modèle dans Alex. Le test vérifie ce que le modèle sait faire, par exemple répondre exactement dans le format dont Alex a besoin, et Alex s’appuie sur le résultat pour décider quelles tâches confier au modèle.

## Étape 3 : laisser Alex l’utiliser

Si Alex est sur le PC de jeu, vous avez presque fini. Alex cherche Ollama et LM Studio à leurs adresses habituelles sur le même ordinateur et propose d’utiliser celui qui est lancé. Ouvrez ensuite **Modèles d’IA** dans les Paramètres : les modèles qui tournent sur place sont marqués « Sur votre ordinateur, gratuit et privé », et vous pouvez en choisir un pour chaque tâche, ou laisser Alex choisir.

LM Studio demande une étape de plus : son serveur local doit être lancé. Activez-le dans les paramètres développeur de LM Studio, comme l’explique le [guide du serveur de LM Studio](https://lmstudio.ai/docs/developer/core/server).

## Utiliser le PC de jeu depuis votre ordinateur portable

Vous préférez peut-être postuler depuis votre ordinateur portable, dans le canapé, pendant que le PC de jeu fait le gros du travail. Alex peut utiliser un serveur de modèles sur un autre ordinateur de votre réseau domestique.

1. **Autorisez le serveur à accepter les connexions de votre réseau.** Par défaut, les deux programmes ne répondent qu’à l’ordinateur sur lequel ils tournent. Dans LM Studio, activez **Serve on Local Network** dans les paramètres du serveur. Pour Ollama, réglez le paramètre `OLLAMA_HOST` sur `0.0.0.0`, comme l’explique la [FAQ d’Ollama](https://docs.ollama.com/faq) pour Windows, macOS et Linux, puis redémarrez Ollama. Le pare-feu de votre système peut demander s’il faut l’autoriser ; autorisez-le uniquement pour votre réseau domestique privé.
2. **Trouvez l’adresse du PC de jeu** sur votre réseau. Elle ressemble généralement à `192.168.1.20`.
3. **Connectez Alex sur l’ordinateur portable.** Dans les Paramètres, **Modèles sur votre ordinateur**, choisissez le programme, puis saisissez l’adresse avec le port du programme : `http://192.168.1.20:11434` pour Ollama, ou `http://192.168.1.20:1234` pour LM Studio. Choisissez **Connecter**.

Gardez le PC de jeu allumé et éveillé pendant qu’Alex travaille. S’il se met en veille, Alex signale que le programme ne répond pas et attend ; réveillez le PC, ouvrez le programme si besoin, puis continuez.

## Ce qui reste privé

Quand Alex et le modèle tournent sur le même ordinateur, votre CV et l’offre d’emploi n’en sortent jamais. C’est la seule configuration qu’Alex qualifie de privée.

Quand le modèle tourne sur un autre ordinateur, Alex le dit clairement : « Il s’agit d’un autre ordinateur de votre réseau. Votre CV et la description du poste lui seront envoyés. » Sur votre propre réseau domestique, cet ordinateur est à vous, mais la connexion n’est pas chiffrée ; ne l’utilisez donc que sur un réseau de confiance, jamais sur un Wi-Fi public. Alex n’envoie jamais un CV par internet à une adresse sans `https://`.

Dans tous les cas, vos coordonnées, votre adresse et vos réponses sur l’égalité des chances de « Vos informations » sont remplacées par des marqueurs avant qu’un modèle ne voie une requête, et Alex insère les vraies valeurs sur l’ordinateur où Alex tourne.

Un point de vigilance avec Ollama : Ollama propose aussi des modèles dans le cloud, qui tournent sur les serveurs d’Ollama au lieu de votre PC. Alex les marque « Tourne sur internet, via le programme de votre ordinateur », pour que vous puissiez les distinguer. Si la confidentialité est la raison pour laquelle vous installez le PC de jeu, choisissez des modèles sans cette mention.

## Essayez

Un PC de jeu qui reste inactif entre deux parties peut écrire gratuitement votre prochaine lettre de motivation. [Téléchargez Alex](/download), installez Ollama ou LM Studio, et essayez. Pour voir exactement ce qu’Alex envoie et où, lisez la [page Confidentialité dès la conception](/privacy-by-design).
