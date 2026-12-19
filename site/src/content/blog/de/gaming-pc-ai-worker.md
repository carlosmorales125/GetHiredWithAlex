---
title: Ihr Gaming-PC als kostenlose KI-Hilfe für Alex
description: Ollama und LM Studio führen KI-Modelle kostenlos auf Ihrem Computer aus. So richten Sie eins auf einem Gaming-PC ein, für Alex dort oder im Heimnetz.
date: 2026-12-15
author: Quanhex
tags:
  - Datenschutz
translationKey: gaming-pc-ai-worker
translatedFrom:
  language: en
  hash: d27174a2ebfa8dd5
draft: false
---

Alex braucht ein KI-Modell, um Ihren Lebenslauf anzupassen und Ihre Anschreiben zu schreiben. Sie können die kostenlosen Modelle von OpenRouter mit einem Tageslimit nutzen oder die Modelle selbst ausführen. Wenn Sie einen Gaming-PC haben, besitzen Sie schon das Wichtigste: eine Grafikkarte, die dafür gebaut ist, sehr viele Berechnungen gleichzeitig auszuführen, und genau das brauchen KI-Modelle.

Zwei kostenlose Programme, Ollama und LM Studio, machen aus diesem PC einen Modellserver. Alex arbeitet mit beiden. Es gibt keine Kosten pro Nutzung, kein Tageslimit, und wenn Alex auf demselben Computer läuft, verlässt nichts, was Sie schreiben, diesen Computer. Dieser Beitrag führt durch die Einrichtung: zuerst mit Alex auf dem Gaming-PC selbst, dann mit Alex auf Ihrem Laptop, während der Gaming-PC am anderen Ende des Raums die KI-Arbeit erledigt.

## Warum sich ein Gaming-PC gut eignet

KI-Modelle sind große Dateien voller Zahlen. Um einen Satz zu schreiben, geht ein Modell diese Zahlen immer wieder durch, und am schnellsten geht das im eigenen Speicher der Grafikkarte. Ein Modell, das in den Speicher Ihrer Grafikkarte passt, läuft schnell; eines, das nicht hineinpasst, weicht auf den Arbeitsspeicher Ihres Computers aus und wird deutlich langsamer.

Das ist der Kompromiss, den Sie im Kopf behalten sollten: Größere Modelle schreiben meist besser, laufen aber langsamer und brauchen mehr Speicher. Beide Programme zeigen die Downloadgröße jedes Modells, und Alex schlägt Modelle vor, die zu Ihrem Computer passen. Kleine Modelle sind ein guter Einstieg, machen aber mehr Fehler. Die Prüfungen von Alex fangen viele davon ab, etwa einen Namen oder eine Zahl, die nicht in Ihrem Lebenslauf steht, und schicken die Arbeit zurück; ein stärkeres Modell spart Ihnen also Zeit.

## Schritt 1: Ollama oder LM Studio installieren

Sie brauchen nur eines davon. Beide sind kostenlos.

