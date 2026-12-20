---
title: O Alex agora funciona para candidaturas em Liechtenstein
description: O Alex agora preenche formulários de vaga em Liechtenstein. Nome e endereço vão aos campos certos; “Anrede” e “AHV-Nummer” ficam com você.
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

Os formulários de Liechtenstein são em alemão, às vezes em inglês, e perguntam o que outros formulários em alemão perguntam: seu Anrede, sua Staatsangehörigkeit, seu Zivilstand, sua Aufenthaltsbewilligung e seu AHV-Nummer.

O Alex já escrevia seu currículo e sua carta de apresentação sob medida, mas preencher o formulário de candidatura ainda ficava por sua conta. Esta versão muda isso. O Alex agora preenche o que consegue com os seus dados e devolve o resto a você de propósito. Veja o que funciona, o que o Alex deixa com você e por quê, e como você pode ajudar.

## O que funciona para candidaturas em Liechtenstein

**“Seus dados”, com Liechtenstein como país de residência.** Em “Configurações”, ou na primeira configuração, você pode escolher Liechtenstein como seu país de residência. O Alex então confere os números de telefone e avisa quando um não parece um número de lá. Um endereço de lá tem rua, número, código postal de quatro dígitos (PLZ) e cidade em campos próprios.

**O Alex sabe quando uma vaga é em Liechtenstein.** Quando você adiciona uma vaga, o Alex descobre o país pelo local do anúncio, como Vaduz ou Schaan, e pelo site, como um endereço terminado em `.li`.

**Rótulos dos formulários.** O Alex reconhece os campos desses formulários em alemão ou inglês, como “Vorname”, “PLZ” e “Gehaltsvorstellung”.

**Seu nome, rua e número.** Um campo chamado “Vorname” recebe seu nome, e um chamado “Nachname” recebe seu sobrenome. Quando um formulário separa “Straße” e “Hausnummer”, cada um recebe sua parte (por exemplo “Städtle” e “7b”); quando um só campo pede os dois, como “Straße und Hausnummer”, o Alex os escreve na ordem usada lá.

