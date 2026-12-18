---
title: Alex ya funciona con solicitudes de empleo en India
description: 'Alex ya rellena formularios de empleo indios: código PIN, estado, números +91 y preaviso. Aadhaar, PAN, categoría y fecha de nacimiento quedan contigo.'
date: 2026-12-16
author: Quanhex
tags:
  - privacidad
  - currículums
translationKey: alex-in-india
translatedFrom:
  language: en
  hash: 53e5decf2025c7bc
draft: false
---

Hasta ahora, los datos personales y el rellenado de formularios de Alex estaban pensados para solicitudes de empleo en Estados Unidos. Alex ya podía escribir tu currículum y tu carta de presentación en hindi, maratí, telugu, bengalí, urdu o inglés, pero un formulario de solicitud indio era otra historia. Pide un código PIN en lugar de un código ZIP y un estado de la lista propia de India. Puede preguntar por tu plazo de preaviso y tu CTC. Y a menudo pide cosas que un formulario de Estados Unidos nunca pide: tu número Aadhaar, tu PAN, tu categoría de reserva, el nombre de tu padre.

Esta versión cambia eso. Alex ahora sabe cómo se organizan los formularios de empleo indios, rellena lo que puede con tus datos y te devuelve el resto a propósito. Este artículo explica qué funciona, qué deja Alex en tus manos y por qué, y cómo puedes ayudarnos a hacerlo bien.

## Qué funciona para solicitudes en India

**Tus datos, con la forma india.** En Configuración, o durante la primera configuración, puedes elegir India como tu país. Tus datos te pide entonces la dirección como la piden los formularios indios: dirección, ciudad, código PIN y estado. Alex también comprueba los números de teléfono según el plan de numeración de India y te avisa cuando un número no parece indio.

**Alex sabe cuándo un empleo está en India.** Cuando añades un empleo, Alex deduce su país a partir de la ubicación de la oferta, como «Pune» o «Bengaluru, Karnataka», y del sitio en el que está publicada. Eso importa, porque el país del empleo decide cómo trata Alex el formulario y tu currículum, aunque tú vivas en otro lugar.

**Etiquetas de formulario en seis idiomas.** Los formularios indios suelen estar en inglés, y a veces en hindi o en otro idioma de India. Alex reconoce los campos de un formulario indio en inglés, hindi, maratí, telugu, bengalí y urdu.

**Lo que rellena Alex.** Cuando eliges «Rellénalo por mí», Alex rellena los campos para los que tiene una respuesta clara en Tus datos: tu nombre, correo electrónico, número de móvil, dirección, ciudad, estado y código PIN, tu plazo de preaviso y tu CTC esperado. Junto a cada respuesta, la revisión muestra de dónde salió.

**Tu CTC actual lo decides tú.** Si un formulario pregunta por tu CTC _actual_ o por tu último salario percibido, Alex te hace la pregunta a ti, nunca adivina. Alex no pondrá el sueldo que pides como si fuera el que tienes ahora, porque esa respuesta sería falsa.

**Tu currículum, para un empleo en India.** Los currículums exportados para un empleo en India usan papel A4, salvo que hayas elegido un tamaño del papel en Configuración. Cuando revisas los documentos de un empleo en India, Alex añade una breve nota de que deja fuera de tu currículum la foto y la fecha de nacimiento. Incluirlas o no es decisión tuya: si las quieres, añádelas tú en el archivo de Word que guarda Alex.

## Lo que Alex deja en tus manos, y por qué

Algunas preguntas de los formularios indios tratan de quién eres, no de lo que sabes hacer. Alex no las responde por ti:

