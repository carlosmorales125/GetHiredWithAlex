---
title: Faça do seu PC de jogos um ajudante de IA grátis para Alex
description: Ollama e LM Studio executam modelos de IA gratuitamente no seu computador. Como instalar um num PC de jogos para Alex usar, lá ou na sua rede de casa.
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

Alex precisa de um modelo de IA para adaptar o seu currículo e escrever as suas cartas de apresentação. Pode usar os modelos gratuitos do OpenRouter, com um limite diário, ou executar os modelos por conta própria. Se tem um PC de jogos, já tem a parte mais importante: uma placa gráfica feita para fazer um número enorme de cálculos ao mesmo tempo, que é exatamente o que os modelos de IA precisam.

Dois programas gratuitos, o Ollama e o LM Studio, transformam esse PC num servidor de modelos. Alex funciona com qualquer um deles. Não há custo por utilização nem limite diário, e quando Alex corre no mesmo computador, nada do que escreve sai de lá. Este artigo explica a configuração, primeiro com Alex no próprio PC de jogos e depois com Alex no seu portátil e o PC de jogos a fazer o trabalho de IA do outro lado da sala.

## Porque é que um PC de jogos funciona bem

Os modelos de IA são ficheiros grandes cheios de números. Para escrever uma frase, um modelo percorre esses números vezes sem conta, e é na memória da própria placa gráfica que o faz mais depressa. Um modelo que cabe na memória da sua placa gráfica corre depressa; um que não cabe transborda para a memória principal do computador e fica muito mais lento.

É este o compromisso a ter em mente: os modelos maiores costumam escrever melhor e correr mais devagar, e precisam de mais memória. Os dois programas mostram o tamanho da transferência de cada modelo, e Alex sugere modelos que cabem no seu computador. Os modelos pequenos são uma boa forma de começar, mas cometem mais erros. As verificações de Alex apanham muitos deles, como um nome ou um número que não está no seu currículo, e devolvem o trabalho, por isso um modelo mais forte poupa-lhe tempo.

## Passo 1: Instale o Ollama ou o LM Studio

Só precisa de um deles. Ambos são gratuitos.

- **[Ollama](https://ollama.com/download)** corre em segundo plano, sem janela própria. É a escolha mais simples se só quer que Alex funcione: Alex pode transferir modelos para lá por si.
- **[LM Studio](https://lmstudio.ai)** é uma aplicação com janela, onde pode explorar modelos, experimentá-los num chat e ver a que velocidade correm. É uma boa escolha se gosta de comparar modelos por conta própria.

Instale o que preferir para Windows, macOS ou Linux e abra-o uma vez.

## Passo 2: Obtenha um modelo

**Com o Ollama,** deixe Alex tratar disso. Em Alex, abra as Definições, depois **Modelos no seu computador**, e escolha **Usar modelos no meu computador**. Alex encontra o Ollama, lista em **Transferir um modelo** os modelos que cabem no seu computador e mostra o tamanho de cada transferência antes de começar. Escolha um e espere que termine.

**Com o LM Studio,** transfira um modelo através da pesquisa do próprio LM Studio e depois carregue-o. Alex lista os modelos que o LM Studio tem.

Em qualquer dos casos, use **Testar** ao lado de um modelo em Alex. O teste verifica o que o modelo consegue fazer, como dar respostas no formato exato de que Alex precisa, e Alex usa o resultado para decidir que tarefas o modelo pode assumir.

## Passo 3: Deixe Alex usar o modelo

Se Alex está no PC de jogos, está quase a terminar. Alex procura o Ollama e o LM Studio nos endereços habituais no mesmo computador e oferece-se para usar o que estiver em execução. Depois, abra **Modelos de IA** nas Definições: os modelos que correm lá aparecem marcados como «No seu computador, gratuito e privado», e pode escolher um para cada tarefa ou deixar Alex escolher.

O LM Studio precisa de um passo extra: o servidor local tem de estar em execução. Ative-o nas definições de programador do LM Studio, como explica o [guia do servidor do LM Studio](https://lmstudio.ai/docs/developer/core/server).

## Usar o PC de jogos a partir do portátil

Talvez prefira candidatar-se a partir do portátil, no sofá, enquanto o PC de jogos faz o trabalho pesado. Alex pode usar um servidor de modelos noutro computador da sua rede de casa.

1. **Deixe o servidor aceitar ligações da sua rede.** De origem, os dois programas só respondem ao computador onde correm. No LM Studio, ative **Serve on Local Network** nas definições do servidor. No Ollama, defina o parâmetro `OLLAMA_HOST` como `0.0.0.0`, como explicam as [perguntas frequentes do Ollama](https://docs.ollama.com/faq) para Windows, macOS e Linux, e reinicie o Ollama. A firewall do seu sistema pode perguntar se deve permitir isto; permita apenas para a sua rede privada de casa.
2. **Descubra o endereço do PC de jogos** na sua rede. Normalmente tem este aspeto: `192.168.1.20`.
3. **Ligue Alex no portátil.** Nas Definições, **Modelos no seu computador**, escolha o programa e introduza o endereço com a porta do programa: `http://192.168.1.20:11434` para o Ollama ou `http://192.168.1.20:1234` para o LM Studio. Escolha **Ligar**.

Mantenha o PC de jogos ligado e acordado enquanto Alex trabalha. Se entrar em suspensão, Alex avisa que o programa não responde e espera; acorde o PC, abra o programa se for preciso e continue.

## O que fica privado

Quando Alex e o modelo correm no mesmo computador, o seu currículo e o anúncio de emprego nunca saem de lá. É a única configuração a que Alex chama privada.

Quando o modelo corre noutro computador, Alex di-lo claramente: «Este é outro computador da sua rede. O seu currículo e a descrição do emprego vão ser enviados para ele.» Na sua própria rede de casa, esse computador é seu, mas a ligação não é encriptada, por isso use-a apenas numa rede em que confia, nunca numa rede Wi-Fi pública. Alex nunca envia um currículo pela internet para um endereço sem `https://`.

Em qualquer caso, os seus contactos, a sua morada e as suas respostas sobre igualdade de oportunidades de «Os seus dados» são substituídos por marcadores antes de qualquer modelo ver um pedido, e Alex preenche os valores reais no computador onde corre.

Um ponto de atenção com o Ollama: também oferece modelos na nuvem, que correm nos servidores do Ollama em vez de no seu PC. Alex marca-os com «Executado na internet, através do programa no seu computador», para que os possa distinguir. Se a privacidade é a razão por que configurou o PC de jogos, escolha modelos sem essa indicação.

## Experimente

Um PC de jogos parado entre partidas pode escrever gratuitamente a sua próxima carta de apresentação. [Transfira Alex](/download), instale o Ollama ou o LM Studio e experimente. Para ver exatamente o que Alex envia e para onde, leia a [página de privacidade desde a conceção](/privacy-by-design).
