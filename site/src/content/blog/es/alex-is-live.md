---
title: 'Alex ya está aquí: gratis, de código abierto y privado'
description: Alex, una app de escritorio gratis que adapta tu currículum y carta de presentación con IA, ya está en Windows, macOS y Linux. Qué hace y cómo está hecho.
date: 2026-12-14
author: Quanhex
tags:
  - privacidad
  - currículums
translationKey: alex-is-live
translatedFrom:
  language: en
  hash: 5b2c458f09ddafcf
draft: false
---

Buscar trabajo obliga a escribir lo mismo una y otra vez. Cada oferta pide un currículum un poco distinto, una carta de presentación escrita para esa empresa y un formulario que te pide la dirección por décima vez esta semana. Las herramientas de IA pueden ayudar, pero la mayoría quiere una cuenta, una cuota mensual y una copia de toda tu trayectoria laboral en sus servidores.

Alex es nuestra respuesta. Es una app de escritorio para Windows, macOS y Linux que adapta tu currículum y tu carta de presentación a cada empleo con IA, y puede rellenar el formulario de solicitud por ti en un navegador real, deteniéndose antes de enviar nada. Desde hoy, cualquiera puede descargar Alex. Esta entrada explica qué hace Alex, por qué no cuesta nada, cómo mantiene tus datos en tu computadora y con qué está construido.

## Qué hace Alex

- **Lee el empleo.** Pega un enlace o el texto de una oferta, y Alex extrae el puesto, la empresa y lo que pide el empleo.
- **Primero comprueba si encajas.** Antes de escribir nada, Alex compara los requisitos indicados en el empleo con tu currículum. Si falta un requisito obligatorio, como una licencia o un título, Alex te avisa y te deja elegir otro currículum o parar.
- **Adapta tu currículum y escribe una carta de presentación.** Alex reformula, reordena y destaca lo que ya está en tu currículum. Nunca inventa empleadores, puestos, fechas, títulos, habilidades ni cifras: unas comprobaciones en el código se aseguran de que los nombres y números que escribe salgan de tu currículum o de la oferta, y devuelven el trabajo cuando no es así.
- **Te deja revisarlo todo.** Puedes editar cualquier parte, pedir que se reescriba con un deseo («más corto», «más sobre liderazgo») y aprobar. Después, Alex guarda los documentos como archivos PDF y Word.
- **Rellena la solicitud, si quieres.** Con «Rellénalo por mí», Alex abre el formulario de solicitud del empleo en un navegador y rellena lo que tiene una respuesta clara. Nunca hace clic en Enviar: tú revisas cada valor y envías la solicitud. Si prefieres postularte a mano, todo lo demás funciona sin esta parte.
- **Lleva el control.** Una cola trabaja los empleos que añades, uno a uno, e «Historial» muestra cada solicitud con su estado y su costo.

Alex funciona en 18 idiomas, entre ellos el árabe y el urdu, que se escriben de derecha a izquierda, con modo claro y oscuro y compatibilidad con lectores de pantalla y uso solo con teclado.

## Por qué es gratis

No hay suscripción, ni cuenta, ni inicio de sesión. Descargas Alex y listo. El trabajo de IA se hace en uno de dos lugares, y tú eliges:

