---
title: Alex ya rellena solicitudes de empleo en Perú
description: Alex rellena formularios de empleo peruanos, con tu distrito y tu departamento. Tu DNI, tu RUC y otros datos personales quedan contigo.
date: 2026-12-24
author: Quanhex
tags:
  - privacidad
  - currículums
translationKey: alex-in-peru
translatedFrom:
  language: en
  hash: 6112538c23e757a1
draft: false
---

Alex ya podía redactar tu currículum y tu carta de presentación en español, pero rellenar un formulario de solicitud peruano seguía siendo cosa tuya. Esos formularios piden el DNI, una dirección en tres niveles (distrito, provincia y departamento), el sistema de pensiones y, a menudo, tu último sueldo junto al que pretendes.

Esta versión cambia eso. Alex rellena lo que tus datos permiten responder y te devuelve el resto a propósito. Te contamos qué funciona, qué deja Alex en tus manos y por qué, y cómo puedes ayudar.

## Lo que ya funciona en las solicitudes en Perú

**Tus datos, con Perú como país de residencia.** En Configuración, o durante la primera puesta en marcha, puedes elegir Perú como el país donde vives. Alex te avisa entonces cuando un número de teléfono no parece peruano, y te pide la dirección con el distrito, la ciudad, el departamento y el código postal.

**Alex sabe cuándo un empleo está en Perú.** Alex deduce el país de un empleo por la ubicación de la oferta, como «Lima», «Arequipa» o «Trujillo, Perú», y por los sitios web cuya dirección termina en `.pe`. «Lima, Ohio» sigue siendo Estados Unidos. «Trujillo» por sí solo es un lugar en varios países, así que Alex no adivina.

**Distrito y departamento, nunca confundidos.** «Dirección» recibe tu calle y número; «Distrito», tu distrito; y «Departamento», tu departamento. Tus datos no guarda la provincia, así que Alex te la pregunta en lugar de poner el departamento. Si no has guardado tu distrito, Alex también te lo pregunta, y nunca lo deduce de tu calle.

**El sueldo al que aspiras, no el que tenías.** «Pretensión salarial» recibe el sueldo al que aspiras, tomado de Tus datos. Un campo sobre tu sueldo actual o el último, como «Última remuneración», se te pregunta siempre.

**Qué más rellena Alex.** Cuando eliges «Rellénalo por mí», Alex rellena tus nombres, tus apellidos, tu correo y tu celular. Junto a cada respuesta, la revisión indica de dónde salió.

**Tu currículum.** Los currículums exportados para un empleo en Perú usan [papel A4](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), salvo que hayas elegido otro tamaño en Configuración. No encontramos ninguna fuente fiable sobre si los empleadores en Perú esperan una foto o la fecha de nacimiento, así que la revisión no añade ninguna nota y Alex no incluye ninguna de las dos.

## Lo que Alex deja en tus manos, y por qué

- **Números de identificación y datos bancarios:** tu DNI, tu carné de extranjería, tu RUC, los números de tu pasaporte y de tu licencia de conducir (brevete), tu código de pensiones (CUSPP), y tu cuenta bancaria o CCI.
- **Quién eres:** tu género, tu nacionalidad, tu etnia, tu religión, tus ideas políticas, tu afiliación sindical y tu orientación sexual.
- **Tu salud y tu familia:** una discapacidad o tu carné del CONADIS, tu tipo de sangre, un embarazo, tu fecha y lugar de nacimiento, tu edad, tu estado civil y tus hijos.
- **Tu situación:** tu sistema de pensiones (AFP u ONP), los informes de crédito, los antecedentes policiales y penales, y el servicio militar.

Aquí la ley peruana está de tu lado. La [Ley 26772](https://faolex.fao.org/docs/pdf/per201903.pdf) dice que una oferta de empleo no puede contener requisitos que discriminen por raza, sexo, religión, opinión, origen, condición económica, política, estado civil o edad, entre otros motivos. [El Peruano](https://elperuano.pe/noticia/310203-buscas-empleo-conoce-que-preguntas-pueden-vulnerar-tus-derechos-en-una-entrevista-laboral) recoge el consejo de la inspección del trabajo de que en una entrevista no se debería preguntar por tus hijos, tu estado civil, tu origen, tu religión, tu edad o una discapacidad. Y la [Ley 29733](https://faolex.fao.org/docs/pdf/per170923.pdf) cuenta tus ingresos entre los datos sensibles, junto con tu salud, tu origen y tus creencias. El resto de la lista es una regla de Alex.

Cuando un formulario pregunta algo de esto, Alex deja el campo vacío y lo añade a **«Rellena estos campos tú antes de enviar»**, con la etiqueta del propio formulario. Esas respuestas las escribes tú, en la ventana del navegador.

Creamos Alex para que no guarde nunca números de documentos oficiales, datos de pago ni fechas de nacimiento. Las ocho cifras de un DNI se parecen a muchos otros números, así que Alex lo reconoce por su nombre: «DNI 45678912» no se guarda nunca, mientras que las mismas cifras solas parecen un número cualquiera. El RUC de una persona, que contiene el DNI, se reconoce por sí solo gracias a su dígito de control.

Los datos que Alex sí guarda se quedan en tu computadora, en una base de datos cifrada si tu sistema lo permite. Los modelos de IA ven marcadores en lugar de tus datos de contacto y tu dirección. La [página de privacidad por diseño](/privacy-by-design) explica cómo funciona.

## Alex sigue sin enviar nunca tu solicitud

**Alex nunca envía una solicitud.** Alex se detiene antes del botón final (como «Postular» o «Enviar»), te muestra lo que se rellenó y enumera lo que queda para ti. Pulsas el botón de envío cuando quieras. El agente de navegador también es opcional: puedes presentar tu solicitud a mano con los documentos que redacta Alex.

## Todavía sin revisar por alguien en Perú

Preparamos la compatibilidad con Perú a partir de fuentes públicas, como las leyes citadas y la lista de tipos de documento de la administración tributaria. Cada una figura en el código de Alex con la fecha en que la leímos. No encontramos ningún texto oficial sobre el dígito de control del RUC, así que Alex usa la regla de una biblioteca de código abierto muy utilizada. Nadie que viva en Perú y rellene estos formularios ha revisado todavía las etiquetas.

Por eso Tus datos muestra una nota cuando Perú es tu país de residencia, con un enlace **Informar de un problema**, que abre tu propia aplicación de correo con un mensaje para nosotros; Alex no envía nada. Un correo de una línea con la etiqueta del campo ya ayuda.

## Lo que viene

Alex ya funciona también con solicitudes de empleo en [España](/blog/alex-in-spain), [México](/blog/alex-in-mexico), [Argentina](/blog/alex-in-argentina), [Chile](/blog/alex-in-chile) y [Colombia](/blog/alex-in-colombia), todos en la misma versión, y antes ya lo hacía en [Guinea Ecuatorial](/blog/alex-in-equatorial-guinea). Desde la versión 2.2.0, Alex también funciona en El Salvador, Honduras, Nicaragua, Panamá, Paraguay y Venezuela.

## En resumen

Ahora Alex rellena los formularios de empleo peruanos con tu nombre, tu correo, tu celular, el sueldo al que aspiras y tu dirección con el distrito y el departamento. La provincia y tu último sueldo se te preguntan. El DNI, el RUC, los datos de pensiones y otras respuestas personales quedan en tus manos, y Alex nunca pulsa el botón de envío.

[Descarga Alex](/download) para tu próxima solicitud en Perú, y lee en la [página de privacidad por diseño](/privacy-by-design) cómo Alex mantiene tus datos en tu computadora.
