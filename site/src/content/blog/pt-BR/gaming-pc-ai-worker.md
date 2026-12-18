---
title: Transforme seu PC gamer em um ajudante de IA grátis do Alex
description: Ollama e LM Studio rodam modelos de IA de graça no seu computador. Como instalar um em um PC gamer e deixar o Alex usá-lo, nele ou pela sua rede de casa.
date: 2026-12-15
author: Quanhex
tags:
  - privacidade
translationKey: gaming-pc-ai-worker
translatedFrom:
  language: en
  hash: d27174a2ebfa8dd5
draft: false
---

O Alex precisa de um modelo de IA para adaptar seu currículo e escrever suas cartas de apresentação. Você pode usar os modelos gratuitos do OpenRouter, com um limite diário, ou rodar os modelos você mesmo. Se você tem um PC gamer, já tem a parte mais importante: uma placa de vídeo feita para fazer uma quantidade enorme de cálculos ao mesmo tempo, que é exatamente o que os modelos de IA precisam.

Dois programas gratuitos, o Ollama e o LM Studio, transformam esse PC em um servidor de modelos. O Alex conversa com qualquer um deles. Não há custo por uso nem limite diário, e quando o Alex roda no mesmo computador, nada do que você escreve sai dele. Este post mostra a configuração, primeiro com o Alex no próprio PC gamer e depois com o Alex no seu notebook e o PC gamer fazendo o trabalho de IA do outro lado da sala.

## Por que um PC gamer funciona bem

Modelos de IA são arquivos grandes cheios de números. Para escrever uma frase, um modelo percorre esses números de novo e de novo, e é na memória da própria placa de vídeo que ele faz isso mais rápido. Um modelo que cabe na memória da sua placa de vídeo roda rápido; um que não cabe transborda para a memória principal do computador e fica bem mais lento.

Esse é o equilíbrio a ter em mente: modelos maiores costumam escrever melhor e rodar mais devagar, e precisam de mais memória. Os dois programas mostram o tamanho do download de cada modelo, e o Alex sugere modelos que cabem no seu computador. Modelos pequenos são um bom começo, mas erram mais. As verificações do Alex pegam muitos desses erros, como um nome ou número que não está no seu currículo, e devolvem o trabalho, então um modelo mais forte economiza seu tempo.

## Passo 1: Instale o Ollama ou o LM Studio

Você só precisa de um deles. Os dois são gratuitos.

- **[Ollama](https://ollama.com/download)** roda em segundo plano, sem janela própria. É a escolha mais simples se você só quer que o Alex funcione: o Alex pode baixar modelos nele para você.
- **[LM Studio](https://lmstudio.ai)** é um app com janela, onde você pode explorar modelos, testá-los em um chat e ver a velocidade de cada um. É uma boa escolha se você gosta de comparar modelos por conta própria.

Instale o que preferir para Windows, macOS ou Linux e abra uma vez.

## Passo 2: Pegue um modelo

**Com o Ollama,** deixe o Alex fazer isso. No Alex, abra Configurações, depois **Modelos no seu computador**, e escolha **Usar modelos no meu computador**. O Alex encontra o Ollama, lista em **Baixar um modelo** os modelos que cabem no seu computador e mostra o tamanho de cada download antes de começar. Escolha um e espere terminar.

**Com o LM Studio,** baixe um modelo pela busca do próprio LM Studio e depois carregue-o. O Alex lista os modelos que o LM Studio tem.

Nos dois casos, use **Testar** ao lado de um modelo no Alex. O teste verifica o que o modelo consegue fazer, como dar respostas no formato exato de que o Alex precisa, e o Alex usa o resultado para decidir quais tarefas o modelo pode assumir.

## Passo 3: Deixe o Alex usar o modelo

Se o Alex está no PC gamer, você está quase terminando. O Alex procura o Ollama e o LM Studio nos endereços de sempre no mesmo computador e oferece usar o que estiver rodando. Depois abra **Modelos de IA** em Configurações: os modelos que rodam ali aparecem marcados como “No seu computador, gratuito e privado”, e você pode escolher um para cada tarefa ou deixar o Alex escolher.

O LM Studio precisa de um passo a mais: o servidor local dele precisa estar rodando. Ative-o nas configurações de desenvolvedor do LM Studio, como explica o [guia do servidor do LM Studio](https://lmstudio.ai/docs/developer/core/server).

## Usando o PC gamer pelo notebook

Talvez você prefira se candidatar pelo notebook, no sofá, enquanto o PC gamer faz o trabalho pesado. O Alex pode usar um servidor de modelos em outro computador da sua rede de casa.

1. **Deixe o servidor aceitar conexões da sua rede.** De fábrica, os dois programas só respondem ao computador em que rodam. No LM Studio, ative **Serve on Local Network** nas configurações do servidor. No Ollama, defina a configuração `OLLAMA_HOST` como `0.0.0.0`, como explica o [FAQ do Ollama](https://docs.ollama.com/faq) para Windows, macOS e Linux, e reinicie o Ollama. O firewall do seu sistema pode perguntar se deve permitir isso; permita só para a sua rede privada de casa.
2. **Descubra o endereço do PC gamer** na sua rede. Ele costuma ser parecido com `192.168.1.20`.
3. **Conecte o Alex no notebook.** Em Configurações, **Modelos no seu computador**, escolha o programa e digite o endereço com a porta do programa: `http://192.168.1.20:11434` para o Ollama ou `http://192.168.1.20:1234` para o LM Studio. Escolha **Conectar**.

Mantenha o PC gamer ligado e acordado enquanto o Alex trabalha. Se ele entrar em suspensão, o Alex avisa que o programa não responde e espera; acorde o PC, abra o programa se precisar e continue.

## O que fica privado

Quando o Alex e o modelo rodam no mesmo computador, seu currículo e o anúncio da vaga nunca saem dele. Essa é a única configuração que o Alex chama de privada.

Quando o modelo roda em outro computador, o Alex diz isso com clareza: “Este é outro computador da sua rede. Seu currículo e a descrição da vaga serão enviados para ele.” Na sua própria rede de casa, esse computador é seu, mas a conexão não é criptografada, então use só em uma rede em que você confia, nunca em Wi-Fi público. O Alex nunca envia um currículo pela internet para um endereço sem `https://`.

Em qualquer caso, seus dados de contato, seu endereço e suas respostas sobre igualdade de oportunidades de “Seus dados” são trocados por marcadores antes que qualquer modelo veja uma solicitação, e o Alex preenche os valores reais no computador em que roda.

Um ponto de atenção com o Ollama: ele também oferece modelos na nuvem, que rodam nos servidores do Ollama em vez do seu PC. O Alex marca esses modelos com “Roda na internet, por meio do programa no seu computador”, para você saber diferenciá-los. Se a privacidade é o motivo de você ter configurado o PC gamer, escolha modelos sem esse rótulo.

## Experimente

Um PC gamer parado entre uma partida e outra pode escrever de graça sua próxima carta de apresentação. [Baixe o Alex](/download), instale o Ollama ou o LM Studio e experimente. Para ver exatamente o que o Alex envia e para onde, leia a [página de privacidade desde a concepção](/privacy-by-design).
