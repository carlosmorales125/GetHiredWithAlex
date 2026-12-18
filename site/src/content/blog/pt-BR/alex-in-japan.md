---
title: O Alex agora funciona com candidaturas no Japão
description: 'O Alex agora preenche formulários japoneses: leitura do nome, código postal, província e partes do endereço. My Number, nascimento e foto ficam com você.'
date: 2026-12-17
author: Quanhex
tags:
  - privacidade
  - currículos
translationKey: alex-in-japan
translatedFrom:
  language: en
  hash: 71ace1d083c0f924
draft: false
---

O Alex já conseguia escrever seu currículo e sua carta de apresentação em japonês, mas preencher um formulário de candidatura japonês era outra história. Um formulário japonês pede o sobrenome e o nome em campos separados, geralmente seguidos de como cada um se lê em katakana (セイ e メイ). Ele divide o endereço em código postal, província, cidade, número do quarteirão (番地) e prédio e apartamento. E pode perguntar coisas que um formulário dos EUA nunca pergunta: seu My Number, seu domicílio de registro (本籍), sua data de nascimento, uma foto.

Esta versão muda isso. O Alex agora sabe como os formulários de vagas japoneses são montados, preenche o que dá com os seus dados e devolve o resto para você de propósito. Este post explica o que funciona, o que o Alex deixa para você e por quê, e como você pode nos ajudar a acertar.

## O que funciona para candidaturas no Japão

**Seus dados, no formato japonês.** Em Configurações, ou durante a primeira configuração, você pode escolher o Japão como seu país. Seus dados passa então a pedir a leitura do seu nome ao lado do nome, e o endereço do jeito que os formulários japoneses pedem: código postal, província, cidade, rua, número do quarteirão, e prédio e apartamento em linhas separadas. O Alex também confere os números de telefone e avisa quando um número não parece japonês.

**O Alex sabe quando uma vaga é no Japão.** Quando você adiciona uma vaga, o Alex descobre o país pela localização do anúncio da vaga, como “Tokyo” ou “東京”, e pelo site e pelo idioma do formulário. Isso importa, porque o país da vaga decide como o Alex trata o formulário e o seu currículo. Uma vaga em Tóquio anunciada em inglês continua tendo um formulário japonês lido em japonês.

**Rótulos de formulário em japonês e inglês.** Os formulários japoneses costumam estar em japonês, e às vezes em inglês. O Alex reconhece os campos de um formulário japonês nos dois idiomas.

**O que o Alex preenche.** Quando você escolhe “Preencha para mim”, o Alex preenche os campos para os quais tem uma resposta clara em Seus dados: seu sobrenome e seu nome, as leituras deles, seu e-mail, seu número de telefone e seu endereço em partes (código postal, província, cidade, rua, número do quarteirão, prédio e apartamento). Ao lado de cada resposta, a revisão mostra de onde ela veio.

**Seu nome, na ordem certa e com a leitura certa.** Em um formulário japonês, o Alex escreve o nome completo com o sobrenome primeiro. As leituras vêm só do que você salvou em Seus dados: o Alex nunca inventa uma leitura em katakana a partir da grafia do seu nome em letras latinas. Se você não salvou uma leitura e o formulário pede uma, o Alex pergunta a você.

