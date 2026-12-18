---
title: O Alex agora funciona com candidaturas na Índia
description: 'O Alex agora preenche formulários indianos: código PIN, estados, números +91 e aviso prévio. Aadhaar, PAN, categoria e data de nascimento ficam com você.'
date: 2026-12-16
author: Quanhex
tags:
  - privacidade
  - currículos
translationKey: alex-in-india
translatedFrom:
  language: en
  hash: 53e5decf2025c7bc
draft: false
---

Até agora, os dados pessoais e o preenchimento de formulários do Alex foram feitos para candidaturas a vagas nos Estados Unidos. O Alex já conseguia escrever seu currículo e sua carta de apresentação em hindi, marati, telugo, bengali, urdu ou inglês, mas um formulário de candidatura indiano era outra história. Ele pede um código PIN em vez de um ZIP code e um estado da lista própria da Índia. Pode perguntar seu aviso prévio e seu CTC. E muitas vezes pede coisas que um formulário dos EUA nunca pede: seu número Aadhaar, seu PAN, sua categoria de reserva, o nome do seu pai.

Esta versão muda isso. O Alex agora sabe como os formulários de vagas indianos são montados, preenche o que dá com os seus dados e devolve o resto para você de propósito. Este post explica o que funciona, o que o Alex deixa para você e por quê, e como você pode nos ajudar a acertar.

## O que funciona para candidaturas na Índia

**Seus dados, no formato indiano.** Em Configurações, ou durante a primeira configuração, você pode escolher a Índia como seu país. Seus dados passa então a pedir seu endereço do jeito que os formulários indianos pedem: endereço, cidade, código PIN e estado. O Alex também confere os números de telefone com o plano de numeração da Índia e avisa quando um número não parece indiano.

**O Alex sabe quando uma vaga é na Índia.** Quando você adiciona uma vaga, o Alex descobre o país pela localização do anúncio da vaga, como “Pune” ou “Bengaluru, Karnataka”, e pelo site em que ela está. Isso importa, porque o país da vaga decide como o Alex trata o formulário e o seu currículo, mesmo que você more em outro lugar.

**Rótulos de formulário em seis idiomas.** Os formulários indianos costumam estar em inglês, e às vezes em hindi ou em outro idioma indiano. O Alex reconhece os campos de um formulário indiano em inglês, hindi, marati, telugo, bengali e urdu.

**O que o Alex preenche.** Quando você escolhe “Preencha para mim”, o Alex preenche os campos para os quais tem uma resposta clara em Seus dados: seu nome, e-mail, número de celular, endereço, cidade, estado e código PIN, seu aviso prévio e o CTC que você espera. Ao lado de cada resposta, a revisão mostra de onde ela veio.

**Seu CTC atual é decisão sua.** Um formulário que pergunta seu CTC _atual_ ou seu último salário recebido gera uma pergunta para você, nunca um palpite. O Alex não vai preencher o salário que você pede como se fosse o que você ganha hoje, porque essa resposta seria falsa.

**Seu currículo, para uma vaga na Índia.** Os currículos exportados para uma vaga na Índia usam papel A4, a não ser que você tenha escolhido um tamanho do papel em Configurações. Quando você revisa os documentos de uma vaga na Índia, o Alex adiciona uma nota curta dizendo que deixa a foto e a data de nascimento fora do seu currículo. Incluí-las ou não é escolha sua: se quiser, adicione-as você mesmo no arquivo do Word que o Alex salva.

## O que o Alex deixa para você, e por quê

Algumas perguntas dos formulários indianos tratam de quem você é, não do que você sabe fazer. O Alex não responde a elas por você:

- **Números de documentos:** Aadhaar, PAN, título de eleitor (EPIC), UAN, números de passaporte e de carteira de motorista. O Aadhaar, por exemplo, é um número de 12 dígitos emitido pela [Autoridade de Identificação Única da Índia](https://uidai.gov.in/en/about-aadhaar).
- **Perguntas pessoais e sensíveis:** categoria de reserva ou casta, religião, nome do seu pai, mãe, responsável legal ou cônjuge, estado civil, data de nascimento, nacionalidade, domicílio e gênero.

Quando um formulário pergunta qualquer uma dessas coisas, o Alex deixa o campo vazio e o lista em **“Preencha estes campos por conta própria antes de enviar”**, com o rótulo do próprio campo no formulário. Você digita essas respostas por conta própria, na janela do navegador, antes de clicar em Enviar.

Por que não salvar tudo uma vez e preencher sempre? Porque esses são justamente os dados que você menos gostaria de ver vazados, e os mais fáceis de errar sem perceber:

- **Números de documentos e datas de nascimento nunca são guardados.** O Alex nunca guardou números de documentos oficiais nem datas de nascimento, e isso não mudou para a Índia. O que o Alex nunca guarda não pode vazar dos dados do Alex, e o Alex nunca preenche esses dados por você.
- **Respostas a perguntas sensíveis também nunca são guardadas.** Quando o Alex reconhece que uma pergunta pede sua categoria de reserva ou casta, sua religião ou o nome de um dos pais, responsável legal ou cônjuge, o Alex nunca salva sua resposta e nunca pede a um modelo de IA que escreva uma.
- **Respostas de igualdade de oportunidades dos EUA ficam em formulários dos EUA.** Se você salvou respostas às perguntas voluntárias de autoidentificação dos EUA, o Alex as usa só em formulários de vagas que localiza nos Estados Unidos: pela localização do anúncio ou, quando o anúncio não cita um lugar, pelo site, pelo idioma do formulário ou pelo seu próprio país. Quando o Alex não consegue saber onde fica uma vaga, considera que ela não é nos Estados Unidos. A pergunta de gênero de um formulário indiano é sempre você quem responde.

Todo o resto funciona como antes. Os dados que o Alex guarda ficam no seu computador, em um banco de dados criptografado quando o seu sistema permite. Os modelos de IA veem marcadores como `{{phone.primary}}` em vez dos seus dados de contato e do seu endereço, e o Alex coloca os valores reais no seu computador. A [página de privacidade desde a concepção](/privacy-by-design) explica como isso funciona.

## O Alex continua nunca enviando sua candidatura

Nada nesta versão muda a regra mais importante: **o Alex nunca envia uma candidatura.** O Alex para antes do botão final, mostra o que foi preenchido e de onde veio cada resposta, e lista o que você ainda precisa preencher por conta própria. Você confere tudo na janela do navegador e clica em Enviar quando quiser.

O agente do navegador também é opcional. Se você preferir preencher os formulários indianos à mão, o Alex continua escrevendo seu currículo e sua carta de apresentação personalizados, e você mesmo os envia.

## Ainda não conferido por alguém na Índia

Criamos o suporte à Índia a partir de fontes oficiais e públicas, como os sites da UIDAI e do Departamento de Imposto de Renda, os guias para empregadores de um grande site de vagas indiano e um artigo sobre o formulário de inscrição de um concurso público. Cada fonte está listada no código do Alex com a data em que a consultamos. Algumas páginas oficiais não puderam ser lidas automaticamente, e os rótulos em hindi, marati, telugo, bengali e urdu ainda não foram conferidos por alguém que fale esses idiomas e preencha esses formulários.

Por isso, Seus dados mostra uma nota quando a Índia é o seu país: “Os dados da Índia ainda não foram conferidos por alguém que mora lá.” Ao lado há um link **Informar um problema**. Ele abre o seu próprio app de e-mail com uma mensagem para nós; o Alex não envia nada.

Se você mora na Índia e algo parece errado, como um campo que o Alex não reconhece, um rótulo no seu idioma que o Alex lê errado ou uma pergunta que deveria ter ficado para você, conte para a gente. Um e-mail de uma linha com o rótulo do campo já ajuda.

## O que vem por aí

A Índia é o primeiro país depois dos Estados Unidos. Cada país novo chega na sua própria versão, pesquisado a partir das suas próprias fontes e anunciado aqui no blog. Planejamos adicionar em seguida Japão, Brasil, Egito, Indonésia e Vietnã, e depois Bangladesh e Paquistão.

## Em resumo

O Alex agora preenche formulários de candidatura indianos com seu endereço, código PIN, estado, número de celular e aviso prévio, em inglês e em cinco idiomas indianos. Pergunta a você o seu CTC atual, deixa números de documentos e perguntas sensíveis para você preencher por conta própria e nunca guarda seus números de documentos nem sua data de nascimento. E continua nunca clicando em Enviar.

[Baixe o Alex](/download) para usar na sua próxima candidatura na Índia, e leia como o Alex mantém seus dados no seu computador na [página de privacidade desde a concepção](/privacy-by-design).
