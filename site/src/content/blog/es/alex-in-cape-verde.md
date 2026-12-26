---
title: Alex ya funciona con solicitudes de empleo en Cabo Verde
description: 'Alex rellena formularios caboverdianos en portugués o inglés, con tu código postal, tu localidad y tu isla. Tu CNI y tu NIF quedan contigo.'
date: 2026-12-20
author: Quanhex
tags:
  - privacidad
  - currículums
translationKey: alex-in-cape-verde
translatedFrom:
  language: en
  hash: d2551fbb97bfd1dd
draft: false
---

Con Alex ya podías tener un currículum y una carta de presentación a la medida del puesto, pero el formulario de solicitud de un empleo en Cabo Verde lo rellenabas tú. Los formularios caboverdianos están en portugués y, a veces, en inglés. Dentro de la dirección piden la isla («Ilha») y el concelho, y con frecuencia también tu CNI, tu NIF, tu fecha de nacimiento y tu estado civil.

Esta versión lo cambia. Alex rellena ahora los campos que tus datos permiten contestar y te devuelve el resto de forma deliberada. Aquí tienes qué funciona, qué te deja Alex, qué no reconoce todavía y cómo puedes echarnos una mano.

## Lo que ya funciona en las solicitudes en Cabo Verde

**Tus datos, con Cabo Verde como país de residencia.** En Configuración, o en la primera puesta en marcha, puedes elegir Cabo Verde como el país donde vives. A partir de ahí, Alex revisa los números de teléfono y te avisa cuando uno no tiene pinta de ser caboverdiano. En Tus datos, una dirección caboverdiana tiene campos propios para la calle, el código postal de cuatro cifras, la localidad y la isla; el campo de la isla se llama «Isla».

**Alex sabe cuándo un empleo está en Cabo Verde.** Al añadir un empleo, Alex deduce el país por la ubicación de la oferta, como Praia o Mindelo, y por el sitio web, como una dirección que acaba en `.cv`. El nombre de una isla por sí solo, como «Sal» o «Santiago», no sitúa nada, porque esos nombres existen en otros lugares; «Santiago, Cabo Verde», sí.

**El portugués de Portugal, no el de Brasil.** Para un empleo en Cabo Verde, Alex lee los formularios en portugués como portugués europeo, con independencia de la etiqueta de idioma de la oferta, de modo que «Apelido» es tu apellido. Si dejas que Alex elija el idioma de los documentos, una oferta en portugués recibe un currículum y una carta en portugués europeo.

**Qué rellena Alex.** Cuando eliges «Rellénalo por mí», Alex completa los campos que tienen respuesta clara en Tus datos: tu nombre de pila («Nome»), tus apellidos («Apelido»), tu correo, tu teléfono, el sueldo al que aspiras y tu dirección, con «Código Postal», la localidad y la «Ilha». El «Concelho» te lo pregunta, porque no lo guarda. En un campo de teléfono de un empleo en Cabo Verde, un número de siete cifras que empieza por 5 o por 9, como «991 12 34», «+238 991 12 34» o «00238 991 12 34», se toma como teléfono. Junto a cada respuesta, la revisión indica su origen.

**Tu currículum.** Los currículums exportados para un empleo en Cabo Verde usan [papel A4, como en la mayoría de los países fuera de Norteamérica](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), salvo que hayas elegido otro tamaño en Configuración. No encontramos ninguna fuente fiable sobre si los empleadores caboverdianos esperan una foto o la fecha de nacimiento en el currículum, así que la revisión no añade ninguna nota y Alex deja fuera ambas cosas.

## Lo que Alex deja en tus manos, y por qué

Esto no lo responde Alex por ti:

- **Números de identificación y datos bancarios:** tu CNI (Cartão Nacional de Identificação), un BI antiguo, tu NIF, los números de tu pasaporte y de tu permiso de conducir, y tu IBAN, NIB u otros datos bancarios.
- **Quién eres:** tu Tratamento (Sr., Sra.), tu género, tu nacionalidad, tu permiso de residencia o visado, tu origen étnico, tu religión, tus ideas políticas, tu afiliación sindical y tu orientación sexual.
- **Familia:** tu estado civil, tus hijos y los nombres de tus padres (filiação).
- **Salud y nacimiento:** una discapacidad, tu salud, un embarazo, tu fecha y lugar de nacimiento, tu edad y la foto que piden algunos formularios.
- **Tu pasado y otras personas:** los antecedentes penales, el servicio militar y tus contactos de emergencia.

