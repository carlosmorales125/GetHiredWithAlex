---
title: Alex agora preenche candidaturas para vagas no Chile
description: Alex preenche formulários de emprego do Chile, com a comuna incluída. Seu RUT, sua AFP e sua Isapre ou Fonasa ficam com você.
date: 2026-12-24
author: Quanhex
tags:
  - privacidade
  - currículos
translationKey: alex-in-chile
translatedFrom:
  language: en
  hash: 19d7e0e127020f82
draft: false
---

No Chile, os formulários de emprego costumam começar pelo RUT, seguir com a comuna e a región e terminar com a AFP e com a pergunta se você está em Isapre ou Fonasa. Alex já escrevia seu currículo e sua carta de apresentação sob medida, mas preencher esse formulário ainda era tarefa sua.

Esta versão muda isso. Alex agora preenche os campos que seus dados respondem e devolve o resto para você, de propósito. Veja o que funciona, o que fica com você, o que Alex ainda não consegue reconhecer e como você pode ajudar.

## O que funciona nas candidaturas para o Chile

**Seus dados, com o Chile como país de residência.** Em Configurações, ou na configuração inicial, você pode escolher o Chile como o país onde mora. A partir daí, Seus dados pede rua e número, apartamento, comuna, cidade, región e o código postal de sete dígitos.

**Sua comuna, nunca um palpite.** Quem mora em Providencia pode muito bem escrever "Santiago" como cidade, mas o campo "Comuna" de um formulário quer Providencia. Por isso, Alex pede a comuna separadamente e só preenche "Comuna" com essa informação. Se você deixou em branco, Alex pergunta. Alex nunca usa a cidade no lugar e nunca deixa um modelo de IA escolher. Se você salvou um endereço chileno antes desta versão, abra Seus dados e adicione sua comuna.

**Alex sabe quando uma vaga é no Chile.** Quando você adiciona uma vaga, Alex descobre o país pelo local do anúncio, como Viña del Mar, Antofagasta ou Las Condes. "Santiago" sozinho é uma cidade em vários países, então só conta com algo ao lado, como "Santiago, Chile", ou em um site `.cl`.

**Formulários em espanhol.** "Nombres" recebe seu primeiro nome e "Apellidos", seu sobrenome. "Correo electrónico", "Teléfono", "Ciudad" e "Región" também são preenchidos, mesmo quando a región é uma lista. "Calle y número" recebe a rua com o número, como "Moneda 1152", e "Depto." recebe o seu apartamento.

**O salário que você quer, nunca o que você tem.** "Pretensiones de renta" recebe o salário que você quer, tirado de Seus dados. "Renta actual" é perguntada a você, porque Alex não guarda quanto você ganha hoje.

**Números de telefone.** Num campo de telefone de uma vaga no Chile, um número como "9 8765 4321" ou "+56 9 8765 4321" é tratado como telefone. Ao lado de cada resposta, a revisão mostra de onde ela veio.

