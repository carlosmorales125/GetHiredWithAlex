---
title: Alex ya funciona con solicitudes de empleo en Alemania
description: 'Alex rellena formularios alemanes en alemán o inglés: Vorname, Name, calle y número por separado. Steuer-ID, IBAN y Anrede quedan contigo.'
date: 2026-12-19
author: Quanhex
tags:
  - privacidad
  - currículums
translationKey: alex-in-germany
translatedFrom:
  language: en
  hash: 26ff01445b4225fc
draft: false
---

Alex ya podía escribir tu currículum (Lebenslauf) y tu carta de presentación (Anschreiben) en alemán, pero rellenar un formulario de solicitud alemán era otra cosa. Los formularios alemanes dividen tu nombre en «Vorname» y un simple «Name» que significa el apellido. A menudo piden la calle y el número de la casa en dos campos, o en uno solo. Y muchos preguntan cosas que un formulario de EE. UU. nunca pregunta: tu Anrede (Herr o Frau), tu fecha de nacimiento, tu nacionalidad, tu Familienstand, tu Konfession y tu Steuer-ID.

Esta versión cambia eso. Alex ahora rellena lo que puede con tus datos y te devuelve el resto a propósito. Aquí tienes qué funciona, qué deja Alex en tus manos y por qué, y cómo puedes ayudar.

## Qué funciona para solicitudes en Alemania

**Tus datos, con Alemania como país de residencia.** En Configuración, o durante la primera configuración, puedes elegir Alemania como tu país de residencia. Alex comprueba entonces los números de teléfono y te avisa cuando un número no parece alemán. Una dirección alemana tiene campos propios para la calle, el número, el código postal (PLZ) de cinco cifras y la localidad.

**Alex sabe cuándo un empleo está en Alemania.** Cuando añades un empleo, Alex deduce su país a partir del lugar de trabajo del anuncio, como «Berlin» o «München», y del sitio web, como una dirección que termina en `.de`.

**Etiquetas de formulario en alemán e inglés.** Alex reconoce los campos de un formulario alemán en alemán y en inglés, como «Vorname», «PLZ» o «Gehaltsvorstellung» (salario deseado).

**Tu nombre.** Un campo llamado «Vorname» recibe tu nombre de pila. Un campo llamado solo «Name» junto a un «Vorname» recibe tu apellido, y uno llamado «Vollständiger Name» recibe ambos.

**Calle y número.** Cuando un formulario tiene «Straße» y «Hausnummer», cada campo recibe su parte («Musterstraße» y «12a»). Cuando tiene un solo campo para ambos, como «Straße und Hausnummer», Alex escribe primero la calle y luego el número.

**Qué rellena Alex.** Cuando eliges «Rellénalo por mí», Alex rellena los campos para los que tiene una respuesta clara en Tus datos: tu nombre, tu correo electrónico, tu número de teléfono, el salario que quieres y tu dirección con su código postal y localidad. Un campo para tu título académico («Dr.», «Prof.») lo pregunta Alex y nunca lo adivina. Un campo sobre el salario de tu empleo actual o anterior lo respondes tú; Alex nunca pone ahí el salario que quieres. Junto a cada respuesta, la revisión muestra de dónde salió.

