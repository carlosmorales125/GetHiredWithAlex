---
title: Alex ya funciona con solicitudes de empleo en Guinea-Bisáu
description: 'Alex rellena formularios de Guinea-Bisáu en portugués o inglés: tu nombre, tus datos de contacto y tu dirección. Tu BI y tu NIF quedan contigo.'
date: 2026-12-20
author: Quanhex
tags:
  - privacidad
  - currículums
translationKey: alex-in-guinea-bissau
translatedFrom:
  language: en
  hash: 9a2fcc134ffcf847
draft: false
---

Alex ya sabía escribir tu currículum y tu carta de presentación adaptados al puesto, pero si el empleo estaba en Guinea-Bisáu, el formulario de solicitud seguía siendo tarea tuya. Allí los formularios están en portugués, a veces en inglés, y además del nombre y la dirección suelen pedir tu BI, tu NIF, tu fecha de nacimiento, tu nacionalidad y tu religión.

Esta versión lo cambia. Alex rellena los campos que se pueden contestar con tus datos y te devuelve el resto de forma intencionada. Te explicamos qué funciona, qué queda en tus manos, qué no reconoce Alex todavía y cómo puedes ayudar.

## Lo que ya funciona en las solicitudes en Guinea-Bisáu

**Tus datos, con Guinea-Bisáu como país de residencia.** En Configuración, o durante la primera puesta en marcha, puedes elegir Guinea-Bisáu como el país donde vives. Alex empezará a revisar los números de teléfono y te avisará cuando alguno no parezca de Guinea-Bisáu. Allí, una dirección tiene campos propios para la calle, el código postal de cuatro cifras y la localidad.

**Alex sabe cuándo un empleo está en Guinea-Bisáu.** Al añadir un empleo, Alex deduce el país por la ubicación de la oferta, como Bisáu, Bafatá o Gabú, y por el sitio web, como una dirección terminada en `.gw`.

**El portugués de Portugal, no el de Brasil.** Si el empleo está en Guinea-Bisáu, Alex lee los formularios en portugués como portugués europeo, sin importar la etiqueta de idioma que lleve la oferta, y por tanto entiende «Apelido» como tu apellido. Si dejas en manos de Alex el idioma de los documentos, una oferta en portugués recibe un currículum y una carta de presentación en portugués europeo.

**Qué rellena Alex.** Cuando eliges «Rellénalo por mí», Alex completa los campos que Tus datos responden con claridad: tu nombre de pila («Nome»), tus apellidos («Apelido»), tu correo, tu teléfono, el sueldo al que aspiras y tu dirección con su código postal y su localidad. En un campo de teléfono de un empleo en Guinea-Bisáu, un móvil como «955 012 345», «+245 955 012 345» o «00245 955 012 345» se reconoce como teléfono. La revisión muestra, al lado de cada respuesta, de dónde viene.

**Tu currículum.** Los currículums exportados para un empleo en Guinea-Bisáu usan [papel A4, como en la mayoría de los países fuera de Norteamérica](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), salvo que hayas elegido otro tamaño en Configuración. No encontramos ninguna fuente que diga si los empleadores de allí esperan una foto o la fecha de nacimiento en el currículum, así que la revisión no añade ninguna nota y Alex no pone ninguna de las dos.

## Lo que Alex deja en tus manos, y por qué

Estas preguntas no las responde Alex por ti:

- **Números de identificación y datos bancarios:** tu BI (Bilhete de Identidade), tu NIF, los números de tu pasaporte y de tu permiso de conducir, y tu IBAN, NIB u otros datos bancarios.
- **Quién eres:** tu Tratamento (Sr., Sra.), tu género, tu nacionalidad, tu permiso de residencia o visado, tu origen étnico, tu religión, tus ideas políticas, tu afiliación sindical y tu orientación sexual.
- **Familia:** tu estado civil, tus hijos y los nombres de tus padres (filiação).
- **Salud y nacimiento:** una discapacidad, tu salud, un embarazo, tu fecha y lugar de nacimiento, tu edad y la foto que algunos formularios exigen.
- **Tu pasado y otras personas:** los antecedentes penales, el servicio militar y tus contactos de emergencia.

