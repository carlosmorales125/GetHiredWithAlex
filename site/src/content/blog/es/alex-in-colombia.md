---
title: Alex ya rellena solicitudes de empleo en Colombia
description: 'Alex rellena formularios de empleo colombianos: barrio, municipio y departamento. Tu cédula, tu EPS y otros datos personales quedan contigo.'
date: 2026-12-24
author: Quanhex
tags:
  - privacidad
  - currículums
translationKey: alex-in-colombia
translatedFrom:
  language: en
  hash: 7b52c7e1ea9233e3
draft: false
---

Alex ya podía redactar tu hoja de vida y tu carta de presentación en español, pero rellenar un formulario de solicitud colombiano seguía siendo cosa tuya. Esos formularios piden más que uno de EE. UU.: el tipo y número de documento, el barrio, el municipio y el departamento, y a menudo la EPS, el fondo de pensiones, el RH y el estrato.

Esta versión cambia eso. Alex rellena lo que tus datos permiten responder y te devuelve el resto a propósito. Te contamos qué funciona, qué deja Alex en tus manos y por qué, y cómo puedes ayudar.

## Lo que ya funciona en las solicitudes en Colombia

**Tus datos, con Colombia como país de residencia.** En Configuración, o durante la primera puesta en marcha, puedes elegir Colombia como el país donde vives. Alex te avisa entonces cuando un número de teléfono no parece colombiano, y te pide la dirección con el barrio, la ciudad, el departamento y el código postal.

**Alex sabe cuándo un empleo está en Colombia.** Alex deduce el país de un empleo por la ubicación de la oferta, como «Bogotá», «Medellín» o «Bucaramanga, Santander». «CO» es también el código de Colorado, así que «Bogotá, CO» es Colombia y «Denver, CO» es Estados Unidos. Unos pocos nombres, como Cartagena o Armenia, son también lugares de otros países: si no llevan nada al lado, Alex no adivina.

**Tu dirección, como se escribe en Colombia.** «Carrera 7 # 71-21, Apto 502» va a «Dirección» tal como la escribiste. «Barrio» se rellena con Tus datos, «Municipio» recibe tu ciudad y «Departamento» recibe tu departamento, como Antioquia, no el número de tu apartamento.

**Qué más rellena Alex.** Cuando eliges «Rellénalo por mí», Alex rellena tus nombres, tus apellidos, tu correo, tu celular y el sueldo al que aspiras. Un campo sobre tu salario actual o el último lo respondes tú; Alex nunca pone ahí el sueldo al que aspiras. Junto a cada respuesta, la revisión indica de dónde salió.

