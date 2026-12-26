---
title: Alex ya funciona con solicitudes de empleo en Timor-Leste
description: 'Alex rellena formularios de Timor-Leste en portugués o inglés. En un formulario en tetun, los campos y botones que Alex no sabe leer quedan para ti.'
date: 2026-12-20
author: Quanhex
tags:
  - privacidad
  - currículums
translationKey: alex-in-timor-leste
translatedFrom:
  language: en
  hash: 04498c796bf88ae3
draft: false
---

Alex ya escribía tu currículum y tu carta de presentación adaptados al puesto, pero el formulario de solicitud de un empleo en Timor-Leste lo rellenabas tú. Allí los formularios pueden estar en portugués, en inglés o en tetun. Además del nombre y la dirección, suelen pedir tu município, tu posto administrativo y tu suco, tu BI, el número de tu tarjeta de elector y tu estado civil.

Esta versión cambia eso para los formularios en portugués y en inglés. Te contamos qué funciona, qué pasa con un formulario en tetun, qué deja Alex en tus manos, qué no reconoce todavía y cómo puedes ayudar.

## Lo que ya funciona en las solicitudes en Timor-Leste

**Tus datos, con Timor-Leste como país de residencia.** En Configuración, o durante la primera puesta en marcha, puedes elegir Timor-Leste como el país donde vives. Alex revisa entonces los números de teléfono y te avisa si alguno no parece timorense. Alex no tiene un formato de dirección propio para Timor-Leste, así que Tus datos te pide la calle, la localidad, la región y el código postal, como para cualquier país sin formato propio.

**Alex sabe cuándo un empleo está en Timor-Leste.** Al añadir un empleo, Alex deduce el país por la ubicación de la oferta, como Dili, Baucau o Maliana, y por el sitio web, como una dirección que termina en `.tl`. «Timor» a secas no sitúa nada, porque la isla la comparten Timor-Leste e Indonesia.

**El portugués de Portugal, no el de Brasil.** Para un empleo en Timor-Leste, Alex lee los formularios en portugués como portugués europeo, sea cual sea la etiqueta de idioma de la oferta, así que «Apelido» es tu apellido. Si dejas que Alex elija el idioma de los documentos, una oferta en portugués recibe un currículum y una carta de presentación en portugués europeo.

**Qué rellena Alex.** En un formulario en portugués o en inglés, cuando eliges «Rellénalo por mí», Alex completa los campos que tienen una respuesta clara en Tus datos: tu nombre de pila («Nome»), tus apellidos («Apelido»), tu correo, tu teléfono, el sueldo al que aspiras, y tu calle y tu localidad. «Município», «Posto administrativo» y «Suco» se te preguntan: Alex no los guarda, y ningún modelo de IA puede adivinar cuál de tus datos corresponde ahí. En un campo de teléfono de un empleo en Timor-Leste, un móvil como «7721 2345», «+670 7721 2345» o «00670 7721 2345» se toma como teléfono. Junto a cada respuesta, la revisión indica de dónde salió.

**Tu currículum.** Los currículums exportados para un empleo en Timor-Leste usan [papel A4, como en la mayoría de los países fuera de Norteamérica](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), salvo que hayas elegido otro tamaño en Configuración. No encontramos ninguna fuente sobre si los empleadores de allí esperan una foto o la fecha de nacimiento en el currículum, así que la revisión no añade ninguna nota y Alex no incluye ninguna de las dos.

## Con un formulario en tetun

El tetun es una de las lenguas oficiales de Timor-Leste, pero Alex todavía no sabe leerlo en los formularios. Alex solo lee los botones de un formulario en idiomas cuyas palabras para «enviar» hemos comprobado, y no tenemos palabras comprobadas en tetun.

Así que, con un formulario en tetun:

- **Los campos que Alex no entiende se te preguntan.** Alex te pregunta por cada campo cuya etiqueta no comprende. Un modelo de IA aún puede colocar uno de tus datos en ese campo a partir de su etiqueta; la revisión marca ese campo como **«Identificado por la IA»**, para que lo compruebes.
- **Alex no pulsa ningún botón en tetun.** Cuando la única forma de avanzar es un botón en tetun, como «Haruka», Alex se detiene, te lo dice, y el clic te corresponde a ti. Así se respeta la regla más importante: un botón que Alex no sabe leer podría ser el que envía tu solicitud.

En la práctica, un formulario en tetun lo rellenas casi todo tú. Los formularios en portugués y en inglés se rellenan como se describe más arriba.

## Lo que Alex deja en tus manos, y por qué

Esto no lo responde Alex por ti:

- **Números de identificación y datos bancarios:** tu BI (Bilhete de Identidade), el número de tu tarjeta de elector (cartão eleitoral, n.º de eleitor), tu NIF, los números de tu pasaporte y de tu permiso de conducir, y tus datos bancarios.
- **Quién eres:** tu Tratamento (Sr., Sra.), tu género, tu nacionalidad, tu permiso de residencia o visado, tu origen étnico, tu religión, tus ideas políticas, tu afiliación sindical y tu orientación sexual.
- **Familia:** tu estado civil, tus hijos y los nombres de tus padres (filiação).
- **Salud y nacimiento:** una discapacidad, tu salud, un embarazo, tu fecha y lugar de nacimiento, tu edad y la foto que piden algunos formularios.
- **Tu pasado y otras personas:** los antecedentes penales, el servicio militar y tus contactos de emergencia.