- **Números de identificación:** Aadhaar, PAN, credencial de elector (EPIC), UAN, pasaporte y permiso de conducir. Aadhaar, por ejemplo, es un número de 12 dígitos emitido por la [Autoridad de Identificación Única de India](https://uidai.gov.in/en/about-aadhaar).
- **Preguntas personales y delicadas:** categoría de reserva o casta, religión, el nombre de tu padre, madre, tutor o cónyuge, estado civil, fecha de nacimiento, nacionalidad, domicilio y género.

Cuando un formulario pregunta cualquiera de estas cosas, Alex deja el campo vacío y lo incluye en **«Rellena estos campos tú antes de enviar»**, con la etiqueta que el campo tiene en el formulario. Tú escribes esas respuestas en la ventana del navegador antes de hacer clic en Enviar.

¿Por qué no guardarlas una vez y rellenarlas siempre? Porque son justo los datos que menos querrías ver filtrados, y los más fáciles de poner mal sin que te des cuenta:

- **Los números de identificación y las fechas de nacimiento nunca se guardan.** Alex nunca ha guardado números de identificación oficiales ni fechas de nacimiento, y eso no cambia con India. Lo que Alex nunca guarda no puede filtrarse desde los datos de Alex, y Alex nunca los rellena por ti.
- **Las respuestas a preguntas delicadas tampoco se guardan.** Cuando Alex reconoce que una pregunta pide tu categoría de reserva o casta, tu religión, o el nombre de tu padre, madre, tutor o cónyuge, nunca guarda tu respuesta y nunca pide a un modelo de IA que redacte una.
- **Las respuestas de igualdad de oportunidades de Estados Unidos se quedan en formularios de Estados Unidos.** Si guardaste respuestas a las preguntas voluntarias de autoidentificación de Estados Unidos, Alex las usa solo en formularios de empleos que sitúa en Estados Unidos: por la ubicación de la oferta o, cuando la oferta no indica un lugar, por el sitio, el idioma del formulario o tu propio país. Cuando Alex no puede saber dónde está un empleo, considera que no está en Estados Unidos. La pregunta de género de un formulario indio siempre la respondes tú.

Todo lo demás funciona como antes. Los datos que Alex sí guarda se quedan en tu computadora, en una base de datos cifrada si tu sistema lo permite. Los modelos de IA ven marcadores como `{{phone.primary}}` en lugar de tus datos de contacto y tu dirección, y Alex pone los valores reales en tu computadora. La [página de privacidad por diseño](/privacy-by-design) explica cómo funciona.

## Alex sigue sin enviar nunca tu solicitud

Esta versión no cambia la regla más importante: **Alex nunca envía una solicitud.** Alex se detiene antes del botón final, te muestra lo que rellenó y de dónde salió cada respuesta, y enumera lo que aún tienes que rellenar tú. Tú lo revisas todo en la ventana del navegador y haces clic en Enviar cuando quieras.

El agente del navegador también es opcional. Si prefieres rellenar los formularios indios a mano, Alex sigue escribiendo tu currículum y tu carta de presentación adaptados, y tú los envías.

## Aún no lo ha revisado alguien en India

Construimos el soporte para India a partir de fuentes oficiales y públicas, como los sitios de la UIDAI y del Departamento del Impuesto sobre la Renta, las guías para empleadores de un gran portal de empleo indio y un artículo sobre el formulario de solicitud de un examen del gobierno. Cada fuente figura en el código de Alex con la fecha en que la consultamos. Algunas páginas oficiales no se pudieron leer de forma automática, y las etiquetas en hindi, maratí, telugu, bengalí y urdu aún no las ha revisado alguien que hable esos idiomas y rellene estos formularios.

Por eso Tus datos muestra una nota cuando India es tu país: «Estos datos de India aún no los ha revisado una persona que viva allí.» Al lado hay un enlace **Informar de un problema**. Abre tu propia app de correo con un mensaje para nosotros; Alex no envía nada.

Si vives en India y algo parece estar mal, como un campo que Alex no reconoce, una etiqueta en tu idioma que lee mal o una pregunta que debería haberte dejado a ti, cuéntanoslo. Un correo de una línea con la etiqueta del campo ya ayuda.

## Qué viene ahora

India es el primer país después de Estados Unidos. Cada país nuevo llega en su propia versión, investigado con sus propias fuentes y anunciado aquí en el blog. Tenemos previsto añadir Japón, Brasil, Egipto, Indonesia y Vietnam a continuación, y después Bangladés y Pakistán.

## En resumen

Alex ya rellena formularios de solicitud de empleo indios con tu dirección, código PIN, estado, número de móvil y plazo de preaviso, en inglés y en cinco idiomas de India. Te pregunta tu CTC actual, deja los números de identificación y las preguntas delicadas para que los rellenes tú, y nunca guarda tus números de identificación ni tu fecha de nacimiento. Y sigue sin hacer clic nunca en Enviar.

[Descarga Alex](/download) para usar Alex en tu próxima solicitud en India, y lee cómo Alex mantiene tus datos en tu computadora en la [página de privacidad por diseño](/privacy-by-design).
