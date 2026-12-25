---
title: Alex agora preenche candidaturas para vagas no Paraguai
description: Alex preenche formulários paraguaios em espanhol ou inglês, com barrio, cidade e departamento. Sua C.I., seu RUC e respostas pessoais ficam com você.
date: 2026-12-25
author: Quanhex
tags:
  - privacidade
  - currículos
translationKey: alex-in-paraguay
translatedFrom:
  language: en
  hash: 33efefe1832ef88c
draft: false
---

Alex já escrevia seu currículo e sua carta de apresentação em espanhol, mas preencher um formulário de candidatura paraguaio ainda era tarefa sua. Além do nome e do endereço, esses formulários pedem a cédula, muitas vezes o RUC e, às vezes, se você contribui para o IPS, a previdência social.

Esta versão muda isso. Alex preenche o que seus dados respondem e devolve o resto para você, de propósito. Veja o que funciona, o que acontece num formulário em guarani, o que fica com você e por quê, e como você pode ajudar.

## O que funciona nas candidaturas para o Paraguai

**Seus dados, com o Paraguai como país de residência.** Em Configurações, ou na configuração inicial, você pode escolher o Paraguai como o país onde mora. A partir daí, Alex pede rua e número, barrio, cidade, código postal e departamento. Assunção, que não pertence a nenhum departamento, está na mesma lista.

**Alex sabe quando uma vaga é no Paraguai.** Alex descobre o país de uma vaga pelo local do anúncio, como "Asunción, Paraguay", "Ciudad del Este" ou "San Lorenzo, Central", e pelos sites cujo endereço termina em `.py`. "Asunción", "San Lorenzo" e "Concepción" sozinhos são lugares em vários países, então Alex não tenta adivinhar.