Encontramos poca legislación en la que apoyarnos. La Ley del Trabajo (Lei n.º 4/2012) garantiza a todos los trabajadores, hombres y mujeres, igualdad de oportunidades y de trato en el acceso al empleo, según [el resumen de FAOLEX](https://faolex.fao.org/en/documents/LEX-FAOC197403/law-on-labour-no-4-2012-tls-2012); no pudimos acceder al texto de la ley, y no encontramos ninguna ley de protección de datos. Así que la lista anterior se basa en una regla de Alex para todos los países.

Cuando un formulario pregunta algo de esto, Alex deja el campo vacío y lo añade a **«Rellena estos campos tú antes de enviar»**, con la etiqueta del propio formulario, como «N.º do BI» o «Cartão eleitoral». Esas respuestas las escribes tú, en la ventana del navegador, antes de pulsar el botón de envío. Creamos Alex para que no guarde nunca números de documentos oficiales, datos de pago ni fechas de nacimiento. Alex no guarda las respuestas a estas preguntas sensibles y nunca pide a un modelo de IA que redacte una. Las respuestas de igualdad de oportunidades de EE. UU. se quedan en los formularios de EE. UU.

Los datos que Alex sí guarda se quedan en tu computadora, en una base de datos cifrada si tu sistema lo permite, y los modelos de IA ven marcadores en lugar de tus datos de contacto y tu dirección. La [página de privacidad por diseño](/privacy-by-design) explica cómo funciona.

## Lo que Alex todavía no sabe reconocer

No encontramos ninguna fuente sobre el formato del número del BI, de la tarjeta de elector o del NIF timorenses. Por eso Alex solo conoce estos números por su nombre.

En un formulario en portugués o en inglés, un campo con la etiqueta «N.º do BI», «Cartão eleitoral», «Voter ID» o «NIF» siempre queda para ti. En el texto que escribes en Alex, como una respuesta que guardas, Alex rechaza uno de estos números solo si va justo después de su nombre, en portugués o en inglés: «BI n.º 1234567» o «Voter ID: 12345678» no se guardan nunca. Las mismas cifras sueltas, sin nada que las nombre, a Alex le parecen un número cualquiera. Si escribes uno de estos números en Alex, nómbralo o, mejor aún, no lo escribas.

## Alex sigue sin enviar nunca tu solicitud

**Alex nunca envía una solicitud.** Se detiene antes del botón final (como «Enviar candidatura», o cualquier botón que no sepa leer), te muestra lo que rellenó y de dónde salió cada respuesta, y enumera lo que aún te falta por rellenar. Pulsas el botón de envío cuando estés listo. El agente de navegador también es opcional: si prefieres rellenar los formularios a mano, Alex sigue escribiendo tu currículum y tu carta de presentación adaptados al puesto.

## Todavía sin revisar por alguien en Timor-Leste

La compatibilidad con Timor-Leste se apoya en pocas fuentes: el resumen de FAOLEX de la Ley del Trabajo y listas públicas de números de teléfono, según las cuales los móviles timorenses empiezan por 73 a 78. Alex también toma como móviles los números que empiezan por 72, algo que no hemos confirmado. Cada fuente figura en el código de Alex con la fecha en que la consultamos. Las etiquetas en portugués e inglés aún no las ha revisado nadie que viva en Timor-Leste.

Por eso Tus datos muestra una nota cuando Timor-Leste es tu país de residencia: «Estos datos de Timor-Leste aún no los ha revisado una persona que viva allí.» Al lado hay un enlace **Informar de un problema**, que abre tu propia aplicación de correo con un mensaje para nosotros; Alex no envía nada. Si vives en Timor-Leste y algo no te cuadra, avísanos. Y si rellenas formularios de empleo en tetun y puedes decirnos qué palabras usan sus botones, nos ayudarías a que algún día Alex pueda leerlos.

## Lo que viene

Timor-Leste no llega solo. Alex 1.5.0 trae en la misma versión [Portugal](/blog/alex-in-portugal), [Angola](/blog/alex-in-angola), [Mozambique](/blog/alex-in-mozambique), [Cabo Verde](/blog/alex-in-cape-verde), [Guinea-Bisáu](/blog/alex-in-guinea-bissau), [Santo Tomé y Príncipe](/blog/alex-in-sao-tome-and-principe) y [Guinea Ecuatorial](/blog/alex-in-equatorial-guinea), cada uno con su propio artículo. Con [Brasil](/blog/alex-in-brazil), Alex ya funciona con solicitudes de empleo en los nueve países donde el portugués es lengua oficial. Desde entonces se han sumado países de habla española, y los de habla francesa están en camino.

## En resumen

Ahora Alex rellena los formularios de solicitud de Timor-Leste en portugués o inglés con tu nombre, tu correo, tu teléfono, el sueldo al que aspiras, y tu calle y tu localidad; «Município», «Posto administrativo» y «Suco» se te preguntan. En un formulario en tetun, Alex te pregunta los campos que no sabe leer y se detiene ante los botones en tetun. Tu BI, tu tarjeta de elector y otros números de identificación, los datos bancarios, la fecha de nacimiento y otras preguntas personales quedan en tus manos, y Alex nunca pulsa el botón de envío.

[Descarga Alex](/download) para tu próxima solicitud en Timor-Leste.
