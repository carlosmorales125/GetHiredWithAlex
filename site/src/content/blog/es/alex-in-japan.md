---
title: Alex ya funciona con solicitudes de empleo en Japón
description: 'Alex ya rellena formularios japoneses: lectura del nombre, código postal, prefectura y dirección. My Number, fecha de nacimiento y foto quedan contigo.'
date: 2026-12-17
author: Quanhex
tags:
  - privacidad
  - currículums
translationKey: alex-in-japan
translatedFrom:
  language: en
  hash: 71ace1d083c0f924
draft: false
---

Alex ya podía escribir tu currículum y tu carta de presentación en japonés, pero rellenar un formulario de solicitud japonés era otra historia. Un formulario japonés pide tu apellido y tu nombre en casillas separadas, normalmente seguidos de cómo se lee cada uno en katakana (セイ y メイ). Divide tu dirección en código postal, prefectura, ciudad, número de manzana (番地) y edificio y número de apartamento. Y puede preguntar cosas que un formulario de Estados Unidos nunca pregunta: tu My Number, tu domicilio registrado (本籍), tu fecha de nacimiento, una foto.

Esta versión cambia eso. Alex ahora sabe cómo se organizan los formularios de empleo japoneses, rellena lo que puede con tus datos y te devuelve el resto a propósito. Este artículo explica qué funciona, qué deja Alex en tus manos y por qué, y cómo puedes ayudarnos a hacerlo bien.

## Qué funciona para solicitudes en Japón

**Tus datos, con la forma japonesa.** En Configuración, o durante la primera configuración, puedes elegir Japón como tu país. Tus datos te pide entonces la lectura de tu nombre junto a tu nombre, y la dirección como la piden los formularios japoneses: código postal, prefectura, ciudad, calle, número de manzana, y edificio y número de apartamento en líneas aparte. Alex también comprueba los números de teléfono y te avisa cuando un número no parece japonés.

**Alex sabe cuándo un empleo está en Japón.** Cuando añades un empleo, Alex deduce su país a partir de la ubicación de la oferta, como «Tokyo» o «東京», y del sitio y el idioma del formulario. Eso importa, porque el país del empleo decide cómo trata Alex el formulario y tu currículum. Aunque un empleo en Tokio se publique en inglés, su formulario japonés se sigue leyendo en japonés.

**Etiquetas de formulario en japonés e inglés.** Los formularios japoneses suelen estar en japonés y a veces en inglés. Alex reconoce los campos de un formulario japonés en ambos idiomas.

**Lo que rellena Alex.** Cuando eliges «Rellénalo por mí», Alex rellena los campos para los que tiene una respuesta clara en Tus datos: tu apellido y tu nombre, sus lecturas, tu correo electrónico, tu número de teléfono y tu dirección por partes (código postal, prefectura, ciudad, calle, número de manzana, edificio y número de apartamento). Junto a cada respuesta, la revisión muestra de dónde salió.

**Tu nombre, en el orden correcto y con la lectura correcta.** En un formulario japonés, Alex escribe el nombre completo con el apellido primero. Las lecturas salen solo de lo que guardaste en Tus datos: Alex nunca se inventa una lectura en katakana a partir de cómo se escribe tu nombre en letras latinas. Si no guardaste una lectura y el formulario la pide, Alex te la pregunta.