- **En tu propia computadora**, con un programa gratuito como [Ollama](https://ollama.com/download) o [LM Studio](https://lmstudio.ai). No hay costo por uso. Nuestra próxima entrada explica cómo una PC gamer puede hacer este trabajo.
- **A través de OpenRouter**, con tu propia clave. [OpenRouter](https://openrouter.ai) ofrece modelos gratuitos con un [límite diario](https://openrouter.ai/docs/api/reference/limits), y Alex elige modelos gratuitos salvo que tú elijas otros. Si eliges un modelo de pago, Alex muestra su costo estimado según los precios actuales de OpenRouter al elegirlo.

Alex es de código abierto bajo la [licencia AGPL-3.0](https://github.com/carlosmorales125/GetHiredWithAlex/blob/main/LICENSE), y su código está [en GitHub](https://github.com/carlosmorales125/GetHiredWithAlex). Si Alex te ayuda y quieres devolver algo, pronto podrás apoyar a Alex con una propina en la [página de apoyo](/support). La propina nunca será obligatoria y no desbloquea nada.

## Cómo Alex mantiene privados tus datos

Tus currículums, tus datos y tus solicitudes se guardan en tu computadora, en una base de datos que Alex cifra con una clave guardada en el llavero de tu sistema (en Linux hace falta un llavero de claves; sin él, Alex te avisa de que sus datos no están cifrados). No hay ningún servidor de Alex que guarde tus datos.

Cuando Alex pide a un modelo de IA que escriba, el modelo recibe lo que la tarea necesita: tu currículum y la oferta de empleo. Tus datos de contacto, tu dirección y tus respuestas de igualdad de oportunidades guardadas en «Tus datos» se sustituyen por marcadores antes de enviar nada, y Alex vuelve a poner los valores reales en tu computadora. Los datos de contacto dentro del texto de un currículum se encuentran con reglas, que pueden pasar alguno por alto, así que conviene revisar tu currículum antes de empezar.

Hay cosas que Alex nunca guarda: números de documentos oficiales de identidad, tu fecha de nacimiento, datos de pago y contraseñas. Cuando un formulario pide alguno, Alex deja el campo vacío y lo incluye en una lista para que lo rellenes tú.

Alex no tiene telemetría ni seguimiento. Solo se conecta con el servicio de IA que elegiste, los sitios de empleo que abres, la búsqueda de actualizaciones en GitHub, una descarga única de un navegador si la aceptas y, solo si te suscribes, nuestra lista de correo. La [página de privacidad por diseño](/privacy-by-design) explica cada conexión con palabras sencillas.

## Con qué está construido

Para quien tenga curiosidad técnica, esto es lo que hay dentro de Alex:

- **[Electron](https://www.electronjs.org)**, **React** y **TypeScript** para la app de escritorio, para que un solo código funcione en Windows, macOS y Linux.
- **[LangGraph.js](https://langchain-ai.github.io/langgraphjs/)** para el trabajo de IA. Cada empleo se ejecuta como un grafo explícito de pasos, guardado en disco tras cada paso, así Alex puede pausar para preguntarte algo y seguir más tarde, incluso después de reiniciar.
- **SQLite**, cifrado, para tus datos y para esos pasos guardados.
- **[Playwright MCP](https://github.com/microsoft/playwright-mcp)** para rellenar formularios en un navegador real, tras una comprobación en el código que bloquea cada clic que podría enviar una solicitud.
- **OpenRouter, Ollama y LM Studio** como proveedores de IA intercambiables: cada función trabaja con cualquiera de ellos o con una combinación.
- **Astro** para este sitio web, que también está en 18 idiomas y lo sirve Cloudflare Pages. Las actualizaciones se descargan de GitHub Releases.

Las reglas que importan para tu privacidad y para la veracidad de tus documentos están en el código, no en los prompts: qué se puede enviar a un modelo, qué se puede escribir en un formulario y qué cuenta como un hecho.

## Una primera versión

Esta es la primera versión pública de Alex, y es justo decir lo que aún está por pulir:

- Los instaladores aún no están firmados, así que Windows y macOS muestran un aviso la primera vez que abres Alex. La [página de descarga](/download) explica cómo pasarlo.
- El relleno de formularios está hecho primero para solicitudes en Estados Unidos. Otros países llegarán uno a uno, cada uno con su propia entrada en este blog.
- Los modelos de IA pequeños cometen más errores que los grandes. Las comprobaciones de Alex detectan muchos y devuelven el trabajo, pero lee cada documento antes de enviarlo.

Si algo no funciona como esperas, dínoslo a través de la [página de apoyo](/support).

## Pruébalo

Alex te ayuda a postularte; no puede prometerte un empleo. Lo que sí puede hacer es quitarte de encima la escritura repetida, para que dediques tu tiempo a las solicitudes que importan. [Descarga Alex](/download) para Windows, macOS o Linux, y lee cómo Alex mantiene tus datos en tu computadora en la [página de privacidad por diseño](/privacy-by-design).
