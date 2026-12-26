---
title: Alex agora preenche candidaturas para vagas em Cabo Verde
description: 'Alex preenche formulários cabo-verdianos em português ou inglês, com código postal, localidade e ilha. Seu CNI e seu NIF ficam com você.'
date: 2026-12-20
author: Quanhex
tags:
  - privacidade
  - currículos
translationKey: alex-in-cape-verde
translatedFrom:
  language: en
  hash: d2551fbb97bfd1dd
draft: false
---

Alex já escrevia seu currículo e sua carta de apresentação sob medida, mas o formulário de uma vaga em Cabo Verde você ainda preenchia sozinho. Os formulários cabo-verdianos são em português, às vezes em inglês. No endereço, pedem a ilha ("Ilha") e o concelho, e muitas vezes também o CNI, o NIF, a data de nascimento e o estado civil.

Esta versão muda isso. Alex agora preenche os campos que seus dados respondem e devolve o resto para você, de propósito. Veja o que funciona, o que fica com você, o que Alex ainda não consegue reconhecer e como você pode ajudar.

## O que funciona nas candidaturas para Cabo Verde

**Seus dados, com Cabo Verde como país de residência.** Em Configurações, ou na configuração inicial, você pode escolher Cabo Verde como o país onde mora. Daí em diante, Alex confere os números de telefone e avisa quando algum não parece cabo-verdiano. Em Seus dados, um endereço cabo-verdiano tem campos separados para a rua, o código postal de quatro dígitos, a localidade e a ilha; o campo da ilha se chama "Ilha".

**Alex sabe quando uma vaga é em Cabo Verde.** Quando você adiciona uma vaga, Alex descobre o país pelo local do anúncio, como Praia ou Mindelo, e pelo site, como um endereço que termina em `.cv`. Só o nome de uma ilha, como "Sal" ou "Santiago", não basta, porque esses nomes também existem em outros lugares; já "Santiago, Cabo Verde" basta.

**O português de Portugal, não o do Brasil.** Para uma vaga em Cabo Verde, Alex lê um formulário em português como português europeu, seja qual for a marcação de idioma do anúncio. Então "Apelido" é o seu sobrenome. Se você deixar o idioma dos documentos por conta de Alex, um anúncio em português recebe currículo e carta de apresentação em português europeu.

**O que Alex preenche.** Quando você escolhe "Preencha para mim", Alex preenche os campos para os quais tem uma resposta clara em Seus dados: o primeiro nome ("Nome"), o sobrenome ("Apelido"), e-mail, telefone, o salário que você quer e o endereço, com "Código Postal", a localidade e a "Ilha". O "Concelho" fica para você responder, porque Alex não guarda essa informação. Num campo de telefone de uma vaga em Cabo Verde, um número de sete dígitos que começa com 5 ou 9, como "991 12 34", "+238 991 12 34" ou "00238 991 12 34", é tratado como telefone. Ao lado de cada resposta, a revisão mostra de onde ela veio.

**Seu currículo.** Os currículos exportados para uma vaga em Cabo Verde usam [papel A4, como na maioria dos países fora da América do Norte](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), a menos que você tenha escolhido outro tamanho em Configurações. Não encontramos nenhuma fonte confiável sobre os empregadores cabo-verdianos esperarem foto ou data de nascimento no currículo, então a revisão não mostra aviso, e Alex deixa as duas de fora.

## O que fica com você, e por quê

Alex não responde a estas perguntas por você:

- **Números de documentos e dados bancários:** seu CNI (Cartão Nacional de Identificação), um BI antigo, seu NIF, os números do passaporte e da carta de condução (a carteira de motorista), e seu IBAN, NIB ou outros dados bancários.
- **Quem você é:** o tratamento (Sr., Sra.), gênero, nacionalidade, autorização de residência ou visto, origem étnica, religião, posições políticas, filiação sindical e orientação sexual.
- **Família:** estado civil, filhos e o nome dos seus pais (a filiação).
- **Saúde e nascimento:** uma deficiência, sua saúde, gravidez, data e local de nascimento, idade e a foto que alguns formulários pedem.
- **Seu passado e outras pessoas:** antecedentes criminais, serviço militar e seus contatos de emergência.