- **[Ollama](https://ollama.com/download)** läuft im Hintergrund ohne eigenes Fenster. Es ist die einfachste Wahl, wenn Alex einfach funktionieren soll: Alex kann Modelle für Sie hineinladen.
- **[LM Studio](https://lmstudio.ai)** ist eine App mit Fenster, in der Sie Modelle durchsuchen, in einem Chat ausprobieren und sehen können, wie schnell sie laufen. Es ist eine gute Wahl, wenn Sie Modelle gern selbst vergleichen.

Installieren Sie das Programm Ihrer Wahl für Windows, macOS oder Linux und öffnen Sie es einmal.

## Schritt 2: Ein Modell holen

**Mit Ollama** überlassen Sie das Alex. Öffnen Sie in Alex die Einstellungen, dann **Modelle auf Ihrem Computer**, und wählen Sie **Modelle auf meinem Computer nutzen**. Alex findet Ollama, listet unter **Modell herunterladen** die Modelle auf, die zu Ihrem Computer passen, und zeigt die Größe jedes Downloads, bevor etwas beginnt. Wählen Sie eines und warten Sie, bis der Download fertig ist.

**Mit LM Studio** laden Sie ein Modell über die eigene Suche von LM Studio herunter und laden es dann. Alex listet die Modelle auf, die LM Studio hat.

So oder so: Nutzen Sie in Alex **Testen** neben einem Modell. Der Test prüft, was das Modell kann, etwa Antworten genau in dem Format zu geben, das Alex braucht, und Alex entscheidet anhand des Ergebnisses, welche Aufgaben das Modell übernehmen kann.

## Schritt 3: Alex das Modell nutzen lassen

Wenn Alex auf dem Gaming-PC läuft, sind Sie fast fertig. Alex sucht Ollama und LM Studio unter ihren üblichen Adressen auf demselben Computer und bietet an, das Programm zu nutzen, das gerade läuft. Öffnen Sie dann **KI-Modelle** in den Einstellungen: Modelle, die dort laufen, sind mit „Auf Ihrem Computer, kostenlos und privat“ gekennzeichnet, und Sie können für jede Aufgabe eines wählen oder Alex wählen lassen.

LM Studio braucht einen zusätzlichen Schritt: Sein lokaler Server muss laufen. Schalten Sie ihn in den Entwicklereinstellungen von LM Studio ein, wie es die [Serveranleitung von LM Studio](https://lmstudio.ai/docs/developer/core/server) erklärt.

## Den Gaming-PC vom Laptop aus nutzen

Vielleicht bewerben Sie sich lieber vom Laptop auf dem Sofa aus, während der Gaming-PC die schwere Arbeit erledigt. Alex kann einen Modellserver auf einem anderen Computer in Ihrem Heimnetz nutzen.

1. **Lassen Sie den Server Verbindungen aus Ihrem Netzwerk annehmen.** Ab Werk antworten beide Programme nur dem Computer, auf dem sie laufen. Schalten Sie in LM Studio in den Servereinstellungen **Serve on Local Network** ein. Setzen Sie bei Ollama die Einstellung `OLLAMA_HOST` auf `0.0.0.0`, wie es die [FAQ von Ollama](https://docs.ollama.com/faq) für Windows, macOS und Linux erklärt, und starten Sie Ollama neu. Die Firewall Ihres Systems fragt eventuell, ob sie das zulassen soll; erlauben Sie es nur für Ihr privates Heimnetz.
2. **Finden Sie die Adresse des Gaming-PCs** in Ihrem Netzwerk. Sie sieht meist so aus: `192.168.1.20`.
3. **Verbinden Sie Alex auf dem Laptop.** Wählen Sie in den Einstellungen unter **Modelle auf Ihrem Computer** das Programm und geben Sie dann die Adresse mit dem Port des Programms ein: `http://192.168.1.20:11434` für Ollama oder `http://192.168.1.20:1234` für LM Studio. Wählen Sie **Verbinden**.

Lassen Sie den Gaming-PC eingeschaltet und wach, während Alex arbeitet. Geht er in den Ruhezustand, meldet Alex, dass das Programm nicht antwortet, und wartet; wecken Sie den PC, öffnen Sie bei Bedarf das Programm und machen Sie dann weiter.

## Was privat bleibt

Wenn Alex und das Modell auf demselben Computer laufen, verlassen Ihr Lebenslauf und die Stellenanzeige diesen Computer nie. Nur diese Einrichtung nennt Alex privat.

Wenn das Modell auf einem anderen Computer läuft, sagt Alex das klar: „Das ist ein anderer Computer in Ihrem Netzwerk. Ihr Lebenslauf und die Stellenbeschreibung werden an ihn gesendet.“ In Ihrem eigenen Heimnetz gehört dieser Computer Ihnen, aber die Verbindung ist nicht verschlüsselt. Nutzen Sie sie also nur in einem Netzwerk, dem Sie vertrauen, nie in öffentlichem WLAN. Alex sendet einen Lebenslauf nie über das Internet an eine Adresse ohne `https://`.

So oder so werden Ihre Kontaktdaten, Ihre Adresse und Ihre Antworten zur Chancengleichheit aus „Ihre Angaben“ durch Platzhalter ersetzt, bevor ein Modell eine Anfrage sieht, und Alex setzt die echten Werte auf dem Computer ein, auf dem Alex läuft.

Eine Sache, auf die Sie bei Ollama achten sollten: Ollama bietet auch Cloud-Modelle an, die auf den Servern von Ollama laufen statt auf Ihrem PC. Alex kennzeichnet sie mit „Läuft im Internet, über das Programm auf Ihrem Computer“, damit Sie sie unterscheiden können. Wenn Datenschutz der Grund ist, warum Sie den Gaming-PC einrichten, wählen Sie Modelle ohne diese Kennzeichnung.

## Probieren Sie es aus

Ein Gaming-PC, der zwischen zwei Matches ungenutzt herumsteht, kann kostenlos Ihr nächstes Anschreiben schreiben. [Laden Sie Alex herunter](/download), installieren Sie Ollama oder LM Studio und probieren Sie Alex aus. Was Alex wohin sendet, lesen Sie genau auf der Seite [Datenschutz von Grund auf](/privacy-by-design).