**O número de segurado de Liechtenstein.** O número da pessoa segurada (Versicherten-Nummer) da AHV-IV-FAK tem [no máximo doze dígitos e nenhuma verificação publicada](https://www.ahv.li/fileadmin/user_upload/Dokumente/Online-Schalter/FORM/AHV-IV-FAK-FORM-1-04-2023--Lohndeklaration_2023.pdf), então o Alex não consegue reconhecê-lo pela forma. O Alex o recusa ao lado do nome, como AHV-Nummer, nunca o guarda e nunca o preenche. Seu local de origem (Heimatort) e sua Aufenthaltsbewilligung também ficam com você.

**O que o Alex preenche.** Quando você escolhe “Preencha para mim”, o Alex preenche os campos para os quais há uma resposta clara em “Seus dados”: seu nome, e-mail, telefone, a remuneração que você quer e seu endereço com código postal e cidade. Ao lado de cada resposta, a revisão mostra de onde ela veio.

Os currículos exportados para uma vaga em Liechtenstein usam [papel A4, como na maioria dos países fora da América do Norte](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), a menos que você tenha escolhido outro tamanho em “Configurações”. Nenhuma fonte confiável que encontramos diz se os empregadores de Liechtenstein esperam foto ou data de nascimento no currículo, então a revisão não acrescenta aviso para Liechtenstein, e o Alex deixa as duas de fora.

## O que o Alex deixa com você, e por quê

Algumas perguntas dos formulários em Liechtenstein são sobre quem você é, não sobre o que sabe fazer. O Alex não as responde por você:

- **Números de documentos e dados bancários:** seu AHV-Nummer, os números do seu documento de identidade e do passaporte, o número da carteira de motorista e seu IBAN ou outros dados bancários.
- **Quem você é:** seu tratamento (Anrede), gênero, nacionalidade, autorização de residência ou de trabalho (Aufenthaltsbewilligung) e religião (Konfession).
- **Família:** seu estado civil (Zivilstand), seus filhos e perguntas sobre seus parentes.
- **Sua saúde e seu nascimento:** uma deficiência, sua saúde, sua data de nascimento, sua idade, seu local de nascimento e a foto que alguns formulários pedem.
- **Outras pessoas:** seus contatos de emergência. São dados de outra pessoa, então o Alex nunca os preenche com os seus.

O [RGPD vale em Liechtenstein](https://www.linklaters.com/en/insights/data-protected/data-protected---liechtenstein) pelo Acordo EEE, e seu [artigo 9](https://dsgvo-gesetz.de/art-9-dsgvo/) trata dados como saúde, religião, origem étnica e filiação sindical como categoria especial. A Datenschutzstelle a fiscaliza.

Quando um formulário pede qualquer um desses itens, o Alex deixa o campo vazio e o lista em **“Preencha estes campos por conta própria antes de enviar”**, com o rótulo do próprio campo, como “Anrede” ou “AHV-Nummer”. Você digita essas respostas na janela do navegador, antes de clicar no botão de envio.

Por que não salvar uma vez e preencher sempre? Porque são justamente os dados que você menos gostaria de ver vazados, e os mais fáceis de errar sem perceber:

- **Números de documentos, dados bancários e datas de nascimento nunca são guardados.** O Alex nunca guardou números de documentos oficiais, dados de pagamento nem datas de nascimento, e isso não muda com esta versão. O Alex reconhece seu AHV-Nummer, um IBAN e os números de documentos de identidade e passaportes pela forma, pelos dígitos de controle ou pelo nome ao lado, e nunca os guarda. O que o Alex nunca guarda não pode vazar dos dados do Alex, e o Alex também nunca os preenche por você.
- **Respostas a perguntas sensíveis também nunca são guardadas.** Quando o Alex reconhece uma pergunta sobre sua nacionalidade, seu estado civil, sua religião ou outro desses temas, nunca guarda sua resposta e nunca pede a um modelo de IA que redija uma.
- **Respostas dos EUA sobre igualdade de oportunidades ficam em formulários dos EUA.** Se você salvou respostas às perguntas voluntárias de autoidentificação dos EUA, o Alex só as usa em formulários de vagas que ele situa nos Estados Unidos. Uma pergunta sobre seu gênero ou origem étnica em um formulário em Liechtenstein é sempre sua para responder.

Os dados que o Alex guarda ficam no seu computador, em um banco de dados criptografado onde o seu sistema permite. Os modelos de IA veem marcadores como `{{phone.primary}}` no lugar dos seus contatos e endereços, e o Alex coloca os valores reais no seu computador. A [página de privacidade desde a concepção](/privacy-by-design) explica como isso funciona.

## O Alex ainda nunca envia sua candidatura

Nada nesta versão muda a regra mais importante: **o Alex nunca envia uma candidatura.** O Alex para antes do botão final (como “Absenden”), mostra o que preencheu e de onde veio cada resposta, e lista o que você ainda precisa preencher. Você confere tudo na janela do navegador e clica no botão quando estiver pronto.

O agente de navegador também é opcional: o Alex continua escrevendo seu currículo e sua carta sob medida se você preferir preencher os formulários à mão.

## Ainda não conferido por alguém em Liechtenstein

Criamos o suporte para Liechtenstein a partir de fontes públicas: AHV-IV-FAK, Linklaters e RGPD. Cada fonte está listada no código do Alex com a data em que a consultamos. Os rótulos em alemão e inglês ainda não foram conferidos por alguém que viva em Liechtenstein e preencha esses formulários.

“Os dados deste país ainda não foram conferidos por alguém que more lá: Liechtenstein.” Por isso “Seus dados” mostra este aviso quando Liechtenstein é seu país de residência. Ao lado há um link **Informar um problema**. Ele abre o seu próprio aplicativo de e-mail com uma mensagem para nós; o Alex em si não envia nada.

Se você mora em Liechtenstein e algo parecer errado, conte para nós. Um e-mail de uma linha com o rótulo do campo ajuda.

## O que vem a seguir

Na mesma versão chegam [Alemanha](/blog/alex-in-germany), [Áustria](/blog/alex-in-austria), [Suíça](/blog/alex-in-switzerland), [Luxemburgo](/blog/alex-in-luxembourg) e [Bélgica](/blog/alex-in-belgium), cada um com seu próprio post, então o Alex agora funciona para candidaturas nos seis países. Em seguida, as candidaturas nos outros países de língua francesa, entre eles a França, estão a caminho.

## Em resumo

O Alex agora preenche formulários de candidatura em Liechtenstein com seu nome, e-mail, telefone, a remuneração que você quer e sua rua, número, código postal e cidade, em alemão ou inglês. O Alex deixa com você o tratamento, os números de documentos, os dados bancários, a nacionalidade, o estado civil, a religião, a saúde, a foto, os contatos de emergência e a data de nascimento, e nunca guarda seus números de documentos, dados bancários nem data de nascimento. O Alex continua sem nunca clicar no botão de envio.

[Baixe o Alex](/download) para testar na sua próxima candidatura em Liechtenstein, e leia na [página de privacidade desde a concepção](/privacy-by-design) como o Alex mantém seus dados no seu computador.