**Tu currículum, para un empleo en Alemania.** Los currículums exportados para un empleo en Alemania usan [papel A4, como en la mayoría de los países fuera de Norteamérica](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), salvo que hayas elegido un tamaño de papel en Configuración. StepStone dice que [la foto no es obligatoria](https://www.stepstone.de/magazin/artikel/bewerbungsfoto), aunque en Alemania sigue siendo más la regla que la excepción, y que [dar la fecha de nacimiento es voluntario](https://www.stepstone.de/magazin/artikel/persoenliche-daten-lebenslauf). Por eso la revisión añade una nota para Alemania: si los empleadores de allí esperan una foto o la fecha de nacimiento, añádelas tú. Alex nunca guarda tu fecha de nacimiento y deja fuera ambas.

## Qué deja Alex en tus manos, y por qué

Algunas preguntas de los formularios alemanes tratan de quién eres, no de lo que sabes hacer. Alex no las responde por ti:

- **Números de identificación y datos bancarios:** tu Steuer-ID, tu número de la seguridad social (Sozialversicherungsnummer), los números de tu documento de identidad y de tu pasaporte, el número de tu permiso de conducir, y tu IBAN u otros datos bancarios.
- **Quién eres:** tu Anrede (Herr, Frau, divers), tu género, tu nacionalidad, tu permiso de residencia y tu religión o Konfession, incluido el Kirchensteuer.
- **Familia:** tu Familienstand, tus hijos y las preguntas sobre tus parientes.
- **Tu salud y tu nacimiento:** una Schwerbehinderung, tu salud, tu fecha de nacimiento, tu edad, tu lugar de nacimiento y la foto que piden algunos formularios.
- **Otras personas:** tus contactos de emergencia. Son datos de otra persona, así que Alex nunca los rellena con los tuyos.

La [guía para candidatos de la Agencia Federal contra la Discriminación](https://www.antidiskriminierungsstelle.gov.de/SharedDocs/downloads/DE/publikationen/Leitfaeden/leitfaden_fair_in_den_job.pdf?__blob=publicationFile&v=3) informa de que a los candidatos todavía se les pregunta por su edad, estado civil, nacionalidad, religión, una discapacidad grave, hijos y embarazo. Sin embargo, la [ley alemana de igualdad de trato (AGG)](https://dejure.org/gesetze/AGG/1.html) busca evitar la discriminación por origen étnico, sexo, religión o creencias, discapacidad, edad e identidad sexual, y el [artículo 9 del RGPD](https://dsgvo-gesetz.de/art-9-dsgvo/) trata datos como la salud, la religión, el origen étnico y la afiliación sindical como una categoría especial.

Cuando un formulario pregunta algo de esto, Alex deja el campo vacío y lo incluye en **«Rellena estos campos tú antes de enviar»**, con la etiqueta del propio formulario, como Anrede o Steuer-ID. Esas respuestas las escribes tú, en la ventana del navegador, antes de hacer clic en el botón de enviar.

¿Por qué no guardarlas una vez y rellenarlas siempre? Porque son justo los datos que menos querrías que se filtraran, y los más fáciles de equivocar sin que te des cuenta:

- **Los números de identificación, los datos bancarios y las fechas de nacimiento nunca se guardan.** Creamos Alex para que no guarde nunca números de documentos oficiales, datos de pago ni fechas de nacimiento, y eso no ha cambiado para Alemania. Alex reconoce un Steuer-ID, un número de la seguridad social y un IBAN por sus dígitos de control, y un número de documento de identidad o de pasaporte junto a su nombre, y nunca los guarda. Un número escrito como un teléfono en un campo de teléfono se toma como un teléfono. Lo que Alex nunca guarda no puede filtrarse de los datos de Alex, y Alex nunca lo rellena por ti.
- **Las respuestas a preguntas sensibles tampoco se guardan.** Cuando Alex reconoce que una pregunta pide tu nacionalidad, tu Familienstand, tu Konfession u otro de estos datos, nunca guarda tu respuesta ni pide a un modelo de IA que redacte una.
- **Las respuestas de igualdad de oportunidades de EE. UU. se quedan en los formularios de EE. UU.** Si guardaste respuestas a las preguntas voluntarias de autoidentificación de EE. UU., Alex solo las usa en formularios de empleos que sitúa en Estados Unidos. La pregunta de un formulario alemán sobre tu género o tu origen étnico siempre la respondes tú.

Los datos que Alex sí guarda se quedan en tu computadora, en una base de datos cifrada cuando tu sistema lo permite. Los modelos de IA ven marcadores como `{{phone.primary}}` en lugar de tus datos de contacto y tus direcciones, y Alex pone los valores reales en tu computadora. La [página de privacidad por diseño](/privacy-by-design) explica cómo funciona.

## Alex sigue sin enviar nunca tu solicitud

Nada de esta versión cambia la regla más importante: **Alex nunca envía una solicitud.** Alex se detiene antes del botón final (como «Absenden»), te muestra lo que rellenó y de dónde salió cada respuesta, y enumera lo que todavía tienes que rellenar tú. Revisas todo en la ventana del navegador y haces clic en el botón cuando estés listo.

El agente de navegador también es opcional: Alex sigue escribiendo tu currículum y tu carta de presentación adaptados si prefieres rellenar los formularios alemanes a mano.

## Aún sin revisar por alguien en Alemania

Construimos el soporte para Alemania a partir de fuentes públicas: la AGG, el RGPD, la guía y el formulario modelo de la Agencia Federal contra la Discriminación, la autoridad de protección de datos de Hamburgo, StepStone e Indeed, y descripciones del Steuer-ID y del número de la seguridad social. Cada fuente figura en el código de Alex con la fecha en que la consultamos. No encontramos una fuente fiable sobre el formato del número de pasaporte. Las etiquetas en alemán e inglés aún no las ha revisado alguien que viva en Alemania y rellene estos formularios.

Por eso Tus datos muestra una nota cuando Alemania es tu país de residencia: «Estos datos de Alemania aún no los ha revisado una persona que viva allí». Junto a ella hay un enlace **Informar de un problema**. Abre tu propia aplicación de correo con un mensaje para nosotros; Alex no envía nada.

Si vives en Alemania y algo parece incorrecto, cuéntanoslo, por favor. Un correo de una línea con la etiqueta del campo ayuda.

## Qué viene después

En la misma versión llegan [Austria](/blog/alex-in-austria), [Suiza](/blog/alex-in-switzerland), [Liechtenstein](/blog/alex-in-liechtenstein), [Luxemburgo](/blog/alex-in-luxembourg) y [Bélgica](/blog/alex-in-belgium), cada uno con su propia entrada, así que Alex ya funciona para solicitudes en los seis países. Desde Alex 2.3.0 también funciona en Francia, Mónaco, Canadá, Haití, Costa de Marfil y Senegal, y después se han sumado más países francófonos.

## En resumen

Alex ahora rellena los formularios de empleo alemanes con tu nombre (Vorname y Name), tu correo electrónico, tu número de teléfono, el salario que quieres y tu calle, número, código postal y localidad, en alemán o en inglés. Deja en tus manos tu Anrede, números de identificación, datos bancarios, nacionalidad, Familienstand, Konfession, salud, foto, contactos de emergencia y fecha de nacimiento, y nunca guarda tus números de identificación, tus datos bancarios ni tu fecha de nacimiento. Alex sigue sin hacer clic nunca en el botón de enviar.

[Descarga Alex](/download) para probar Alex en tu próxima solicitud en Alemania, y lee cómo Alex guarda tus datos en tu computadora en la [página de privacidad por diseño](/privacy-by-design).