La ley caboverdiana de protección de datos, la [Lei n.º 133/V/2001](https://www.afapdp.org/wp-content/uploads/2018/05/Cap-vert-Lei-n°133-V-2001-do-22-janeiro-2001.pdf), prohíbe tratar datos sobre convicciones políticas, filosóficas o ideológicas, fe religiosa, afiliación a un partido o a un sindicato, origen racial o étnico, vida privada, salud y vida sexual, salvo con el consentimiento expreso de la persona o cuando una ley lo permita (artículo 8). No pudimos leer el texto del Código del Trabajo, así que el resto de la lista responde a una regla de Alex para todos los países.

Si un formulario pregunta algo de esto, Alex deja el campo vacío y lo apunta en **«Rellena estos campos tú antes de enviar»**, con la etiqueta del propio formulario, como «CNI» o «Estado civil». Tú escribes esas respuestas en la ventana del navegador antes de pulsar el botón de envío. Creamos Alex para que no guarde nunca números de documentos oficiales, datos de pago ni fechas de nacimiento. Alex no guarda las respuestas a estas preguntas sensibles y no pide a ningún modelo de IA que redacte una. Las respuestas de igualdad de oportunidades de EE. UU. se quedan en los formularios de EE. UU.

Los datos que Alex sí guarda se quedan en tu computadora, en una base de datos cifrada si tu sistema lo permite, y los modelos de IA ven marcadores en lugar de tus datos de contacto y tu dirección. La [página de privacidad por diseño](/privacy-by-design) explica cómo funciona.

## Lo que Alex todavía no sabe reconocer

No hallamos ninguna fuente oficial sobre el formato o el dígito de control del CNI, del BI ni del NIF caboverdiano. Por eso Alex solo reconoce estos números por su nombre.

En un formulario, un campo con la etiqueta «CNI», «NIF», «N.º do BI» o «Número do passaporte» siempre queda para ti. En el texto que escribes en Alex, como una respuesta que guardas, Alex rechaza uno de estos números solo si va justo después de su nombre: «CNI: 1234567», «BI-1234567» o «Passaporte n.º …» no se guardan nunca. Las mismas cifras sueltas, sin nada que las nombre, le parecen a Alex un número cualquiera. Si escribes uno de estos números en Alex, pon su nombre delante o, mejor aún, no lo escribas.

## Alex sigue sin enviar nunca tu solicitud

**Alex nunca envía una solicitud.** Se detiene antes del botón final (como «Enviar candidatura»), te muestra lo que rellenó y de dónde salió cada respuesta, y enumera lo que aún debes completar. Tú pulsas el botón de envío cuando estés listo. El agente de navegador también es opcional: si prefieres rellenar los formularios a mano, Alex sigue escribiendo tu currículum y tu carta de presentación adaptados al puesto.

## Todavía sin revisar por alguien en Cabo Verde

Para Cabo Verde partimos de pocas fuentes públicas: la ley de protección de datos, la [ficha del Código del Trabajo en NATLEX](https://natlex.ilo.org/dyn/natlex2/r/natlex/fe/details?p3_isn=78217) y listas públicas de números de teléfono caboverdianos. Cada una figura en el código de Alex con la fecha en que la consultamos. Las etiquetas en portugués e inglés todavía no las ha revisado nadie que viva en Cabo Verde.

Por eso Tus datos muestra una nota cuando Cabo Verde es tu país de residencia: «Estos datos de Cabo Verde aún no los ha revisado una persona que viva allí.» Al lado hay un enlace **Informar de un problema**, que abre tu propia aplicación de correo con un mensaje para nosotros; Alex no envía nada. Si vives en Cabo Verde y algo no te cuadra, avísanos, y si conoces una fuente oficial sobre el número del CNI, mejor todavía.

## Lo que viene

Cabo Verde no llega solo. Alex 1.5.0 trae en la misma versión [Portugal](/blog/alex-in-portugal), [Angola](/blog/alex-in-angola), [Mozambique](/blog/alex-in-mozambique), [Guinea-Bisáu](/blog/alex-in-guinea-bissau), [Santo Tomé y Príncipe](/blog/alex-in-sao-tome-and-principe), [Timor-Leste](/blog/alex-in-timor-leste) y [Guinea Ecuatorial](/blog/alex-in-equatorial-guinea), cada uno con su propio artículo. Junto con [Brasil](/blog/alex-in-brazil), Alex funciona ya con solicitudes de empleo en los nueve países donde el portugués es lengua oficial. Desde entonces se han sumado países de habla española, y los de habla francesa están en camino.

## En resumen

Ahora Alex rellena los formularios de solicitud caboverdianos, en portugués o inglés, con tu nombre, tu correo, tu teléfono, el sueldo al que aspiras y tu dirección con su código postal, su localidad y su isla. Tu CNI y otros números de identificación, los datos bancarios, el estado civil, la fecha de nacimiento y otras preguntas personales quedan en tus manos, y Alex nunca pulsa el botón de envío.

[Descarga Alex](/download) para tu próxima solicitud en Cabo Verde.