Aquí encontramos poca legislación en la que apoyarnos. El Código del Trabajo (Lei n.º 7/2022) prohíbe la discriminación por género en el empleo (artículo 48), según la lectura del informe [Women, Business and the Law 2024 del Banco Mundial](https://www.worldbank.org/content/dam/sites/wbl/documents/pilot/2024-nov-14/WBL24_2-0_Guinea-bissau.pdf); no pudimos abrir el texto del código, y no encontramos ninguna ley de protección de datos. Así que la lista anterior se basa en una regla de Alex para todos los países: los números de identificación, los datos bancarios y las preguntas sobre quién eres, tu familia y tu nacimiento los respondes tú.

Si un formulario pregunta algo de esto, Alex deja el campo vacío y lo añade a **«Rellena estos campos tú antes de enviar»**, con la etiqueta del propio formulario, como «N.º do BI» o «Religião». Tú escribes esas respuestas en la ventana del navegador antes de pulsar el botón de envío. Creamos Alex para que no guarde nunca números de documentos oficiales, datos de pago ni fechas de nacimiento. Alex no guarda las respuestas a estas preguntas sensibles y nunca pide a un modelo de IA que redacte una. Las respuestas de igualdad de oportunidades de EE. UU. se quedan en los formularios de EE. UU.

Los datos que Alex sí guarda permanecen en tu computadora, en una base de datos cifrada si tu sistema lo permite, y los modelos de IA ven marcadores en lugar de tus datos de contacto y tu dirección. La [página de privacidad por diseño](/privacy-by-design) lo explica en detalle.

## Lo que Alex todavía no sabe reconocer

No encontramos ninguna fuente sobre el formato ni el dígito de control del BI o del NIF de Guinea-Bisáu. Por eso Alex solo reconoce estos números por su nombre.

En un formulario, los campos con la etiqueta «N.º do BI», «NIF» o «Número do passaporte» siempre se quedan para ti. En el texto que escribes en Alex, como una respuesta que guardas, Alex rechaza uno de estos números solo cuando aparece justo detrás de su nombre: «BI n.º 1234567» o «NIF: 123456789» no se guardan nunca. Esas mismas cifras sueltas, sin nada que las nombre, son para Alex un número como otro cualquiera. Si escribes uno de estos números en Alex, indica de qué número se trata o, mejor, no lo escribas.

## Alex sigue sin enviar nunca tu solicitud

**Alex nunca envía una solicitud.** Se detiene antes del botón final (como «Enviar candidatura»), te enseña lo que rellenó y de dónde salió cada respuesta, y enumera lo que todavía tienes que completar. El botón de envío lo pulsas tú cuando estés listo. Además, el agente de navegador es opcional: si prefieres rellenar los formularios a mano, Alex sigue escribiendo tu currículum y tu carta de presentación adaptados al puesto.

## Todavía sin revisar por alguien en Guinea-Bisáu

La compatibilidad con Guinea-Bisáu se apoya en pocas fuentes: el informe del Banco Mundial, la [ficha del Código del Trabajo en NATLEX](https://natlex.ilo.org/dyn/natlex2/r/natlex/fe/details?p3_isn=115720) y listas públicas de números de teléfono. Todas figuran en el código de Alex con la fecha en que las consultamos. Las etiquetas en portugués e inglés aún no las ha revisado nadie que viva en Guinea-Bisáu.

Por eso Tus datos muestra una nota cuando Guinea-Bisáu es tu país de residencia: «Estos datos de Guinea-Bisáu aún no los ha revisado una persona que viva allí.» Al lado hay un enlace **Informar de un problema**, que abre tu propia aplicación de correo con un mensaje para nosotros; Alex no envía nada. Si vives en Guinea-Bisáu y algo no te cuadra, avísanos. Basta un correo de una línea con la etiqueta del campo.

## Lo que viene

Guinea-Bisáu no llega sola. Alex 1.5.0 trae en la misma versión [Portugal](/blog/alex-in-portugal), [Angola](/blog/alex-in-angola), [Mozambique](/blog/alex-in-mozambique), [Cabo Verde](/blog/alex-in-cape-verde), [Santo Tomé y Príncipe](/blog/alex-in-sao-tome-and-principe), [Timor-Leste](/blog/alex-in-timor-leste) y [Guinea Ecuatorial](/blog/alex-in-equatorial-guinea), cada uno con su propio artículo. Con [Brasil](/blog/alex-in-brazil), Alex ya funciona con solicitudes de empleo en los nueve países donde el portugués es lengua oficial. Desde entonces se han sumado países de habla española, y los de habla francesa están en camino.

## En resumen

Ahora Alex rellena los formularios de solicitud de Guinea-Bisáu, en portugués o inglés, con tu nombre, tu correo, tu teléfono, el sueldo al que aspiras y tu dirección con su código postal y su localidad. Tu BI, tu NIF y otros números de identificación, los datos bancarios, la religión, la fecha de nacimiento y otras preguntas personales quedan en tus manos, y Alex nunca pulsa el botón de envío.

[Descarga Alex](/download) para tu próxima solicitud en Guinea-Bisáu.
