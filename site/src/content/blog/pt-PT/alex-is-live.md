---
title: 'Alex já chegou: gratuito, de código aberto e privado'
description: Alex, uma aplicação gratuita que adapta currículo e carta de apresentação com IA, já existe para Windows, macOS e Linux. O que faz e como foi feito.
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

Candidatar-se a empregos obriga a escrever o mesmo muitas vezes. Cada anúncio quer um currículo com uma forma um pouco diferente, uma carta de apresentação escrita para aquela empresa e um formulário que pede a sua morada pela décima vez esta semana. As ferramentas de IA podem ajudar, mas a maioria exige uma conta, uma mensalidade e uma cópia de todo o seu percurso profissional nos servidores delas.

Alex é a nossa resposta. É uma aplicação de computador para Windows, macOS e Linux que adapta o seu currículo e a sua carta de apresentação a cada emprego com IA e pode preencher o formulário de candidatura por si num navegador real, parando antes de enviar o que quer que seja. A partir de hoje, qualquer pessoa pode transferir Alex. Este artigo explica o que Alex faz, porque não custa nada, como mantém os seus dados no seu computador e com que foi construído.

## O que Alex faz

- **Lê o emprego.** Cole uma ligação ou o texto de um anúncio, e Alex extrai o cargo, a empresa e o que o emprego exige.
- **Verifica primeiro a adequação.** Antes de escrever o que quer que seja, Alex compara os requisitos indicados no emprego com o seu currículo. Se faltar um requisito obrigatório, como uma licença ou um grau académico, Alex avisa-o e deixa-o escolher outro currículo ou parar.
- **Adapta o seu currículo e escreve uma carta de apresentação.** Alex reformula, reordena e destaca o que já está no seu currículo. Alex nunca inventa empregadores, cargos, datas, graus académicos, competências ou números: verificações no código garantem que os nomes e números escritos vêm do seu currículo ou do anúncio, e devolvem o trabalho quando não vêm.
- **Deixa-o rever tudo.** Pode editar qualquer parte, pedir uma nova versão com um desejo («mais curto», «mais sobre liderança») e aprovar. Depois, Alex guarda os documentos como ficheiros PDF e Word.
- **Preenche a candidatura, se quiser.** Com «Preencher por mim», Alex abre o formulário de candidatura do emprego num navegador e preenche aquilo para que tem uma resposta clara. Alex nunca clica em Enviar: é o utilizador que revê cada valor e envia a candidatura. Se preferir candidatar-se à mão, tudo o resto funciona sem esta parte.
- **Acompanha tudo.** Uma fila trata dos empregos que adiciona, um de cada vez, e o «Histórico» mostra cada candidatura com o seu estado e custo.

Alex funciona em 18 línguas, incluindo o árabe e o urdu, escritos da direita para a esquerda, com modo claro e escuro e suporte para leitores de ecrã e utilização só com o teclado.

## Porque é gratuito

Não há subscrição, conta nem início de sessão. Basta transferir Alex e começar. O trabalho de IA corre num de dois sítios, e a escolha é sua:

- **No seu próprio computador**, com um programa gratuito como o [Ollama](https://ollama.com/download) ou o [LM Studio](https://lmstudio.ai). Não há custo por utilização. O nosso próximo artigo explica como um PC de jogos pode fazer este trabalho.
- **Através do OpenRouter**, com a sua própria chave. O [OpenRouter](https://openrouter.ai) oferece modelos gratuitos com um [limite diário](https://openrouter.ai/docs/api/reference/limits), e Alex escolhe modelos gratuitos, a não ser que escolha outros. Se escolher um modelo pago, Alex mostra o custo estimado segundo os preços atuais do OpenRouter no momento da escolha.

Alex é de código aberto, com a [licença AGPL-3.0](https://github.com/carlosmorales125/GetHiredWithAlex/blob/main/LICENSE), e o código está [no GitHub](https://github.com/carlosmorales125/GetHiredWithAlex). Se Alex o ajudar e quiser retribuir, em breve poderá apoiar Alex com uma gorjeta na [página de apoio](/support). A gorjeta nunca será obrigatória e não desbloqueia nada.

## Como Alex mantém os seus dados privados

Os seus currículos, os seus dados e as suas candidaturas ficam no seu computador, numa base de dados que Alex encripta com uma chave guardada no porta-chaves do seu sistema (no Linux, isto exige um porta-chaves; sem ele, Alex avisa que os dados não estão encriptados). Não existe nenhum servidor de Alex que guarde os seus dados.

Quando Alex pede a um modelo de IA que escreva, o modelo recebe aquilo de que a tarefa precisa: o seu currículo e o anúncio de emprego. Os seus contactos, a sua morada e as suas respostas sobre igualdade de oportunidades guardados em «Os seus dados» são substituídos por marcadores antes de qualquer envio, e Alex volta a colocar os valores reais no seu computador. Os contactos dentro do texto de um currículo são encontrados por regras, que podem falhar alguns, por isso vale a pena rever o seu currículo antes de começar.

Há coisas que Alex nunca guarda: números de documentos de identificação, a sua data de nascimento, dados de pagamento e palavras-passe. Quando um formulário pede um destes, Alex deixa o campo vazio e coloca-o numa lista para que o preencha.

Alex não tem telemetria nem rastreio. Liga-se apenas ao serviço de IA que escolheu, aos sites de emprego que abre, à verificação de atualizações no GitHub, a uma transferência única de um navegador se concordar e, só se se inscrever, à nossa lista de e-mail. A [página de privacidade desde a conceção](/privacy-by-design) explica cada ligação em linguagem simples.

## Com que Alex foi construído

Para quem tem curiosidade técnica, eis o que há dentro de Alex:

- **[Electron](https://www.electronjs.org)**, **React** e **TypeScript** para a aplicação de computador, para que um único código corra em Windows, macOS e Linux.
- **[LangGraph.js](https://langchain-ai.github.io/langgraphjs/)** para o trabalho de IA. Cada emprego corre como um grafo explícito de passos, guardado no disco depois de cada um, para que Alex possa fazer uma pausa para lhe perguntar algo e continuar mais tarde, mesmo depois de reiniciar.
- **SQLite**, encriptado, para os seus dados e para esses passos guardados.
- **[Playwright MCP](https://github.com/microsoft/playwright-mcp)** para preencher formulários num navegador real, atrás de uma verificação no código que bloqueia qualquer clique que possa enviar uma candidatura.
- **OpenRouter, Ollama e LM Studio** como fornecedores de IA intercambiáveis: cada funcionalidade trabalha com qualquer um deles, ou com uma combinação.
- **Astro** para este site, também em 18 línguas, servido pelo Cloudflare Pages. As atualizações são transferidas do GitHub Releases.

As regras que importam para a sua privacidade e para a veracidade dos seus documentos estão no código, não em prompts: o que pode ser enviado a um modelo, o que pode ser escrito num formulário e o que conta como facto.

## Uma primeira versão

Esta é a primeira versão pública de Alex, e é honesto dizer o que ainda está por afinar:

- Os instaladores ainda não estão assinados, por isso o Windows e o macOS mostram um aviso da primeira vez que abre Alex. A [página de transferência](/download) explica como o ultrapassar.
- O preenchimento de formulários foi feito primeiro para candidaturas nos Estados Unidos. Outros países chegarão um de cada vez, cada um com o seu próprio artigo neste blogue.
- Os modelos de IA pequenos cometem mais erros do que os grandes. As verificações de Alex apanham muitos deles e devolvem o trabalho, mas leia cada documento antes de o enviar.

Se algo não funcionar como espera, diga-nos através da [página de apoio](/support).

## Experimente

Alex ajuda-o a candidatar-se; não pode prometer-lhe um emprego. O que Alex pode fazer é poupá-lo à escrita repetida, para que dedique o seu tempo às candidaturas que importam. [Transfira Alex](/download) para Windows, macOS ou Linux e leia como Alex mantém os seus dados no seu computador na [página de privacidade desde a conceção](/privacy-by-design).