**Seu currículo, para uma vaga no Japão.** Os currículos exportados para uma vaga no Japão usam papel A4, a não ser que você tenha escolhido um tamanho do papel em Configurações. Os currículos japoneses costumam ter foto e data de nascimento: o [modelo de currículo publicado pelo Ministério da Saúde, Trabalho e Bem-Estar do Japão](https://www.mhlw.go.jp/content/11600000/04.pdf) tem um espaço para cada um. O Alex nunca guarda nenhum dos dois, então deixa um espaço vazio identificado para ambos nos arquivos PDF e Word que salva, e a revisão avisa você disso. Você mesmo adiciona sua foto e sua data de nascimento, no arquivo do Word. O currículo do Alex não é o próprio formulário padrão de 履歴書; é o seu currículo personalizado, com espaço para esses dois dados.

## O que o Alex deixa para você, e por quê

Algumas perguntas dos formulários japoneses tratam de quem você é, não do que você sabe fazer. O Alex não responde a elas por você:

- **Números de documentos:** My Number (número individual), cartão de residência, carteira de motorista, passaporte, números da pensão básica e do seguro de emprego. A Agência Digital do Japão diz que as empresas só podem pedir seu My Number para [procedimentos de previdência social, impostos e desastres](https://www.digital.go.jp/policies/mynumber_faq_04), e não antes de decidirem contratar você.
- **Perguntas pessoais e sensíveis:** data de nascimento, idade, gênero, foto, domicílio de registro (本籍) e local de nascimento, cônjuge e família, nacionalidade, status de residência, religião, partido político e outras crenças, e saúde ou tipo sanguíneo. O Ministério da Saúde, Trabalho e Bem-Estar pede aos empregadores [que nem perguntem sobre muitos desses pontos](https://www.mhlw.go.jp/www2/topics/topics/saiyo/saiyo1.htm), como seu domicílio de registro, sua família, sua religião e o partido que você apoia.

Quando um formulário pergunta qualquer uma dessas coisas, o Alex deixa o campo vazio e o lista em **“Preencha estes campos por conta própria antes de enviar”**, com o rótulo do próprio campo no formulário, como マイナンバー ou 本籍. O envio de uma foto também aparece ali. Você digita essas respostas por conta própria, na janela do navegador, antes de clicar no botão de enviar.

Por que não salvar tudo uma vez e preencher sempre? Porque esses são justamente os dados que você menos gostaria de ver vazados, e os mais fáceis de errar sem perceber:

- **Números de documentos e datas de nascimento nunca são guardados.** O Alex nunca guardou números de documentos oficiais nem datas de nascimento, e isso não mudou para o Japão. O que o Alex nunca guarda não pode vazar dos dados do Alex, e o Alex nunca preenche esses dados por você.
- **Respostas a perguntas sensíveis também nunca são guardadas.** Quando o Alex reconhece que uma pergunta pede seu domicílio de registro, sua família, sua religião ou outro desses pontos, o Alex nunca salva sua resposta e nunca pede a um modelo de IA que escreva uma.
- **Respostas de igualdade de oportunidades dos EUA ficam em formulários dos EUA.** Se você salvou respostas às perguntas voluntárias de autoidentificação dos EUA, o Alex as usa só em formulários de vagas que localiza nos Estados Unidos. A pergunta de 性別 (gênero) de um formulário japonês é sempre você quem responde.

Todo o resto funciona como antes. Os dados que o Alex guarda ficam no seu computador, em um banco de dados criptografado quando o seu sistema permite. Os modelos de IA veem marcadores como `{{phone.primary}}` em vez dos seus dados de contato e do seu endereço, e o Alex coloca os valores reais no seu computador. A [página de privacidade desde a concepção](/privacy-by-design) explica como isso funciona.

## O Alex continua nunca enviando sua candidatura

Nada nesta versão muda a regra mais importante: **o Alex nunca envia uma candidatura.** O Alex para antes do botão final (送信 em muitos formulários japoneses), mostra o que foi preenchido e de onde veio cada resposta, e lista o que você ainda precisa preencher por conta própria. Você confere tudo na janela do navegador e clica no botão quando quiser.

O agente do navegador também é opcional. Se você preferir preencher os formulários japoneses à mão, o Alex continua escrevendo seu currículo e sua carta de apresentação personalizados, e você mesmo os envia.

## Ainda não conferido por alguém no Japão

Criamos o suporte ao Japão a partir de fontes oficiais e públicas: as perguntas e respostas da Agência Digital sobre o My Number, as orientações do Ministério da Saúde, Trabalho e Bem-Estar sobre contratação justa e o seu modelo de currículo, o material da Agência de Serviços de Imigração sobre o cartão de residência e as páginas de ajuda de grandes sites de vagas japoneses. Cada fonte está listada no código do Alex com a data em que a consultamos. Alguns desses sites não puderam ser lidos automaticamente, e os rótulos em japonês ainda não foram conferidos por alguém que more no Japão e preencha esses formulários.

Por isso, Seus dados mostra uma nota quando o Japão é o seu país: “Os dados deste país ainda não foram conferidos por alguém que more lá: Japão.” Ao lado há um link **Informar um problema**. Ele abre o seu próprio app de e-mail com uma mensagem para nós; o Alex não envia nada.

Se você mora no Japão e algo parece errado, como um campo que o Alex não reconhece, um rótulo que o Alex lê errado ou uma pergunta que deveria ter ficado para você, conte para a gente. Um e-mail de uma linha com o rótulo do campo já ajuda.

## O que vem por aí

O Japão é o terceiro país com que o Alex funciona, depois dos Estados Unidos e da Índia. Cada país novo chega na sua própria versão, pesquisado a partir das suas próprias fontes e anunciado aqui no blog. Planejamos adicionar em seguida Brasil, Egito, Indonésia e Vietnã.

## Em resumo

O Alex agora preenche formulários de candidatura japoneses com seu nome e a leitura dele, seu e-mail, número de telefone e endereço em partes, em japonês ou inglês. Deixa o My Number, sua data de nascimento, sua foto e as perguntas sensíveis para você preencher por conta própria, nunca guarda seus números de documentos nem sua data de nascimento, e deixa no seu currículo um espaço identificado para a foto e a data de nascimento que os empregadores japoneses esperam. E continua nunca clicando no botão de enviar.

[Baixe o Alex](/download) para usar na sua próxima candidatura no Japão, e leia como o Alex mantém seus dados no seu computador na [página de privacidade desde a concepção](/privacy-by-design).
