---
title: Alex ya funciona para solicitudes en Liechtenstein
description: Alex ya rellena formularios de empleo en Liechtenstein. Tu nombre y dirección van a sus campos; «Anrede» y «AHV-Nummer» quedan en tus manos.
date: 2026-12-19
author: Quanhex
tags:
  - privacidad
  - currículums
translationKey: alex-in-liechtenstein
translatedFrom:
  language: en
  hash: 110de5f031fa50a1
draft: false
---

Los formularios de Liechtenstein están en alemán, a veces en inglés, y preguntan lo que preguntan otros formularios en alemán: tu Anrede, tu Staatsangehörigkeit, tu Zivilstand, tu Aufenthaltsbewilligung y tu AHV-Nummer.

Alex ya podía redactar tu currículum y tu carta de presentación a medida, pero rellenar el formulario de solicitud seguía siendo cosa tuya. Esta versión lo cambia. Alex ahora rellena lo que puede con tus datos y te devuelve el resto a propósito. Aquí está lo que funciona, lo que Alex deja en tus manos y por qué, y cómo puedes ayudar.

## Qué funciona para solicitudes en Liechtenstein

**«Tus datos», con Liechtenstein como país de residencia.** En «Configuración», o durante la primera configuración, puedes elegir Liechtenstein como tu país de residencia. Alex entonces comprueba los números de teléfono y te avisa cuando uno no parece un número de allí. Una dirección de allí tiene la calle, el número, el código postal de cuatro cifras (PLZ) y la localidad en campos propios.

**Alex sabe cuándo un empleo está en Liechtenstein.** Al añadir un empleo, Alex deduce su país por el lugar que indica el anuncio, como Vaduz o Schaan, y por el sitio, como una dirección que termina en `.li`.

**Etiquetas de los formularios.** Alex reconoce los campos de estos formularios en alemán o inglés, como «Vorname», «PLZ» y «Gehaltsvorstellung».

**Tu nombre, tu calle y tu número.** Un campo llamado «Vorname» recibe tu nombre de pila, y uno llamado «Nachname», tu apellido. Cuando un formulario separa «Straße» y «Hausnummer», cada uno recibe su parte (por ejemplo «Städtle» y «7b»); cuando un solo campo pide ambos, como «Straße und Hausnummer», Alex los escribe en el orden que se usa allí.

