---
title: Convierte tu PC gamer en un ayudante de IA gratis para Alex
description: Ollama y LM Studio ejecutan modelos de IA gratis en tu computadora. Cómo instalar uno en una PC gamer y que Alex lo use, ahí o desde tu red doméstica.
date: 2026-12-15
author: Quanhex
tags:
  - privacidad
translationKey: gaming-pc-ai-worker
translatedFrom:
  language: en
  hash: d27174a2ebfa8dd5
draft: false
---

Alex necesita un modelo de IA para adaptar tu currículum y escribir tus cartas de presentación. Puedes usar los modelos gratuitos de OpenRouter, con un límite diario, o ejecutar los modelos tú mismo. Si tienes una PC gamer, ya tienes la parte más importante: una tarjeta gráfica hecha para hacer muchísimos cálculos a la vez, que es justo lo que necesitan los modelos de IA.

Dos programas gratuitos, Ollama y LM Studio, convierten esa PC en un servidor de modelos. Alex se comunica con cualquiera de los dos. No hay costo por uso ni límite diario, y cuando Alex se ejecuta en la misma computadora, nada de lo que escribes sale de ella. Esta entrada explica la configuración, primero con Alex en la propia PC gamer y luego con Alex en tu portátil y la PC gamer haciendo el trabajo de IA desde el otro lado de la habitación.

## Por qué una PC gamer funciona bien

Los modelos de IA son archivos grandes llenos de números. Para escribir una frase, un modelo recorre esos números una y otra vez, y donde más rápido lo hace es en la memoria propia de la tarjeta gráfica. Un modelo que cabe en la memoria de tu tarjeta gráfica funciona rápido; uno que no cabe se desborda a la memoria principal de tu computadora y se vuelve mucho más lento.

Ese es el equilibrio que hay que tener en cuenta: los modelos más grandes suelen escribir mejor y funcionar más lento, y necesitan más memoria. Los dos programas muestran el tamaño de descarga de cada modelo, y Alex sugiere modelos que caben en tu computadora. Los modelos pequeños están bien para empezar, pero cometen más errores. Las comprobaciones de Alex detectan muchos, como un nombre o un número que no está en tu currículum, y devuelven el trabajo, así que un modelo más potente te ahorra tiempo.

## Paso 1: Instala Ollama o LM Studio

Solo necesitas uno de los dos. Ambos son gratuitos.

- **[Ollama](https://ollama.com/download)** se ejecuta en segundo plano, sin ventana propia. Es la opción más sencilla si solo quieres que Alex funcione: Alex puede descargarle los modelos por ti.
- **[LM Studio](https://lmstudio.ai)** es una app con ventana, donde puedes explorar modelos, probarlos en un chat y ver qué tan rápido funcionan. Es una buena opción si te gusta comparar modelos tú mismo.

Instala el que prefieras para Windows, macOS o Linux y ábrelo una vez.

## Paso 2: Consigue un modelo

**Con Ollama,** deja que Alex lo haga. En Alex, abre Configuración, luego **Modelos en tu computadora**, y elige **Usar modelos en mi computadora**. Alex encuentra Ollama, muestra en **Descargar un modelo** los modelos que caben en tu computadora y enseña el tamaño de cada descarga antes de empezar. Elige uno y espera a que termine.

**Con LM Studio,** descarga un modelo desde el buscador del propio LM Studio y cárgalo. Alex muestra los modelos que tiene LM Studio.

En ambos casos, usa **Probar** junto a un modelo en Alex. La prueba comprueba lo que el modelo puede hacer, como dar respuestas en el formato exacto que Alex necesita, y Alex usa el resultado para decidir qué tareas puede asumir el modelo.

## Paso 3: Deja que Alex lo use

Si Alex está en la PC gamer, casi has terminado. Alex busca Ollama y LM Studio en sus direcciones habituales de la misma computadora y ofrece usar el que esté en marcha. Luego abre **Modelos de IA** en Configuración: los modelos que se ejecutan ahí aparecen marcados como «En tu computadora, gratis y privado», y puedes elegir uno para cada tarea o dejar que Alex elija.

LM Studio necesita un paso más: su servidor local tiene que estar en marcha. Actívalo en la configuración de desarrollador de LM Studio, como explica la [guía del servidor de LM Studio](https://lmstudio.ai/docs/developer/core/server).

## Usar la PC gamer desde tu portátil

Quizá prefieras postularte desde el portátil en el sofá mientras la PC gamer hace el trabajo pesado. Alex puede usar un servidor de modelos en otra computadora de tu red doméstica.

1. **Haz que el servidor acepte conexiones de tu red.** De fábrica, los dos programas solo responden a la computadora en la que se ejecutan. En LM Studio, activa **Serve on Local Network** en la configuración del servidor. Para Ollama, pon el ajuste `OLLAMA_HOST` en `0.0.0.0`, como explican las [preguntas frecuentes de Ollama](https://docs.ollama.com/faq) para Windows, macOS y Linux, y reinicia Ollama. Puede que el cortafuegos de tu sistema pregunte si lo permites; permítelo solo para tu red doméstica privada.
2. **Busca la dirección de la PC gamer** en tu red. Suele tener este aspecto: `192.168.1.20`.
3. **Conecta Alex en el portátil.** En Configuración, **Modelos en tu computadora**, elige el programa y escribe la dirección con el puerto del programa: `http://192.168.1.20:11434` para Ollama o `http://192.168.1.20:1234` para LM Studio. Elige **Conectar**.

Mantén la PC gamer encendida y despierta mientras Alex trabaja. Si entra en suspensión, Alex avisa de que el programa no responde y espera; despierta la PC, abre el programa si hace falta y continúa.

## Qué se queda en privado

Cuando Alex y el modelo se ejecutan en la misma computadora, tu currículum y la oferta de empleo nunca salen de ella. Es la única configuración que Alex llama privada.

Cuando el modelo se ejecuta en otra computadora, Alex lo dice claramente: «Esta es otra computadora de tu red. Tu currículum y la descripción del empleo se le enviarán.» En tu propia red doméstica esa computadora es tuya, pero la conexión no está cifrada, así que úsala solo en una red de confianza, nunca en una wifi pública. Alex nunca envía un currículum por internet a una dirección sin `https://`.

En cualquier caso, tus datos de contacto, tu dirección y tus respuestas de igualdad de oportunidades de «Tus datos» se sustituyen por marcadores antes de que ningún modelo vea una solicitud, y Alex pone los valores reales en la computadora donde se ejecuta.

Algo a vigilar con Ollama: también ofrece modelos en la nube, que se ejecutan en los servidores de Ollama en lugar de en tu PC. Alex los marca como «Se ejecuta en internet, a través del programa de tu computadora», para que puedas distinguirlos. Si la privacidad es el motivo por el que configuraste la PC gamer, elige modelos sin esa etiqueta.

## Pruébalo

Una PC gamer que está parada entre partida y partida puede escribir gratis tu próxima carta de presentación. [Descarga Alex](/download), instala Ollama o LM Studio y prueba Alex. Para ver exactamente qué envía Alex y adónde, lee la [página de privacidad por diseño](/privacy-by-design).
