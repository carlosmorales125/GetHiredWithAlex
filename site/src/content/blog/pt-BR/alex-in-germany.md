---
title: O Alex agora funciona com candidaturas na Alemanha
description: 'O Alex preenche formulários alemães em alemão ou inglês: Vorname, Name, rua e número separados. Steuer-ID, IBAN e Anrede ficam com você.'
date: 2026-12-19
author: Quanhex
tags:
  - privacidade
  - currículos
translationKey: alex-in-germany
translatedFrom:
  language: en
  hash: 4a19a6c7da606b83
draft: false
---

O Alex já escrevia seu currículo (Lebenslauf) e sua carta de apresentação (Anschreiben) em alemão, mas preencher um formulário de candidatura alemão era outra história. Os formulários alemães dividem seu nome em «Vorname» e um simples «Name», que significa o sobrenome. Eles costumam pedir a rua e o número da casa em dois campos, ou em um só. E muitos perguntam coisas que um formulário dos EUA nunca pergunta: seu Anrede (Herr ou Frau), sua data de nascimento, sua nacionalidade, seu Familienstand, sua Konfession e seu Steuer-ID.

Esta versão muda isso. O Alex agora preenche o que consegue com os seus dados e devolve o resto a você de propósito. Veja o que funciona, o que o Alex deixa com você e por quê, e como você pode ajudar.

## O que funciona para candidaturas na Alemanha

**Seus dados, com a Alemanha como país de residência.** Em Configurações, ou na primeira configuração, você pode escolher a Alemanha como país de residência. O Alex passa então a verificar números de telefone e avisa quando um número não parece alemão. Um endereço alemão tem campos próprios para a rua, o número, o CEP (PLZ) de cinco dígitos e a cidade.

**O Alex sabe quando uma vaga é na Alemanha.** Quando você adiciona uma vaga, o Alex descobre o país pelo local do anúncio, como «Berlin» ou «München», e pelo site, como um endereço terminado em `.de`.

**Rótulos de formulário em alemão e inglês.** O Alex reconhece os campos de um formulário alemão em alemão e em inglês, como «Vorname», «PLZ» ou «Gehaltsvorstellung» (pretensão salarial).

**Seu nome.** Um campo chamado «Vorname» recebe seu primeiro nome. Um campo chamado apenas «Name» ao lado de um «Vorname» recebe seu sobrenome, e um chamado «Vollständiger Name» recebe os dois.

**Rua e número.** Quando um formulário tem «Straße» e «Hausnummer», cada campo recebe sua parte («Musterstraße» e «12a»). Quando tem um só campo para os dois, como «Straße und Hausnummer», o Alex escreve primeiro a rua, depois o número.

**O que o Alex preenche.** Quando você escolhe «Preencha para mim», o Alex preenche os campos para os quais tem uma resposta clara em Seus dados: seu nome, seu e-mail, seu telefone, o salário que você quer e seu endereço com CEP e cidade. Um campo para seu título acadêmico («Dr.», «Prof.») o Alex pergunta a você e nunca adivinha. Um campo sobre o salário do seu emprego atual ou do último é você quem responde; o Alex nunca coloca ali o salário que você quer. Ao lado de cada resposta, a revisão mostra de onde ela veio.