**Tu hoja de vida.** Los currículums exportados para un empleo en Colombia usan papel tamaño carta, el [que figura para Colombia en los datos regionales de Unicode](https://raw.githubusercontent.com/unicode-org/cldr-json/main/cldr-json/cldr-core/supplemental/measurementData.json), salvo que hayas elegido otro tamaño en Configuración. Los consejos sobre la foto no coinciden: [El Colombiano](https://www.elcolombiano.com/empleos/contenidos/como-debe-hacer-una-hoja-de-vida-efectiva-para-encontrar-empleo-FO28405770) dice que no siempre hace falta, pero que se puede incluir, mientras que un cazatalentos citado por [Portafolio](https://www.portafolio.co/economia/empleo/este-es-el-secreto-de-una-buena-hoja-de-vida-627721) aconseja no ponerla. Alex no la incluye, y la revisión te recuerda que la añadas tú si el empleador la espera. Alex no rellena el Formato Único de Hoja de Vida que piden los empleos públicos.

## Lo que Alex deja en tus manos, y por qué

- **Números de identificación y datos bancarios:** tu cédula de ciudadanía o de extranjería, tu tarjeta de identidad, tu PPT, tu NIT o RUT, los números de tu pasaporte, de tu libreta militar y de tu licencia de conducir, dónde y cuándo se expidió tu documento, y tu cuenta bancaria.
- **Quién eres:** tu género, tu nacionalidad, tu etnia, tu religión, tus ideas políticas, tu afiliación sindical y tu orientación sexual.
- **Tu salud y tu familia:** tu RH, una discapacidad, un embarazo, tu fecha y lugar de nacimiento, tu edad, tu estado civil y tus hijos.
- **Tu situación:** tu EPS, tu fondo de pensiones, tu ARL y tu caja de compensación, tu estrato, si eres víctima del conflicto armado, los informes de crédito, los antecedentes penales y el servicio militar.

La ley colombiana trata con cuidado muchos de estos datos. La [Ley 1581 de 2012](https://normograma.dian.gov.co/dian/compilacion/docs/ley_1581_2012.htm) considera sensibles los datos sobre origen étnico, política, religión, afiliación sindical, salud y vida sexual, y el [Decreto 1377 de 2013](https://normograma.dian.gov.co/dian/compilacion/docs/decreto_1377_2013.htm) dice que nada puede condicionarse a que los des. La [Ley 2114 de 2021](https://normograma.mintic.gov.co/mintic/compilacion/docs/ley_2114_2021.htm) prohíbe las pruebas de embarazo como requisito para un empleo y las preguntas de entrevista sobre planes de tener hijos. El resto de la lista es una regla de Alex.

Cuando un formulario pregunta algo de esto, Alex deja el campo vacío y lo añade a **«Rellena estos campos tú antes de enviar»**, con la etiqueta del propio formulario. Esas respuestas las escribes tú, en la ventana del navegador.

Creamos Alex para que no guarde nunca números de documentos oficiales, datos de pago ni fechas de nacimiento. La cédula no tiene ningún dígito de control del que hayamos encontrado una fuente, y sus diez cifras parecen un número de teléfono, así que Alex la reconoce por su nombre: «CC 1.023.456.789» no se guarda nunca, mientras que las mismas cifras solas parecen un número cualquiera. Un NIT escrito con su dígito de verificación tras un guion se reconoce por sí solo.

Los datos que Alex sí guarda se quedan en tu computadora, en una base de datos cifrada si tu sistema lo permite. Los modelos de IA ven marcadores en lugar de tus datos de contacto y tu dirección. La [página de privacidad por diseño](/privacy-by-design) explica cómo funciona.

## Alex sigue sin enviar nunca tu solicitud

**Alex nunca envía una solicitud.** Alex se detiene antes del botón final (como «Enviar hoja de vida» o «Postularme»), te muestra lo que se rellenó y enumera lo que queda para ti. Pulsas el botón de envío cuando quieras. El agente de navegador también es opcional: puedes presentar tu solicitud a mano con los documentos que redacta Alex.

## Todavía sin revisar por alguien en Colombia

Preparamos la compatibilidad con Colombia a partir de fuentes públicas, como las leyes citadas y la regla de la DIAN para el dígito de verificación del NIT. Cada una figura en el código de Alex con la fecha en que la leímos. Nadie que viva en Colombia y rellene estos formularios ha revisado todavía las etiquetas.

Por eso Tus datos muestra una nota cuando Colombia es tu país de residencia, con un enlace **Informar de un problema**, que abre tu propia aplicación de correo con un mensaje para nosotros; Alex no envía nada. Un correo de una línea con la etiqueta del campo ya ayuda.

## Lo que viene

Alex ya funciona también con solicitudes de empleo en [España](/blog/alex-in-spain), [México](/blog/alex-in-mexico), [Argentina](/blog/alex-in-argentina), [Chile](/blog/alex-in-chile) y [Perú](/blog/alex-in-peru), todos en la misma versión, y antes ya lo hacía en [Guinea Ecuatorial](/blog/alex-in-equatorial-guinea). Desde la versión 2.2.0, Alex también funciona en El Salvador, Honduras, Nicaragua, Panamá, Paraguay y Venezuela.

## En resumen

Ahora Alex rellena los formularios de empleo colombianos con tu nombre, tu correo, tu celular, el sueldo al que aspiras y tu dirección con el barrio, el municipio y el departamento. La cédula, el NIT, la EPS, el RH, el estrato y otras respuestas personales quedan en tus manos, y Alex nunca pulsa el botón de envío.

[Descarga Alex](/download) para tu próxima solicitud en Colombia, y lee en la [página de privacidad por diseño](/privacy-by-design) cómo Alex mantiene tus datos en tu computadora.
