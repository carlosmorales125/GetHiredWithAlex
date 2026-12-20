---
title: O Alex já funciona para candidaturas no Listenstaine
description: O Alex já preenche formulários de emprego no Listenstaine. Nome e morada vão para os campos certos; “Anrede” e “AHV-Nummer” ficam consigo.
date: 2026-12-20
author: Quanhex
tags:
  - privacidade
  - currículos
translationKey: alex-in-liechtenstein
translatedFrom:
  language: en
  hash: 73e59bdd6545449e
draft: true
---

Os formulários do Listenstaine são em alemão, por vezes em inglês, e perguntam o que outros formulários em alemão perguntam: o seu Anrede, a sua Staatsangehörigkeit, o seu Zivilstand, a sua Aufenthaltsbewilligung e o seu AHV-Nummer.

O Alex já escrevia o seu currículo e a sua carta de apresentação à medida, mas preencher o formulário de candidatura continuava a ser consigo. Esta versão muda isso. O Alex preenche agora o que consegue com os seus dados e devolve-lhe o resto de propósito. Eis o que funciona, o que o Alex deixa consigo e porquê, e como pode ajudar.

## O que funciona para candidaturas no Listenstaine

**“Os seus dados”, com Listenstaine como país de residência.** Em “Definições”, ou na primeira configuração, pode escolher Listenstaine como país de residência. O Alex passa então a verificar os números de telefone e avisa quando um não parece um número de lá. Uma morada de lá tem rua, número, código postal de quatro dígitos (PLZ) e localidade em campos próprios.

**O Alex sabe quando um emprego é no Listenstaine.** Quando adiciona um emprego, o Alex descobre o país pelo local do anúncio, como Vaduz ou Schaan, e pelo site, como um endereço que termina em `.li`.

**Rótulos dos formulários.** O Alex reconhece os campos destes formulários em alemão ou inglês, como “Vorname”, “PLZ” e “Gehaltsvorstellung”.

**O seu nome, rua e número.** Um campo chamado “Vorname” recebe o seu nome próprio, e um chamado “Nachname” o seu apelido. Quando um formulário separa “Straße” e “Hausnummer”, cada um recebe a sua parte (por exemplo “Städtle” e “7b”); quando um só campo pede ambos, como “Straße und Hausnummer”, o Alex escreve-os pela ordem usada lá.