**Barrio, distrito e departamento, cada um no seu lugar.** "Barrio" e "Barrio / Compañía" recebem seu barrio (o bairro), e "Departamento", seu departamento. No Paraguai, um distrito é [a mesma coisa que um municipio](https://prod.redatam.org/redpry/censos/cpv2022/glosario-indic-dem_2022.pdf), então "Distrito", "Municipio" e "Ciudad / Distrito" recebem sua cidade, nunca seu barrio.

**O salário que você quer, não o que você tem.** "Pretensión salarial" recebe o salário que você quer, tirado de Seus dados. Um campo sobre o salário atual é sempre perguntado a você.

**O que mais Alex preenche.** Quando você escolhe "Preencha para mim", Alex preenche nomes, sobrenomes, e-mail e celular. Um campo para telefone fixo ("línea baja") é perguntado a você. Ao lado de cada resposta, a revisão mostra de onde ela veio.

**Seu currículo.** Os currículos exportados para uma vaga no Paraguai usam [papel A4](https://en.wikipedia.org/wiki/ISO_216), a menos que você tenha escolhido outro tamanho em Configurações. Alguns modelos paraguaios de currículo, como [o de uma universidade pública](https://medicina.uni.edu.py/wp-content/uploads/2024/11/CURRICULUM-.pdf), pedem foto e data de nascimento. Alex deixa as duas de fora e avisa você na revisão, para que você possa decidir.

## Num formulário em guarani

O guarani é [uma língua oficial do Paraguai](https://en.wikipedia.org/wiki/Languages_of_Paraguay) ao lado do espanhol, mas Alex não sabe ler formulários em guarani. Alex só lê os botões de um formulário nas línguas cujas palavras para "enviar" nós conferimos, e não temos nenhuma palavra em guarani conferida.

Então, num formulário em guarani:

- **Os campos que Alex não sabe ler são perguntados a você.** Alex pergunta a você sobre cada campo cujo rótulo não entende. Ainda assim, um modelo de IA pode colocar um dos seus dados em um campo desses com base no rótulo; a revisão marca esse campo como **"Identificado pela IA"**, para que você possa conferir.
- **Alex não clica em nenhum botão em guarani.** Quando o único jeito de seguir é um botão em guarani, Alex para e avisa, e o clique fica com você. Um botão que Alex não sabe ler pode ser justamente o que envia sua candidatura.

Na prática, um formulário em guarani é preenchido quase todo por você.

## O que Alex deixa com você, e por quê

- **Números de documentos e dados bancários:** sua cédula de identidad (C.I.), seu RUC com o dígito verificador, seu número de segurado do IPS, os números do passaporte e da carteira de motorista, e sua conta bancária.
- **Quem você é:** gênero, etnia, nacionalidade, religião, política, filiação sindical e orientação sexual.
- **Sua saúde e sua família:** uma deficiência, tipo sanguíneo, gravidez, data e local de nascimento, idade, estado civil e filhos.
- **Sua situação:** se você contribui para o IPS, antecedentes policiais e judiciais, e serviço militar.

Em boa parte desta lista, a lei paraguaia está do seu lado. A [Constituição](https://pdba.georgetown.edu/Constitutions/Paraguay/para1992.html) não admite discriminação entre trabalhadores por etnia, sexo, idade, religião, condição social ou preferências políticas ou sindicais. O [Código do Trabalho](https://www.dnit.gov.py/web/portal-institucional/w/n-ley-n-213-93) diz praticamente o mesmo. O resto da lista é uma regra de Alex.

Quando um formulário pergunta qualquer um desses itens, Alex deixa o campo vazio e põe esse campo na lista **"Preencha estes campos por conta própria antes de enviar"**, com o rótulo do próprio formulário. Você digita essas respostas na janela do navegador.

Criamos Alex para nunca guardar números de documentos oficiais, dados de pagamento nem datas de nascimento. Os dados que Alex guarda ficam no seu computador, em um banco de dados criptografado quando o sistema permite. Os modelos de IA veem marcadores no lugar dos seus contatos e do seu endereço. A [página de privacidade desde a concepção](/privacy-by-design) explica como isso funciona.

## Alex continua nunca enviando sua candidatura

**Alex nunca envia uma candidatura.** Alex para antes do botão final (como "Postularme" ou "Enviar"), mostra o que foi preenchido e lista o que ficou para você. Você clica no botão de envio quando quiser. O agente de navegador também é opcional: você pode se candidatar à mão com os documentos que Alex escreve.

## Ainda não conferido por alguém no Paraguai

Montamos o suporte ao Paraguai com fontes públicas, como a Constituição, as regras da autoridade tributária e o censo. Cada uma está registrada no código de Alex com a data em que a lemos. Algumas coisas não conseguimos encontrar ou ler: um texto oficial sobre quantos dígitos tem uma C.I., e a própria nova lei de proteção de dados, que [só entra em vigor no fim de 2027](https://www.abc.com.py/nacionales/2026/03/20/ley-de-datos-personales-en-paraguay-desde-cuando-entra-en-vigencia-y-que-cambia-para-los-ciudadanos/). Ninguém que more no Paraguai e preencha esses formulários conferiu os rótulos ainda.

Por isso, Seus dados mostra um aviso quando o Paraguai é seu país de residência, com o link **Informar um problema**. Ele abre seu próprio app de e-mail com uma mensagem para nós; Alex não envia nada. Um e-mail de uma linha com o rótulo do campo já ajuda. Se você preenche formulários de emprego em guarani, as palavras dos botões também nos ajudariam.

## O que vem por aí

Esta versão também adiciona [El Salvador](/blog/alex-in-el-salvador), [Honduras](/blog/alex-in-honduras), a [Nicarágua](/blog/alex-in-nicaragua), o [Panamá](/blog/alex-in-panama) e a [Venezuela](/blog/alex-in-venezuela), cada país com seu próprio post. Alex já funcionava em candidaturas de emprego nos países vizinhos, [Argentina](/blog/alex-in-argentina), [Bolívia](/blog/alex-in-bolivia) e [Brasil](/blog/alex-in-brazil), e em países de língua espanhola, como o [Uruguai](/blog/alex-in-uruguay), o [Chile](/blog/alex-in-chile) e a [Espanha](/blog/alex-in-spain).

## Resumindo

Alex agora preenche formulários de emprego paraguaios com seu nome, e-mail, celular, o salário que você quer e o endereço com barrio, cidade e departamento. O salário atual é perguntado a você. A C.I., o RUC e outras respostas pessoais ficam com você, um formulário em guarani é preenchido quase todo por você, e Alex nunca clica no botão de envio.

[Baixe Alex](/download) e experimente na sua próxima candidatura no Paraguai. Na [página de privacidade desde a concepção](/privacy-by-design), veja como Alex mantém seus dados no seu computador.