**Seu currículo, para uma vaga na Alemanha.** Os currículos exportados para uma vaga na Alemanha usam [papel A4, como na maioria dos países fora da América do Norte](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), a menos que você tenha escolhido outro tamanho de papel em Configurações. A StepStone diz que [a foto não é obrigatória](https://www.stepstone.de/magazin/artikel/bewerbungsfoto), mas na Alemanha ainda é mais regra do que exceção, e que [informar a data de nascimento é voluntário](https://www.stepstone.de/magazin/artikel/persoenliche-daten-lebenslauf). Por isso a revisão acrescenta uma nota para a Alemanha: se os empregadores de lá esperam foto ou data de nascimento, acrescente você mesmo. O Alex nunca guarda sua data de nascimento e deixa as duas de fora.

## O que o Alex deixa com você, e por quê

Algumas perguntas dos formulários alemães são sobre quem você é, não sobre o que você sabe fazer. O Alex não responde a elas por você:

- **Números de documentos e dados bancários:** seu Steuer-ID, seu número da previdência social (Sozialversicherungsnummer), os números do seu documento de identidade e do passaporte, o número da carteira de motorista e seu IBAN ou outros dados bancários.
- **Quem você é:** seu Anrede (Herr, Frau, divers), seu gênero, sua nacionalidade, sua autorização de residência e sua religião ou Konfession, incluindo o Kirchensteuer.
- **Família:** seu Familienstand, seus filhos e perguntas sobre seus parentes.
- **Sua saúde e seu nascimento:** uma Schwerbehinderung (deficiência grave), sua saúde, sua data de nascimento, sua idade, seu local de nascimento e a foto que alguns formulários pedem.
- **Outras pessoas:** seus contatos de emergência. São dados de outra pessoa, então o Alex nunca os preenche com os seus.

O [guia da Agência Federal Antidiscriminação para candidatos](https://www.antidiskriminierungsstelle.gov.de/SharedDocs/downloads/DE/publikationen/Leitfaeden/leitfaden_fair_in_den_job.pdf?__blob=publicationFile&v=3) relata que candidatos ainda são perguntados sobre idade, estado civil, nacionalidade, religião, deficiência grave, filhos e gravidez. Mesmo assim, a [lei alemã de igualdade de tratamento (AGG)](https://dejure.org/gesetze/AGG/1.html) busca impedir desvantagens por origem étnica, sexo, religião ou crença, deficiência, idade e identidade sexual, e o [artigo 9 do RGPD](https://dsgvo-gesetz.de/art-9-dsgvo/) trata dados como saúde, religião, origem étnica e filiação sindical como categoria especial.

Quando um formulário pergunta algo disso, o Alex deixa o campo vazio e o lista em **«Preencha estes campos por conta própria antes de enviar»**, com o rótulo do próprio formulário, como Anrede ou Steuer-ID. Essas respostas você digita por conta própria, na janela do navegador, antes de clicar no botão de enviar.

Por que não salvar uma vez e preencher sempre? Porque são exatamente os dados que você menos gostaria de ver vazar, e os mais fáceis de errar sem perceber:

- **Números de documentos, dados bancários e datas de nascimento nunca são guardados.** Criamos Alex para nunca guardar números de documentos oficiais, dados de pagamento nem datas de nascimento, e isso não mudou para a Alemanha. O Alex reconhece um Steuer-ID, um número da previdência social e um IBAN pelos dígitos verificadores, e um número de documento de identidade ou de passaporte ao lado do nome dele, e nunca os guarda. Um número escrito como telefone em um campo de telefone é tratado como telefone. O que o Alex nunca guarda não pode vazar dos dados do Alex, e o Alex nunca os preenche por você.
- **Respostas a perguntas sensíveis também nunca são guardadas.** Quando o Alex reconhece que uma pergunta pede sua nacionalidade, seu Familienstand, sua Konfession ou outro desses dados, nunca guarda sua resposta e nunca pede a um modelo de IA que redija uma.
- **Respostas de igualdade de oportunidades dos EUA ficam nos formulários dos EUA.** Se você salvou respostas às perguntas voluntárias de autoidentificação dos EUA, o Alex as usa apenas em formulários de vagas que situa nos Estados Unidos. A pergunta de um formulário alemão sobre seu gênero ou sua origem étnica é sempre sua para responder.

Os dados que o Alex guarda ficam no seu computador, em um banco de dados criptografado quando o seu sistema permite. Os modelos de IA veem marcadores como `{{phone.primary}}` em vez dos seus dados de contato e endereços, e o Alex coloca os valores reais no seu computador. A [página de privacidade desde a concepção](/privacy-by-design) explica como isso funciona.

## O Alex ainda nunca envia sua candidatura

Nada nesta versão muda a regra mais importante: **o Alex nunca envia uma candidatura.** O Alex para antes do botão final (como «Absenden»), mostra o que preencheu e de onde veio cada resposta, e lista o que você ainda precisa preencher por conta própria. Você confere tudo na janela do navegador e clica no botão quando estiver pronto.

O agente de navegador também é opcional: o Alex continua escrevendo seu currículo e sua carta de apresentação sob medida se você preferir preencher os formulários alemães à mão.

## Ainda não conferido por alguém na Alemanha

Montamos o suporte à Alemanha a partir de fontes públicas: a AGG, o RGPD, o guia e o formulário-modelo da Agência Federal Antidiscriminação, a autoridade de proteção de dados de Hamburgo, a StepStone e a Indeed, e descrições do Steuer-ID e do número da previdência social. Cada fonte está listada no código do Alex com a data em que a consultamos. Não encontramos uma fonte confiável sobre o formato do número do passaporte. Os rótulos em alemão e em inglês ainda não foram conferidos por alguém que more na Alemanha e preencha esses formulários.

É por isso que Seus dados mostra uma nota quando a Alemanha é seu país de residência: «Os dados deste país ainda não foram conferidos por alguém que more lá: Alemanha». Ao lado há um link **Informar um problema**. Ele abre o seu próprio aplicativo de e-mail com uma mensagem para nós; o Alex não envia nada.

Se você mora na Alemanha e algo parecer errado, conte para nós. Um e-mail de uma linha com o rótulo do campo ajuda.

## O que vem a seguir

A Alemanha não vem sozinha. Ela chega na mesma versão que a [Áustria](/blog/alex-in-austria), a [Suíça](/blog/alex-in-switzerland), [Liechtenstein](/blog/alex-in-liechtenstein), [Luxemburgo](/blog/alex-in-luxembourg) e a [Bélgica](/blog/alex-in-belgium), cada um com seu próprio post, então Alex agora funciona para candidaturas nos seis países. Desde o Alex 2.3.0, também funciona na França, em Mônaco, no Canadá, no Haiti, na Costa do Marfim e no Senegal, e mais países de língua francesa estão a caminho.

## Em resumo

O Alex agora preenche formulários de candidatura alemães com seu nome (Vorname e Name), seu e-mail, seu telefone, o salário que você quer e sua rua, número, CEP e cidade, em alemão ou em inglês. Deixa com você seu Anrede, números de documentos, dados bancários, nacionalidade, Familienstand, Konfession, saúde, foto, contatos de emergência e data de nascimento, e nunca guarda seus números de documentos, seus dados bancários nem sua data de nascimento. O Alex continua sem clicar nunca no botão de enviar.

[Baixe o Alex](/download) e use na sua próxima candidatura na Alemanha, e leia como o Alex mantém seus dados no seu computador na [página de privacidade desde a concepção](/privacy-by-design).