**Seu currículo.** Os currículos para uma vaga no Chile usam papel Carta, [o tamanho habitual por lá](<https://en.wikipedia.org/wiki/Letter_(paper_size)>), a menos que você tenha escolhido outro em Configurações. Os conselhos sobre a data de nascimento variam: a [agência municipal de emprego de Antofagasta](https://www.omil.municipalidadantofagasta.cl/images/CV%20infograf%C3%ADa.pdf) a coloca no cabeçalho, enquanto a [Adecco Chile](https://www.adecco.com/es-cl/blog/como-hacer-cv-que-funcione) diz que ela não é necessária, nem a foto, a não ser que peçam. Alex deixa as duas de fora, e a revisão lembra você de adicioná-las por conta própria se o empregador esperar por elas.

## O que Alex deixa com você, e por quê

Alex não responde a isto por você:

- **Números de documentos e dados bancários:** seu RUT ou RUN, os números do passaporte e da carteira de motorista, e suas contas, incluindo a Cuenta RUT.
- **AFP, e Isapre ou Fonasa:** explicamos melhor abaixo.
- **Dívidas:** se você está no DICOM.
- **Quem você é:** gênero, nacionalidade, autorização de residência, etnia ou pueblo originario (povo indígena), religião, partido político, filiação sindical e orientação sexual.
- **Família:** estado civil, filhos ou cargas familiares (dependentes) e o nome dos seus pais.
- **Saúde e nascimento:** uma deficiência ou pensión de invalidez, sua saúde, data e local de nascimento, idade e a foto que alguns formulários pedem.
- **Seu passado e outras pessoas:** um certificado de antecedentes, serviço militar e seus contatos de emergência.

O [Código do Trabalho](https://www.bcn.cl/leychile/navegar?idNorma=207436) do Chile (artigo 2) proíbe a discriminação por uma longa lista de motivos, de sexo, idade e estado civil a situação socioeconômica, doença e deficiência. Ele também diz que a contratação não pode depender de não ter dívidas.

Nenhuma lei que lemos cita a AFP ou a Isapre. Mas o sistema de saúde em que você está pode dizer algo sobre sua renda e sua saúde, e o empregador só precisa dos dois dados quando contrata você. Por isso, deixá-los com você é uma decisão própria de Alex, como o resto desta lista. Isto não é aconselhamento jurídico.

Você pode ter lido sobre uma lei de proteção de dados mais nova, a [Ley 21.719](https://www.bcn.cl/leychile/navegar?idNorma=1209272). Segundo o próprio texto, as mudanças entram em vigor em 15 de outubro de 2027, então nada aqui depende dela ainda.

Quando um formulário pergunta qualquer um desses itens, Alex deixa o campo vazio e põe esse campo na lista **"Preencha estes campos por conta própria antes de enviar"**, com o rótulo do próprio formulário. Você digita essas respostas na janela do navegador.

Os dados que Alex guarda ficam no seu computador, em um banco de dados criptografado quando o sistema permite, e os modelos de IA veem marcadores no lugar dos seus contatos e do seu endereço. A [página de privacidade desde a concepção](/privacy-by-design) explica como isso funciona.

## O que Alex consegue e não consegue reconhecer

Um RUT escrito com o dígito verificador, como "12.531.909-2", é recusado onde quer que você o digite, com ou sem os pontos. Sem o dígito verificador, os mesmos números parecem um telefone ou um valor em pesos, então Alex só os recusa logo depois do nome, como em "RUT 12.531.909". Se você digitar seu RUT em Alex, escreva o nome dele ou, melhor ainda, não digite.

## Alex continua nunca enviando sua candidatura

**Alex nunca envia uma candidatura.** Alex para antes do botão final (como "Enviar postulación"), mostra o que foi preenchido e lista o que você ainda precisa preencher. Você clica no botão quando quiser. O agente de navegador também é opcional: Alex continua escrevendo seu currículo e sua carta de apresentação sob medida se você preferir preencher os formulários à mão.

## Ainda não conferido por alguém no Chile

O suporte de Alex ao Chile vem das leis do país, de referências públicas sobre os números de documentos e de telefone, e de conselhos chilenos para currículos. Não encontramos nenhuma página oficial sobre como se calcula o dígito verificador do RUT, então Alex usa a regra de uma biblioteca de código aberto muito usada. Cada fonte está registrada no código de Alex com a data em que a lemos. Ninguém que more no Chile conferiu os rótulos ainda, e vários deles vêm do conhecimento geral sobre formulários chilenos, não de uma fonte.

Por isso, Seus dados mostra um aviso quando o Chile é seu país de residência, com o link **Informar um problema** ao lado. O link abre seu próprio app de e-mail com uma mensagem para nós; Alex não envia nada. Se algo parece errado nos seus formulários, um e-mail de uma linha com o rótulo do campo já ajuda.

## O que vem por aí

Alex agora também funciona em candidaturas de emprego na [Espanha](/blog/alex-in-spain), no [México](/blog/alex-in-mexico), na [Argentina](/blog/alex-in-argentina), na [Colômbia](/blog/alex-in-colombia) e no [Peru](/blog/alex-in-peru), todos na mesma versão, e já funcionava na [Guiné Equatorial](/blog/alex-in-equatorial-guinea). Desde a versão 2.2.0, o Alex também funciona em El Salvador, em Honduras, na Nicarágua, no Panamá, no Paraguai e na Venezuela.

## Resumindo

Alex agora preenche formulários de candidatura no Chile com seu nome, e-mail, telefone, o salário que você quer e o endereço com a comuna e a región. O RUT, a AFP, a Isapre ou o Fonasa, o estado civil, a data de nascimento e outras perguntas pessoais ficam com você, e Alex nunca clica no botão de envio.

[Baixe Alex](/download) e experimente na sua próxima candidatura no Chile.