**Tu currículum, para un empleo en Japón.** Los currículums exportados para un empleo en Japón usan papel A4, salvo que hayas elegido un tamaño del papel en Configuración. Los currículums japoneses suelen llevar una foto y la fecha de nacimiento: el [modelo de currículum publicado por el Ministerio de Salud, Trabajo y Bienestar de Japón](https://www.mhlw.go.jp/content/11600000/04.pdf) tiene una casilla para cada una. Alex nunca guarda ninguna de las dos, así que deja para ambas un espacio vacío con su etiqueta en los archivos PDF y Word que guarda, y la revisión te lo indica. La foto y la fecha de nacimiento las añades tú, en el archivo de Word. El currículum de Alex no es el formulario estándar 履歴書 en sí; es tu currículum adaptado, con espacio para estos dos datos.

## Lo que Alex deja en tus manos, y por qué

Algunas preguntas de los formularios japoneses tratan de quién eres, no de lo que sabes hacer. Alex no las responde por ti:

- **Números de identificación:** My Number (número individual), tarjeta de residencia, permiso de conducir, pasaporte, número de pensión básica y número de seguro de empleo. La Agencia Digital de Japón indica que las empresas solo pueden pedirte tu My Number para [trámites de seguridad social, impuestos y desastres](https://www.digital.go.jp/policies/mynumber_faq_04), y no antes de haber decidido contratarte.
- **Preguntas personales y delicadas:** fecha de nacimiento, edad, género, foto, domicilio registrado (本籍) y lugar de nacimiento, cónyuge y familia, nacionalidad, estatus de residencia, religión, partido político y otras creencias, y salud o grupo sanguíneo. El Ministerio de Salud, Trabajo y Bienestar pide a los empleadores [que no pregunten en absoluto por muchas de ellas](https://www.mhlw.go.jp/www2/topics/topics/saiyo/saiyo1.htm), como tu domicilio registrado, tu familia, tu religión y el partido al que apoyas.

Cuando un formulario pregunta cualquiera de estas cosas, Alex deja el campo vacío y lo incluye en **«Rellena estos campos tú antes de enviar»**, con la etiqueta que el campo tiene en el formulario, como マイナンバー o 本籍. Si el formulario pide subir una foto, también aparece ahí. Tú escribes esas respuestas en la ventana del navegador antes de hacer clic en el botón de envío.

¿Por qué no guardarlas una vez y rellenarlas siempre? Porque son justo los datos que menos querrías ver filtrados, y los más fáciles de poner mal sin que te des cuenta:

- **Los números de identificación y las fechas de nacimiento nunca se guardan.** Alex nunca ha guardado números de identificación oficiales ni fechas de nacimiento, y eso no cambia con Japón. Lo que Alex nunca guarda no puede filtrarse desde los datos de Alex, y Alex nunca los rellena por ti.
- **Las respuestas a preguntas delicadas tampoco se guardan.** Cuando Alex reconoce que una pregunta pide tu domicilio registrado, tu familia, tu religión u otro de estos datos, nunca guarda tu respuesta y nunca pide a un modelo de IA que redacte una.
- **Las respuestas de igualdad de oportunidades de Estados Unidos se quedan en formularios de Estados Unidos.** Si guardaste respuestas a las preguntas voluntarias de autoidentificación de Estados Unidos, Alex las usa solo en formularios de empleos que sitúa en Estados Unidos. La pregunta 性別 (género) de un formulario japonés siempre la respondes tú.

Todo lo demás funciona como antes. Los datos que Alex sí guarda se quedan en tu computadora, en una base de datos cifrada si tu sistema lo permite. Los modelos de IA ven marcadores como `{{phone.primary}}` en lugar de tus datos de contacto y tu dirección, y Alex pone los valores reales en tu computadora. La [página de privacidad por diseño](/privacy-by-design) explica cómo funciona.

## Alex sigue sin enviar nunca tu solicitud

Esta versión no cambia la regla más importante: **Alex nunca envía una solicitud.** Alex se detiene antes del botón final (送信 en muchos formularios japoneses), te muestra lo que rellenó y de dónde salió cada respuesta, y enumera lo que aún tienes que rellenar tú. Tú lo revisas todo en la ventana del navegador y haces clic en el botón cuando quieras.

El agente del navegador también es opcional. Si prefieres rellenar los formularios japoneses a mano, Alex sigue escribiendo tu currículum y tu carta de presentación adaptados, y tú los envías.

## Aún no lo ha revisado alguien en Japón

Construimos el soporte para Japón a partir de fuentes oficiales y públicas: las preguntas y respuestas sobre My Number de la Agencia Digital, la guía de contratación justa y el modelo de currículum del Ministerio de Salud, Trabajo y Bienestar, la información sobre la tarjeta de residencia de la Agencia de Servicios de Inmigración y las páginas de ayuda de grandes portales de empleo japoneses. Cada fuente figura en el código de Alex con la fecha en que la consultamos. Algunos de esos sitios no se pudieron leer de forma automática, y las etiquetas en japonés aún no las ha revisado alguien que viva en Japón y rellene estos formularios.

Por eso Tus datos muestra una nota cuando Japón es tu país: «Estos datos de Japón aún no los ha revisado una persona que viva allí.» Al lado hay un enlace **Informar de un problema**. Abre tu propia app de correo con un mensaje para nosotros; Alex no envía nada.

Si vives en Japón y algo parece estar mal, como un campo que Alex no reconoce, una etiqueta que lee mal o una pregunta que debería haberte dejado a ti, cuéntanoslo. Un correo de una línea con la etiqueta del campo ya ayuda.

## Qué viene ahora

Japón es el tercer país con el que funciona Alex, después de Estados Unidos e India. Cada país nuevo llega en su propia versión, investigado con sus propias fuentes y anunciado aquí en el blog. Tenemos previsto añadir Brasil, Egipto, Indonesia y Vietnam a continuación.

## En resumen

Alex ya rellena formularios de solicitud de empleo japoneses con tu nombre y su lectura, tu correo electrónico, tu número de teléfono y tu dirección por partes, en japonés o en inglés. Deja My Number, tu fecha de nacimiento, tu foto y las preguntas delicadas para que los rellenes tú, nunca guarda tus números de identificación ni tu fecha de nacimiento, y deja en tu currículum un espacio con su etiqueta para la foto y la fecha de nacimiento que esperan los empleadores japoneses. Y sigue sin hacer clic nunca en el botón de envío.

[Descarga Alex](/download) para usar Alex en tu próxima solicitud en Japón, y lee cómo Alex mantiene tus datos en tu computadora en la [página de privacidad por diseño](/privacy-by-design).