**O número de segurado do Listenstaine.** O número da pessoa segurada (Versicherten-Nummer) da AHV-IV-FAK tem [no máximo doze dígitos e nenhuma verificação publicada](https://www.ahv.li/fileadmin/user_upload/Dokumente/Online-Schalter/FORM/AHV-IV-FAK-FORM-1-04-2023--Lohndeklaration_2023.pdf), pelo que o Alex não o consegue reconhecer pela forma. O Alex recusa-o ao lado do nome, como AHV-Nummer, nunca o guarda e nunca o preenche. O seu local de origem (Heimatort) e a sua Aufenthaltsbewilligung também ficam consigo.

**O que o Alex preenche.** Quando escolhe “Preencher por mim”, o Alex preenche os campos para os quais tem uma resposta clara em “Os seus dados”: o seu nome, e-mail, telefone, a remuneração que pretende e a sua morada com código postal e localidade. Ao lado de cada resposta, a revisão mostra de onde veio.

Os currículos exportados para um emprego no Listenstaine usam [papel A4, como na maioria dos países fora da América do Norte](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), a não ser que tenha escolhido outro tamanho em “Definições”. Nenhuma fonte fiável que encontrámos diz se os empregadores do Listenstaine esperam fotografia ou data de nascimento no currículo, pelo que a revisão não acrescenta aviso para o Listenstaine, e o Alex deixa ambas de fora.

## O que o Alex deixa consigo, e porquê

Algumas perguntas dos formulários no Listenstaine são sobre quem é, não sobre o que sabe fazer. O Alex não responde a essas perguntas por si:

- **Números de documentos e dados bancários:** o seu AHV-Nummer, os números do cartão de identificação e do passaporte, o número da carta de condução e o seu IBAN ou outros dados bancários.
- **Quem é:** o seu tratamento (Anrede), género, nacionalidade, autorização de residência ou de trabalho (Aufenthaltsbewilligung) e religião (Konfession).
- **Família:** o seu estado civil (Zivilstand), os seus filhos e perguntas sobre os seus familiares.
- **A sua saúde e o seu nascimento:** uma deficiência, a sua saúde, a data de nascimento, a idade, o local de nascimento e a fotografia que alguns formulários pedem.
- **Outras pessoas:** os seus contactos de emergência. São dados de outra pessoa, por isso o Alex nunca os preenche com os seus.

O [RGPD aplica-se no Listenstaine](https://www.linklaters.com/en/insights/data-protected/data-protected---liechtenstein) através do Acordo EEE, e o seu [artigo 9.º](https://dsgvo-gesetz.de/art-9-dsgvo/) trata dados como saúde, religião, origem étnica e filiação sindical como categoria especial. A Datenschutzstelle supervisiona-o.

Quando um formulário pede qualquer um destes dados, o Alex deixa o campo vazio e lista-o em **“Preencha estes campos pessoalmente antes de submeter”**, com o rótulo do próprio campo, como “Anrede” ou “AHV-Nummer”. Escreve essas respostas na janela do navegador, antes de clicar no botão de envio.

Porque não guardá-los uma vez e preenchê-los sempre? Porque são precisamente os dados que menos quereria ver divulgados, e os mais fáceis de errar sem se aperceber:

- **Números de documentos, dados bancários e datas de nascimento nunca são guardados.** O Alex nunca guardou números de documentos oficiais, dados de pagamento nem datas de nascimento, e isso não muda com esta versão. O Alex reconhece o seu AHV-Nummer, um IBAN e os números de cartões de identificação e passaportes pela forma, pelos dígitos de controlo ou pelo nome ao lado, e nunca os guarda. O que o Alex nunca guarda não pode vazar dos dados do Alex, e o Alex também nunca os preenche por si.
- **As respostas a perguntas sensíveis também nunca são guardadas.** Quando o Alex reconhece uma pergunta sobre a sua nacionalidade, o seu estado civil, a sua religião ou outro destes temas, nunca guarda a sua resposta e nunca pede a um modelo de IA que redija uma.
- **As respostas dos EUA sobre igualdade de oportunidades ficam nos formulários dos EUA.** Se guardou respostas às perguntas voluntárias de autoidentificação dos EUA, o Alex só as usa em formulários de empregos que situa nos Estados Unidos. Uma pergunta sobre o seu género ou origem étnica num formulário no Listenstaine é sempre sua para responder.

Os dados que o Alex guarda ficam no seu computador, numa base de dados cifrada onde o seu sistema o permite. Os modelos de IA veem marcadores como `{{phone.primary}}` em vez dos seus contactos e moradas, e o Alex coloca os valores reais no seu computador. A [página de privacidade desde a conceção](/privacy-by-design) explica como isto funciona.

## O Alex continua a nunca enviar a sua candidatura

Nada nesta versão muda a regra mais importante: **o Alex nunca envia uma candidatura.** O Alex pára antes do botão final (como “Absenden”), mostra o que preencheu e de onde veio cada resposta, e lista o que ainda tem de preencher. Verifica tudo na janela do navegador e clica no botão quando estiver pronto.

O agente de navegador também é opcional: o Alex continua a escrever o seu currículo e a sua carta à medida se preferir preencher os formulários à mão.

## Ainda não verificado por alguém no Listenstaine

Criámos o suporte para Listenstaine a partir de fontes públicas: AHV-IV-FAK, Linklaters e RGPD. Cada fonte está listada no código do Alex com a data em que a consultámos. Os rótulos em alemão e inglês ainda não foram verificados por alguém que viva no Listenstaine e preencha estes formulários.

“Os dados deste país ainda não foram verificados por alguém que viva lá: Listenstaine.” É por isso que “Os seus dados” mostra este aviso quando Listenstaine é o seu país de residência. Ao lado há uma ligação **Comunicar um problema**. Abre a sua própria aplicação de e-mail com uma mensagem para nós; o Alex em si não envia nada.

Se vive no Listenstaine e algo lhe parecer errado, diga-nos. Um e-mail de uma linha com o rótulo do campo ajuda.

## O que se segue

Na mesma versão chegam [Alemanha](/blog/alex-in-germany), [Áustria](/blog/alex-in-austria), [Suíça](/blog/alex-in-switzerland), [Luxemburgo](/blog/alex-in-luxembourg) e [Bélgica](/blog/alex-in-belgium), cada um com a sua própria publicação, pelo que o Alex já funciona para candidaturas nos seis países. A seguir, as candidaturas nos outros países de língua francesa, entre eles a França, estão a caminho.

## Em resumo

O Alex preenche agora formulários de candidatura no Listenstaine com o seu nome, e-mail, telefone, a remuneração que pretende e a sua rua, número, código postal e localidade, em alemão ou inglês. O Alex deixa consigo o tratamento, os números de documentos, os dados bancários, a nacionalidade, o estado civil, a religião, a saúde, a fotografia, os contactos de emergência e a data de nascimento, e nunca guarda os seus números de documentos, dados bancários nem data de nascimento. O Alex continua a nunca clicar no botão de envio.

[Descarregue o Alex](/download) para o experimentar na sua próxima candidatura no Listenstaine, e leia na [página de privacidade desde a conceção](/privacy-by-design) como o Alex mantém os seus dados no seu computador.
