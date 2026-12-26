---
title: Alex ya funciona con solicitudes de empleo en Angola
description: 'Alex rellena formularios angoleños en portugués o inglés: Endereço, Bairro, Município y Província. Tu número del BI queda contigo.'
date: 2026-12-20
author: Quanhex
tags:
  - privacidad
  - currículums
translationKey: alex-in-angola
translatedFrom:
  language: en
  hash: 9e6b75eec826ba8d
draft: false
---

Alex ya podía escribir tu currículum y tu carta de presentación adaptados al puesto, pero el formulario de solicitud de un empleo en Angola seguía siendo cosa tuya. Los formularios angoleños están en portugués, a menudo con la ortografía anterior a 1990 («Correio electrónico»), y a veces en inglés. Piden una dirección sin código postal, y muchos preguntan cosas que un formulario de EE. UU. nunca pregunta: tu Tratamento, tu filiação, tu estado civil y el número de tu BI.

Esta versión cambia eso. Ahora Alex rellena los campos que tus datos permiten responder y te devuelve el resto a propósito. Te contamos qué funciona, qué deja Alex en tus manos y por qué, y cómo puedes ayudar.

## Lo que ya funciona en las solicitudes en Angola

**Tus datos, con Angola como país de residencia.** En Configuración, o durante la primera puesta en marcha, puedes elegir Angola como el país donde vives. Desde entonces, Alex comprueba los números de teléfono y te avisa si alguno no parece angoleño. En Angola no hay códigos postales, así que una dirección angoleña en Tus datos no tiene ese campo: indicas la calle, el bairro, el município y la província.

**Alex sabe cuándo un empleo está en Angola.** Al añadir un empleo, Alex deduce el país por la ubicación de la oferta, como Luanda, Benguela o Lubango, y por el sitio web, como una dirección que termina en `.ao`.

**El portugués de Portugal, no el de Brasil.** Para un empleo en Angola, Alex lee los formularios en portugués como portugués europeo, sea cual sea la etiqueta de idioma de la oferta; así, «Apelido» es tu apellido y no un apodo. Si no elegiste un idioma para los documentos, una oferta en portugués recibe documentos en portugués europeo.

**Tu nombre.** Alex reconoce los campos de un formulario angoleño en portugués y en inglés. Un campo «Nome» recibe tu nombre de pila; «Apelido» o «Apelidos», tus apellidos; y «Nome completo», las dos cosas.

**Tu dirección, a la manera angoleña.** «Endereço» o «Morada» recibe tu calle; «Bairro», tu bairro; «Município», tu município; y «Província», tu província, tal como los anotaste en Tus datos. «Município» se rellena en un formulario angoleño incluso cuando la oferta estaba en inglés. «Distrito» y «Comuna» se te preguntan: Alex no los guarda y ningún modelo de IA puede adivinarlos.

**Qué rellena Alex.** Cuando eliges «Rellénalo por mí», Alex completa los campos para los que Tus datos tienen una respuesta clara: tu nombre, tu correo («Correio electrónico»), tu teléfono («Celular» o «Telemóvel»), el sueldo al que aspiras y tu dirección. El campo sobre el sueldo de tu empleo actual o del último lo respondes tú; Alex nunca pone ahí el sueldo al que aspiras. En un campo de teléfono de un empleo en Angola, un móvil como «923 123 456», «+244 923 123 456» o «00244 923 123 456» se toma como teléfono. Junto a cada respuesta, la revisión indica de dónde salió.

**Tu currículum, para un empleo en Angola.** Los currículums exportados para un empleo en Angola usan [papel A4, como en la mayoría de los países fuera de Norteamérica](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), salvo que hayas elegido otro tamaño en Configuración. Sobre si los empleadores angoleños esperan una foto o la fecha de nacimiento en el currículum, solo encontramos guías comerciales, ninguna fuente fiable. Por eso la revisión no añade ninguna nota para Angola, y Alex no incluye ninguna de las dos.

## Lo que Alex deja en tus manos, y por qué

Algunas preguntas de los formularios angoleños tratan de quién eres, no de lo que sabes hacer. Alex no las responde por ti:

- **Números de identificación y datos bancarios:** tu BI (Bilhete de Identidade), tu NIF, los números de tu pasaporte, de tu tarjeta de residente (cartão de residente) y de tu permiso de conducir, y tu IBAN, NIB u otros datos bancarios.
- **Quién eres:** tu Tratamento (Sr., Sra.), tu género, tu nacionalidad, tu permiso de residencia o visado, tu origen étnico, tu religión, tus ideas políticas, tu afiliación sindical y tu orientación sexual.
- **Familia:** tu estado civil, tus hijos, tu unidad familiar y los nombres de tus padres (filiação).
- **Salud y nacimiento:** una discapacidad, tu salud, un embarazo, tu fecha de nacimiento, tu edad, tu lugar de nacimiento («Naturalidade», «Natural de», «Província de nascimento») y la foto que piden algunos formularios.
- **Tu pasado y otras personas:** los antecedentes penales, el servicio militar y tus contactos de emergencia, que son datos de otra persona.