A lei cabo-verdiana de proteção de dados, a [Lei n.º 133/V/2001](https://www.afapdp.org/wp-content/uploads/2018/05/Cap-vert-Lei-n°133-V-2001-do-22-janeiro-2001.pdf), proíbe tratar dados sobre convicções políticas, filosóficas ou ideológicas, fé religiosa, filiação partidária ou sindical, origem racial ou étnica, vida privada, saúde e vida sexual, salvo com o consentimento expresso da pessoa ou quando uma lei permitir (artigo 8.º). Não conseguimos ler o texto do Código Laboral, então o restante da lista é uma regra própria de Alex para todos os países.

Quando um formulário pergunta qualquer um desses itens, Alex deixa o campo vazio e o põe na lista **"Preencha estes campos por conta própria antes de enviar"**, com o rótulo do próprio formulário, como "CNI" ou "Estado civil". Você digita essas respostas na janela do navegador antes de clicar no botão de envio. Criamos Alex para nunca guardar números de documentos oficiais, dados de pagamento nem datas de nascimento. Alex nunca salva respostas a essas perguntas sensíveis e nunca pede a um modelo de IA que redija uma. As respostas de igualdade de oportunidades dos EUA ficam nos formulários dos EUA.

Os dados que Alex guarda ficam no seu computador, em um banco de dados criptografado quando o sistema permite, e os modelos de IA veem marcadores no lugar dos seus contatos e do seu endereço. A [página de privacidade desde a concepção](/privacy-by-design) explica como isso funciona.

## O que Alex ainda não consegue reconhecer

Não encontramos nenhuma fonte oficial sobre o formato ou o dígito de controle do CNI, do BI ou do NIF cabo-verdiano. Por isso, Alex só reconhece esses números pelo nome.

Num formulário, um campo com o rótulo "CNI", "NIF", "N.º do BI" ou "Número do passaporte" fica sempre para você. No texto que você digita em Alex, como uma resposta que você salva, Alex só recusa um desses números quando ele vem logo depois do nome: "CNI: 1234567", "BI-1234567" ou "Passaporte n.º …" nunca são guardados. Os mesmos dígitos soltos, sem nada que os identifique, parecem a Alex um número qualquer. Se for digitar um desses números em Alex, diga qual é; melhor ainda, deixe-o de fora.

## Alex continua sem enviar sua candidatura

**Alex nunca envia uma candidatura.** Alex para antes do botão final (como "Enviar candidatura"), mostra o que preencheu e de onde veio cada resposta, e lista o que você ainda precisa preencher. Quando estiver pronto, você clica no botão de envio. O agente de navegador também é opcional: Alex continua escrevendo seu currículo e sua carta de apresentação sob medida se você preferir preencher os formulários à mão.

## Ainda não conferido por alguém em Cabo Verde

Montamos o suporte a Cabo Verde com poucas fontes públicas: a lei de proteção de dados, o [registro do Código Laboral no NATLEX](https://natlex.ilo.org/dyn/natlex2/r/natlex/fe/details?p3_isn=78217) e listas públicas de números de telefone cabo-verdianos. Cada uma está registrada no código de Alex com a data da consulta. Os rótulos em português e em inglês ainda não foram conferidos por alguém que more em Cabo Verde.

Por isso, Seus dados mostra um aviso quando Cabo Verde é seu país de residência: "Os dados deste país ainda não foram conferidos por alguém que more lá: Cabo Verde." Ao lado fica o link **Informar um problema**, que abre seu próprio app de e-mail com uma mensagem para nós; Alex não envia nada. Se você mora em Cabo Verde e algo parece errado, conte para a gente, e se conhecer uma fonte oficial sobre o número do CNI, melhor ainda.

## O que vem por aí

Cabo Verde não chega sozinho. Alex 1.5.0 traz, na mesma versão, [Portugal](/blog/alex-in-portugal), [Angola](/blog/alex-in-angola), [Moçambique](/blog/alex-in-mozambique), [Guiné-Bissau](/blog/alex-in-guinea-bissau), [São Tomé e Príncipe](/blog/alex-in-sao-tome-and-principe), [Timor-Leste](/blog/alex-in-timor-leste) e [Guiné Equatorial](/blog/alex-in-equatorial-guinea), cada um com seu próprio post. Contando o [Brasil](/blog/alex-in-brazil), Alex agora funciona em candidaturas de emprego em todos os nove países onde o português é língua oficial. Desde então vieram países de língua espanhola, e os de língua francesa estão a caminho.

## Resumindo

Alex agora preenche formulários de candidatura cabo-verdianos com seu nome, e-mail, telefone, o salário que você quer e o endereço com código postal, localidade e ilha, em português ou inglês. O CNI e outros números de documentos, os dados bancários, o estado civil, a data de nascimento e outras perguntas pessoais ficam com você, e Alex nunca clica no botão de envio.

[Baixe Alex](/download) e experimente na sua próxima candidatura em Cabo Verde.
