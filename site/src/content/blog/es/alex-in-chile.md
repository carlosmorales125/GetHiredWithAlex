---
title: Alex ya rellena solicitudes de empleo en Chile
description: Alex rellena formularios de empleo en Chile, con la comuna incluida. Tu RUT, tu AFP y tu Isapre o Fonasa quedan contigo.
date: 2026-12-24
author: Quanhex
tags:
  - privacidad
  - currículums
translationKey: alex-in-chile
translatedFrom:
  language: en
  hash: 19d7e0e127020f82
draft: false
---

En Chile, los formularios de empleo suelen empezar por el RUT, seguir con la comuna y la región, y terminar con la AFP y con la pregunta de si estás en Isapre o en Fonasa. Alex ya podía redactar tu currículum y tu carta de presentación adaptados al puesto, pero rellenar ese formulario seguía siendo cosa tuya.

Esta versión cambia eso. Ahora Alex rellena los campos que tus datos permiten responder y te devuelve el resto a propósito. Te contamos qué funciona, qué deja Alex en tus manos, qué no puede reconocer todavía y cómo puedes ayudar.

## Lo que ya funciona en las solicitudes en Chile

**Tus datos, con Chile como país de residencia.** En Configuración, o durante la primera puesta en marcha, puedes elegir Chile como el país donde vives. Tus datos te pide entonces la calle y el número, el departamento, la comuna, la ciudad, la región y el código postal de siete cifras.

**Tu comuna, nunca adivinada.** Quien vive en Providencia bien puede escribir «Santiago» como ciudad, mientras que el campo «Comuna» de un formulario espera Providencia. Por eso Alex pide la comuna aparte y solo rellena «Comuna» con ese dato. Si la dejaste vacía, Alex te la pregunta. Nunca pone la ciudad en su lugar y nunca deja que elija un modelo de IA. Si guardaste una dirección chilena antes de esta versión, abre Tus datos y añade tu comuna.

**Alex sabe cuándo un empleo está en Chile.** Cuando añades un empleo, Alex deduce el país por la ubicación de la oferta, como Viña del Mar, Antofagasta o Las Condes. «Santiago» por sí solo es una ciudad en varios países, así que solo cuenta con algo al lado, como «Santiago, Chile», o en un sitio web `.cl`.

**Formularios en español.** «Nombres» recibe tu nombre de pila y «Apellidos», tus apellidos. «Correo electrónico», «Teléfono», «Ciudad» y «Región» también se rellenan, incluso cuando la región es una lista. «Calle y número» recibe la calle con su número, como «Moneda 1152», y «Depto.» recibe tu departamento.

**El sueldo al que aspiras, nunca el que tienes.** «Pretensiones de renta» recibe el sueldo al que aspiras, tomado de Tus datos. «Renta actual» se te pregunta, porque Alex no guarda lo que ganas ahora.

**Números de teléfono.** En un campo de teléfono de un empleo en Chile, un número como «9 8765 4321» o «+56 9 8765 4321» se toma como teléfono. Junto a cada respuesta, la revisión indica de dónde salió.