La ley angoleña de datos personales, la [Lei n.º 22/11](https://angolex.com/paginas/leis/lei-de-protecao-de-dados-pessoais.html), considera sensibles los datos sobre convicciones filosóficas o políticas, afiliación a un partido o a un sindicato, fe religiosa, vida privada, origen racial o étnico, salud y vida sexual, incluidos los datos genéticos (artículo 5(c)), y solo permite tratarlos en los casos que prevé su artículo 13. El resto de la lista es una regla propia de Alex para todos los países.

Cuando un formulario pregunta algo de esto, Alex deja el campo vacío y lo añade a **«Rellena estos campos tú antes de enviar»**, con la etiqueta que usa el propio formulario, como «Tratamento» o «N.º do BI». Esas respuestas las escribes tú, en la ventana del navegador, antes de pulsar el botón de envío.

¿Por qué no guardarlas y rellenarlas siempre? Porque son justo los datos que menos querrías ver filtrados:

- **Los números de identificación, los datos bancarios y las fechas de nacimiento nunca se guardan.** Creamos Alex para que no guarde nunca números de documentos oficiales, datos de pago ni fechas de nacimiento, y con Angola eso no cambia. El número del BI tiene catorce caracteres: nueve cifras, dos letras y tres cifras, como «004512345LA042», según establece la [Lei n.º 3/21 (artículo 9)](https://lex.ao/docs/assembleia-nacional/2021/lei-n-o-3-21-de-25-de-janeiro/). Para un ciudadano angoleño es también el NIF, conforme al [Decreto Presidencial n.º 245/21 (artículo 5)](https://lex.ao/docs/presidente-da-republica/2021/decreto-presidencial-n-o-245-21-de-04-de-outubro/). Como no se ha publicado ninguna fórmula para su dígito de control, Alex se guía solo por su forma: un número escrito así, entero o con un espacio o un guion entre sus partes, no se guarda nunca, lo escribas donde lo escribas. El NIF de un extranjero y el número de la tarjeta de residente no tienen una forma publicada, así que Alex los rechaza cuando aparecen junto a su nombre. Lo que Alex nunca guarda no puede filtrarse desde los datos de Alex, y Alex tampoco rellena nunca esos campos por ti.
- **Las respuestas a preguntas sensibles tampoco se guardan nunca.** Cuando Alex reconoce que una pregunta pide tu filiação, tu estado civil, tu religión u otro de estos datos, no guarda tu respuesta ni pide a ningún modelo de IA que redacte una.
- **Las respuestas de igualdad de oportunidades de EE. UU. se quedan en los formularios de EE. UU.** Si guardaste respuestas a las preguntas voluntarias de autoidentificación de EE. UU., Alex solo las usa en formularios de empleos que sitúa en Estados Unidos. En un formulario angoleño, la pregunta sobre tu género o tu origen étnico siempre la respondes tú.

Los datos que Alex sí guarda se quedan en tu computadora, en una base de datos cifrada si tu sistema lo permite, y los modelos de IA ven marcadores como `{{phone.primary}}` en lugar de tus datos de contacto y tu dirección. La [página de privacidad por diseño](/privacy-by-design) explica cómo funciona.

## Alex sigue sin enviar nunca tu solicitud

**Alex nunca envía una solicitud.** Se detiene antes del botón final (como «Enviar candidatura» o «Candidatar-me»), te muestra lo que rellenó y de dónde salió cada respuesta, y enumera lo que aún te falta por rellenar. Tú pulsas el botón de envío cuando estés listo.

El agente de navegador también es opcional: si prefieres rellenar a mano los formularios angoleños, Alex sigue redactando tu currículum y tu carta de presentación adaptados al puesto.

## Todavía sin revisar por alguien en Angola

Preparamos la compatibilidad con Angola a partir de fuentes públicas: la Lei n.º 3/21 sobre el BI, el decreto presidencial sobre el NIF, la Lei n.º 22/11 sobre datos personales y listas públicas de números de teléfono angoleños. Cada fuente figura en el código de Alex con la fecha en que la consultamos. De la Ley General del Trabajo (Lei n.º 12/23) solo pudimos ver el índice, así que Alex no se apoya en ella. Las etiquetas en portugués e inglés aún no las ha revisado nadie que viva en Angola y rellene estos formularios.

Por eso Tus datos muestra una nota cuando Angola es tu país de residencia: «Estos datos de Angola aún no los ha revisado una persona que viva allí.» Al lado hay un enlace **Informar de un problema**, que abre tu propia aplicación de correo con un mensaje para nosotros; Alex no envía nada.

Si vives en Angola y algo no te cuadra, avísanos.

## Lo que viene

Angola no llega sola. Alex 1.5.0 trae en la misma versión [Portugal](/blog/alex-in-portugal), [Mozambique](/blog/alex-in-mozambique), [Cabo Verde](/blog/alex-in-cape-verde), [Guinea-Bisáu](/blog/alex-in-guinea-bissau), [Santo Tomé y Príncipe](/blog/alex-in-sao-tome-and-principe), [Timor-Leste](/blog/alex-in-timor-leste) y [Guinea Ecuatorial](/blog/alex-in-equatorial-guinea), cada uno con su propio artículo. Con [Brasil](/blog/alex-in-brazil), Alex ya funciona con solicitudes de empleo en los nueve países donde el portugués es lengua oficial. Desde entonces se han sumado países de habla española, y los de habla francesa están en camino.

## En resumen

Ahora Alex rellena los formularios de solicitud angoleños con tu nombre, tu correo, tu teléfono, el sueldo al que aspiras y tu dirección con su bairro, município y província, en portugués o inglés. Tu Tratamento, el BI y otros números de identificación, los datos bancarios, la filiação, el estado civil, la salud, la fecha y el lugar de nacimiento y otras preguntas personales quedan en tus manos, y Alex nunca guarda tus números de identificación, tus datos bancarios ni tu fecha de nacimiento. Y sigue sin pulsar nunca el botón de envío.

[Descarga Alex](/download) para tu próxima solicitud en Angola, y lee en la [página de privacidad por diseño](/privacy-by-design) cómo Alex mantiene tus datos en tu computadora.
