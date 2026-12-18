---
title: 'Alex ist da: kostenlos, Open Source und privat'
description: Alex, eine kostenlose Desktop-App, die Lebenslauf und Anschreiben mit KI anpasst, gibt es jetzt für Windows, macOS und Linux. Funktionen und Technik.
date: 2026-12-14
author: Quanhex
tags:
  - Datenschutz
  - Lebensläufe
translationKey: alex-is-live
translatedFrom:
  language: en
  hash: 5b2c458f09ddafcf
draft: false
---

Bewerbungen bedeuten viel Abtipperei. Jede Stellenanzeige will einen etwas anders gestalteten Lebenslauf, ein Anschreiben für genau dieses Unternehmen und ein Formular, das diese Woche zum zehnten Mal nach Ihrer Adresse fragt. KI-Werkzeuge können helfen, aber die meisten verlangen ein Konto, eine monatliche Gebühr und eine Kopie Ihres gesamten Berufslebens auf ihren Servern.

Alex ist unsere Antwort darauf. Alex ist eine Desktop-App für Windows, macOS und Linux, die Ihren Lebenslauf und Ihr Anschreiben mit KI an jede Stelle anpasst und auf Wunsch das Bewerbungsformular in einem echten Browser für Sie ausfüllt und dabei vor dem Absenden anhält. Ab heute kann jeder Alex herunterladen. Dieser Beitrag erklärt, was Alex tut, warum Alex nichts kostet, wie Ihre Angaben auf Ihrem Computer bleiben und womit Alex gebaut ist.

## Was Alex tut

- **Liest die Stelle.** Fügen Sie einen Link oder den Text einer Stellenanzeige ein, und Alex entnimmt Titel, Unternehmen und Anforderungen.
- **Prüft zuerst, ob es passt.** Bevor Alex etwas schreibt, vergleicht Alex die genannten Anforderungen der Stelle mit Ihrem Lebenslauf. Fehlt eine zwingende Voraussetzung, etwa eine Zulassung oder ein Abschluss, sagt Alex es Ihnen und lässt Sie einen anderen Lebenslauf wählen oder aufhören.
- **Passt Ihren Lebenslauf an und schreibt ein Anschreiben.** Alex formuliert um, ordnet neu und hebt hervor, was schon in Ihrem Lebenslauf steht. Alex erfindet nie Arbeitgeber, Titel, Daten, Abschlüsse, Fähigkeiten oder Zahlen: Prüfungen im Code stellen sicher, dass die geschriebenen Namen und Zahlen aus Ihrem Lebenslauf oder der Stellenanzeige stammen, und schicken die Arbeit zurück, wenn nicht.
- **Lässt Sie alles prüfen.** Sie können jeden Teil bearbeiten, mit einem Wunsch eine Neufassung verlangen („kürzer“, „mehr zu Führung“) und freigeben. Alex speichert die Dokumente dann als PDF- und Word-Dateien.
- **Füllt die Bewerbung aus, wenn Sie möchten.** Mit „Für mich ausfüllen“ öffnet Alex das Bewerbungsformular der Stelle in einem Browser und füllt aus, wofür es eine klare Antwort gibt. Alex klickt nie auf Absenden: Sie prüfen jeden Wert und senden die Bewerbung selbst ab. Wenn Sie lieber von Hand bewerben, funktioniert alles andere auch ohne diesen Teil.
- **Behält den Überblick.** Eine Warteschlange arbeitet die Stellen, die Sie hinzufügen, nacheinander ab, und „Verlauf“ zeigt jede Bewerbung mit Status und Kosten.

Alex gibt es in 18 Sprachen, darunter Arabisch und Urdu, die von rechts nach links geschrieben werden, mit hellem und dunklem Modus und Unterstützung für Screenreader und reine Tastaturbedienung.

## Warum es kostenlos ist

Es gibt kein Abo, kein Konto und keine Anmeldung. Sie laden Alex herunter und legen los. Die KI-Arbeit läuft an einem von zwei Orten, und Sie entscheiden:

- **Auf Ihrem eigenen Computer**, mit einem kostenlosen Programm wie [Ollama](https://ollama.com/download) oder [LM Studio](https://lmstudio.ai). Es gibt keine Kosten pro Nutzung. Unser nächster Beitrag erklärt, wie ein Gaming-PC diese Arbeit übernehmen kann.
- **Über OpenRouter**, mit Ihrem eigenen Schlüssel. [OpenRouter](https://openrouter.ai) bietet kostenlose Modelle mit einem [Tageslimit](https://openrouter.ai/docs/api/reference/limits), und Alex wählt kostenlose Modelle, sofern Sie keine anderen wählen. Wählen Sie stattdessen ein kostenpflichtiges Modell, zeigt Alex bei der Auswahl die geschätzten Kosten nach den aktuellen Preisen von OpenRouter.

Alex ist Open Source unter der [Lizenz AGPL-3.0](https://github.com/carlosmorales125/GetHiredWithAlex/blob/main/LICENSE), und der Code liegt [auf GitHub](https://github.com/carlosmorales125/GetHiredWithAlex). Wenn Alex Ihnen hilft und Sie etwas zurückgeben möchten, können Sie Alex bald mit einem Trinkgeld auf der [Unterstützungsseite](/support) unterstützen. Ein Trinkgeld ist nie Pflicht und schaltet nichts frei.

## Wie Alex Ihre Angaben privat hält

Ihre Lebensläufe, Ihre Angaben und Ihre Bewerbungen bleiben auf Ihrem Computer, in einer Datenbank, die Alex mit einem Schlüssel aus dem Schlüsselbund Ihres Systems verschlüsselt (unter Linux braucht das einen Schlüsselring; ohne ihn sagt Alex Ihnen, dass die Daten nicht verschlüsselt sind). Es gibt keinen Alex-Server, der Ihre Daten speichert.

Wenn Alex ein KI-Modell etwas schreiben lässt, bekommt das Modell, was die Aufgabe braucht: Ihren Lebenslauf und die Stellenanzeige. Ihre Kontaktdaten, Ihre Adresse und Ihre Antworten zur Chancengleichheit, die unter „Ihre Angaben“ gespeichert sind, werden vor dem Senden durch Platzhalter ersetzt, und Alex setzt die echten Werte auf Ihrem Computer wieder ein. Kontaktdaten im Text eines Lebenslaufs werden nach Regeln gefunden, die manche übersehen können; prüfen Sie Ihren Lebenslauf also am besten, bevor Sie beginnen.

Manches speichert Alex überhaupt nie: Ausweis- und andere amtliche Nummern, Ihr Geburtsdatum, Zahlungsdaten und Passwörter. Fragt ein Formular danach, lässt Alex das Feld leer und listet es auf, damit Sie es selbst ausfüllen.

Alex hat keine Telemetrie und kein Tracking. Alex verbindet sich nur mit dem KI-Dienst, den Sie gewählt haben, den Job-Websites, die Sie öffnen, der Update-Prüfung auf GitHub, einem einmaligen Browser-Download, wenn Sie zustimmen, und, nur wenn Sie sich anmelden, mit unserer E-Mail-Liste. Die Seite [Datenschutz von Grund auf](/privacy-by-design) erklärt jede Verbindung in einfachen Worten.

## Womit Alex gebaut ist

Für technisch Neugierige: Das steckt in Alex.

- **[Electron](https://www.electronjs.org)**, **React** und **TypeScript** für die Desktop-App, damit eine Codebasis auf Windows, macOS und Linux läuft.
- **[LangGraph.js](https://langchain-ai.github.io/langgraphjs/)** für die KI-Arbeit. Jede Stelle läuft als ausdrücklicher Graph von Schritten, nach jedem Schritt auf der Festplatte gespeichert, sodass Alex anhalten, Sie etwas fragen und später weitermachen kann, auch nach einem Neustart.
- **SQLite**, verschlüsselt, für Ihre Daten und für diese gespeicherten Schritte.
- **[Playwright MCP](https://github.com/microsoft/playwright-mcp)** zum Ausfüllen von Formularen in einem echten Browser, hinter einer Prüfung im Code, die jeden Klick blockiert, der eine Bewerbung absenden könnte.
- **OpenRouter, Ollama und LM Studio** als austauschbare KI-Anbieter: Jede Funktion arbeitet mit jedem von ihnen oder einer Mischung.
- **Astro** für diese Website, die es ebenfalls in 18 Sprachen gibt und die von Cloudflare Pages ausgeliefert wird. Updates werden von GitHub Releases heruntergeladen.

Regeln, die für Ihre Privatsphäre und die Wahrheit Ihrer Dokumente wichtig sind, stehen im Code, nicht in Prompts: was an ein Modell gesendet werden darf, was in ein Formular eingetippt werden darf und was als Tatsache gilt.

## Eine erste Version

Dies ist die erste öffentliche Version von Alex, und ehrlicherweise ist manches noch unfertig:

- Die Installationsprogramme sind noch nicht signiert, daher zeigen Windows und macOS beim ersten Öffnen von Alex eine Warnung. Die [Download-Seite](/download) erklärt, wie Sie daran vorbeikommen.
- Das Ausfüllen von Formularen ist zuerst für Bewerbungen in den USA gebaut. Andere Länder folgen nacheinander, jedes mit einem eigenen Beitrag in diesem Blog.
- Kleine KI-Modelle machen mehr Fehler als große. Die Prüfungen von Alex fangen viele davon ab und schicken die Arbeit zurück, aber lesen Sie jedes Dokument, bevor Sie es absenden.

Wenn etwas nicht so funktioniert, wie Sie es erwarten, sagen Sie es uns über die [Unterstützungsseite](/support).

## Probieren Sie es aus

Alex hilft Ihnen beim Bewerben; einen Job kann Alex nicht versprechen. Was Alex kann: Ihnen das Abtippen abnehmen, damit Sie Ihre Zeit den Bewerbungen widmen können, auf die es ankommt. [Laden Sie Alex herunter](/download) für Windows, macOS oder Linux, und lesen Sie auf der Seite [Datenschutz von Grund auf](/privacy-by-design), wie Alex Ihre Angaben auf Ihrem Computer behält.