**Tu currículum.** Los currículums para un empleo en Chile usan papel tamaño carta, [el habitual allí](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), salvo que hayas elegido otro en Configuración. Los consejos sobre la fecha de nacimiento no coinciden: la [oficina municipal de empleo de Antofagasta](https://www.omil.municipalidadantofagasta.cl/images/CV%20infograf%C3%ADa.pdf) la incluye en el encabezado, mientras que [Adecco Chile](https://www.adecco.com/es-cl/blog/como-hacer-cv-que-funcione) dice que no hace falta, ni tampoco una foto, salvo que la pidan. Alex no incluye ninguna de las dos, y la revisión te recuerda que las añadas tú si el empleador las espera.

## Lo que Alex deja en tus manos, y por qué

Esto no lo responde Alex por ti:

- **Números de identificación y datos bancarios:** tu RUT o RUN, los números de tu pasaporte y de tu licencia de conducir, y tus cuentas, incluida la Cuenta RUT.
- **AFP, e Isapre o Fonasa:** más abajo lo explicamos.
- **Deudas:** si estás en DICOM.
- **Quién eres:** tu género, tu nacionalidad, tu permiso de residencia, tu etnia o pueblo originario, tu religión, tu partido político, tu afiliación sindical y tu orientación sexual.
- **Familia:** tu estado civil, tus hijos o cargas familiares y los nombres de tus padres.
- **Salud y nacimiento:** una discapacidad o pensión de invalidez, tu salud, tu fecha y lugar de nacimiento, tu edad y la foto que piden algunos formularios.
- **Tu pasado y otras personas:** un certificado de antecedentes, el servicio militar y tus contactos de emergencia.

El [Código del Trabajo](https://www.bcn.cl/leychile/navegar?idNorma=207436) de Chile (artículo 2) prohíbe la discriminación por una larga lista de motivos, desde el sexo, la edad y el estado civil hasta la situación socioeconómica, la enfermedad y la discapacidad. También dice que la contratación no puede depender de no tener deudas.

Ninguna ley que hayamos leído menciona la AFP ni la Isapre. Pero el sistema de salud en el que estás puede decir algo de tus ingresos y de tu salud, y un empleador solo necesita ambos datos cuando ya te contrata. Así que dejarlos en tus manos es una decisión propia de Alex, como el resto de esta lista. Esto no es asesoramiento legal.

Quizá hayas leído sobre una ley de protección de datos más reciente, la [Ley 21.719](https://www.bcn.cl/leychile/navegar?idNorma=1209272). Según su propio texto, sus cambios entran en vigor el 15 de octubre de 2027, así que nada de lo que decimos aquí depende todavía de ella.

Cuando un formulario pregunta algo de esto, Alex deja el campo vacío y lo añade a **«Rellena estos campos tú antes de enviar»**, con la etiqueta que usa el propio formulario. Esas respuestas las escribes tú, en la ventana del navegador.

Los datos que Alex sí guarda se quedan en tu computadora, en una base de datos cifrada si tu sistema lo permite, y los modelos de IA ven marcadores en lugar de tus datos de contacto y tu dirección. La [página de privacidad por diseño](/privacy-by-design) explica cómo funciona.

## Lo que Alex puede y no puede reconocer

Un RUT escrito con su dígito verificador, como «12.531.909-2», se rechaza dondequiera que lo escribas, con o sin puntos. Sin el dígito verificador, las mismas cifras parecen un número de teléfono o una cantidad en pesos, así que Alex las rechaza solo justo después del nombre, como en «RUT 12.531.909». Si escribes tu RUT en Alex, nómbralo o, mejor aún, no lo escribas.

## Alex sigue sin enviar nunca tu solicitud

**Alex nunca envía una solicitud.** Alex se detiene antes del botón final (como «Enviar postulación»), te muestra lo que se rellenó y enumera lo que aún te falta por rellenar. Pulsas el botón cuando quieras. El agente de navegador también es opcional: si prefieres rellenar los formularios a mano, Alex sigue redactando tu currículum y tu carta de presentación adaptados al puesto.

## Todavía sin revisar por alguien en Chile

La compatibilidad de Alex con Chile se basa en sus leyes, en referencias públicas sobre sus números de identificación y de teléfono, y en consejos chilenos para el currículum. No encontramos ninguna página oficial sobre cómo se calcula el dígito verificador del RUT, así que Alex usa la regla de una biblioteca de código abierto muy utilizada. Cada fuente figura en el código de Alex con la fecha en que la leímos. Nadie que viva en Chile ha revisado todavía las etiquetas, y varias de ellas vienen del conocimiento general de los formularios chilenos y no de una fuente.

Por eso Tus datos muestra una nota cuando Chile es tu país de residencia, con un enlace **Informar de un problema** al lado. El enlace abre tu propia aplicación de correo con un mensaje para nosotros; Alex no envía nada. Si algo no te cuadra en tus formularios, un correo de una línea con la etiqueta del campo ya ayuda.

## Lo que viene

Alex ya funciona también con solicitudes de empleo en [España](/blog/alex-in-spain), [México](/blog/alex-in-mexico), [Argentina](/blog/alex-in-argentina), [Colombia](/blog/alex-in-colombia) y [Perú](/blog/alex-in-peru), todos en la misma versión, y antes ya lo hacía en [Guinea Ecuatorial](/blog/alex-in-equatorial-guinea). Desde la versión 2.2.0, Alex también funciona en El Salvador, Honduras, Nicaragua, Panamá, Paraguay y Venezuela.

## En resumen

Ahora Alex rellena los formularios de solicitud de empleo en Chile con tu nombre, tu correo, tu teléfono, el sueldo al que aspiras y tu dirección con la comuna y la región. El RUT, la AFP, la Isapre o Fonasa, el estado civil, la fecha de nacimiento y otras preguntas personales quedan en tus manos, y Alex nunca pulsa el botón de envío.

[Descarga Alex](/download) para tu próxima solicitud en Chile.
