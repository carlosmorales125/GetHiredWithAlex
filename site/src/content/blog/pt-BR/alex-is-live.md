---
title: 'O Alex chegou: gratuito, de código aberto e privado'
description: O Alex, um app de desktop gratuito que adapta seu currículo e sua carta de apresentação com IA, chegou ao Windows, macOS e Linux. O que faz e como é feito.
date: 2026-12-14
author: Quanhex
tags:
  - privacidade
  - currículos
translationKey: alex-is-live
translatedFrom:
  language: en
  hash: 5b2c458f09ddafcf
draft: false
---

Candidatar-se a vagas exige digitar a mesma coisa muitas vezes. Cada vaga quer um currículo com um formato um pouco diferente, uma carta de apresentação escrita para aquela empresa e um formulário que pede seu endereço pela décima vez na semana. Ferramentas de IA podem ajudar, mas a maioria quer uma conta, uma mensalidade e uma cópia de toda a sua trajetória profissional nos servidores delas.

O Alex é a nossa resposta. É um app de desktop para Windows, macOS e Linux que adapta seu currículo e sua carta de apresentação a cada vaga com IA e pode preencher o formulário de candidatura por você em um navegador de verdade, parando antes de enviar qualquer coisa. A partir de hoje, qualquer pessoa pode baixar o Alex. Este post explica o que o Alex faz, por que não custa nada, como mantém seus dados no seu computador e com o que foi construído.

## O que o Alex faz

- **Lê a vaga.** Cole um link ou o texto de um anúncio, e o Alex extrai o cargo, a empresa e o que a vaga pede.
- **Confere a compatibilidade primeiro.** Antes de escrever qualquer coisa, o Alex compara os requisitos informados na vaga com seu currículo. Se faltar um requisito obrigatório, como uma habilitação ou um diploma, o Alex avisa e deixa você escolher outro currículo ou parar.
- **Adapta seu currículo e escreve uma carta de apresentação.** O Alex reformula, reorganiza e destaca o que já está no seu currículo. O Alex nunca inventa empregadores, cargos, datas, diplomas, habilidades ou números: verificações no código garantem que os nomes e números escritos venham do seu currículo ou do anúncio da vaga, e devolvem o trabalho quando não vêm.
- **Deixa você revisar tudo.** Você pode editar qualquer parte, pedir uma nova versão com um desejo (“mais curto”, “mais sobre liderança”) e aprovar. Depois, o Alex salva os documentos como arquivos PDF e Word.
- **Preenche a candidatura, se você quiser.** Com “Preencha para mim”, o Alex abre o formulário de candidatura da vaga em um navegador e preenche o que tem uma resposta clara. O Alex nunca clica em Enviar: você revisa cada valor e envia a candidatura. Se preferir se candidatar manualmente, todo o resto funciona sem esta parte.
- **Acompanha tudo.** Uma fila trabalha nas vagas que você adiciona, uma de cada vez, e o “Histórico” mostra cada candidatura com seu status e custo.

O Alex funciona em 18 idiomas, incluindo árabe e urdu, escritos da direita para a esquerda, com modo claro e escuro e suporte a leitores de tela e uso só pelo teclado.

## Por que é gratuito

Não há assinatura, conta nem login. Você baixa o Alex e já pode usar. O trabalho de IA roda em um de dois lugares, e você escolhe:

- **No seu próprio computador**, com um programa gratuito como o [Ollama](https://ollama.com/download) ou o [LM Studio](https://lmstudio.ai). Não há custo por uso. Nosso próximo post explica como um PC gamer pode fazer esse trabalho.
- **Pelo OpenRouter**, com sua própria chave. O [OpenRouter](https://openrouter.ai) oferece modelos gratuitos com um [limite diário](https://openrouter.ai/docs/api/reference/limits), e o Alex escolhe modelos gratuitos, a menos que você escolha outros. Se você escolher um modelo pago, o Alex mostra o custo estimado com base nos preços atuais do OpenRouter no momento da escolha.

O Alex é de código aberto sob a [licença AGPL-3.0](https://github.com/carlosmorales125/GetHiredWithAlex/blob/main/LICENSE), e o código está [no GitHub](https://github.com/carlosmorales125/GetHiredWithAlex). Se o Alex ajudar você e você quiser retribuir, em breve você poderá apoiar o Alex com uma gorjeta na [página de apoio](/support). A gorjeta nunca será obrigatória e não desbloqueia nada.

## Como o Alex mantém seus dados privados

Seus currículos, seus dados e suas candidaturas ficam no seu computador, em um banco de dados que o Alex criptografa com uma chave guardada no chaveiro do seu sistema (no Linux, isso exige um chaveiro de senhas; sem ele, o Alex avisa que os dados não estão criptografados). Não existe nenhum servidor do Alex que guarde seus dados.

Quando o Alex pede a um modelo de IA que escreva, o modelo recebe o que a tarefa precisa: seu currículo e o anúncio da vaga. Seus dados de contato, seu endereço e suas respostas sobre igualdade de oportunidades salvos em “Seus dados” são trocados por marcadores antes de qualquer envio, e o Alex coloca os valores reais de volta no seu computador. Os dados de contato dentro do texto de um currículo são encontrados por regras, que podem deixar alguns passar, então vale a pena revisar seu currículo antes de começar.

Algumas coisas o Alex nunca guarda: números de documentos de identificação, sua data de nascimento, dados de pagamento e senhas. Quando um formulário pede um deles, o Alex deixa o campo vazio e o coloca em uma lista para você preencher.

O Alex não tem telemetria nem rastreamento. O Alex só se conecta ao serviço de IA que você escolheu, aos sites de vagas que você abre, à verificação de atualizações no GitHub, a um download único de navegador se você concordar e, somente se você se inscrever, à nossa lista de e-mails. A [página de privacidade desde a concepção](/privacy-by-design) explica cada conexão em linguagem simples.

## Com o que o Alex foi construído

Para quem tem curiosidade técnica, eis o que há dentro do Alex:

- **[Electron](https://www.electronjs.org)**, **React** e **TypeScript** para o app de desktop, para que um único código rode no Windows, macOS e Linux.
- **[LangGraph.js](https://langchain-ai.github.io/langgraphjs/)** para o trabalho de IA. Cada vaga roda como um grafo explícito de etapas, salvo em disco depois de cada uma, para que o Alex possa pausar para perguntar algo a você e continuar depois, mesmo após reiniciar.
- **SQLite**, criptografado, para seus dados e para essas etapas salvas.
- **[Playwright MCP](https://github.com/microsoft/playwright-mcp)** para preencher formulários em um navegador de verdade, atrás de uma verificação no código que bloqueia todo clique que poderia enviar uma candidatura.
- **OpenRouter, Ollama e LM Studio** como provedores de IA intercambiáveis: cada recurso funciona com qualquer um deles ou com uma combinação.
- **Astro** para este site, que também está em 18 idiomas, servido pelo Cloudflare Pages. As atualizações são baixadas do GitHub Releases.

As regras que importam para sua privacidade e para a veracidade dos seus documentos ficam no código, não em prompts: o que pode ser enviado a um modelo, o que pode ser digitado em um formulário e o que conta como fato.

## Uma primeira versão

Esta é a primeira versão pública do Alex, e é justo dizer o que ainda está por melhorar:

- Os instaladores ainda não são assinados, então o Windows e o macOS mostram um aviso na primeira vez que você abre o Alex. A [página de download](/download) explica como passar por ele.
- O preenchimento de formulários foi feito primeiro para candidaturas nos Estados Unidos. Outros países virão um de cada vez, cada um com seu próprio post neste blog.
- Modelos de IA pequenos erram mais que os grandes. As verificações do Alex pegam muitos desses erros e devolvem o trabalho, mas leia cada documento antes de enviar.

Se algo não funcionar como você espera, conte para nós pela [página de apoio](/support).

## Experimente

O Alex ajuda você a se candidatar; não pode prometer um emprego. O que o Alex pode fazer é tirar das suas mãos a digitação repetida, para você dedicar seu tempo às candidaturas que importam. [Baixe o Alex](/download) para Windows, macOS ou Linux e leia como o Alex mantém seus dados no seu computador na [página de privacidade desde a concepção](/privacy-by-design).