**El número de asegurado de Liechtenstein.** El número de la persona asegurada (Versicherten-Nummer) de la AHV-IV-FAK tiene [como máximo doce cifras y ninguna comprobación publicada](https://www.ahv.li/fileadmin/user_upload/Dokumente/Online-Schalter/FORM/AHV-IV-FAK-FORM-1-04-2023--Lohndeklaration_2023.pdf), así que Alex no puede reconocerlo por su forma. Alex lo rechaza junto a su nombre, como AHV-Nummer, nunca lo guarda y nunca lo rellena. Tu lugar de origen (Heimatort) y tu Aufenthaltsbewilligung también quedan en tus manos.

**Lo que Alex rellena.** Cuando eliges «Rellénalo por mí», Alex rellena los campos para los que tiene una respuesta clara en «Tus datos»: tu nombre, correo electrónico, teléfono, el sueldo que quieres y tu dirección con su código postal y localidad. Junto a cada respuesta, la revisión muestra de dónde viene.

Los currículums exportados para un empleo en Liechtenstein usan [papel A4, como en la mayoría de los países fuera de Norteamérica](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), salvo que hayas elegido otro tamaño en «Configuración». Ninguna fuente fiable que hayamos encontrado dice si los empleadores de Liechtenstein esperan una foto o la fecha de nacimiento en el currículum, así que la revisión no añade ninguna nota para Liechtenstein, y Alex deja ambas fuera.

## Qué deja Alex en tus manos, y por qué

Algunas preguntas de los formularios en Liechtenstein tratan de quién eres, no de lo que sabes hacer. Alex no las responde por ti:

- **Números de identidad y datos bancarios:** tu AHV-Nummer, los números de tu documento de identidad y de tu pasaporte, el de tu permiso de conducir, y tu IBAN u otros datos bancarios.
- **Quién eres:** tu tratamiento (Anrede), tu género, tu nacionalidad, tu permiso de residencia o de trabajo (Aufenthaltsbewilligung) y tu religión (Konfession).
- **Familia:** tu estado civil (Zivilstand), tus hijos y las preguntas sobre tus familiares.
- **Tu salud y tu nacimiento:** una discapacidad, tu salud, tu fecha de nacimiento, tu edad, tu lugar de nacimiento y la foto que piden algunos formularios.
- **Otras personas:** tus contactos de emergencia. Son datos de otra persona, así que Alex nunca los rellena con los tuyos.

El [RGPD se aplica en Liechtenstein](https://www.linklaters.com/en/insights/data-protected/data-protected---liechtenstein) a través del Acuerdo EEE, y su [artículo 9](https://dsgvo-gesetz.de/art-9-dsgvo/) trata datos como la salud, la religión, el origen étnico y la afiliación sindical como una categoría especial. La Datenschutzstelle lo supervisa.

Cuando un formulario pregunta por alguno de estos datos, Alex deja el campo vacío y lo lista en **«Rellena estos campos tú antes de enviar»**, con la etiqueta del propio campo, como «Anrede» o «AHV-Nummer». Tú escribes esas respuestas en la ventana del navegador antes de pulsar el botón de envío.

¿Por qué no guardarlos una vez y rellenarlos siempre? Porque son justo los datos que menos querrías que se filtraran, y los más fáciles de equivocar sin que te des cuenta:

- **Los números de identidad, los datos bancarios y las fechas de nacimiento nunca se guardan.** Creamos Alex para que no guarde nunca números de documentos oficiales, datos de pago ni fechas de nacimiento, y eso no cambia con esta versión. Alex reconoce tu AHV-Nummer, un IBAN y los números de documentos de identidad y pasaportes por su forma, sus dígitos de control o el nombre que los acompaña, y nunca los guarda. Lo que Alex nunca guarda no puede filtrarse de los datos de Alex, y Alex tampoco los rellena por ti.
- **Las respuestas a preguntas delicadas tampoco se guardan.** Cuando Alex reconoce una pregunta sobre tu nacionalidad, tu estado civil, tu religión u otro de estos temas, nunca guarda tu respuesta y nunca pide a un modelo de IA que redacte una.
- **Las respuestas de igualdad de oportunidades de EE. UU. se quedan en los formularios de EE. UU.** Si guardaste respuestas a las preguntas voluntarias de autoidentificación de EE. UU., Alex solo las usa en formularios de empleos que sitúa en Estados Unidos. Una pregunta sobre tu género u origen étnico en un formulario en Liechtenstein siempre la respondes tú.

Los datos que Alex sí guarda se quedan en tu ordenador, en una base de datos cifrada donde tu sistema lo admite. Los modelos de IA ven marcadores como `{{phone.primary}}` en lugar de tus datos de contacto y direcciones, y Alex pone los valores reales en tu ordenador. La [página de privacidad desde el diseño](/privacy-by-design) explica cómo funciona.

## Alex sigue sin enviar nunca tu solicitud

Nada de esta versión cambia la regla más importante: **Alex nunca envía una solicitud.** Alex se detiene antes del botón final (como «Absenden»), te muestra lo que rellenó y de dónde viene cada respuesta, y lista lo que aún debes rellenar tú. Lo revisas todo en la ventana del navegador y pulsas el botón cuando estés listo.

El agente del navegador también es opcional: Alex sigue redactando tu currículum y tu carta a medida si prefieres rellenar los formularios a mano.

## Aún sin revisar por alguien en Liechtenstein

Construimos la compatibilidad con Liechtenstein a partir de fuentes públicas: AHV-IV-FAK, Linklaters y RGPD. Cada fuente figura en el código de Alex con la fecha en que la consultamos. Las etiquetas en alemán e inglés aún no las ha revisado nadie que viva en Liechtenstein y rellene estos formularios.

«Estos datos de Liechtenstein aún no los ha revisado una persona que viva allí.» Por eso «Tus datos» muestra esta nota cuando Liechtenstein es tu país de residencia. Junto a ella hay un enlace **Informar de un problema**. Abre tu propia aplicación de correo con un mensaje para nosotros; Alex no envía nada por sí solo.

Si vives en Liechtenstein y algo parece incorrecto, cuéntanoslo. Un correo de una línea con la etiqueta del campo ayuda.

## Qué viene después

En la misma versión llegan [Alemania](/blog/alex-in-germany), [Austria](/blog/alex-in-austria), [Suiza](/blog/alex-in-switzerland), [Luxemburgo](/blog/alex-in-luxembourg) y [Bélgica](/blog/alex-in-belgium), cada uno con su propia entrada, así que Alex ya funciona para solicitudes en los seis países. Desde Alex 2.3.0 también funciona en Francia, Mónaco, Canadá, Haití, Costa de Marfil y Senegal, y después se han sumado más países francófonos.

## En resumen

Alex ahora rellena formularios de solicitud en Liechtenstein con tu nombre, correo electrónico, teléfono, el sueldo que quieres, y tu calle, número, código postal y localidad, en alemán o inglés. Alex deja en tus manos el tratamiento, los números de identidad, los datos bancarios, la nacionalidad, el estado civil, la religión, la salud, la foto, los contactos de emergencia y la fecha de nacimiento, y nunca guarda tus números de identidad, datos bancarios ni fecha de nacimiento. Alex sigue sin pulsar nunca el botón de envío.

[Descarga Alex](/download) para probarlo en tu próxima solicitud en Liechtenstein, y lee en la [página de privacidad desde el diseño](/privacy-by-design) cómo Alex mantiene tus datos en tu ordenador.
